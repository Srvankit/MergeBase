# MergeBase backend runbook

B02 adds the [audited participant API and verification matrix](../docs/B02_FINAL_AUDIT.md) to the three B00 loopback probes. The frontend still uses simulated providers. See the [final audit and retained cluster inventory](../docs/B00_FINAL_AUDIT.md) and [evidence and version inventory](../docs/B00_IMPLEMENTATION_REPORT.md) and [F17 decisions](../architecture/decisions/F17.md).

## B01 command and delivery infrastructure

Read the [B01 transaction and recovery report](../docs/B01_IMPLEMENTATION_REPORT.md) before integrating a caller. No worker is scheduled and no audit, receipt or dispatch HTTP route exists. Only trusted server code can supply the authorization callback. Never accept an actor, operation label or digest from the browser.

The integration launcher upgrades a separate V0003 test database via the test-only MB_VERIFY_BASELINE selector, checks a fresh development schema and verifies zero pending changes on repeat. Leave that selector unset outside verification. The launcher rehearses src/test/resources/upgrade.sql in a rolled-back transaction and installs src/test/resources/fixture.sql as the test owner on a new disposable database only. Its test-effect table and rollback triggers must never be installed in a persistent environment. They are excluded from the executable JAR. Always use a fresh disposable cluster for the native profile.

The native launcher also checks B01-only startup rejection and compares durable state across an orderly restart of its isolated server. No persistent service is restarted. Use poll with a handler for dispatch, consume for atomic local writes and finish only for RETRY or PARK. Do not log or transfer claims. The runtime is trusted to perform the declared processing. An ACK is a local declaration and cannot prove any remote outcome. See the [B01 audit](../docs/B01_FINAL_AUDIT.md).

Delivery settings use Spring properties mergebase.delivery.attempts (5, range 1–20), lease-ms (30000, range 100–300000), base-ms (1000, minimum 10) and cap-ms (300000, at least base and at most 3600000). The attempts limit is stored on enqueue. Poll one event at a time. Monitor internal Dispatch.backlog() and mergebase.command and mergebase.delivery counters. Investigate parked rows under controlled access. Do not clear state, issue new command keys or replay uncertain external actions automatically.

## Windows quick check

Run from the repository root with JDK 21 on PATH and JAVA_HOME set to that JDK. PostgreSQL 17 tools default to C:\Program Files\PostgreSQL\17\bin. Pass -Bin to override. The first wrapper invocation needs Maven Central and a writable user Maven cache. Neither global Maven nor Docker is required.

```powershell
.\scripts\backend.ps1 check
.\scripts\backend.ps1 ready
.\scripts\backend.ps1 test
.\scripts\backend.ps1 package
.\scripts\backend.ps1 integration
```

Ready checks socket availability only. Package again after source edits. Integration launches verify-native.ps1 in a child shell. Use a fresh terminal without existing PG or MB variables. It runs initdb with SCRAM and a temporary bootstrap password file removed immediately after initialization. A fresh loopback port, private random credentials and the new cluster isolate both databases. Only the new server is stopped. Its printed TEMP directory and data remain for owner review. Each run consumes additional disk. No automatic database cleanup or reuse. On interruption check pg_ctl status with the printed data path before stopping that instance. Never point pg_ctl at the installed service.

On Unix use sh ./mvnw from backend with test, clean package or -Pnative-it verify. Surefire runs *Test including ArchUnit. Failsafe requires the disposable migrated test database and owner-installed test fixture, SPRING_PROFILES_ACTIVE=test, MB_DB_PASSWORD for mergebase_test_app, the matching MB_IDENTITY_PROOF, and the default test origin and timeout. It checks a real random-port server twice. No container fallback or silent skip. A future PostgreSQL 17 Testcontainers fixture can pass its mapped loopback port and provisioning environment into the same test process after migration. Keep credentials in separate processes.

## Persistent local database, optional manual checkpoint

Persistent setup requires the owner's local administrator prompt. The installed Windows service postgresql-x64-17 listens on port 5432. No persistent provisioning was performed. Before use review [PostgreSQL 17 advisories](https://www.postgresql.org/support/security/17/) and arrange patching with the administrator. Use a fresh PowerShell without PG variables. Require SCRAM, loopback-only access and no sensitive statement logging.

**Shared service gate.** Existing projects on 5432 are out of scope. New login roles could inherit PUBLIC connectivity to other databases. Only proceed on that service if the administrator has independently confirmed that access rules isolate all four new logins to their matching databases. Otherwise stop and use a dedicated, approved PostgreSQL 17 instance with its own port. Never change another project's grants or service configuration. Review [provision.sql](database/provision.sql) first. Its preflight rejects existing names before changes. Run once from the repository root after the gate passes.

```powershell
$env:MB_DB_PORT = '5432' # substitute the approved port for a separate instance
& 'C:\Program Files\PostgreSQL\17\bin\psql.exe' -X -W -h 127.0.0.1 -p $env:MB_DB_PORT -U postgres -d postgres -f backend/database/provision.sql
```

