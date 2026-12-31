# MergeBase manual deployment master guide

Use this as the sole operating sequence. The D02 checkpoint notes are historical evidence. **D03 live verification requires separate approval.** Every external action belongs to the owner. A canary upload, creation of application resources, repository connection and application deployment each need separate clearance. Do not upload MergeBase until private ingress, credential isolation and artifact parity are proved. No customer data, actual finance, dedicated infrastructure or custom domain.

## Git integration

These are owner commands for later authorization, from repository root in Windows PowerShell 5.1 with Git and GitHub CLI. Stop at every failure or inventory difference. Record approvals and check remotes first. Baseline dcc9139a303d5e2d87f578aa4fc0d3cae0e96a55 excludes D02. The only deployment candidate is a separately approved full main SHA after both reviewed merges, passing Actions and source comparison. None is assigned yet.

```powershell
$ErrorActionPreference='Stop'
function Confirm-ExitCode { if ($LASTEXITCODE -ne 0) { throw "Command failed $LASTEXITCODE" } }
$branch='feature/d02-managed-hosting'
git remote -v
git status -sb -uall
if ((git branch --show-current) -ne $branch -or (git rev-parse HEAD) -ne 'dcc9139a303d5e2d87f578aa4fc0d3cae0e96a55' -or (git diff --cached --name-only)) { throw 'Checkpoint changed' }
$paths=@(Get-Content docs/D02_FINAL_ENGINEERING_AUDIT.md | Where-Object { $_ -match '^FILE ' } | ForEach-Object { $_.Substring(5) })
$actual=@(git diff --name-only HEAD) + @(git ls-files --others --exclude-standard)
if ($paths.Count -ne 45 -or (Compare-Object $paths $actual -CaseSensitive)) { throw 'Inventory mismatch' }
git diff --check
Confirm-ExitCode
git diff HEAD
foreach ($file in (git ls-files --others --exclude-standard)) {
  git diff --no-index -- /dev/null $file
  if ($LASTEXITCODE -gt 1) { throw 'Review failed' }
}
$pattern='BEGIN (RSA |OPENSSH |EC )?PRIVATE KEY-----|github_pat_[A-Za-z0-9_]{50}|gh[pousr]_[a-zA-Z0-9]{36}|AKIA[A-Z0-9]{16}'
git --literal-pathspecs grep --untracked -IlE $pattern -- $paths
if ($LASTEXITCODE -ne 1) { throw 'Inspect possible credentials or scan failure' }
```

Inspect all additions privately for literal values, logs, .env, keys, dumps, build trees, recordings, tool caches and generated assets. Pattern checks alone cannot prove absence. After explicit authorization only, continue in this session.

```powershell
git --literal-pathspecs add -- $paths
Confirm-ExitCode
git diff --cached --check
Confirm-ExitCode
git diff --cached --stat
git diff --cached
if (Compare-Object $paths @(git diff --cached --name-only) -CaseSensitive) { throw 'Staging differs' }
git grep --cached -IlE $pattern
if ($LASTEXITCODE -ne 1) { throw 'Review index scan' }
git commit -m "feat(d02): add secure managed-staging deployment composition"
Confirm-ExitCode
$sha=git rev-parse HEAD
git status --short
git push -u origin $branch
Confirm-ExitCode
$pr=gh pr create --base develop --head $branch --title "D02 managed staging" --body "Review D02 audit, V0027 and hosting gates. No deploy."
Confirm-ExitCode
gh pr checks $pr --watch
Confirm-ExitCode
gh pr view $pr --json headRefOid,reviewDecision,statusCheckRollup
```

At each PR inspect GitHub → Actions → Backend verification for the current head/merge candidate. Require frontend and verify success, no relevant skips, required reviews and no conflicts. Recheck after any update. Only the authorized maintainer executes each individual merge after approval, without auto-merge, admin overrides or branch deletion.

```powershell
gh pr merge $pr --merge --match-head-commit $sha
Confirm-ExitCode
git fetch origin
Confirm-ExitCode
$release=git rev-parse origin/develop
git diff --exit-code $sha $release
Confirm-ExitCode
$pr=gh pr create --base main --head develop --title "Release D02 managed staging" --body "Reviewed staging composition only. Deployment remains gated."
Confirm-ExitCode
gh pr checks $pr --watch
Confirm-ExitCode
gh pr view $pr --json headRefOid,reviewDecision,statusCheckRollup
```

Pause for independent release approval and the same checks. Stop on repository rules requiring a different merge method.

