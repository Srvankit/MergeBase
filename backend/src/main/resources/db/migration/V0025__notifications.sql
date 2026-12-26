SET LOCAL lock_timeout='3s';

CREATE TABLE notification (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  recipient_id uuid NOT NULL REFERENCES account(id),
  event_key text NOT NULL,
  category text NOT NULL,
  target_key text NOT NULL,
  read_at timestamptz,
  archived_at timestamptz,
  unique(recipient_id,event_key,category)
);

-- notifications
CREATE TABLE notification_preference (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  version bigint NOT NULL DEFAULT 1 CHECK(version>0),
  user_id uuid NOT NULL REFERENCES account(id) unique,
  inbox_revision bigint NOT NULL DEFAULT 0 CHECK(inbox_revision>=0),
  channels jsonb NOT NULL
);

REVOKE ALL ON notification,notification_preference FROM PUBLIC;

-- Serialize publication at the Flyway transaction boundary. No historical fan-out.
LOCK TABLE outbox IN ACCESS EXCLUSIVE MODE;
INSERT INTO consumer_receipt(id,event_id,consumer)
SELECT gen_random_uuid(),id,'notifications.projector.v1' FROM outbox
ON CONFLICT(event_id,consumer) DO NOTHING;

ALTER TABLE outbox DROP CONSTRAINT outbox_event_type_check,
    ADD CHECK(event_type IN ('notification.changed.v1','interest.changed.v1','recruitment_consent.changed.v1','profile.changed.v1','evidence.changed.v1','audit.recorded.v1','account.changed.v1','session.revoked.v1',
        'organization.changed.v1','membership.changed.v1','installation.changed.v1','repository.changed.v1','issue.synced.v1','learning.progress.v1',
        'proposal.changed.v1','maintainer_consent.changed.v1','funding.changed.v1','bounty.changed.v1',
        'marketplace.request.created.v1','marketplace.library.changed.v1','claim.changed.v1','queue_entry.changed.v1',
        'submission.changed.v1','attempt.created.v1','technical_review.changed.v1',
        'winner_decision.changed.v1','settlement.changed.v1','payout.changed.v1','refund.changed.v1','journal.posted.v1'));