Enter the administrator credential privately in the local prompt. The maintenance connection issues cluster-level creation commands only. Follow the four password prompts in order for mergebase_dev_owner, mergebase_dev_app, mergebase_test_owner and mergebase_test_app. Use independent random credentials stored in a password manager. Never set automated for manual use. Creation stops on error and is not atomic. Inspect partial creation with the administrator before continuing. Never drop or silently reuse existing objects.

## B02 GitHub OAuth setup and release gate

The ordinary local and test profiles default to MB_GITHUB_ENABLED=false. Production remains blocked. Native verification generates isolated credentials automatically and runs a test-only HTTP transport. Do not provide GitHub credentials to the suite.

1. For a separately authorized live rehearsal, register a **dedicated OAuth App** under GitHub Developer settings. Use a controlled HTTPS loopback origin such as https://localhost:3000 and exactly https://localhost:3000/api/v1/oauth/callback as callback. Arrange trusted local TLS termination and forward only the intended path to the loopback backend. Disable access logs containing query strings, cookies, headers or bodies. Do not pass arbitrary forwarding headers through. No TLS proxy is installed by this repository.
2. Use a password manager or restricted process environment for MB_GITHUB_CLIENT_ID and MB_GITHUB_CLIENT_SECRET. Generate a separate random 32-byte Base64 MB_IDENTITY_PROOF per database. Keep the same proof for that database's migration and enabled runtime. Never commit environment files, expose variables to Next.js, paste secrets into console commands, print configuration, or use command-line secret arguments. Keep owner and runtime passwords separate. Clear process variables and close the private shell after use.
3. Set MB_FRONTEND_ORIGIN to that HTTPS origin and MB_GITHUB_REDIRECT to the exact registered callback. Leave MB_GITHUB_SCOPE empty. MB_GITHUB_AUTHORIZE_URL, MB_GITHUB_TOKEN_URL and MB_GITHUB_USER_URL accept only https://github.com/login/oauth/authorize, https://github.com/login/oauth/access_token and https://api.github.com/user respectively. Defaults are pinned. No provider host override for testing. MB_GITHUB_TIMEOUT_MS defaults to 4000 per call (250–8000). MB_SESSION_IDLE_SECONDS defaults to 1800 (60–3600), MB_SESSION_MAX_SECONDS to 28800 (idle through 86400).
4. Enable MB_GITHUB_ENABLED=true only in that isolated runtime after separate approval. Use the same-origin browser session bootstrap, retain X-CSRF-Token in memory, and start with a fresh UUID Idempotency-Key on explicit user action. Navigate only to the returned GitHub URL. Verify consent scope, callback, session continuity, cancellation, replay, role rotation and logout. Inspect cookie flags without recording values. The current callback returns JSON. History replacement, safe navigation and cross-tab invalidation require the later browser adapter. Never share the callback URL.
5. GET /api/v1/session returns 401 and a guest binding when signed out. Keep the binding cookie for the same HTTPS origin. A successful callback clears it and issues the participant cookie. Failed callbacks preserve other pending browser attempts. A reserved state is spent, even when exchange fails. On 403 check the exact Origin, fresh bootstrap header and matching cookie. On 502 restart consent. On 503 verify opt-in, private configuration, connectivity and V0005 readiness without printing secrets. POST /api/v1/session/end with confirmed true, the current CSRF header and a fresh key to sign out. This leaves GitHub consent intact.
6. On provider failure restart from bootstrap. Never replay an uncertain code exchange. For compromise, disable OAuth, restrict ingress, rotate GitHub credentials and revoke affected grants at GitHub. Use reviewed owner procedures for durable session invalidation. Proof rotation requires a forward migration of the guard digest, coordinated environment replacement, invalidation of outstanding flows and renewal of CSRF tokens. Do not edit applied SQL or assume changing an environment variable alone revokes existing sessions.

Before upgrading a persistent B01 database, inventory distinct audit_event.user_id and USER principal UUIDs in command_receipt using restricted owner access. Compare against independent authoritative identity records. Stop on ambiguity or synthetic attribution. A nonempty validated import needs a separately reviewed staged V0004 rollout and reconciliation before V0005. The default launcher runs both and fails closed on unresolved references. Preserve history and backups.

## Local migration and startup

The following is a shell example. Supply secrets only at the prompts, never in command history, source control, browser configuration or chat.

```powershell
$env:SPRING_PROFILES_ACTIVE = 'local'
try {
  $env:MB_IDENTITY_PROOF = (Get-Credential -UserName identity -Message 'Database-specific identity capability').GetNetworkCredential().Password
  $env:MB_MIGRATION_PASSWORD = (Get-Credential -UserName mergebase_dev_owner -Message 'Migration').GetNetworkCredential().Password
  .\scripts\backend.ps1 migrate
} finally { $env:MB_MIGRATION_PASSWORD = $null }
try {
  $env:MB_DB_PASSWORD = (Get-Credential -UserName mergebase_dev_app -Message 'Runtime').GetNetworkCredential().Password
  .\scripts\backend.ps1 run
} finally { $env:MB_DB_PASSWORD = $null; $env:MB_IDENTITY_PROOF = $null }
```

