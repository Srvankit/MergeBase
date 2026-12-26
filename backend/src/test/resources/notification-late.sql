SET search_path=mergebase,pg_catalog;
BEGIN ISOLATION LEVEL READ COMMITTED;
SELECT 'started';
DO $$ DECLARE subject uuid;
BEGIN
    IF current_database()<>'mergebase_test' THEN RAISE EXCEPTION 'Test only'; END IF;
    FOR i IN 1..1500 LOOP
        IF EXISTS(SELECT FROM pg_class WHERE relnamespace='mergebase'::regnamespace AND relname='notification') THEN
            IF EXISTS(SELECT FROM outbox o WHERE NOT EXISTS(SELECT FROM consumer_receipt r
                WHERE r.event_id=o.id AND r.consumer='notifications.projector.v1'))
                OR EXISTS(SELECT FROM notification) THEN RAISE EXCEPTION 'Historical activation mismatch'; END IF;
            INSERT INTO account(handle,status) VALUES('late-b15','active') RETURNING id INTO subject;
            PERFORM identity_event('account.changed.v1',subject,1,gen_random_uuid(),5);
            IF EXISTS(SELECT FROM consumer_receipt r JOIN outbox o ON r.event_id=o.id
                WHERE o.aggregate_key=subject::text AND r.consumer='notifications.projector.v1')
                THEN RAISE EXCEPTION 'Late publication excluded'; END IF;
            RETURN;
        END IF;
        PERFORM pg_sleep(0.02);
    END LOOP;
    RAISE EXCEPTION 'Migration timeout';
END $$;
ROLLBACK;
