\set ON_ERROR_STOP on
BEGIN;
DO $$
BEGIN
    IF current_database()<>'mergebase_test' OR current_user<>'mergebase_test_owner'
       OR (SELECT count(*) FROM flyway_schema_history WHERE success)<>5 THEN
        RAISE EXCEPTION 'Isolated B02 required';
    END IF;
END $$;
\ir ../../main/resources/db/migration/V0006__operators.sql
-- Test parents precede their own evidence. Never backfill historical subjects.
INSERT INTO operator(subject,credential_id) VALUES ('migration.fixture',gen_random_uuid());
INSERT INTO account(handle,status) VALUES ('migration-user','active');
INSERT INTO audit_event(id,user_id,operator_id,actor_kind,action,resource_key,correlation,outcome,metadata)
SELECT gen_random_uuid(),CASE WHEN kind='USER' THEN a.id END,CASE WHEN kind='OPERATOR' THEN o.id END,
       kind,'test','operator:'||o.id,gen_random_uuid(),'SUCCESS','{}'
FROM account a CROSS JOIN operator o CROSS JOIN unnest(ARRAY['USER','OPERATOR','SYSTEM','WORKER']) kind;
INSERT INTO command_receipt(id,principal,operation,idem_key,request_digest,result_ref)
SELECT id,actor_kind||':'||coalesce(user_id::text,operator_id::text,'null')||':null','test:'||resource_key,
       gen_random_uuid(),'v1:'||repeat('a',64),id::text FROM audit_event;
SET CONSTRAINTS ALL IMMEDIATE;
DO $$
BEGIN
    BEGIN
        INSERT INTO audit_event(id,operator_id,actor_kind,action,resource_key,correlation,outcome,metadata)
        VALUES(gen_random_uuid(),gen_random_uuid(),'OPERATOR','test','operator:'||gen_random_uuid(),gen_random_uuid(),'SUCCESS','{}');
        ALTER TABLE audit_event ADD CONSTRAINT invalid_actor FOREIGN KEY(operator_id) REFERENCES operator(id) NOT VALID;
        ALTER TABLE audit_event VALIDATE CONSTRAINT invalid_actor;
        RAISE EXCEPTION 'Missing operator accepted';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
    BEGIN
        WITH evidence AS (
            INSERT INTO audit_event(id,actor_kind,action,resource_key,correlation,outcome,metadata)
            VALUES(gen_random_uuid(),'SYSTEM','test','operator:'||gen_random_uuid(),gen_random_uuid(),'SUCCESS','{}')
            RETURNING id,resource_key
        )
        INSERT INTO command_receipt(id,principal,operation,idem_key,request_digest,result_ref)
        SELECT id,'OPERATOR:'||gen_random_uuid()||':null','test:'||resource_key,gen_random_uuid(),'v1:'||repeat('a',64),id::text
        FROM evidence;
        ALTER TABLE command_receipt ADD COLUMN probe uuid GENERATED ALWAYS AS
            (CASE WHEN principal LIKE 'OPERATOR:%' THEN split_part(principal,':',2)::uuid END) STORED;
        ALTER TABLE command_receipt ADD CONSTRAINT invalid_owner FOREIGN KEY(probe) REFERENCES operator(id);
        RAISE EXCEPTION 'Missing operator receipt accepted';
    EXCEPTION WHEN foreign_key_violation THEN NULL; END;
END $$;
\ir ../../main/resources/db/migration/V0007__operator_references.sql
DO $$
BEGIN
    IF (SELECT count(operator_id) FROM command_receipt)<>1 OR (SELECT count(user_id) FROM command_receipt)<>1
       OR (SELECT count(*) FROM audit_event)<>4 THEN RAISE EXCEPTION 'Attribution changed'; END IF;
END $$;
ROLLBACK;
