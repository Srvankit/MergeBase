package com.mergebase.foundation;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import java.sql.SQLException;
import java.util.Arrays;
import java.util.Map;
import org.flywaydb.core.Flyway;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;

@Configuration(proxyBeanMethods = false)
public class Database {
    static String name(String profile) {
        return switch (profile) {
            case "local" -> "mergebase_dev";
            case "test" -> "mergebase_test";
            default -> throw new IllegalStateException("Select local or test. Production access is not enabled.");
        };
    }

    static HikariDataSource open(String profile, Map<String,String> env, boolean migration, int size, int timeout) {
        boolean deployed=com.mergebase.foundation.api.Release.deployed(profile);
        if(deployed) {
            if(!profile.equals(env.get("SPRING_PROFILES_ACTIVE"))) throw new IllegalStateException("Profile mismatch");
            com.mergebase.foundation.api.Release.validate(env,migration);
        }
        String db = deployed ? env.get("MB_DATABASE") : name(profile);
        String rawPort = env.getOrDefault("MB_DB_PORT", "5432");
        if (!rawPort.matches("[0-9]{1,5}")) throw new IllegalStateException("Invalid database port");
        int port = Integer.parseInt(rawPort);
        String user = db + (migration ? "_owner" : "_app");
        String secret = env.get(migration ? "MB_MIGRATION_PASSWORD" : "MB_DB_PASSWORD");
        if (env.containsKey(migration ? "MB_DB_PASSWORD" : "MB_MIGRATION_PASSWORD")
                || port < 1 || port > 65535 || size < 1 || size > 8 || timeout < 1000 || timeout > 15000
                || secret == null || secret.isBlank()) {
            throw new IllegalStateException("Invalid database configuration or missing credential");
        }
        HikariConfig config = new HikariConfig();
        if(deployed) {
            config.addDataSourceProperty("sslmode","verify-full");
            config.addDataSourceProperty("sslrootcert", env.get("MB_DB_CA"));
            if (migration && retainedValidation(env)) {
                config.setConnectionInitSql("SET default_transaction_read_only = on");
            }
        }
        config.setJdbcUrl("jdbc:postgresql://" + (deployed ? env.get("MB_DB_HOST") : "127.0.0.1") + ":" + port + "/" + db
                + "?connectTimeout=3&socketTimeout=10&currentSchema=mergebase");
        config.setUsername(user);
        config.setPassword(secret);
        config.setMaximumPoolSize(size);
        config.setMinimumIdle(0);
        config.setConnectionTimeout(timeout);
        config.setValidationTimeout(Math.min(1000, timeout / 2));
        config.setInitializationFailTimeout(-1);
        var pool = new HikariDataSource(config);
        try (var c = pool.getConnection(); var stmt = c.createStatement()) {
            try (var rows = stmt.executeQuery("""
                    SELECT current_database(), current_user, current_schema(), rolsuper, rolcreatedb,
                           rolcreaterole, has_schema_privilege('mergebase','CREATE'),
                           rolreplication OR rolbypassrls OR EXISTS
                              (SELECT FROM pg_auth_members WHERE member=pg_roles.oid),
                           EXISTS (SELECT FROM pg_database WHERE datname <> current_database()
                               AND datname LIKE 'mergebase_%' AND has_database_privilege(oid,'CONNECT')),
                           has_database_privilege(current_database(),'CREATE,TEMP'),
                           has_schema_privilege('public','USAGE,CREATE'),
                           (SELECT nspowner::regrole::text FROM pg_namespace WHERE nspname='mergebase')
                    FROM pg_roles WHERE rolname=current_user
                    """)) {
                if (!rows.next() || !db.equals(rows.getString(1)) || !user.equals(rows.getString(2))
                        || !"mergebase".equals(rows.getString(3)) || rows.getBoolean(4)
                        || rows.getBoolean(5) || rows.getBoolean(6) || rows.getBoolean(7) != migration
                        || rows.getBoolean(8) || rows.getBoolean(9)
                        || (!migration && (rows.getBoolean(10) || rows.getBoolean(11)))
                        || !(db + "_owner").equals(rows.getString(12))
                        || c.getMetaData().getDatabaseMajorVersion() != 17) {
                    throw new SQLException();
                }
            }
            if (!migration && !"mergebase_test".equals(db)) {
                try (var guard = stmt.executeQuery("SELECT to_regclass('mergebase.test_effect') IS NULL"
                        + " AND to_regclass('mergebase.test_fault') IS NULL")) {
                    if (!guard.next() || !guard.getBoolean(1)) throw new SQLException();
                }
            }
            if (!migration) {
                try (var rows = stmt.executeQuery(
                        "SELECT count(*) FROM mergebase.flyway_schema_history WHERE success AND version IN ('0001','0002','0003','0004','0005','0006','0007','0008','0009','0010','0011','0012','0013','0014','0015','0016','0017','0018','0019','0020','0021','0022','0023','0024','0025','0026','0027') AND has_function_privilege('mergebase.reserve_ingress(text,text,text,bytea,bigint)','EXECUTE') AND NOT has_table_privilege('mergebase.ingress_nonce','SELECT,INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER') AND NOT has_any_column_privilege('mergebase.ingress_nonce','SELECT,INSERT,UPDATE,REFERENCES') AND NOT has_any_column_privilege('mergebase.notification','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.notification_preference','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.candidate','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.collection','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.collection_member','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.interest','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.recruitment_consent','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.evidence','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.developer_profile','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.refund','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.dispute','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.winner_decision','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.settlement','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.payout','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.submission','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.attempt','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.technical_review','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.claim','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.queue_entry','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.issue_request','SELECT,INSERT,UPDATE') AND NOT has_any_column_privilege('mergebase.library_item','SELECT,INSERT,UPDATE')"
                        + " AND NOT has_any_column_privilege('mergebase.funding','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.bounty','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.posting','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.journal','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.ledger_account','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.draft','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.proposal','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.specification','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.maintainer_consent','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.content','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.progress','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.assessment_attempt','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.practice_attempt','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.achievement','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.organization','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.membership','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.operator','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.operator_session','INSERT,UPDATE,SELECT')"
                        + " AND to_regclass('mergebase.account') IS NOT NULL"
                        + " AND to_regclass('mergebase.browser_session') IS NOT NULL"
                        + " AND NOT has_any_column_privilege('mergebase.browser_session','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.oauth_flow','INSERT,UPDATE,SELECT')"
                        + " AND to_regclass('mergebase.audit_event') IS NOT NULL"
                        + " AND to_regclass('mergebase.command_receipt') IS NOT NULL"
                        + " AND to_regclass('mergebase.consumer_receipt') IS NOT NULL"
                        + " AND to_regclass('mergebase.webhook_receipt') IS NOT NULL"
                        + " AND NOT has_any_column_privilege('mergebase.repository','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.installation','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.repository_grant','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.issue','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_any_column_privilege('mergebase.webhook_receipt','INSERT,UPDATE,SELECT')"
                        + " AND NOT has_column_privilege('mergebase.outbox','lease_token','SELECT')"
                        + " AND has_function_privilege('mergebase.claim_event(uuid,integer)','EXECUTE')"
                        + " AND has_function_privilege('mergebase.finish_event(uuid,uuid,text,integer)','EXECUTE')"
                        + " AND NOT has_table_privilege('mergebase.flyway_schema_history','INSERT,UPDATE,DELETE,TRUNCATE')"
                        + " AND NOT has_any_column_privilege('mergebase.flyway_schema_history','INSERT,UPDATE')")) {
                    if (!rows.next() || rows.getInt(1)!=27) throw new SQLException();
                }
            }
            return pool;
        } catch (SQLException | RuntimeException failure) {
            pool.close();
            throw new IllegalStateException("Database unavailable, uninitialized or unsafe identity");
        }
    }