```powershell
gh pr merge $pr --merge --match-head-commit $release
Confirm-ExitCode
git fetch origin
Confirm-ExitCode
git diff --exit-code $sha origin/main
Confirm-ExitCode
git merge-base --is-ancestor origin/develop origin/main
Confirm-ExitCode
if (git status --porcelain) { throw 'Dirty tree' }
git switch main
Confirm-ExitCode
git merge --ff-only origin/main
Confirm-ExitCode
git switch develop
Confirm-ExitCode
git merge --ff-only origin/main
Confirm-ExitCode
git push origin develop
Confirm-ExitCode
git fetch origin
Confirm-ExitCode
git rev-parse main develop origin/main origin/develop backup/f15-recovery
git status -sb
```

First four hashes must match, recovery remains 79d9b493b90f5a422bd9cff6bf6aaa668a49774d. If protected, stop for a permitted maintainer fast-forward. Never force. Check final push jobs before recording approval. Actions is validation only.

## D03 — Neon Free PostgreSQL 17

### Retained verification

CP09R applies to the existing populated staging database only. Live operations require separate authorization after reviewed integration, passing required CI and approval of the exact released main commit. Keep application traffic and workers stopped. No role or database rename, recreation, grant change, password reset, proof rotation, repair or bootstrap. Use Windows PowerShell 5.1 from the repository root in a new private session without transcripts or inherited PG/MB settings. Stop at any failed command or unexpected result. Use Java 21 and PostgreSQL 17 client tools.

**1. Build and bind the endpoint.** From Neon → approved project → correct branch → Connect, turn pooling off and compare the direct hostname to the independent approval record. Never paste a connection string. Use an independently verified root PEM.

```powershell
$ErrorActionPreference='Stop'
function Confirm-D03Exit { if ($LASTEXITCODE -ne 0) { throw "D03 command failed ($LASTEXITCODE)" } }
$approved='<approved-main-full-sha>'
if ((git rev-parse HEAD) -cne $approved -or (git status --porcelain -uall)) { throw 'Source mismatch' }
Push-Location backend
try {
  .\mvnw.cmd -B -ntp -DskipTests package
  Confirm-D03Exit
} finally { Pop-Location }
Get-FileHash backend/target/mergebase.jar -Algorithm SHA256
$env:PGHOST='<direct-host-from-console>'
if ($env:PGHOST -cne '<approved-direct-host>' -or $env:PGHOST -notmatch '^ep-[a-z0-9-]+([.][a-z0-9-]+)+[.]neon[.]tech$' -or $env:PGHOST -match '-pooler') { throw 'Endpoint mismatch' }
$env:PGPORT='5432'
$env:PGSSLMODE='verify-full'
$env:PGSSLROOTCERT=(Resolve-Path -LiteralPath '<trusted-root-pem>').Path
psql -X -W -v ON_ERROR_STOP=1 -U mergebase_dev_owner -d mergebase_dev -c "SELECT current_database(),current_user,current_setting('server_version'),ssl FROM pg_stat_ssl WHERE pid=pg_backend_pid()"
Confirm-D03Exit
```

Require mergebase_dev, mergebase_dev_owner, PostgreSQL 17 and TLS true.

**2. Backup before proceeding.** Confirm owner-only access, adequate space and encryption at rest on a separate protected volume. Keep role definitions, database permissions, search paths, default privileges and the existing vault backup separately. A logical dump does not capture all cluster configuration. If no current trusted archive exists, obtain backup authorization and run the creation block. Do not overwrite an existing backup. Stop if owner access cannot read the full database.

```powershell
$dump=Join-Path '<encrypted-owner-only-directory>' ('staging-'+[guid]::NewGuid()+'.dump')
pg_dump -W -Fc -U mergebase_dev_owner -d mergebase_dev -f $dump
Confirm-D03Exit
Get-FileHash -LiteralPath $dump -Algorithm SHA256
```

Record the digest separately. For either archive verify freshness, origin and the independently recorded hash. Archive listing alone cannot prove restorability.

```powershell
$dump='<absolute-encrypted-archive-path>'
if ((Get-FileHash -LiteralPath $dump -Algorithm SHA256).Hash -ne '<trusted-sha256>') { throw 'Backup mismatch' }
pg_restore --list $dump | Out-Null
Confirm-D03Exit
```

**3. Inspect the live inventory in a read-only transaction.** Run SQL inside the interactive owner session. Require 55 physical tables including history and ingress_nonce, no test fixtures, correct ownership and 27 successful approved versions. Compare the original migration evidence and ensure there is no concurrent administrative operation.

```powershell
psql -X -W -v ON_ERROR_STOP=1 -U mergebase_dev_owner -d mergebase_dev
```

