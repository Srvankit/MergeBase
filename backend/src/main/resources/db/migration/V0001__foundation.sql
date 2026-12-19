-- Empty platform baseline. Expose only migration status to this database's runtime.
DO $$
BEGIN
    IF current_database() NOT IN ('mergebase_dev', 'mergebase_test')
       OR current_user <> current_database() || '_owner' THEN
        RAISE EXCEPTION 'Unexpected migration identity';
    END IF;
    EXECUTE format('GRANT SELECT (version, success) ON mergebase.flyway_schema_history TO %I',
                   current_database() || '_app');
END $$;
