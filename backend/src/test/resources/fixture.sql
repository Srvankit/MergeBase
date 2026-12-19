\set ON_ERROR_STOP on
BEGIN;
DO $$
BEGIN
    IF current_database() <> 'mergebase_test' OR current_user <> 'mergebase_test_owner' THEN
        RAISE EXCEPTION 'Isolated test owner required';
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
COMMIT;
