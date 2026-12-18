# B00 entry and decision gates

BP40. F17 is closed. B00 has no authorization to start. The table records observations at closure only.

|Prerequisite|Status|Required evidence or action|
|---|---|---|
|F17 and stack approval|Verified|Engineering direction accepted. Apply only approved [ADR scopes](../architecture/decisions/F17.md).|
|Git entry|Blocking B00|Obtain separate instruction and confirm approved clean F17 baseline before creating any new branch.|
|Java and JAVA_HOME|Verified|java, javac and JAVA_HOME/bin/java report 21.0.10. Recheck in CI.|
|Boot, BOM, managed Jupiter, Mockito and Testcontainers|Requires local verification|During B00 choose supported stable Boot 4.x, record effective versions, test compatibility on Java 21, pin. Never force JUnit 5.|
|Maven Wrapper|Deferred|No wrapper in this frontend baseline. Generate and verify distribution checksum in B00, run clean verify.|
|Disposable PostgreSQL|Blocking B00|No disposable native service verified. Supply an approved local or CI database, test connection and isolation. PGlite proves neither migration nor locks.|
|Docker or alternative|Requires product-owner decision|CLI present, engine pipe unavailable. Approve an operational engine or isolated CI alternative supporting the required integration tests.|
|Local resource plan|Requires local verification|8 GB class machine. Start with one database, 512 MiB JVM heap, small pool, sequential workers and no optional services. Measure headroom.|
|Directory structure|Deferred|B00 to create backend/ with Maven Wrapper, src/main/java/com/mergebase, src/main/resources/db/migration and src/test/java. No scaffold in F17.|
|Configuration and secrets|Requires local verification|Confirm local/test profile isolation, disabled external adapters, secret references only and redacted health. See [environment plan](INFRASTRUCTURE_ARCHITECTURE.md).|
|CI|Requires local verification|Verify GitHub Actions runner permissions, trusted Java distribution, disposable service support, cold-cache build, restricted tokens and no live credentials.|
|Additional mandates|Requires product-owner decision|Approve B00 scope separately. Defer deployment, financial policy, privileged access and provider decisions to the gates below.|

## Decision register

Each row carries the original impact, owner and dependencies. Later means a subsequent implementation gate. Launch means the affected capability must stay disabled until resolution.

| Decision | Alternatives | Impact | Depends on | Owner | Blocking gate | Current status | Blocks B00 / later / launch |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Java/BOM and test generation | Boot-managed Jupiter, exact versions pending | Build validity and support | Java 21 CI trial | Platform | B00 implementation | Direction accepted, pins pending | No / Yes / Yes |
| Contract and module baseline | F17 baseline with scoped ADRs | Roadmap and API ownership | F17 sign-off | Product and architecture | F17 closed | Accepted as planning baseline | No / No / No |
| Payment provider | Marketplace sandbox candidates or no real money | Payouts, onboarding and idempotency | Jurisdictions and provider review | Finance | B08 sandbox, launch | Open | No / Yes / Yes |
| Launch regions | Constrained domestic or reviewed cross-border | Eligibility and payout corridors | Provider capability | Legal | Before launch | Open | No / Release qualification / Yes |
| Classification of held funds | Provider-managed flows or defer custody | Permitted financial operations | Legal and provider opinion | Counsel | Before launch | Open | No / Release qualification / Yes |
| KYC and KYB | Provider-hosted or approved verification service | Beneficiary and company activation | Regions and provider | Compliance | B12 live adapter, launch | Open | No / Yes / Yes |
| Tax and reporting | Provider reporting or separate accounting process | Statements and record duties | Regions and legal entity | Tax lead | Before launch | Open | No / Release qualification / Yes |
| Hosting | Managed database and compute or self-managed | Recovery, residency and cost | Capacity and privacy review | Platform | B17 | Open | No / Release qualification / Yes |
| Retention and erasure | Data-class schedules or hold exceptions | Archive and restore behavior | Jurisdiction and lawful purposes | Privacy | Before personal data | Open | No / Release qualification / Yes |
| Auth topology | Same-origin gateway or reviewed split origins | Cookies and CSRF | DNS and proxy control | Security | B02 | Open | No / Yes / Yes |
| Operator separation | Distinct roles or dual approval | Sensitive action gates | Threat and staffing review | Security | B03 and B12 | Open | No / Yes / Yes |
| Email delivery | In-app only or approved external channel | Consent and retry scope | Privacy and deliverability | Product | B15 if enabled | Deferred | No / If enabled / If enabled |
| Optional services | SQL workers alone or Redis, broker and blob store | Complexity and latency | Measured demand | Platform | Before adoption | Deferred | No / If enabled / If enabled |
| Service objectives | Measured staging budgets or revised tier | Alerting, RPO and RTO | Load and restore evidence | Operations | B17 | Open | No / Release qualification / Yes |
| Browser and accessibility | Supported device matrix and manual acceptance standard | Release gate | Product and accessibility testing | QA | B17 | Open | No / Release qualification / Yes |
| Review and winner policy | Independent adjudication or hold | Ties, timeouts, late revisions, reversals and withdrawal | Repository and dispute rules | Product | B11–12 | Open | No / Yes / Yes |
| Financial exceptions | Reviewed refund and dispute terms or keep disabled | Fees, sanctions, retries and chargebacks | Provider and counsel | Finance | B12 and launch | Open | No / Yes / Yes |
| Reputation progression | Approved scoring or retain unrated | Reliability, claim tiers and demotion | Evidence samples | Product | B10 limits, B13 scoring | Open | No / Yes / Yes |
| Historic import | Leave isolated or verified opt-in migration | Aliases, claims, drafts and consent | Provenance and ownership | Data lead | B16 | Open | No / Yes / Yes |
| Adapter parity | Detailed read DTOs or composed queries | Completeness of dashboard and export projections | Fixture contract tests | Frontend | Each port before B16 | Open | No / Yes / Yes |

## F16 limitations carried forward

|Limitation|F17 design responsibility|Implementation and integration owner|Release gate|
|---|---|---|---|
|Firefox interactive suite, real devices, manual assistive technology, exhaustive focus restoration|Preserve accessible state contracts|B16 frontend and QA run full target matrix including bell Escape race|B17 pre-release sign-off required|
|Homepage timing and long-session profiling|Preserve both original and [alternating comparison](PERFORMANCE_AUDIT_REPORT.md)|B16–17 performance team repeat with API latency and resource tracking|Approve measured budgets before launch|
|Fresh dependency installation|Define reproducible environments|B00 and B16 CI verify empty-cache builds for both stacks|Release blocker|
|Script CSP and deployment boundaries|Design origin separation and rollout|B02 security, B16 integration and B17 deployment test CSP and hydration|Release blocker|
|Authentication, authorization and privacy|Operation, subject and field policies|B02–15 implement and B16 exercise direct denied reads, commands and revocation|Block real identity or personal data|
|Financial integrity|Independent decisions and journal design|B08–12 prove concurrency and provider reconciliation, B17 independent review|Block all real money|
|Production persistence, concurrency and migrations|Draft SQL and lock plan|B00–15 implement migration and concurrency tests, B17 restore rehearsal|Block production writes|

The completed F16 checkpoint permits this design activity. Documentation cannot close an implementation or launch gate.
