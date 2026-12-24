SET LOCAL lock_timeout='3s';

CREATE TABLE submission (
    id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0), claim_id uuid NOT NULL UNIQUE REFERENCES claim,
    pr_id bigint NOT NULL UNIQUE CHECK(pr_id>0), repo_id uuid NOT NULL REFERENCES repository,
    pr_number bigint NOT NULL CHECK(pr_number>0), UNIQUE(repo_id,pr_number)
);
CREATE TABLE attempt (
    id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version=1), submission_id uuid NOT NULL REFERENCES submission,
    revision integer NOT NULL CHECK(revision>0), head_sha text NOT NULL CHECK(head_sha ~ '^[0-9a-f]{40}$'),
    spec_id uuid NOT NULL REFERENCES specification, submitted_at timestamptz NOT NULL,
    input jsonb NOT NULL CHECK(jsonb_typeof(input)='object'),
    evidence jsonb NOT NULL CHECK(jsonb_typeof(evidence)='object'),
    UNIQUE(submission_id,revision), UNIQUE(submission_id,head_sha)
);
CREATE TABLE technical_review (
    id uuid PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version=1),
    attempt_id uuid NOT NULL UNIQUE REFERENCES attempt, reviewer_id uuid NOT NULL REFERENCES account,
    decision text NOT NULL CHECK(decision IN ('changes','accepted','rejected')),
    reason text NOT NULL CHECK(length(btrim(reason)) BETWEEN 1 AND 2000),
    findings text NOT NULL, compliant boolean NOT NULL, evidence jsonb NOT NULL,
    CHECK(decision<>'accepted' OR compliant)
);
REVOKE ALL ON submission,attempt,technical_review FROM PUBLIC;
CREATE INDEX submission_repository ON submission(repo_id,created_at,id);
CREATE FUNCTION contribution_immutable() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog AS $$
BEGIN
    IF TG_TABLE_NAME='submission' AND TG_OP='UPDATE' AND NEW.version=OLD.version+1
        AND to_jsonb(NEW)-'version'=to_jsonb(OLD)-'version' THEN RETURN NEW; END IF;
    RAISE EXCEPTION 'Immutable contribution evidence';
END $$;
CREATE TRIGGER preserve_submission BEFORE UPDATE OR DELETE ON submission FOR EACH ROW EXECUTE FUNCTION contribution_immutable();
CREATE TRIGGER preserve_attempt BEFORE UPDATE OR DELETE ON attempt FOR EACH ROW EXECUTE FUNCTION contribution_immutable();
CREATE TRIGGER preserve_review BEFORE UPDATE OR DELETE ON technical_review FOR EACH ROW EXECUTE FUNCTION contribution_immutable();

ALTER TABLE outbox DROP CONSTRAINT outbox_event_type_check,
    ADD CHECK(event_type IN ('audit.recorded.v1','account.changed.v1','session.revoked.v1',
        'organization.changed.v1','membership.changed.v1','installation.changed.v1','repository.changed.v1','issue.synced.v1','learning.progress.v1',
        'proposal.changed.v1','maintainer_consent.changed.v1','funding.changed.v1','bounty.changed.v1',
        'marketplace.request.created.v1','marketplace.library.changed.v1','claim.changed.v1','queue_entry.changed.v1',
        'submission.changed.v1','attempt.created.v1','technical_review.changed.v1'));

CREATE OR REPLACE FUNCTION verify_audit_reference() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.event_type='audit.recorded.v1' THEN
        IF EXISTS (SELECT FROM mergebase.audit_event a
            WHERE a.id=NEW.aggregate_key::uuid AND a.version=NEW.aggregate_version
            AND a.correlation=(NEW.envelope->>'correlationId')::uuid AND a.created_at=NEW.created_at)
        THEN RETURN NEW; END IF;
    ELSIF current_user=current_database()||'_owner' THEN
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




CREATE FUNCTION contribution_reviewer(uid uuid,rid uuid) RETURNS boolean
LANGUAGE sql STABLE SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT EXISTS(SELECT FROM repository_grant g JOIN github_public() pub ON pub.id=g.repo_id
        WHERE g.repo_id=rid AND g.user_id=uid AND g.capability='admin' AND g.revoked_at IS NULL
        AND NOT g.uncertain AND g.checked_at>clock_timestamp()-interval '15 minutes')