    // Release.validate has already bound this selector to ordinary managed staging.
    private static boolean retainedValidation(Map<String,String> env) {
        return "retained-bootstrap".equals(env.get("MB_MANAGED_DB_IDENTITY"));
    }

    private static void validateRetained(HikariDataSource pool, Flyway flyway) {
        // This release authorizes the exact installed V0001–V0027 sequence only.
        try (var connection = pool.getConnection(); var statement = connection.createStatement();
             var rows = statement.executeQuery("""
                 SELECT h.installed_rank, h.version, h.script, h.success, h.type, h.checksum,
                        c.relkind = 'r' AND c.relowner = current_user::regrole
                        AND c.oid = 'mergebase.flyway_schema_history'::regclass
                        AND EXISTS (SELECT FROM pg_catalog.pg_database
                                    WHERE datname = current_database() AND datdba = current_user::regrole)
                 FROM mergebase.flyway_schema_history h
                 JOIN pg_catalog.pg_class c ON c.oid = h.tableoid
                 ORDER BY h.installed_rank
                 """)) {
            for (int rank = 1; rank <= 27; rank++) {
                String version = String.format(java.util.Locale.ROOT, "%04d", rank);
                if (!rows.next() || rows.getInt(1) != rank || !version.equals(rows.getString(2))
                        || rows.getString(3) == null || !rows.getString(3).matches("V" + version + "__[a-z0-9_]+[.]sql")
                        || Database.class.getResource("/db/migration/" + rows.getString(3)) == null || !rows.getBoolean(7)
                        || !rows.getBoolean(4) || !"SQL".equals(rows.getString(5)) || rows.getObject(6) == null)
                    throw new IllegalStateException("Invalid retained migration history");
            }
            if (rows.next()) throw new IllegalStateException("Unexpected retained migration history");
        } catch (SQLException ex) {
            throw new IllegalStateException("Cannot verify retained migration history");
        }
        flyway.validate();
        var info = flyway.info();
        if (info.pending().length != 0 || info.all().length != 27)
            throw new IllegalStateException("Unapproved retained migration resources");
    }

