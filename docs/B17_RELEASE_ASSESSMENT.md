# B17 Phase 1 · accepted CP0 and CP1 · Phase 2 reconciliation

30 December 2026 · Assessment accepted. D01–15 approved conditionally for planning. No implementation authorized. No release state awarded. Start with [architecture](B17_RELEASE_ARCHITECTURE.md), [owner decisions](B17_RELEASE_DECISIONS.md), [safeguards](B17_RELEASE_SAFEGUARDS.md), [verification](B17_VERIFICATION_PLAN.md), [sequence](B17_IMPLEMENTATION_PLAN.md) and [external gates](B17_EXTERNAL_PREREQUISITES.md).

## Repository and hosted evidence

Initial index and working tree clean on feature/b17-release-qualification tracking origin/feature/b17-release-qualification, ahead 0 behind 0. Local, tracking and live origin heads for this branch, main and develop all resolved to 3051c3d3ea5f4c91c74454a7b1a7e3ffd99000d6, tree 7eaac55197f9f6a695c8785b2e0b1797d0b73ad2. PR #48 contains #47 (40b189961f8862741ad9c27ad54336492dd1d2a6), same tree. Compared the supplied 18 F and 17 B IDs to git rev-list HEAD, 35/35 present including 8393599fe145666a41c1e2d9a7efbdfc5194856e. Both CI corrections 086649afc51f7c68d4cc93b18b2c0e254da142bd and 352522f1351843a4a7c3262cd2be17cfa8471ee8 are reachable. backup/f15-recovery points to 79d9b493b90f5a422bd9cff6bf6aaa668a49774d.