CREATE OR REPLACE FUNCTION verify_audit_reference() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.event_type='audit.recorded.v1' THEN
        IF EXISTS (SELECT FROM mergebase.audit_event a
            WHERE a.id=NEW.aggregate_key::uuid AND a.version=NEW.aggregate_version
            AND a.correlation=(NEW.envelope->>'correlationId')::uuid AND a.created_at=NEW.created_at)
        THEN RETURN NEW; END IF;
    ELSIF current_user=current_database()||'_owner' THEN
        IF NEW.event_type='notification.changed.v1' AND (
            (NEW.envelope->>'aggregateScope'='notification' AND EXISTS
                (SELECT FROM notification WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version))
            OR (NEW.envelope->>'aggregateScope'='recipientInbox' AND EXISTS
                (SELECT FROM notification_preference WHERE user_id=NEW.aggregate_key::uuid
                 AND inbox_revision=NEW.aggregate_version))) THEN RETURN NEW; END IF;
        IF NEW.event_type='interest.changed.v1' AND EXISTS
            (SELECT FROM interest WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='recruitment_consent.changed.v1' AND EXISTS
            (SELECT FROM recruitment_consent WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='profile.changed.v1' AND EXISTS
            (SELECT FROM developer_profile WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='evidence.changed.v1' AND EXISTS
            (SELECT FROM evidence WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='winner_decision.changed.v1' AND EXISTS
            (SELECT FROM winner_decision WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='settlement.changed.v1' AND EXISTS
            (SELECT FROM settlement WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='payout.changed.v1' AND EXISTS
            (SELECT FROM payout WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='refund.changed.v1' AND EXISTS
            (SELECT FROM refund WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='journal.posted.v1' AND EXISTS
            (SELECT FROM journal WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='submission.changed.v1' AND EXISTS
            (SELECT FROM submission WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='attempt.created.v1' AND EXISTS
            (SELECT FROM attempt WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='technical_review.changed.v1' AND EXISTS
            (SELECT FROM technical_review WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='claim.changed.v1' AND EXISTS
            (SELECT FROM claim WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='queue_entry.changed.v1' AND EXISTS
            (SELECT FROM queue_entry WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='marketplace.request.created.v1' AND EXISTS
            (SELECT FROM issue_request WHERE id=NEW.aggregate_key::uuid AND version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
        IF NEW.event_type='marketplace.library.changed.v1' AND EXISTS
            (SELECT FROM account WHERE id=NEW.aggregate_key::uuid AND library_version=NEW.aggregate_version)
        THEN RETURN NEW; END IF;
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

CREATE INDEX inbox ON notification(recipient_id,created_at DESC,id DESC);
DO $$
DECLARE envelope_rule name; identity_rule name;
BEGIN
    SELECT conname INTO STRICT envelope_rule FROM pg_constraint
    WHERE conrelid='mergebase.outbox'::regclass AND contype='c'
      AND pg_get_constraintdef(oid) LIKE '%jsonb_build_object%aggregateId%';
    SELECT conname INTO STRICT identity_rule FROM pg_constraint
    WHERE conrelid='mergebase.outbox'::regclass AND contype='u'
      AND pg_get_constraintdef(oid)='UNIQUE (aggregate_key, aggregate_version, event_type)';
    EXECUTE format('ALTER TABLE outbox DROP CONSTRAINT %I, DROP CONSTRAINT %I',envelope_rule,identity_rule);
END $$;
ALTER TABLE outbox ADD CONSTRAINT event_shape CHECK (
    envelope = jsonb_build_object('id',id,'type',event_type,'aggregateId',aggregate_key::uuid,
        'version',aggregate_version,'correlationId',(envelope->>'correlationId')::uuid,
        'occurredAt',envelope->>'occurredAt') ||
        CASE WHEN event_type='notification.changed.v1'
            THEN jsonb_build_object('aggregateScope',envelope->>'aggregateScope') ELSE '{}'::jsonb END
    AND envelope->>'correlationId' IS NOT NULL AND envelope->>'occurredAt' IS NOT NULL
    AND (event_type<>'notification.changed.v1' OR
        coalesce(envelope->>'aggregateScope','') IN ('notification','recipientInbox')));
CREATE UNIQUE INDEX event_aggregate_revision ON outbox
    (aggregate_key,aggregate_version,event_type,coalesce(envelope->>'aggregateScope',''));

CREATE FUNCTION notice_emit(subject uuid,revision bigint,scope text,trace uuid)
RETURNS void LANGUAGE sql SET search_path=pg_catalog,mergebase,pg_temp AS $$
    INSERT INTO outbox(id,aggregate_key,aggregate_version,event_type,envelope,max_attempts)
    SELECT eid,subject::text,revision,'notification.changed.v1',
        jsonb_build_object('id',eid,'type','notification.changed.v1','aggregateId',subject,
            'aggregateScope',scope,'version',revision,'correlationId',trace,'occurredAt',now()),5
    FROM (SELECT gen_random_uuid() eid) generated
$$;
REVOKE ALL ON FUNCTION notice_emit(uuid,bigint,text,uuid) FROM PUBLIC;

CREATE FUNCTION notice_defaults() RETURNS jsonb LANGUAGE sql IMMUTABLE AS $$
    SELECT '{"muted":[],"email":false,"push":false,"digest":"Off","quiet":false,
        "from":"22:00","until":"07:00","zone":"UTC","reduce":false}'::jsonb
$$;
ALTER TABLE notification_preference ADD CHECK (
    jsonb_typeof(channels)='object' AND channels ?& ARRAY['muted','email','push','digest','quiet','from','until','zone','reduce']
    AND channels - ARRAY['muted','email','push','digest','quiet','from','until','zone','reduce']='{}'
    AND jsonb_typeof(channels->'muted')='array'
    AND channels->'muted' <@ '["Learning","Practice","Achievements","Organization"]'
    AND jsonb_array_length(channels->'muted')=jsonb_array_length(jsonb_path_query_array(
        '["Learning","Practice","Achievements","Organization"]', '$[*] ? (@ == $list[*])',
        jsonb_build_object('list',channels->'muted')))
    AND jsonb_typeof(channels->'email')='boolean' AND jsonb_typeof(channels->'push')='boolean'
    AND jsonb_typeof(channels->'quiet')='boolean' AND jsonb_typeof(channels->'reduce')='boolean'
    AND channels->'digest' IN ('"Off"','"Daily"','"Weekly"')
    AND channels->>'zone' IS NOT NULL AND channels->>'zone' IN
        ('UTC','Asia/Kolkata','Europe/London','America/New_York','Asia/Tokyo','Australia/Sydney')
    AND coalesce(channels->>'from','') ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'
    AND coalesce(channels->>'until','') ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$');
ALTER TABLE notification ADD CHECK(event_key=event_key::uuid::text AND target_key=target_key::uuid::text),
    ADD CHECK(category IN ('Marketplace','Funding','Claims','Reviews','Governance','Recruitment',
        'Learning','Practice','Achievements','Organization'));

CREATE FUNCTION notice_spec(bid uuid) RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT s.requirements || jsonb_build_object('title',s.title)
    FROM market_catalog('funded-'||bid) m JOIN bounty b ON b.id=bid
    JOIN specification s ON s.id=b.spec_id AND s.proposal_id=b.proposal_id
    JOIN funding f ON f.id=b.funding_id AND f.spec_id=s.id
    WHERE m.listed AND m.item->>'key'='funded-'||bid
$$;

-- Only the exact emitting revision may be projected. Recheck this relationship at disclosure.
CREATE FUNCTION notice_candidates(job outbox)
RETURNS TABLE(uid uuid,role_name text,category text,title text)
LANGUAGE plpgsql STABLE SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE ref uuid:=job.aggregate_key::uuid; rev bigint:=job.aggregate_version;
BEGIN
    CASE job.event_type
    WHEN 'interest.changed.v1' THEN
        RETURN QUERY SELECT CASE WHEN i.status='sent' THEN i.recipient_id ELSE i.sender_id END,
            CASE WHEN i.status='sent' THEN 'Hunter' ELSE 'Company' END,'Recruitment'::text,
            CASE WHEN i.status='sent' THEN 'Introduction received' ELSE 'Introduction response received' END
        FROM recruitment_current i WHERE i.id=ref AND i.version=rev
          AND ((rev=1 AND i.status='sent') OR (rev=2 AND i.status IN ('accepted','declined')));
    WHEN 'learning.progress.v1' THEN
        RETURN QUERY SELECT p.user_id,'Learner'::text,
            CASE p.status WHEN 'passed' THEN 'Achievements' WHEN 'matched' THEN 'Practice' ELSE 'Learning' END,
            CASE p.status WHEN 'passed' THEN 'Achievement recorded' WHEN 'matched' THEN 'Practice completed'
                ELSE 'Learning milestone reached' END
        FROM progress p JOIN content c ON c.id=p.content_id AND c.publication='published'
        WHERE p.id=ref AND p.version=rev AND p.status IN ('passed','matched','complete')
          AND (c.repo_id IS NULL OR EXISTS(SELECT FROM github_public() r WHERE r.id=c.repo_id));
    WHEN 'membership.changed.v1' THEN
        RETURN QUERY SELECT m.user_id,'Company'::text,'Organization'::text,'Membership updated'::text
        FROM membership m JOIN organization o ON o.id=m.org_id
        WHERE m.id=ref AND m.version=rev AND m.active AND m.seat<>'owner' AND o.verification<>'restricted';
    WHEN 'evidence.changed.v1' THEN
        RETURN QUERY SELECT e.user_id,'Hunter'::text,'Achievements'::text,'Professional evidence updated'::text
        FROM evidence e WHERE e.id=ref AND e.version=rev AND e.invalidated_at IS NULL
          AND EXISTS(SELECT FROM reputation_work(e.user_id) w WHERE w.eid=e.id AND w.visible);

    WHEN 'organization.changed.v1' THEN
        RETURN QUERY SELECT m.user_id,'Company'::text,'Organization'::text,'Organization updated'::text
        FROM organization o JOIN membership m ON m.org_id=o.id AND m.active AND m.seat='owner'
        JOIN audit_event original ON original.id=o.id AND original.user_id=m.user_id AND original.action='company.create'
        WHERE o.id=ref AND o.version=rev AND o.verification<>'restricted'
          AND EXISTS(SELECT FROM audit_event e WHERE e.org_id=o.id AND e.actor_kind='SYSTEM'
              AND e.correlation=(job.envelope->>'correlationId')::uuid AND e.resource_key='organization:'||ref);
    WHEN 'proposal.changed.v1','maintainer_consent.changed.v1','funding.changed.v1','bounty.changed.v1' THEN
        RETURN QUERY SELECT p.sponsor_id,'Funder'::text,
            CASE job.event_type WHEN 'funding.changed.v1' THEN 'Funding'
                WHEN 'bounty.changed.v1' THEN 'Marketplace' ELSE 'Governance' END,
            CASE job.event_type WHEN 'funding.changed.v1' THEN 'Simulated funding updated'
                WHEN 'bounty.changed.v1' THEN 'Bounty status updated'
                WHEN 'proposal.changed.v1' THEN 'Proposal decision available' ELSE 'Maintainer decision updated' END
        FROM proposal p JOIN github_public() r ON r.id=p.repo_id
        WHERE NOT EXISTS(SELECT FROM webhook_receipt w WHERE w.disputed_issue=p.issue_id)
          AND NOT EXISTS(SELECT FROM repository_grant g WHERE g.repo_id=r.id AND g.uncertain AND g.revoked_at IS NULL)
          AND CASE job.event_type
            WHEN 'proposal.changed.v1' THEN p.id=ref AND p.version=rev AND p.status IN ('approved','denied','blocked')
            WHEN 'maintainer_consent.changed.v1' THEN EXISTS(SELECT FROM specification s
                JOIN maintainer_consent m ON m.spec_id=s.id WHERE s.proposal_id=p.id AND m.id=ref AND m.version=rev)
            WHEN 'funding.changed.v1' THEN EXISTS(SELECT FROM specification s JOIN funding f ON f.spec_id=s.id
                WHERE s.proposal_id=p.id AND f.id=ref AND f.version=rev AND f.state<>'pending')
            ELSE EXISTS(SELECT FROM bounty b WHERE b.proposal_id=p.id AND b.id=ref AND b.version=rev
                AND competition_ready(b.id,statement_timestamp())) END;
    WHEN 'queue_entry.changed.v1' THEN
        RETURN QUERY SELECT q.hunter_id,'Hunter'::text,'Claims'::text,
            CASE WHEN q.state='expired' THEN 'Queue offer expired' ELSE 'Queue offer available' END
        FROM queue_entry q WHERE q.id=ref AND q.version=rev AND q.offered_at IS NOT NULL
            AND (q.state='expired' OR (q.state='offered' AND q.expires_at>statement_timestamp())) AND competition_ready(q.bounty_id,statement_timestamp());
    WHEN 'claim.changed.v1' THEN
        RETURN QUERY SELECT c.hunter_id,'Hunter'::text,'Claims'::text,'Claim status updated'::text
        FROM claim c WHERE c.id=ref AND c.version=rev AND c.state='expired'
            AND competition_ready(c.bounty_id,statement_timestamp());

    WHEN 'attempt.created.v1' THEN
        RETURN QUERY SELECT mc.reviewer_id,'Maintainer'::text,'Reviews'::text,'Contribution awaiting review'::text
        FROM attempt a JOIN submission s ON s.id=a.submission_id JOIN claim c ON c.id=s.claim_id
        JOIN bounty b ON b.id=c.bounty_id AND b.spec_id=a.spec_id JOIN proposal p ON p.id=b.proposal_id
        JOIN funding f ON f.id=b.funding_id JOIN maintainer_consent mc ON mc.id=f.consent_id
        WHERE a.id=ref AND a.version=rev AND mc.reviewer_id NOT IN (c.hunter_id,p.sponsor_id)
            AND contribution_reviewer(mc.reviewer_id,s.repo_id) AND competition_ready(b.id,statement_timestamp())
            AND NOT EXISTS(SELECT FROM technical_review tr WHERE tr.attempt_id=a.id);
    WHEN 'technical_review.changed.v1' THEN
        RETURN QUERY SELECT c.hunter_id,'Hunter'::text,'Reviews'::text,
            CASE t.decision WHEN 'changes' THEN 'Changes requested' WHEN 'accepted' THEN 'Contribution accepted'
                ELSE 'Contribution decision available' END
        FROM technical_review t JOIN attempt a ON a.id=t.attempt_id JOIN submission s ON s.id=a.submission_id
        JOIN claim c ON c.id=s.claim_id JOIN github_public() r ON r.id=s.repo_id
        JOIN bounty b ON b.id=c.bounty_id
        WHERE t.id=ref AND t.version=rev
          AND NOT EXISTS(SELECT FROM webhook_receipt h WHERE h.disputed_issue=b.issue_id)
          AND NOT EXISTS(SELECT FROM repository_grant g
            WHERE g.repo_id=r.id AND g.uncertain AND g.revoked_at IS NULL);
    WHEN 'winner_decision.changed.v1','settlement.changed.v1','payout.changed.v1' THEN
        RETURN QUERY SELECT party.account_id,party.label,
            CASE WHEN job.event_type='winner_decision.changed.v1' THEN 'Reviews' ELSE 'Funding' END,
            CASE job.event_type WHEN 'winner_decision.changed.v1' THEN 'Winner decision available'
                WHEN 'settlement.changed.v1' THEN 'Simulated settlement updated' ELSE 'Simulated payout updated' END
        FROM winner_decision w JOIN claim c ON c.id=w.claim_id JOIN bounty b ON b.id=w.bounty_id
        JOIN proposal p ON p.id=b.proposal_id JOIN github_public() r ON r.id=p.repo_id
        LEFT JOIN settlement st ON st.winner_id=w.id LEFT JOIN payout po ON po.settlement_id=st.id
        CROSS JOIN LATERAL (VALUES(c.hunter_id,'Hunter'),(p.sponsor_id,'Funder')) party(account_id,label)
        WHERE NOT EXISTS(SELECT FROM webhook_receipt h WHERE h.disputed_issue=b.issue_id OR (h.payout_id=po.id AND h.conflict))
          AND NOT EXISTS(SELECT FROM repository_grant g WHERE g.repo_id=r.id AND g.uncertain AND g.revoked_at IS NULL)
          AND CASE job.event_type WHEN 'winner_decision.changed.v1' THEN w.id=ref AND w.version=rev
            WHEN 'settlement.changed.v1' THEN st.id=ref AND st.version=rev
            ELSE po.id=ref AND po.version=rev AND party.label='Hunter' END;
    ELSE RETURN;
    END CASE;
END $$;

CREATE FUNCTION notice_pending(job outbox) RETURNS boolean LANGUAGE plpgsql STABLE
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE ref uuid:=job.aggregate_key::uuid; rev bigint:=job.aggregate_version;
BEGIN
    CASE job.event_type
    WHEN 'interest.changed.v1' THEN
        RETURN EXISTS(SELECT FROM interest WHERE id=ref AND version=rev
            AND ((version=1 AND status='sent') OR (version=2 AND status IN ('accepted','declined'))));
    WHEN 'learning.progress.v1' THEN
        RETURN EXISTS(SELECT FROM progress WHERE id=ref AND version=rev
            AND status IN ('passed','matched','complete'));
    WHEN 'membership.changed.v1' THEN
        RETURN EXISTS(SELECT FROM membership WHERE id=ref AND version=rev
            AND active AND seat<>'owner');
    WHEN 'evidence.changed.v1' THEN
        RETURN EXISTS(SELECT FROM evidence WHERE id=ref AND version=rev
            AND invalidated_at IS NULL);
    WHEN 'organization.changed.v1' THEN
        RETURN EXISTS(SELECT FROM organization WHERE id=ref AND version=rev
            AND EXISTS(SELECT FROM audit_event a WHERE a.org_id=organization.id AND a.actor_kind='SYSTEM' AND a.correlation=(job.envelope->>'correlationId')::uuid));
    WHEN 'proposal.changed.v1' THEN
        RETURN EXISTS(SELECT FROM proposal WHERE id=ref AND version=rev
            AND status IN ('approved','denied','blocked'));
    WHEN 'maintainer_consent.changed.v1' THEN
        RETURN EXISTS(SELECT FROM maintainer_consent WHERE id=ref AND version=rev);
    WHEN 'funding.changed.v1' THEN
        RETURN EXISTS(SELECT FROM funding WHERE id=ref AND version=rev
            AND state<>'pending');
    WHEN 'bounty.changed.v1' THEN
        RETURN EXISTS(SELECT FROM bounty WHERE id=ref AND version=rev);
    WHEN 'queue_entry.changed.v1' THEN
        RETURN EXISTS(SELECT FROM queue_entry WHERE id=ref AND version=rev
            AND offered_at IS NOT NULL AND (state='expired' OR (state='offered' AND expires_at>statement_timestamp())));
    WHEN 'claim.changed.v1' THEN
        RETURN EXISTS(SELECT FROM claim WHERE id=ref AND version=rev
            AND state='expired');
    WHEN 'attempt.created.v1' THEN
        RETURN EXISTS(SELECT FROM attempt WHERE id=ref AND version=rev
            AND NOT EXISTS(SELECT FROM technical_review tr WHERE tr.attempt_id=attempt.id));
    WHEN 'technical_review.changed.v1' THEN
        RETURN EXISTS(SELECT FROM technical_review WHERE id=ref AND version=rev);
    WHEN 'winner_decision.changed.v1' THEN
        RETURN EXISTS(SELECT FROM winner_decision WHERE id=ref AND version=rev);
    WHEN 'settlement.changed.v1' THEN
        RETURN EXISTS(SELECT FROM settlement WHERE id=ref AND version=rev);
    WHEN 'payout.changed.v1' THEN
        RETURN EXISTS(SELECT FROM payout WHERE id=ref AND version=rev);
    ELSE RETURN false;
    END CASE;
END $$;

CREATE FUNCTION notice_lock(uid uuid) RETURNS void LANGUAGE sql AS $$
    SELECT pg_advisory_xact_lock(hashtextextended('notification:'||uid,0))
$$;

CREATE FUNCTION notice_project(secret text,source_id uuid) RETURNS text LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE job outbox; candidate record; nid uuid; result text:='unsupported'; ev uuid:=gen_random_uuid();
BEGIN
    PERFORM identity_guard(secret);
    SELECT * INTO job FROM outbox WHERE id=source_id FOR UPDATE SKIP LOCKED;
    IF NOT FOUND THEN RETURN 'unavailable'; END IF;
    IF EXISTS(SELECT FROM consumer_receipt WHERE event_id=source_id AND consumer='notifications.projector.v1')
        THEN RETURN 'processed'; END IF;
    IF job.event_type IN ('notification.changed.v1','audit.recorded.v1','marketplace.library.changed.v1',
        'profile.changed.v1','recruitment_consent.changed.v1') THEN result:='excluded'; END IF;
    FOR candidate IN SELECT * FROM notice_candidates(job) ORDER BY uid LOOP
        PERFORM notice_lock(candidate.uid);
        IF NOT EXISTS(SELECT FROM notice_candidates(job) x JOIN account a ON a.id=x.uid
            JOIN user_role u ON u.user_id=a.id AND u.role_name=x.role_name AND u.revoked_at IS NULL
            WHERE x.uid=candidate.uid AND a.status='active' AND x.category=candidate.category)
            THEN RAISE EXCEPTION 'Recipient unavailable' USING ERRCODE='40001'; END IF;
        IF EXISTS(SELECT FROM notification_preference WHERE user_id=candidate.uid
            AND channels->'muted' ? candidate.category) THEN
            IF result<>'projected' THEN result:='muted'; END IF;
            CONTINUE;
        END IF;
        INSERT INTO notification(recipient_id,event_key,category,target_key)
        VALUES(candidate.uid,job.id::text,candidate.category,job.aggregate_key)
        ON CONFLICT(recipient_id,event_key,category) DO NOTHING RETURNING id INTO nid;
        IF FOUND THEN PERFORM notice_emit(nid,1,'notification',ev); END IF;
        result:='projected';
    END LOOP;
    -- A supported exact revision can be temporarily invisible. Do not ACK it
    -- merely because a live authorization join produced no recipients.
    IF result='unsupported' AND notice_pending(job) THEN RETURN 'unresolved'; END IF;
    IF result='projected' THEN
        INSERT INTO audit_event(id,actor_kind,action,resource_key,correlation,outcome,metadata)
        VALUES(ev,'WORKER','notification.project','outbox:'||job.id,ev,'SUCCESS','{"source":"SCHEDULED"}');
        PERFORM identity_event('audit.recorded.v1',ev,1,ev,5);
    END IF;
    INSERT INTO consumer_receipt(id,event_id,consumer) VALUES(gen_random_uuid(),source_id,'notifications.projector.v1');
    RETURN result;
END $$;

CREATE FUNCTION notice_visible(subject uuid,session_id uuid)
RETURNS TABLE(item notification,role_name text,title text) LANGUAGE sql STABLE
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT n,x.role_name,x.title FROM notification n
    JOIN outbox o ON o.id=n.event_key::uuid AND o.aggregate_key=n.target_key
    CROSS JOIN LATERAL notice_candidates(o) x
    JOIN account a ON a.id=x.uid AND a.status='active'
    JOIN browser_session b ON b.id=session_id AND b.user_id=a.id AND b.active_role=x.role_name
    JOIN user_role u ON u.user_id=a.id AND u.role_name=x.role_name AND u.revoked_at IS NULL
    LEFT JOIN notification_preference p ON p.user_id=a.id
    WHERE n.recipient_id=subject AND x.uid=subject AND x.category=n.category
      AND b.revoked_at IS NULL AND least(b.expires_at,b.absolute_end)>statement_timestamp()
      AND NOT coalesce(p.channels->'muted' ? n.category,false)
$$;

CREATE FUNCTION notice_fold(state bytea,entry notification) RETURNS bytea LANGUAGE sql IMMUTABLE AS $$
    SELECT sha256(coalesce(state,''::bytea)||uuid_send(entry.id)||int8send(entry.version))
$$;
CREATE AGGREGATE notice_digest(notification) (SFUNC=notice_fold,STYPE=bytea);

CREATE FUNCTION notice_page(secret text,subject uuid,session_id uuid,focus uuid,scope text,
    words text,facet text,newest boolean,lim int,skip_count int,writing boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE result jsonb;
BEGIN
    IF NOT market_member(secret,subject,session_id) THEN RETURN NULL; END IF;
    IF writing THEN PERFORM notice_lock(subject); END IF;
    WITH visible AS MATERIALIZED (SELECT * FROM notice_visible(subject,session_id)),
    page AS (
        SELECT (item).id,(item).created_at, jsonb_build_object('id',(item).id,'category',(item).category,
            'read',(item).read_at IS NOT NULL,'archived',(item).archived_at IS NOT NULL,
            'role',role_name,'title',title,'createdAt',(item).created_at,
            'summary',CASE WHEN (item).category='Funding' THEN 'Review the simulated financial status.'
                ELSE 'Review this update in your authorized workspace.' END) body
        FROM visible WHERE (focus IS NULL OR (item).id=focus)
          AND (focus IS NOT NULL OR ((item).archived_at IS NOT NULL)=(facet='archived'))
          AND (facet<>'unread' OR (item).read_at IS NULL)
          AND (facet IN ('all','archived','unread') OR (item).category=facet)
          AND strpos(lower(title||' '||role_name||' '||(item).category),lower(words))>0
        ORDER BY CASE WHEN newest THEN (item).created_at END DESC,(item).created_at,
            CASE WHEN newest THEN (item).id END DESC,(item).id
        LIMIT least(101,lim+1) OFFSET skip_count
    )
    SELECT jsonb_build_object('items',coalesce((SELECT jsonb_agg(body) FROM page),'[]'),
        'unread',count(*) FILTER(WHERE (item).read_at IS NULL AND (item).archived_at IS NULL),
        'preferences',coalesce((SELECT channels FROM notification_preference WHERE user_id=subject),notice_defaults()),
        'pageRevision',coalesce(encode(notice_digest(item ORDER BY (item).id),'hex'),''),
        'revision',CASE WHEN scope='preferences' THEN coalesce(
            (SELECT version::text FROM notification_preference WHERE user_id=subject),'1')
            WHEN focus IS NOT NULL THEN max((item).version) FILTER(WHERE (item).id=focus)::text
            ELSE coalesce(encode(notice_digest(item ORDER BY (item).id)
                FILTER(WHERE (item).archived_at IS NULL),'hex'),'') END)
    INTO result FROM visible;
    RETURN result;
END $$;

CREATE FUNCTION notice_write(secret text,subject uuid,session_id uuid,focus uuid,op text,
    expected text,input jsonb,trace uuid) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE revision bigint; actual text; changed bigint;
BEGIN
    IF NOT market_member(secret,subject,session_id) THEN RETURN false; END IF;
    PERFORM notice_lock(subject);
    IF op='preferences' THEN
        IF coalesce((SELECT version::text FROM notification_preference WHERE user_id=subject),'1')<>expected
            THEN RETURN false; END IF;
        INSERT INTO notification_preference(user_id,channels) VALUES(subject,notice_defaults())
            ON CONFLICT(user_id) DO NOTHING;
        UPDATE notification_preference SET version=version+1,channels=input
            WHERE user_id=subject AND channels<>input;
        RETURN true;
    ELSIF op='readAll' AND focus IS NULL THEN
        WITH eligible AS MATERIALIZED (SELECT item FROM notice_visible(subject,session_id)
            WHERE (item).archived_at IS NULL),
        snapshot AS (SELECT coalesce(encode(notice_digest(item ORDER BY (item).id),'hex'),'') tag FROM eligible),
        mutations AS (
            UPDATE notification n SET read_at=clock_timestamp(),version=n.version+1
            FROM eligible e WHERE n.id=(e.item).id AND n.recipient_id=subject AND n.read_at IS NULL
              AND (SELECT tag FROM snapshot)=expected RETURNING n.id
        ) SELECT tag,(SELECT count(*) FROM mutations) INTO actual,changed FROM snapshot;
        IF actual IS DISTINCT FROM expected THEN RETURN false; END IF;
        IF changed>0 THEN
            INSERT INTO notification_preference AS p(user_id,channels,inbox_revision)
            VALUES(subject,notice_defaults(),1) ON CONFLICT(user_id) DO UPDATE
                SET inbox_revision=p.inbox_revision+1 RETURNING inbox_revision INTO revision;
            PERFORM notice_emit(subject,revision,'recipientInbox',trace);
        END IF;
        RETURN true;
    ELSIF op IN ('read','unread','archive','restore') AND focus IS NOT NULL THEN
        WITH authorized AS MATERIALIZED (SELECT item FROM notice_visible(subject,session_id)
            WHERE (item).id=focus AND (item).version::text=expected),
        mutations AS (
            UPDATE notification n SET version=n.version+1,
              read_at=CASE op WHEN 'read' THEN clock_timestamp() WHEN 'unread' THEN NULL ELSE n.read_at END,
              archived_at=CASE op WHEN 'archive' THEN clock_timestamp() WHEN 'restore' THEN NULL ELSE n.archived_at END
            FROM authorized a WHERE n.id=(a.item).id AND n.recipient_id=subject AND
                CASE op WHEN 'read' THEN n.read_at IS NULL WHEN 'unread' THEN n.read_at IS NOT NULL
                WHEN 'archive' THEN n.archived_at IS NULL ELSE n.archived_at IS NOT NULL END
            RETURNING n.version
        ) SELECT (SELECT version FROM mutations) INTO revision FROM authorized;
        IF NOT FOUND THEN RETURN false; END IF;
        IF revision IS NOT NULL THEN PERFORM notice_emit(focus,revision,'notification',trace); END IF;
        RETURN true;
    END IF;
    RETURN false;
END $$;
DO $$
DECLARE fn record;
BEGIN
    FOR fn IN SELECT oid::regprocedure signature,proname FROM pg_proc
        WHERE pronamespace='mergebase'::regnamespace AND proname LIKE 'notice\_%' AND prokind='f' LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn.signature);
        IF fn.proname IN ('notice_page','notice_write','notice_spec','notice_project') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I',fn.signature,current_database()||'_app');
        END IF;
    END LOOP;
END $$;

CREATE FUNCTION notice_report(secret text,token_digest text,area text,target uuid,inspection boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE staff record; result jsonb;
BEGIN
    SELECT * INTO staff FROM ops_live(secret,token_digest,false);
    IF NOT FOUND THEN RETURN NULL; END IF;
    IF (staff.role_label='Moderator' AND area IN ('users','repositories','bounties'))
       OR (staff.role_label='Verification administrator' AND area IN ('repositories','verification')) THEN
        IF inspection AND target IS NULL THEN RETURN NULL; END IF;
        SELECT jsonb_agg(jsonb_build_object('id',id,'title',area,'status',status,'version',version,
            'fields','{}'::jsonb) ORDER BY id) INTO result FROM (
            SELECT * FROM (
                SELECT id,status,version FROM account WHERE area='users'
                UNION ALL SELECT id,verification,version FROM repository WHERE area='repositories'
                UNION ALL SELECT id,status,version FROM bounty WHERE area='bounties'
                UNION ALL SELECT id,verification,version FROM organization WHERE area='verification'
            ) resources WHERE target IS NULL OR id=target ORDER BY id LIMIT 100
        ) rows_found;
        RETURN coalesce(result,'[]');
    END IF;
    IF inspection THEN RETURN NULL; END IF;
    IF area IN ('notifications','dashboard','system','analytics') AND target IS NULL THEN
        RETURN jsonb_build_array(jsonb_build_object('id',staff.uid,'title','Notification processing',
            'status','snapshot','version',1,'fields',jsonb_build_object('unprocessed',
            (SELECT count(*) FROM outbox o WHERE o.event_type NOT IN ('notification.changed.v1','audit.recorded.v1')
                AND NOT EXISTS(SELECT FROM consumer_receipt c WHERE c.event_id=o.id
                    AND c.consumer='notifications.projector.v1'))::text)));
    END IF;
    IF (staff.role_label='Dispute administrator' AND area='disputes')
        OR (staff.role_label='Financial administrator' AND area IN
            ('settlements','winners','transactions','payouts','ledger','reconciliation','refunds')) THEN
        RETURN resolution_report(secret,token_digest,area,target);
    END IF;
    -- A report-area grant alone does not establish a supported domain projection.
    RETURN NULL;
END $$;
REVOKE ALL ON FUNCTION notice_report(text,text,text,uuid,boolean) FROM PUBLIC;
DO $$ BEGIN
    EXECUTE format('GRANT EXECUTE ON FUNCTION notice_report(text,text,text,uuid,boolean) TO %I',
        current_database()||'_app');
END $$;
