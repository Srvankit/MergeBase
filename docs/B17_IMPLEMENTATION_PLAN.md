# Proposed B17 execution plan

CP0–1 accepted. [D01–15](B17_RELEASE_DECISIONS.md) are approved with conditions. CP2–8 authorized for local implementation under the master directive. Subsequent authorizations completed CP9 and [CP10 acceptance](B17_PRODUCT_OWNER_ACCEPTANCE.md) locally. Git actions require separate authorization. Require explicit scope and checkpoint authorization even after decisions. Workstream R01–18 definitions, costs by dependency and acceptance are in [verification](B17_VERIFICATION_PLAN.md), [architecture options](B17_RELEASE_ARCHITECTURE.md) and [custody](B17_EXTERNAL_PREREQUISITES.md). Local means existing toolchain and operator time, no purchase. External stages conditional on separate access and budget. Unavailable evidence blocks the corresponding state.

|CP|Prerequisites and decisions|Scope and output|Resources and dependencies|Completion proof|
|---|---|---|---|---|
|0 assessed|B16 and correction|Branch, ancestry, capacity and hosted snapshot|Read-only Git, CLI and Actions|Compare refs, record unavailable services|
|1 assessed|CP0, BP40|Gap analysis, risk and owner registers|Documentation only|Trace all R streams to V and submit decisions|
|2 planned|CP1, D01–04,07,11|Profiles, manifests, startup guards, portable artifacts|One local build, test certs, no live access|V01–04, V22 clean and denial evidence|
|3 planned|CP2, D03,05–08|Identity, providers, authority, simulation and security review|Isolated fixtures, independent sandbox owners for B|V06–09, V25–26 and V33 for B|
|4 planned|CP2–3, D04,13|Provisioning, migration and recovery manual|Disposable PG, protected restore capacity separately approved|V05 and V24 for B|
|5 planned|CP4, D08–09,12|Monitoring, cold-path and failure diagnostics|Serialized local samples, dedicated target for capacity|V10–12 and measured revocation, V27/30 for B, V34 for C|
|6 planned|CP5, D10|Browser, visual and accessibility evidence|One engine at a time, devices and AT reviewers|V13–14, V31–32 for C|
|7 planned|CP2–6, D11–15|Supply chain, release runbook and governance|Repo admin, registry, independent reviewers|V15–17 and V37, V23/28/29 for B, V35 for C|
|8 planned|CP7, approved candidate|Full regression with defect log|Sequential isolated suites, external tiers as applicable|Replay V19–21 and all applicable gates on frozen tree|
|9 planned|CP8, D14|Independent release decision by state|Separate reviewer, sanitized evidence|V18 and independent portion of V36 for C, no open mandatory failures|
|10 planned|CP9 and separate owner authorization|Acceptance and controlled Git finalization|Owner and release operator|Verify exact parent, tree and index, V36 before C. No implied deployment|

## Dependency and resource rules

Use the V01–18 row number as the corresponding R number. R01–04 and R15 share artifact build. R05–12 need private test services and synthetic accounts. R13–14 share capture and browser time. R16–18 consume evidence without duplicating runs. Provider subscriptions, independent review, device rental or hosted workloads require separate quotes. No live payment provider, additional product API or unrelated infrastructure.

Capture free disk, RAM and port ownership before and after each stage. Require measured peak scratch estimate plus 5 GiB reserve, pause if unknown or insufficient. Begin with one Next worker, JVM heap around 512 MiB, test pool two, no parallel heavy workloads. Use native disposable PostgreSQL and stop only owned clusters. Preserve existing evidence. Schedule restore and load on separate approved capacity when local space is insufficient. Never repair Docker or delete historical data as a side effect.

## CI and promotion design

The single backend.yml workflow has read-only push and PR jobs. Current frontend installs frozen with scripts disabled, formats, lints, type checks, builds once before historical and focused tests, then checks fixture isolation. Backend runs architecture and OpenAPI checks, Maven packaging, PostgreSQL 17 provision, B15 inventory and migration 25 then zero, SQL verification and native tests. Preserve both corrections. No evidence these jobs alone qualify signed artifacts, browser parity, rollback or release approval.

