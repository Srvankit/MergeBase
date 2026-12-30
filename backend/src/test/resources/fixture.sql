\set ON_ERROR_STOP on
BEGIN;
DO $$
BEGIN
    IF current_database() <> 'mergebase_test' OR current_user <> 'mergebase_test_owner' THEN
        RAISE EXCEPTION 'Isolated test owner required';
    END IF;
END $$;
DO $$
BEGIN
    IF session_live(now(),now()) OR session_live(now(),now()+interval '1 microsecond')
       OR NOT session_live(now(),now()-interval '1 microsecond') THEN
        RAISE EXCEPTION 'Session expiration boundary failed';
    END IF;
END $$;
CREATE TABLE test_effect (id uuid PRIMARY KEY);
GRANT INSERT,SELECT ON test_effect TO mergebase_test_app;
CREATE FUNCTION test_failure() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF current_setting('fixture.failure', true) = TG_TABLE_NAME THEN
        RAISE EXCEPTION 'Injected failure';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER reject_audit BEFORE INSERT ON audit_event FOR EACH ROW EXECUTE FUNCTION test_failure();
CREATE TRIGGER reject_event BEFORE INSERT ON outbox FOR EACH ROW EXECUTE FUNCTION test_failure();
-- Disposable native tests only. Known account parents for the B01 attribution matrix.
INSERT INTO account(handle,status) VALUES ('audit-one','pending'),('audit-two','pending');
INSERT INTO operator(subject,credential_id) VALUES ('audit.fixture',gen_random_uuid());
INSERT INTO account(handle,status) VALUES ('tenant-fixture','active');
INSERT INTO user_role(user_id,role_name) SELECT id,'Company' FROM account WHERE handle='tenant-fixture';
INSERT INTO organization(id,slug,label,profile)
SELECT ('00000000-0000-0000-0000-00000000000'||n)::uuid,'fixture-'||n,'Test '||n,
    '{"name":"Test","industry":"","size":"","region":"","technology":"","goals":"","sponsorship":""}'
FROM generate_series(1,2) n;
INSERT INTO membership(org_id,user_id,seat,active)
SELECT o.id,a.id,'owner',true FROM organization o CROSS JOIN account a WHERE a.handle='tenant-fixture';
CREATE VIEW test_operator_parent AS SELECT id FROM operator WHERE subject='audit.fixture';
GRANT SELECT ON test_operator_parent TO mergebase_test_app;
CREATE VIEW test_parents AS SELECT id FROM account WHERE handle IN ('audit-one','audit-two');
GRANT SELECT ON test_parents TO mergebase_test_app;
CREATE FUNCTION test_identity_snapshot() RETURNS jsonb LANGUAGE sql SECURITY DEFINER
SET search_path = pg_catalog,mergebase,pg_temp AS $$
    SELECT jsonb_build_array(
      (SELECT jsonb_agg(jsonb_build_array(id,status,version) ORDER BY id) FROM account),
      (SELECT jsonb_agg(jsonb_build_array(id,user_id) ORDER BY id) FROM external_identity),
      (SELECT jsonb_agg(jsonb_build_array(id,user_id,role_name,revoked_at) ORDER BY id) FROM user_role),
      (SELECT jsonb_agg(jsonb_build_array(id,user_id,revoked_at,rotated_at,expires_at) ORDER BY id) FROM browser_session),
      (SELECT jsonb_agg(jsonb_build_array(id,used_at,finalized) ORDER BY id) FROM oauth_flow))
