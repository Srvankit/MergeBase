# CP5 local measurements

Chrome in the production Next harness with Spring and disposable native PG17 on the Windows 11 development host (7.73 GiB visible, 1194 MiB available before this run). One browser engine, one scripted sequence, multiple isolated actor contexts, no artificial parallel load. Scripted IdentityIT catalogue and transient journey actors, no imported customer data. No production-scale dataset or traffic model. B17_COLD=1 and B17_FOREGROUND=1 with scripts/verify-native.ps1 -BrowserIdentity. Do not repeat the bounded cold experiment automatically.

## Guest Practice

Three independent fresh contexts each followed by one warm navigation after clearing synthetic guest choices. Cold browser storage, shared running application and server caches. Navigation start to first session dispatch is a client hydration proxy. Session and data are response times relative to navigation. Save readiness uses a Playwright trial click. Persistence requires the saved item after navigation. Times in milliseconds.

|Trial|Client probe|Session|Data|Actionable|Saved|Persisted|Free MiB|
|---|---|---|---|---|---|---|---|
|1 cold|761|830|994|2385|2455|2672|1128|
|1 warm|60|99|148|998|1029|1182|1086|
|2 cold|189|209|262|1129|1163|1369|1068|
|2 warm|60|72|124|989|1013|1232|1019|
|3 cold|170|188|236|1101|1135|1297|979|
|3 warm|73|82|130|992|1016|1161|923|

All six persisted. CP9-03 previously timed out at 20 seconds after guest 401 and opportunities 200. No reproduction here and no established root cause. Browser-context results cannot establish behavior after a full machine or provider cold start.

## Journey timings

Chrome sampled 803 API responses over 218.078 s after the six practice runs. Zero observed 5xx. Deliberate denials, interruption and command conflicts are part of this functional script, so zero observed 5xx does not establish the unexpected-error SLO. Nearest-rank p95 of completed Playwright responseEnd durations, including loopback transport. Missing failed-request timings excluded. Grouping by top-level route protects identifiers. The me group combines private operations including inbox and preferences. Admin timings cover the primary context only. No extrapolation to production.

|Operation group|Completed timings|p95 ms|
|---|---|---|
|read:opportunities|37|252|
|command:oauth|18|127|
|read:oauth|18|84|
|read:session|157|61|
|command:me|34|170|
|command:session|25|48|
|read:me|235|79|
|read:learning|3|48|
|read:developers|5|39|
|command:admin|3|34|
|read:admin|20|49|
|read:organizations|85|44|
|command:organizations|11|81|
|command:proposals|6|99|
|read:proposals|11|36|
|read:bounties|53|129|
|command:bounties|9|274|
|read:claims|15|91|
|command:claims|2|87|
|command:attempts|3|119|

Native EXPLAIN samples used recruitment_compare, candidate_org_id_user_id_key and recruitment_outreach. The small synthetic samples provide no evidence of high-cardinality scaling. See [approved targets](B17_VERIFICATION_PLAN.md). Staging mixed workload, pool saturation, independent load generation and monthly availability remain pending.

## Authority loss

After independent recruiter seat withdrawal with the page active, membership actions disappeared in 55,083 ms. Five observed session and membership requests including refresh and view updates, 4,997 measured bytes (headers and response bodies), 209 ms Chromium task duration over 55,100 ms. Task duration includes rendering and is not isolated process CPU. b17-authority.mjs checks hidden cancellation, no timer activity while hidden, offline invalidation and restored identity. B16 expiry test retains cancellation. Foreground checks start 55 seconds after publication or previous completion. Throttling, network latency and offline states can extend detection. This is not a revocation SLA. Server checks and cross-tab invalidation remain authoritative. No battery measurement or push service.

## Landing page field proxies

Chrome, reduced motion at 1280 by 800, production build on loopback, guest homepage without Spring. The initial immediate keyboard probe recorded a 1448 ms maximum interaction (above 200 ms), with no LCP yet reported. A second measurement waited for the first LCP entry and recorded 2376 ms LCP, 64 ms longest sampled event interaction, zero observed unexpected layout shift and 268338 transferred script bytes. Pre-paint input under contention remains a risk. These are two individual lab traces, not field INP, full-lifetime CLS or production percentiles.