Propose feature → develop → main via protected PRs, required checks on current SHA, independent review, restricted workflow edits and no untrusted secrets. Pin action digests, verify tool and wrapper integrity, scan secrets, licenses, dependencies, SBOM and images. Build once per candidate, sign immutable non-root artifacts with provenance. Require environment-specific manual approval and short-lived credentials. Promote only the tested digest, verify migration compatibility, recovery point and private readiness first. Smoke participant and staff denial paths, graph, workers and alerts. Stop on failed checks and use [recovery procedure](B17_RELEASE_ARCHITECTURE.md). Preserve evidence linked to SHA, seed, timestamps and approver, with secrets removed. Public delivery always requires a separate explicit decision.

## Future change areas and stops

The checkpoint table and the following rows form one plan. A implies all later states depend on that proof. External gates remain blocked independently. Do not start dependent work on an unresolved material failure. Local planning and controlled exercises cannot replace missing external evidence.

|CP|Expected areas and bounded resources|Stop and consequence|
|---|---|---|
|2|frontend/server, backend foundation and profile resources, packaging and portable manifests. One isolated build, test secrets only.|Unsafe fallback, origin overlap, schema drift or unknown disk budget blocks A|
|3|Existing identity, operator, repository, financial guards, boundary tests and sandbox runbook. One fixture process group, no live credentials.|Authority ambiguity, fixture leakage or live egress blocks A. No sandbox or independent gateway blocks B|
|4|backend/database, disposable native harness and recovery runbooks. One isolated PG17 plus separately sized restore target.|Wrong data directory, insufficient space, altered migration or integrity mismatch stops A. No independent recovery or measured objectives blocks B|
|5|Private probes, worker metrics, session-store and polling tests, cold Save instrumentation. Serial six-trial maximum, separate load generator for B.|Stale write, data exposure, duplicate effect or repeated stall stops A investigation for triage. Unmeasured capacity blocks B|
|6|Browser harness, accessibility fixtures, selected F15 capture comparisons and evidence. One engine at a time.|Missing signed-in engine or critical accessibility failure blocks A. Independent accessibility review required for B. Missing applicable device or AT evidence blocks C|
|7|Workflow definitions, promotion and incident manuals, branch rules proposal and ownership matrix. Dry-run locally, admin changes separately authorized.|Broken checks or unclear escalation blocks A. Missing protection, approvals or environment drill blocks B. Missing public policies blocks C|
|8|Candidate manifests, tests, reports and sanitized evidence. Reuse one build per identical tree and configuration, serialize JVM, PG and browser phases.|Stop on unexpected skip, failure or drift. Do not grant affected state|
|9|Independent audit report and exception register, read-only evidence review by a second reviewer.|No reviewer, missing evidence or open mandatory failure withholds affected verdict|
|10|Acceptance record and authorized Git metadata only. Require clean reviewed inventory and exact parent.|Any scope change or missing owner consent stops finalization. Recording A never authorizes B or C|

## D11 recommended repository rules · no changes applied

Repository metadata indicates public visibility, merge commits enabled and one write-capable collaborator. No independent eligible PR reviewer was demonstrated. Confirm account plan and ruleset entitlement before activation. Public repositories can use [protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches). Recheck availability if visibility changes.

1. Target refs/heads/develop and refs/heads/main. Require PRs from feature branches into develop and release PRs from develop into main. Verify allowed source in review or an approved future check. Retain merge commits, leave linear-history enforcement off. Keep branch synchronization through reviewed merges or fast-forward where permitted.
2. Require the GitHub Actions checks frontend and verify from Backend verification, selected by exact observed context and trusted App. Require up-to-date branch checks where merge-base updates are feasible. Never require an absent job. Test on a trial PR before enforcement. Block deletion and force pushes, disallow routine bypass including administrators, require resolved discussions.
3. Require at least one independent approving write-capable reviewer, dismiss stale approvals and require review of the latest substantive push. First arrange a second eligible reviewer with conflict-free availability. Do not lock a sole contributor out by activating an unsatisfiable rule. Until staffed, record the governance gap and withhold V29. Self-approval is insufficient.
4. Separate restricted staging and production environments. Limit refs, prevent self-review, require an independent environment approver plus explicit owner release decision recorded against digest before deployment. [Environment reviewer controls](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments) depend on plan and visibility. A reviewer list alone cannot enforce two approvals. Require both records and block promotion if unavailable. No deployment on merge alone.
