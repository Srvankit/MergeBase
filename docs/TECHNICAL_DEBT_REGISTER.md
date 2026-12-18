# F16 risk register and F17 closure follow-up

|Priority and scope|Impact and likelihood|Owner and action|
|---|---|---|
|P0 before live use|Client-controlled identity and money could be forged, likely if exposed as authority|Backend and security must enforce [server gates](BACKEND_SECURITY_REQUIREMENTS.md) before any live use|
|P1 before live use|Local data exposure or stale writes on shared devices, likely with real data|Privacy and platform must scope reads, support revocation and atomic versioning|
|P2 integration planning|Large workflow replay and typed JSON assumptions can obscure malformed states, medium|Domain team to add schema fixtures before changing adapters|
|P2 release validation|Assistive technology and hardware differences can hide navigation or motion defects, medium|QA to verify real devices, screen readers and keyboard-only journeys|
|P2 intermittent focus|Escape occasionally observed before trigger focus in the development browser test. Initial F17 failure was not reproduced in two original retries or four closure runs. Cause unconfirmed.|Frontend QA owns B16 keyboard and reduced-motion repetition on isolated and loaded workers, manual mobile focus checks and B17 sign-off. Preserve exact focus assertion.|
|P3 tooling|Windows paths, machine load and runtime-specific launcher can impede reproduction, high|Developer tooling to isolate browser workers and test clean installs|
|P3 evidence hygiene|Two extra F15 videos outside manifest can inflate counts, medium|QA to count only listed recordings and isolate new runs|
|P4 hardening|Script CSP deployment can break inline bootstrap, medium|Platform to assess report-only policy and caching tradeoffs|

Live-use risks describe consequences of using simulated authority in production. They do not prevent review of the offline frontend.
