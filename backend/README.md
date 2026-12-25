# MergeBase backend runbook

## B14 recruitment

[Independent audit](../docs/B14_FINAL_AUDIT.md) passed with documented limitations. The final runs passed 254 backend and 603 frontend tests including all ten F14 groups. All 46 historical snapshots matched. Production qualification remains open.

V0024 adds five recruitment tables. The nine operations require participant sessions and writes require CSRF, If-Match and Idempotency-Key. Use the owner profile for raw consent, version and effective eligibility. The inbox excludes obsolete consent bindings. The native verification script includes recruitment digests and plans. See [qualification and handoff](../docs/B14_IMPLEMENTATION_REPORT.md).

## B13 reputation and publication

[Independent audit](../docs/B13_FINAL_AUDIT.md) passed with documented limitations.
Local regression passed 242 backend and 603 frontend tests. All 44 historical
tables passed the populated upgrade comparison. Production qualification remains open.

Apply V0023 through the existing migration launcher before serving traffic.
For local asynchronous reconciliation enable mergebase.reputation.scheduled=true
as a Spring property. The default is off. Each tick consumes at most 32
review events with a 60-second delay between batches. Backfill runs during
migration. Without a worker, later evidence may be missing until projection.
Monitor unreceipted technical reviews and failed batches independently of
audit delivery. No privileged HTTP trigger exists.

GET /api/v1/me/profile returns owner preferences and an edit validator.
POST to the same route with a complete v1 document, If-Match, Origin,
CSRF and Idempotency-Key. Reload after a stale edit. The public routes are
GET /api/v1/developers/{slug} and its /passport child. See the
[privacy matrix](../docs/PROFILE_PRIVACY_AND_VISIBILITY.md) and
[B13 verification record](../docs/B13_IMPLEMENTATION_REPORT.md).

## B12 winner resolution and financial integrity

[Local audit](../docs/B12_FINAL_AUDIT.md) passed with documented limitations. 234 backend and 603 frontend tests passed. Financial processing remains simulated.

Apply V0022 with Flyway. Independent local simulation keys and owner-managed person bindings are required for settlement. See [approved decisions and boundaries](../docs/WINNER_RESOLUTION_ARCHITECTURE.md). See the [B12 implementation report](../docs/B12_IMPLEMENTATION_REPORT.md) for evidence and limitations.

## B11 contribution verification

The [B11 audit](../docs/B11_FINAL_AUDIT.md) covers the populated V20 rehearsal and local evidence checks. Package cleanly before native verification and keep backend inputs fixed during the run.

Apply V0021 via the existing launcher. Local tests register a controlled PullRequests provider. Without a verifier, new evidence-dependent commands fail closed. No live credentials are needed for the test fixtures.

After separate operational approval, the optional github value of mergebase.contribution.provider selects the read-only adapter. It requires the existing server-side GitHub App configuration and selected-repository permissions in the [permission record](../docs/GITHUB_INTEGRATION_ARCHITECTURE.md). MB_GH_REQUIRED_<numeric repository ID> specifies semicolon-separated source:producerId:context entries. Use check with the trusted GitHub App ID or status with the creator subject. An empty policy never passes acceptance. Qualify permissions, query visibility, pagination, producer ownership and recovery before enabling. The adapter rejects incomplete pages. No webhook or periodic reconciliation is added. See the [implementation report](../docs/B11_IMPLEMENTATION_REPORT.md).

## B10 competition

Apply V0020 through the existing migration launcher. The cumulative inventory is 36 canonical tables, 20 migrations and 48 mapped operations. The two additional outbox types already exist in the 30-event catalogue. See [competition rules](../docs/COMPETITION_CONCURRENCY_ARCHITECTURE.md) and [API usage](../docs/API_ENDPOINT_CATALOG.md).

Scheduling defaults off. Set MERGEBASE_COMPETITION_SCHEDULED=true on a designated backend process to enable fixed-delay polling every 60 seconds. A pass handles at most 32 candidates. Without polling, expiration affects eligibility immediately but physical cleanup and promotion wait for a pass. Monitor due work, blocked heads, errors and transaction contention. Native integration invokes the same sweep directly and checks persisted evidence after PostgreSQL restart. The populated upgrade rehearsal also checks V0020 against earlier postings and source snapshots. The [audit](../docs/B10_FINAL_AUDIT.md) covers failure injection, worker retries and test isolation.