The first probe sent Tab after the heading and fonts were ready. It had no positive LCP observation at sampling time. The later probe explicitly waited for a positive LCP entry. They measure different input windows. b17-visual.mjs retains the maximum Event Timing duration among observed interaction IDs, without attribution to a specific key or separation of input delay, processing and presentation. Zero LCP means missing evidence. Preserve the 1448 ms outlier as unresolved. A paired run should capture those components and long tasks with identical settings and initial input both before and after paint. Do not delay user input as a remedy.

## Targeted first-key study

Windows 11, Chrome 159.0.8154.113 headless, 1280 by 800, reduced motion, production Next build on trusted loopback HTTPS, no Spring, one page at a time. Each series starts a browser and server. Three independent contexts per phase, first page cold and another page in the same context warm. Only the first navigation per series includes fresh process costs. The tested interaction is a single Tab from the document to Skip to content. A separate six-key and reverse-Tab check verifies navigation. The original aggregate 1448 and 64 ms cannot be attributed retroactively to a specific key.

B17_TIMINGS=dom starts at attachment of the accessible link after navigation commit. B17_TIMINGS=1 alternates early (load, heading, document fonts ready) and paint (also wait for a positive LCP entry). These are triggers, not a guarantee that input precedes paint. Timing1 and timing2 exploratory observations used 700 ms collection. Timing3 and timing4 are the instrumented before comparison. Timing5 and timing6 use identical two-second collection after the fix. LCP can stop at first input. Missing LCP or keydown means no observed entry, never zero. Event Timing uses a 16 ms reporting threshold and rounded duration. Component sums may differ slightly. Frame is duration / script time for an overlapping long animation frame. Navigation is responseEnd. Longest task is zero if none met the long-task threshold. All durations in ms.

