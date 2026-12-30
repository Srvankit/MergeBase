\set ON_ERROR_STOP on
-- Read-only assertions for either restricted runtime. No role switching.
SELECT current_database(), current_user, current_schema(), current_setting('server_version');
\if :{?managed_database}
-- Explicit, read-only verification of an isolated bootstrap or renamed database.
SELECT 1 / (current_database() = :'managed_database' AND
            current_database() IN ('mergebase_dev','mergebase_staging'))::int;
DO $managed$
BEGIN
    IF (SELECT count(*) FROM mergebase.flyway_schema_history WHERE success AND version IS NOT NULL) <> 27
       OR (SELECT count(*) FROM pg_tables WHERE schemaname='mergebase') <> 55
       OR to_regclass('mergebase.test_effect') IS NOT NULL
       OR to_regclass('mergebase.test_fault') IS NOT NULL THEN
        RAISE EXCEPTION 'Unexpected managed database inventory';
    END IF;
END $managed$;
\else
DO $local$
BEGIN
    IF current_database() NOT IN ('mergebase_dev','mergebase_test')
       OR has_database_privilege(CASE current_database() WHEN 'mergebase_dev'
              THEN 'mergebase_test' ELSE 'mergebase_dev' END,'CONNECT') THEN
        RAISE EXCEPTION 'Unsafe local database identity';
    END IF;
