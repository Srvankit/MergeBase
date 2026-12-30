# D02 database rehearsal and recovery

Historical qualification notes. The [manual deployment master guide](MANUAL_DEPLOYMENT_MASTER_GUIDE.md) governs all future operations.

Run only on an independently approved empty environment. No cloud project has been tested. Use PostgreSQL 17 and a direct endpoint with no pooler. Keep the deployment stopped and inaccessible throughout bootstrap. Stop on any unexpected membership, grant, ownership mismatch, residual connection or SQL failure.

## Native rehearsal

From repository root in a clean PowerShell session with Java 21, the Maven wrapper cache and PostgreSQL 17 installed, package the backend then run `powershell -NoProfile -File scripts/verify-native.ps1 -Ingress`. Use a separate run with `-Recovery` for the complete historical upgrade, native regression, snapshot restoration and disposable database rename checks. Each run uses its own loopback cluster and retains its files. Never point these scripts at Neon.

## Managed bootstrap design

Use a dedicated fresh project, no application access and an administrator connected to a separate maintenance database. Explicitly set PGHOST to the direct endpoint, PGPORT to 5432, PGSSLMODE to verify-full and PGSSLROOTCERT to the trusted absolute CA file. Use interactive prompts for administrator and role passwords, never inline credentials. Run psql -X -v ON_ERROR_STOP=1 with the maintenance database and admin user. Confirm PostgreSQL 17, empty project, unused database and role names including final staging names, and no public or inherited privileges on other MergeBase databases.

```sql
SET password_encryption = 'scram-sha-256';
CREATE ROLE mergebase_dev_owner LOGIN;
CREATE ROLE mergebase_dev_app LOGIN;
\password mergebase_dev_owner
\password mergebase_dev_app
CREATE DATABASE mergebase_dev OWNER mergebase_dev_owner;
REVOKE ALL ON DATABASE mergebase_dev FROM PUBLIC;
GRANT CONNECT ON DATABASE mergebase_dev TO mergebase_dev_app;
\connect mergebase_dev
REVOKE ALL ON SCHEMA public FROM PUBLIC;
CREATE SCHEMA mergebase AUTHORIZATION mergebase_dev_owner;
GRANT USAGE ON SCHEMA mergebase TO mergebase_dev_app;
ALTER DEFAULT PRIVILEGES FOR ROLE mergebase_dev_owner REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;
ALTER ROLE mergebase_dev_app IN DATABASE mergebase_dev SET search_path = mergebase;
```

Use independent random 32-byte standard Base64 values for owner password, runtime password, identity and operator proofs. Keep the last two stable through rename. If the provider requires temporary role membership for ownership operations, stop for privilege review. Never use a provider-created elevated login as runtime.

In a separate migration-only environment set SPRING_PROFILES_ACTIVE and MB_STAGE to staging, MB_DEPLOYMENT_MODE to managed-staging, MB_FINANCE_MODE to simulation, MB_DATABASE to mergebase_dev, MB_DB_HOST to the approved direct host, MB_DB_PORT to 5432, MB_DB_SSLMODE to verify-full, MB_DB_CA to the absolute CA certificate path, MB_RELEASE_AUTHORIZATION to managed-staging followed by a colon and the direct host, and MB_MIGRATION_APPROVAL to bootstrap:mergebase_dev. Supply MB_MIGRATION_PASSWORD, MB_IDENTITY_PROOF and MB_OPERATOR_PROOF through a protected process environment. Exclude MB_DB_PASSWORD.

Run `java -Xmx224m -jar backend/target/mergebase.jar migrate` once. Require 27 applied and validated. Connect as runtime and run `psql -X -v ON_ERROR_STOP=1 -v managed_database=mergebase_dev -d mergebase_dev -U mergebase_dev_app -f backend/database/verify.sql`. As owner check 55 tables including ingress_nonce and Flyway history, 27 distinct successful versioned migrations, no fixtures and no populated domain tables. Close all sessions on mergebase_dev. From maintenance, confirm no pg_stat_activity entries for the source, then run individually outside transactions.

```sql
ALTER DATABASE mergebase_dev RENAME TO mergebase_staging;
ALTER ROLE mergebase_dev_owner RENAME TO mergebase_staging_owner;
ALTER ROLE mergebase_dev_app RENAME TO mergebase_staging_app;
```

Change MB_DATABASE to mergebase_staging and MB_MIGRATION_APPROVAL to migrate:staging. Repeat migration and require zero applied with successful validation. Repeat verify.sql with -v managed_database=mergebase_staging as mergebase_staging_app on mergebase_staging. Confirm schema and objects still belong to mergebase_staging_owner. Verify runtime has no memberships, public schema access, database CREATE/TEMP, elevated role flags, direct nonce access, direct financial writes or Flyway writes. Require only scoped function grants. Remove owner credentials from runtime. Any failure blocks service startup and handover.

## D13 retention and restoration

Node generates 256 random bits per envelope. SHA-256 retains fixed-size uniqueness evidence without storing raw nonces. Both JVM and database allow 30 seconds of skew in either direction. The maximum remaining validity from earliest possible admission is 60 seconds. Database observation fixes expiry 120 seconds later independent of caller time. Each reservation deletes up to 500 expired rows using an indexed skip-locked scan. Suspension can delay physical removal. No cleanup polling. Monitor growth and clock errors. Fence ingress on clock regression or storage uncertainty.

Before any restore stop all ingress and signers. Restore offline to an isolated target. Validate the full schema, permissions, integrity and durable domain state. Revoke all pre-restore public keys, issue unique new version IDs and independent keys for both sites, invalidate stale deployments and verify a captured pre-restore envelope fails even if its nonce row is absent. Only then reopen after authorization. Do not automatically retry ambiguous financial commands.