|Run|Trigger|Context|Tab time|First LCP|Delay|Handling|Presentation|Keydown|Longest task|Frame|Navigation|Script requests|
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| timing1 1 | early | cold | 960 | none | - | - | - | - | 229 | - | 144 | 14 |
| timing1 1 | early | warm | 360 | none | 4 | 30 | 670 | 704 | 122 | 660/26 | 7 | 11 |
| timing1 1 | paint | cold | 348 | 188 | 0 | 5 | 27 | 32 | 82 | - | 12 | 14 |
| timing1 1 | paint | warm | 376 | 220 | 5 | 3 | 25 | 32 | 114 | - | 9 | 14 |
| timing1 2 | early | cold | 272 | 160 | 16 | 3 | 37 | 56 | 0 | - | 12 | 14 |
| timing1 2 | early | warm | 267 | 184 | 17 | 3 | 36 | 56 | 76 | - | 7 | 14 |
| timing1 2 | paint | cold | 325 | 156 | 3 | 4 | 33 | 40 | 70 | - | 8 | 14 |
| timing1 2 | paint | warm | 367 | 172 | 4 | 3 | 33 | 40 | 104 | - | 8 | 14 |
| timing1 3 | early | cold | 301 | 172 | 4 | 30 | 31 | 64 | 0 | - | 14 | 14 |
| timing1 3 | early | warm | 274 | 216 | 17 | 3 | 36 | 56 | 93 | - | 6 | 14 |
| timing1 3 | paint | cold | 355 | 192 | 0 | 4 | 28 | 32 | 0 | - | 13 | 14 |
| timing1 3 | paint | warm | 390 | 224 | 1 | 5 | 35 | 40 | 107 | - | 11 | 14 |
| timing2 1 | dom | cold | 496 | none | - | - | - | - | 176 | - | 123 | 14 |
| timing2 1 | dom | warm | 335 | 296 | 4 | 97 | 43 | 144 | 138 | 99/92 | 11 | 14 |
| timing2 2 | dom | cold | 371 | none | 17 | 114 | 53 | 184 | 114 | 91/70 | 13 | 14 |
| timing2 2 | dom | warm | 347 | 288 | 3 | 82 | 43 | 128 | 153 | 83/77 | 13 | 14 |
| timing2 3 | dom | cold | 250 | none | 5 | 99 | 39 | 144 | 99 | 102/94 | 14 | 14 |
| timing2 3 | dom | warm | 626 | none | 4 | 168 | 92 | 264 | 228 | 173/158 | 29 | 14 |
| timing3 1 | dom | cold | 365 | none | 4 | 77 | 479 | 560 | 114 | 79/74 | 65 | 14 |
| timing3 1 | dom | warm | 168 | none | 12 | 45 | 23 | 80 | 61 | - | 8 | 14 |
| timing3 2 | dom | cold | 133 | none | 40 | 8 | 24 | 72 | 54 | 55/32 | 10 | 14 |
| timing3 2 | dom | warm | 209 | 188 | 11 | 44 | 26 | 80 | 90 | - | 8 | 14 |
| timing3 3 | dom | cold | 160 | none | 11 | 5 | 57 | 72 | 0 | - | 20 | 14 |
| timing3 3 | dom | warm | 201 | 176 | 10 | 45 | 33 | 88 | 83 | - | 7 | 14 |
| timing4 1 | early | cold | 329 | none | 0 | 3 | 357 | 360 | 80 | 407/96 | 62 | 14 |
| timing4 1 | early | warm | 248 | 196 | 13 | 3 | 33 | 48 | 84 | - | 7 | 14 |
| timing4 1 | paint | cold | 273 | 140 | 3 | 3 | 26 | 32 | 68 | - | 10 | 14 |
| timing4 1 | paint | warm | 282 | 164 | 3 | 3 | 26 | 32 | 84 | - | 7 | 14 |
| timing4 2 | early | cold | 241 | 140 | 1 | 3 | 36 | 40 | 65 | - | 11 | 14 |
| timing4 2 | early | warm | 240 | 196 | 14 | 3 | 32 | 48 | 84 | - | 6 | 14 |
| timing4 2 | paint | cold | 261 | 144 | 1 | 3 | 20 | 24 | 66 | - | 8 | 14 |
| timing4 2 | paint | warm | 283 | 172 | 2 | 3 | 27 | 32 | 89 | - | 7 | 14 |
| timing4 3 | early | cold | 265 | 160 | 17 | 4 | 35 | 56 | 73 | - | 9 | 14 |
| timing4 3 | early | warm | 268 | 176 | 1 | 3 | 28 | 32 | 89 | - | 8 | 14 |
| timing4 3 | paint | cold | 272 | 144 | 2 | 3 | 27 | 32 | 0 | - | 9 | 14 |
| timing4 3 | paint | warm | 288 | 168 | 2 | 3 | 20 | 24 | 85 | - | 6 | 14 |
| timing5 1 | dom | cold | 414 | none | 3 | 83 | 443 | 528 | 82 | 524/127 | 142 | 14 |
| timing5 1 | dom | warm | 258 | 236 | 10 | 46 | 8 | 64 | 134 | - | 11 | 14 |
| timing5 2 | dom | cold | 138 | none | 10 | 3 | 43 | 56 | 51 | - | 10 | 14 |
| timing5 2 | dom | warm | 203 | 176 | 10 | 44 | 10 | 64 | 84 | - | 9 | 14 |
| timing5 3 | dom | cold | 148 | none | 10 | 2 | 43 | 56 | 50 | - | 14 | 14 |
| timing5 3 | dom | warm | 208 | 184 | 10 | 45 | 9 | 64 | 88 | - | 7 | 14 |
| timing6 1 | early | cold | 395 | none | 17 | 4 | 435 | 456 | 97 | 531/134 | 71 | 14 |
| timing6 1 | early | warm | 246 | 172 | 13 | 3 | 0 | 16 | 85 | - | 9 | 14 |
| timing6 1 | paint | cold | 272 | 152 | - | - | - | - | 71 | - | 9 | 14 |
| timing6 1 | paint | warm | 318 | 248 | 4 | 3 | 17 | 24 | 100 | - | 10 | 14 |
| timing6 2 | early | cold | 238 | 144 | 13 | 3 | 9 | 24 | 70 | - | 12 | 14 |
| timing6 2 | early | warm | 253 | 212 | 14 | 3 | 7 | 24 | 90 | - | 6 | 14 |
| timing6 2 | paint | cold | 288 | 164 | - | - | - | - | 0 | - | 10 | 14 |
| timing6 2 | paint | warm | 296 | 180 | 2 | 3 | 19 | 24 | 78 | - | 10 | 14 |
| timing6 3 | early | cold | 259 | 152 | 4 | 4 | 16 | 24 | 77 | - | 10 | 14 |
| timing6 3 | early | warm | 257 | 216 | 4 | 22 | 7 | 32 | 85 | - | 8 | 14 |
| timing6 3 | paint | cold | 267 | 140 | 1 | 3 | 12 | 16 | 66 | - | 9 | 14 |
| timing6 3 | paint | warm | 300 | 224 | 5 | 3 | 16 | 24 | 92 | - | 7 | 14 |

