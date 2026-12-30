# B17 safeguards · 25 binding controls

D numbers reference [approved decisions](B17_RELEASE_DECISIONS.md). BP37–38 and BP40 denote the F17 infrastructure blueprint and roadmap. L means isolated local tests with no external service unless specified. B and C require deployment and launch evidence respectively. A/B/C identify the earliest stage blocked by each failed check in order. A failures also block later states. Missing external proof remains blocked. Numeric decision lists use a D prefix per group.

Each control gates the referenced workstream. Require its evidence in [verification](B17_VERIFICATION_PLAN.md) and reopen failures. Existing domain invariants remain binding.

| ID | Required control | Workstream | Source | Decisions | Verification | Environment and prerequisite | Failure action |
|---|---|---|---|---|---|---|---|
| B17-SG01 | Boot rejects missing or mixed profiles and unsafe defaults | R02 | BP37 | D02 | Invalid profile boot matrix | L | A stop startup |
| B17-SG02 | Keep private material out of browser, logs and artifacts, prove rotation | R03 | BP38 | D03 | Canary scan and denied stale secret | L+B vault custodian | A/B revoke and stop |
| B17-SG03 | Separate host cookies, sessions, CSRF and staff authority | R06 | B02/03 | D02/05 | Replay wrong-realm cookie and expired MFA | L+B issuer | A/B deny session |
| B17-SG04 | Reject live money paths and unapproved financial correction | R08 | B08/12 | D07 | Reject live flags and prove no money egress | L+B network owner | A/B freeze |
| B17-SG05 | Protect V0001–25 and runtime least privilege | R05 | BP40 | D04 | Compare Flyway checksums and deny runtime DDL | L+B DBA | A/B halt migration |
| B17-SG06 | Require independent recovery keys and isolated reconciliation | R05 | BP38/40 | D04 | Decrypt isolated backup and match obligations and permissions | L+B recovery custodian | A/B keep writes closed |
| B17-SG07 | Drain and roll back compatible digests only | R12 | BP38 | D01/11 | Drain and revert digest on compatible schema | L+B registry | A/B stop rollout |
| B17-SG08 | Reject reachable synthetic fixtures on outage and in build | R15 | B16 RG08 | D02/11 | Build graph, marker scan and unavailable UI | L | A reject build |
| B17-SG09 | Require denial evidence for threat model controls | R09 | BP40 security | D03/05/08 | Negative access suite and independent review | L+B security reviewer | A/B block exposure |
| B17-SG10 | Recheck tenant, consent and publication at disclosure and restore | R16 | B13–15 | D08/13 | Withdraw consent, restore, verify no disclosure | L+B privacy reviewer | A/B suppress projection |
| B17-SG11 | Restrict logs to safe fields and restrict audit access separately | R10 | BP38 | D12/13 | Seed synthetic sensitive fields and check exports and ACLs | L+B private collector | A/B disable export |
| B17-SG12 | Report load, environment and all failures with percentiles | R11 | BP38 | D09 | Publish dataset, load, percentiles and exclusions | L+B representative host | A/B reject claim |
| B17-SG13 | Preserve keyboard, motion, AT and chart alternatives | R14 | F15 UX | D10 | Keyboard and contrast review then actual speech tests | L+C NVDA and VoiceOver | A/C block affected release |
| B17-SG14 | Distinguish actual devices from engines and outages from authentication | R13 | B16 RG04 | D10 | Match signed-in reports to engine and device versions | L+C phones | A/C withhold compatibility |
| B17-SG15 | Require independent external provenance before provider claims | R07 | BP40 | D06/14 | Compare sandbox receipts with authorized grant manifest | B GitHub sandbox | B hold promotion |
| B17-SG16 | Protect CI order, approval and immutable artifacts | R15 | BP38/B15/B16 CI | D11 | Compare workflow order, required checks and approval denials | L+B GitHub admin | A/B reject delivery |
| B17-SG17 | Preserve ancestry, recovery ref and reviewed change scope | R18 | BP40 | D11/14 | Compare refs, tree, migration and path inventory | L | A stop finalization |
| B17-SG18 | Serialize heavy jobs and stop before 5 GiB reserve | R11 | BP37 | D01/09 | Measure before each batch and verify no overlap | L | A pause for capacity |
| B17-SG19 | Block public exposure until signed launch gates | R18 | BP40 | D14 | Inspect launch approval against exact digest | C owner and external reviewers | C deny launch |
| B17-SG20 | Never automatically repeat uncertain writes, preserve replay evidence | R12 | B01/08 | D07 | Drop reply and reconcile one effect after restart | L+B sandbox | A/B hold unknown |
| B17-SG21 | Fence obsolete responses and deny revoked authority on server | R09 | B16 J14 | D08 | Delay reply after revocation and measure foreground refresh | L+B two accounts | A/B hide and deny |
| B17-SG22 | Retain independent financial approval and immutable balanced journals | R08 | B12 | D05/07 | Reject self-approval and reconcile duplicate postings | L+B gateway | A/B freeze decision |
| B17-SG23 | Reject untrusted hook bodies and conflicting receipts | R07 | B05 | D03/06 | Reject bad signatures and conflicting duplicate evidence | L+B provider sandbox | A/B isolate delivery |
| B17-SG24 | Preserve all accepted historical tests and reporting boundaries | R18 | B16 CP9 | D14 | Compare baseline manifest and unique pass counts | L and hosted CI | A reopen missing evidence |
| B17-SG25 | Escalate held decisions without adding operator powers or automatically replaying exhausted deliveries | R16 | B15 handoff | D15 | Exercise refusal and trace escalation owner | L independent policy reviewer | A withhold affected action |

No merges or new IDs required. SG03 isolates sessions, SG21 handles later loss of authority. SG04 excludes real processing, SG20 prevents duplicate effects, SG22 preserves independent decisions and SG25 forbids invented remedies. SG15 covers provider evidence, SG19 release permission. Prior F/B safeguards remain cumulative. Network denial is part of SG01/05/09, and the D08 cadence is measured under SG12/21 without promising instantaneous detection.
