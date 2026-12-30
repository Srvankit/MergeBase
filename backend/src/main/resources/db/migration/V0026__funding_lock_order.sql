-- B17. Replace in place to retain owner, search paths and EXECUTE grants.
SET LOCAL lock_timeout = '3s';

CREATE OR REPLACE FUNCTION finance_step(proof text,fid uuid,task text,trace uuid) RETURNS bigint
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE p proposal; f funding; reason text; bid uuid;
BEGIN
    PERFORM identity_guard(proof);
    -- participant() already locks the actor before governance_role and proposal.
    -- These immutable edges locate lock targets only. finance_guard remains mandatory.
    IF task IN ('dispatch','activate') THEN
        PERFORM FROM account a WHERE a.id IN (
            SELECT actor.id FROM funding x JOIN specification s ON s.id=x.spec_id
            JOIN proposal q ON q.id=s.proposal_id JOIN maintainer_consent mc ON mc.id=x.consent_id
            CROSS JOIN LATERAL (VALUES(q.sponsor_id),(mc.reviewer_id)) actor(id)
            WHERE x.id=fid
        ) ORDER BY a.id FOR SHARE;
    END IF;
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

CREATE OR REPLACE FUNCTION resolution_lock(bid uuid) RETURNS void LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE actors uuid[]; uid uuid;
BEGIN
    -- Lock known parties before competition and issue locks. The command and
    -- dispatch functions still re-read and fence the complete set under lock.
    PERFORM FROM account WHERE id IN (SELECT p.uid FROM resolution_parties(bid) p)
        ORDER BY id FOR SHARE;
    SELECT ARRAY(SELECT DISTINCT hunter_id FROM claim WHERE bounty_id=bid AND state='submitted' ORDER BY hunter_id) INTO actors;
    FOREACH uid IN ARRAY actors LOOP
        PERFORM pg_advisory_xact_lock(hashtextextended('competition:'||uid,0));
    END LOOP;
    PERFORM FROM issue WHERE id=(SELECT issue_id FROM bounty WHERE id=bid) FOR UPDATE;
    PERFORM FROM bounty WHERE id=bid FOR UPDATE;
    IF NOT FOUND OR EXISTS(SELECT FROM claim WHERE bounty_id=bid AND state='submitted' AND NOT hunter_id=ANY(actors))
        THEN RAISE EXCEPTION 'Changed participants' USING ERRCODE='40001'; END IF;
    FOREACH uid IN ARRAY actors LOOP PERFORM competition_lock(uid,bid); END LOOP;
    PERFORM FROM claim WHERE bounty_id=bid FOR UPDATE;
    PERFORM FROM funding WHERE id=(SELECT funding_id FROM bounty WHERE id=bid) FOR UPDATE;
END $$;