### Findings

- The original focused sr-only reset returned the skip link to document flow. All 18 matched before observations recorded a layout shift with recent input (typically 0.0149). The fixed inset focus overlay produced zero such shifts in all 18 after observations. These shifts are excluded from standard CLS. One visible hero, no sampled active animations under reduced motion and no browser API calls in the matched observations. The hero is server-rendered. Motion feature loading is intersection-driven. A single hero does not measure React render count.
- First DOM cold keydown changed from 560 to 528 ms. First early cold changed from 360 to 456 ms. The latter includes 17 ms delay, 4 ms processing and approximately 435 ms to presentation. For DOM input, the theme control was not yet ready and a React DOM event listener ran for 78 ms. Early input occurred after theme initialization. The overlapping 531 ms frame included 134 ms of attributed scripts, with rendering starting near its end. No evidence supports blaming the entire delay on hydration, network or animation work. Initial server response was slower on fresh processes. Later DOM observations were 56 to 64 ms after the fix. Free memory varied, including only 332 MiB at the exploratory timing2 launch.
- The repeatable layout problem is corrected. The first-process presentation delay remains above the 200 ms interaction target. It needs representative device and rendering traces. No claim that the original slow event is eliminated, that every observation improved or that field INP passes. No delayed input, removed animation or skipped authorization.

## Final candidate and fresh browser control

Explicit tabIndex zero was added after the matched overlay comparison for WebKit keyboard access. On that final build, six fresh Chrome launches shared one trusted local server. The control was a minimal HTML page with a fixed skip link, button and heading, no app scripts or data. Identical reduced motion, viewport, heading and font readiness, Tab and focus assertion. The observed order was control 280 ms, homepage 416 ms, homepage 488 ms, control 88 ms, homepage 408 ms and control 96 ms. Median 96 versus 416 ms. The homepage presentation residuals were 413, 483 and 390 ms, with only 3, 5 and 3 ms event processing. The control also exceeded 200 ms once. No LCP entry had been observed at this first interaction.

One separate in-memory Chrome timeline of the final homepage recorded 368 ms keydown, 0 ms input delay, 3 ms processing and 365 ms residual to presentation. Largest observed renderer raster worker and GPU deferred request spans were each 196 ms, including 194 ms raster flush. Main frame 97 ms, layout 64 ms and script evaluation 35 ms. These nested whole-navigation spans cannot be added or assigned exclusively to the key. No raw trace retained. Cold presentation and raster work are the remaining focus. The evidence does not isolate a particular artwork or CSS rule or prove the cause of the historical 1448 ms maximum. Do not sacrifice the hero, delay keyboard access or disable hydration to mask this. At this earlier checkpoint V11 remained open pending rendering attribution and a supported cold interaction result.

## Final V11 methodology and disposition

**V11 — Passed** for the documented local diagnostic and triage scope. The owner explicitly confirmed this interpretation. The register calls for bounded instrumentation, publication of cold and serial timings and memory, and triage of every timeout. The verification plan requires three fresh-process guest Practice trials paired with three warm trials, six successful saves and no repeat stall. The original 20 s stall and 1448 ms aggregate maximum remain unexplained historically. See the earlier incident record and API distributions above. The owner kept representative INP qualification separately gated. No change to D09, no waiver of adverse evidence and no conclusion about field INP from a single key.

### Environment and procedure