Live read-only Actions inspection supersedes the pending status in README, CHANGELOG chronology, DEVELOPMENT_STATUS, DEVELOPMENT_ROADMAP and the [CP9 snapshot](B16_FINAL_AUDIT.md). Both frontend and verify succeeded for corrected B16 [push](https://github.com/Srvankit/MergeBase/actions/runs/52585237181), [PR](https://github.com/Srvankit/MergeBase/actions/runs/52585244991) and [B17 branch push](https://github.com/Srvankit/MergeBase/actions/runs/52588309456). [Develop integration push](https://github.com/Srvankit/MergeBase/actions/runs/52586292341), [release PR](https://github.com/Srvankit/MergeBase/actions/runs/52586997424), [main push](https://github.com/Srvankit/MergeBase/actions/runs/52587858632) and [develop synchronization](https://github.com/Srvankit/MergeBase/actions/runs/52588067065) succeeded. GitHub branch API reported protected=false on main and develop. A green run alone cannot enforce review.

## Evidence boundaries

Historical [implementation](B16_IMPLEMENTATION_REPORT.md), [register](B16_VERIFICATION.md) and CP9 establish 66 unit/architecture + 197 native + 603 historical + 31 focused + one trusted HTTPS + one authenticated harness = 899 unique passes, zero errors, skips or unresolved mandatory findings. Clean 634 rerun overlaps. Preserve ten F14 groups, 15 journeys, 120 requirements, 22 static pages, 80 overflow assertions and 81 preserved captures (count checked). No regression rerun here.

Fresh architecture/verify.mjs and contract inspection confirm 14 domains, 53 tables, 73 operations, 95 schemas, 30 events, 32 policies and 85 [service members](F17_SOURCE_INDEX.md), 67 remote and 18 client. Static review of 25 migrations, provisioning, workflow and adapter boundaries is separate from execution. No drift requiring a new product operation identified.

[F-series closure](F_SERIES_COMPLETION.md), [BP40](BACKEND_DEVELOPMENT_ROADMAP.md) and [BP37–38](INFRASTRUCTURE_ARCHITECTURE.md) govern over newer suggestions. B17 owes deployment manifests, sandbox proof, monitoring, restore and rollback drills, independent legal, privacy, compliance, security and accessibility evidence and no unresolved release blockers. No product API. Carry [business rules](BUSINESS_RULES.md), [decisions](ARCHITECTURE_DECISIONS.md), B00–01 role separation and durable command/audit semantics, B02–05 distinct identities, tenancy and repository authority, B06 education isolation, B07–12 immutable consent, capacity, evidence and financial independence, B13–15 disclosure, correction controls, recipient snapshots and B16 scoped adapters. B13 specifically adds worker lag, privileged audit, deletion, anonymization and incident obligations. No new scoring, invitations, governance powers or financial capabilities.

The [B15 handoff](B15_NOTIFICATION_ARCHITECTURE.md) assigns durable retries, corrective accounting, quarantine release, appeals and evidence correction to B17. BP40 and prior restrictions do not grant new decision powers. D15 resolves the planning conflict through safe escalation and explicit deferral of new authority. Earlier roadmap text saying B15 has not started is stale. The backend Dockerfile already runs a prebuilt JAR as UID 10001 on Temurin 21. It lacks a pinned digest and does not supply frontend packaging or a complete deployment manifest.

## Local feasibility

Windows 11 Home Single Language, 8,104,524 KiB visible RAM, 878,800 KiB free at sample, disk 7.99 GiB free. Keep 5 GiB untouched, remeasure before each batch. Java 21.0.10, Maven and wrapper target 3.9.14, Node 24.14.1, bundled pnpm 11.25.0, PostgreSQL client 17.10, Docker CLI 29.7.2 (engine query failed), WSL 2.7.12.0 service running, VS Code 1.151.1, Codex 0.180.0-alpha.5.1. Use scripts/web.ps1 (Codex path dependent), backend.ps1 and verify-native.ps1 sequentially. No Docker dependency for local qualification. Code and Maven version probes emitted access warnings. No service startup tested.

No TCP listener observed at participant localhost:3000, staff 127.0.0.1:3443 or backend 127.0.0.1:8080. Local TLS material passed localTLS validation, browser trust needs a fresh check. Native PostgreSQL service running, wildcard IPv4/IPv6 listener on 5432 warrants firewall and access-rule review before exposure. Reachability untested. Use independent disposable ports and data only.

## Release states

|State|Required cumulative evidence|Boundary|
|---|---|---|
|A engineering|Reproducible local artifacts, configuration denials, CP8 baseline, controlled provider tests, isolated recovery, security and accessible browser evidence, independent engineering review|Immediate objective after separate execution approval. Synthetic data and simulation only. No public users, spend or promotion. External gates explicitly open.|
|B deployment|A plus authorized private target, protected delivery, signed artifact, managed trust, actual provider sandbox, independent reviews required by BP40, operational rehearsal including key rotation, restore, rollback and alert response|Conditional on infrastructure, staffing and approvals. Restricted audience only. No public traffic or live money.|
|C public launch|B plus production-specific provisioning, load and availability evidence, physical and assistive coverage, user policies, incident ownership, jurisdiction and business approval, zero release blockers and explicit launch decision|Unavailable today. Only a clearly disclosed simulation release could be considered. Real finance requires separate scope.|

## B16 limitations and approved scope and launch consequences

Each row links existing evidence to a approved direction. All approvals remain pending. Launch flags concern a public simulation.

|ID and prior scope|Evidence and residual impact|B17 action and proof|External input / approval / launch block|
|---|---|---|---|
|L01 simulated funds|J04/07 simulated only|D07 deny live modes, verify no transfer|Disclosure required for simulation, real funds prohibited|
|L02 controlled providers|J01/06 no live proof|D06 provision separately and replay sandbox lifecycle|Provider admin, yes|
|L03 controlled staff|J13 test issuer|D05 prove independent MFA and scoped decisions|Gateway operator, yes|
|L04 hosted checks|Corrected runs passed above|D11 retain both jobs, require new release SHA evidence|Repo admin, historical gap closed, candidate gates still required|
|L05 local scale|CP9 small data|D09 benchmark staged mix|Representative target, yes|
|L06 Chrome signed in|Four engines covered outage only|D10 run authenticated matrix|Engine access, yes|
|L07 emulation|81 captures lack device evidence|D10 record touch and zoom|Device access, yes|
|L08 semantics|Keyboard and status checks only|D10 record actual speech and navigation|AT reviewer, yes|
|L09 cold Save|One timeout then bounded success|D09 instrument first action and triage|Local first, owner risk review if persistent, conditional|
|L10 remote loss|J14 return refresh and generation tests|D08 measure stale display and deny writes immediately|Measurement required, no guaranteed revocation deadline|

## Phase 2 delta

Rechecked initial seven untracked documents, clean index, unchanged HEAD/tree, 0/0 tracking divergence, all 35 milestone ancestors, both CI fixes and recovery reference. Free RAM sampled at 751 MiB and disk at 7.96 GiB, leaving 2.96 GiB above reserve. Native PostgreSQL running. Docker engine unavailable and local TLS validated at CP0, neither retested. Read-only configuration review in [architecture](B17_RELEASE_ARCHITECTURE.md). No regression run.

L04 closes the historical B16 CI incident only. All seven CP0 run references above remain evidence for their exact revisions. The B17 branch push exercised the unchanged integrated baseline. B17 implementation checks on future commits and PRs remain pending, as do deployment qualification and launch. A does not discharge BP40 external obligations. No state awarded.

All 15 decision directions are reconciled. No new architectural choice prevents a request for CP2. Outstanding operational dependencies include a second eligible reviewer, effective firewall verification, separate deployment and sandbox access, gateway custody, restore capacity, physical devices, assistive technology, reviewer availability and jurisdiction-specific policies. See [execution gates](B17_IMPLEMENTATION_PLAN.md).