B03 adds the [isolated operator security boundary](../docs/B03_IMPLEMENTATION_REPORT.md). B02 adds the [audited participant API and verification matrix](../docs/B02_FINAL_AUDIT.md) to the three B00 loopback probes. The frontend still uses simulated providers. See the [final audit and retained cluster inventory](../docs/B00_FINAL_AUDIT.md) and [evidence and version inventory](../docs/B00_IMPLEMENTATION_REPORT.md) and [F17 decisions](../architecture/decisions/F17.md).

## B09 marketplace discovery

V0019 adds issue_request and library_item, account library version and preference, guarded live projections and two transactional event types. [Marketplace API and visibility](../docs/MARKETPLACE_DISCOVERY_ARCHITECTURE.md) covers all five operations. Run the native integration launcher on a fresh disposable cluster for the populated V0019 upgrade rehearsal, rollback, performance and restart checks. See the [B09 audit](../docs/B09_FINAL_AUDIT.md).

## B08 funding simulation

V0017 adds five finance and activation tables. V0018 protects unresolved issue discrepancies. See the [audit](../docs/B08_FINAL_AUDIT.md). Read the [provider protocol and recovery runbook](../docs/FUNDING_ACTIVATION_ARCHITECTURE.md) before local use. Isolated tests generate their own key. Keep real payment credentials out of this system.

## B07 proposal governance

See [approved governance decisions](../docs/BOUNTY_GOVERNANCE_ARCHITECTURE.md) and the [implementation report](../docs/B07_IMPLEMENTATION_REPORT.md). V0016 adds [authority continuity](../docs/B07_FINAL_AUDIT.md) and leaves earlier decisions without inferred periods. V0015 uses the existing identity capability and B05 records. No live credentials are needed for the isolated suite. Use a fresh disposable database for every verification.

Read /api/v1/me/drafts for a collection ETag. Send If-Match for save and discard. Omit id and version on creation. Echo both on edit. The saved issue is fixed. Steps 1–7 and up to 20 live drafts per sponsor follow the wizard. Submit complete issueId, spec and terms independently to /api/v1/proposals. All POSTs require participant session, origin, CSRF and UUID idempotency key. Reuse the original key and precondition only for an identical retry.

Owner lists accept q, limit 1–100, newest or oldest sort, a five-minute signed cursor and URL-encoded step or status filter with comma alternatives. Read the protected consent view for an authorized, known proposal ID. Send the reviewer ETag and matching edition on decision. Responses are no-store. Never interpret an approval as payment. The operations-only OpenAPI file remains scoped to probes.

## B06 learning and practice

See the [decision record](../docs/LEARNING_CENTRE_ARCHITECTURE.md) and [verification report](../docs/B06_IMPLEMENTATION_REPORT.md). The [final audit](../docs/B06_FINAL_AUDIT.md) records local acceptance. V0014 starts empty. Only the disposable native test profile installs test_curriculum. Never package or provision those examples as live content.

For separately approved curriculum, use the migration owner in a controlled transaction with a recorded change reference. Insert drafts parent first using a unique lowercase hyphenated slug and positive edition. Give each path three modules, each with two lessons and one assessment. Publish the whole tree before commit. Do not edit published rows. For replacements, retire the complete previous tree and publish fresh UUIDs in a new edition. Retain historical rows. Confirm SYSTEM learning.content audit events and outbox records. Keep grading material out of command history and logs.

All bodies contain title and plain body text. Assessments also require five questions with unique IDs, prompt and distinct choices plus a private key mapping IDs to exact selection sets. Keep its serialized JSON within 65,280 bytes to leave space for the compact command envelope. The HTTP limit is 65,536 bytes. Practice requires a difficulty of Beginner, Intermediate, Advanced or Expert and private correct choice a or b. Optional B05 issue references require the same repository. Validate references and public wording before publishing. Review retirement and sensitive submission retention before enabling production.

| Operation | Method and route under /api/v1 | Result |
| --- | --- | --- |
| catalogue | GET /learning | Public ContentPage |
| progress | GET /me/learning | Own ProgressItemPage |
| learn | POST /me/learning | Enroll, begin, complete, save, start or quiz |
| assess | POST /me/assessments | Draft or grade |
| practice | POST /me/practice | Submit diagnostic evidence |

