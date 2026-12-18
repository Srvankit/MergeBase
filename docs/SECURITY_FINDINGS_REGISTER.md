# F16 security findings

No confirmed P0 or P1 regression within the simulated frontend. Connecting real users or funds without [server controls](BACKEND_SECURITY_REQUIREMENTS.md) remains blocked.

|Severity|Finding and evidence|Disposition|
|---|---|---|
|P2|No project response policy for framing, base URL changes or plugin embedding. No Next config in the baseline.|Resolved in frontend/next.config.ts. Existing production smoke asserts three CSP directives, nosniff, referrer policy and absence of X-Powered-By on two pages.|
|P3|Browser-controlled records and downloaded evidence outlive normal UI session changes.|Accepted for fictional data only. Disclose device scope and require retention controls before real use.|
|P4|No enforced script-source policy.|Deferred pending nonce/hash and caching design. An untested blanket restriction could break hydration.|

Credential review covered source, fixtures, documentation, configuration and production JS, HTML, CSS, RSC and JSON. Patterns included common provider tokens, key blocks, secret assignments and credential-bearing URLs. Two URL matches in tests/identity.mjs and tests/learning.mjs are rejection fixtures. No actual credential identified. Pattern matching cannot exclude arbitrary secrets or establish historical repository cleanliness. No raw values recorded.
