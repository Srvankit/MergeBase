SET search_path=mergebase,pg_catalog;
DO $$ BEGIN
    IF current_database()<>'mergebase_test' THEN RAISE EXCEPTION 'Test only'; END IF;
END $$;
-- Rehearse transactional DDL failure before the real Flyway upgrade.
BEGIN;
\i src/main/resources/db/migration/V0025__notifications.sql
ROLLBACK;
DO $$ BEGIN
    IF to_regclass('mergebase.notification') IS NOT NULL OR
        EXISTS(SELECT FROM consumer_receipt WHERE consumer='notifications.projector.v1')
        THEN RAISE EXCEPTION 'Activation survived rollback'; END IF;
END $$;
-- Commit account creation separately so FK installation never waits on account DML.
INSERT INTO account(handle,status) VALUES('activation-b15','active');
BEGIN;
DO $$ DECLARE subject uuid; job outbox; BEGIN
    IF current_database()<>'mergebase_test' THEN RAISE EXCEPTION 'Test only'; END IF;
    SELECT id INTO STRICT subject FROM account WHERE handle='activation-b15';
    PERFORM identity_event('account.changed.v1',subject,1,gen_random_uuid(),5);
    -- Preserve the B01 empty dispatch backlog while testing independent historical receipts.
    SELECT * INTO STRICT job FROM claim_event((SELECT id FROM outbox WHERE aggregate_key=subject::text),30000);
    IF NOT finish_event(job.id,job.lease_token,'ACK',1) THEN RAISE EXCEPTION 'Fixture acknowledgement'; END IF;
END $$;
-- Hold the actual INSERT transaction open, including its synthetic ACK.
\i :digest
SELECT 'locked';
DO $$
BEGIN
  FOR i IN 1..1000 LOOP
    IF EXISTS(SELECT FROM pg_locks WHERE relation='outbox'::regclass AND NOT granted
      AND mode='AccessExclusiveLock' AND database=(SELECT oid FROM pg_database WHERE datname=current_database()))
      THEN RETURN; END IF;
    PERFORM pg_sleep(0.02);
  END LOOP;
  RAISE EXCEPTION 'Missing activation contention';
END $$;
COMMIT;