END $local$;
\endif
DO $$
BEGIN
    IF current_user <> current_database() || '_app'
       OR current_schema() IS DISTINCT FROM 'mergebase'
       OR current_setting('server_version_num')::int / 10000 <> 17
       OR EXISTS (SELECT FROM pg_roles r WHERE rolname=current_user AND
          (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls
           OR EXISTS (SELECT FROM pg_auth_members WHERE member=r.oid)))
       OR has_database_privilege(current_database(),'CREATE,TEMP')
       OR EXISTS (SELECT FROM pg_database WHERE datname <> current_database()
                  AND datname LIKE 'mergebase_%' AND has_database_privilege(oid,'CONNECT'))
       OR has_schema_privilege('mergebase','CREATE')
       OR has_schema_privilege('public','CREATE,USAGE')
       OR has_table_privilege('mergebase.flyway_schema_history','INSERT,UPDATE,DELETE,TRUNCATE')
       OR has_any_column_privilege('mergebase.flyway_schema_history','INSERT,UPDATE')
       OR has_column_privilege('mergebase.flyway_schema_history','checksum','SELECT')
       OR NOT EXISTS (SELECT FROM mergebase.flyway_schema_history WHERE version='0001' AND success)
       OR NOT EXISTS (SELECT FROM mergebase.flyway_schema_history WHERE version='0002' AND success)
       OR NOT EXISTS (SELECT FROM mergebase.flyway_schema_history WHERE version='0003' AND success)
       OR (SELECT count(*) FROM flyway_schema_history WHERE success AND version IN ('0004','0005'))<>2
       OR EXISTS (SELECT FROM pg_class WHERE relnamespace='mergebase'::regnamespace
           AND relname IN ('account','external_identity','user_role','browser_session','oauth_flow','operator','operator_session')
           AND (has_any_column_privilege(oid,'INSERT,SELECT,UPDATE,REFERENCES') OR has_table_privilege(oid,'DELETE,TRUNCATE,TRIGGER')))
       OR (SELECT count(*) FROM pg_proc p WHERE pronamespace='mergebase'::regnamespace
           AND proname IN ('participant','change_identity','start_flow','read_flow','finish_login')
           AND prosecdef AND proowner::regrole::text=current_database()||'_owner'
           AND proconfig @> ARRAY['search_path=pg_catalog, mergebase, pg_temp']
           AND has_function_privilege(oid,'EXECUTE') AND NOT EXISTS
               (SELECT FROM aclexplode(coalesce(proacl,acldefault('f',proowner))) acl WHERE acl.grantee=0))<>5
       OR (SELECT count(*) FROM flyway_schema_history WHERE success AND version IN ('0006','0007','0008'))<>3
       OR has_function_privilege('manage_operator(text,text,uuid,text,bigint,uuid)','EXECUTE')
       OR has_function_privilege('ops_guard(text)','EXECUTE')
       OR (SELECT count(*) FROM flyway_schema_history WHERE success AND version IN ('0009','0010','0011','0012'))<>4
       OR NOT EXISTS (SELECT FROM pg_proc p WHERE pronamespace='mergebase'::regnamespace
           AND proname='required_owner' AND prosecdef AND proowner::regrole::text=current_database()||'_owner'
           AND proconfig @> ARRAY['search_path=pg_catalog, mergebase, pg_temp'])
       OR has_any_column_privilege('organization','SELECT,INSERT,UPDATE,REFERENCES')
       OR has_any_column_privilege('membership','SELECT,INSERT,UPDATE,REFERENCES')
       OR has_table_privilege('organization','DELETE,TRUNCATE,TRIGGER')
       OR has_table_privilege('membership','DELETE,TRUNCATE,TRIGGER')
       OR EXISTS(SELECT FROM pg_proc WHERE pronamespace='mergebase'::regnamespace
           AND proname IN ('manage_company','provision_company','company_evidence','company_subject',
               'company_owner','required_owner','company_boundary','seat_boundary') AND has_function_privilege(oid,'EXECUTE'))
       OR (SELECT count(*) FROM pg_proc p WHERE pronamespace='mergebase'::regnamespace
           AND proname IN ('public_company','company_snapshot','company_page','company_context','company_profile','edit_company')
           AND prosecdef AND proowner::regrole::text=current_database()||'_owner'
           AND proconfig @> ARRAY['search_path=pg_catalog, mergebase, pg_temp']
           AND has_function_privilege(oid,'EXECUTE') AND NOT EXISTS
               (SELECT FROM aclexplode(coalesce(proacl,acldefault('f',proowner))) acl WHERE acl.grantee=0))<>6
       OR (SELECT count(*) FROM pg_proc p WHERE pronamespace='mergebase'::regnamespace
           AND proname IN ('ops_live','ops_staff','ops_challenge','ops_reserve','ops_issue','ops_exit')
           AND prosecdef AND proowner::regrole::text=current_database()||'_owner'
           AND proconfig @> ARRAY['search_path=pg_catalog, mergebase, pg_temp']
           AND has_function_privilege(oid,'EXECUTE') AND NOT EXISTS
               (SELECT FROM aclexplode(coalesce(proacl,acldefault('f',proowner))) acl WHERE acl.grantee=0))<>6
       OR has_column_privilege('outbox','lease_token','SELECT')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0013')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0014')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0015')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0016')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0017')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0021')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0022')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0023')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0024')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0025')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0026')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0027')
       OR has_table_privilege('ingress_nonce','SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
       OR has_any_column_privilege('ingress_nonce','SELECT,INSERT,UPDATE,REFERENCES')
       OR NOT has_function_privilege('reserve_ingress(text,text,text,bytea,bigint)','EXECUTE')
       OR (SELECT tableowner FROM pg_tables WHERE schemaname='mergebase' AND tablename='ingress_nonce') IS DISTINCT FROM current_database()||'_owner'
       OR NOT EXISTS (SELECT FROM pg_proc p WHERE p.oid='reserve_ingress(text,text,text,bytea,bigint)'::regprocedure
            AND p.proowner::regrole::text=current_database()||'_owner' AND p.prosecdef
            AND NOT EXISTS (SELECT FROM aclexplode(p.proacl) WHERE grantee=0))
       OR has_any_column_privilege('notification','SELECT,INSERT,UPDATE')
       OR has_any_column_privilege('notification_preference','SELECT,INSERT,UPDATE')
       OR has_table_privilege('candidate','SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('collection','SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('collection_member','SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('interest','SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('recruitment_consent','SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('evidence','SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('developer_profile','SELECT,INSERT,UPDATE,DELETE')
       OR EXISTS(SELECT FROM unnest(ARRAY['winner_decision','settlement','payout','refund','dispute']) t
           WHERE has_table_privilege(t,'SELECT,INSERT,UPDATE,DELETE'))
       OR has_table_privilege('submission','SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('attempt','SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('technical_review','SELECT,INSERT,UPDATE,DELETE')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0020')
       OR has_table_privilege('claim','SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('queue_entry','SELECT,INSERT,UPDATE,DELETE')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0019')
       OR has_table_privilege('issue_request','SELECT,INSERT,UPDATE,DELETE')
       OR has_table_privilege('library_item','SELECT,INSERT,UPDATE,DELETE')
       OR NOT EXISTS (SELECT FROM flyway_schema_history WHERE success AND version='0018')
       OR has_function_privilege('preserve_discrepancy()','EXECUTE')
       OR EXISTS (SELECT FROM pg_class WHERE relnamespace='mergebase'::regnamespace
           AND relname IN ('funding','bounty','ledger_account','posting','journal')
           AND (has_any_column_privilege(oid,'SELECT,INSERT,UPDATE') OR has_table_privilege(oid,'DELETE,TRUNCATE')))
       OR (SELECT count(*) FROM pg_proc WHERE pronamespace='mergebase'::regnamespace
           AND proname IN ('finance_begin','finance_read','finance_step','finance_delivery') AND prosecdef
           AND has_function_privilege(oid,'EXECUTE') AND NOT EXISTS
             (SELECT FROM aclexplode(coalesce(proacl,acldefault('f',proowner))) acl WHERE acl.grantee=0))<>4
       OR EXISTS (SELECT FROM pg_proc WHERE pronamespace='mergebase'::regnamespace
            AND proname IN ('advance_authority','interrupt_repository','frozen_governance','governance_role','draft_view','proposal_view')
            AND has_function_privilege(oid,'EXECUTE'))
       OR EXISTS (SELECT FROM unnest(ARRAY['draft','proposal','specification','maintainer_consent']) t
            WHERE has_table_privilege(t,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'))
       OR (SELECT count(*) FROM pg_proc p WHERE pronamespace='mergebase'::regnamespace
            AND proname IN ('governance_list','governance') AND prosecdef
            AND proowner::regrole::text=current_database()||'_owner'
            AND proconfig @> ARRAY['search_path=pg_catalog, mergebase, pg_temp']
            AND has_function_privilege(oid,'EXECUTE') AND NOT EXISTS
                (SELECT FROM aclexplode(coalesce(proacl,acldefault('f',proowner))) acl WHERE acl.grantee=0))<>2
       OR EXISTS (SELECT FROM pg_proc WHERE pronamespace='mergebase'::regnamespace
            AND proname IN ('education_catalog_guard','education_tree','education_visible','education_subject',
                'education_badge','education_rollup') AND has_function_privilege(oid,'EXECUTE'))
       OR EXISTS (SELECT FROM unnest(ARRAY['content','progress','assessment_attempt','practice_attempt','achievement']) t
            WHERE has_table_privilege(t,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE'))
       OR (SELECT count(*) FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
           WHERE n.nspname='mergebase' AND p.proname IN ('education_target','education_snapshot','education_page','education_mutate')
             AND p.prosecdef AND p.proowner::regrole::text=current_database()||'_owner'
             AND p.proconfig @> ARRAY['search_path=pg_catalog, mergebase, pg_temp']
             AND has_function_privilege(p.oid,'EXECUTE')
             AND NOT EXISTS (SELECT FROM aclexplode(p.proacl) acl WHERE acl.grantee=0))<>4
       OR (SELECT count(*) FROM pg_proc WHERE pronamespace='mergebase'::regnamespace
           AND proname IN ('github_public','github_plan','github_apply','github_sequence','github_receive',
               'github_claim','github_finish','github_due','github_route','github_uncertain')
           AND prosecdef AND proowner::regrole::text=current_database()||'_owner'
           AND proconfig @> ARRAY['search_path=pg_catalog, mergebase, pg_temp']
           AND has_function_privilege(oid,'EXECUTE') AND NOT EXISTS
               (SELECT FROM aclexplode(coalesce(proacl,acldefault('f',proowner))) acl WHERE acl.grantee=0))<>10
       OR has_sequence_privilege('github_nonce','USAGE,UPDATE')
       OR EXISTS (SELECT FROM pg_class WHERE relnamespace='mergebase'::regnamespace
           AND relname IN ('installation','repository','repository_grant','issue')
           AND (has_any_column_privilege(oid,'INSERT,SELECT,UPDATE,REFERENCES') OR has_table_privilege(oid,'DELETE,TRUNCATE,TRIGGER')))
       OR has_function_privilege('issue_installation(uuid,uuid,bigint,bigint)','EXECUTE')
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
