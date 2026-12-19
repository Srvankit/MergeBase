\set ON_ERROR_STOP on
-- Read-only assertions for either restricted runtime. No role switching.
SELECT current_database(), current_user, current_schema(), current_setting('server_version');
DO $$
BEGIN
    IF current_database() NOT IN ('mergebase_dev','mergebase_test')
       OR current_user <> current_database() || '_app'
       OR current_schema() IS DISTINCT FROM 'mergebase'
       OR current_setting('server_version_num')::int / 10000 <> 17
       OR EXISTS (SELECT FROM pg_roles r WHERE rolname=current_user AND
          (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls
           OR EXISTS (SELECT FROM pg_auth_members WHERE member=r.oid)))
       OR has_database_privilege(current_database(),'CREATE,TEMP')
       OR has_database_privilege(CASE current_database() WHEN 'mergebase_dev'
              THEN 'mergebase_test' ELSE 'mergebase_dev' END,'CONNECT')
       OR has_schema_privilege('mergebase','CREATE')
       OR has_schema_privilege('public','CREATE,USAGE')
       OR has_table_privilege('mergebase.flyway_schema_history','INSERT,UPDATE,DELETE,TRUNCATE')
       OR has_any_column_privilege('mergebase.flyway_schema_history','INSERT,UPDATE')
       OR has_column_privilege('mergebase.flyway_schema_history','checksum','SELECT')
       OR NOT EXISTS (SELECT FROM mergebase.flyway_schema_history WHERE version='0001' AND success)
    THEN
        RAISE EXCEPTION 'Unsafe database identity, grants or baseline';
    END IF;
END $$;
