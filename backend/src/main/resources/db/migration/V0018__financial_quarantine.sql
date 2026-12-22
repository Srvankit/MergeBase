SET LOCAL lock_timeout='3s';

-- One immutable receipt per distinct contradictory snapshot. Its presence is the
-- issue quarantine. No mutable flag, expiry, release operation or ledger rewrite.
ALTER TABLE webhook_receipt
    ADD COLUMN disputed_funding uuid REFERENCES funding,
    ADD COLUMN disputed_issue uuid REFERENCES issue,
    ADD CONSTRAINT discrepancy_binding CHECK (
      (disputed_funding IS NULL AND disputed_issue IS NULL AND provider<>'payment-sim-dispute')
      OR (disputed_funding IS NOT NULL AND disputed_issue IS NOT NULL AND provider='payment-sim-dispute'
          AND conflict AND event_name IS NOT DISTINCT FROM 'confirmed' AND status='dead'));
CREATE INDEX financial_quarantine ON webhook_receipt(disputed_issue) WHERE disputed_issue IS NOT NULL;

CREATE FUNCTION preserve_discrepancy() RETURNS trigger LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF TG_OP='INSERT' THEN
        IF EXISTS(SELECT FROM funding f JOIN specification s ON s.id=f.spec_id
                  JOIN proposal p ON p.id=s.proposal_id
                  WHERE f.id=NEW.disputed_funding AND f.state='failed' AND p.issue_id=NEW.disputed_issue)
            THEN RETURN NEW; END IF;
    END IF;
    RAISE EXCEPTION 'Invalid discrepancy mutation' USING ERRCODE='23514';
END $$;
REVOKE ALL ON FUNCTION preserve_discrepancy() FROM PUBLIC;
CREATE TRIGGER bind_discrepancy BEFORE INSERT ON webhook_receipt FOR EACH ROW
    WHEN (NEW.disputed_issue IS NOT NULL) EXECUTE FUNCTION preserve_discrepancy();
CREATE TRIGGER freeze_discrepancy BEFORE UPDATE OR DELETE ON webhook_receipt FOR EACH ROW
    WHEN (OLD.disputed_issue IS NOT NULL) EXECUTE FUNCTION preserve_discrepancy();
CREATE TRIGGER prevent_discrepancy_rebinding BEFORE UPDATE ON webhook_receipt FOR EACH ROW
    WHEN (NEW.disputed_issue IS NOT NULL) EXECUTE FUNCTION preserve_discrepancy();

CREATE OR REPLACE FUNCTION finance_begin(proof text,uid uuid,sid uuid,pid uuid,edition_no int,fid uuid,trace uuid)
RETURNS int LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE p proposal; c maintainer_consent;
BEGIN
    IF governance_role(proof,uid,sid)<>'Funder' THEN RETURN 403; END IF;
    SELECT * INTO p FROM proposal WHERE id=pid FOR UPDATE;
    IF NOT FOUND THEN RETURN 404; END IF;
    IF p.sponsor_id<>uid THEN RETURN 403; END IF;
    -- Acquire the exclusive issue lock before B07 takes shared review locks.
    -- Competing sponsors must never both wait on a shared-to-exclusive upgrade.
    IF fid IS NULL THEN
        PERFORM FROM issue WHERE id=p.issue_id FOR UPDATE;
        RETURN 200;
    END IF;
    SELECT mc.* INTO c FROM maintainer_consent mc JOIN specification s ON s.id=mc.spec_id
        WHERE s.proposal_id=pid AND s.edition=edition_no AND mc.decision='Granted';
    IF NOT FOUND OR finance_guard(p,c.id) IS NOT NULL THEN RETURN 409; END IF;
    IF EXISTS(SELECT FROM webhook_receipt WHERE disputed_issue=p.issue_id) THEN RETURN 409; END IF;
    IF EXISTS(SELECT FROM funding f JOIN specification s ON s.id=f.spec_id JOIN proposal q ON q.id=s.proposal_id
        LEFT JOIN bounty b ON b.funding_id=f.id WHERE q.issue_id=p.issue_id AND (f.state<>'failed' OR f.hold_reason='conflict')
        AND (b.id IS NULL OR b.status<>'closed')) THEN RETURN 409; END IF;
    INSERT INTO funding(id,spec_id,consent_id,reward_minor,fee_minor)
        VALUES(fid,c.spec_id,c.id,p.reward_minor,(p.reward_minor+5)/10);
    PERFORM identity_event('funding.changed.v1',fid,1,trace,5);
    RETURN 202;