Lists accept q, newest or oldest sort, limit 1–100 (default 20), filter (URL-encoded kind and edition pairs with comma alternatives), and a five-minute signed cursor. Restart pagination on a stale cursor. Private operations require a current Learner. Send the progress ETag in If-Match with the B02 origin, session and CSRF token and a UUID Idempotency-Key. Retry the identical command with the original tag and key after an uncertain outcome. A successful write returns the current permitted ProgressItem and a refreshed tag. No raw evidence goes into receipts. The operational OpenAPI document continues to describe only the three probes.

## B01 command and delivery infrastructure

Read the [B01 transaction and recovery report](../docs/B01_IMPLEMENTATION_REPORT.md) before integrating a caller. No worker is scheduled and no audit, receipt or dispatch HTTP route exists. Only trusted server code can supply the authorization callback. Never accept an actor, operation label or digest from the browser.

The integration launcher upgrades a separate V0003 test database through V0005, V0008, V0012, V0013, V0014, V0015, V0016, V0017, V0018 and V0019 via the test-only MB_VERIFY_BASELINE selector, checks a fresh development schema and verifies zero pending changes on repeat. Leave that selector unset outside verification. The launcher rehearses src/test/resources/upgrade.sql, operator-upgrade.sql, company-upgrade.sql governance-upgrade.sql and finance-upgrade.sql in a rolled-back transaction and installs src/test/resources/fixture.sql as the test owner on a new disposable database only. Its test-effect table and rollback triggers must never be installed in a persistent environment. They are excluded from the executable JAR. Always use a fresh disposable cluster for the native profile.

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

On Unix use sh ./mvnw from backend with test, clean package or -Pnative-it verify. Surefire runs *Test including ArchUnit. Failsafe requires the disposable migrated test database and owner-installed test fixture, SPRING_PROFILES_ACTIVE=test, MB_DB_PASSWORD for mergebase_test_app, the matching MB_IDENTITY_PROOF and MB_OPERATOR_PROOF, and the default test origin and timeout. It checks a real random-port server twice. No container fallback or silent skip. A future PostgreSQL 17 Testcontainers fixture can pass its mapped loopback port and provisioning environment into the same test process after migration. Keep credentials in separate processes.

## Persistent local database, optional manual checkpoint

Persistent setup requires the owner's local administrator prompt. The installed Windows service postgresql-x64-17 listens on port 5432. No persistent provisioning was performed. Before use review [PostgreSQL 17 advisories](https://www.postgresql.org/support/security/17/) and arrange patching with the administrator. Use a fresh PowerShell without PG variables. Require SCRAM, loopback-only access and no sensitive statement logging.

**Shared service gate.** Existing projects on 5432 are out of scope. New login roles could inherit PUBLIC connectivity to other databases. Only proceed on that service if the administrator has independently confirmed that access rules isolate all four new logins to their matching databases. Otherwise stop and use a dedicated, approved PostgreSQL 17 instance with its own port. Never change another project's grants or service configuration. Review [provision.sql](database/provision.sql) first. Its preflight rejects existing names before changes. Run once from the repository root after the gate passes.

```powershell
$env:MB_DB_PORT = '5432' # substitute the approved port for a separate instance
& 'C:\Program Files\PostgreSQL\17\bin\psql.exe' -X -W -h 127.0.0.1 -p $env:MB_DB_PORT -U postgres -d postgres -f backend/database/provision.sql
```

Enter the administrator credential privately in the local prompt. The maintenance connection issues cluster-level creation commands only. Follow the four password prompts in order for mergebase_dev_owner, mergebase_dev_app, mergebase_test_owner and mergebase_test_app. Use independent random credentials stored in a password manager. Never set automated for manual use. Creation stops on error and is not atomic. Inspect partial creation with the administrator before continuing. Never drop or silently reuse existing objects.

## B05 repository mirror

See the [final audit](../docs/B05_FINAL_AUDIT.md) for the controlled verification record. Use new keys and fresh disposable databases for testing. The envelope binds the event name, delivery, provider, digest and key version. Never mix development envelopes from before that change. Retire keys only after outstanding work is resolved. Two scans can run concurrently per process. Invalid or expired bearer responses stop the current inventory. Reconcile using fresh credentials. Investigate repeated denials without logging credentials or payloads.

