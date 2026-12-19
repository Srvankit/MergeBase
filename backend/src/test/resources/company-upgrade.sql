\set ON_ERROR_STOP on
BEGIN;
DO $$
BEGIN
    IF current_database()<>'mergebase_test' OR current_user<>'mergebase_test_owner'
       OR (SELECT count(*) FROM flyway_schema_history WHERE success)<>8 THEN
        RAISE EXCEPTION 'Isolated B03 required';
    END IF;
END $$;
\ir ../../main/resources/db/migration/V0009__organizations.sql
INSERT INTO account(handle,status) VALUES ('tenant-fixture','active');
INSERT INTO user_role(user_id,role_name) SELECT id,'Company' FROM account WHERE handle='tenant-fixture';
INSERT INTO organization(id,slug,label,profile)
SELECT ('00000000-0000-0000-0000-00000000000'||n)::uuid,'fixture-'||n,'Test '||n,
    '{"name":"Test","industry":"","size":"","region":"","technology":"","goals":"","sponsorship":""}'
FROM generate_series(1,2) n;
INSERT INTO membership(org_id,user_id,seat,active)
SELECT o.id,a.id,'owner',true FROM organization o CROSS JOIN account a WHERE a.handle='tenant-fixture';
INSERT INTO operator(subject,credential_id) VALUES ('fixture.tenant',gen_random_uuid());
INSERT INTO audit_event(id,user_id,operator_id,actor_kind,action,resource_key,correlation,outcome,metadata)
SELECT gen_random_uuid(),CASE WHEN kind='USER' THEN a.id END,CASE WHEN kind='OPERATOR' THEN o.id END,
       kind,'test','account:'||a.id,gen_random_uuid(),'SUCCESS','{}'
FROM account a CROSS JOIN operator o CROSS JOIN unnest(ARRAY['USER','OPERATOR','SYSTEM','WORKER']) kind;
INSERT INTO command_receipt(id,principal,operation,idem_key,request_digest,result_ref)
SELECT id,actor_kind||':'||coalesce(user_id::text,operator_id::text,'null')||':'||
       CASE WHEN actor_kind='WORKER' THEN 'null' ELSE '00000000-0000-0000-0000-000000000001' END,
       'test:'||resource_key,gen_random_uuid(),'v1:'||repeat('a',64),id::text FROM audit_event;
SET CONSTRAINTS ALL IMMEDIATE;
DO $$
BEGIN
    BEGIN
        WITH parent AS (
            INSERT INTO audit_event(id,actor_kind,action,resource_key,correlation,outcome,metadata)
            VALUES(gen_random_uuid(),'SYSTEM','test','account:'||gen_random_uuid(),gen_random_uuid(),'SUCCESS','{}')
            RETURNING id,resource_key
        )
        INSERT INTO command_receipt(id,principal,operation,idem_key,request_digest,result_ref)
        SELECT id,'SYSTEM:null:'||gen_random_uuid(),'test:'||resource_key,gen_random_uuid(),'v1:'||repeat('a',64),id::text FROM parent;
        ALTER TABLE command_receipt ADD COLUMN probe uuid GENERATED ALWAYS AS
            (nullif(split_part(principal,':',3),'null')::uuid) STORED REFERENCES organization(id);
        RAISE EXCEPTION 'Orphan admitted';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
END $$;
\ir ../../main/resources/db/migration/V0010__tenant_references.sql
DO $$
BEGIN
    IF (SELECT count(org_id) FROM command_receipt)<>3 OR (SELECT count(*) FROM audit_event)<>4
       OR (SELECT count(user_id)+count(operator_id) FROM command_receipt)<>2 THEN
        RAISE EXCEPTION 'Attribution lost';
    END IF;
    BEGIN
        DELETE FROM organization WHERE slug='fixture-1';
        RAISE EXCEPTION 'Referenced tenant deleted';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
    BEGIN
        UPDATE audit_event SET org_id=gen_random_uuid();
        RAISE EXCEPTION 'Invalid organization accepted';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
END $$;
ROLLBACK;