END $$;

CREATE OR REPLACE FUNCTION finance_step(proof text,fid uuid,task text,trace uuid) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE p proposal; f funding; reason text; bid uuid;
BEGIN
    PERFORM identity_guard(proof);
    SELECT q.* INTO STRICT p FROM funding x JOIN specification s ON s.id=x.spec_id
        JOIN proposal q ON q.id=s.proposal_id WHERE x.id=fid FOR UPDATE OF q;
    PERFORM FROM issue WHERE id=p.issue_id FOR UPDATE;
    SELECT * INTO STRICT f FROM funding WHERE id=fid FOR UPDATE;
    IF task='timeout' THEN
        IF f.provider_ref IS NULL OR f.state<>'pending' THEN RETURN 0; END IF;
        UPDATE funding SET state='unknown',version=version+1 WHERE id=fid RETURNING * INTO f;
        PERFORM finance_audit(f,'funding.unknown',trace);
        RETURN 0;
    END IF;
    -- Preserve existing holds, including allocation pending after gross confirmation.
    IF EXISTS(SELECT FROM webhook_receipt WHERE disputed_issue=p.issue_id) THEN RETURN 0; END IF;
    IF EXISTS(SELECT FROM bounty WHERE funding_id=fid) OR f.hold_reason IN ('conflict','continuity','source','authority','competition')
        THEN RETURN 0; END IF;
    IF task='dispatch' AND f.state='pending' AND f.provider_ref IS NULL THEN
        reason:=finance_guard(p,f.consent_id);
        IF reason IS NULL THEN
            UPDATE funding SET provider_ref='sim-'||fid,version=version+1,hold_reason=NULL,held_at=NULL
                WHERE id=fid RETURNING * INTO f;
            PERFORM finance_audit(f,'funding.dispatch',trace);
            RETURN f.reward_minor+f.fee_minor;
        END IF;
    ELSIF task='activate' AND f.state='confirmed' THEN
        -- Retrieve the signed simulator outcome by its durable evidence identity.
        PERFORM FROM webhook_receipt WHERE id=f.evidence AND provider='payment-sim'
            AND status='done' AND event_name='confirmed' AND NOT conflict FOR SHARE;
        IF NOT FOUND THEN RETURN 0; END IF;
        reason:=finance_guard(p,f.consent_id);
        IF reason IS NULL THEN
            INSERT INTO bounty(proposal_id,issue_id,spec_id,funding_id,status,deadline)
                VALUES(p.id,p.issue_id,f.spec_id,f.id,'active',clock_timestamp()+p.duration_days*interval '24 hours')
                RETURNING id INTO bid;
            PERFORM finance_post(f,'fee',f.fee_minor,'unallocated','deferred_fee');
            PERFORM finance_post(f,'reward',f.reward_minor,'unallocated','obligation');
            UPDATE funding SET version=version+1,hold_reason=NULL,held_at=NULL,resolved_at=clock_timestamp()
                WHERE id=fid RETURNING * INTO f;
            PERFORM identity_event('bounty.changed.v1',bid,1,trace,5);
            PERFORM finance_audit(f,'funding.allocated',trace);
            RETURN 1;
        END IF;
    ELSE RETURN 0; END IF;
    IF f.hold_reason IS DISTINCT FROM reason THEN
        UPDATE funding SET hold_reason=reason,held_at=clock_timestamp(),version=version+1 WHERE id=fid RETURNING * INTO f;
        PERFORM finance_audit(f,'funding.hold',trace);
    END IF;
    RETURN 0;