- Windows 11, i5-11260H, 7.73 GiB, 721 MiB initially free, 41.50 GiB free disk, 5 GiB reserve. At preflight one Java and seven postgres processes, no observed Chrome, Edge, Firefox or Node process. 26 existing frontend cache directories. No unrelated process or system changes. CPU 6.3% and busiest GPU engine 2.9% at a preflight sample. During measurements observed 8 Chrome processes with approximately 550 MiB summed working set (shared pages may be counted more than once), system CPU 13.7% and busiest GPU engine 4.5%. These are snapshots, not peak process utilization. Chrome reported Intel UHD Graphics with rasterization and compositing enabled. No proof of software-only rendering. No deliberate throttling or parallel workloads.
- Next production build rz1NCKXGCh-J_Il1YZRTO, existing trusted HTTPS boundary on loopback, no shaping, 1280 by 800 CSS pixels, scale 1, headless Chrome. Standard homepage and business public content, including the disclosed illustrative preview, no API traffic on the measured pages. No private data or substitute business services. Spring and native PostgreSQL with the existing synthetic catalogue for Practice. From frontend run node tests/b17-render.mjs with baseline, profile, experiments, parts, motion or candidate as the single argument. Production assets and local TLS pair required. One series per mode. Each baseline group has three fresh browser launches and each diagnostic group two. Each cold process starts a new isolated context. Warm uses another page in that same context. Browser launch is timed separately. OS, GPU driver and server caches can persist.
- Early is the original homepage first Tab after load, heading visibility and fonts.ready. Business uses the same trigger at /business. Ready is a separate comparison after a positive LCP entry and selected appearance control, a hydration proxy only. No claim of full React readiness. Input starts at keydown on BODY and must focus the accessible Skip to content link. Event Timing duration ends at the next reported presentation. Delay precedes processingStart, handler time ends at processingEnd and residual presentation is calculated from quantized duration. Small component rounding differences are expected. All keydowns observed. No general INP estimator, complete visitor interaction set, representative device population or field sampling. The cold key often precedes observed LCP and can terminate LCP collection. Missing paint is not zero.
- Low-overhead series used buffered observers for Event Timing, long tasks, frames, shift and paint, a single key listener and a two-second observation tail. Capture followed measurement. Separate CDP runs introduce tracing overhead and overlap estimates use a key listener mark adjusted for delay. Script transfer on cold homepage was 268338 bytes and business 233723, warm zero observed transfer. No API requests, repeated hero or browser-side data bottleneck identified. The single observed homepage hero is not a React render counter. No React dev profiler or trace payload retained. Accessibility-tree cost was not independently isolated. Role queries and accessibility remained enabled.

### Baseline summary

|Route and window|Cache|Minimum ms|Median ms|Maximum ms|
|---|---|---|---|---|
|Home early|Cold|344|448|768|
|Home early|Warm|24|32|40|
|Home ready|Cold|24|24|24|
|Home ready|Warm|16|16|16|
|Business early|Cold|424|440|472|
|Business early|Warm|24|32|32|

With three observations nearest-rank p75 equals the maximum. No stable population percentile can be estimated. Early cold remains above 200 ms on both routes. The 768 ms observation had 461 MiB free and CPU 42%, versus 344 ms with 1210 MiB and 18%. That is observational, not causal. The earlier minimal HTML comparison on this machine also exposed browser startup cost. Fresh processes, warm page reuse and ready input separate some effects without manipulating the host.

### All first-Tab samples

Times in ms, CPU is system busy percentage over navigation through the observation tail, RAM in free MiB, H indicates appearance selected at input. Launch is the cost of the owning browser, not charged again on warm pages. Task and frame are maximum observed durations. Shift is summed observed score times 10000 including recent input. One traced sample recorded 0.0028 with recent input, insufficient to attribute it to focus. No recurrence of the 0.0149 document-flow shift. This is not lifetime CLS.

