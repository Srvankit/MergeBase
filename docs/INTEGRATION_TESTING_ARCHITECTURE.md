# F14 validation

Run from the repository root using the existing PowerShell launcher. Build before the full Node suite because the homepage smoke test starts a production server.

```powershell
.\scripts\web.ps1 format:check
.\scripts\web.ps1 lint
.\scripts\web.ps1 typecheck
.\scripts\web.ps1 peers check
.\scripts\web.ps1 build
.\scripts\web.ps1 test
```

With the development server on port 3000, run `.\scripts\web.ps1 test:integration` in a second terminal. For production, start the built app on an unused port with `.\scripts\web.ps1 start -p 3122` and set `$env:INTEGRATION_PORT='3122'` for the test process. Omit that variable for development. Chrome is required. Optional RECORD=1 captures development screencast frame sequences for local FFmpeg encoding. Generated evidence stays under ignored coverage.

## Test design

The isolated Node suite composes existing identity, workflow, administration, profile, learning, company and notification fixtures. It checks actual provider records for [scenarios A through J](PLATFORM_INTEGRATION_WORKFLOWS.md). Existing suites independently exercise mode limits, source validation, immutable attempts, currency and date boundaries, candidate and Passport privacy, revocations, notification paging, role changes and administrative denials.

The browser test uses a fresh context. It reconstructs service checkpoints for proposal, funding, claim, revision, learning and queue history. Review decisions, financial authorization, recruitment actions, preference persistence and revocation run through browser controls. The revision consumes the browser's actual changes-requested log. Production skips development actions and checks marketplace, read-only finances, tenant denial, recruitment, account isolation and admin restrictions. This is a mixed service and UI journey. It does not assert that every step was manually entered in one uninterrupted browser session.

Widths are 320, 375, 390, 768, 1024, 1280, 1440 and 1920. Axe checks selected WCAG tags. Existing browser suites exercise focus return, keyboard interaction, theme and reduced motion. Other engines, physical devices, screen readers, full WCAG compliance and field performance remain unverified.

## Measurement protocol

Windows, local Chrome 159, 1440 by 1000, GPU disabled, reduced motion and default caching for warm production observations. The existing production scripts load each route twice, then read Navigation Timing duration and elapsed time after the expected heading and load event. These individual observations do not establish complete interactive readiness. Node measurements use in-memory fixtures, one warmup and eleven timed iterations. They exclude network and browser rendering. Synchronous replay and storage serialization still scale with history. No production load guarantee is implied.

## Review evidence

The local gallery at frontend/coverage/f14-review.html links 54 f14-*.png screenshots and 16 f14-*.mp4 recordings in that folder. The consent-funding, claim, review, revision and acceptance clips together document the contribution journey. Finance, authorization and queue clips use independent control examples. Discovery, response, sync, persistence, account, revocation, learning and switch clips cover remaining interactions. Persistence shows reload of saved preferences. Malformed history recovery is covered by Node tests and the fresh browser journey.

The implementation suite contained 548 baseline and 32 new tests. The original development F14 journey produced four axe scans and production one. Final audit coverage is recorded below. Warm local Chrome 159.0.8154.60 observations appear in [development status](../DEVELOPMENT_STATUS.md). The browser reads a local build and does not include remote network latency.

## Final engineering audit

F00–F12 supplied 491 cases. The initial F13 set of 47 produced 538. Ten F13 finalization cases produced 548. F14 added 32 implementation and 19 audit cases. All 599 ran with zero failures, disabled cases or skips. Existing tracked F13 tests are unchanged. All fourteen development suites passed. The additional fresh journey used no pre-seeded lifecycle decisions. F14 axe coverage includes eight checkpoint development scans, two fresh development scans and four production scans. All nine production browser suites and the production homepage smoke passed.

The original Hunter failure was a destroyed page execution context during the scan after the skill disclosure interaction. Code edits and development reloads were occurring during that run. Two independent audit runs passed, including a run after edits stopped. There was no reproducible fixture fault or product navigation failure. The precise triggering navigation was not captured. Keep the server stable while scanning. No retries, sleeps or relaxed scan assertions were added to Hunter.

Chrome decoded all 54 gallery screenshots and loaded positive durations for 16 clips. The original 52 screenshots were supplemented by fresh-passport and recovery. The finance clip was refreshed. Text extraction of the fresh one-page Passport showed one accepted contribution, two attempts, one repository, Unrated and the accepted revision. Private review findings and submission notes were absent. The local PDF, media, gallery and build caches are excluded from Git.

### Timing samples

Node 24.22.1, one warmup plus eleven measurements. Median validation of 120 catalogue records was 0.24 ms, construction and projection of a 12-update notification service was 11.42 ms and an authorized operator USD read was 5.96 ms. These are in-memory service calls. The static archive summary is precomputed. The inbox and operator still synchronously replay upstream data. Rendering, network, process startup and module import are outside these Node samples.

Windows Chrome 159.0.8154.60, local production server, 1440 by 1000, GPU disabled, reduced motion, dark theme, regular cache. After shutting down parallel browser jobs, two independent Chrome batches used one warmup and five measured navigations per route per batch. Inbox and settings used the notification fixture with production filtering. Other routes used the basic company fixture. Each pair is the median navigation duration and median elapsed time after heading and load in milliseconds.

| Route | Batch 1 | Batch 2 | F13 single navigation |
| --- | --- | --- | --- |
| Inbox | 48.7 / 126.7 | 38.1 / 96.4 | 25.5 |
| Settings | 59.3 / 115.6 | 40.8 / 93.7 | 54.3 |
| Company Talent | 30.5 / 76.9 | 28.7 / 79.2 | 45.1 |
| Passport | 41.8 / 80.1 | 37.4 / 77.0 | 51.7 |
| Learning | 67.4 / 102.4 | 46.6 / 94.2 | 52.0 |
| Practice | 41.8 / 82.6 | 50.2 / 105.1 | 45.7 |

Concurrent smoke jobs produced higher individual samples, including 96.9 ms for inbox navigation. Both isolated inbox medians exceed the single F13 sample, with individual results from 23.6 to 62.3 ms. A single earlier navigation is insufficient to attribute a regression to F14. Track inbox latency with controlled multi-run baselines and representative larger histories. No new polling or continuous replay was introduced. These observations are not field performance measurements.
