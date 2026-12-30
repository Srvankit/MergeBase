# CP4 · Database operator procedure

## Disposable candidate rehearsal

Use scripts/verify-native.ps1 -Recovery in a fresh PowerShell process with Java 21, Node 24 and PostgreSQL 17 binaries after packaging. Unset all MB_ and PG variables. The harness generates a random loopback port, new credentials and a retained cluster directory. Never point it at a shared server. Verify available headroom above the 5 GiB reserve before invocation. Native migrations cover V0001–26, clean apply, zero repeat, partial upgrade and runtime denial checks. Use backend/database/verify.sql only against its local/test targets.

After the suites and restart check the harness passes its admin context to scripts/recovery.mjs. This is disposable-only code. It checks the postmaster port, data directory and loopback binding, compares sorted row multisets including migration history, commands, receipts, outbox, actor identities, audit, recruitment and notices. Row hashes detect differences. Cryptographic integrity is supplied by AES-256-GCM, not by the row comparison. An altered tag or ciphertext must prevent restore. A bounded in-memory pg_dump custom archive of the mergebase schema feeds pg_restore in one transaction into a newly created restricted database. Existing destination names fail. No overwrite, drop, role export or transfer replay. Compare the quiescent source before and after and verify two balanced entries per posted journal. Preserve sanitized duration and counts. A discarded ephemeral key makes the retained rehearsal ciphertext unsuitable as a real backup.

## Approved initial bootstrap

V0001 requires a temporary historical database name. Use a new isolated, inaccessible PG17 instance with no existing user data and fresh environment-scoped owner and application roles. Deny all network clients except the bootstrap operator. Replicate the restricted role, schema, search path and default privilege steps in backend/database/provision.sql for the empty temporary database. Do not copy a developer database or reuse a password. Supply newly generated stage-specific identity/operator capabilities to the isolated migration job only as required. Validate all 25 original checksums and verify no business records. Disconnect clients. As the independent bootstrap operator connected to the maintenance database, rename the database and both SCRAM roles to mergebase_<stage>, mergebase_<stage>_owner and mergebase_<stage>_app. Never start a runtime with the temporary identity.

Validate schema and database ownership, grants, denied DDL, immutable ledger, history version and checksum, search paths, absence of role memberships, database isolation, application login and fresh connection using verify-full. Run migration validation with the deployment owner. Revoke bootstrap access before permitting restricted runtime. If any step fails isolate the new instance and investigate. No fallback to local roles or migration baseline shortcuts. The disposable rename exercise does not authorize this operation against a deployed target.

## Independent recovery

Require separate encrypted custody with versioned keys, private transport and isolated restore identities. Back up roles and full cluster metadata separately from the logical test. Configure continuous WAL archiving, verify coherent base backup and uninterrupted WAL inventory, test before release and monthly. Do not resume writes on the recovered instance until authority revocations, time of last committed change, provider receipts, balances, open obligations, pending jobs and privacy holds match. Compare latest recoverable commit to interruption (target 15 minutes maximum), and interruption to verified service reopening (target four hours maximum). Keep staging sets 14 days, production 30. Preserve evidence of restore and purge separately. No independent storage, production PITR or target achievement is implied by a loopback logical restore.

See [network review](B17_RELEASE_ARCHITECTURE.md) for wildcard service risk. Require a privileged review of active firewall exceptions, HBA matches and private workload and maintenance paths. Reject public database access. No firewall or service change under this rehearsal.

## Bounded point-in-time exercise

Run scripts/verify-native.ps1 -MigrationOnly -PointInTime separately with >6.3 GiB free. scripts/pitr.mjs verifies the owned loopback cluster and restarts it with an isolated archive command. A private temporary PG17 tar base backup is authenticated and encrypted before retention. The transfer file is removed after each use. scripts/wal.mjs seals completed WAL files and verifies them on restore. Both use an ephemeral rehearsal key. No external archive dependency or reusable recovery key. Do not use this key transport or temporary directory model for production.

Create a schema marker before a named restore point and another after, force a WAL switch and wait for archival. Stop the source before starting a separate recovery directory. Require completed promotion, presence of only the earlier marker, and 25 successful migrations. Both servers stop on completion. This validates point selection independently of the logical business-data checks, with no real user data. The measured interval excludes operator response, external storage retrieval and business reconciliation.

## Inventory reconciliation

V0001 through V0025 declare 53 distinct application tables. Flyway adds mergebase.flyway_schema_history. Only the isolated test owner in mergebase_test may apply backend/src/test/resources/fixture.sql, adding test_effect and test_fault. Thus the recovery comparison covers 53 + 1 + 2 = 56 physical tables in the test schema. The canonical count remains 53. Exclude both test tables from deployment. scripts/recovery.mjs enumerates pg_tables for the entire schema and compares row multisets. Its minimum-count check alone does not certify the canonical inventory.

## Approved V0026 upgrade

The owner authorized one function-only forward migration. Preserve V0001 through V0025 byte for byte. Apply V0026 after the notification activation rehearsal. The runner explicitly stops at 25 before advancing to 26 and validates zero pending on repeat. Fresh installation expects 26 then zero. Both replacements retain their original signatures and security context. No reverse migration. Validate the previous application against this lock order before any rollback. Older runtime version checks alone cannot certify compatibility.

The non-test Database runtime now refuses either fixture relation. Recovery requires exactly 56 test tables including both test fixtures and Flyway history. The staging rename rehearsal requires 54 including history and zero fixture tables. Fixture SQL remains behind the exact test database and owner check and outside the application JAR.

Final native verification used PostgreSQL 17.10 on a new disposable cluster. The local fresh 26 then zero run, staged test upgrades including B15 publisher contention, 51-table historical comparison, V0026 then zero repeat and runtime grant checks passed. After 198 native tests the restart snapshots matched. Quiescent backup took 614 ms and logical restore and validation took 3181 ms. The exact inventory assertions passed. Private operations returned two deliberately uncertain funding outcomes, zero uncertain payouts and zero imbalanced journals. Unknown funding remains held. See the earlier PITR record separately.

The V0026 point-in-time rerun passed with four encrypted archives, 838 ms marker to shutdown and 7111 ms restore. The application JAR contains 26 migrations and no fixture SQL. The physical table count did not change.
