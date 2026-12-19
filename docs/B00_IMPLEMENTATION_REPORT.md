# B00 backend engineering foundation

19 December 2026 · Local engineering audit passed with documented limitations. See the [final audit](B00_FINAL_AUDIT.md) for remediation, final evidence and retained data. No critical local blocker found. No release, B01 work or production authorization.

## Repository and scope

Initial and final branch feature/b00-backend-foundation tracks origin/feature/b00-backend-foundation in Srvankit/MergeBase. Initial clean HEAD 6c5a26a5b88cc8adaa9ed9a9bd05a3948b5c7f2a matched the tracked branch and develop, with the tree of ba2e89e583986687d94a7044eacaa7eb0056f607. All 18 milestone commits are ancestors. No incomplete Git operations. Recovery reference backup/f15-recovery remains at 79d9b49. This describes the incoming baseline before the single authorized local acceptance commit.

The [F17 closure](F_SERIES_COMPLETION.md) and [entry checklist](B00_READINESS_CHECKLIST.md) remain historical. The B00 mandate approved native isolation and a CI PostgreSQL container while the local Docker engine remains unavailable. The planned Testcontainers path remains open. No changes to architecture drafts, contracts, frontend providers, financial rules or simulated workflows. Database provisioning used only new clusters from the installed binaries. The existing service on 5432 received a readiness check only.

## Technology and structure

Windows 11 x64, Oracle Java and javac 21.0.10, compiler release 21, Maven Wrapper 3.3.4 only-script, Maven 3.9.14. The Maven Central archive matched its published SHA-512 and the wrapper pins its SHA-256. The sandbox restricted Maven Central and user cache access. Verification used approved access and reused the local cache. No global installation.

