# D02 managed staging · design and verification register

## CP0 evidence

Started from clean develop at `dcc9139a303d5e2d87f578aa4fc0d3cae0e96a55`, aligned with local main. Created feature/d02-managed-hosting without replacing a branch. Recovery reference remained at `79d9b493b90f5a422bd9cff6bf6aaa668a49774d`. Preview PIDs 20968, 19392 and 16620 were present. Free space was 40.7 GiB.

All 26 migration Git blob hashes matched HEAD after configured Git normalization. Flyway validation remains a separate database test. The architecture verifier reported 14 modules, 85 service members, 53 tables, 73 operations, 32 policies and 30 events. Counted 95 OpenAPI schemas, 73 frontend registry entries and 24 diagrams. Carry forward 36 milestones, 22 generated production pages and 904 historical tests verified in the local regression. Source route counts include dynamic routes.

## CP1 design

These controls are proposed. No hosted equivalence has been established. D1–D12 are recorded in the [decision register](ARCHITECTURE_DECISIONS.md).

### Trust boundaries

Select managed staging explicitly at build and startup. Require staging and simulation together. Reject missing, mixed, local, test and controlled credentials. Preserve the existing B17 entry points. Bind participant and staff to distinct fixed Netlify site IDs and HTTPS origins, each with a separate server-only key. Pin the Render HTTPS destination independently. Validate exact assigned DNS labels, port 443 only, no userinfo, path beyond root, query, fragment, wildcard, aliases or forwarded host selection. No names are allocated yet.

Terminate browser TLS at the approved provider and use verified HTTPS to Render. Require evidence of secure first-hop transport and trusted host handling. Deny all deployment aliases. Disable automatic previews and untrusted builds. Use isolated manually deployed reviewed revisions. Require a verified access restriction covering pages, assets and APIs before publishing. Evaluate provider access control first. If unavailable, seek separate approval for a tester gate before adding authentication. No release with public unrestricted staging or secrets accessible to previews.

### Request protocol

Reuse boundary.mjs operation matching and inbound allowlist in a server-only Next handler. Retain 8,192 URL characters, 262,144 JSON bytes and 15 seconds. Reject invalid UTF-8, malformed escapes, encoded path separators, dot segments, ambiguous query keys after decoding, duplicate sensitive headers, ambiguous cookies, control characters and unsupported content encodings. Preserve exact validated path and ordered query octets without reserialization. Require trusted first-hop rejection evidence for ambiguities erased by adapters.

Use Ed25519 through Node crypto and Java 21 JCA. Sign a fixed ordered sequence of UTF-8 fields with four-byte big-endian byte lengths, reserving 0xffffffff for absence. Include a protocol tag, staging, exact API origin, site ID, realm, key version, epoch seconds, 32 random nonce bytes encoded as canonical base64url without padding, uppercase method, request target, lowercase hex SHA-256 of actual body bytes, then values of accept, content-type, x-csrf-token, if-match, idempotency-key, x-correlation-id, origin, sec-fetch-site and filtered cookie in that order. Reject duplicate envelope fields. Strip client envelope and proxy headers. Never log proofs, callback queries, session material or request bodies.

Backend verifies bounded bytes and exact received target before application security, selecting a pinned public key by approved site, realm and version. Validate operation independently. Reject unsigned security inputs. Pass identical verified bytes and headers downstream only after durable nonce consumption. A valid envelope confers no user permissions. Disable redirects upstream. Allow only policy-validated OAuth redirects and separate permitted Secure HttpOnly host-only Set-Cookie values. Force no-store on protected successes, errors and redirects at every layer.

Generate distinct private keys outside the repository for each site and version. Pin public keys first, switch signer, drain the acceptance window, then retire old keys. Never reuse version IDs. Revoke compromised keys immediately. After database rollback or restore, fence ingress and rotate both identities before reopening.

### Approved D13 · dedicated PostgreSQL storage

The 53 tables cover domain state. Command receipts bind semantic retries to principals, webhook receipts preserve provider evidence, consumer receipts fence delivery and operator challenges bind staff sessions. None supplies general ingress nonce uniqueness. Process memory, ephemeral files and advisory locks lose protection on restart. An external atomic store adds another trust boundary and quota. A Bloom filter risks rejecting valid requests.

Use V0027 with one operational table `mergebase.ingress_nonce`. Columns would be deployment_id varchar(64), realm varchar(11) constrained to participant or staff, key_version varchar(32), nonce_digest bytea constrained to 32 bytes and expires_at timestamptz, all required. Primary key covers the first four columns. Index expires_at. Store SHA-256 of decoded nonce only alongside non-sensitive scope and expiry. No body, principal, cookie or credential.

