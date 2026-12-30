# Browser and accessibility qualification

Windows 11, Next production build, loopback TLS and controlled native Spring identity. Run scripts/verify-native.ps1 -BrowserIdentity with B16_TARGETED=1 for journeys only. Remove that variable to capture the responsive matrix. Select B17_ENGINE chrome, msedge, firefox or webkit, with B17_EXECUTABLE for cached engines and NODE_USE_SYSTEM_CA=1 for the interrupted-response Node helper. Do not disable TLS verification. J01–15 follow tests/b16-spring.mjs. Synthetic OAuth upstream returns a redirect in Chromium. WebKit cannot fulfill a 302 through Playwright, so the test upstream serves a same-destination script navigation for portable engines. The application callback and provider state checks remain operative. Portable interruption fetches once and cuts off the reply. No redirected external OAuth or real payment qualification.

- Chrome and Edge completed the signed-in sequence. Chrome additionally measured background-independent seat loss. Windows Playwright WebKit 2388 reported 27.2. First attempt rejected the simulated redirect. The next failed local CA validation in route.fetch. After enabling system trust a simulated funding request returned 503. Preserve this interruption even if a subsequent fresh fixture succeeds.
- Cached Firefox 1572 and project Playwright expecting 1586. The guest Practice request returned 200. A four-second in-page probe saw four articles and four Save buttons, yet the driver returned zero exact Save button locators at the 20-second timeout. This is consistent with the B16 driver limitation. Cause unconfirmed. At that checkpoint there was no successful authenticated Firefox run. Do not count outage probes as signed-in tests.

## WCAG 2.2 AA target and visual evidence

Chrome local ignored b16-visual-szp8ef set, 80 width/route observations plus alternate theme. Inspected samples at Marketplace 320, Funder, Passport and Inbox 375, Company 390, Hunter 768, Maintainer 1024, specification 1440 and Learning 1920. Sampled light settings and dark dashboards retained hierarchy, typography and legible boundaries. Funding chart identified simulated USD 27.56 with data alternative. No sampled horizontal overflow. Computed text samples 5.48 and 6.28. These do not certify all states or non-text contrast.

Chrome b17-visual.mjs at 1280 with reduced motion. Tab reached Skip to content, brand, Discover, Bounties, Learn and Talent. Shift+Tab returned to Learn. Inspected tab-0 and tab-4 captures under b17-focus-tk83i2. Skip text was visible flush to the upper edge with a partially clipped outline. Learn had a clear green ring. Check skip focus under zoom. Journey assertions cover dialog Escape and focus return, chart Home and alternative table, accessible control names, feedback, empty and restricted states. Outage probes check Refresh and status. Scripted keyboard and visual inspection do not establish spoken feedback, complete validation messaging, all focus orders or WCAG conformance.

## Required real-environment runs

Record exact candidate, device, OS, browser, assistive technology version, input settings, route, steps, expected and actual speech or behavior, severity and redacted evidence. Use authorized synthetic accounts on isolated staging. Block support claims on any unresolved critical task.

1. Physical Android Chrome. From portrait use touch, enlarge text, open search with keyboard, filter Practice, save and reload. Rotate with modal open, dismiss, check focus, scroll and tap targets. Repeat signed in with offline and restored connectivity.
2. Physical iOS Safari. Repeat on actual hardware, zoom to 200%, check safe areas, software keyboard, OAuth return, Back, session loss and foregrounding after revocation. Verify no private history after logout.
3. NVDA with Firefox. Use browse headings and landmarks, Tab, Shift+Tab and form mode. Trigger invalid input, loading, empty and restricted states, notification dialog and Escape. Require accurate labels, single announcements, logical focus and usable chart table without color.
4. VoiceOver with Safari. Use rotor and swipe through the same sequence, activate controls, verify announcements and return focus, check reduced motion, contrast and chart values against text. Repeat desktop keyboard at 400% reflow. Obtain independent review.

All four manual gates remain outstanding.

## Final engine evidence

Installed Chrome 159.0.8154.113 and Edge 159.0.4402.78. Cached Firefox 159.0. On a fresh fixture WebKit 27.2 completed BrowserQualification including simulated funding and repository suspension, 765 responses with zero 5xx over 174611 ms. The prior failure was reported at sponsor initiation, with the last recorded path under proposals. No automatic retry of a financial command. Retained database evidence identifies a deadlock. See the follow-up below. Unavailable backend separately passed in all four engines.

## Targeted follow-up

The failed WebKit cluster 59ec2b33-ef66-499f-a897-4edbf80cda5b logged a deadlock at 01:14:50.735 IST on 30 December 2026. The Spring 503 followed at 01:14:50.746. PostgreSQL reported reciprocal transaction waits between finance_step and governance. The finance_guard sponsor account FOR SHARE was the failing lock. V0018 takes the proposal, issue and funding locks before checking the sponsor. V0016 calls governance_role (V0015 locks session, account and role FOR UPDATE) before locking a reviewed proposal. This inverted order explains the observed cycle. The statement log does not identify every bound argument. Problems maps database and transaction failures to 503.

