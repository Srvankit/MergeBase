# D03-CP08 · Neon retained identity

Baseline f59a8da976a9f385e55d16150a1d141261c597bf on feature/d03-neon-staging-compatibility. D03-CP07 D1–D4 approved retaining the isolated staging database because the bootstrap administrator lacks confirmed ADMIN on the migration owner. Database rename authority was also unqualified. The owner reports Neon PostgreSQL 17.12, 27 applied migrations and SQL verifier exit 0. No independent hosted inspection or live changes.

## CP09R · final correction and re-audit

CP09 found ordinary retained approval could reach migrate on an empty database. Database.java now initializes retained migration connections with default_transaction_read_only on. The launcher checks exact database, schema and history ownership, ranks, successful SQL versions 0001–0027, script resources and non-null checksums. Flyway validates the trusted resources and checks for pending or extra migrations. Only after those checks does it report zero applied and return without calling migrate. Future migrations require a separately reviewed policy. Release.java from CP08 is unchanged in CP09R. Bootstrap, local, test, canonical staging and controlled releases keep their migration paths.

### Final evidence

Windows PostgreSQL 17.10 loopback, Java 21, Node 24. From the source-matched temporary backend run `.\mvnw.cmd -o -B -ntp package` (72/72 including five ReleaseTest and one ManagedSignatureTest). In the temporary tree `powershell -NoProfile -File scripts/verify-cp09r.ps1 -Ingress` ran the existing isolated native harness with an additional `.\mvnw.cmd -o -B -ntp -Pnative-it "-DargLine=-Xmx256m -XX:ActiveProcessorCount=2" "-Dit.test=NativeIT" failsafe:integration-test failsafe:verify` before the ingress branch. Passed NativeIT 8/8 and ingress 4/4. A first outer PowerShell wrapper treated a PostgreSQL NOTICE as an error. Stopped its disposable cluster and repeated successfully. No hosted resources.

From repository root run `node scripts/verify-retained.mjs "<approved-path-to-backend/target/mergebase.jar>"`. The adapter only redirects the port for the two test names. R12 restores a schema copy under a separately provisioned staging identity without renaming roles. A synthetic pending script exists only in the temporary extracted classpath. Rejection checks compare SHA-256 of each full mergebase dump including all history rows and ACLs before/after, removing only randomized psql restriction markers. Final matching digest prefixes follow.

| Case | Outcome | Equal before/after prefix |
| --- | --- | --- |
| R01 empty | denied | aa6a9974ae9e |
| R02 no history with object present | denied | a8eeff4755d4 |
| R03 incomplete | denied | eae8deea8736 |
| R04 failed entry | denied | afe4dd1486f0 |
| R05 checksum mismatch | denied by Flyway | 67127d6abb78 |
| R06 unexpected / duplicate | both denied | 40bdbf89234d / 963079dc62e2 |
| R07 pending resource | denied | d93e943b2da7 |
| R08 initialized / restored | validated zero | d93e943b2da7 / 84f32ef597ef |
| R09 fresh bootstrap | applied 27 | expected change |
| R10 populated bootstrap | denied | d93e943b2da7 |
| R11 selector plus bootstrap | denied | aa6a9974ae9e |
| R12 canonical staging | migrated normally, zero applied | separate fixture |

Both databases passed ownership, effective grants, proofs, replay and Spring startup. Restore provisioning deliberately omitted the owner default ACL so the archive had to restore it. pg_default_acl and a rolled-back owner-created function confirmed no PUBLIC or runtime default execution. The existing SQL verifier checks specific definer grants. The harness handles startup failures inside shutdown protection, child errors and cooperative interrupts. It removes generated password and TLS key files on normal exit. Temporary evidence remains. Forced termination, synchronous child waits or power failure may require checking only the recorded disposable directory and cluster.

P1-01 closed. P2-01 and P2-02 closed by the D03 handover covering administrator custody and validation-only behavior. P3-01 closed. P3-02 improved with the interruption caveat above. No new P0–P2 findings. The 84 JUnit cases overlap the 919 previous passes from 921 inventoried tests. R01–R12 are separate lifecycle scenarios, not twelve new independently counted suite tests. Browser qualifications remain unexecuted. The combined branch now has twelve intended files. No live operations authorized.

## Policy

[Release.validate](../backend/src/main/java/com/mergebase/foundation/api/Release.java) checks selector presence before the local/test return. With managed-staging and staging only, the exact non-secret value MB_MANAGED_DB_IDENTITY=retained-bootstrap selects mergebase_dev. No trimming, unknown values, empty values or simultaneous bootstrap authorization. The selector neither authenticates a caller nor proves project ownership. Verify the approved exact endpoint independently before populating both host and release authorization.

| Context | Database | Selector |
| --- | --- | --- |
| local / test on loopback | mergebase_dev / mergebase_test | absent |
| managed first migration, bootstrap:mergebase_dev, empty schema only | mergebase_dev | absent |
| managed retained ordinary migration or runtime | mergebase_dev | retained-bootstrap |
| canonical managed staging or controlled staging | mergebase_staging | absent |
| controlled production | mergebase_production | absent |

Managed.java still enforces the direct Neon endpoint, port 5432, verify-full and exact host authorization. Database.java derives mergebase_dev_owner or mergebase_dev_app and checks the actual principal, schema, membership, access and runtime grants. No username overrides. Separate proofs and passwords remain mandatory. Ordinary migration uses migrate:staging and owner password only. Runtime excludes approval and migration password. No change to controlled B17, test guards, ingress, staff restrictions or financial simulation.