$$;
REVOKE ALL ON FUNCTION test_identity_snapshot() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_identity_snapshot() TO mergebase_test_app;
-- Only test data and clocks can be perturbed here. No such functions ship in the JAR.
CREATE FUNCTION test_control(subject_id uuid, mode text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF mode IN ('Funder','Maintainer','Hunter') THEN
        INSERT INTO user_role(user_id,role_name) VALUES(subject_id,mode) ON CONFLICT DO NOTHING;
    ELSIF mode='expire-installation' THEN UPDATE installation SET expires_at=clock_timestamp() WHERE user_id=subject_id;
    ELSIF mode='restrict' THEN UPDATE account SET status='restricted' WHERE id=subject_id;
    ELSIF mode='expire-company' THEN
        UPDATE browser_session SET expires_at=clock_timestamp() WHERE user_id=subject_id AND active_role='Company'
            AND revoked_at IS NULL AND expires_at>clock_timestamp();
    ELSIF mode='company-off' THEN
        UPDATE user_role SET revoked_at=now() WHERE user_id=subject_id AND role_name='Company';
    ELSIF mode='corrupt' THEN
        UPDATE oauth_flow SET verifier_cipher=decode(repeat('00',64),'hex') WHERE id=subject_id;
    ELSIF mode='flow' THEN
        UPDATE oauth_flow SET created_at=now()-interval '5 minutes',expires_at=now() WHERE id=subject_id;
    ELSIF mode IN ('idle','absolute') THEN
        UPDATE browser_session SET created_at=now()-interval '1 day',last_seen=now()-interval '1 hour',
            expires_at=now(),absolute_end=CASE WHEN mode='absolute' THEN now() ELSE absolute_end END WHERE user_id=subject_id;
    ELSIF mode='age' THEN
        UPDATE browser_session SET created_at=now()-interval '60 seconds',last_seen=now()-interval '40 seconds',
            expires_at=now()+interval '10 minutes' WHERE user_id=subject_id;
    ELSIF mode='remove' THEN
        UPDATE user_role SET revoked_at=now() WHERE user_id=subject_id AND role_name='Learner';
    ELSE RAISE EXCEPTION 'Unsupported fixture';
    END IF;
END $$;
CREATE FUNCTION test_check_storage(marker text) RETURNS boolean LANGUAGE sql SECURITY DEFINER
SET search_path = pg_catalog,mergebase,pg_temp AS $$
    SELECT NOT EXISTS(SELECT FROM browser_session s WHERE strpos(s::text,marker)>0)
       AND NOT EXISTS(SELECT FROM oauth_flow f WHERE strpos(f::text,marker)>0 OR
           strpos(encode(verifier_cipher,'hex'),encode(convert_to(marker,'UTF8'),'hex'))>0)
       AND NOT EXISTS(SELECT FROM account a WHERE strpos(a::text,marker)>0)
       AND NOT EXISTS(SELECT FROM external_identity i WHERE strpos(i::text,marker)>0)
       AND NOT EXISTS(SELECT FROM audit_event a WHERE strpos(a::text,marker)>0)
       AND NOT EXISTS(SELECT FROM command_receipt r WHERE strpos(r::text,marker)>0)
       AND NOT EXISTS(SELECT FROM outbox o WHERE strpos(o::text,marker)>0)
$$;
REVOKE ALL ON FUNCTION test_control(uuid,text),test_check_storage(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_control(uuid,text),test_check_storage(text) TO mergebase_test_app;

CREATE TABLE test_fault (action text PRIMARY KEY);
GRANT SELECT,INSERT,DELETE ON test_fault TO mergebase_test_app;
CREATE FUNCTION test_abort() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF EXISTS(SELECT FROM mergebase.test_fault WHERE action=NEW.action) THEN RAISE EXCEPTION 'Injected identity rollback'; END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER abort_identity BEFORE INSERT ON audit_event FOR EACH ROW EXECUTE FUNCTION test_abort();
CREATE SEQUENCE test_winner;
CREATE FUNCTION test_stage() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF TG_TABLE_NAME='external_identity' AND EXISTS(SELECT FROM mergebase.test_fault WHERE action='winner') THEN
        IF nextval('mergebase.test_winner')=1 THEN RAISE EXCEPTION 'Winner rollback'; END IF;
    END IF;
    IF EXISTS(SELECT FROM mergebase.test_fault WHERE action=TG_TABLE_NAME)
        OR (TG_TABLE_NAME='outbox' AND EXISTS(SELECT FROM mergebase.test_fault WHERE action=to_jsonb(NEW)->>'event_type'))
    THEN RAISE EXCEPTION 'Injected persistence fault'; END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER test_creation BEFORE INSERT ON account FOR EACH ROW EXECUTE FUNCTION test_stage();
CREATE TRIGGER test_link BEFORE INSERT ON external_identity FOR EACH ROW EXECUTE FUNCTION test_stage();
CREATE TRIGGER test_issue BEFORE INSERT ON browser_session FOR EACH ROW EXECUTE FUNCTION test_stage();
CREATE TRIGGER test_role BEFORE INSERT ON user_role FOR EACH ROW EXECUTE FUNCTION test_stage();
CREATE TRIGGER test_publish BEFORE INSERT ON outbox FOR EACH ROW EXECUTE FUNCTION test_stage();

DO $$
DECLARE parent uuid;
BEGIN
    SELECT id INTO parent FROM account WHERE handle='audit-one';
    BEGIN
        INSERT INTO account(handle,status) VALUES ('bad','unknown');
        RAISE EXCEPTION 'Invalid status accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        INSERT INTO account(handle,status) VALUES ('audit-two','active');
        RAISE EXCEPTION 'Duplicate handle accepted';
    EXCEPTION WHEN unique_violation THEN NULL; END;
    BEGIN
        INSERT INTO account(handle,status) VALUES (NULL,'active');
        RAISE EXCEPTION 'Missing handle accepted';
    EXCEPTION WHEN not_null_violation THEN NULL; END;
    BEGIN
        INSERT INTO user_role(user_id,role_name) VALUES (parent,'Admin');
        RAISE EXCEPTION 'Staff grant accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        UPDATE account SET status='closed' WHERE id=parent;
        RAISE EXCEPTION 'Unexpected pending closure' USING ERRCODE='23514';
    EXCEPTION WHEN raise_exception THEN
        IF SQLERRM<>'Invalid account transition' THEN RAISE; END IF;
    END;
END $$;
-- Disposable operator administration test authority. Never packaged or migrated.
CREATE FUNCTION test_operator_snapshot() RETURNS jsonb LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT jsonb_build_array(
      (SELECT jsonb_agg(jsonb_build_array(id,credential_id,version,disabled,grants) ORDER BY id) FROM operator),
      (SELECT jsonb_agg(jsonb_build_array(id,operator_id,authority_version,mfa_at,last_seen,expires_at,revoked_at,exchanged)
        ORDER BY id) FROM operator_session))
$$;
CREATE FUNCTION test_manage(task text, sub text, enrollment uuid, label text, epoch bigint)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF sub NOT LIKE 'fixture.%' THEN RAISE EXCEPTION 'Synthetic subjects only'; END IF;
    RETURN mergebase.manage_operator(task,sub,enrollment,label,epoch,gen_random_uuid());
END $$;
CREATE FUNCTION test_expire(uid uuid, mode text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF mode='challenge' THEN
        UPDATE operator_session SET created_at=now()-interval '3 minutes',last_seen=now()-interval '3 minutes',
            expires_at=now() WHERE id=uid AND mfa_at IS NULL;
    ELSIF mode IN ('age','idle','absolute') THEN
        UPDATE operator_session SET created_at=now()-interval '10 minutes',last_seen=now()-interval '1 minute',
            mfa_at=now()-interval '2 minutes',expires_at=CASE WHEN mode='age' THEN now()+interval '1 minute' ELSE now() END,
            absolute_end=CASE WHEN mode='absolute' THEN now() ELSE absolute_end END
            WHERE operator_id=uid AND mfa_at IS NOT NULL AND revoked_at IS NULL;
    ELSE RAISE EXCEPTION 'Bad test control'; END IF;
END $$;
-- Exercise the reservation lock from two independent connections without exporting a digest.
CREATE FUNCTION test_contend(proof text, uid uuid, cid uuid) RETURNS boolean LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT mergebase.ops_reserve(proof,uid,authority_version,cid,digest)
    FROM mergebase.operator_session WHERE id=cid AND operator_id=uid AND mfa_at IS NULL
$$;
REVOKE ALL ON FUNCTION test_contend(text,uuid,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_contend(text,uuid,uuid) TO mergebase_test_app;
CREATE FUNCTION test_operator_storage(marker text) RETURNS boolean LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT test_check_storage(marker)
       AND NOT EXISTS(SELECT FROM operator_session s WHERE strpos(s::text,marker)>0)
       AND NOT EXISTS(SELECT FROM operator o WHERE strpos(o::text,marker)>0)
$$;
REVOKE ALL ON FUNCTION test_operator_snapshot(),test_operator_storage(text),test_manage(text,text,uuid,text,bigint),
    test_expire(uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_operator_snapshot(),test_operator_storage(text),test_manage(text,text,uuid,text,bigint),
    test_expire(uuid,text) TO mergebase_test_app;
CREATE FUNCTION test_company_snapshot() RETURNS jsonb LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT jsonb_build_array((SELECT jsonb_agg(to_jsonb(o) ORDER BY id) FROM organization o),
        (SELECT jsonb_agg(to_jsonb(m) ORDER BY id) FROM membership m))
$$;
CREATE FUNCTION test_stale_period() RETURNS boolean LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT EXISTS(SELECT FROM repository_grant g JOIN maintainer_consent c
        ON c.grant_id=g.id AND c.authority_period=g.authority_period
        WHERE c.decision='Granted' AND g.revoked_at IS NULL AND g.checked_at<=now()-interval '15 minutes'
          AND NOT EXISTS(SELECT FROM github_public() r WHERE r.id=g.repo_id))
$$;
REVOKE ALL ON FUNCTION test_stale_period() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_stale_period() TO mergebase_test_app;
CREATE FUNCTION test_mirror_snapshot() RETURNS text
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT md5(jsonb_build_array((SELECT last_value FROM github_nonce),
      (SELECT jsonb_agg(i ORDER BY id) FROM installation i),
      (SELECT jsonb_agg(r ORDER BY id) FROM repository r),(SELECT jsonb_agg(g ORDER BY id) FROM repository_grant g),
      (SELECT jsonb_agg(t ORDER BY id) FROM issue t),(SELECT jsonb_agg(w ORDER BY id) FROM webhook_receipt w))::text)
$$;
REVOKE ALL ON FUNCTION test_mirror_snapshot() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_mirror_snapshot() TO mergebase_test_app;
-- Rehearse only the superseded state predicate. This function cannot grant access.
CREATE FUNCTION test_old_replay(sid uuid,provider_id bigint,challenge text) RETURNS boolean
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT EXISTS(SELECT FROM installation i JOIN command_receipt c ON c.operation='installation.register:installation:'||i.id
        WHERE i.github_id=provider_id AND i.session_id=sid AND i.state_hash=sha256(convert_to(challenge,'UTF8'))
          AND i.status='suspended' AND (i.expires_at>clock_timestamp() OR i.status='active'))
$$;
REVOKE ALL ON FUNCTION test_old_replay(uuid,bigint,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_old_replay(uuid,bigint,text) TO mergebase_test_app;
CREATE FUNCTION test_challenge(sid uuid,tenant uuid,provider_id bigint) RETURNS text
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT mergebase.issue_installation(sid,tenant,88,provider_id)
$$;
CREATE FUNCTION test_delivery(delivery text) RETURNS text
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT status||':'||length(payload_cipher)||':'||conflict||':'||body_digest FROM webhook_receipt
      WHERE provider='github' AND delivery_id=delivery
$$;
REVOKE ALL ON FUNCTION test_challenge(uuid,uuid,bigint),test_delivery(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_challenge(uuid,uuid,bigint),test_delivery(text) TO mergebase_test_app;
CREATE TRIGGER test_hook BEFORE INSERT ON webhook_receipt FOR EACH ROW EXECUTE FUNCTION test_stage();
CREATE FUNCTION test_provision(sid uuid,handle text,title text,k uuid) RETURNS uuid
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT mergebase.provision_company(sid,handle,title,k,gen_random_uuid())
$$;
CREATE FUNCTION test_seat(task text,tenant uuid,target_id uuid,choice text,expected bigint) RETURNS uuid
LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT mergebase.manage_company(task,tenant,target_id,choice,expected,gen_random_uuid())
$$;
REVOKE ALL ON FUNCTION test_company_snapshot(),test_provision(uuid,text,text,uuid),
    test_seat(text,uuid,uuid,text,bigint) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_company_snapshot(),test_provision(uuid,text,text,uuid),
    test_seat(text,uuid,uuid,text,bigint) TO mergebase_test_app;
-- Reject ownerless organizations independently of management procedure guards.
SET CONSTRAINTS ALL IMMEDIATE;
DO $$
DECLARE org uuid; peer uuid;
BEGIN
    SELECT id INTO STRICT org FROM organization WHERE slug='fixture-1';
    INSERT INTO account(handle,status) VALUES ('second-fixture','active') RETURNING id INTO peer;
    BEGIN
        INSERT INTO organization(slug,label,profile)
            SELECT 'no-owner',label,profile FROM organization WHERE id=org;
        RAISE EXCEPTION 'No owner accepted';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        INSERT INTO membership(org_id,user_id,seat,active) VALUES (org,peer,'owner',true);
        RAISE EXCEPTION 'Second owner accepted';
    EXCEPTION WHEN unique_violation THEN NULL; END;
    BEGIN
        DELETE FROM membership WHERE org_id=org AND seat='owner';
        RAISE EXCEPTION 'Owner removed';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        UPDATE membership SET active=false WHERE org_id=org AND seat='owner';
        RAISE EXCEPTION 'Owner disabled';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        UPDATE organization SET label='Reassigned' WHERE id=org;
        RAISE EXCEPTION 'Identity label changed';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        UPDATE organization SET slug='other-slug' WHERE id=org;
        RAISE EXCEPTION 'Slug changed';
    EXCEPTION WHEN check_violation THEN NULL; END;
    BEGIN
        INSERT INTO membership(org_id,user_id,seat,active) VALUES (org,gen_random_uuid(),'viewer',true);
        RAISE EXCEPTION 'Missing account admitted';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
    BEGIN
        INSERT INTO membership(org_id,user_id,seat,active) VALUES (gen_random_uuid(),peer,'viewer',true);
        RAISE EXCEPTION 'Missing company admitted';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
END $$;
SET CONSTRAINTS ALL DEFERRED;

-- Controlled expiry inside owner creation checks the final eligibility guard without sleeps.
CREATE FUNCTION test_expire_creator() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF NEW.seat='owner' AND EXISTS(SELECT FROM mergebase.test_fault WHERE action='expire-creator') THEN
        PERFORM mergebase.test_control(NEW.user_id,'expire-company');
    END IF;
    RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION test_expire_creator() FROM PUBLIC;
CREATE TRIGGER test_creator AFTER INSERT ON membership FOR EACH ROW EXECUTE FUNCTION test_expire_creator();
CREATE TRIGGER test_org BEFORE INSERT OR UPDATE ON organization FOR EACH ROW EXECUTE FUNCTION test_stage();
CREATE TRIGGER test_membership BEFORE INSERT OR UPDATE ON membership FOR EACH ROW EXECUTE FUNCTION test_stage();
CREATE TRIGGER test_receipt BEFORE INSERT ON command_receipt FOR EACH ROW EXECUTE FUNCTION test_stage();
CREATE TRIGGER test_staff BEFORE INSERT OR UPDATE ON operator FOR EACH ROW EXECUTE FUNCTION test_stage();
CREATE TRIGGER test_staff_session BEFORE INSERT ON operator_session FOR EACH ROW EXECUTE FUNCTION test_stage();
-- Test curriculum only. No production seed.
CREATE FUNCTION test_curriculum() RETURNS void LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE root uuid; branch uuid;
BEGIN
    IF EXISTS(SELECT FROM content WHERE slug='foundation') THEN RETURN; END IF;
    INSERT INTO content(kind,slug,edition,body) VALUES ('path','foundation',1,'{"title":"Foundation","body":"Guide"}') RETURNING id INTO root;
    FOR i IN 1..3 LOOP
        INSERT INTO content(parent_id,kind,slug,edition,body) VALUES(root,'module','module-'||i,1,'{"title":"Module","body":"Unit"}') RETURNING id INTO branch;
        INSERT INTO content(parent_id,kind,slug,edition,body)
            SELECT branch,'lesson','lesson-'||i||'-'||n,1,'{"title":"Reading","body":"Lesson"}' FROM generate_series(1,2)n;
        INSERT INTO content(parent_id,kind,slug,edition,body) VALUES(branch,'assessment','quiz-'||i,1,
            jsonb_build_object('title','Quiz','body','Choose','questions',(SELECT jsonb_agg(jsonb_build_object(
            'id','q'||n,'prompt','Prompt','choices',jsonb_build_array('A','B','C'))) FROM generate_series(1,5)n),
            'key','{"q1":["A"],"q2":["A"],"q3":["A"],"q4":["A"],"q5":["A","B"]}'::jsonb));
    END LOOP;
    INSERT INTO content(kind,slug,edition,body) SELECT 'practice','challenge-'||n,1,
        '{"title":"Exercise","body":"Pick a or b","difficulty":"Beginner","correct":"a"}' FROM generate_series(1,6)n;
    UPDATE content SET publication='published' WHERE slug<>'challenge-6';
    SET CONSTRAINTS complete_tree IMMEDIATE;
    UPDATE content SET publication='retired' WHERE slug='challenge-5';
END $$;
REVOKE ALL ON FUNCTION test_curriculum() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_curriculum() TO mergebase_test_app;
CREATE FUNCTION test_content(mode text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE cid uuid; rid uuid; iid uuid; doc jsonb;
BEGIN
    SELECT body INTO STRICT doc FROM content WHERE slug='challenge-1';
    IF mode='retire' THEN
        UPDATE content SET publication='retired' WHERE slug='challenge-4' AND edition=1 RETURNING id INTO STRICT cid;
        INSERT INTO content(kind,slug,edition,body) VALUES('practice','challenge-4',2,doc);
        UPDATE content SET publication='published' WHERE slug='challenge-4' AND edition=2;
        RETURN cid;
    ELSIF mode='parent' THEN
        INSERT INTO content(kind,slug,edition,body,parent_id)
            SELECT 'lesson','invalid',1,doc,id FROM content WHERE slug='foundation';
    ELSIF mode='immutable' THEN
        UPDATE content SET body=body-'key' WHERE slug='quiz-1';
    ELSIF mode='difficulty' THEN
        INSERT INTO content(kind,slug,edition,body) VALUES('practice','bad-level',1,doc||'{"difficulty":"unknown"}');
    ELSIF mode='blank' THEN
        INSERT INTO content(kind,slug,edition,body) VALUES('practice','blank-title',1,doc||jsonb_build_object('title',E'\t'));
    ELSIF mode='oversized' THEN
        INSERT INTO content(kind,slug,edition,body) VALUES('path','large-path',1,'{"title":"Path","body":"Study"}') RETURNING id INTO cid;
        INSERT INTO content(parent_id,kind,slug,edition,body) VALUES(cid,'module','large-unit',1,'{"title":"Unit","body":"Study"}') RETURNING id INTO cid;
        SELECT jsonb_agg(repeat('x',1599)||n) INTO doc FROM generate_series(0,9)n;
        INSERT INTO content(parent_id,kind,slug,edition,body)
            SELECT cid,'assessment','large-test',1,jsonb_build_object('title','Quiz','body','Select',
                'questions',jsonb_agg(jsonb_build_object('id','q'||n,'prompt','Question','choices',doc)),
                'key',jsonb_object_agg('q'||n,doc)) FROM generate_series(1,5)n;
    ELSIF mode='metadata' THEN
        INSERT INTO content(kind,slug,edition,body) VALUES('practice','bad-title',1,doc||'{"title":""}');
    ELSIF mode IN ('linked','mismatch') THEN
        SELECT r.id,i.id INTO STRICT rid,iid FROM repository r JOIN issue i ON i.repo_id=r.id
            WHERE r.github_id=9007199254741050 AND i.issue_no=1;
        INSERT INTO content(kind,slug,edition,body,repo_id,issue_id)
            VALUES('practice',mode,1,doc,rid,CASE WHEN mode='linked' THEN iid ELSE gen_random_uuid() END)
            RETURNING id INTO cid;
        UPDATE content SET publication='published' WHERE id=cid;
    END IF;
    RETURN cid;
END $$;
CREATE FUNCTION test_learning_evidence(uid uuid,cid uuid) RETURNS text LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT concat_ws(':',
        (SELECT count(*) FROM progress WHERE user_id=uid AND content_id=cid),
        (SELECT count(*) FROM practice_attempt WHERE user_id=uid AND content_id=cid),
        (SELECT count(*) FROM assessment_attempt WHERE user_id=uid AND content_id=cid AND grade IS NOT NULL),
        (SELECT count(*) FROM achievement WHERE user_id=uid AND content_id=cid),
        (SELECT count(*) FROM audit_event a JOIN outbox o ON o.envelope->>'correlationId'=a.correlation::text
            JOIN progress p ON p.id::text=o.aggregate_key
            WHERE a.user_id=uid AND a.action LIKE 'learning.%' AND o.event_type='learning.progress.v1'
            AND p.content_id=cid AND p.user_id=uid))
$$;
REVOKE ALL ON FUNCTION test_content(text),test_learning_evidence(uuid,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_content(text),test_learning_evidence(uuid,uuid) TO mergebase_test_app;
CREATE FUNCTION test_grades(uid uuid,cid uuid) RETURNS text LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT string_agg(grade::text,',' ORDER BY submitted_at,id)
        FROM assessment_attempt WHERE user_id=uid AND content_id=cid
$$;
REVOKE ALL ON FUNCTION test_grades(uuid,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_grades(uuid,uuid) TO mergebase_test_app;
CREATE FUNCTION test_finance_snapshot() RETURNS text LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT md5(jsonb_build_array((SELECT jsonb_agg(f ORDER BY id) FROM funding f),
        (SELECT jsonb_agg(b ORDER BY id) FROM bounty b),(SELECT jsonb_agg(j ORDER BY id) FROM journal j),
        (SELECT jsonb_agg(p ORDER BY id) FROM posting p),
        (SELECT jsonb_agg(w ORDER BY id) FROM webhook_receipt w WHERE disputed_issue IS NOT NULL))::text)
$$;
CREATE FUNCTION test_finance(fid uuid,mode text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF mode='dispatch_count' THEN
        RETURN (SELECT count(*)::text FROM audit_event WHERE action='funding.dispatch'
            AND resource_key='funding:'||fid);
    ELSIF mode='balances' THEN
        RETURN (SELECT string_agg(code||'='||balance,',' ORDER BY code) FROM (
            SELECT a.code,coalesce(sum(x.signed_minor),0) balance FROM ledger_account a
            LEFT JOIN (SELECT p.* FROM posting p JOIN journal j ON j.id=p.journal_id
                JOIN funding f ON f.provider_ref=j.reconciliation_ref WHERE f.id=fid) x ON x.ledger_id=a.id
            GROUP BY a.code) totals);
    ELSIF mode='disputed' THEN
        RETURN (SELECT concat_ws(':',count(*),count(DISTINCT w.body_digest),
            (SELECT count(*) FROM audit_event WHERE action='funding.discrepancy' AND resource_key='funding:'||fid))
            FROM webhook_receipt w JOIN funding f ON f.id=w.disputed_funding
            JOIN webhook_receipt original ON original.id=f.evidence
            JOIN specification s ON s.id=f.spec_id JOIN proposal p ON p.id=s.proposal_id
            WHERE f.id=fid AND original.event_name='failed' AND w.event_name='confirmed'
                AND w.disputed_issue=p.issue_id AND w.body_digest<>original.body_digest);
    ELSIF mode='release' THEN
        UPDATE webhook_receipt SET conflict=false WHERE disputed_funding=fid;
    ELSIF mode='unbalanced' THEN
        INSERT INTO journal(operation_key,reconciliation_ref) VALUES('fee:'||fid,'sim-'||fid);
    ELSIF mode='tamper' THEN UPDATE posting SET signed_minor=1;
    ELSIF mode='currency' THEN INSERT INTO ledger_account(code,currency) VALUES('invalid','EUR');
    ELSIF mode='rewrite' THEN UPDATE journal SET operation_key='rewrite';
    ELSIF mode='regress' THEN UPDATE funding SET state='pending',version=version+1 WHERE id=fid;
    ELSIF mode='pause' THEN UPDATE bounty SET status='paused',version=version+1 WHERE funding_id=fid;
    END IF;
    RETURN (SELECT concat_ws(':',f.state,coalesce(f.hold_reason,'clear'),
        (SELECT count(*) FROM bounty WHERE funding_id=fid),
        (SELECT count(*) FROM journal WHERE reconciliation_ref=f.provider_ref),
        (SELECT coalesce(sum(signed_minor),0) FROM posting p JOIN journal j ON j.id=p.journal_id
            WHERE j.reconciliation_ref=f.provider_ref),
        (SELECT count(*) FROM outbox WHERE aggregate_key=f.id::text AND event_type='funding.changed.v1'))
        FROM funding f WHERE f.id=fid);
END $$;
REVOKE ALL ON FUNCTION test_finance_snapshot(),test_finance(uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_finance_snapshot(),test_finance(uuid,text) TO mergebase_test_app;
CREATE FUNCTION test_governance_snapshot() RETURNS text LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT md5(jsonb_build_array((SELECT jsonb_agg(d ORDER BY id) FROM draft d),
        (SELECT jsonb_agg(p ORDER BY id) FROM proposal p),(SELECT jsonb_agg(s ORDER BY id) FROM specification s),
        (SELECT jsonb_agg(c ORDER BY id) FROM maintainer_consent c))::text)
$$;
CREATE FUNCTION test_ticket(provider bigint) RETURNS uuid LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT i.id FROM issue i JOIN repository r ON r.id=i.repo_id WHERE r.github_id=provider AND issue_no=1
$$;
CREATE FUNCTION test_governance_check(pid uuid,mode text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF mode IN ('expire','rollback','period','history','close','open') THEN
        IF mode='expire' THEN
            UPDATE repository_grant SET checked_at=clock_timestamp()-interval '15 minutes'
                WHERE repo_id=(SELECT repo_id FROM proposal WHERE id=pid);
        ELSIF mode='rollback' THEN
            UPDATE repository_grant SET revoked_at=now() WHERE repo_id=(SELECT repo_id FROM proposal WHERE id=pid);
            RAISE EXCEPTION 'Injected interruption rollback';
        ELSIF mode IN ('close','open') THEN
            UPDATE issue SET status=CASE WHEN mode='close' THEN 'closed' ELSE 'open' END
              WHERE id=(SELECT issue_id FROM proposal WHERE id=pid);
        ELSIF mode='history' THEN
            RETURN (SELECT md5(to_jsonb(c)::text||to_jsonb(s)::text) FROM maintainer_consent c
                JOIN specification s ON s.id=c.spec_id WHERE s.proposal_id=pid AND c.decision='Granted');
        END IF;
        RETURN (SELECT g.authority_period::text FROM repository_grant g JOIN proposal p ON p.repo_id=g.repo_id
            WHERE p.id=pid);
    ELSIF mode='tamper' THEN UPDATE maintainer_consent SET summary='Changed'
        WHERE spec_id=(SELECT id FROM specification WHERE proposal_id=pid);
    ELSIF mode='alter' THEN UPDATE specification SET title='Changed submitted title' WHERE proposal_id=pid;
    ELSIF mode='attribution' THEN
        RETURN (SELECT count(*)::text FROM maintainer_consent c JOIN specification s ON s.id=c.spec_id
            JOIN audit_event a ON a.id=c.id AND a.user_id=c.reviewer_id AND a.actor_kind='USER'
            JOIN outbox o ON o.aggregate_key=c.id::text AND o.event_type='maintainer_consent.changed.v1'
            WHERE s.proposal_id=pid AND o.envelope->>'correlationId'=a.correlation::text);
    ELSIF mode='restrict' THEN UPDATE repository SET opted_out=true WHERE id=(SELECT repo_id FROM proposal WHERE id=pid);
    ELSIF mode='revoke' THEN UPDATE repository_grant SET revoked_at=now(),version=version+1
        WHERE repo_id=(SELECT repo_id FROM proposal WHERE id=pid);
    END IF;
    RETURN (SELECT concat_ws(':',p.status,
        (SELECT count(*) FROM maintainer_consent c WHERE c.spec_id=s.id AND c.reviewer_id<>p.sponsor_id),
        (SELECT count(*) FROM outbox o WHERE o.aggregate_key=pid::text AND o.event_type='proposal.changed.v1'),
        (SELECT count(*) FROM outbox o JOIN maintainer_consent c ON c.id::text=o.aggregate_key
           WHERE c.spec_id=s.id AND o.event_type='maintainer_consent.changed.v1'))
        FROM proposal p JOIN specification s ON s.proposal_id=p.id WHERE p.id=pid);
END $$;
REVOKE ALL ON FUNCTION test_governance_snapshot(),test_ticket(bigint),test_governance_check(uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_governance_snapshot(),test_ticket(bigint),test_governance_check(uuid,text) TO mergebase_test_app;
CREATE FUNCTION test_education_snapshot() RETURNS text LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT md5(string_agg(v,',' ORDER BY v)) FROM (
        SELECT c::text v FROM content c UNION ALL SELECT p::text FROM progress p
        UNION ALL SELECT a::text FROM assessment_attempt a UNION ALL SELECT p::text FROM practice_attempt p
        UNION ALL SELECT a::text FROM achievement a) rows
$$;
REVOKE ALL ON FUNCTION test_education_snapshot() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_education_snapshot() TO mergebase_test_app;

CREATE FUNCTION test_market_snapshot() RETURNS text LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT md5(string_agg(v,',' ORDER BY v)) FROM (
        SELECT q::text v FROM issue_request q UNION ALL SELECT l::text FROM library_item l
        UNION ALL SELECT concat(id,library_version,library_view) FROM account
        UNION ALL SELECT o::text FROM outbox o WHERE event_type LIKE 'marketplace.%'
        UNION ALL SELECT a::text FROM audit_event a WHERE action LIKE 'marketplace.%') rows
$$;
CREATE FUNCTION test_market(ticket uuid,action_name text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
BEGIN
    IF action_name='populate' THEN
        INSERT INTO issue(repo_id,github_id,issue_no,title,status,remote_updated)
        SELECT i.repo_id,900000000000+n,1000+n,'Synthetic search '||n,'open',now()
        FROM issue i CROSS JOIN generate_series(1,250) n WHERE i.id=ticket;
    ELSIF action_name='expand' THEN
        INSERT INTO issue(repo_id,github_id,issue_no,title,status,remote_updated)
        SELECT i.repo_id,900000000000+n,1000+n,'Synthetic search '||n,'open',now()
        FROM issue i CROSS JOIN generate_series(251,1000) n WHERE i.id=ticket;
    ELSIF action_name='history' THEN
        RETURN (SELECT md5(string_agg(l::text,',' ORDER BY id)) FROM library_item l
            WHERE opportunity_key='discover-'||ticket);
    ELSIF action_name='restrict' THEN
        UPDATE account SET status='restricted' WHERE id=(SELECT requester_id FROM issue_request WHERE issue_id=ticket);
    ELSIF action_name='suspend' THEN
        UPDATE installation SET status='suspended' WHERE id=(SELECT r.installation_id FROM repository r
            JOIN issue i ON i.repo_id=r.id WHERE i.id=ticket);
    ELSIF action_name='practice' THEN
        INSERT INTO content(kind,slug,edition,body,repo_id,issue_id)
            SELECT 'practice','closure-'||ticket,1,
                '{"title":"Independent edition","body":"Check the source","difficulty":"Expert","correct":"a"}',
                repo_id,id FROM issue WHERE id=ticket;
        UPDATE content SET publication='published' WHERE slug='closure-'||ticket;
        RETURN (SELECT id::text FROM content WHERE slug='closure-'||ticket);
    ELSIF action_name='plan' THEN
        DECLARE line text; plan text:='';
        BEGIN
            FOR line IN EXECUTE 'EXPLAIN (ANALYZE,BUFFERS) SELECT item FROM market_catalog()
                WHERE listed AND item->>''kind''=''discover'' AND lower(item->>''title'') LIKE ''%synthetic%''
                ORDER BY item->>''key'' LIMIT 20 OFFSET 100' LOOP
                plan:=plan||line||chr(10);
            END LOOP;
            RETURN plan;
        END;
    ELSIF action_name IN ('paused','closed') THEN
        UPDATE bounty SET status=action_name,version=version+1 WHERE issue_id=ticket AND status<>'closed';
    ELSIF action_name='rename' THEN
        UPDATE repository SET full_name='changed/'||ticket WHERE id=(SELECT repo_id FROM issue WHERE id=ticket);
    ELSIF action_name IN ('open','shut') THEN
        UPDATE issue SET status=CASE WHEN action_name='open' THEN 'open' ELSE 'closed' END WHERE id=ticket;
    ELSIF action_name='hide' THEN
        UPDATE repository SET opted_out=true WHERE id=(SELECT repo_id FROM issue WHERE id=ticket);
    END IF;
    RETURN (SELECT count(*)::text||':'||count(o.id) FROM issue_request q LEFT JOIN outbox o
        ON o.event_type='marketplace.request.created.v1' AND o.aggregate_key=q.id::text WHERE q.issue_id=ticket);
END $$;
REVOKE ALL ON FUNCTION test_market_snapshot(),test_market(uuid,text) FROM PUBLIC;
-- Mirror claims the oldest ready delivery with SKIP LOCKED. Keep earlier synthetic deliveries
-- from other scenarios out of the two-delivery race without modifying their evidence.
CREATE FUNCTION test_isolate_mirror_retries() RETURNS bigint LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT count(*) FILTER (WHERE next_run<=now()) FROM (
        SELECT next_run FROM webhook_receipt WHERE provider='github' AND status='ready'
            FOR UPDATE) retries
$$;
REVOKE ALL ON FUNCTION test_isolate_mirror_retries() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_isolate_mirror_retries() TO mergebase_test_app;
CREATE FUNCTION test_competition_plans() RETURNS SETOF text LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE sample record;
BEGIN
    IF EXISTS(SELECT hunter_id FROM (
        SELECT c.hunter_id FROM claim c JOIN bounty b ON b.id=c.bounty_id WHERE (c.state='submitted' AND c.released_at IS NULL) OR (c.state='active' AND b.deadline>now())
        UNION ALL SELECT hunter_id FROM queue_entry WHERE state='offered' AND expires_at>now()
    ) active GROUP BY hunter_id HAVING count(*)>1) THEN RAISE EXCEPTION 'Incompatible paid commitments'; END IF;
    IF EXISTS(SELECT FROM bounty b JOIN proposal p ON p.id=b.proposal_id
        CROSS JOIN LATERAL competition_seats(b.id,now()) s
        WHERE (p.capacity>0 AND s.participants+s.reserved>p.capacity)
           OR (p.capacity=0 AND (s.waiting OR s.reserved>0))) THEN RAISE EXCEPTION 'Invalid occupied capacity'; END IF;
    IF EXISTS(SELECT FROM queue_entry q WHERE q.state='accepted' AND NOT EXISTS(
        SELECT FROM claim c WHERE c.offer_id=q.id)) THEN RAISE EXCEPTION 'Unlinked acceptance'; END IF;
    IF EXISTS(SELECT FROM (SELECT id,version FROM claim UNION ALL SELECT id,version FROM queue_entry) c
        WHERE (SELECT count(*) FROM outbox o WHERE o.aggregate_key=c.id::text
            AND o.event_type IN ('claim.changed.v1','queue_entry.changed.v1'))<>c.version)
        THEN RAISE EXCEPTION 'Missing or duplicate competition event'; END IF;
    IF EXISTS(SELECT FROM command_receipt r WHERE r.operation LIKE 'competition.%' AND NOT EXISTS(
        SELECT FROM audit_event a JOIN outbox o ON o.aggregate_key=a.id::text AND o.event_type='audit.recorded.v1'
        WHERE a.id=r.id AND a.actor_kind='USER' AND a.action||':'||a.resource_key=r.operation))
        THEN RAISE EXCEPTION 'Unmatched participation command'; END IF;
    RETURN NEXT 'Competition commitment, capacity, linkage and event checks passed';
    SELECT * INTO STRICT sample FROM queue_entry ORDER BY ticket LIMIT 1;
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE, COSTS OFF) SELECT id,created_at FROM claim
        WHERE hunter_id=$1 UNION ALL SELECT id,created_at FROM queue_entry WHERE hunter_id=$1
        ORDER BY created_at DESC,id LIMIT 21' USING sample.hunter_id;
    RETURN NEXT (SELECT format('dataset claims=%s entries=%s bounties=%s',
        (SELECT count(*) FROM claim),(SELECT count(*) FROM queue_entry),(SELECT count(*) FROM bounty)));
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE, COSTS OFF) SELECT * FROM competition_seats($1,now())' USING sample.bounty_id;
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE, COSTS OFF) SELECT ticket FROM queue_entry
        WHERE bounty_id=$1 AND state=''waiting'' ORDER BY ticket LIMIT 1' USING sample.bounty_id;
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE, COSTS OFF) SELECT count(*) FROM queue_entry
        WHERE bounty_id=$1 AND ticket<=$2 AND (state=''waiting'' OR (state=''offered'' AND expires_at>now()))'
        USING sample.bounty_id,sample.ticket;
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE, COSTS OFF) SELECT competition_busy($1,now())' USING sample.hunter_id;
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE, COSTS OFF) SELECT item FROM market_catalog($1)' USING 'funded-'||sample.bounty_id;
END $$;
REVOKE ALL ON FUNCTION test_competition_plans() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_competition_plans() TO mergebase_test_app;
-- Observe elapsed server transaction time at the deferred audit trigger, just before commit.
CREATE FUNCTION test_contribution_timing() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.action IN ('contribution.review','contribution.submit') AND NEW.outcome='SUCCESS' THEN
        RAISE LOG 'B11 transaction % ms %', NEW.action,extract(epoch FROM clock_timestamp()-transaction_timestamp())*1000;
    END IF;
    RETURN NULL;
END $$;
CREATE CONSTRAINT TRIGGER test_contribution_elapsed AFTER INSERT ON audit_event
    DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION test_contribution_timing();

CREATE FUNCTION test_contribution_plans() RETURNS SETOF text LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE s submission;
BEGIN
    SELECT * INTO STRICT s FROM submission ORDER BY version DESC LIMIT 1;
    IF EXISTS(SELECT FROM submission x JOIN claim c ON x.claim_id=c.id WHERE c.state<>'submitted'
        OR (c.released_at IS NULL AND NOT competition_busy(c.hunter_id,now()))
        OR (SELECT count(*) FROM attempt WHERE submission_id=x.id)=0)
        THEN RAISE EXCEPTION 'Unprotected submission'; END IF;
    IF EXISTS(SELECT FROM (SELECT id,version FROM submission UNION ALL SELECT id,version FROM attempt
        UNION ALL SELECT id,version FROM technical_review) x WHERE (SELECT count(*) FROM outbox o
        WHERE o.aggregate_key=x.id::text AND o.event_type IN ('submission.changed.v1','attempt.created.v1',
            'technical_review.changed.v1'))<>x.version) THEN RAISE EXCEPTION 'Missing contribution event'; END IF;
    IF EXISTS(SELECT FROM journal j LEFT JOIN posting p ON p.journal_id=j.id
        GROUP BY j.id HAVING count(p.id)<>2 OR sum(p.signed_minor)<>0)
        OR EXISTS(SELECT FROM settlement st JOIN winner_decision w ON w.id=st.id
            JOIN funding f ON f.id=w.funding_id WHERE st.authorized_minor<>f.reward_minor
            OR st.person_ref=w.person_ref)
        OR EXISTS(SELECT FROM payout po WHERE po.state='completed' AND NOT EXISTS(
            SELECT FROM webhook_receipt r WHERE r.payout_id=po.id AND r.observation->>'movement'=po.movement::text))
        OR EXISTS(SELECT FROM (SELECT id,version,'payout.changed.v1' topic FROM payout
            UNION ALL SELECT id,version,'settlement.changed.v1' FROM settlement
            UNION ALL SELECT id,version,'winner_decision.changed.v1' FROM winner_decision) r
            WHERE (SELECT count(*) FROM outbox o WHERE o.aggregate_key=r.id::text AND o.event_type=r.topic)<>r.version)
        THEN RAISE EXCEPTION 'Financial conservation or event mismatch'; END IF;
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE,COSTS OFF) SELECT id FROM webhook_receipt WHERE payout_id=$1 AND conflict'
        USING (SELECT id FROM payout LIMIT 1);
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE,COSTS OFF) SELECT resolution_occupancy(bounty_id,now()),released_at
        FROM claim WHERE id=$1' USING s.claim_id;
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE,COSTS OFF) SELECT b.status,st.state,po.state FROM bounty b
        JOIN winner_decision w ON w.bounty_id=b.id JOIN settlement st ON st.id=w.id JOIN payout po ON po.settlement_id=st.id
        WHERE b.id=$1' USING (SELECT bounty_id FROM winner_decision JOIN settlement USING(id) LIMIT 1);
    RETURN NEXT (SELECT format('B12 totals winners=%s settlements=%s payouts=%s journals=%s',
        (SELECT count(*) FROM winner_decision),(SELECT count(*) FROM settlement),
        (SELECT count(*) FROM payout),(SELECT count(*) FROM journal)));
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE,COSTS OFF) SELECT resolution_candidates(bounty_id) FROM winner_decision';
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE,COSTS OFF) SELECT s.state,p.state FROM settlement s JOIN payout p ON p.settlement_id=s.id WHERE s.id=$1'
        USING (SELECT id FROM settlement LIMIT 1);
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE,COSTS OFF) SELECT w.id,s.state,p.state FROM winner_decision w
        JOIN settlement s ON s.id=w.id JOIN payout p ON p.settlement_id=s.id WHERE w.beneficiary=$1 ORDER BY w.created_at DESC LIMIT 20'
        USING (SELECT beneficiary FROM winner_decision JOIN settlement USING(id) LIMIT 1);
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE,COSTS OFF) SELECT f.id FROM funding f JOIN journal j ON j.operation_key=''payout:''||f.id';
    RETURN NEXT (SELECT format('B11 totals submissions=%s attempts=%s reviews=%s',(SELECT count(*) FROM submission),
        (SELECT count(*) FROM attempt),(SELECT count(*) FROM technical_review)));
    IF EXISTS(SELECT FROM attempt a JOIN submission x ON a.submission_id=x.id
        JOIN claim c ON c.id=x.claim_id WHERE a.spec_id<>c.spec_id)
        THEN RAISE EXCEPTION 'Attempt specification mismatch'; END IF;
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE,COSTS OFF) SELECT competition_busy(hunter_id,clock_timestamp()),
        competition_seats(bounty_id,clock_timestamp()) FROM claim WHERE id=$1' USING s.claim_id;
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE,COSTS OFF) SELECT contribution_reviewer(t.reviewer_id,x.repo_id)
        FROM technical_review t JOIN attempt a ON a.id=t.attempt_id JOIN submission x ON x.id=a.submission_id
        WHERE x.id=$1' USING s.id;
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE,COSTS OFF) SELECT * FROM submission WHERE pr_id=$1' USING s.pr_id;
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE,COSTS OFF) SELECT contribution_revision(a) FROM attempt a
        WHERE submission_id=$1 ORDER BY revision DESC LIMIT 20' USING s.id;
    RETURN QUERY EXECUTE 'EXPLAIN (ANALYZE,COSTS OFF) SELECT a.id FROM submission x JOIN LATERAL
        (SELECT id FROM attempt WHERE submission_id=x.id ORDER BY revision DESC LIMIT 1) a ON true
        WHERE x.repo_id=$1 LIMIT 240' USING s.repo_id;