```sql
BEGIN READ ONLY;
SELECT current_database(),current_user,datdba::regrole FROM pg_database WHERE datname=current_database();
SELECT nspowner::regrole FROM pg_namespace WHERE nspname='mergebase';
SELECT relkind,relowner::regrole,count(*) FROM pg_class WHERE relnamespace='mergebase'::regnamespace GROUP BY 1,2;
SELECT proowner::regrole,prosecdef,count(*) FROM pg_proc WHERE pronamespace='mergebase'::regnamespace GROUP BY 1,2;
SELECT rolname,rolsuper,rolcreatedb,rolcreaterole,rolreplication,rolbypassrls,
  EXISTS(SELECT FROM pg_auth_members WHERE member=r.oid) AS member_of_other_role
  FROM pg_roles r WHERE rolname IN ('mergebase_dev_owner','mergebase_dev_app');
SELECT defaclobjtype,defaclacl FROM pg_default_acl WHERE defaclrole='mergebase_dev_owner'::regrole;
SELECT count(*) FROM pg_tables WHERE schemaname='mergebase';
SELECT rolname,rolsuper,rolcreatedb,rolcreaterole FROM pg_roles WHERE rolname='mergebase_bootstrap_admin';
SELECT roleid::regrole,admin_option,inherit_option,set_option FROM pg_auth_members
 WHERE member='mergebase_bootstrap_admin'::regrole;
SELECT version,checksum,success FROM mergebase.flyway_schema_history ORDER BY installed_rank;
ROLLBACK;
\q
```

For the owner and runtime role query require two principals with all displayed flags false. Check that PUBLIC has no default function execution. Compare against the approved artifact and original migration evidence. Do not proceed on unexplained discrepancies. Use the existing distinct proof values throughout. The owner process must never inherit MB_DB_PASSWORD.

**4. Validate the existing database.** Use the original vault values through masked prompts. The selector and migrate:staging authorize validation only. CP09R checks history and trusted resources without calling Flyway migrate. Zero is a verified outcome, never a guard after writes. Stop on missing, failed, changed, duplicate or pending versions. Future migrations need a separately reviewed release policy.

```powershell
function Read-D03PrivateValue([string]$Label) {
  $secure=Read-Host $Label -AsSecureString
  $ptr=[IntPtr]::Zero
  $bytes=$null
  try {
    $ptr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
    $value=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    try { $bytes=[Convert]::FromBase64String($value) } catch { throw 'Invalid private value format' }
    if ($bytes.Length -ne 32 -or [Convert]::ToBase64String($bytes) -cne $value) { throw 'Expected canonical 32-byte Base64' }
    return $value
  } finally {
    if ($null -ne $bytes) { [Array]::Clear($bytes,0,$bytes.Length) }
    if ($ptr -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
    $secure.Dispose()
    $value=$null
  }
}
$env:SPRING_PROFILES_ACTIVE='staging'
$env:MB_STAGE='staging'
$env:MB_DEPLOYMENT_MODE='managed-staging'
$env:MB_FINANCE_MODE='simulation'
$env:MB_DATABASE='mergebase_dev'
$env:MB_MANAGED_DB_IDENTITY='retained-bootstrap'
$env:MB_DB_HOST=$env:PGHOST
$env:MB_DB_PORT='5432'
$env:MB_DB_SSLMODE='verify-full'
$env:MB_DB_CA=$env:PGSSLROOTCERT
$env:MB_RELEASE_AUTHORIZATION="managed-staging:$env:PGHOST"
if (Test-Path Env:MB_DB_PASSWORD) { throw 'Use a clean migration session' }
try {
  $env:MB_MIGRATION_APPROVAL='migrate:staging'
  $env:MB_MIGRATION_PASSWORD=Read-D03PrivateValue 'Existing owner password'
  $env:MB_IDENTITY_PROOF=Read-D03PrivateValue 'Existing identity proof'
  $env:MB_OPERATOR_PROOF=Read-D03PrivateValue 'Existing operator proof'
  $result=java -Xmx224m -jar backend/target/mergebase.jar migrate
  Confirm-D03Exit
  if ($result -cnotcontains 'Migration validated. Applied 0') { throw 'Validation evidence missing' }
  Write-Output 'Retained validation confirmed, zero applied'
} finally {
  $env:MB_MIGRATION_APPROVAL=$null
  $env:MB_MIGRATION_PASSWORD=$null
  $env:MB_IDENTITY_PROOF=$null
  $env:MB_OPERATOR_PROOF=$null
  $result=$null
}
```

**5. Check runtime access and password format.** Use the same existing application password at both prompts. Never call the private helper without assignment or suppression. Close the shell afterwards because Java requires process-local plaintext and managed strings cannot be reliably erased.

```powershell
psql -X -W -v ON_ERROR_STOP=1 -v managed_database=mergebase_dev -U mergebase_dev_app -d mergebase_dev -f backend/database/verify.sql
Confirm-D03Exit
$null=Read-D03PrivateValue 'Existing runtime password'
Write-Output 'Runtime SQL and password format passed'
```