## Handover

Use [retained verification](MANUAL_DEPLOYMENT_MASTER_GUIDE.md#retained-verification) and its D06 Render table after separate live approval. Preserve existing credentials, roles, schema, checksums and history. Confirm backup, default privileges, database and object owners, runtime grants and 27 validated with zero applied. Do not repeat initial bootstrap. Require actual managed startup, direct TLS and Render resource evidence. Hosted restoration authority, signer rotation, private frontend isolation, GitHub and deployment qualification remain gates.

On failure keep access fenced and stop deployment. Remove the selector when reverting to the prior release, which must reject the retained configuration. Do not attempt an automatic database transition. Restore only into an independently authorized isolated environment. Follow D10 signer revocation, fresh pins, rejected old envelope and reconciliation checks before reopening.

## Historical CP08 verification scope

ReleaseTest retains the controlled negative cases and adds four test methods. retainedRuntime covers V01, V03, V06, V08–V11 and V13–V15. canonicalManaged covers V02. isolatedProfiles covers V04–V05 and local/test. migrationAndBootstrap covers migration separation and mutually exclusive approvals. Native verification checks actual principals and grants (V07) and populated bootstrap refusal (V12). Multiple assertions in one test are counted once.

The Windows [retained rehearsal](../scripts/verify-retained.mjs) requires Java 21, Node 24, PostgreSQL 17 and Git for Windows OpenSSL. Its [test driver](../scripts/RetainedProbe.java) is outside application sources. It substitutes the isolated port only after verifying the synthetic JDBC target. JVM-only DNS maps the test name to loopback. TLS uses a one-day disposable certificate. Generated test credentials and private keys are unrelated to the hosted project. Local archive restoration uses the disposable cluster administrator and cannot establish Neon restore authority. No real provider, production traffic or finance involved.

## Local verification results

The historical inventory reconciles to 68 unit/architecture, 201 native, 603 frontend, 34 B16/B17, eight D02, one additional cross-language case and two browser qualifications (917). CP08 added four JUnit methods. This run passed 915 historical and four new unique tests, 919 total. The historical Chrome HTTPS and BrowserQualification cases were not executed. No failed or skipped cases in the completed suites. Count the new retained rehearsal separately as one end-to-end check. Do not add repeated package, native or ingress cases twice.

Commands below were run sequentially for heavy work. Maven and native scripts used a disposable copy with the changed backend and tracked inputs, existing Maven cache and clean child environment excluding inherited PG and MB settings. The first sandbox Maven cache resolution failed and the first native invocation refused inherited settings. No inherited secrets were examined. The CP08 jar argument points to the package in that copy.

```powershell
# Temporary copy, backend
.\mvnw.cmd -o -B -ntp package
# Temporary copy, repository root, separate clean child shells
powershell -NoProfile -File scripts/verify-native.ps1 -Recovery
powershell -NoProfile -File scripts/verify-native.ps1 -Ingress
# Working repository root
node scripts/verify-retained.mjs "$env:TEMP/cp08-42c5bf74-9c62-45ba-bd0e-bc3f44e8ffea/backend/target/mergebase.jar"
node architecture/verify.mjs
git diff --check
git status --short
git diff --stat
# Working frontend directory
$tests=(node -p "require('./package.json').scripts.test").Split(' ')[2..100]
node --test --test-concurrency=1 $tests
node --test --test-concurrency=1 tests/b16-adapters.mjs tests/b16-state.mjs tests/b16-polling.mjs tests/b16-boundary.mjs tests/b17-authority.mjs tests/b17-release.mjs
node --test --test-concurrency=1 tests/d02-managed.mjs tests/d14-isolation.mjs
```

- Package and native recovery passed 72 unit/architecture (including 13 architecture) and 201 native. Restart snapshot matched. Canonical rename and restricted grants passed. The historical recovery fixture has 57 tables including two fixtures. Ingress passed 4/4 including three repeated native cases. Frontend passed 603/603, 34/34 and 8/8.
- All 27 migration files matched baseline Git blobs using git hash-object --path against git rev-parse of the baseline path. Architecture inventory passed after this linked report was added. No V0028 or repair.
- Disposable PostgreSQL 17.10 managed bootstrap applied 27, refused a second bootstrap, retained validation applied zero. Restore to another cluster validated zero with identical version/checksum/success rows. Both had 55 tables, no fixtures, expected database/schema/relation/function owners, neither principal elevated or a member of any role, and passing runtime SQL checks. Both original proof values worked after restore. Nonce replay was denied following restart and restoration. Both Spring launches returned 403 for wrong host and 204 for expected health host.
- Initial sandbox pg_ctl token failure required local execution outside the sandbox. A Windows inherited pipe stalled the first startup. Stopped only the disposable cluster and isolated the startup handles. Initial wrong-host probe produced 403 and is now a negative assertion. Final run succeeded. Test JVM heap capped at 224 MiB, PostgreSQL shared buffers 32 MiB, about 35.2 GiB disk free at final check. Temporary cluster evidence retained. Peak RSS and hosted capacity were not measured.
- Changes comprise Release.java policy, ReleaseTest.java tests, RetainedProbe.java and verify-retained.mjs rehearsal, architecture decisions, D02 database/design notes, deployment guide, development status, changelog and this report. Eleven paths, no frontend or dependency edits. Ready for local engineering audit only.
