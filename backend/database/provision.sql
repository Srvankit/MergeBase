\set ON_ERROR_STOP on
-- Preflight every name before creating anything. Never reset existing credentials.
DO $preflight$
BEGIN
    IF current_database() <> 'postgres' OR current_setting('server_version_num')::int / 10000 <> 17
       OR EXISTS (SELECT FROM pg_database WHERE datname IN ('mergebase_dev','mergebase_test'))
       OR EXISTS (SELECT FROM pg_roles WHERE rolname IN
          ('mergebase_dev_app','mergebase_dev_owner','mergebase_test_app','mergebase_test_owner')) THEN
        RAISE EXCEPTION 'Require PostgreSQL 17 maintenance connection and six unused MergeBase names';
    END IF;
END $preflight$;
\if :{?automated}
\getenv dev_app MB_DEV_APP
\getenv dev_owner MB_DEV_OWNER
\getenv test_app MB_TEST_APP
\getenv test_owner MB_TEST_OWNER
\endif
SET password_encryption = 'scram-sha-256';
BEGIN;
CREATE ROLE mergebase_dev_owner LOGIN;
CREATE ROLE mergebase_dev_app LOGIN;
CREATE ROLE mergebase_test_owner LOGIN;
CREATE ROLE mergebase_test_app LOGIN;
\if :{?automated}
ALTER ROLE mergebase_dev_owner PASSWORD :'dev_owner';
ALTER ROLE mergebase_dev_app PASSWORD :'dev_app';
ALTER ROLE mergebase_test_owner PASSWORD :'test_owner';
ALTER ROLE mergebase_test_app PASSWORD :'test_app';
\else
\password mergebase_dev_owner
\password mergebase_dev_app
\password mergebase_test_owner
\password mergebase_test_app
\endif
COMMIT;
CREATE DATABASE mergebase_dev OWNER mergebase_dev_owner;
CREATE DATABASE mergebase_test OWNER mergebase_test_owner;
REVOKE ALL ON DATABASE mergebase_dev FROM PUBLIC;
REVOKE ALL ON DATABASE mergebase_test FROM PUBLIC;
GRANT CONNECT ON DATABASE mergebase_dev TO mergebase_dev_app;
GRANT CONNECT ON DATABASE mergebase_test TO mergebase_test_app;
\connect mergebase_dev
REVOKE ALL ON SCHEMA public FROM PUBLIC;
CREATE SCHEMA mergebase AUTHORIZATION mergebase_dev_owner;
GRANT USAGE ON SCHEMA mergebase TO mergebase_dev_app;
ALTER DEFAULT PRIVILEGES FOR ROLE mergebase_dev_owner REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
ALTER ROLE mergebase_dev_app IN DATABASE mergebase_dev SET search_path = mergebase;
ALTER ROLE mergebase_dev_owner IN DATABASE mergebase_dev SET search_path = mergebase;
\connect mergebase_test
REVOKE ALL ON SCHEMA public FROM PUBLIC;
CREATE SCHEMA mergebase AUTHORIZATION mergebase_test_owner;
GRANT USAGE ON SCHEMA mergebase TO mergebase_test_app;
ALTER DEFAULT PRIVILEGES FOR ROLE mergebase_test_owner REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
ALTER ROLE mergebase_test_app IN DATABASE mergebase_test SET search_path = mergebase;
ALTER ROLE mergebase_test_owner IN DATABASE mergebase_test SET search_path = mergebase;