**6. Administrative custody.** Owner evidence reports mergebase_bootstrap_admin has CREATEROLE and CREATEDB without PostgreSQL superuser, inherits and can SET neon_superuser without ADMIN, has ADMIN on mergebase_dev_app without INHERIT or SET and lacks known ADMIN on mergebase_dev_owner. Compare to the read-only inventory. Keep this principal under separate administrative vault access with recovery authority preserved. Exclude it from runtime, Render, frontend, migration configuration and all application credential stores. No deletion, password reset, membership revocation, role rename, privilege escalation or ownership transfer is required. Provider-specific retirement remains unqualified and needs separate review.

**7. Close D03.** Record reviewed SHA and JAR digest, direct endpoint verification, TLS/version, encrypted backup digest, owner/ACL checks, Java validation with zero applied, runtime SQL result, format confirmation, custody and credential cleanup. Record no private values. Hand off the same database variables including the selector to the Render process table below. Supply MB_DB_PASSWORD and both existing proofs only through approved protected runtime settings. Never include owner password or migration approval. Full Spring, ingress, GitHub, resource and live recovery checks belong to later hosted qualification. D03 does not depend on Render availability.

Restore only after explicit authorization to a fresh fenced target with matching roles, database-level permissions and settings. Prove restore authority and retain owners and ACLs. Repeat validation and D10 signer fencing, new key versions, replay rejection and reconciliation before reopening. Never assume a hosted recovery guarantee.

### Separate fresh bootstrap only

No fresh provisioning is part of D03. Only for a separately approved empty project follow the historical fresh provisioning section of [database notes](D02_DATABASE_AND_RECOVERY.md). The initial operation omits the selector, requires bootstrap:mergebase_dev and the empty schema, and applies 27. Never reuse bootstrap for existing staging. Canonical staging and controlled deployments keep their existing distinct identities.

## D04 — Accounts and names

Dashboard labels and plans can change. For **every** step verify ₹0, no billing method, no usage upgrades or paid add-ons, record remaining allowances before use and stop on any uncertainty. Even failed uploads/builds can consume quotas. Require MFA, owner-only access, password manager and private recovery codes. Never share passwords, tokens, environment dumps or private keys in chat, shell arguments, tickets or Git.