$$;

CREATE FUNCTION contribution_actor(proof text,uid uuid,sid uuid,role_key text) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM identity_guard(proof);
    PERFORM FROM account a JOIN browser_session bs ON bs.user_id=a.id JOIN user_role u ON u.user_id=a.id
        WHERE a.id=uid AND a.status='active' AND u.role_name=role_key AND u.revoked_at IS NULL
        AND bs.id=sid AND bs.active_role=role_key AND role_key IN ('Hunter','Maintainer')
        AND bs.revoked_at IS NULL AND bs.expires_at>clock_timestamp() AND bs.absolute_end>clock_timestamp() FOR SHARE;
    RETURN FOUND;
END $$;

CREATE FUNCTION contribution_context(proof text,uid uuid,sid uuid,role_key text,target uuid,reviewing boolean,writing boolean)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE cid uuid; c claim; result jsonb;
BEGIN
    PERFORM identity_guard(proof);
    IF reviewing THEN
        SELECT s.claim_id INTO cid FROM submission s JOIN attempt a ON a.submission_id=s.id WHERE a.id=target;
    ELSE cid:=target; END IF;
    SELECT * INTO c FROM claim WHERE id=cid;
    IF NOT FOUND THEN RETURN NULL; END IF;
    IF writing THEN
        PERFORM competition_lock(c.hunter_id,c.bounty_id);
        PERFORM FROM claim WHERE id=cid FOR UPDATE;
        PERFORM FROM external_identity WHERE user_id=c.hunter_id FOR SHARE;
        PERFORM FROM repository_grant g JOIN bounty b ON b.id=c.bounty_id JOIN proposal p ON p.id=b.proposal_id
            WHERE g.repo_id=p.repo_id AND g.user_id=uid FOR SHARE OF g;
    END IF;
    IF NOT contribution_actor(proof,uid,sid,role_key) THEN RETURN NULL; END IF;
    SELECT jsonb_strip_nulls(jsonb_build_object('claim',cl.id,'claimState',cl.state,'version',cl.version,
        'bounty',b.id,'status',b.status,'deadline',b.deadline,'edition',sp.edition,'spec',sp.id,
        'criteria',jsonb_array_length(sp.requirements->'criteria'),'subject',e.subject,
        'installation',inst.github_id,'repository',r.id,'repo',r.github_id,'name',r.full_name,'issueNumber',i.issue_no,'issue',i.github_id,'issueState',i.status,'repoVersion',r.version,'grantVersion',g.version,'issueVersion',i.version,
        'restricted',EXISTS(SELECT FROM webhook_receipt WHERE disputed_issue=i.id),
        'current',hunter.status='active' AND EXISTS(SELECT FROM user_role u WHERE u.user_id=cl.hunter_id
            AND u.role_name='Hunter' AND u.revoked_at IS NULL) AND p.status='approved'
            AND f.state='confirmed' AND f.hold_reason IS NULL AND mc.decision='Granted'
            AND mc.spec_id=sp.id AND mc.installation_id=r.installation_id AND inst.user_id=mc.reviewer_id
            AND g.user_id=mc.reviewer_id AND g.repo_id=r.id AND g.capability='admin' AND g.revoked_at IS NULL
            AND EXISTS(SELECT FROM account sponsor JOIN user_role sr ON sr.user_id=sponsor.id
                WHERE sponsor.id=p.sponsor_id AND sponsor.status='active' AND sr.role_name='Funder' AND sr.revoked_at IS NULL)
            AND EXISTS(SELECT FROM user_role mr WHERE mr.user_id=mc.reviewer_id
                AND mr.role_name='Maintainer' AND mr.revoked_at IS NULL)
            AND NOT g.uncertain AND g.authority_period=mc.authority_period AND g.checked_at>clock_timestamp()-interval '15 minutes',
        'submission',s.id,'pr',s.pr_id,'number',s.pr_number,'latest',a.id,'head',a.head_sha,
        'base',a.evidence->>'baseRef','revision',a.revision,'decision',t.decision))
    INTO result FROM claim cl JOIN bounty b ON b.id=cl.bounty_id JOIN specification sp ON sp.id=cl.spec_id
    JOIN proposal p ON p.id=b.proposal_id JOIN issue i ON i.id=b.issue_id JOIN repository r ON r.id=i.repo_id
    JOIN installation inst ON inst.id=r.installation_id JOIN github_public() pub ON pub.id=r.id JOIN account hunter ON hunter.id=cl.hunter_id
    JOIN external_identity e ON e.user_id=cl.hunter_id AND e.provider='github'
    JOIN funding f ON f.id=b.funding_id JOIN maintainer_consent mc ON mc.id=f.consent_id
    JOIN repository_grant g ON g.id=mc.grant_id
    LEFT JOIN submission s ON s.claim_id=cl.id
    LEFT JOIN LATERAL (SELECT * FROM attempt WHERE submission_id=s.id ORDER BY revision DESC LIMIT 1) a ON true
    LEFT JOIN technical_review t ON t.attempt_id=a.id
    WHERE cl.id=cid AND NOT EXISTS(SELECT FROM repository_grant x WHERE x.repo_id=r.id AND x.uncertain AND x.revoked_at IS NULL)
      AND ((role_key='Hunter' AND uid=cl.hunter_id AND NOT reviewing) OR
           (role_key='Maintainer' AND uid NOT IN (cl.hunter_id,p.sponsor_id) AND contribution_reviewer(uid,r.id)));
    RETURN result;
