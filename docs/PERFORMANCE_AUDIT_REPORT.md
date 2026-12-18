# F16 production measurements

## Accepted local checkpoint

The original unmatched observations below remain historical evidence. At finalization, one Chrome page alternated local builds on ports 3115 and 3116, reversing order each pair after one warm-up per build. Same GPU, viewport, theme and reduced-motion settings as below, fresh public context, no account fixtures, same navigation and visible-heading method with a 650 ms pause. Across 16 pairs, median load was 70.00 ms for F15 and 69.65 ms for F16. Median heading readiness was 105.65 ms (102.5–136.5) and 104.90 ms (85.6–131.3) respectively. F16 was slower in four pairs. The earlier slowdown did not recur here. This does not establish a production performance guarantee.

The isolated 157e98d archive reused copies of installed packages. The first build was stopped during prolonged compilation. Only the ignored copy used a Tailwind scan base restricted to src on retry. Its CSS omitted the unused 20-byte resize utility. Warm-up document height, heading text, geometry and font family matched. Raw timings are in ignored frontend/coverage/f16-final-pairs.json. Retain representative hardware and longer profiling as release checks.

## Original cumulative audit

Chrome on Windows, GPU disabled, local port 3125, 1440 × 1000 dark with reduced motion. One warm-up and five same-context navigations per route. Medians use Navigation Timing duration, performance.now after waiting for a visible main h1, accumulated layout shift excluding recent input and encoded JS resource body sizes after another 650 ms.

|Route|Load ms|Heading ms|Shift|JS KiB|
|---|---:|---:|---:|---:|
|/|99.5|157.7|0.001|261.463|
|/marketplace|54.9|157.9|0.066|345.682|
|/bounties/funded-1|39.4|101.0|0.001|264.387|

Homepage headings ranged from 124.1 to 185.9 ms. The initial [F15 table](F15_VISUAL_TRANSFORMATION_REPORT.md) reported 107.2 ms. This slower observation deserves a controlled paired rerun before setting budgets. It includes automation latency and follows heavy browser activity. There was no simultaneous control build or change to homepage code. Marketplace remains the largest measured payload and shift. These samples do not measure field Core Web Vitals.

Static chunks on disk contained 56 JS files (2,032,839 bytes total, largest 229,528), 13 CSS files (107,724 bytes total) and zero adjacent .map files. Disk size does not represent one route download. Shared client shell and projections merit profiling before any split.

Six marketplace-to-home full navigation cycles with CDP garbage collection ended identically at one document, 1,480 nodes and 365 JS event listeners. No accumulating count in this probe. It does not rule out detached objects or leaks during long single-page sessions. Landing motion disconnects observers on cleanup and marks offscreen heroes for CSS pause. Admin expiry and marketplace debounce timers clear on cleanup. Storage and pageshow subscriptions have removal paths. No continuous CPU, battery, React commit or heap-retainer trace. Run sequentially on small machines as parallel browser runs consumed most available memory.