|Group|Run|Cache|Launch|RAM|CPU|TTFB|Load|Tab|H|LCP|Delay|Handler|Presentation|Keydown|Task|Frame|Shift|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| business | 1 | cold | 241 | 1160 | 21 | 279 | 416 | 465 | Y | - | 0 | 1 | 438 | 440 | 0 | 406 | 3 |
| business | 1 | warm | 241 | 1010 | 30 | 7 | 130 | 213 | Y | 184 | 2 | 4 | 18 | 24 | 53 | 103 | 0 |
| business | 2 | cold | 190 | 1214 | 22 | 9 | 120 | 184 | Y | - | 0 | 2 | 422 | 424 | 0 | 406 | 0 |
| business | 2 | warm | 190 | 1134 | 12 | 6 | 123 | 196 | Y | 180 | 2 | 2 | 28 | 32 | 0 | 95 | 0 |
| business | 3 | cold | 197 | 1186 | 27 | 10 | 186 | 235 | Y | - | 0 | 1 | 470 | 472 | 55 | 432 | 3 |
| business | 3 | warm | 197 | 1089 | 20 | 8 | 132 | 194 | Y | 184 | 2 | 2 | 28 | 32 | 52 | 96 | 0 |
| early | 1 | cold | 362 | 461 | 42 | 78 | 288 | 402 | Y | - | 1 | 6 | 762 | 768 | 90 | 796 | 0 |
| early | 1 | warm | 362 | 1207 | 9 | 9 | 203 | 269 | Y | 188 | 14 | 3 | 7 | 24 | 84 | 133 | 0 |
| early | 2 | cold | 208 | 1070 | 28 | 16 | 294 | 400 | N | - | 3 | 58 | 387 | 448 | 120 | 447 | 28 |
| early | 2 | warm | 208 | 1051 | 22 | 6 | 150 | 257 | N | 220 | 5 | 21 | 15 | 40 | 94 | 165 | 0 |
| early | 3 | cold | 186 | 1210 | 18 | 13 | 239 | 331 | Y | - | 0 | 3 | 341 | 344 | 84 | 416 | 28 |
| early | 3 | warm | 186 | 1095 | 12 | 5 | 189 | 257 | Y | 212 | 13 | 3 | 16 | 32 | 90 | 160 | 0 |
| ready | 1 | cold | 224 | 1252 | 21 | 15 | 297 | 741 | Y | 684 | 1 | 4 | 18 | 24 | 116 | 420 | 28 |
| ready | 1 | warm | 224 | 1137 | 18 | 7 | 207 | 313 | Y | 232 | 2 | 3 | 12 | 16 | 90 | 177 | 0 |
| ready | 2 | cold | 186 | 1108 | 21 | 13 | 218 | 664 | Y | 604 | 1 | 5 | 18 | 24 | 78 | 420 | 28 |
| ready | 2 | warm | 186 | 1138 | 13 | 7 | 177 | 278 | Y | 164 | 3 | 3 | 10 | 16 | 81 | 113 | 0 |
| ready | 3 | cold | 185 | 1230 | 19 | 11 | 285 | 711 | Y | 660 | 1 | 3 | 20 | 24 | 102 | 357 | 28 |
| ready | 3 | warm | 185 | 1134 | 14 | 9 | 227 | 336 | Y | 212 | 6 | 3 | 8 | 16 | 107 | 153 | 0 |
| trace | 1 | cold | 222 | 1076 | 27 | 55 | 312 | 426 | Y | - | 1 | 8 | 368 | 376 | 0 | 486 | 28 |
| trace | 2 | cold | 209 | 930 | 25 | 12 | 285 | 362 | Y | - | 15 | 7 | 402 | 424 | 133 | 496 | 28 |
| mask | 1 | cold | 220 | 1005 | 21 | 12 | 228 | 306 | Y | - | 16 | 4 | 364 | 384 | 73 | 371 | 0 |
| mask | 2 | cold | 228 | 1074 | 32 | 18 | 234 | 310 | N | - | 4 | 32 | 389 | 424 | 88 | 469 | 28 |
| network | 1 | cold | 209 | 852 | 31 | 45 | 245 | 386 | Y | - | 1 | 5 | 266 | 272 | 0 | 314 | 28 |
| network | 2 | cold | 191 | 1073 | 19 | 10 | 226 | 299 | Y | - | 18 | 5 | 193 | 216 | 79 | 282 | 28 |
| pattern | 1 | cold | 217 | 993 | 25 | 12 | 237 | 323 | Y | - | 14 | 4 | 366 | 384 | 77 | 441 | 0 |
| pattern | 2 | cold | 189 | 1125 | 30 | 12 | 237 | 325 | N | - | 4 | 27 | 401 | 432 | 89 | 431 | 28 |
| wash | 1 | cold | 213 | 911 | 23 | 19 | 278 | 357 | Y | - | 0 | 3 | 348 | 352 | 115 | 404 | 28 |
| wash | 2 | cold | 194 | 1035 | 25 | 13 | 249 | 317 | Y | - | 18 | 3 | 363 | 384 | 97 | 438 | 28 |
| bundle | 1 | cold | 210 | 1040 | 20 | 57 | 254 | 366 | Y | - | 1 | 6 | 378 | 384 | 89 | 478 | 28 |
| bundle | 2 | cold | 188 | 1045 | 24 | 12 | 213 | 278 | Y | - | 14 | 3 | 376 | 392 | 66 | 422 | 0 |
| gradients | 1 | cold | 189 | 1060 | 16 | 15 | 213 | 282 | Y | - | 18 | 4 | 274 | 296 | 82 | 299 | 28 |
| gradients | 2 | cold | 195 | 1055 | 17 | 16 | 226 | 293 | Y | - | 17 | 3 | 268 | 288 | 67 | 281 | 0 |
| rings | 1 | cold | 222 | 1106 | 21 | 15 | 326 | 406 | Y | - | 17 | 3 | 340 | 360 | 137 | 356 | 28 |
| rings | 2 | cold | 242 | 1020 | 28 | 11 | 258 | 325 | Y | - | 19 | 3 | 362 | 384 | 112 | 352 | 28 |
| signals | 1 | cold | 189 | 1074 | 21 | 12 | 218 | 297 | Y | - | 0 | 3 | 317 | 320 | 72 | 327 | 0 |
| signals | 2 | cold | 226 | 994 | 22 | 17 | 222 | 286 | Y | - | 18 | 3 | 355 | 376 | 91 | 406 | 28 |
| motion | 1 | cold | 205 | 1092 | 43 | 55 | 273 | 368 | Y | - | 0 | 4 | 364 | 368 | 84 | 359 | 27 |
| motion | 2 | cold | 187 | 1106 | 30 | 12 | 239 | 315 | Y | - | 17 | 4 | 419 | 440 | 74 | 403 | 0 |
| chip | 1 | cold | 299 | 842 | 32 | 13 | 201 | 267 | Y | - | 13 | 3 | 352 | 368 | 84 | 409 | 28 |
| chip | 2 | cold | 223 | 971 | 46 | 10 | 232 | 303 | Y | - | 16 | 4 | 380 | 400 | 0 | 388 | 28 |
| tint | 1 | cold | 341 | 591 | 36 | 79 | 262 | 369 | Y | - | 1 | 4 | 524 | 528 | 76 | 560 | 28 |
| tint | 2 | cold | 210 | 880 | 27 | 14 | 217 | 299 | N | - | 3 | 34 | 299 | 336 | 88 | 354 | 28 |
| unchanged | 1 | cold | 201 | 861 | 27 | 11 | 246 | 327 | Y | - | 0 | 3 | 381 | 384 | 97 | 386 | 28 |
| unchanged | 2 | cold | 198 | 884 | 27 | 18 | 280 | 354 | Y | - | 17 | 3 | 404 | 424 | 119 | 483 | 28 |