Repeat the migration block with SPRING_PROFILES_ACTIVE set to test and the mergebase_test_owner credential. After both migrations verify runtime identities independently in the terminal. Each prompt takes that environment's app password. Expect the matching database, role, mergebase schema, PostgreSQL 17 and a successful DO result. Stop on any error. Restore local before ordinary development.

```powershell
foreach ($db in 'mergebase_dev','mergebase_test') {
  & 'C:\Program Files\PostgreSQL\17\bin\psql.exe' -X -W -h 127.0.0.1 -p $env:MB_DB_PORT -U "${db}_app" -d $db -f backend/database/verify.sql
  if ($LASTEXITCODE) { throw "Isolation verification failed for $db" }
}
$env:SPRING_PROFILES_ACTIVE = 'local'
```

Run .\scripts\backend.ps1 health in another terminal with the same MB_PORT. Stop with Ctrl+C. Environment secrets remain readable to privileged local processes. Use a managed secret store before deployment.

| Setting | Scope |
| --- | --- |
| SPRING_PROFILES_ACTIVE | Exactly local for mergebase_dev or test for mergebase_test. No default. Production is intentionally blocked even with MB_BIND_ADDRESS and MB_FRONTEND_ORIGIN. |
| MB_DB_PORT | 5432 by default on 127.0.0.1 only. Set explicitly for isolated clusters. No arbitrary JDBC URL. |
| MB_PORT | Local HTTP 8080. Test chooses an available port. |
| MB_POOL_SIZE / MB_TIMEOUT_MS | Local 3 connections, test 2. Zero minimum idle. Local range 1–8 and timeout 1000–15000 ms, default 3000. JDBC validation at most 1000 ms. Migration needs two connections. |
| MB_FRONTEND_ORIGIN | One exact local origin, default http://localhost:3000. Credentialed CORS only on exact participant paths. No wildcard. |
| MB_LOG_LEVEL | INFO by default for com.mergebase. DEBUG adds completion status. Keep framework and JDBC logging restricted. |

Use one build at a time. Maven and forked tests each cap heap at 384 MiB and processor count at two. Leave room for native JVM memory, PostgreSQL and Windows. Size a future production pool against measured concurrency, database limits and worker reservations.

## Contracts and recovery

Flyway alone changes schema. V0001 establishes migration visibility. V0002 adds the audit tables. V0003 restricts lease visibility, validates references and strengthens completion. V0004 adds identity and owner-validated domain events. V0005 validates historical accounts. Startup requires all five. Use increasing V0006__description.sql style filenames under src/main/resources/db/migration, reviewed against domain ownership. Run migrate before starting and again to confirm zero pending changes. Runtime checks identity and the baseline marker. Only the owner command validates checksums. Hibernate validates mapped entities with open-in-view disabled. On failure stop rollout, verify target and role, inspect owner history and compare versioned files with the released artifact. Restore original files for checksum drift. Review a forward migration for schema defects. Require separate authorization for repair or restore. Never edit applied migrations, clean or auto-recreate.

GET /actuator/health, /actuator/health/liveness and /actuator/health/readiness are public locally. Readiness includes database availability. Request application/json for the [operational contract](openapi/operations.json). Only the 11 identity routes under /api/v1 are mapped. All other platform operations remain denied. For each future operation match [the canonical draft](../contracts/openapi/mergebase.json), ownership, policy, test cases and DTO constraints before enabling a route. Keep the simulated provider through the B16 decision gate.

Use @Valid request records with bounded fields and Bean Validation. Unknown JSON properties are rejected. Map errors to the canonical Problem shape using fixed codes and field messages. Security masks missing routes before MVC. CORS rejection uses the framework's transport response. Keep CSRF protection for unsafe methods. Review session cookies, credentialed CORS and CSRF issuance together before authentication. Never log bodies, headers or rejected values. X-Correlation-ID accepts UUID text only and carries no authority. Synchronous filter scope clears MDC on exit. Define explicit context transfer before adding async work.

## CI and packaging

The backend workflow checks architecture and both OpenAPI artifacts, packages with Java 21, provisions a job-local PostgreSQL 17 container, runs migrations twice and verifies runtime access. It has read-only repository access and no deployment step. Check Docker availability and cold-cache downloads on the hosted runner. The independent future image build from backend is docker build -t mergebase-b02 . after package. The image runs UID 10001. Loopback restrictions require a shared network namespace for a database and probe client. Probe readiness before routing and liveness for process health. Do not expose the management port publicly. Container networking, image pinning, production profiles and deployment need separate review.