Local verification uses disposable databases, a synthetic App and an injected transport. The real adapter is disabled by default. No live setup, enrollment or credentials are required for tests. Keep the production profiles blocked.

- Apply V0013 as the migration owner after V0012. Verify runtime privileges with database/verify.sql. Never expose test helpers. Use a dedicated GitHub App with selected public repositories only. Allow **metadata read** for inventory, repository and collaborator permission queries and **issues read** for issue lists. No writes, membership, checks, PRs or financial privileges.
- For separately approved environments, use MB_GH_APP_ENABLED, numeric MB_GH_APP_ID and MB_GH_PRIVATE_KEY (Base64 PKCS8 DER RSA, 2048 bits or stronger). Use a secret manager. Replace keys with overlap at GitHub, restart clients to discard cached tokens, revoke old signing material and reverify authority. Never pass keys on command lines or enable HTTP body, parameter or token logging.
- MB_GH_HOOK_KEYS contains one or two comma-separated canonical Base64 encodings of independent 32-byte HMAC secrets. The decoded bytes must match the configured GitHub secret exactly. Use independent high-entropy printable secrets compatible with GitHub. Allow old and new during webhook rotation, then retire the old secret. MB_GH_ROUTE_KEYS contains comma-separated positive integer version and canonical Base64 AES-256 key pairs separated by a colon. Highest version encrypts. Retain prior versions for pending leases and retries. Never reuse keys across databases. Never reset github_nonce. Rotate to a new key before writes after restore, cloning or sequence rollback. Do not log settings.
- Configure an independently approved HTTPS setup channel. The database owner calls issue_installation with the B02 session UUID, MergeBase organization UUID, expected provider owner ID and installation ID. Use a controlled client with output history disabled. Deliver the state only to that initiating browser. A new pending challenge invalidates the previous one. The authenticated POST /api/v1/repositories/installations requires matching Origin, CSRF and UUID Idempotency-Key. For an unknown outcome, replay with the same session, key and body. Never treat the setup callback as evidence of GitHub admin status.
- Use HTTPS POST /api/v1/hooks/github with JSON, X-Hub-Signature-256, X-GitHub-Event and X-GitHub-Delivery. Supported hints are installation, installation_repositories, repository and issues. Configure a body limit of 256 KiB and upstream throttling. Inspect conflicting receipts and dead work using restricted operator procedures. Never override accepted digests. Correct the upstream cause and schedule authoritative reconciliation. Missing or invalid keys require containment and review.
- Each non-test enabled instance polls at five-second fixed delay. Reconciliation checks due installations every five minutes under light load. Public rows expire after 15 minutes without refreshed proof. Recheck backlog, rate limits, failures and age before enabling at scale. Stop integration on suspected compromise. Revoke provider credentials and restrict affected tenants. Verified access loss suspends use. A transfer never moves a tenant association. Require an independently reviewed reauthorization before restoring grants.

## B04 company tenancy

[Final local audit](../docs/B04_FINAL_AUDIT.md) passed with limitations. Use an independent cryptographically random 32-byte MB_COMPANY_CURSOR_KEY in canonical padded Base64 from restricted secret storage. Never reuse participant, operator or database credentials. Local and test profiles generate an ephemeral key when omitted. Invalid supplied values fail startup. Use one key across instances for continuity. Replace it across all instances together on rotation, discard old cursors and refresh from page one. No grace key. Rotation never grants access or replaces session revocation. Production remains blocked.

Use the [implementation evidence](../docs/B04_IMPLEMENTATION_REPORT.md) with the approved owner-only procedures below. Never enable the disposable test helpers in a persistent database. The isolated integration launcher uses synthetic B02 sign-in, exercises the three HTTP contracts and verifies rollback and restart. No real invitation delivery, staff intervention or verification provider is configured.

### Upgrade and provisioning