### Trace attribution

Two instrumented first Tabs took 376 and 424 ms, within the variability of untraced launches. No reliable overhead correction is possible. Each cell below is maximum full span / largest overlap with the key window, in ms. Overlapping tracks must not be summed.

|Trace event|Run 1|Run 2|
|---|---|---|
|Renderer raster worker|215 / 123|224 / 143|
|GPU deferred request|215 / 123|224 / 143|
|EvaluateScript|47 / 7|45 / 8|
|Style update|25 / 1|28 / 1|
|Layout|85 / 1|103 / 1|
|Paint|5 / 1|7 / 1|
|Layerize|1 / 0|1 / 1|
|Font decode|2 / 0|2 / 0|

Presentation dominated. The raster and GPU spans overlap and explain only part of the residual. Both runs loaded two fonts with small observed decode and font invalidation spans. No large measured image decode, SVG host initialization, layerization or rule invalidation span. Composite and accessibility events were not sufficiently resolved to allocate their own cost. The server-rendered hero, theme subscription, deferred Motion feature import, visibility observer and offscreen pause were inspected. No evidence supports changing React architecture, data fetching, authentication timing, chart initialization or dashboard rendering. No large filter, scroll activity, focus overlay or opacity animation was isolated as the principal cause.

### Controlled experiments and decision

