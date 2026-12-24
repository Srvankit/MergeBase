# API and authorization matrix

B11 maps submit, attempts, review and governance. Cumulative coverage is 52/73 mapped and 49 success paths with a configured verifier. Two identity operations remain restricted and one reporting operation is partial. See [contribution rules](CONTRIBUTION_VERIFICATION_ARCHITECTURE.md).

- GET /claims/{id}/attempts supplies the private command ETag, including for an empty page. Use the caller's current tag as If-Match on either POST with CSRF and a UUID idempotency key. Submission returns the attempt UUID in Receipt.id. Review returns the decision UUID.
- The reference is an exact HTTPS github.com owner/repository/pull/number URL. Send edition, summary, tests and docs. For revisions add previous (latest attempt UUID) and updatedFrom (that attempt's head SHA).
- Review requires explicit confirmed, compliant, decision, summary and findings. In findings send one nonblank numbered line per criterion, starting with “1. ”. Technical decisions expose findings, compliance and decision time. Revision includes submissionId, specificationId and the pinned specification. Verification describes the recorded check outcome.
- Private pages support limit 1–100, signed cursor, q and filter=all. Attempts sort newest first and search summaries. Governance sorts by repository name and searches canonical names. Nested collections cap at 240. Fetch claim history separately before deciding. Refresh on 412 and avoid treating a 503 as evidence of a failed contribution.

B10 maps eligibility, participate, queue and work. The cumulative inventory is 48/73 mapped, 45 success paths, two restricted and one partial. All four require the selected Hunter role. Send the eligibility ETag as If-Match with the idempotency key, session CSRF proof, edition and one of claim, withdraw, join, leave or accept. Refresh stale eligibility after 412. Queue returns only the caller's live position. Work returns private history. Both support limit 1–100, signed cursor, sort newest or oldest, bounty UUID substring q and a state filter. Queue filters are waiting and offered. No worker endpoint is exposed.

BP11–15, BP17. Relative to /api/v1. Each row names the policy evaluated on every request. See [canonical JSON](../contracts/openapi/mergebase.json) and [adapter semantics](API_ARCHITECTURE.md). Brackets denote a cursor page. The provider-specific raw payload remains provisional. Internal commands such as scheduled expiry and payout dispatch deliberately have no browser endpoint.

B09 maps browse, opportunity, requestIssue, library and saveLibrary. Cumulative coverage is 44/73 mapped, 41 success paths, two restricted and one partial. The [canonical query grammar and sort order](MARKETPLACE_DISCOVERY_ARCHITECTURE.md#d5--query-contract) include repeated field=value terms separated by semicolons inside filter, page 1–500 and limit 1–100. [Projection changes](MARKETPLACE_DISCOVERY_ARCHITECTURE.md#d3--provenance-and-compatibility) preserve unknown evidence. Historical detail never grants new funding authority. Replace the library from its complete owner response with If-Match. Saved and recent browse pages filter unavailable items and cannot serve as replacement payloads.

B08 maps fund, receipt, portfolio, history and paymentEvent in local simulation. The cumulative inventory is 39 mapped with 36 success paths, two restricted and one partial. [Signed delivery and projection semantics](FUNDING_ACTIVATION_ARCHITECTURE.md) apply. Health endpoints remain separate.

| Port | Method and path | Operation | Policy | Input | Output |
| --- | --- | --- | --- | --- | --- |
| identity | GET /session | session | participant | - | Session |
| identity | POST /oauth/start | authorize | guest | Return | Redirect |
| identity | GET /oauth/callback | callback | state | - | Session |
| identity | POST /me/github | link | self | Return | Redirect |
| identity | POST /me/github/unlink | unlink | self | Confirm | Session |
| identity | POST /session/end | logout | participant | Confirm | Receipt |
| identity | POST /me/onboarding | onboarding | self | Progress | Session |
| identity | POST /me/completion | complete | self | Confirm | Session |
| identity | POST /session/role | selectRole | granted | RoleChange | Session |
| identity | GET /me/settings | settings | self | - | Progress |
| identity | POST /me/settings | saveSettings | self | Progress | Progress |
| organizations | GET /companies/{slug} | company | published | - | Company |
| organizations | GET /me/organizations | seats | company | - | Seat[] |
| organizations | POST /organizations/{org}/profile | editCompany | owner | Company | Company |
| repositories | GET /repositories | repositories | public | - | Repo[] |
| repositories | POST /repositories/installations | installation | repoAdmin | Install | Receipt |
| repositories | POST /hooks/github | githubEvent | github | Raw | Receipt |
| marketplace | GET /opportunities | browse | public | - | Results |
| marketplace | GET /opportunities/{key} | opportunity | public | - | Opportunity |
| marketplace | POST /issues/{id}/requests | requestIssue | member | Request | Receipt |
| marketplace | GET /me/library | library | member | - | Library |
| marketplace | POST /me/library | saveLibrary | member | Library | Library |
| bounties | GET /me/drafts | drafts | funder | - | Draft[] |
| bounties | POST /me/drafts | saveDraft | funder | Draft | Draft |
| bounties | POST /me/drafts/{id}/discard | discard | sponsor | Confirm | Receipt |
| bounties | POST /proposals | propose | funder | Proposal | Receipt |
| bounties | GET /me/proposals | proposals | funder | - | ProposalView[] |
| bounties | GET /bounties/{id}/specification | spec | public | - | Spec |
| bounties | GET /proposals/{id}/consent | consent | party | - | ConsentReview |
| bounties | POST /proposals/{id}/consent | decideConsent | maintainer | Consent | Decision |
| repositories | GET /me/repositories | governance | maintainer | - | Governance[] |
| competition | GET /bounties/{id}/eligibility | eligibility | hunter | - | Eligibility |
| competition | POST /bounties/{id}/participations | participate | hunter | Action | Participation |
| competition | GET /bounties/{id}/queue | queue | hunter | - | Position[] |
| competition | GET /me/claims | work | hunter | - | Participation[] |
| contributions | POST /claims/{id}/attempts | submit | claimant | Attempt | Receipt |
| contributions | GET /claims/{id}/attempts | attempts | reviewParty | - | Revision[] |
| contributions | POST /attempts/{id}/reviews | review | reviewer | Review | Decision |
| finance | POST /proposals/{id}/funding | fund | sponsor | Funding | Payment |
| finance | GET /funding/{id} | receipt | sponsor | - | Payment |
| finance | GET /me/projects | portfolio | funder | - | Project[] |
| finance | GET /me/transactions | history | member | - | Payment[] |
| finance | POST /hooks/payments | paymentEvent | provider | Raw | Receipt |
| admin | GET /admin/session | operator | operator | - | Operator |
| admin | POST /admin/challenges | challenge | staff | Return | Redirect |
| admin | POST /admin/session | verify | pending | Proof | Operator |
| admin | POST /admin/logout | exit | operator | Confirm | Receipt |
| admin | GET /admin/reports/{area} | report | area | - | Report[] |
| admin | POST /admin/reviews | inspect | inspection | Inspection | Receipt |
| admin | POST /admin/disputes/{id}/acknowledgements | acknowledge | disputes | Reason | Receipt |
| finance | POST /admin/settlements/{id}/authorization | reserve | finance | Reason | Receipt |
| reputation | GET /developers/{slug} | publicCard | published | - | Card |
| reputation | GET /developers/{slug}/passport | passport | passport | - | Passport |
| reputation | GET /me/profile | myProfile | member | - | Owner |
| reputation | POST /me/profile | publication | member | Preferences | Owner |
| learning | GET /learning | catalogue | public | - | Content[] |
| learning | GET /me/learning | progress | learner | - | ProgressItem[] |
| learning | POST /me/learning | learn | learner | Learn | ProgressItem |
| learning | POST /me/assessments | assess | learner | Assessment | ProgressItem |
| learning | POST /me/practice | practice | learner | Practice | ProgressItem |
| recruitment | POST /me/recruitment | discoverability | hunter | ConsentChoice | Receipt |
| recruitment | GET /organizations/{org}/talent | talent | recruiter | - | Candidate[] |
| recruitment | GET /organizations/{org}/collections | collections | recruiter | - | Collection[] |
| recruitment | POST /organizations/{org}/collections | shortlist | recruiter | Shortlist | Receipt |
| recruitment | GET /organizations/{org}/interests | outreach | recruiter | - | RecruiterInterest[] |
| recruitment | POST /organizations/{org}/interests | send | recruiter | Send | RecruiterInterest |
| recruitment | POST /organizations/{org}/interests/{id} | advance | recruiter | Move | RecruiterInterest |
| recruitment | GET /me/interests | inbox | hunter | - | Interest[] |
| recruitment | POST /me/interests/{id}/responses | respond | recipient | Reply | Interest |
| notifications | GET /me/notifications | notices | member | - | Inbox |
| notifications | POST /me/notifications | mark | member | Marker | Receipt |
| notifications | POST /me/notifications/preferences | preferences | member | Channels | Channels |
| notifications | GET /me/notifications/{id}/destination | destination | recipient | - | Target |

## Guards

| Policy | Additional mandatory condition |
| --- | --- |
| participant | live participant session, including incomplete for logout and current |
| guest | same-origin anonymous bootstrap CSRF and safe return path |
| state | bound OAuth flow, exact callback and unconsumed nonce |
| self | session subject only, pending allowed for onboarding |
| granted | active user switching only to assigned enabled role |
| company | Company grant and active seat, own memberships only |
| owner | Company grant plus matching active organization owner |
| published | explicit publication, active subject, allowlisted fields |
| passport | published profile plus Passport and per-section grants |
| public | public catalog only, saved and recent require own session |
| repoAdmin | revalidate installation state and upstream administrator |
| github | verified GitHub raw-body HMAC and delivery identity |
| provider | verified payment adapter signature and event identity |
| member | active onboarded subject, own rows only |
| funder | active Funder grant, own proposals, drafts and attributed projects |
| sponsor | Funder plus direct ownership of referenced draft or funding chain |
| party | owning sponsor or repository-scoped independent maintainer |
| maintainer | active Maintainer with current repository assignment, independent on writes |
| hunter | Hunter grant and own participation, redacted queue and consent |
| claimant | Hunter owning this claim and eligible current attempt |
| reviewParty | claimant or current independent repository reviewer |
| reviewer | Maintainer on repository, no contributor or owner conflict |
| operator | independent unexpired operator session |
| staff | independent staff identity proof from trusted admin gateway |
| pending | staff pre-session bound to one live challenge |
| area | verified operator with named report area capability |
| inspection | matching moderator or verification capability and allowed target |
| disputes | evidence acknowledgment by dispute administrator only |
| finance | fresh financial step-up, distinct authorizer and resolved winner |
| learner | active Learner viewing or updating own education |
| recruiter | active Company plus verified matching tenant owner or recruiter, live candidate consent on every disclosure |
| recipient | active intended account only plus destination-specific visibility |

Participant policies imply active account and current grant unless explicitly allowing pending state. Self edits cannot assign grants. Guest searches for saved or recent use the client library only. Published developer and organization records require the matching subject-specific publication flag. A company read combines seats with authorized views, never assumes every member is a recruiter. For notice recipients recheck event visibility even if destination authorization succeeds.
