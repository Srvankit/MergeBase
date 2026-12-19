# B00 final engineering audit

19 December 2026 · **Passed with documented limitations** for local foundation integration. Production remains disabled. B01 requires separate authorization.

## Scope and decisions

The incoming feature/b00-backend-foundation checkout at 6c5a26a tracked origin at zero divergence. Four modifications and 42 additions were unstaged. Git object verification passed, F00–F17 and backup/f15-recovery (79d9b49) were intact and no operation was in progress. The final 50-file inventory in the [implementation report](B00_IMPLEMENTATION_REPORT.md) adds this audit, database/verify.sql and two negative test fixtures. No frontend, architecture or canonical contract changes.

Medium findings resolved included partial role creation on name conflicts, incomplete database privilege checks, mixed credential environments and inherited libpq connection overrides. A redirected PowerShell error interrupted cleanup during an audit preflight syntax failure. Piping the server's inherited output also stalled an intermediate run. Both new instances were stopped explicitly during troubleshooting. Corrected SQL quoting, removed the pipe and allowed the child to finish before propagating failures. The final run shut down normally. Low findings resolved included weak transaction assertions, missing negative architecture tests, missing-test build safeguards and limited request isolation coverage. No open critical or high defect identified within B00 scope.

## Acceptance evidence

| Gate | Result and limits |
| --- | --- |
| BA01 | Resolved tree matched the [version inventory](B00_IMPLEMENTATION_REPORT.md). No snapshot or prerelease found. Wrapper ZIP SHA-256 matched. OSV batch lookup returned no matches for 124 Maven coordinates. This excludes plugins, host software and images. |
| BA02 | Windows wrapper clean package and native-it verify passed. Enforcer, compiler release 21, both test reports and missing-test guards checked. Unix wrapper passed Git Bash syntax only. |
| BA03 | Fourteen documented boundaries, one JVM and technical foundation. No product handlers or entities. |
| BA04 | ArchUnit imported production classes including Database and excluded test classes. Isolated test imports caught a cycle, cross-owner access and controller persistence dependency. Future domain exports require rule review. |
| BA05 | Invalid profiles, missing and mixed credentials and an invalid port rejected. Production migration exited 1. Deployment configuration and privileges require later approval. |
| BA06 | Installed 17.10 binaries, isolated loopback SCRAM, JDBC, real transaction state before and after rollback. Packaged local startup against an unavailable port exited 1 without printing its synthetic password. |
| BA07 | Both app identities passed verify.sql for schema, role attributes, memberships, public schema isolation, history restrictions and cross-environment CONNECT denial. Future owner functions lose default PUBLIC execution. |
| BA08 | Database and role names derived from a single profile. NativeIT insists on test. PGHOSTADDR override rejected before startup. No destructive fixtures. |
| BA09 | Separate owners applied V0001 once per database and zero on repeat. Flyway validated checksums with clean disabled. Hibernate validate only. No intentional checksum corruption. |
| BA10 | Seven retained clusters checked below. No temporary listener or PID file remained. |
| BA11 | [Persistent instructions](../backend/README.md) reviewed. Owner and administrator gate pending. Service 5432 received readiness checks only. |
| BA12 | Runtime default 3, test 2, minimum idle 0, timeout 3000 ms, validation 1000 ms. Two migration connections address the observed one-slot timeout. Pool closure and restart passed. |
| BA13 | Real HTTP 401 for anonymous platform, root and restricted management paths. No basic challenge. Security headers inspected and nosniff asserted. |
| BA14 | Allowed exact local origin and POST preflight without credentials. Rejected unrelated host, DELETE and Authorization header. CSRF rejected unsafe POST. B02 must review session, cookie and token policy. |
| BA15 | Three probes returned 200. Closed pool yielded readiness 503 while liveness stayed 200. Health details, env, configprops, mappings and dumps restricted. |
| BA16 | HTTP 401/403 and MockMvc 400/404/405/500/503 checked for problem media type, codes and correlation. Health 503 is a probe response. No authenticated authorization claim. |
| BA17 | MockMvc valid, blank and malformed input passed. Unknown-property rejection configured, no public validation endpoint. |
| BA18 | UUID propagation, 37-character replacement, CRLF rejection, sequential isolation, MDC cleanup and synthetic cookie and bearer log checks passed. Async propagation deferred. |
| BA19 | Redocly minimal lint passed both documents. Three operational GETs. Canonical 73 operations, 62 paths, 94 schemas and 32 policies preserved. F17 verifier, 11 invalid draft cases and 24 diagrams passed. |
| BA20 | Incoming 4 unit, 1 architecture and 6 integration tests. Final XML reports show 5, 3 and 7 respectively, 15 passed with zero failures, errors or skips. |
| BA21 | Windows readiness from backend directory, missing binary with spaces, negative environment, startup failure, integration and live health checked. Package and migrations executed via wrapper and JAR. Interactive persistent workflow remains unexecuted. |
| BA22 | SnakeYAML parsed triggers, read-only permissions and six steps. Git Bash parsed the database step. Hosted build, cache and CI container remain pending. |
| BA23 | Inspected Java 21 recipe, numeric non-root user, JAR-only build inputs and loopback constraints. Base image tag remains mutable. No Docker or Testcontainers execution. |
| BA24 | Node 603/603 including A–J, zero skipped. No frontend files changed. Prior browser and frontend production build results were not rerun. |
| BA25 | Changed-file credential and artifact review, ignore rules and whitespace checks. SQL password references are psql variables. No real credential found. |
| BA26 | Host samples 842 MB free initially, 573 MB during integration and 980 MB later. Disk samples 35.16 and 39.00 GB free. Host fluctuations do not measure process peaks. Clean package 11.626 s and Maven verify 21.259 s. Sequential execution. |
| BA27 | Consent, funding, FIFO, financial controls, reputation, visibility, tenancy, administrative separation and persistence rules remain in the approved contracts and simulated frontend. No business mutations added. |
| BA28 | Transaction and restricted persistence prerequisites available. B01 must separately prove atomic receipts, uniqueness under races, redaction, rollback, replay and outbox delivery. |
| BA29 | Updated both READMEs, development status, changelog and implementation evidence. |
| BA30 | Local acceptance only. Verify staged tree identity, ancestry and clean status against the final Git record. No remote operation. |