Only temporary local init styles on decorative elements were varied. All controls remained present and the semantic keyboard assertion ran in every group. No network authority, persisted preference, authentication, data, or production CSS change. Styles were discarded on browser close. Two samples per experiment are directional only.

|Group|Question and change|Outcome and decision|
|---|---|---|
|network|Isolate the decorative hero SVG while retaining dimensions and interactive pins|272 and 216 ms. A rendering contribution is plausible. Removing the approved centerpiece is unacceptable.|
|mask, wash, pattern|Remove radial mask, replace hero background gradients or suppress junction dots separately|No consistent solution. Loss of edge fade, depth or grid unjustified.|
|bundle, rings, signals|Suppress parallel curves, circles or moving highlights separately|No isolated group accounted for the full delay. Keep topology and motion.|
|gradients|Replace gradient strokes with currentColor|296 and 288 ms, still slow and visibly flatter. Reject.|
|tint, chip, unchanged|Approximate approved stroke colors selectively against a same-series unchanged control|Tint 528/336 and chip 368/400 versus unchanged 384/424. Neither demonstrated a reliable improvement.|
|motion|Restore normal motion under the same early trigger|368/440 ms with 67/68 sampled animations. Reduced motion also exhibited stalls. Keep motion and existing offscreen controls.|

No permanent runtime candidate was justified. There is no claimed speedup or second release build. The unchanged control is the closing comparison. The original and closing captures were visually inspected. All assets, hierarchy, skip link, focus outline, pins, gradient and typography remain present. The focus overlay intentionally covers part of the logo only while focused. Retain the cold rendering risk for representative testing. Require mobile and desktop cohorts with realistic network, GPU and memory, full navigation interaction distributions, route and device p75, missed entries, trace attribution and independent review before promotion.

### Practice cold-process acceptance

The previous six contexts shared one browser. Corrected B17_COLD in the existing BrowserIdentity harness uses three distinct Chrome processes and clean profiles, each followed by a warm navigation after clearing synthetic guest choices. Keep the same 20 s locator timeout. Node monotonic timing starts before navigation. Browser TLS duration and first byte are relative to navigation. Session dispatch is a hydration proxy. API columns distinguish observed request and response. Ready includes a trial actionability click. Click is actual click dispatch start. Saved is visible Remove from saved with the guest reference key present. Persisted is visible state on the saved page, then a full reload check. No user values retained. Warm TLS rounds to zero on reuse.

|Run|Cache|Launch|TLS|First byte|Session dispatch|Session response|Data dispatch|Data response|Ready|Click|Saved|Persisted|Reload|Free MiB|
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | cold | 499 | 10 | 64 | 285 | 332 | 341 | 465 | 850 | 850 | 882 | 1134 | 1262 | 808 |
| 1 | warm | - | 0 | 8 | 63 | 82 | 89 | 125 | 996 | 996 | 1032 | 1173 | 1365 | 790 |
| 2 | cold | 206 | 1 | 8 | 210 | 230 | 236 | 276 | 746 | 746 | 773 | 913 | 1052 | 826 |
| 2 | warm | - | 0 | 3 | 46 | 68 | 69 | 108 | 967 | 967 | 993 | 1153 | 1281 | 768 |
| 3 | cold | 182 | 1 | 7 | 200 | 214 | 220 | 250 | 714 | 714 | 738 | 881 | 1010 | 798 |
| 3 | warm | - | 0 | 3 | 53 | 60 | 62 | 99 | 960 | 960 | 985 | 1114 | 1265 | 827 |

Six effective saves and six reloads passed. Cold readiness min/median/max 714/746/850 ms, warm 960/967/996 ms. Data arrived sooner warm but the actionability interval was longer. No repeat timeout. No claim that the original timeout is impossible. Historical local API and pool observations remain historical. Preserve p95 read 500 ms, command 1000 ms, unexpected errors below 1%, pool below 80%, LCP 2.5 s, INP 200 ms, CLS 0.1 and 99.5% monthly availability as D09 targets. Production evidence remains outstanding.