END $$;
REVOKE ALL ON FUNCTION test_contribution_plans() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_contribution_plans() TO mergebase_test_app;
CREATE FUNCTION test_contribution_snapshot() RETURNS text LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT md5(string_agg(v,',' ORDER BY v)) FROM (
        SELECT d::text v FROM dispute d UNION ALL SELECT w::text FROM winner_decision w UNION ALL SELECT st::text FROM settlement st
          UNION ALL SELECT po::text FROM payout po UNION ALL SELECT wr::text FROM webhook_receipt wr WHERE payout_id IS NOT NULL
          UNION ALL SELECT s::text FROM submission s UNION ALL SELECT a::text FROM attempt a
        UNION ALL SELECT r::text FROM technical_review r
        UNION ALL SELECT o::text FROM outbox o WHERE event_type IN
            ('submission.changed.v1','attempt.created.v1','technical_review.changed.v1')) evidence
$$;
REVOKE ALL ON FUNCTION test_contribution_snapshot() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_contribution_snapshot() TO mergebase_test_app;
CREATE FUNCTION test_competition_snapshot() RETURNS text LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT md5(string_agg(v,',' ORDER BY v)) FROM (
        SELECT c::text v FROM claim c UNION ALL SELECT q::text FROM queue_entry q
        UNION ALL SELECT o::text FROM outbox o WHERE event_type IN ('claim.changed.v1','queue_entry.changed.v1')
        UNION ALL SELECT a::text FROM audit_event a WHERE action LIKE 'competition.%'
        UNION ALL SELECT r::text FROM command_receipt r WHERE operation LIKE 'competition.%'
        UNION ALL SELECT q.id::text||competition_busy(q.hunter_id,now())::text FROM queue_entry q
            WHERE q.state='offered' AND q.expires_at>now()) evidence
