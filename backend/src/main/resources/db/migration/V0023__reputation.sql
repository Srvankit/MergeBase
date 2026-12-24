SET LOCAL lock_timeout='3s';

CREATE TABLE developer_profile (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version>0),
    user_id uuid NOT NULL UNIQUE REFERENCES account,
    slug text NOT NULL UNIQUE CHECK(slug ~ '^dev-[0-9a-f]{32}$'),
    public_fields jsonb NOT NULL DEFAULT '{"headline":"","bio":"","publication":{"version":1,"featured":[],"learning":false,"milestones":false,"education":false,"history":false,"bio":false,"interests":false,"skills":false,"badges":false,"passport":false,"connection":false,"financial":false}}',
    published boolean NOT NULL DEFAULT false,
    passport_visible boolean NOT NULL DEFAULT false,
    CHECK (NOT passport_visible OR published),
    CHECK (id<>user_id)
);

CREATE TABLE evidence (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    version bigint NOT NULL DEFAULT 1 CHECK(version IN (1,2)),
    user_id uuid NOT NULL REFERENCES account,
    dimension text NOT NULL CHECK(dimension='contribution'),
    source_key text NOT NULL,
    policy_version text NOT NULL,
    proof jsonb NOT NULL CHECK(jsonb_typeof(proof)='object' AND proof ?& ARRAY['claim','repository','pr','attempt','revision','review','spec','reviewer']),
    invalidated_at timestamptz,
    correction jsonb CHECK(correction IS NULL OR (jsonb_typeof(correction)='object'
        AND correction ?& ARRAY['classification','authority','correlation','proof']
        AND correction->>'authority'='reputation.projector.v1'
        AND jsonb_typeof(correction->'proof')='object')),
    CHECK (source_key='contribution:'||(proof->>'claim')),
    CHECK ((version=2)=(invalidated_at IS NOT NULL) AND (version=2)=(correction IS NOT NULL)),
    UNIQUE(user_id,dimension,source_key,policy_version)
);
CREATE UNIQUE INDEX reputation_claim ON evidence(source_key,policy_version);
CREATE UNIQUE INDEX reputation_pull ON evidence((proof->>'pr'),policy_version);
CREATE INDEX reputation_subject ON evidence(user_id,policy_version,created_at,id) WHERE invalidated_at IS NULL;
REVOKE ALL ON developer_profile,evidence FROM PUBLIC;
CREATE FUNCTION reputation_guard() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog AS $$
BEGIN
    IF TG_OP='UPDATE' AND NEW.version=OLD.version+1 AND NEW.user_id=OLD.user_id
        AND NEW.id=OLD.id AND NEW.created_at=OLD.created_at THEN
        IF TG_TABLE_NAME='developer_profile' THEN
            IF NEW.slug=OLD.slug THEN RETURN NEW; END IF;
        ELSIF OLD.invalidated_at IS NULL AND NEW.invalidated_at IS NOT NULL AND
            to_jsonb(OLD)-'version'-'invalidated_at'-'correction'=to_jsonb(NEW)-'version'-'invalidated_at'-'correction'
            THEN RETURN NEW;
        END IF;
    END IF;
    RAISE EXCEPTION 'Immutable reputation provenance' USING ERRCODE='23514';
END $$;
CREATE TRIGGER immutable_profile BEFORE DELETE OR UPDATE ON developer_profile FOR EACH ROW EXECUTE FUNCTION reputation_guard();
CREATE TRIGGER terminal_evidence BEFORE DELETE OR UPDATE ON evidence FOR EACH ROW EXECUTE FUNCTION reputation_guard();

