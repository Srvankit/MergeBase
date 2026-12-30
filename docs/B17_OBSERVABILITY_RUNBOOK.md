# Private observability and incident response

## Collection

On an isolated runtime set MB_PRIVATE_METRICS=true for status and elapsed microseconds in CorrelationFilter. Aggregate by category and time window, separate expected 401 guest bootstraps, track 403 and hook failures. Report 5xx and unexpected transport failures over attempts. Correlate only validated random request identifiers. PoolMonitor samples active, limit, waiting and JVM heap each second when scheduling is enabled. Three scheduled projections emit completion status. Check source logs for mirror reconciliation failures. The absence of a scheduler or of reports is unknown health, never success.

Restrict log collection to operators. With a separately authorized read-only monitoring identity run backend/database/operations.sql on a private endpoint. It returns counts and oldest age only. No extra grants for runtime. Use internal /actuator/health/liveness and /actuator/health/readiness and the existing scripts/backend.ps1 health probe. Public edge must reject Actuator and management access, including detailed health. Keep request bodies, protected IDs, URLs, queries, sessions, financial data and raw exceptions out of exports. Sample redacted records before enabling a collector. No paid service or public metrics endpoint.

## Response

|Priority and symptom|Action and recovery evidence|
|---|---|
|P0 imbalance, suspected duplicate, financial authority compromise|Freeze affected writes and external dispatch, preserve minimal evidence, notify security and two independent finance reviewers. Compare journal, receipts and immutable history. Require documented clearance without adjusting balances or releasing holds.|
|P1 quarantine or uncertain funding/payout|Stop affected operation. Read authoritative status and reconcile evidence independently. Never infer failure or initiate replacement payments.|
|P1 privacy, credential or staff incident|Contain access, rotate or revoke affected keys and sessions, preserve access logs, escalate to privacy/security and counsel. Re-evaluate tenant, publication, recruitment and inbox disclosure including restored data. Confirm old credentials are rejected.|
|P1 two missed readiness probes or sustained 5xx above 2% for five minutes|Stop promotion, compare liveness and DB health, check saturation, restore connectivity or revert compatible app digest. Check readiness and denied access before reopening.|
|P2 missing worker two periods, parked item or oldest backlog above two minutes|Identify owner, pause unsafe work, check clock and lease, restart only owned process. Compare receipts and current authority before deduplicated processing. Escalate poison work without granting manual completion powers.|
|P2 provider outage or webhook signature spike|Review provider health and quotas, reject invalid input. Retry transient reads within budget. Verify fresh external authority before writes, reconcile missed deliveries. Escalate suspected compromise immediately.|
|P2 pool above 80%, heap pressure or query budget exceeded|Measure queue age, waiters, latency, disk, CPU and memory. Stop workload growth, inspect plans and hold rollout.|
|P2 certificate expiry within 30 days|Escalate at 14 and 7 days. Validate new SAN, chain, key match and expiry, roll private listeners and retest trust. Expired or mismatched credentials close ingress.|

Use a private security contact for vulnerability reports. On-call records time, build, severity, scope, safe correlations, named decision maker, containment and verification. Escalate unresolved incidents to the release owner and independent reviewers. Preserve legal holds, obtain jurisdiction-specific incident timing advice and hand over outstanding risks at shift change. No real financial operation or discretionary adjudication permitted.