    public static void migrate(Map<String,String> env) {
        try (var pool = open(env.getOrDefault("SPRING_PROFILES_ACTIVE", ""), env, true, 2, 3000)) {
            var config = Flyway.configure().dataSource(pool).defaultSchema("mergebase")
                    .createSchemas(false).cleanDisabled(true).validateOnMigrate(true);
            if ("true".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("3");
            if ("b02".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("5");
            if ("b03".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("8");
            if ("b04".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("12");
            if ("b05".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("13");
            if ("b06".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("14");
            if ("b07".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("15");
            if ("b08".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("16");
            if ("b08audit".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("17");
            if ("b09".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("18");
            if ("b10".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("19");
            if ("b11".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("20");
            if ("b12".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("21");
            if ("b13".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("22");
            if ("b14".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("23");
            if ("b15".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("24");
            if ("b17".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE")))
                config.target("25");
            if ("d02".equals(env.get("MB_VERIFY_BASELINE")) && "test".equals(env.get("SPRING_PROFILES_ACTIVE"))) config.target("26");
            String staff=env.getOrDefault("MB_OPERATOR_PROOF","");
            if (!staff.matches("[A-Za-z0-9+/=_-]{43,128}") || staff.equals(env.get("MB_IDENTITY_PROOF")))
                throw new IllegalStateException("Independent operator capability required");
            String proof = env.getOrDefault("MB_IDENTITY_PROOF","");
            if (!proof.matches("[A-Za-z0-9+/=_-]{43,128}")) throw new IllegalStateException("Missing identity capability");
            try {
                byte[] hash = java.security.MessageDigest.getInstance("SHA-256")
                        .digest(proof.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                byte[] operator=java.security.MessageDigest.getInstance("SHA-256")
                        .digest(staff.getBytes(java.nio.charset.StandardCharsets.UTF_8));
                config.placeholders(Map.of("identityDigest",java.util.HexFormat.of().formatHex(hash),
                        "operatorDigest",java.util.HexFormat.of().formatHex(operator)));
            } catch (java.security.NoSuchAlgorithmException impossible) { throw new IllegalStateException(impossible); }
            var flyway = config.load();
            if (retainedValidation(env)) {
                validateRetained(pool, flyway);
                System.out.println("Migration validated. Applied 0");
                return;
            }
            if("bootstrap:mergebase_dev".equals(env.get("MB_MIGRATION_APPROVAL")) && com.mergebase.foundation.api.Managed.enabled()) {
                try(var c=pool.getConnection();var stmt=c.createStatement();
                    var r=stmt.executeQuery("select count(*) from pg_catalog.pg_class where relnamespace='mergebase'::regnamespace")) {
                    if(!r.next() || r.getInt(1)!=0) throw new IllegalStateException("Empty bootstrap schema required");
                } catch(SQLException ex){throw new IllegalStateException("Unable to verify empty schema");}
            }
            var result = flyway.migrate();
            flyway.validate();
            System.out.println("Migration validated. Applied " + result.migrationsExecuted);
        }
    }

    @Bean
    @org.springframework.boot.autoconfigure.condition.ConditionalOnProperty(name="MB_PRIVATE_METRICS",havingValue="true")
    PoolMonitor poolMonitor(HikariDataSource pool) { return new PoolMonitor(pool); }

    record PoolMonitor(HikariDataSource pool) {
        @org.springframework.scheduling.annotation.Scheduled(fixedDelay=1000)
        public void sample() {
            var mx=pool.getHikariPoolMXBean();
            if(mx!=null) org.slf4j.LoggerFactory.getLogger(Database.class).info(
                    "event=pool active={} limit={} waiting={} heap_used={}", mx.getActiveConnections(),
                    pool.getMaximumPoolSize(),mx.getThreadsAwaitingConnection(),
                    Runtime.getRuntime().totalMemory()-Runtime.getRuntime().freeMemory());
        }
    }

    @Bean(destroyMethod = "close")
    HikariDataSource dataSource(Environment environment, @Value("${mergebase.pool-size}") int size,
                                @Value("${mergebase.timeout-ms}") int timeout) {
        var profiles = Arrays.asList(environment.getActiveProfiles());
        if (profiles.size() != 1) throw new IllegalStateException("Exactly one database profile required");
        return open(profiles.getFirst(), System.getenv(), false, size, timeout);
    }
}