ALTER TABLE outbox DROP CONSTRAINT outbox_event_type_check,
    ADD CHECK(event_type IN ('profile.changed.v1','evidence.changed.v1','audit.recorded.v1','account.changed.v1','session.revoked.v1',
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

CREATE FUNCTION reputation_provision(uid uuid) RETURNS void LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE pid uuid;
BEGIN
    FOR n IN 1..5 LOOP
        INSERT INTO developer_profile(user_id,slug) VALUES(uid,'dev-'||replace(gen_random_uuid()::text,'-',''))
            ON CONFLICT DO NOTHING RETURNING id INTO pid;
        IF FOUND THEN
            PERFORM identity_event('profile.changed.v1',pid,1,gen_random_uuid(),5);
            RETURN;
        END IF;
        IF EXISTS(SELECT FROM developer_profile WHERE user_id=uid) THEN RETURN; END IF;
    END LOOP;
    RAISE EXCEPTION 'Profile allocation unavailable';
END $$;
CREATE FUNCTION reputation_onboard() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.status='active' AND (TG_OP='INSERT' OR OLD.status IS DISTINCT FROM NEW.status) THEN
        PERFORM reputation_provision(NEW.id);
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER provision_profile AFTER INSERT OR UPDATE OF status ON account FOR EACH ROW EXECUTE FUNCTION reputation_onboard();
DO $$ BEGIN PERFORM reputation_provision(id) FROM account WHERE status='active'; END $$;

-- B11 is the write authority for immutable reviews, including grant checks
-- at decision time. Current grants are for disclosure, never retroactive credit.
CREATE FUNCTION reputation_source(review_id uuid) RETURNS TABLE(uid uuid,source_key text,proof jsonb)
LANGUAGE sql STABLE SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT c.hunter_id,'contribution:'||c.id,jsonb_build_object(
        'claim',c.id,'repository',s.repo_id,'providerRepository',r.github_id,'pr',s.pr_id,
        'submission',s.id,'attempt',a.id,'revision',a.revision,'head',a.head_sha,
        'spec',a.spec_id,'edition',sp.edition,'review',t.id,'reviewer',t.reviewer_id,
        'consent',f.consent_id,'acceptedAt',t.created_at,'submittedAt',a.submitted_at,
        'mergedAt',t.evidence->>'mergedAt','checks','passed')
    FROM technical_review t JOIN attempt a ON a.id=t.attempt_id
    JOIN submission s ON s.id=a.submission_id JOIN claim c ON c.id=s.claim_id
    JOIN bounty b ON b.id=c.bounty_id JOIN funding f ON f.id=b.funding_id
    JOIN specification sp ON sp.id=b.spec_id JOIN proposal p ON p.id=b.proposal_id
    JOIN repository r ON r.id=s.repo_id JOIN issue i ON i.id=b.issue_id
    WHERE t.id=review_id AND t.decision='accepted' AND t.compliant AND c.state='submitted'
        AND a.spec_id=c.spec_id AND c.spec_id=b.spec_id AND p.repo_id=r.id AND i.repo_id=r.id
        AND t.reviewer_id NOT IN(c.hunter_id,p.sponsor_id) AND t.created_at>=a.submitted_at
        AND a.submitted_at<b.deadline AND (t.evidence->>'mergedAt')::timestamptz<b.deadline
        AND t.evidence->>'checks'='passed' AND t.evidence->>'head'=a.head_sha
        AND t.evidence->>'author'=a.evidence->>'author' AND t.evidence->>'pull'=s.pr_id::text
        AND t.evidence->>'repository'=r.github_id::text AND t.evidence->>'issue'=i.github_id::text
        AND NOT EXISTS(SELECT FROM attempt later WHERE later.submission_id=s.id AND later.revision>a.revision)
$$;

CREATE FUNCTION reputation_record(rid uuid,trace uuid) RETURNS void
LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE eid uuid;
BEGIN
    INSERT INTO evidence(user_id,dimension,source_key,policy_version,proof)
        SELECT s.uid,'contribution',s.source_key,'B13-evidence.1',s.proof FROM reputation_source(rid) s
        WHERE NOT EXISTS(SELECT FROM evidence old WHERE old.source_key=s.source_key AND old.invalidated_at IS NOT NULL)
        ON CONFLICT DO NOTHING RETURNING id INTO eid;
    IF FOUND THEN
        PERFORM resolution_audit('reputation.record','evidence:'||eid,trace);
        PERFORM identity_event('evidence.changed.v1',eid,1,trace,5);
    END IF;
END $$;

CREATE FUNCTION reputation_project(secret text) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE job outbox; processed integer:=0;
BEGIN
    PERFORM identity_guard(secret);
    FOR job IN SELECT o.* FROM outbox o WHERE o.event_type='technical_review.changed.v1'
        AND NOT EXISTS(SELECT FROM consumer_receipt cr WHERE cr.event_id=o.id AND cr.consumer='reputation.projector.v1')
        ORDER BY o.created_at,o.id LIMIT 32 FOR UPDATE OF o SKIP LOCKED LOOP
        PERFORM reputation_record(job.aggregate_key::uuid,(job.envelope->>'correlationId')::uuid);
        INSERT INTO consumer_receipt(id,event_id,consumer) VALUES(gen_random_uuid(),job.id,'reputation.projector.v1')
            ON CONFLICT DO NOTHING;
        processed:=processed+1;
    END LOOP;
    RETURN processed;
END $$;
CREATE INDEX reputation_jobs ON outbox(created_at,id) WHERE event_type='technical_review.changed.v1';
DO $$ BEGIN PERFORM reputation_record(id,gen_random_uuid()) FROM technical_review WHERE decision='accepted'; END $$;

CREATE FUNCTION reputation_member(uid uuid,sid uuid) RETURNS boolean LANGUAGE sql STABLE
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT EXISTS(SELECT FROM account a JOIN browser_session s ON s.user_id=a.id
        JOIN user_role r ON r.user_id=a.id AND r.role_name=s.active_role AND r.revoked_at IS NULL
        WHERE a.id=uid AND a.status='active' AND s.id=sid AND s.revoked_at IS NULL
            AND least(s.absolute_end,s.expires_at)>clock_timestamp())
$$;

CREATE FUNCTION reputation_work(uid uuid) RETURNS TABLE(eid uuid,rid uuid,repository text,title text,accepted timestamptz,visible boolean)
LANGUAGE sql STABLE SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT e.id,s.repo_id,pub.full_name,sp.title,t.created_at,
        pub.id IS NOT NULL AND NOT EXISTS(SELECT FROM repository_grant g
            WHERE g.repo_id=s.repo_id AND g.revoked_at IS NULL AND g.uncertain)
    FROM evidence e JOIN technical_review t ON t.id=(e.proof->>'review')::uuid
    JOIN submission s ON s.id=(e.proof->>'submission')::uuid
    JOIN specification sp ON sp.id=(e.proof->>'spec')::uuid
    LEFT JOIN github_public() pub ON pub.id=s.repo_id AND pub.github_id::text=e.proof->>'providerRepository'
    WHERE e.user_id=uid AND e.policy_version='B13-evidence.1' AND e.invalidated_at IS NULL
        AND e.dimension='contribution' AND t.decision='accepted' AND t.compliant
$$;

CREATE FUNCTION reputation_dimension(label text,n bigint) RETURNS jsonb LANGUAGE sql IMMUTABLE AS $$
    SELECT jsonb_build_object('name',label,'score',NULL,'count',n,'sufficiency',
        CASE WHEN n=0 THEN 'Unrated' WHEN n<5 THEN 'Limited evidence'
             WHEN n<20 THEN 'Established evidence' ELSE 'Extended evidence' END)
$$;

CREATE FUNCTION reputation_roles(uid uuid) RETURNS jsonb LANGUAGE sql STABLE SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT jsonb_build_object(
        'withdrawals',(SELECT count(*) FROM claim WHERE hunter_id=uid AND state='withdrawn'),
        'expirations',(SELECT count(*) FROM claim WHERE hunter_id=uid AND state='expired'),
        'reviews',(SELECT count(DISTINCT attempt_id) FROM technical_review WHERE reviewer_id=uid),
        'reviewedRepositories',(SELECT count(DISTINCT s.repo_id) FROM technical_review t
            JOIN attempt a ON a.id=t.attempt_id JOIN submission s ON s.id=a.submission_id WHERE t.reviewer_id=uid),
        'simulatedActivations',(SELECT count(*) FROM bounty b JOIN proposal p ON p.id=b.proposal_id WHERE p.sponsor_id=uid),
        'simulatedCompletions',(SELECT count(*) FROM winner_decision w JOIN settlement st ON st.id=w.id
            JOIN payout po ON po.settlement_id=st.id JOIN bounty b ON b.id=w.bounty_id
            JOIN funding f ON f.id=w.funding_id JOIN journal j ON j.operation_key='payout:'||f.id
            WHERE w.beneficiary=uid AND b.status='closed' AND st.state='completed' AND po.state='completed'
            AND st.authorized_minor=f.reward_minor AND f.state='confirmed' AND j.reconciliation_ref=f.provider_ref
            AND NOT EXISTS(SELECT FROM webhook_receipt WHERE disputed_issue=b.issue_id)
            AND NOT EXISTS(SELECT FROM dispute WHERE funding_id=f.id)))
$$;

-- One statement snapshot for every section, including owner preview.
CREATE FUNCTION reputation_card(p developer_profile,private_view boolean,travel boolean)
RETURNS jsonb LANGUAGE plpgsql STABLE SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE flags jsonb:=p.public_fields->'publication'; result jsonb; details jsonb; works jsonb;
    featured jsonb; n bigint; repos bigint; dims jsonb; education boolean; k text;
BEGIN
    result:=jsonb_build_object('subject',p.id,'slug',p.slug,'name',p.slug,
        'headline',p.public_fields->>'headline','passport',p.passport_visible);
    IF private_view OR (flags->>'bio')::boolean THEN
        result:=result||jsonb_build_object('bio',p.public_fields->>'bio');
    END IF;
    SELECT settings INTO details FROM account WHERE id=p.user_id;
    FOREACH k IN ARRAY ARRAY['skills','interests'] LOOP
        IF (private_view OR (flags->>k)::boolean) AND jsonb_typeof(details->k)='array' THEN
            result:=result||jsonb_build_object(k,details->k);
        END IF;
    END LOOP;
    IF (private_view OR (flags->>'connection')::boolean) AND EXISTS(
            SELECT FROM external_identity WHERE user_id=p.user_id AND provider='github') THEN
        result:=result||jsonb_build_object('connection','GitHub linked');
    END IF;
    education:=NOT travel OR (flags->>'education')::boolean;
    IF education AND (private_view OR (flags->>'learning')::boolean) THEN
        SELECT result||jsonb_build_object('learning',jsonb_build_object('version',1,
            'paths',CASE WHEN bool_or(badge='path') THEN '["Completed learning path"]'::jsonb ELSE '[]'::jsonb END,
            'modules',count(DISTINCT content_id) FILTER(WHERE badge='module'),
            'passed',count(DISTINCT content_id) FILTER(WHERE badge='assessment'),
            'practice',count(DISTINCT content_id) FILTER(WHERE badge='practice'))) INTO result
            FROM achievement WHERE user_id=p.user_id;
    END IF;
    IF education AND (private_view OR (flags->>'milestones')::boolean) THEN
        SELECT result||jsonb_build_object('milestones',coalesce(jsonb_agg(DISTINCT badge ORDER BY badge),'[]'),
            'badges',count(*)>0 AND (private_view OR (flags->>'badges')::boolean)) INTO result
            FROM achievement WHERE user_id=p.user_id;
    END IF;
    IF private_view OR (flags->>'history')::boolean THEN
        WITH authorized AS (
            SELECT w.*,f.pos FROM reputation_work(p.user_id) w
            LEFT JOIN jsonb_array_elements_text(flags->'featured') WITH ORDINALITY f(ref,pos) ON f.ref=w.eid::text
            WHERE w.visible ORDER BY f.pos,w.accepted DESC,w.eid LIMIT 240)
        SELECT count(*),count(DISTINCT rid),coalesce(jsonb_agg(jsonb_build_object(
            'title',title,'repository',repository,'at',accepted,'skills','[]'::jsonb,
            'id',eid,'policy','B13-evidence.1','verification','Passed') ORDER BY accepted DESC,eid),'[]'),
            coalesce(jsonb_agg(eid ORDER BY pos) FILTER(WHERE pos IS NOT NULL),'[]')
            INTO n,repos,works,featured FROM authorized;
        IF private_view THEN
            SELECT count(*),count(DISTINCT rid) INTO n,repos FROM reputation_work(p.user_id);
        END IF;
        dims:=jsonb_build_array(reputation_dimension('Contribution',n),reputation_dimension('Quality',n),
            reputation_dimension('Experience',repos));
        IF private_view THEN
            dims:=dims||jsonb_build_array(reputation_dimension('Reliability',n),
                reputation_dimension('Financial credibility',0),reputation_dimension('Community',0));
        END IF;
        result:=result||jsonb_build_object('work',works,'featured',featured,'dimensions',dims);
    END IF;
    RETURN result;
END $$;

CREATE FUNCTION reputation_snapshot(secret text,uid uuid,sid uuid,alias_name text,travel boolean)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE p developer_profile; card jsonb; result jsonb;
BEGIN
    PERFORM identity_guard(secret);
    IF alias_name IS NULL THEN
        IF NOT reputation_member(uid,sid) THEN RETURN NULL; END IF;
        SELECT * INTO STRICT p FROM developer_profile WHERE user_id=uid;
        card:=reputation_card(p,true,false);
        result:=jsonb_build_object('card',card,'preferences',p.public_fields||jsonb_build_object('visible',p.published),
            'recruiters',false,'excluded',(card#>>'{dimensions,0,count}')::bigint-jsonb_array_length(card->'work'),
            'facts',reputation_roles(uid));
        IF p.published THEN result:=result||jsonb_build_object('preview',reputation_card(p,false,false)); END IF;
        RETURN jsonb_build_object('body',result,'version',p.version);
    END IF;
    SELECT d.* INTO p FROM developer_profile d JOIN account a ON a.id=d.user_id
        WHERE d.slug=alias_name AND d.published AND a.status='active' AND (NOT travel OR d.passport_visible);
    IF NOT FOUND THEN RETURN NULL; END IF;
    card:=reputation_card(p,false,travel);
    IF NOT travel THEN RETURN card; END IF;
    RETURN jsonb_build_object('id',p.id,'generated',statement_timestamp(),'policy','B13-evidence.1',
        'visibility',(SELECT jsonb_agg(k ORDER BY k) FROM jsonb_object_keys(card) k),'card',card);
END $$;

CREATE FUNCTION reputation_lock(secret text,uid uuid,sid uuid) RETURNS bigint LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    PERFORM identity_guard(secret);
    PERFORM 1 FROM account WHERE id=uid FOR UPDATE;
    PERFORM 1 FROM browser_session WHERE id=sid AND user_id=uid FOR UPDATE;
    IF NOT reputation_member(uid,sid) THEN RETURN NULL; END IF;
    RETURN (SELECT version FROM developer_profile WHERE user_id=uid FOR UPDATE);
END $$;

CREATE FUNCTION reputation_save(secret text,uid uuid,sid uuid,expected bigint,prefs jsonb,trace uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE flags jsonb:=prefs->'publication'; featured jsonb:=flags->'featured'; pid uuid; k text;
    enabled boolean:=(prefs->>'visible')::boolean;
BEGIN
    IF reputation_lock(secret,uid,sid) IS DISTINCT FROM expected OR expected IS NULL THEN RETURN 412; END IF;
    IF jsonb_typeof(prefs->'visible') IS DISTINCT FROM 'boolean'
        OR jsonb_typeof(prefs->'headline') IS DISTINCT FROM 'string'
        OR jsonb_typeof(prefs->'bio') IS DISTINCT FROM 'string'
        OR greatest(length(prefs->>'headline'),length(prefs->>'bio'))>2000
        OR (SELECT count(*) FROM jsonb_object_keys(prefs))<>4
        OR (SELECT count(*) FROM jsonb_object_keys(flags))<>13
        OR flags->'version' IS DISTINCT FROM '1'::jsonb OR jsonb_typeof(featured) IS DISTINCT FROM 'array'
        OR jsonb_array_length(featured)>12 THEN RETURN 400; END IF;
    FOREACH k IN ARRAY ARRAY['learning','milestones','education','bio','interests','skills',
            'history','badges','passport','connection','financial'] LOOP
        IF jsonb_typeof(flags->k) IS DISTINCT FROM 'boolean' THEN RETURN 400; END IF;
    END LOOP;
    IF NOT enabled THEN flags:=jsonb_set(flags,'{passport}','false'); END IF;
    IF NOT enabled OR NOT (flags->>'history')::boolean THEN
        flags:=jsonb_set(flags,'{featured}','[]');
    ELSIF jsonb_array_length(featured)>0 AND (SELECT count(DISTINCT eid) FROM reputation_work(uid)
            WHERE visible AND featured ? eid::text)<>jsonb_array_length(featured) THEN RETURN 400;
    END IF;
    UPDATE developer_profile SET version=version+1,published=enabled,passport_visible=(flags->>'passport')::boolean,
        public_fields=jsonb_set(prefs-'visible','{publication}',flags) WHERE user_id=uid RETURNING id INTO pid;
    PERFORM identity_event('profile.changed.v1',pid,expected+1,trace,5);
    RETURN 200;
END $$;

DO $$
DECLARE fn record;
BEGIN
    FOR fn IN SELECT oid::regprocedure signature,proname FROM pg_proc
        WHERE pronamespace='mergebase'::regnamespace AND proname LIKE 'reputation\_%' LOOP
        EXECUTE format('REVOKE ALL ON FUNCTION %s FROM PUBLIC',fn.signature);
        IF fn.proname IN ('reputation_project','reputation_lock','reputation_snapshot','reputation_save') THEN
            EXECUTE format('GRANT EXECUTE ON FUNCTION %s TO %I',fn.signature,current_database()||'_app');
        END IF;
    END LOOP;
END $$;
