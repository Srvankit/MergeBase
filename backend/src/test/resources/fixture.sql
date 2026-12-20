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
    IF mode='expire-installation' THEN UPDATE installation SET expires_at=clock_timestamp() WHERE user_id=subject_id;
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
COMMIT;