Selected [Spring Boot 4.2.1](https://spring.io/projects/spring-boot) as a stable 4.x patch within the [Java 21 compatibility range](https://docs.spring.io/spring-boot/system-requirements.html). The parent manages Spring Security 7.2.1, Hibernate 7.4.18.Final, HikariCP 7.1.0, JDBC 42.7.15, Flyway core and PostgreSQL plugin 12.11.0, Jackson databind 3.1.9, Jupiter 6.1.3 and Mockito 5.24.0. Native PostgreSQL 17.10. ArchUnit 1.5.1 and Enforcer 3.6.2 explicitly pinned. Surefire and Failsafe 3.6.1. Dependency resolution and convergence passed. Mockito is available for future ports. Current checks use concrete objects and Spring test utilities.

One JVM with com.mergebase as the repository namespace. The main class selects migration or server startup. foundation owns JDBC setup, probes through Boot, HTTP security, exception mapping and synchronous request correlation. The 14 reserved packages follow the [ownership matrix](DOMAIN_OWNERSHIP_MATRIX.md), including admin for administration. Domain behavior is deferred. As modules arrive, api uses application interfaces, domain stays independent and infrastructure implements ports. Review each permitted export and its direction against the matrix before opening any cross-module edge. Empty packages provide documentation only. ArchUnit checks compiled dependencies and cannot validate future behavior or reflective wiring.

## Evidence by module

| Module | Local result | Evidence or boundary |
| --- | --- | --- |
| BE01 | Verified | Clean Java 21 package, executable migration and Spring MVC context startup. |
| BE02 | Verified on Windows | Wrapper version, checksum, Enforcer and both Maven test phases passed. Unix execution awaits CI. |
| BE03 | Verified skeleton | 14 package declarations, one composition root and one technical foundation. |
| BE04 | Verified locally | Local and test selection, missing credential and invalid profile checks. Production blocked. |
| BE05 | Verified | Actual JDBC 17 server identity, connection validation and rollback. Packaged local startup against an unavailable port exited 1 with a sanitized database error. |
| BE06 | Verified | SCRAM cluster on fresh loopback port. Separate mergebase_dev and mergebase_test. Test app lacks CONNECT to dev and schema CREATE. |
| BE07 | Verified | Owner migrations applied 1 then 0 on each database. Explicit validation each run. One successful 0001 row in test. No product tables. |
| BE08 | Verified | Test pool maximum 2, idle minimum 0, connection timeout 3000 ms, validation 1000 ms. Shutdown and reopen succeeded. |
| BE09 | Verified locally | Restricted GETs, 401 anonymous requests, 403 unsafe POST, no basic challenge, nosniff and CORS tests. |
| BE10 | Verified | Only three public probe routes. No fabricated business responses. |
| BE11 | Verified | Mock MVC covered 400, 404, 405, 500 and 503. Real security chain returned SESSION and DENIED. |
| BE12 | Verified | Valid JSON, blank field and malformed body with safe field errors in test-only controller. |
| BE13 | Verified for tested paths | UUID echo, injection replacement, MDC cleanup after exception and captured log marker check for bearer and cookie. |
| BE14 | Verified | Health, liveness and readiness 200. Closing test pool produced readiness 503 and liveness 200. Root lists probe groups only alongside status. |
| BE15 | Verified | Redocly CLI 2.97.0 minimal lint passed both OpenAPI 3.1 files. No runtime specification generator. |
| BE16 | Verified | Five FoundationTest methods and three ArchitectureTest methods including negative fixtures. |
| BE17 | Verified natively | Seven NativeIT methods. Actual database, random HTTP port, two contexts and cluster shutdown. No Testcontainers run. |
| BE18 | Verified against current classes | ArchUnit checks top-level owners, cycles, cross-package imports, controller persistence access and layer direction. Expand tests as domain classes arrive. |
| BE19 | Prepared | SnakeYAML 2.7 parsed both triggers, contents read permission and six steps. No hosted execution, action resolution or cold-cache result. |
| BE20 | Partially verified | Executable target/mergebase.jar verified. Non-root Java 21 image recipe and build exclusions prepared. Image build and run pending. |
| BE21 | Verified in part | PowerShell check, ready, integration, live health and unavailable run exercised. Wrapper build and JAR migration executed directly. Persistent interactive setup pending. |
| BE22 | Verified boundary | localhost:3000 preflight allowed on /api/v1, different origin denied. Credentials disabled. No provider cutover. |
| BE23 | Delivered | [Runbook](../backend/README.md), this report, root README, development status and changelog. |
| BE24 | Verified locally | Clean package, native verify, architecture checks, frontend suite, Git and credential checks. See exclusions below. |

## Database and security

Each database has a dedicated _owner login for schema migration and an _app login with CONNECT, schema usage and SELECT on version and success in Flyway history. Neither application nor migration runs as bootstrap. PostgreSQL identity, schema, major version and role capabilities are checked before use. PUBLIC access is revoked on the two databases and public schemas. JPA schema mutation and Flyway clean are disabled. The initial one-connection migrator timed out because Flyway needed a second connection. Two fixed this without increasing the runtime default of three. A first health assertion omitted the public group names. The corrected assertion checks the complete response. Stopped test clusters remain under user TEMP by design. No database files removed.

The [operational specification](../backend/openapi/operations.json) documents GET /actuator/health, /actuator/health/liveness and /actuator/health/readiness. Default deny covers /, /api/v1/me, /actuator/env, /actuator/heapdump and /actuator/health/db in tests. CSRF stays enabled. No login, authentication provider, generated user, registration, OAuth, payment or production authorization. Future authenticated 403s require separate testing. The MVC and security responses follow the draft Problem fields. Server failures use UNAVAILABLE with the actual HTTP status. CORS rejects at the transport layer. Error handling tests use fixtures outside production sources.

## Validation and resources

- Audit clean package took 11.626 s. Native Maven verify took 21.259 s excluding cluster setup and the four separate migration commands. Counts are unique methods, excluding repeated Surefire runs. 5 unit + 3 architecture + 7 native integration = 15 passed, zero failed, errors or skipped. Three HTTP security and correlation tests and one migration and isolation test are subsets of the seven. The operational outage test closes the pool and does not simulate a network partition.
- Frontend Node suite passed 603/603 with zero skips, including scenarios A–J (10/10) and HTTP smoke using the existing frontend build. No frontend file changed. No new frontend production build or browser run. The 16 development and 10 production browser suites are earlier F-series evidence only. The scope and memory pressure favored the existing Node regression suite.
- node architecture/verify.mjs and node architecture/check-drafts.mjs coverage/f17tools passed. Preserved 14 modules, 53 proposed tables, 81 foreign keys, 73 operations over 62 paths, 94 component schemas, 32 policies, 14 interfaces, 85 members (67 remote, 18 local or retired), 18 lifecycles, 72 transitions, 28 events, 24 diagrams, 21 ADRs and 18 roadmap milestones. All 73 product operations remain deferred. PGlite 0.6.3 rejected 11 invalid draft fixtures and Mermaid 13.0.0 parsed 24 diagrams. Neither substitutes for PostgreSQL execution.
- On the 8 GB machine, sampled free memory was about 677–831 MB, with 804 MB initially. Free disk moved from approximately 35.365 to 34.871 GB across checks. These are host snapshots, not peak JVM usage or an attribution of disk changes. Builds ran sequentially. The test cluster used 32 MB shared buffers and a 20-connection ceiling.
- Git whitespace checks and a heuristic scan of changed text for credential patterns and generated artifacts found no actionable matches. Build outputs, environment files, logs and scratch validation data are excluded. This is not a complete security assessment.

## File inventory

Modified .gitattributes (Windows wrapper line endings), README.md, CHANGELOG.md and DEVELOPMENT_STATUS.md. New files grouped by directory below. No frontend changes.

- Root additions include .github/workflows/backend.yml, scripts/backend.ps1, scripts/verify-native.ps1, docs/B00_IMPLEMENTATION_REPORT.md and docs/B00_FINAL_AUDIT.md.
- backend/ contains new .dockerignore, .gitignore, .mvn/jvm.config, .mvn/wrapper/maven-wrapper.properties, Dockerfile, README.md, database/provision.sql, database/verify.sql, mvnw, mvnw.cmd, openapi/operations.json and pom.xml.
- backend/src/main/java/com/mergebase/ adds MergeBaseApplication.java and foundation/{CorrelationFilter,Database,HttpSecurityConfiguration,Problems}.java.
- Under the same root each of admin, audit, bounties, competition, contributions, finance, identity, learning, marketplace, notifications, organizations, recruitment, repositories and reputation adds package-info.java.
- backend/src/main/resources/ adds application.properties, application-local.properties, application-test.properties, application-production.properties and db/migration/V0001__foundation.sql.
- backend/src/test/java/com/mergebase/ adds audit/api/ForbiddenController.java and finance/domain/ForbiddenAggregate.java as negative fixtures.
- backend/src/test/java/com/mergebase/foundation/ adds ArchitectureTest.java, FoundationTest.java and NativeIT.java.

## Remaining risks and next gate

| Severity | Impact | Required action |
| --- | --- | --- |
| Critical | No known unresolved B00 blocker | Local engineering gates passed. Persistent setup remains separate. |
| High | Production blocked | Keep production disabled pending identity, authorization, durable audit, secrets, TLS, network isolation, backup and restore, capacity and deployment work. |
| Medium | CI and portability | Run hosted Linux workflow, verify Unix wrapper, container networking, image provenance and Testcontainers strategy before relying on those paths. |
| Medium | Local resources | Monitor retained cluster storage and available memory. Manual persistent provisioning and production sizing are unverified. |
| Low | Regression evidence | Browser and full UI build evidence was not refreshed. Recheck before frontend adapter work. |

B01 Audit, Idempotency and Transaction Infrastructure is technically ready for planning after separate authorization. Review audit ownership, restricted DML grants, command receipt uniqueness, redaction, transaction boundaries, duplicate races and crash replay before implementation. No B01 schema, workers or commands were added.