$$;
CREATE FUNCTION test_competition(fid uuid,mode text) RETURNS text LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE bid uuid;
BEGIN
    SELECT id INTO STRICT bid FROM bounty WHERE funding_id=fid;
    IF mode='counts' THEN
        RETURN (SELECT concat_ws(':',participants,reserved,waiting::int) FROM competition_seats(bid,clock_timestamp()));
    ELSIF mode='short' THEN
        UPDATE bounty SET deadline=clock_timestamp()+interval '1 hour' WHERE id=bid;
    ELSIF mode='bounded' THEN
        RETURN (SELECT count(*)::text FROM queue_entry q JOIN bounty b ON b.id=q.bounty_id
            WHERE b.id=bid AND q.state='offered' AND q.expires_at=b.deadline
            AND competition_busy(q.hunter_id,q.expires_at-interval '1 microsecond')
            AND NOT competition_busy(q.hunter_id,q.expires_at));
    ELSIF mode='restrict-sponsor' THEN
        UPDATE account SET status='restricted',version=version+1 WHERE id=(
            SELECT p.sponsor_id FROM proposal p JOIN bounty b ON b.proposal_id=p.id WHERE b.id=bid);
    ELSIF mode='due' THEN UPDATE bounty SET deadline=clock_timestamp() WHERE id=bid;
    ELSIF mode='expire' THEN UPDATE queue_entry SET offered_at=clock_timestamp()-interval '24 hours',
        expires_at=clock_timestamp()-interval '1 second' WHERE bounty_id=bid AND state='offered';
    END IF;
    RETURN bid::text;
