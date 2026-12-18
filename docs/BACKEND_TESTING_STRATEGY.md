# Verification plan for B-series delivery

## Reproduce F17 design checks

Run from the repository root in PowerShell with Node 24 (tested 24.22.1), npm 11 (tested 11.11.0) and pnpm 11.25.0 on PATH. Install the frozen frontend packages for TypeScript if absent. No backend application, database daemon or existing coverage directory is required. Use a new private temporary directory for the validators.

```powershell
pnpm --dir frontend install --frozen-lockfile --ignore-scripts
node architecture/verify.mjs
if ($LASTEXITCODE) { throw "Architecture mismatch" }
$toolsDir = Join-Path ([IO.Path]::GetTempPath()) ("mergebase-f17-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $toolsDir -ErrorAction Stop | Out-Null
npm.cmd install --prefix $toolsDir --no-save --ignore-scripts --no-audit --no-fund @electric-sql/pglite@0.6.3 mermaid@13.0.0 @redocly/cli@2.97.0
if ($LASTEXITCODE) { throw "Validator installation failed" }
& "$toolsDir/node_modules/.bin/redocly.cmd" lint --extends minimal contracts/openapi/mergebase.json
if ($LASTEXITCODE) { throw "OpenAPI lint failed" }
node architecture/check-drafts.mjs $toolsDir
if ($LASTEXITCODE) { throw "Draft verification failed" }
git diff --check
```

Expected counts are 14 modules, 18 gates, 81 foreign keys, 72 edges, 14 interfaces, 85 members (67 mapped and 18 local), 186 TS paths, 53 tables, 73 operations, 32 policies and 28 event types. OpenAPI must pass. The draft checker asserts catalog counts, four partial unique indexes, 11 rejected writes and 24 parsed diagrams. To render a diagram use the temporary mermaid.cmd with render, the .mmd path and --format svg. Keep output outside source paths.

Initial downloads require registry access. Offline npm and pnpm installs require separately populated caches. Exact direct tool versions are pinned here, transitive versions are not locked by this temporary installation. Run each command as a required clean CI step and retain validation logs outside Git. On Linux invoke the corresponding binaries without .cmd. Review any inventory drift before intentionally regenerating with --inventory. Delete only the newly created temporary tools directory after verifying its full path and random name, or dispose of the CI runner. Never remove a shared cache or frontend dependencies during cleanup.

BP36. These are future acceptance tests. No backend implementation or production certification exists.

|Layer|Fixture and assertion|
|---|---|
|Domain|Jupiter parameterized tests for 9/10/150/151 title lengths, 2499/2500/500000/500001 cents, half-cent rounding, slot counts, exact expiry boundaries, allowed transitions and each forbidden actor. Fixed clocks, immutable fixture versions.|
|Application|Mockito only at external ports. Assert a denied command cannot write success, publish a notice or dispatch a payment. Simulate ambiguous transport and identity revocation.|
|MVC and security|Validate request schemas, status, headers, redaction and session filters including malicious inputs. For every policy test eligible, no cookie, wrong role, other owner, revoked scope and stale revision.|
|Integration|Real PostgreSQL via Testcontainers, no in-memory SQL substitute for locks. Empty and N−1 migration, restore and backfill retry. Verify indexes, deferred constraints and restricted DML privileges.|
|Contention|Two independent connections and barrier before commit. Repeat reversed order for issue activation, final claim slot, queue expiry, duplicate revision, resolution, settlement, refund and provider callbacks. Query actual durable counts, balances, command receipts and outbox after both finish.|
|Provider|Synthetic raw signed delivery, changed bytes, replayed key, wrong installation, missing pages, rate limit, out-of-order snapshots and lost acknowledgement. Test crash before and after consumer commit.|
|Contracts|Lint OpenAPI, validate examples, diff previous release, type-check generated adapters and run shared fixtures against mock and sandbox. Exercise malformed success and no-fallback paths.|
|Journey|Run [A–J](CROSS_DOMAIN_INTEGRATION_ARCHITECTURE.md) across real transaction boundaries with synthetic users. Repeat frontend Node, production HTTP and browser matrices after each adapter swap.|
|Operational|Restore rehearsal, secret rotation, incident freeze, log redaction, CSP compatibility, Firefox and real-device keyboard and screen-reader checks before launch.|

CI blocks on any changed protected invariant, unsupported migration, unapproved schema break, source drift or failed negative authorization case. Quarantine unstable harness timing with ownership and repeated isolated evidence. Never suppress assertions to obtain a pass.