1. Before deployment, use an authorized owner connection to inventory the third component of command_receipt.principal. V0009 creates organization and membership. V0010 validates non-null scopes against organization UUIDs. Stop on missing parents. Arrange a reviewed import preserving real UUIDs and owner seats before validation. Do not create placeholder organizations or discard receipts. Old audit rows retain their original fields. V0011 installs guarded operations and event checks. V0012 installs internal management. Use an isolated environment and verify the current database, owner and search path first.
2. Obtain the active Company session reference through a trusted B02 resolution following an independently approved request. Never accept an identifier from the browser as authorization. Use an owner-only connection with bound parameters, short lock and statement timeouts and a controlled approval trail. The application role cannot provision. Never log a session credential or expose a management form.
3. Call `SELECT mergebase.provision_company(?,?,?,?,?)` with the internal session UUID, canonical slug such as studio-north, immutable display label such as Studio North, command UUID and fresh correlation UUID. The owner account is derived from the session. The operation creates an unpublished pending profile and exactly one active owner in one transaction. Confirm both USER audit records, scoped references and corresponding events before reporting success. A lost reply can be retried with the same approved inputs and key under current authority.
4. Call `SELECT mergebase.manage_company(?,?,?,?,?,?)` with task, organization UUID, target UUID, choice, expected revision and fresh correlation UUID. Enroll uses task enroll, an eligible account, viewer or recruiter and version zero. For role and restore use the current membership UUID and version plus viewer or recruiter. For remove supply that membership and version with null choice. No owner changes, transfers, member self-service or invitations. Inspect SYSTEM evidence, external approver identity and current state before retrying uncertain outcomes. Stale versions fail.
5. For verification only, use task verification, null target, authorized next state and current organization version. Obtain separately approved provider evidence for pending to verified or failed, and restricted to pending. Only authorized security intervention may move verified to restricted. This procedure records a supplied decision. It performs no legal verification. A restriction hides public and private views immediately for subsequent checks. Review publication before restoring access.
6. Do not grant these routines to a web role. Keep direct table access and credentials restricted. The trusted owner can bypass application controls and requires separate infrastructure oversight.

### HTTP checks

Obtain a participant session with the active Company role and bootstrap CSRF through B02. GET /api/v1/me/organizations returns current seats only. Use q, limit (1–100), sort (oldest or newest), cursor and URL-encoded filter such as role=owner,viewer&verification=pending. Preserve the same query when paging. The signed cursor expires after five minutes. Reload on drift. Optional role lists are omitted above 100 seats. Seat IDs identify organizations.

For POST /api/v1/organizations/{org}/profile send the canonical Company object, exact Origin, X-CSRF-Token, UUID Idempotency-Key and the quoted If-Match value from the current seat collection or last profile write. Preserve the key and body on uncertain retries. Reload on 412, reconcile conflicting intent on 409 and recheck grants on 403. GET /api/v1/companies/{slug} exposes only explicitly published, unrestricted profile fields. No company or staff grant implies funding or candidate disclosure rights.

## B03 operator setup and release gates

Staff authentication is off by default. Use the isolated integration command for verification. It generates fresh independent capabilities and a test issuer. Never point it at a persistent environment. Test-only SQL includes privileged helpers. Never install fixture.sql, upgrade.sql or operator-upgrade.sql in persistent databases.

### Before enabling a real gateway

1. Obtain separate environment approval. Pin one trusted issuer to a database. MB_STAFF_ENABLED defaults to false. Production profile and non-loopback deployment remain blocked. The real gateway must implement phishing-resistant MFA enrollment, independent identity proof, prompt revocation, recovery and signing-key custody. Never use a participant GitHub session, fixture identity, role header or a default administrator.
2. Generate MB_OPERATOR_PROOF as an independent random 32-byte Base64 secret per database. Keep it in restricted secret storage, distinct from MB_IDENTITY_PROOF and all DB passwords. Supply it during migration and enabled runtime. Migrations store the digest only. Rotation requires a reviewed forward migration, coordinated replacement and invalidation of outstanding sessions. Changing the local signing pin does not invalidate previously issued operator cookies. Disable affected operators first.
3. Before persistent upgrade, inventory non-null audit_event.operator_id and OPERATOR IDs in command_receipt.principal. Stop for separately authorized V0006 import and reconciliation if any exist. Preserve authoritative historical UUIDs and do not create dummy identities. V0007 validates without cascading or deleting evidence. V0008 installs guarded session operations.
4. Configure an independent TLS staff ingress. MB_STAFF_ORIGIN is one HTTPS loopback origin, default https://127.0.0.1:3443, on a different hostname from the participant origin. Preserve the expected Host and strip untrusted forwarding headers. Expose only staff routes there. Block /api/v1/admin on the participant ingress. Never publish the loopback server directly. Disable URL query, token, cookie, header, request-body and SQL bind logging. Do not cache or record login responses.
5. Set MB_STAFF_ISSUER to the exact trusted HTTPS gateway origin without trailing slash. MB_STAFF_PUBLIC_KEY is Base64 DER SubjectPublicKeyInfo for its RSA verification key, 2048–4096 bits. Never configure private signing material on MergeBase. MB_STAFF_FRESH_SECONDS defaults to 120, permitted range 30–300. Set MB_STAFF_ENABLED=true only in the approved isolated runtime after reviewing these controls. Do not place secrets in source, command arguments, browser code or chat.

