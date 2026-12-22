SET LOCAL lock_timeout='3s';
CREATE TABLE funding (
    id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    spec_id uuid NOT NULL REFERENCES specification, consent_id uuid NOT NULL REFERENCES maintainer_consent,
    provider_ref text UNIQUE CHECK(provider_ref='sim-'||id),
    state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','unknown','failed','confirmed')),
    reward_minor bigint NOT NULL CHECK(reward_minor BETWEEN 2500 AND 500000),
    fee_minor bigint NOT NULL CHECK(fee_minor=(reward_minor+5)/10),
    currency text NOT NULL DEFAULT 'USD' CHECK(currency='USD'),
    evidence uuid UNIQUE REFERENCES webhook_receipt,
    hold_reason text CHECK(hold_reason IN ('authority','source','continuity','competition','uncertain','conflict','allocation')),
    held_at timestamptz, resolved_at timestamptz,
    CHECK((hold_reason IS NULL)=(held_at IS NULL)),
    CHECK((state IN ('failed','confirmed'))=(evidence IS NOT NULL)),
    UNIQUE(id,spec_id)
);
CREATE UNIQUE INDEX funding_live ON funding(spec_id) WHERE state<>'failed';
CREATE TABLE bounty (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0), proposal_id uuid NOT NULL UNIQUE REFERENCES proposal,
    issue_id uuid NOT NULL REFERENCES issue, spec_id uuid NOT NULL UNIQUE REFERENCES specification,
    funding_id uuid NOT NULL UNIQUE REFERENCES funding,
    status text NOT NULL CHECK(status IN ('active','paused','closed')), deadline timestamptz NOT NULL,
    FOREIGN KEY(proposal_id,issue_id) REFERENCES proposal(id,issue_id),
    FOREIGN KEY(spec_id,proposal_id) REFERENCES specification(id,proposal_id),
    FOREIGN KEY(funding_id,spec_id) REFERENCES funding(id,spec_id), UNIQUE(id,spec_id)
);
CREATE UNIQUE INDEX paid_issue ON bounty(issue_id) WHERE status IN ('active','paused');
CREATE TABLE ledger_account (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0), code text UNIQUE NOT NULL,
    currency text NOT NULL DEFAULT 'USD' CHECK(currency='USD')
);
INSERT INTO ledger_account(code) VALUES ('clearing'),('unallocated'),('deferred_fee'),('obligation');
CREATE TABLE journal (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0), operation_key text NOT NULL UNIQUE,
    reversal_of uuid UNIQUE REFERENCES journal CHECK(reversal_of IS NULL),
    reconciliation_ref text NOT NULL, currency text NOT NULL DEFAULT 'USD' CHECK(currency='USD'),
    FOREIGN KEY(reconciliation_ref) REFERENCES funding(provider_ref)
);
CREATE TABLE posting (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), created_at timestamptz NOT NULL DEFAULT now(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0), journal_id uuid NOT NULL REFERENCES journal,
    ledger_id uuid NOT NULL REFERENCES ledger_account, signed_minor bigint NOT NULL CHECK(signed_minor<>0),
    line_no integer NOT NULL CHECK(line_no IN (1,2)), UNIQUE(journal_id,line_no)
);
CREATE INDEX posting_history ON posting(ledger_id,created_at,id);
REVOKE ALL ON funding,bounty,ledger_account,journal,posting FROM PUBLIC;
CREATE FUNCTION finance_frozen() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF TG_TABLE_NAME='funding' AND TG_OP='UPDATE' THEN
        IF NEW.version=OLD.version+1 AND (NEW.id,NEW.spec_id,NEW.consent_id,NEW.created_at,NEW.reward_minor,NEW.fee_minor)
            =(OLD.id,OLD.spec_id,OLD.consent_id,OLD.created_at,OLD.reward_minor,OLD.fee_minor)
            AND (OLD.provider_ref IS NULL OR NEW.provider_ref IS NOT DISTINCT FROM OLD.provider_ref)
            AND (OLD.evidence IS NULL OR NEW.evidence IS NOT DISTINCT FROM OLD.evidence)
            AND (OLD.state=NEW.state OR OLD.state='pending' OR OLD.state='unknown' AND NEW.state IN ('confirmed','failed'))
            THEN RETURN NEW; END IF;
    END IF;
    RAISE EXCEPTION 'Immutable financial evidence' USING ERRCODE='23514';