1. Owner opens [Netlify signup](https://app.netlify.com/signup), chooses credit-based Free and checks Team → Billing & usage for the [hard cap](https://docs.netlify.com/manage/billing/billing-for-credit-based-plans/credit-based-pricing-plans/). Team settings → [Project visibility](https://docs.netlify.com/manage/security/secure-access-to-sites/project-visibility/) → Private as default before creation. Confirm deployed website restricted to team owner. Stop if only repository/dashboard privacy is offered. Account credentials only.
2. Projects → Add new project. Create empty unlinked participant and staff shells. If UI requires upload, use authorized [createSite](https://open-api.netlify.com/) POST https://api.netlify.com/api/v1/<team-slug>/sites with empty JSON under verified private default using a short-lived masked bearer in a trusted client. Otherwise pause. No Git, builds, hooks, agents, previews or collaborators. Record Project configuration → General → Project ID and assigned primary HTTPS .netlify.app URL per site. Verify visibility on each. No app secrets. Reserve Render URL at D06 only.
3. **Canary gate before application work.** After separate disposable experiment permission use another empty private project. On a clean credential-free machine create index.html with a random public test marker and a ZIP containing only index.js at root with the following handler. Replace EXPECTED with the SHA-256 hex of a fresh random disposable canary generated offline. Do not embed its value.

```js
exports.handler = async () => ({
  statusCode: require("node:crypto").createHash("sha256")
    .update(process.env.PROBE || "").digest("hex") === "EXPECTED" ? 204 : 403,
  headers: { "Cache-Control": "no-store" }, body: ""
})
```

4. Inspect files, decompressed ZIP and logs for the canary. Transfer hashes and sealed bytes to an isolated trusted uploader. Use the [deploy API](https://docs.netlify.com/api-and-cli-guides/api-guides/get-started-with-api/) with [deployFiles.environment](https://open-api.netlify.com/) from @netlify/open-api 3.2.0. Use an in-memory HTTPS client only, no redirects, debug logs, body persistence, shell arguments, bundling or subprocesses. Collect token and canary via masked prompts. Bearer to api.netlify.com only. POST /api/v1/sites/<id>/deploys JSON with files {"/index.html":"<SHA1>"}, functions {"probe":"<ZIP SHA256>"}, environment [{"key":"PROBE","value":"<in-memory canary>","is_secret":true,"scopes":["functions"]}]. Use provider protocol hashes plus independent SHA-256 inventory. Check site and deploy ID, suppress raw responses. For requested digests only PUT raw bytes as application/octet-stream to /api/v1/deploys/<id>/files/index.html and /api/v1/deploys/<id>/functions/probe?runtime=js respectively. Poll GET /api/v1/deploys/<id> until ready or fail on error/timeout. Stop if API shape, plan support or secret redaction differs.
5. Owner login must see marker and 204 at /.netlify/functions/probe. Signed-out clients must see neither across primary, immutable, aliases, assets and direct function URLs. Repeat without environment on a fresh deploy and expect owner 403. Check no build ran, no inheritance, no secret in logs, responses, downloads or other sites. Revoke token, retire probe and restrict old URLs. Any failure blocks application uploads. Success still requires an independently reviewed digest uploader preserving complete OpenNext functions, config, routes, headers, blobs and edge assets against a harmless dynamic fixture. Prove exact upload hashes and private paths. Static ZIP and [CLI --no-build](https://cli.netlify.com/commands/deploy/) alone are insufficient. Never use --secret-env with signing keys.

If this fails assess [Cloudflare Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/) separately. Require compatible OpenNext on exact Next version, separate [secret bindings](https://developers.cloudflare.com/workers/configuration/secrets/), Ed25519 interoperability, verified server HTTPS, stream and cookie parity, Access on all workers.dev and preview URLs, Free bundle limits and [10 ms CPU / 128 MB](https://developers.cloudflare.com/workers/platform/limits/). No port authorized. Vercel excluded until eligibility proven.

## D05 — GitHub registrations

Owner account → Settings → Developer settings. Use isolated staging registrations and owner-controlled test repositories. Check Free and Actions allowances. No Actions secrets for deployment.

- [OAuth Apps](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app) → New OAuth App → MergeBase staging participant → homepage exact participant origin → callback `<participant-origin>/api/v1/oauth/callback`. Disable device flow, leave scope empty. Register, save client ID and generate client secret into vault. D09 must prove state rejection, callback through private gate, session renewal and logout. On mismatch disable access, revoke token and investigate. Never broaden scopes.
- [GitHub Apps](https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app) → New GitHub App → unique mergebase-staging-<suffix>, same homepage, account only, no OAuth flow or setup redirect. Leave webhook inactive until D06 assigns URL. Repository permissions read only for metadata, issues, pull requests, checks and commit statuses. No organization or user permissions. Select repository and issues events and verify installation and installation_repositories deliveries. Keep sync token restricted to metadata and issues. Record numeric App ID. Generate private key directly to protected encrypted directory. In private shell convert RSA ≥2048 using `openssl pkcs8 -topk8 -nocrypt -in <protected.pem> -outform DER -out <protected.der>`. Use vault binary-to-standard-Base64 without console output.
- On receiving Render origin, Edit → Webhook → `<api-origin>/api/v1/hooks/github`, JSON, SSL verification on. Generate Base64 text from 24 random bytes (32 printable ASCII characters). Enter that **text** as GitHub secret. MB_GH_HOOK_KEYS is standard Base64 of those 32 ASCII bytes, with no newline. Decode once and compare privately with original text. HMAC authenticates exact raw bytes. Keep AES routing keys independent. Activate for verification after health. Treat initial ping separately.
- Install App → Only select repositories → disposable public repo. Require current company owner, approved internal single-use state, matching GitHub owner and independent admin proof before binding. If unavailable leave unbound. Verify selected public sync, remove access and confirm grant invalidation and stale refresh denial. For cold failure use Advanced → Recent deliveries, check ID, status and durable receipt without exporting body. After recovery use [Redeliver](https://docs.github.com/en/webhooks/testing-and-troubleshooting-webhooks/redelivering-webhooks) once, verify deduplication and quarantine conflicts. Never forge deliveries.

Prepare pins **before D06 configuration**. On a separate offline workstation inside an encrypted owner-only volume use OpenSSL once per realm with a different basename. `openssl genpkey -algorithm ED25519 -outform DER -out participant.pk8` then `openssl pkey -inform DER -in participant.pk8 -pubout -outform DER -out participant.spki`. Verify matching public keys independently. Vault private PKCS8 and public SPKI as separate standard Base64 values. Pin public SPKI only on Render with unique version per key. Staff secret remains offline. No clipboard history, plaintext output or shared storage.

## D06 — Render Free

Only after deployment gates and explicit permission. [Render](https://render.com/docs/web-services) → sign up → New → Web Service → GitHub → grant only this repository. Verify approved main SHA and freeze changes during creation. Select Free, nearby region, Docker, root backend, context `.`, Dockerfile `./Dockerfile.managed`, no build/start overrides or disks, Auto-Deploy Off, no previews, health path /healthz. If no ability to restrict builds, stop. Record the generated onrender.com origin. Creation can trigger deployment immediately. If the hostname is unknown, first create without any credentials or configuration, expect startup rejection and no listener, then complete D05 settings. Stop if a hostname cannot be allocated safely. No running API is needed for registration.

Review [Docker build argument exposure](https://render.com/docs/docker). Require approved immutable source, no secret-consuming ARG, log, cache, build export or untrusted builds. Stop if isolation cannot be verified. Review base digests and scan image. In Environment → Secret Files add verified public root as db-ca.pem, path /etc/secrets/db-ca.pem readable by UID 10001. Environment → Add variables → Save only. Use vault transfer. Select [Manual Deploy → Deploy a specific commit](https://render.com/docs/deploys) with approved full SHA. Check Events and Logs privately. Never include request bodies, OAuth codes, proofs or credentials in logs.

### Render process inputs

Only managed staging. All required unless marked optional. Startup should reject missing or invalid values. Do not rely on startup to establish provider ownership, quota or actual network isolation. Supply private values through protected provider configuration and review access to build jobs first. Use a CSPRNG through an approved secret manager. Generate independent values and never print or commit them.

| Names | Value and source | Sensitive |
| --- | --- | --- |
| SPRING_PROFILES_ACTIVE, MB_STAGE | staging, set by image | No |
| MB_DEPLOYMENT_MODE, MB_FINANCE_MODE | managed-staging and simulation, set by image | No |
| PORT | Render numeric port, 4–5 digits up to 65535 | No |
| MB_DATABASE, MB_DB_HOST, MB_DB_PORT, MB_DB_SSLMODE | mergebase_dev, approved direct Neon DNS name, 5432, verify-full | No |
| MB_MANAGED_DB_IDENTITY | retained-bootstrap for this staging project only. Omit for canonical mergebase_staging and every other environment | No |
| MB_DB_CA | Absolute trusted PEM CA certificate file from reviewed trust store | No |
| MB_RELEASE_AUTHORIZATION | managed-staging followed by colon and exact DB hostname | No |
| MB_DB_PASSWORD, MB_IDENTITY_PROOF, MB_OPERATOR_PROOF | Separate 32-byte Base64 secrets from bootstrap | Yes |
| MB_COMPANY_CURSOR_KEY | New independent 32-byte Base64 cursor key | Yes |
| MB_PARTICIPANT_ORIGIN, MB_FRONTEND_ORIGIN | Same exact assigned participant HTTPS origin without trailing slash | No |
| MB_STAFF_ORIGIN, MB_API_ORIGIN | Separate exact staff and Render HTTPS origins | No |
| MB_PARTICIPANT_SITE_ID, MB_STAFF_SITE_ID | Distinct assigned lowercase IDs up to 64 characters | No |
| MB_PARTICIPANT_KEYS, MB_STAFF_KEYS | One or two comma-separated version:Base64-SPKI Ed25519 pins per site, no reuse | Public trust anchors |
| MB_STAFF_ENABLED | false, omit issuer and staff gateway key | No |
| MB_GITHUB_ENABLED, MB_GH_APP_ENABLED | true only after registration | No |
| MB_GITHUB_CLIENT_ID, MB_GITHUB_REDIRECT | OAuth client ID and exact callback above | No |
| MB_GITHUB_SCOPE | Optional, empty only | No |
| MB_GITHUB_CLIENT_SECRET | OAuth app secret, 20–256 printable characters | Yes |
| MB_GH_APP_ID | GitHub numeric App ID | No |
| MB_GH_PRIVATE_KEY | GitHub App RSA private key in PKCS8 DER standard Base64, at least 2048 bits | Yes |
| MB_GH_HOOK_KEYS | One or two comma-separated Base64 webhook keys | Yes |
| MB_GH_ROUTE_KEYS | Comma-separated positive integer version:Base64 values, unique 32-byte AES keys | Yes |
| MERGEBASE_NOTIFICATIONS_SCHEDULED, MERGEBASE_COMPETITION_SCHEDULED, MERGEBASE_REPUTATION_SCHEDULED | true for each existing worker | No |
| MB_LOG_LEVEL | Optional INFO only | No |

Never set MB_MIGRATION_PASSWORD or MB_MIGRATION_APPROVAL on the service. No MB_DOMAIN, MB_BIND_ADDRESS, MB_PORT, synthetic adapters, TLS exceptions or local profile overrides. Frontend and migration-only variables are in D03 and D07.

Java 21 binds 0.0.0.0 on PORT. Pool 0–4 direct connections, 16 Tomcat threads, 64 connections. Three in-process minute schedules, no extra worker. Verify 204 empty GET /healthz then signed readiness separately. Require denial of unsigned session and management routes. Inspect after cold boot for failed validation and log exposure.

### 512 MB gate

On a separate approved Linux builder from backend run `docker build -f Dockerfile.managed -t mergebase-d02:review .`. On a private disposable runner with isolated staging inputs use `docker run -d --name mb-limit --memory=512m --memory-swap=512m --cpus=0.1 --env-file <protected-runtime-file> --mount type=bind,src=<absolute-ca>,dst=/etc/secrets/db-ca.pem,readonly -p 127.0.0.1:18080:10000 mergebase-d02:review` with PORT=10000. Restrict Docker access. No secrets in image. Use equivalent current Free CPU if different.

1. Sample `docker stats --no-stream mb-limit` and `docker exec mb-limit sh -c 'grep -E "VmRSS|VmHWM" /proc/1/status && cat /sys/fs/cgroup/memory.current /sys/fs/cgroup/memory.peak'` each second from process start through idle, load and recovery. Record cold time to 204 and first authenticated read. For separate diagnostics only repeat with JVM unified GC logging via JAVA_TOOL_OPTIONS=-Xlog:gc to private logs. Record pauses, post-GC floor and growth. Heap cap 224 MiB excludes native allocations.
2. Drive 1, 4 then 8 concurrent authorized session and discovery reads for one minute each with fresh proofs. Include a genuine test issue webhook and confirm one projection and outbox catch-up over two scheduler cycles. Rehearse disconnected database on isolated fixture, require denial then reconnect, preserved nonce and no duplicate effect. Send `docker stop --time 30 mb-limit` during work. Check graceful exit, restart, pending work and deadlines.
3. Repeat hosted using Render Metrics, Events, sanitized Logs and Neon Monitoring. Let service idle to real suspension without keepalive, wake, check DB reconnection, callbacks, redelivery and worker recovery. Measure startup, peak memory, CPU, latency, GC and graceful redeploy. Record provider sampling gaps. Stop for absent peak evidence, OOM, sustained growth, no headroom below provider cap, timeouts, lost/duplicated work or missing recovery. Local RSS cannot certify hosted RSS.

## D07 — Participant Netlify

Use Windows Node 24.14.1, pnpm 11.25.0, Next 16.5.1 from the frozen frontend lockfile, netlify-cli 27.33.0 and @netlify/plugin-nextjs 5.16.14. The latter is the Netlify OpenNext adapter. No separate OpenNext install. Run from repository root. In an empty temporary directory outside the repository with a clean profile and no account, npm or application credentials, install only the two provider tools. Keep the generated package-lock.json for npm ci on repeats.

```powershell
$tools = Join-Path $env:TEMP ("mergebase-tools-" + [guid]::NewGuid())
New-Item -ItemType Directory -Path $tools
npm.cmd install --prefix $tools --save-exact --ignore-scripts --no-fund --no-audit netlify-cli@27.33.0 @netlify/plugin-nextjs@5.16.14
$pnpm = "$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/pnpm/bin/pnpm.cjs"
$store = "$env:LOCALAPPDATA/pnpm/store"
$env:D02_APPROVED_SHA='<approved-main-40-hex>'
$ids='<absolute-external-identities.json>'
if ((git rev-parse HEAD) -ne $env:D02_APPROVED_SHA -or (git status --porcelain -uall)) { throw 'Wrong source' }
node scripts/d02-build.mjs $tools $pnpm $store participant $ids --check
if ($LASTEXITCODE) { throw 'Invalid configuration' }
node scripts/d02-build.mjs $tools $pnpm $store participant $ids
if ($LASTEXITCODE) { throw 'Packaging failed' }
powershell -NoProfile -File scripts/d02-inspect.ps1 -Build '<emitted-build-directory>' -InventorySHA256 '<recorded-sha256>'
if ($LASTEXITCODE) { throw 'Integrity failure' }
```

Check node and pnpm versions, npm exit code, temporary lockfile digest and advisories before building. Use actual pnpm.cjs and store paths if Codex runtime absent. External UTF-8 JSON contains only `{"participant":{"id":"<id1>","origin":"https://<primary1>.netlify.app"},"staff":{"id":"<id2>","origin":"https://<primary2>.netlify.app"}}`. Require distinct lowercase alphanumeric/hyphen IDs up to 64 characters. Never omit file, upload synthetic builds or edit artifacts. Verify inventory revision, site, realm, both origins, handler ZIP, browser files, no private values and complete adapter assets. Separate homes and caches per build. Minimum free reserve 5 GiB.

| Destination | Required non-secret inputs | Secret |
| --- | --- | --- |
| Local launcher | D02_APPROVED_SHA from approved release, JSON as above | None |
| Build only, generated by launcher | NEXT_PUBLIC_MB_APP and NEXT_PUBLIC_MB_STAFF assigned origins, SITE_ID and URL for current site, MB_BOUNDED_BUILD=1, CI=true, NETLIFY_CLI_TELEMETRY_DISABLED=1, NEXT_TELEMETRY_DISABLED=1, NODE_OPTIONS=--max-old-space-size=2048 | None |
| Build and function | MB_STAGE=staging, MB_DEPLOYMENT_MODE=managed-staging, MB_FINANCE_MODE=simulation, MB_FRONTEND_REALM=participant or staff, MB_SITE_ID=current exact ID, CONTEXT=production (provider context when present) | None |
| Node 24 function only | NODE_ENV=production, MB_PARTICIPANT_ORIGIN and MB_STAFF_ORIGIN identical to build values, MB_API_ORIGIN exact Render HTTPS origin, MB_KEY_VERSION unique lowercase alphanumeric/hyphen up to 32 starting alphanumeric | MB_SIGNING_KEY independent Base64 PKCS8 for this site only |

Require D04 proof, signed-off uploader and explicit upload permission. Use verified D04 digest protocol with full reviewed adapter metadata and function-only deploy environment. Secret goes directly from vault into uploader memory after packaging. No shared site settings, hosted builds, repo links, deployment previews, draft links, browser secrets or CLI secret flags. Verify deployed inventory and exact host against project ID. Stop if any metadata or runtime setting cannot be preserved. No safe application upload command exists yet.

## D08 — Staff deferred

Obtain explicit deferral and keep second site empty/private. Distinct origin, ID and offline public pin remain required. Verify MB_STAFF_ENABLED=false and staff route denial. No gateway credentials or paid service. Independent gateway, verified operator provisioning, signed phishing-resistant MFA and separate future approval required before activation.

## D09 — Hosted checks

Owner only, disposable staging identities and private browser profile. Use Netlify deploy details, Render Events, GitHub delivery status and Neon monitoring. Each request consumes quota. Retain redacted status, timings, build IDs and evidence hashes only.

- Probe signed out and signed in across primary, preview, immutable, old, direct function and API hosts. Require private access and exact origin, deny aliases, forwarded-host spoofing, malformed paths, duplicate proof headers, wrong site, altered session/body, clock skew and cross-realm attempts. Verify 204-only liveness and inaccessible management. Confirm no cache hits or shared data across sessions, no-store on protected responses, independent Secure host-only cookies, multiple Set-Cookie and CSRF enforcement.
- Repeat signed synthetic harmless read on two instances or successive processes. Require one admission, duplicate denial through restart, fail closed on DB outage and no retry of ambiguous writes. Check nonce backlog and restoration exercise. Confirm private OAuth round trip, logout, invalid state rejection and webhook revocation per D05. Test responsive keyboard navigation, F15 motion and reduced motion, loading/errors, marketplace, learning and workspace isolation. Require clear simulated labels and denial of staff and proof-dependent financial actions.
- Stop and fence on any discrepancy. Verify logs exclude credentials and sensitive requests. Require D06 resource evidence and quota headroom before acceptance.

## D10 — Restricted acceptance and rollback

Owner records approval, exact SHA, image and site digests, database validation, private access evidence, capability restrictions, quota headroom and rollback drill. No new credentials or payments. Only owner testing, no production, public launch or uptime commitment.

| Capability | Earliest availability inside private staging |
| --- | --- |
| Public landing content, marketplace discovery, learning | After deployment for anonymous application reads inside owner gate |
| Participant authentication, onboarding | After GitHub integration and successful callback |
| Practice, hunter workspace, reputation, notifications | After hosted qualification with eligible account and projections |
| Funder, maintainer, company workspaces | Restricted to qualified roles and existing grants |
| Repository integration | After GitHub integration, selected public repositories and verified authority |
| Staff administration | Unavailable pending independent authority |
| Funding simulation | Restricted to simulated paths with all required proofs |
| Settlement simulation, financial authorization | Unavailable pending independent authority |

Monitor Netlify Team → Billing & usage across all projects, [Render](https://render.com/docs/free) workspace usage and [Neon](https://neon.com/docs/introduction/plans) project usage daily during qualification. Verify current credit, request, bandwidth, instance-hour, build-minute, compute, connection, storage and restore limits in actual accounts. Use lower of approved budget and enforced free limits. Pause before exhaustion. No keepalives. Minute schedules can keep Neon awake. Check outbox age, delayed deadlines, receipts, nonce growth, logs and backup health after wake.

On incident suspend sites and service, fence database and webhook processing, preserve evidence, revoke compromised trust. For routine rotation install second verifier pin first, deploy fresh signed-off artifact with fresh version, drain, remove prior pin and prove old URLs fail. For restore revoke **both realms' entire prior pin sets before reopening**, invalidate old deployments, restore offline, validate grants and migration checksums, issue fresh keys and versions, reject previously captured proof even with nonce absent and prove new admission. Reconcile audit, receipts, outstanding obligations and outbox before reopening. Never blindly retry financial operations. Rebuild compatible prior code with current keys against V0027 only. No migration downgrade, snapshot deploy with revoked secrets or automatic reopening.