### Explicit owner provisioning

Use only a separately authorized migration-owner connection over the approved local database transport. Verify database, current_user and schema first. Obtain the immutable subject and a **non-secret gateway enrollment UUID** independently from an authorized enrollment record. Never store an authenticator secret or a recovery code. Provide the reviewed values as bound parameters to the owner connection, for example using this statement template:

```sql
SELECT mergebase.manage_operator(:task, :subject, :enrollment_id, :role_label, :expected_version, :correlation_id);
```

- Use provision with version 0, a fresh correlation UUID and exactly one named role from the [permission table](../docs/ADMINISTRATIVE_ACCESS_ARCHITECTURE.md). This creates a disabled record. Empty inventory is a simulation fixture only. Verify the returned operator UUID and independent enrollment before proceeding. Repeated provisioning fails.
- Use activate with current version and matching enrollment only after approval. Each change advances version. Use a new correlation UUID per action. Verify the audit row and its corresponding audit.recorded.v1 event. Management operations carry SYSTEM attribution, so retain the approving human and database access trail separately.
- Use disable to suspend access immediately, grant to replace the single role, or replace with a new unique enrollment UUID to invalidate the old one and disable access until explicit activation. Revoke old factors at the gateway as well. No public or startup enrollment exists. For recovery, verify identity independently before replacement. Never reuse retired enrollment IDs. Stop on stale versions and investigate rather than retrying automatically.

### Signing-key rotation and emergency shutdown

Accept one fixed RSA pin only. Allow RS256 and an optional JWT type header. No kid, key URLs, embedded keys or overlap. Require canonical compact Base64url, unique JSON fields, integral epoch seconds and zero clock skew. Keep issuer and audience stable. Before planned rotation, authenticate the new public key out of band, pause ingress, coordinate signer replacement and restart all instances with the replacement pin. Check new proof acceptance and retired proof refusal before reopening. Never log assertions, redirect queries or bindings.

On compromise, isolate ingress immediately. Set MB_STAFF_ENABLED=false and restart every instance. Disable affected operators through the owner procedure to revoke outstanding challenges and sessions before restoring service. Pin replacement alone leaves existing sessions active. Review issuer and database audit evidence, replace affected enrollments and rotate compromised capabilities through approved change control. Require explicit reactivation. See the [final audit](../docs/B03_FINAL_AUDIT.md).

### Signed gateway handoff

The staff ingress sets __Host-staff on the staff host after primary verification. Use HttpOnly, Secure, Path=/, SameSite=Strict, no Domain and at most the signed lifetime. The issuer on a different host cannot set this cookie directly. Gateway and client integration are separate release gates.

Both proofs are RS256 JWTs signed by the pinned key with exactly one audience equal to MB_STAFF_ORIGIN. Require iss, sub, enrollment UUID, iat and exp. Staff proof uses purpose=staff, a distinct random UUID jti per browser pre-session and a maximum five-minute lifetime. GET /api/v1/admin/session may return 401 with X-CSRF-Token before login. Use X-Staff-CSRF-Token for reauthentication when both cookies exist. Use exact Origin and fresh UUID Idempotency-Key for each intended POST. Keep tokens out of storage and log capture.

POST /api/v1/admin/challenges with returnPath /admin or a known /admin area. Follow the returned gateway URL only on the pinned issuer. Preserve the challenge UUID and nonce. The gateway must verify ownership of the original staff context and perform fresh phishing-resistant MFA, then deliver the assertion privately, never in a URL. The assertion has purpose=mfa, the same sub and enrollment, staff_jti, challenge UUID, nonce, acr=phishing-resistant-mfa, auth_time as epoch seconds of the actual factor verification and lifetime at most 60 seconds. POST challengeId and assertion to /api/v1/admin/session. Invalid assertions are rejected before reservation. Once both proofs are verified and the challenge is reserved, it cannot be retried even if persistence later fails. Repeat the flow with the current operator cookie to rotate. Lost response after rotation requires fresh authentication.