Use a migration-owned, fixed-search-path SECURITY DEFINER function with qualified objects, revoked PUBLIC execution and explicit restricted runtime execution only. Deny direct table access. Check signed time against database clock within ±30 seconds. Derive expiry from database observation plus 120 seconds. Use INSERT ON CONFLICT DO NOTHING and return PL/pgSQL FOUND in an independent short transaction. Commit before dispatch, including for later application failure. Reject conflict, uncertain commit, clock anomaly, timeout or storage loss. Retry with a fresh envelope and existing business idempotency key. Bound lock and statement waits. Recheck freshness before dispatch.

Delete only expired nonce rows in indexed batches of at most 500 using skip-locked selection during reservations, including the first after startup. No idle polling. Expired rows may persist during suspension. Monitor backlog and reject new work at capacity without evicting live records. Fence clock regressions outside the permitted skew. Test simultaneous duplicates across connections, restart, rollback, retention boundaries, key overlap, clock skew, store outage, restore fencing and denied direct DML.

Keep V0001–V0026 byte-preserved. Proposed inventory becomes 27 migrations, 53 canonical tables plus one operational table, excluding Flyway history. Explicitly reconcile inventory checks and B17 bootstrap expectations before use. No new API, event, domain or dependency. Only V0027 is authorized.

### Database and operations

Under CP09R the retained selector with migrate:staging permits validation only. It cannot initialize or advance an existing database. Future migrations need separately authorized policy. See the [D03 handover](MANUAL_DEPLOYMENT_MASTER_GUIDE.md#retained-verification).

Use direct PostgreSQL 17 with exact unpooled Neon host, verified CA and verify-full. Bootstrap fresh restricted SQL identities in isolation using historical names, validate checksums and grants, retain the existing Neon names under D03-CP08 with MB_MANAGED_DB_IDENTITY=retained-bootstrap, then verify zero pending migrations and no elevated memberships or direct protected writes. Keep migration credentials out of runtime. Start with four connections, zero minimum idle and bounded reconnect. Native local tests cannot certify Neon privileges.

Expose only minimal liveness, authenticated application ingress and POST /api/v1/hooks/github with independent raw-body signature verification and durable evidence. Keep the participant callback at /api/v1/oauth/callback with PKCE and state. Recover failed deliveries by checking recorded evidence and requesting redelivery through authorized GitHub controls. No continuous delivery guarantee.

On wake, resume bounded durable batches under existing fencing. Check deadlines and authority on every command against current database state. Preserve competition, queue, reputation, notification, repository and reconciliation semantics. Avoid idle polling and synthetic keep-alives. Suspend on quota limits, preserve history and reconcile before resumption. No paid failover. Staff remains unavailable pending a trusted issuer, MFA and provisioning. Financial decisions lacking independent assertions remain denied even in simulation.

## Threats and verification gates

| Threat | Required negative evidence |
| --- | --- |
| Direct backend or forged forwarding | Reject missing, wrong-key, altered body, method, target, audience or headers before application dispatch |
| Cross-realm authority or substituted session | Reject swapped keys, cookies, site IDs and staff routes from participant |
| Replay | One winner during concurrency, no acceptance after restart or application rollback |
| Normalization and header injection | Exercise raw duplicate headers, encoded paths and ambiguous queries at both provider edges |
| CSRF | Reject wrong origin, missing token and cross-site writes even with valid forwarding |
| SSRF | Reject alternate host, redirect, authority override and injected forwarded fields |
| Credential disclosure and previews | Inspect bundles, provider logs, errors and untrusted build contexts for secret exposure |
| Protected CDN caching | Repeat across sessions and aliases, verify no cached or shared response |
| Privilege escalation | Deny elevated role inheritance, schema creation and direct financial mutations |
| Webhook forgery | Reject invalid raw HMAC and preserve conflicting delivery evidence |
| Financial bypass | Reject synthetic proofs, unavailable authority and real payment mode |

## Checkpoint register

CP0 passed locally. CP1 accepted including D13 and the subsequent D14 build decision. D14 approved local isolated builds. See [D02 qualification](D02_IMPLEMENTATION_REPORT.md) for CP2 through CP15 and open gates. No hosted, production, public-launch or provisioning approval. Preserve the running preview, 5 GiB disk reserve and sequential verification. Reconcile historical suites separately from new tests.
