\set ON_ERROR_STOP on
-- Rehearsal only on the disposable V3 instance. Never persist fixture principals.
BEGIN;
DO $$
BEGIN
    IF current_database()<>'mergebase_test' OR current_user<>'mergebase_test_owner'
       OR (SELECT count(*) FROM flyway_schema_history WHERE success)<>3 THEN
        RAISE EXCEPTION 'Expected isolated B01';
    END IF;
END $$;
-- V4 capability placeholder is inert during this rolled-back DDL test. No identity function runs here.
\ir ../../main/resources/db/migration/V0004__identity.sql
INSERT INTO account(handle,status) VALUES ('existing','active');
INSERT INTO audit_event(id,user_id,operator_id,actor_kind,action,resource_key,correlation,outcome,metadata)
SELECT gen_random_uuid(),CASE WHEN kind='USER' THEN id END,CASE WHEN kind='OPERATOR' THEN gen_random_uuid() END,
       kind,'test','account:'||id,gen_random_uuid(),'SUCCESS','{}'
FROM account CROSS JOIN unnest(ARRAY['USER','OPERATOR','SYSTEM','WORKER']) kind;
INSERT INTO command_receipt(id,principal,operation,idem_key,request_digest,result_ref)
SELECT id,actor_kind||':'||coalesce(user_id::text,operator_id::text,'null')||':null','test:'||resource_key,
       gen_random_uuid(),'v1:'||repeat('a',64),id::text FROM audit_event;
SET CONSTRAINTS ALL IMMEDIATE;
-- Exercise validation with a preexisting orphan without persisting or rewriting history.
DO $$
BEGIN
    BEGIN
        INSERT INTO audit_event(id,user_id,actor_kind,action,resource_key,correlation,outcome,metadata)
        VALUES(gen_random_uuid(),gen_random_uuid(),'USER','test','account:'||gen_random_uuid(),gen_random_uuid(),'SUCCESS','{}');
        ALTER TABLE audit_event ADD CONSTRAINT orphan_probe FOREIGN KEY(user_id) REFERENCES account(id) NOT VALID;
        ALTER TABLE audit_event VALIDATE CONSTRAINT orphan_probe;
        RAISE EXCEPTION 'Unresolved attribution accepted';
    EXCEPTION WHEN foreign_key_violation THEN NULL;
    END;
    BEGIN
        WITH orphan AS (
            INSERT INTO audit_event(id,actor_kind,action,resource_key,correlation,outcome,metadata)
            VALUES(gen_random_uuid(),'SYSTEM','test','account:'||gen_random_uuid(),gen_random_uuid(),'SUCCESS','{}')
            RETURNING id,resource_key
        )
        INSERT INTO command_receipt(id,principal,operation,idem_key,request_digest,result_ref)
        SELECT id,'USER:'||gen_random_uuid()||':null','test:'||resource_key,gen_random_uuid(),'v1:'||repeat('a',64),id::text
        FROM orphan;
        ALTER TABLE command_receipt ADD COLUMN probe uuid GENERATED ALWAYS AS
            (CASE WHEN principal LIKE 'USER:%' THEN split_part(principal,':',2)::uuid END) STORED;
        ALTER TABLE command_receipt ADD CONSTRAINT orphan_receipt FOREIGN KEY(probe) REFERENCES account(id);
        RAISE EXCEPTION 'Unresolved receipt accepted';
    EXCEPTION WHEN foreign_key_violation THEN NULL;
    END;
END $$;
\ir ../../main/resources/db/migration/V0005__participant_references.sql
DO $$
BEGIN
    IF (SELECT count(user_id) FROM command_receipt)<>1 OR (SELECT count(*) FROM audit_event)<>4 THEN
        RAISE EXCEPTION 'Attribution changed';
    END IF;
    BEGIN
        INSERT INTO external_identity(user_id,provider,subject) SELECT id,'github','42' FROM account;
        INSERT INTO external_identity(user_id,provider,subject) SELECT id,'github','43' FROM account;
        RAISE EXCEPTION 'Multiple links accepted';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;
    BEGIN
        INSERT INTO account(handle,status) VALUES ('other','pending');
        INSERT INTO external_identity(user_id,provider,subject) SELECT id,'github','42' FROM account;
        RAISE EXCEPTION 'Duplicate subject accepted';
    EXCEPTION WHEN unique_violation THEN NULL;
    END;
END $$;
ROLLBACK;