END $$;
REVOKE ALL ON FUNCTION test_competition_snapshot(),test_competition(uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_competition_snapshot(),test_competition(uuid,text) TO mergebase_test_app;
GRANT EXECUTE ON FUNCTION test_market_snapshot(),test_market(uuid,text) TO mergebase_test_app;
COMMIT;

-- Synthetic gateway enrollment for native tests. Not installed in application profiles.
CREATE FUNCTION test_resolution_staff(bid uuid,staff uuid,person uuid,task text) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE a account;
BEGIN
    IF current_database()<>'mergebase_test' OR NOT EXISTS(SELECT FROM operator WHERE id=staff AND subject LIKE 'fixture.%')
        THEN RAISE EXCEPTION 'Isolated fixture required'; END IF;
    FOR a IN SELECT * FROM account WHERE id IN (SELECT uid FROM resolution_parties(bid)) AND person_ref IS NULL LOOP
        PERFORM resolution_provision(false,a.id,gen_random_uuid(),false,false,a.version,gen_random_uuid());
    END LOOP;
    PERFORM resolution_provision(true,staff,person,task='resolve',task='release',
        (SELECT version FROM operator WHERE id=staff),gen_random_uuid());
END $$;
REVOKE ALL ON FUNCTION test_resolution_staff(uuid,uuid,uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_resolution_staff(uuid,uuid,uuid,text) TO mergebase_test_app;

CREATE FUNCTION test_resolution_control(bid uuid,task text,staff uuid) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE o operator; did uuid:=gen_random_uuid();
BEGIN
    IF current_database()<>'mergebase_test' THEN RAISE EXCEPTION 'Test only'; END IF;
    IF task='open' THEN
        INSERT INTO dispute(id,funding_id,opened_by,reason,state,evidence)
            SELECT did,b.funding_id,p.sponsor_id,'Simulated inquiry','open','{}'
            FROM bounty b JOIN proposal p ON p.id=b.proposal_id WHERE b.id=bid;
        RETURN did::text;
    ELSIF task='ack' THEN
        RETURN (SELECT state||':'||version||':'||(acknowledgment IS NOT NULL)::text FROM dispute WHERE id=bid);
    ELSIF task='deadline' THEN
        UPDATE bounty SET deadline=now()-interval '8 days' WHERE id=bid;
    ELSIF task='seat' THEN RETURN resolution_occupancy(bid,clock_timestamp())::text;
    ELSIF task='reservation-proof' THEN
        RETURN (SELECT concat_ws(':',s.state,count(p.id),sum(p.signed_minor),
                (SELECT count(*) FROM outbox evt WHERE evt.aggregate_key=w.id::text
                    AND evt.event_type='settlement.changed.v1' AND evt.aggregate_version=1))
            FROM winner_decision w JOIN settlement s ON s.winner_id=w.id
            JOIN journal j ON j.operation_key='reserve:'||w.funding_id
            JOIN posting p ON p.journal_id=j.id
            WHERE w.bounty_id=bid GROUP BY s.state,w.id);
    ELSIF task='evidence' THEN
        RETURN (SELECT concat_ws(':',count(w.id),count(s.id),count(po.id),
            (SELECT count(*) FROM journal WHERE operation_key IN ('reserve:'||b.funding_id,'payout:'||b.funding_id)),
            (SELECT count(*) FROM webhook_receipt WHERE payout_id=po.id AND conflict),
            (SELECT count(DISTINCT observation->>'movement') FROM webhook_receipt WHERE payout_id=po.id),
            b.status)
            FROM bounty b LEFT JOIN winner_decision w ON w.bounty_id=b.id LEFT JOIN settlement s ON s.id=w.id
            LEFT JOIN payout po ON po.settlement_id=s.id WHERE b.id=bid GROUP BY b.id,po.id);
    ELSE
        SELECT * INTO STRICT o FROM operator WHERE id=staff AND subject LIKE 'fixture.%';
        IF task='revoke' THEN
            PERFORM resolution_provision(true,o.id,NULL,false,false,o.version,gen_random_uuid());
        ELSIF task='replace' THEN
            PERFORM resolution_provision(true,o.id,gen_random_uuid(),true,false,o.version,gen_random_uuid());
        ELSE RAISE EXCEPTION 'Unknown fixture'; END IF;
    END IF;
    RETURN 'done';
END $$;
REVOKE ALL ON FUNCTION test_resolution_control(uuid,text,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_resolution_control(uuid,text,uuid) TO mergebase_test_app;

-- D19 category B only. Synthetic siblings reuse the display joins of one
-- accepted test review. They are not provider submissions or policy issuers.
CREATE FUNCTION test_reputation(eid uuid,task text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE e evidence; sibling uuid:=gen_random_uuid(); trace uuid:=gen_random_uuid();
BEGIN
    IF current_database()<>'mergebase_test' THEN RAISE EXCEPTION 'test only'; END IF;
    SELECT * INTO STRICT e FROM evidence WHERE id=eid FOR UPDATE;
    IF task='stale' THEN
        UPDATE repository_grant SET checked_at=clock_timestamp()-interval '16 minutes'
            WHERE repo_id=(e.proof->>'repository')::uuid AND revoked_at IS NULL;
    ELSIF task='provision' THEN
        PERFORM reputation_provision(e.user_id);
    ELSIF task='terminal' THEN
        IF e.version<>2 OR e.invalidated_at IS NULL OR e.correction->>'classification'<>'fixture-only'
            THEN RAISE EXCEPTION 'Expected terminal evidence'; END IF;
    ELSIF task LIKE 'support:%' THEN
        -- Model one additional contribution for this test subject on a second verified repository.
        INSERT INTO evidence(user_id,dimension,source_key,policy_version,proof)
        SELECT e.user_id,e.dimension,'contribution:'||sibling,e.policy_version,
            b.proof||jsonb_build_object('claim',sibling,'pr','synthetic:'||sibling)
            FROM evidence b WHERE b.id=split_part(task,':',2)::uuid AND b.invalidated_at IS NULL
            AND b.proof->>'repository'<>e.proof->>'repository' RETURNING id INTO STRICT sibling;
        RETURN sibling;
    ELSIF task='support' THEN
        INSERT INTO evidence(user_id,dimension,source_key,policy_version,proof)
        VALUES(e.user_id,e.dimension,'contribution:'||sibling,e.policy_version,
            e.proof||jsonb_build_object('claim',sibling,'pr','synthetic:'||sibling)) RETURNING id INTO sibling;
        RETURN sibling;
    ELSIF task='replay' THEN
        PERFORM reputation_record((e.proof->>'review')::uuid,trace);
    ELSIF task IN ('invalidate','rollback') AND e.invalidated_at IS NULL THEN
        UPDATE evidence SET invalidated_at=clock_timestamp(),version=2,
            correction=jsonb_build_object('authority','reputation.projector.v1','classification','fixture-only',
                'proof',jsonb_build_object('synthetic',true,'source',e.source_key),'correlation',trace)
            WHERE id=eid;
        PERFORM resolution_audit('reputation.invalidate','evidence:'||eid,trace);
        PERFORM identity_event('evidence.changed.v1',eid,2,trace,5);
        IF task='rollback' THEN RAISE EXCEPTION 'synthetic rollback'; END IF;
    END IF;
    RETURN eid;
END $$;
REVOKE ALL ON FUNCTION test_reputation(uuid,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_reputation(uuid,text) TO mergebase_test_app;

CREATE FUNCTION test_reputation_snapshot() RETURNS text LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT md5(coalesce((SELECT string_agg(d::text,',' ORDER BY id) FROM developer_profile d),'')
        ||coalesce((SELECT string_agg(e::text,',' ORDER BY id) FROM evidence e),''))
$$;
REVOKE ALL ON FUNCTION test_reputation_snapshot() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_reputation_snapshot() TO mergebase_test_app;

CREATE FUNCTION test_reputation_plans() RETURNS SETOF text LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE p developer_profile; sample evidence; plan text; statement text;
BEGIN
    SELECT * INTO STRICT sample FROM evidence WHERE invalidated_at IS NULL ORDER BY created_at LIMIT 1;
    SELECT * INTO STRICT p FROM developer_profile WHERE user_id=sample.user_id;
    RETURN NEXT format('B13 profiles %s evidence %s terminal %s',(SELECT count(*) FROM developer_profile),
        (SELECT count(*) FROM evidence),(SELECT count(*) FROM evidence WHERE invalidated_at IS NOT NULL));
    FOREACH statement IN ARRAY ARRAY[
        'SELECT * FROM evidence WHERE user_id=$1 AND invalidated_at IS NULL',
        'SELECT id FROM evidence WHERE source_key=$2 AND policy_version=''B13-evidence.1''',
        'SELECT count(*),count(DISTINCT rid) FROM reputation_work($1)',
        'SELECT * FROM developer_profile WHERE slug=$3',
        'SELECT version FROM developer_profile WHERE user_id=$1 FOR UPDATE',
        'SELECT reputation_card(d,true,false) FROM developer_profile d WHERE user_id=$1',
        'SELECT reputation_card(d,false,false) FROM developer_profile d WHERE user_id=$1',
        'SELECT reputation_card(d,false,true) FROM developer_profile d WHERE user_id=$1',
        'SELECT * FROM reputation_source($4)',
        'SELECT count(*) FROM claim WHERE hunter_id=$1 AND state IN (''active'',''submitted'')'
    ] LOOP
        RETURN NEXT 'B13 plan '||statement;
        FOR plan IN EXECUTE 'EXPLAIN (ANALYZE,BUFFERS) '||statement
            USING p.user_id,sample.source_key,p.slug,(sample.proof->>'review')::uuid LOOP
            RETURN NEXT plan;
        END LOOP;
    END LOOP;
END $$;
REVOKE ALL ON FUNCTION test_reputation_plans() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_reputation_plans() TO mergebase_test_app;

CREATE FUNCTION test_recruitment_snapshot() RETURNS text LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT md5(jsonb_build_array(
        (SELECT jsonb_agg(c ORDER BY id) FROM recruitment_consent c),
        (SELECT jsonb_agg(c ORDER BY id) FROM candidate c),
        (SELECT jsonb_agg(c ORDER BY id) FROM collection c),
        (SELECT jsonb_agg(m ORDER BY id) FROM collection_member m),
        (SELECT jsonb_agg(i ORDER BY id) FROM interest i))::text)
$$;
REVOKE ALL ON FUNCTION test_recruitment_snapshot() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_recruitment_snapshot() TO mergebase_test_app;

CREATE FUNCTION test_recruitment_plans() RETURNS SETOF text LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE sample interest; statement text; plan text;
BEGIN
    SELECT i.* INTO STRICT sample FROM interest i WHERE EXISTS(SELECT FROM candidate c WHERE c.org_id=i.org_id AND c.compared) ORDER BY i.created_at LIMIT 1;
    RETURN NEXT format('B14 consents %s relationships %s interests %s collections %s',
        (SELECT count(*) FROM recruitment_consent),(SELECT count(*) FROM candidate),
        (SELECT count(*) FROM interest),(SELECT count(*) FROM collection));
    FOREACH statement IN ARRAY ARRAY[
        'SELECT * FROM recruitment_visible ORDER BY created_at DESC,id LIMIT 20',
        'SELECT * FROM recruitment_visible v JOIN developer_profile p USING(user_id)
            WHERE recruitment_matches(recruitment_card(p),ARRAY[''git''],''{}'')',
        'SELECT * FROM recruitment_visible v JOIN developer_profile p USING(user_id)
            WHERE recruitment_matches(recruitment_card(p),ARRAY[]::text[],''{"repository":["org/repo"]}'')',
        'SELECT * FROM recruitment_visible v JOIN developer_profile p USING(user_id)
            WHERE recruitment_matches(recruitment_card(p),ARRAY[]::text[],''{"skill":["git"]}'')',
        'SELECT c.id FROM candidate c WHERE c.org_id=$1 AND c.compared
            AND NOT EXISTS(SELECT FROM recruitment_visible v WHERE v.user_id=c.user_id)
            ORDER BY c.created_at,c.id LIMIT 1',
        'SELECT count(DISTINCT rid) FROM reputation_work($2) WHERE visible',
        'SELECT * FROM recruitment_lists($1,$3)',
        'SELECT * FROM candidate WHERE org_id=$1 AND compared ORDER BY created_at,id',
        'SELECT * FROM candidate WHERE org_id=$1 AND user_id=$2',
        'SELECT * FROM recruitment_current WHERE recipient_id=$2',
        'SELECT * FROM interest WHERE org_id=$1 AND recipient_id=$2',
        'SELECT version FROM recruitment_consent WHERE user_id=$2 FOR UPDATE'
    ] LOOP
        RETURN NEXT 'B14 plan '||statement;
        FOR plan IN EXECUTE 'EXPLAIN (ANALYZE,BUFFERS) '||statement
            USING sample.org_id,sample.recipient_id,sample.sender_id LOOP
            RETURN NEXT plan;
        END LOOP;
    END LOOP;
END $$;
REVOKE ALL ON FUNCTION test_recruitment_plans() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_recruitment_plans() TO mergebase_test_app;

-- Test-owner observations only. Never return identity or introduction text.
CREATE FUNCTION test_recruitment_state(tenant uuid,alias_name text) RETURNS jsonb LANGUAGE sql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
    SELECT jsonb_build_object('consent',r.version,'binding',i.consent_version,'status',i.status,'stage',i.stage,
        'history',md5(i::text),'relationship',c.id,'saved',c.saved,'compared',c.compared,
        'memberships',(SELECT count(*) FROM collection_member WHERE org_id=tenant AND user_id=p.user_id),
        'retained',(SELECT count(*) FROM candidate WHERE org_id=tenant AND compared),
        'displacements',(SELECT count(*) FROM audit_event WHERE org_id=tenant AND action='recruitment.displace'
            AND resource_key='candidate:'||c.id),
        'events',(SELECT count(*) FROM outbox WHERE event_type='recruitment_consent.changed.v1'
            AND aggregate_key=r.id::text),
        'audits',(SELECT count(*) FROM audit_event WHERE action='recruitment.discoverability' AND user_id=p.user_id))
    FROM developer_profile p LEFT JOIN recruitment_consent r USING(user_id)
    LEFT JOIN candidate c ON c.user_id=p.user_id AND c.org_id=tenant
    LEFT JOIN interest i ON i.recipient_id=p.user_id AND i.org_id=tenant WHERE p.slug=alias_name
$$;

CREATE FUNCTION test_recruitment_eligibility(alias_name text,mode text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER
SET search_path=pg_catalog,mergebase,pg_temp AS $$
DECLARE uid uuid;
BEGIN
    SELECT user_id INTO STRICT uid FROM developer_profile WHERE slug=alias_name;
    IF mode IN ('active','restricted') THEN
        UPDATE account SET status=mode,version=version+1 WHERE id=uid;
    ELSIF mode IN ('revoke','restore') THEN
        UPDATE user_role SET revoked_at=CASE WHEN mode='revoke' THEN now() END,version=version+1
            WHERE user_id=uid AND role_name='Hunter';
    ELSE RAISE EXCEPTION 'Unknown test fixture'; END IF;
END $$;
REVOKE ALL ON FUNCTION test_recruitment_state(uuid,text),test_recruitment_eligibility(text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION test_recruitment_state(uuid,text),test_recruitment_eligibility(text,text) TO mergebase_test_app;
