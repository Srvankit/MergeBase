# Environment and operational blueprint

BP37–38. Proposed [topology](../architecture/diagrams/21-deployment.mmd). No deployment provisioned.

|Profile|Runtime, data and credentials|
|---|---|
|local|One Java process, one PostgreSQL instance with disposable data and fake adapters. Run Next only for integration. On 8 GB Windows begin with a 512 MiB JVM heap, small connection pool and sequential suites. Stop idle browsers, avoid concurrent builds. No Redis, broker or object store needed.|
|test|Isolated CI container and ephemeral PostgreSQL per suite group. Deterministic clock, fake external ports and no live secrets.|
|staging|Promote same immutable image with restricted ingress, synthetic accounts, sandbox endpoints and separate keys. Rehearse expand migrations, visibility changes and restore.|
|production|Approved hosting only. TLS ingress, private database network, allowlisted outbound services, isolated staff origin, independent migration credentials and internal health endpoints. Default deny real transactions.|

## Proposed configuration inventory

Each listed key is an independent input. Placeholder values only. Bind typed configuration at boot. Reject missing enabled-adapter secrets, incompatible origins and any mock or debug override in production. Secret references resolve only in the intended workload. Never expose server variables through NEXT_PUBLIC.

|Keys|Placeholder or purpose|
|---|---|
|SPRING_PROFILES_ACTIVE, APP_ENV, BUILD_ID|PROFILE, ENVIRONMENT, IMMUTABLE_REVISION|
|APP_ORIGIN, ADMIN_ORIGIN, ALLOWED_ORIGINS, TRUSTED_PROXIES|HTTPS_ORIGIN, STAFF_ORIGIN, REVIEWED_LIST, INGRESS_NETWORK|
|SERVER_PORT, MANAGEMENT_PORT, DB_URL, DB_USER, DB_PASSWORD_REF, DB_POOL_SIZE|HTTP_PORT, PRIVATE_PORT, TLS_JDBC_URL, SERVICE_ROLE, VAULT_REFERENCE, POOL_BOUND|
|MIGRATION_DB_USER, MIGRATION_PASSWORD_REF, BACKUP_KEY_REF, BACKUP_TARGET|MIGRATION_ROLE, VAULT_REFERENCE, KEY_REFERENCE, PRIVATE_DESTINATION|
|SESSION_IDLE, SESSION_MAX, SESSION_KEY_REF, CSRF_KEY_REF, ADMIN_MFA_MAX_AGE, ADMIN_ISSUER, ADMIN_AUDIENCE|IDLE_DURATION, MAX_DURATION, TWO_SEPARATE_KEY_REFS, FRESHNESS, STAFF_ISSUER, STAFF_AUDIENCE|
|REQUEST_MAX_BYTES, RATE_LIMIT_POLICY, CSP_REPORT_URI|BODY_BOUND, POLICY_ID, INTERNAL_REPORT_ENDPOINT|
|GITHUB_CLIENT_ID, GITHUB_SECRET_REF, GITHUB_CALLBACK, GITHUB_APP_ID, GITHUB_APP_KEY_REF, GITHUB_WEBHOOK_REF|OAUTH_ID, SECRET_REFERENCE, EXACT_CALLBACK, APP_IDENTIFIER, KEY_REFERENCE, SIGNING_REFERENCE|
|PAYMENT_MODE, PAYMENT_PROVIDER, PAYMENT_KEY_REF, PAYMENT_WEBHOOK_REF, PAYOUT_ENABLED|DISABLED_OR_SANDBOX, ADAPTER_NAME, SEPARATE_VAULT_REFS, DISABLED|
|WORKER_ENABLED, JOB_BATCH_SIZE, LEASE_DURATION, MAX_RETRIES, RETENTION_POLICY|ENABLE_FLAG, BATCH_BOUND, TIMEOUT, RETRY_BOUND, APPROVED_POLICY|
|MAIL_MODE, MAIL_SECRET_REF, OBJECT_STORE_REF, REDIS_REF|DISABLED, OPTIONAL_REFERENCES|
|LOG_LEVEL, OTEL_EXPORTER_OTLP_ENDPOINT, TELEMETRY_TOKEN_REF, ALERT_TARGET|REDACTED_LEVEL, PRIVATE_COLLECTOR, TOKEN_REFERENCE, ON_CALL_CHANNEL|
|FRONTEND_PROVIDER_MODE, API_INTERNAL_ORIGIN, FEATURE_SET|ENVIRONMENT_ALLOWLIST, PRIVATE_UPSTREAM, REVIEWED_ADAPTER_SET|

## Delivery and operations

Use Maven Wrapper verify, toolchain pinning, dependency and secret scans, contract checks, Testcontainers and frontend regressions in GitHub Actions. Pin actions and restrict workflow permissions. Build multi-stage non-root image, produce SBOM, scan, sign digest, approve staging migration before rolling deployment. Liveness checks process health only. Readiness checks database connectivity and compatible schema. Degrade external integrations independently, never expose Actuator details publicly. Drain workers before replacing instances. See [database recovery](DATABASE_ARCHITECTURE.md).

Emit structured time, severity, service version, correlation and trace IDs, operation, safe outcome and duration. Avoid request bodies, tokens, identifiers in metric labels, repository content, raw URLs, contact details and financial payloads. Redact errors before export. Restrict trace and audit access separately. Track request latency and errors, connection saturation, deadlocks, query latency, GitHub quota, sync age, webhook failures, delivery age, outbox retries, unknown payment age, reconciliation deltas, stale grants and staff denials.

Initial objectives are balanced postings, zero duplicate execution and visible degraded states. Establish latency, availability, restore targets and backlog thresholds from staging before approval. Alert finance immediately on imbalance or duplicate execution suspicion, security on signature spikes or privileged anomalies, platform on worker stall or unavailable DB. Freeze affected writes, preserve correlation evidence, revoke credentials if needed, reconcile external truth, rehearse restore, require owner sign-off and publish incident review. No uptime guarantee.