PostgresFinance commits the intent before dispatch. This failed dispatch step precedes the provider call. Never infer absence of a durable intent from a 503. Reconcile the original command and receipt under current authority. A new fixture passing cannot close the concurrency issue. The original acceptance condition required a reviewed consistent lock order across both paths and a concurrent review versus dispatch regression proving one durable effect, preserved authorization checks and no duplicate provider dispatch. That diagnostic pass preceded the approved V0026 correction. No financial retries were added.

Playwright 1.66.0 expects Firefox 162.0 revision 1586. The verified archive is 134618404 bytes with 358.41 MiB extracted at 4 KiB allocation units. Combined peak about 487 MiB before support tools and working space. Installation requires the 5 GiB reserve throughout, followed by headroom for a separate disposable native cluster. An installation preflight stopped before download as free space fell to 5.46 GiB. Revision 1572 remains intact.

## Authorized Firefox 1586 and V0026

After storage returned to 42.65 GiB, the existing Playwright 1.66.0 CLI downloaded the official Firefox 162.0 browser under the process-scoped temporary mb-b17-firefox-1586 directory. Existing support utilities were copied locally. Revision 1572 and previous evidence remained intact. No package or trust-store change. For a repeat run set B17_ENGINE to firefox and B17_EXECUTABLE to the isolated firefox-1586/firefox/firefox.exe. Use process-scoped system CA trust for the local HTTPS request helper.

The exact Save button role query found four matches on Practice. Its first match was an enabled visible BUTTON with the expected label and no page exception before the check. The guest save, navigation and reload persisted. All authenticated journeys continued through separate staff authority, interrupted preferences, restart, simulated finance, independent settlement and repository suspension. Funding initiation returned 202. The complete Firefox sample observed 778 API responses and zero 5xx over 144431 ms. The revision mismatch is the leading explanation for the old locator failure. No selector substitution or application workaround was required.

## Cross-engine financial rerun

Post-correction Windows runs used the V0026 disposable schema, separate synthetic identities and the production Next build. Each executed the entire sequence. Counts cover the observed participant context and are not separate automated tests.

|Engine|J01-15|Initiation|Observed responses|5xx|Elapsed ms|
|---|---|---|---|---|---|
|Firefox 162.0 revision 1586|Passed|202|778|0|144431|
|WebKit 27.2 revision 2388|Passed|202|770|1|143395|
|Chrome 159.0.8154.113|Passed|202|798|0|125716|
|Edge 159.0.4402.78|Passed|202|802|0|149380|

Every journey required a pending simulated 2756 minor-unit receipt, accepted signed confirmation, persisted bounty identifier and subsequent obligation of 2505 with zero payable before adjudication. The first WebKit follow-up counted a 5xx without a route. Its retained PG log showed no database error and the application output had no Problems 503. With added status instrumentation on the updated overlay build the WebKit journey passed again with 768 responses in 179372 ms. The single 502 was a GET in the me group at 22629 ms. Funding returned 202. The first aggregate-only 5xx cannot be retroactively assigned this same status. No financial rerun was triggered from an uncertain command.

### Skip-link verification

The original focus style shifted the header and clipped the skip-link ring. The replacement uses a fixed inset link while focused. The first mobile WebKit check focused a button, reproduced at desktop and on a minimal page containing an ordinary link followed by a button. Explicit tabindex zero on the control restored first-link navigation. The production link now supplies that native order explicitly. Verified the same first Tab, accessible name, inset rectangle, hit target, stationary banner and Enter navigation to #main in Chrome, Edge, Firefox 1586 and WebKit at 375 and 1280 px. No locator changes or special keyboard modifiers required. Desktop engines do not establish physical device or spoken accessibility acceptance.

### Final WebKit checkpoint

The explicit-tab-order rerun stopped during saved-item rediscovery after an execution interruption. Elapsed test time 2970 seconds. The cluster log had a gap from 10:45:54 to 11:35:38 IST. No timeout or assertion was changed. The fresh run completed in 155.6 seconds. Over 147224 ms of sampling it returned 770 responses, including one 502 GET in the me group at 23609 ms during the deliberate restart and durable rediscovery phase. The settings and saved-item assertions subsequently passed. Funding initiation returned 202. No new 503 was identified. Record the interruption separately from normal traffic and preserve the earlier unclassified 5xx.

## Final local V11 evidence

Chrome 159.0.8154.113 repeated the authenticated journey on the existing production build. Three fresh launches with paired warm Practice navigations passed all six saves and reloads. The separate [rendering trials](B17_PERFORMANCE_REPORT.md) kept keyboard focus assertions. Manual comparison of the opening and closing unmodified homepage at 1280 by 800 showed the same artwork and layout. Both captures had SHA-256 6efcc3cb34811082531ae77e9390fd64d30c0eae9d275197eeef9ef9daff7de2. This covers one viewport and state. Prior Edge, Firefox and WebKit journeys remain earlier evidence. No shipped UI changed. Physical devices, assistive technology and independent review remain outstanding.