The server sets __Host-ops with Secure, HttpOnly, Strict, Path=/ and no Domain. Use its X-CSRF-Token for POST /api/v1/admin/logout with confirmed true. Clear the gateway pre-session at the ingress as well. Local operator logout does not terminate participant sessions or upstream access. A 401 requires reauthentication, 403 requires checking the current grant, binding or origin, 409 requires reconciling the intended command, 410 requires a new challenge, 429 requires backing off, and 503 requires checking database readiness and capabilities without printing credentials.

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
  $env:MB_OPERATOR_PROOF = (Get-Credential -UserName operator -Message 'Independent operator database capability').GetNetworkCredential().Password
  $env:MB_IDENTITY_PROOF = (Get-Credential -UserName identity -Message 'Database-specific identity capability').GetNetworkCredential().Password
  $env:MB_MIGRATION_PASSWORD = (Get-Credential -UserName mergebase_dev_owner -Message 'Migration').GetNetworkCredential().Password
  .\scripts\backend.ps1 migrate
} finally { $env:MB_MIGRATION_PASSWORD = $null }
try {
  $env:MB_DB_PASSWORD = (Get-Credential -UserName mergebase_dev_app -Message 'Runtime').GetNetworkCredential().Password
  .\scripts\backend.ps1 run
} finally { $env:MB_DB_PASSWORD = $null; $env:MB_IDENTITY_PROOF = $null; $env:MB_OPERATOR_PROOF = $null }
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

Flyway alone changes schema. V0001 establishes migration visibility. V0002 adds the audit tables. V0003 restricts lease visibility, validates references and strengthens completion. V0004 adds identity and owner-validated domain events. V0005 validates historical accounts. V0006–8 add operator storage, provenance and session functions. V0009–12 add company tenancy. Startup requires all twelve. Use increasing V0013__description.sql style filenames under src/main/resources/db/migration, reviewed against domain ownership. Run migrate before starting and again to confirm zero pending changes. Runtime checks identity and the baseline marker. Only the owner command validates checksums. Hibernate validates mapped entities with open-in-view disabled. On failure stop rollout, verify target and role, inspect owner history and compare versioned files with the released artifact. Restore original files for checksum drift. Review a forward migration for schema defects. Require separate authorization for repair or restore. Never edit applied migrations, clean or auto-recreate.

GET /actuator/health, /actuator/health/liveness and /actuator/health/readiness are public locally. Readiness includes database availability. Request application/json for the [operational contract](openapi/operations.json). Under /api/v1 there are 11 identity operations and three tenancy operations plus five administrative mappings, including a partial report skeleton. All other platform operations remain denied. For each future operation match [the canonical draft](../contracts/openapi/mergebase.json), ownership, policy, test cases and DTO constraints before enabling a route. Keep the simulated provider through the B16 decision gate.

Use @Valid request records with bounded fields and Bean Validation. Unknown JSON properties are rejected. Map errors to the canonical Problem shape using fixed codes and field messages. Security masks missing routes before MVC. CORS rejection uses the framework's transport response. Keep CSRF protection for unsafe methods. Review session cookies, credentialed CORS and CSRF issuance together before authentication. Never log bodies, headers or rejected values. X-Correlation-ID accepts UUID text only and carries no authority. Synchronous filter scope clears MDC on exit. Define explicit context transfer before adding async work.

## CI and packaging

The backend workflow checks architecture and both OpenAPI artifacts, packages with Java 21, provisions a job-local PostgreSQL 17 container, runs migrations twice and verifies runtime access. It has read-only repository access and no deployment step. Check Docker availability and cold-cache downloads on the hosted runner. The independent future image build from backend is docker build -t mergebase-b05 . after package. The image runs UID 10001. Loopback restrictions require a shared network namespace for a database and probe client. Probe readiness before routing and liveness for process health. Do not expose the management port publicly. Container networking, image pinning, production profiles and deployment need separate review.