END $$;
CREATE TRIGGER immutable_funding BEFORE UPDATE OR DELETE ON funding FOR EACH ROW EXECUTE FUNCTION finance_frozen();
CREATE TRIGGER immutable_posting BEFORE UPDATE OR DELETE ON posting FOR EACH ROW EXECUTE FUNCTION finance_frozen();
CREATE TRIGGER immutable_journal BEFORE UPDATE OR DELETE ON journal FOR EACH ROW EXECUTE FUNCTION finance_frozen();
CREATE TRIGGER immutable_ledger_account BEFORE UPDATE OR DELETE ON ledger_account FOR EACH ROW EXECUTE FUNCTION finance_frozen();

-- Verify exact accounts, directions, source amounts and completeness at commit.
CREATE FUNCTION finance_balance() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE f funding; kind text; amount bigint; debit text; credit text;
BEGIN
    SELECT * INTO STRICT f FROM funding WHERE provider_ref=NEW.reconciliation_ref AND state='confirmed';
    kind:=split_part(NEW.operation_key,':',1);
    IF NEW.operation_key<>kind||':'||f.id OR kind NOT IN ('gross','fee','reward') THEN RAISE EXCEPTION 'Unknown journal'; END IF;
    IF kind='gross' THEN
        amount:=f.reward_minor+f.fee_minor; debit:='clearing'; credit:='unallocated';
    ELSE
        PERFORM FROM bounty WHERE funding_id=f.id;
        IF NOT FOUND THEN RAISE EXCEPTION 'Missing activation'; END IF;
        debit:='unallocated';
        IF kind='fee' THEN amount:=f.fee_minor; credit:='deferred_fee';
        ELSE amount:=f.reward_minor; credit:='obligation'; END IF;
    END IF;
    IF (SELECT count(*) FROM posting p JOIN ledger_account a ON a.id=p.ledger_id
        WHERE p.journal_id=NEW.id AND a.currency=NEW.currency
        AND ((line_no=1 AND code=debit AND signed_minor=amount)
          OR (line_no=2 AND code=credit AND signed_minor=-amount)))<>2 THEN
        RAISE EXCEPTION 'Invalid journal' USING ERRCODE='23514';
    END IF;
    RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER balanced AFTER INSERT ON journal DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION finance_balance();

CREATE FUNCTION finance_complete() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE fid uuid; f funding; allocated boolean;
BEGIN
    IF TG_TABLE_NAME='bounty' THEN fid:=NEW.funding_id; ELSE fid:=NEW.id; END IF;
    SELECT * INTO STRICT f FROM funding WHERE id=fid;
    allocated:=EXISTS(SELECT FROM bounty WHERE funding_id=fid);
    IF (allocated AND f.state<>'confirmed') OR (f.state='confirmed' AND
        ((NOT allocated AND f.hold_reason IS NULL)
         OR (SELECT count(*) FROM journal WHERE reconciliation_ref=f.provider_ref)<>CASE WHEN allocated THEN 3 ELSE 1 END))
        THEN RAISE EXCEPTION 'Incomplete simulation accounting' USING ERRCODE='23514'; END IF;
    RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER confirmed_posting AFTER INSERT OR UPDATE ON funding
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION finance_complete();
CREATE CONSTRAINT TRIGGER allocated_posting AFTER INSERT ON bounty
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION finance_complete();

CREATE FUNCTION finance_post(f funding,kind text,amount bigint,debit text,credit text) RETURNS void
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE jid uuid;
BEGIN
    INSERT INTO journal(operation_key,reconciliation_ref) VALUES(kind||':'||f.id,f.provider_ref) RETURNING id INTO jid;
    INSERT INTO posting(journal_id,ledger_id,signed_minor,line_no)
        SELECT jid,id,CASE WHEN code=debit THEN amount ELSE -amount END,CASE WHEN code=debit THEN 1 ELSE 2 END
        FROM ledger_account WHERE code IN (debit,credit);
END $$;

ALTER TABLE outbox DROP CONSTRAINT outbox_event_type_check,
    ADD CHECK(event_type IN ('audit.recorded.v1','account.changed.v1','session.revoked.v1',
        'organization.changed.v1','membership.changed.v1','installation.changed.v1','repository.changed.v1','issue.synced.v1','learning.progress.v1',
        'proposal.changed.v1','maintainer_consent.changed.v1','funding.changed.v1','bounty.changed.v1'));