END $$;

CREATE OR REPLACE FUNCTION finance_delivery(proof text,fid uuid,delivery uuid,digest text,ref text,amount bigint,
    iso text,outcome_name text,trace uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE ticket uuid; f funding; w webhook_receipt; rid uuid:=gen_random_uuid();
BEGIN
    PERFORM identity_guard(proof);
    SELECT p.issue_id INTO ticket FROM funding x JOIN specification s ON s.id=x.spec_id
        JOIN proposal p ON p.id=s.proposal_id WHERE x.id=fid FOR UPDATE OF p;
    IF NOT FOUND THEN RETURN NULL; END IF;
    PERFORM FROM issue WHERE id=ticket FOR UPDATE;
    SELECT * INTO f FROM funding WHERE id=fid AND provider_ref IS NOT NULL FOR UPDATE;
    IF NOT FOUND THEN RETURN NULL; END IF;
    IF f.state='failed' AND outcome_name='confirmed' AND ref=f.provider_ref
        AND amount=f.reward_minor+f.fee_minor AND iso=f.currency
        AND delivery IS NOT NULL AND digest ~ '^[0-9a-f]{64}$' THEN
        -- A delivery identifier may itself have been reused. Keep both digests.
        INSERT INTO webhook_receipt(id,provider,delivery_id,body_digest,payload_cipher,status,event_name,
            conflict,disputed_funding,disputed_issue)
            VALUES(rid,'payment-sim-dispute',delivery::text||':'||digest,digest,''::bytea,'dead',
                   'confirmed',true,fid,ticket)
            ON CONFLICT(provider,delivery_id) DO NOTHING;
        IF FOUND AND NOT EXISTS(SELECT FROM webhook_receipt WHERE disputed_funding=fid AND id<>rid) THEN
            UPDATE funding SET version=version+1,hold_reason='conflict',held_at=clock_timestamp()
                WHERE id=fid RETURNING * INTO f;
            PERFORM finance_audit(f,'funding.discrepancy',trace);
        END IF;
        RETURN NULL;
    END IF;
    INSERT INTO webhook_receipt(id,provider,delivery_id,body_digest,payload_cipher,status,event_name)
        VALUES(rid,'payment-sim',delivery::text,digest,''::bytea,'done',outcome_name)
        ON CONFLICT(provider,delivery_id) DO NOTHING;
    SELECT * INTO STRICT w FROM webhook_receipt WHERE provider='payment-sim' AND delivery_id=delivery::text FOR UPDATE;
    IF w.id<>rid AND w.body_digest=digest THEN
        IF w.status='dead' THEN RETURN NULL; END IF;
        RETURN w.id;
    END IF;
    IF w.id<>rid OR amount IS DISTINCT FROM f.reward_minor+f.fee_minor OR iso IS DISTINCT FROM f.currency
        OR ref IS DISTINCT FROM f.provider_ref OR outcome_name IS NULL OR outcome_name NOT IN ('pending','unknown','failed','confirmed')
        OR (f.state IN ('failed','confirmed') AND outcome_name IN ('failed','confirmed') AND f.state<>outcome_name) THEN
        UPDATE webhook_receipt SET conflict=true,status=CASE WHEN id=rid THEN 'dead' ELSE status END WHERE id=w.id;
        IF f.hold_reason IS DISTINCT FROM 'conflict' THEN
            UPDATE funding SET version=version+1,hold_reason='conflict',held_at=clock_timestamp(),
                state=CASE WHEN state='pending' THEN 'unknown' ELSE state END WHERE id=fid RETURNING * INTO f;
            PERFORM finance_audit(f,'funding.conflict',trace);
        END IF;
        RETURN NULL;
    END IF;
    IF f.state IN ('failed','confirmed') OR outcome_name='pending' OR f.state=outcome_name THEN RETURN rid; END IF;
    UPDATE funding SET state=outcome_name,version=version+1,
        evidence=CASE WHEN outcome_name IN ('failed','confirmed') THEN rid END,
        hold_reason=CASE WHEN hold_reason='conflict' THEN hold_reason WHEN outcome_name='confirmed' THEN 'allocation' END,
        held_at=CASE WHEN hold_reason='conflict' THEN held_at WHEN outcome_name='confirmed' THEN clock_timestamp() END
        WHERE id=fid RETURNING * INTO f;
    IF f.state='confirmed' THEN
        PERFORM finance_post(f,'gross',f.reward_minor+f.fee_minor,'clearing','unallocated');
    END IF;
    PERFORM finance_audit(f,'funding.reconcile',trace);
    RETURN rid;
END $$;


-- Bind continuations to membership of the authorized projection.
CREATE OR REPLACE FUNCTION finance_read(proof text,uid uuid,sid uuid,kind text,fid uuid,words text,facet text,
    newest boolean,lim int,off_no int) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE result jsonb;
BEGIN
    PERFORM identity_guard(proof);
    PERFORM FROM browser_session bs JOIN account a ON a.id=bs.user_id JOIN user_role u
        ON u.user_id=a.id AND u.role_name=bs.active_role WHERE bs.id=sid AND a.id=uid AND a.status='active'
        AND bs.revoked_at IS NULL AND bs.expires_at>clock_timestamp() AND bs.absolute_end>clock_timestamp()
        AND u.revoked_at IS NULL AND (kind='transactions' OR bs.active_role='Funder') FOR SHARE;
    IF NOT FOUND OR lim NOT BETWEEN 1 AND 101 OR off_no<0 THEN RAISE EXCEPTION 'Forbidden' USING ERRCODE='42501'; END IF;
    WITH entries AS (
        SELECT CASE WHEN kind='projects' THEN p.id ELSE f.id END item_id,
            CASE WHEN kind='projects' THEN p.created_at ELSE f.created_at END stamp,
            CASE WHEN kind='projects' THEN jsonb_strip_nulls(jsonb_build_object('id',p.id,'title',s.title,
                'proposal',proposal_view(p,s),'funding',CASE WHEN f.id IS NOT NULL THEN finance_payment(f,p.id) END))
                ELSE finance_payment(f,p.id) END item
        FROM proposal p JOIN specification s ON s.proposal_id=p.id
        LEFT JOIN LATERAL (SELECT x.* FROM funding x WHERE x.spec_id=s.id
            ORDER BY x.created_at DESC,x.id DESC LIMIT CASE WHEN kind='projects' THEN 1 END) f ON true
        WHERE p.sponsor_id=uid AND (kind='projects' OR f.id IS NOT NULL)
            AND (fid IS NULL OR f.id=fid) AND strpos(lower(s.title),lower(words))>0
            AND (facet IS NULL OR facet=CASE WHEN kind='projects' THEN p.status ELSE f.state END)
            AND (kind<>'projects' OR EXISTS(SELECT FROM github_public() r JOIN issue i ON i.repo_id=r.id
                WHERE i.id=p.issue_id AND i.status='open' AND NOT EXISTS
                    (SELECT FROM repository_grant g WHERE g.repo_id=r.id AND g.uncertain AND g.revoked_at IS NULL)))
    ), page AS (
        SELECT * FROM entries ORDER BY CASE WHEN newest THEN stamp END DESC,stamp,item_id LIMIT lim OFFSET off_no
    )
    SELECT jsonb_build_object(
        'revision',(SELECT md5(coalesce(string_agg(item_id::text,',' ORDER BY item_id),'')) FROM entries),
        'items',coalesce(jsonb_agg(item ORDER BY CASE WHEN newest THEN stamp END DESC,stamp,item_id),'[]'))
        INTO result FROM page;
    RETURN result;
END $$;
