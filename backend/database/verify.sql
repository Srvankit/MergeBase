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
       OR NOT EXISTS (SELECT FROM mergebase.flyway_schema_history WHERE version='0002' AND success)
       OR NOT EXISTS (SELECT FROM mergebase.flyway_schema_history WHERE version='0003' AND success)
       OR has_column_privilege('outbox','lease_token','SELECT')
       OR has_any_column_privilege('webhook_receipt','SELECT,INSERT,UPDATE')
       OR has_any_column_privilege('consumer_receipt','INSERT,UPDATE')
       OR EXISTS (SELECT FROM pg_class c JOIN pg_namespace n ON c.relnamespace=n.oid
                   WHERE n.nspname='mergebase' AND c.relkind IN ('r','S')
                     AND (c.relowner::regrole::text<>current_database()||'_owner' OR
                          EXISTS (SELECT FROM aclexplode(c.relacl) acl WHERE acl.grantee=0)))
       OR (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
              WHERE n.nspname='mergebase' AND p.proname IN ('claim_event','finish_event')
                AND p.prosecdef AND p.proowner::regrole::text=current_database()||'_owner'
                AND p.proconfig @> ARRAY['search_path=pg_catalog, mergebase, pg_temp']
                AND has_function_privilege(p.oid,'EXECUTE')
                AND NOT EXISTS (SELECT FROM aclexplode(coalesce(p.proacl,acldefault('f',p.proowner))) acl
                                WHERE acl.grantee=0))<>2
       OR has_table_privilege('audit_event','UPDATE,DELETE,TRUNCATE')
       OR has_table_privilege('command_receipt','UPDATE,DELETE,TRUNCATE')
       OR has_table_privilege('outbox','UPDATE,DELETE,TRUNCATE')
       OR has_table_privilege('consumer_receipt','INSERT,UPDATE,DELETE,TRUNCATE')
       OR has_table_privilege('webhook_receipt','SELECT,INSERT,UPDATE,DELETE')
    THEN
        RAISE EXCEPTION 'Unsafe database identity, grants or baseline';
    END IF;
END $$;