CREATE OR REPLACE FUNCTION verify_audit_reference() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.event_type='audit.recorded.v1' THEN
        IF EXISTS (SELECT FROM mergebase.audit_event a
            WHERE a.id=NEW.aggregate_key::uuid AND a.version=NEW.aggregate_version
            AND a.correlation=(NEW.envelope->>'correlationId')::uuid AND a.created_at=NEW.created_at)
        THEN RETURN NEW; END IF;
    ELSIF current_user=current_database()||'_owner' THEN
        IF NEW.event_type='funding.changed.v1' AND EXISTS
            (SELECT FROM funding WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='bounty.changed.v1' AND EXISTS
            (SELECT FROM bounty WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='proposal.changed.v1' AND EXISTS
            (SELECT FROM proposal WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='maintainer_consent.changed.v1' AND EXISTS
            (SELECT FROM maintainer_consent WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='learning.progress.v1' AND EXISTS
           (SELECT FROM mergebase.progress WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='installation.changed.v1' AND EXISTS
           (SELECT FROM mergebase.installation WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='repository.changed.v1' AND EXISTS
           (SELECT FROM mergebase.repository WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='issue.synced.v1' AND EXISTS
           (SELECT FROM mergebase.issue WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='organization.changed.v1' AND EXISTS
           (SELECT FROM mergebase.organization WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='membership.changed.v1' AND EXISTS
           (SELECT FROM mergebase.membership WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='account.changed.v1' AND EXISTS
           (SELECT FROM mergebase.account WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='session.revoked.v1' AND EXISTS
           (SELECT FROM mergebase.browser_session WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version
               AND revoked_at IS NOT NULL)
        THEN RETURN NEW; END IF;
    END IF;
    RAISE EXCEPTION 'Invalid event reference' USING ERRCODE='23514';
END $$;


-- Called under the proposal lock. Serialize financial coordination on immutable issue identity.
CREATE FUNCTION finance_guard(p proposal,cid uuid) RETURNS text LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE c maintainer_consent; g repository_grant; inst uuid;
BEGIN
    PERFORM FROM issue WHERE id=p.issue_id AND repo_id=p.repo_id AND status='open' FOR UPDATE;
    IF NOT FOUND THEN RETURN 'source'; END IF;
    IF EXISTS(SELECT FROM bounty WHERE issue_id=p.issue_id AND status IN ('active','paused')) THEN RETURN 'competition'; END IF;
    SELECT mc.* INTO c FROM maintainer_consent mc JOIN specification s ON s.id=mc.spec_id
        WHERE s.proposal_id=p.id AND mc.id=cid AND mc.decision='Granted' AND s.policy_version=1;
    IF NOT FOUND OR p.status<>'approved' OR c.reviewer_id=p.sponsor_id THEN RETURN 'authority'; END IF;
    PERFORM FROM account a JOIN user_role u ON u.user_id=a.id WHERE a.id=p.sponsor_id
        AND a.status='active' AND u.role_name='Funder' AND u.revoked_at IS NULL FOR SHARE;
    IF NOT FOUND THEN RETURN 'authority'; END IF;
    SELECT i.id INTO inst FROM repository r JOIN installation i ON i.id=r.installation_id
        JOIN organization o ON o.id=i.org_id JOIN membership m ON m.org_id=o.id AND m.user_id=i.user_id
        JOIN account a ON a.id=m.user_id JOIN user_role u ON u.user_id=a.id AND u.role_name='Company'
        JOIN user_role v ON v.user_id=a.id AND v.role_name='Maintainer'
        WHERE r.id=p.repo_id AND i.user_id=c.reviewer_id AND v.revoked_at IS NULL FOR SHARE;
    IF NOT FOUND OR inst<>c.installation_id THEN RETURN 'authority'; END IF;
    SELECT * INTO g FROM repository_grant WHERE id=c.grant_id AND user_id=c.reviewer_id AND repo_id=p.repo_id
        AND capability='admin' FOR SHARE;
    IF NOT FOUND OR g.revoked_at IS NOT NULL OR c.authority_period IS DISTINCT FROM g.authority_period
        THEN RETURN 'continuity'; END IF;
    IF g.uncertain OR g.checked_at<=clock_timestamp()-interval '15 minutes' THEN RETURN 'uncertain'; END IF;
    IF NOT EXISTS(SELECT FROM github_public() r WHERE r.id=p.repo_id) THEN RETURN 'source'; END IF;
    RETURN NULL;
END $$;

CREATE FUNCTION finance_begin(proof text,uid uuid,sid uuid,pid uuid,edition_no int,fid uuid,trace uuid)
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
    IF EXISTS(SELECT FROM funding f JOIN specification s ON s.id=f.spec_id JOIN proposal q ON q.id=s.proposal_id
        LEFT JOIN bounty b ON b.funding_id=f.id WHERE q.issue_id=p.issue_id AND (f.state<>'failed' OR f.hold_reason='conflict')
        AND (b.id IS NULL OR b.status<>'closed')) THEN RETURN 409; END IF;
    INSERT INTO funding(id,spec_id,consent_id,reward_minor,fee_minor)
        VALUES(fid,c.spec_id,c.id,p.reward_minor,(p.reward_minor+5)/10);
    PERFORM identity_event('funding.changed.v1',fid,1,trace,5);
    RETURN 202;
END $$;

CREATE FUNCTION finance_audit(f funding,action_name text,trace uuid) RETURNS void LANGUAGE plpgsql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE eid uuid:=gen_random_uuid();
BEGIN
    INSERT INTO audit_event(id,actor_kind,action,resource_key,correlation,outcome,metadata)
        VALUES(eid,'WORKER',action_name,'funding:'||f.id,trace,'SUCCESS','{"source":"SCHEDULED"}');
    PERFORM identity_event('audit.recorded.v1',eid,1,trace,5);
    PERFORM identity_event('funding.changed.v1',f.id,f.version,trace,5);
END $$;

-- A durable dispatch fence is committed before simulated provider I/O.
CREATE FUNCTION finance_step(proof text,fid uuid,task text,trace uuid) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE p proposal; f funding; reason text; bid uuid;
BEGIN
    PERFORM identity_guard(proof);
    SELECT q.* INTO STRICT p FROM funding x JOIN specification s ON s.id=x.spec_id
        JOIN proposal q ON q.id=s.proposal_id WHERE x.id=fid FOR UPDATE OF q;
    SELECT * INTO STRICT f FROM funding WHERE id=fid FOR UPDATE;
    IF task='timeout' THEN
        IF f.provider_ref IS NULL OR f.state<>'pending' THEN RETURN 0; END IF;
        UPDATE funding SET state='unknown',version=version+1 WHERE id=fid RETURNING * INTO f;
        PERFORM finance_audit(f,'funding.unknown',trace);
        RETURN 0;
    END IF;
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

CREATE FUNCTION finance_delivery(proof text,fid uuid,delivery uuid,digest text,ref text,amount bigint,
    iso text,outcome_name text,trace uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE f funding; w webhook_receipt; rid uuid:=gen_random_uuid();
BEGIN
    PERFORM identity_guard(proof);
    SELECT * INTO f FROM funding WHERE id=fid AND provider_ref IS NOT NULL FOR UPDATE;
    IF NOT FOUND THEN RETURN NULL; END IF;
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

CREATE FUNCTION finance_payment(f funding,pid uuid) RETURNS jsonb LANGUAGE sql
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT jsonb_build_object('id',f.id,'proposalId',pid,'state',f.state,'version',f.version,'kind','funding',
        'occurredAt',f.created_at,
        'reward',jsonb_build_object('currency',f.currency,'minorUnits',f.reward_minor),
        'fee',jsonb_build_object('currency',f.currency,'minorUnits',f.fee_minor),
        'amount',jsonb_build_object('currency',f.currency,'minorUnits',f.reward_minor+f.fee_minor))
$$;

CREATE FUNCTION finance_read(proof text,uid uuid,sid uuid,kind text,fid uuid,words text,facet text,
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
    SELECT coalesce(jsonb_agg(item ORDER BY CASE WHEN newest THEN stamp END DESC,stamp,item_id),'[]') INTO result FROM page;
    RETURN result;
END $$;

DO $$
DECLARE fn record;
BEGIN
    FOR fn IN SELECT oid::regprocedure signature,prosecdef,proname FROM pg_proc
        WHERE pronamespace='mergebase'::regnamespace AND proname LIKE 'finance\_%' LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn.signature);
        IF fn.proname IN ('finance_read','finance_begin','finance_step','finance_delivery') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I',fn.signature,current_database()||'_app');
        END IF;
    END LOOP;
END $$;