END $$;

CREATE FUNCTION contribution_revision(a attempt) RETURNS jsonb LANGUAGE sql STABLE
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT jsonb_strip_nulls(jsonb_build_object('id',a.id,'claimId',s.claim_id,'revision',a.revision,
        'head',a.head_sha,'input',a.input,'submittedAt',a.submitted_at,'submissionId',s.id,
        'specificationId',sp.id,'specification',sp.requirements||jsonb_build_object('title',sp.title,'edition',sp.edition),
        'verification',coalesce(t.evidence,a.evidence)->>'checks',
        'mergedAt',coalesce(t.evidence,a.evidence)->'mergedAt',
        'review',CASE WHEN t.id IS NOT NULL THEN jsonb_build_object('id',t.id,'state',t.decision,
            'version',t.version,'reason',t.reason,'findings',t.findings,'compliant',t.compliant,'decidedAt',t.created_at) END))
    FROM submission s JOIN specification sp ON sp.id=a.spec_id LEFT JOIN technical_review t ON t.attempt_id=a.id
    WHERE s.id=a.submission_id
$$;

CREATE FUNCTION contribution_page(proof text,uid uuid,sid uuid,role_key text,cid uuid,amount int,off int,words text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE result jsonb;
BEGIN
    IF NOT contribution_actor(proof,uid,sid,role_key) OR amount NOT BETWEEN 1 AND 101 OR off<0 THEN RETURN NULL; END IF;
    IF cid IS NOT NULL THEN
        IF contribution_context(proof,uid,sid,role_key,cid,false,false) IS NULL THEN RETURN NULL; END IF;
        SELECT jsonb_agg(contribution_revision(x.a) ORDER BY x.rev DESC) INTO result FROM (
            SELECT a,a.revision rev FROM attempt a JOIN submission s ON s.id=a.submission_id
            WHERE s.claim_id=cid AND strpos(lower(a.input->>'summary'),lower(words))>0
            ORDER BY a.revision DESC LIMIT amount OFFSET off) x;
    ELSIF role_key='Maintainer' THEN
        SELECT jsonb_agg(jsonb_build_object('repository',jsonb_build_object('id',r.id,'githubId',r.github_id::text,
            'name',r.full_name,'verification','verified'),
            'proposals',coalesce((SELECT jsonb_agg(x.item) FROM (
                SELECT proposal_view(p,sp) item FROM proposal p JOIN specification sp ON sp.proposal_id=p.id
                WHERE p.repo_id=r.id AND p.sponsor_id<>uid AND p.status IN ('submitted','approved')
                ORDER BY p.created_at DESC,p.id LIMIT 240) x),'[]'::jsonb),
            'attempts',coalesce((SELECT jsonb_agg(x.item) FROM (
                SELECT contribution_revision(a) item FROM submission s JOIN claim c ON c.id=s.claim_id
                JOIN bounty b ON b.id=c.bounty_id JOIN proposal p ON p.id=b.proposal_id
                JOIN LATERAL (SELECT * FROM attempt WHERE submission_id=s.id ORDER BY revision DESC LIMIT 1) a ON true
                WHERE s.repo_id=r.id AND uid NOT IN (c.hunter_id,p.sponsor_id)
                ORDER BY a.submitted_at DESC,a.id LIMIT 240) x),'[]'::jsonb),
            'decisions',coalesce((SELECT jsonb_agg(x.item) FROM (
                SELECT jsonb_build_object('id',mc.id,'state',mc.decision,'version',mc.version) item
                FROM maintainer_consent mc JOIN specification sp ON sp.id=mc.spec_id JOIN proposal p ON p.id=sp.proposal_id
                WHERE p.repo_id=r.id AND mc.reviewer_id=uid AND p.sponsor_id<>uid
                ORDER BY mc.created_at DESC,mc.id LIMIT 240) x),'[]'::jsonb)) ORDER BY r.full_name,r.id)
        INTO result FROM (SELECT * FROM github_public() pub WHERE contribution_reviewer(uid,pub.id)
            AND strpos(lower(pub.full_name),lower(words))>0
            AND NOT EXISTS(SELECT FROM repository_grant g WHERE g.repo_id=pub.id AND g.revoked_at IS NULL AND g.uncertain)
            ORDER BY pub.full_name,pub.id LIMIT amount OFFSET off) r;
    ELSE RETURN NULL;
    END IF;
    RETURN coalesce(result,'[]');
END $$;

CREATE FUNCTION contribution_apply(proof text,uid uuid,sid uuid,target uuid,reviewing boolean,
    expected jsonb,input_data jsonb,ev jsonb,ref uuid,trace uuid) RETURNS int
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE ctx jsonb; cutoff timestamptz; instant timestamptz; seen timestamptz; merged timestamptz;
    sub submission; cid uuid; outcome text; ver bigint; n int;
BEGIN
    ctx:=contribution_context(proof,uid,sid,CASE WHEN reviewing THEN 'Maintainer' ELSE 'Hunter' END,target,reviewing,true);
    IF ctx IS NULL OR ctx IS DISTINCT FROM expected THEN RETURN 412; END IF;
    cid:=(ctx->>'claim')::uuid;
    instant:=clock_timestamp();
    cutoff:=(ctx->>'deadline')::timestamptz;
    seen:=(ev->>'observedAt')::timestamptz;
    merged:=(ev->>'mergedAt')::timestamptz;
    IF ctx ? 'latest' AND EXISTS(SELECT FROM attempt a
        LEFT JOIN technical_review t ON t.attempt_id=a.id WHERE a.id=(ctx->>'latest')::uuid
        AND greatest((a.evidence->>'observedAt')::timestamptz,(t.evidence->>'observedAt')::timestamptz)>seen) THEN RETURN 412; END IF;
    IF seen IS NULL OR seen>instant OR seen<=instant-interval '60 seconds' THEN RETURN 503; END IF;
    IF (ctx->>'current')::boolean IS NOT TRUE OR ctx->>'status'<>'active'
        OR ctx->>'claimState' NOT IN ('active','submitted') THEN RETURN 410; END IF;
    IF ev->>'author' IS DISTINCT FROM ctx->>'subject' OR ev->>'repository' IS DISTINCT FROM ctx->>'repo'
        OR ev->>'issue' IS DISTINCT FROM ctx->>'issue' OR ev->>'closingRelation' IS DISTINCT FROM 'true'
        OR ev->>'draft' IS DISTINCT FROM 'false' OR ev->>'authorType' IS DISTINCT FROM 'User'
        OR (ctx ? 'pr' AND (ev->>'pull' IS DISTINCT FROM ctx->>'pr' OR ev->>'number' IS DISTINCT FROM ctx->>'number'
            OR ev->>'baseRef' IS DISTINCT FROM ctx->>'base')) THEN RETURN 409; END IF;
    IF merged IS NOT NULL AND (merged>=cutoff OR merged>seen) THEN RETURN 410; END IF;
    IF (ctx->>'issueState'<>'open' OR ev->>'closedIssue'='true') AND (merged IS NULL OR ev->>'closedIssue' IS DISTINCT FROM 'true')
        THEN RETURN 410; END IF;
    IF reviewing THEN
        IF input_data->>'confirmed' IS DISTINCT FROM 'true' OR nullif(btrim(input_data->>'findings'),'') IS NULL
            OR input_data->>'decision' NOT IN ('accept','changes','reject') THEN RETURN 400; END IF;
        IF ctx->>'claimState'<>'submitted' OR ctx->>'latest' IS DISTINCT FROM target::text
            OR ctx ? 'decision' OR ctx->>'head' IS DISTINCT FROM ev->>'head' THEN RETURN 409; END IF;
        IF (ctx->>'restricted')::boolean THEN RETURN 410; END IF;
        outcome:=CASE input_data->>'decision' WHEN 'changes' THEN 'changes' WHEN 'accept' THEN 'accepted'
            WHEN 'reject' THEN 'rejected' END;
        IF outcome='changes' AND instant>=cutoff THEN RETURN 410; END IF;
        IF outcome='accepted' AND (merged IS NULL OR ev->>'checks' IS DISTINCT FROM 'passed'
            OR input_data->>'compliant' IS DISTINCT FROM 'true') THEN RETURN 409; END IF;
        INSERT INTO technical_review(id,attempt_id,reviewer_id,decision,reason,findings,compliant,evidence,created_at)
            VALUES(ref,target,uid,outcome,input_data->>'summary',input_data->>'findings',
                (input_data->>'compliant')::boolean,ev,instant);
        UPDATE submission SET version=version+1 WHERE claim_id=cid RETURNING * INTO STRICT sub;
        PERFORM identity_event('technical_review.changed.v1',ref,1,trace,5);
    ELSE
        IF instant>=cutoff THEN RETURN 410; END IF;
        IF input_data->>'edition' IS DISTINCT FROM ctx->>'edition' THEN RETURN 412; END IF;
        IF ctx ? 'submission' THEN
            IF ctx->>'claimState'<>'submitted' OR ctx->>'decision' IS DISTINCT FROM 'changes'
                OR input_data->>'previous' IS DISTINCT FROM ctx->>'latest'
                OR input_data->>'updatedFrom' IS DISTINCT FROM ctx->>'head'
                OR EXISTS(SELECT FROM attempt WHERE submission_id=(ctx->>'submission')::uuid AND head_sha=ev->>'head')
                THEN RETURN 409; END IF;
            UPDATE submission SET version=version+1 WHERE claim_id=cid RETURNING * INTO STRICT sub;
        ELSE
            IF ctx->>'claimState'<>'active' OR input_data ? 'previous' OR input_data ? 'updatedFrom' THEN RETURN 409; END IF;
            INSERT INTO submission(id,claim_id,repo_id,pr_id,pr_number)
                VALUES(gen_random_uuid(),cid,(ctx->>'repository')::uuid,(ev->>'pull')::bigint,(ev->>'number')::bigint)
                ON CONFLICT DO NOTHING RETURNING * INTO sub;
            IF NOT FOUND THEN RETURN 409; END IF;
            UPDATE claim SET state='submitted',version=version+1,last_activity=instant
                WHERE id=cid AND state='active' RETURNING version INTO STRICT ver;
            PERFORM identity_event('claim.changed.v1',cid,ver,trace,5);
        END IF;
        n:=coalesce((ctx->>'revision')::int,0)+1;
        INSERT INTO attempt(id,submission_id,revision,head_sha,spec_id,submitted_at,input,evidence)
            VALUES(ref,sub.id,n,ev->>'head',(ctx->>'spec')::uuid,instant,input_data,ev);
        PERFORM identity_event('attempt.created.v1',ref,1,trace,5);
    END IF;
    PERFORM identity_event('submission.changed.v1',sub.id,sub.version,trace,5);
    RETURN 200;
END $$;

DO $$
DECLARE fn record;
BEGIN
    FOR fn IN SELECT oid::regprocedure signature,prosecdef FROM pg_proc
        WHERE pronamespace='mergebase'::regnamespace AND proname LIKE 'contribution\_%' LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn.signature);
        IF fn.prosecdef THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I',fn.signature,current_database()||'_app');
        END IF;
    END LOOP;
END $$;