## Retained native clusters

Each directory is the literal prefix mergebase- followed by the listed UUID under the current user's TEMP folder. Sizes are file bytes. The first four predate this audit. The last three are the failed preflight, stalled output experiment and successful verification. All seven bootstrap files were absent, all ports were free and server logs and postmaster options showed no plaintext credential markers. Database files contain role verifiers and must remain private.

| UUID | Port | Bytes |
| --- | ---: | ---: |
| 5390e944-f0ac-47a3-9ec5-7cb86bd8ffaa | 60208 | 57460988 |
| 8f29e1f9-c23f-4496-a766-3149f1427168 | 64420 | 57587689 |
| e160a959-b190-48e7-b16c-4fb81444a082 | 58971 | 57587692 |
| ffc1545f-3c75-4286-abfd-dcf838b257e7 | 51116 | 57587682 |
| 8b27859a-ded3-4d4b-9292-d8cc690c7cb9 | 62401 | 41287249 |
| 1eaabd96-0af0-4378-a45f-8641cd626a85 | 54583 | 41094556 |
| 3df2f6ac-7407-4df6-845d-d493fca05527 | 60001 | 57659723 |

Optional owner cleanup, never automatic. For one approved row at a time open the exact folder in Explorer. Confirm it is an ordinary directory immediately under TEMP, with no junctions or links, and inspect server.log and data/postmaster.opts for the matching port. For example, for the last row run the following read-only check.

```powershell
& 'C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe' status -D "$env:TEMP\mergebase-3df2f6ac-7407-4df6-845d-d493fca05527\data"
```

Require an explicit no-server-running result, absent data/postmaster.pid and an unused matching port. If anything differs, stop. After separate owner approval move only that reviewed UUID folder to the Recycle Bin. Do not select its parent or use a wildcard. No data directories were deleted.

## Outstanding gates

[PostgreSQL 17 security notices](https://www.postgresql.org/support/security/17/) include fixes after 17.10. The installed software was mandated for disposable verification. Arrange supported patching before persistent or shared operation. No host upgrade or shared service change was authorized. Production requires managed credentials, identity and authorization, network controls, restore tests and capacity work. Hosted CI and container portability remain unverified.
