# Source and recipient model

| Category | Authoritative source | Recipient and meaning |
| --- | --- | --- |
| Marketplace | F04 proposal or confirmed receipt | Proposal owner or funder. Activation requires confirmed funding |
| Funding | Timestamped provider receipt | Funder with proposal access. Pending, failed, unknown and confirmed remain distinct |
| Funding | Development SET-901 authorization | Existing eligible active Hunter or Funder sees only the simulated authorized allocation. Payout has not started |
| Claims | Valid replayed seat transitions | Account holding the seat. Offers and expiration resolve the queue head before mutation |
| Governance | Repository permission directory and proposal decision | Assigned independent maintainer receives consent requests. Proposer receives applicable decisions |
| Reviews | Attempt and matched repository, claim, target and revision | Author receives submission with verification context and review outcome. Authorized independent maintainer receives separate review requests |
| Learning and Practice | Current edition owner log | Enrollment, completed lessons, assessment completion, practice start and submission |
| Achievements | Graded local attempt with pass result | Learning milestone only |
| Recruitment | Current F12 recipient history or selected authorized organization events | Addressed Hunter sees received and withdrawn introductions. Eligible company sees responses |
| Organization | Authorized selected organization activity | Profile and collection creation or archive events |

Studio, Ada and Lin exercise the real simulated proposal, independent consent, funding, claim, review, changes and same-pull-request revision path. Two attempts produce one technical acceptance, zero resolved winners and no attributable completed settlements. SET-901 is a separate development fixture. Read and archive operations preserve the workflow store. Activity never increases reputation, eligibility or paid claim capacity.

The provider omits records lacking sufficient ownership or time evidence. There is no supported completed payout, pending payout execution or completed refund event for this participant projection. Funder request previews do not establish transactions. No historical sponsor attribution, scheduled expiry, credential, professional promotion, security warning or employment outcome is inferred. Production preserves F04 development-event exclusions and F09 administrative restrictions.
## Audited event keys and destinations

Every key below is prefixed by recipient account ID and category. The category separates paired events such as funding confirmation and marketplace activation. Destinations are relative to the authorized active role workspace. Otherwise the update has no link. The recipient and privacy checks above apply before search and paging.

| Source and category | Reference within recipient and category | UTC source time | Destination |
| --- | --- | --- | --- |
| Proposal submission (Marketplace), independent consent request (Governance) | Proposal ID | Proposal creation | Funder or Maintainer consent |
| Consent decision (Governance) | Decision ID matched to proposal and repository | Decision | Funder consent |
| Provider response (Funding), confirmed activation (Marketplace) | Listing ID, receipt reference and outcome | Receipt respondedAt | Funder transactions or bounties |
| Claim, withdrawal, queue join, leave, offer, acceptance and expiry (Claims) | Seat log position, action and listing ID | Listing simulation clock after transition | Hunter claims for claim, withdrawal and acceptance, otherwise queues |
| Submission or revision (Reviews) | Attempt ID for author, review-prefixed attempt ID for independent reviewer | Attempt | Hunter submissions by attempt or Maintainer reviews |
| Technical decision (Reviews) | Decision ID after matching claim, repository, revision and attempt | Decision | Hunter submissions by attempt |
| Authorized allocation (Funding) | SET-901 | Allocation authorization | Eligible Hunter or Funder settlements |
| Enrollment and completion (Learning) | Owner event reference | Entry | Learner progress |
| Assessment result (Learning), passing result (Achievements) | Grade event reference | Grading entry | Learner results by attempt or achievements |
| Start and submission (Practice) | Owner event reference | Entry | Learner practice |
| Send and withdrawal (Recruitment) | Authorized thread event ID | History entry | Hunter interests |
| Developer response (Recruitment) | Selected board event ID | Response | Company interests |
| Profile change, collection creation and archive (Organization) | Selected board event ID | Board event | Company activity |

Only Learning, Practice, Achievements and Organization are optional. Muting excludes both past and future projections until restored. Flags survive muting. Technical review and provider verification remain separate. Leave covers a departure without inferring a reason. An offer or expiry uses the queue head before applying the event, even if another actor advances the simulation.

References depend on intact append-only local histories. Reordering or replacing a log can invalidate positional keys. Source timestamps are integer milliseconds rendered in UTC. F04 uses a fixed simulation epoch and independent listing clocks, including explicit expiry advances. Missing receipt response times are omitted. Learning, company and allocation events ahead of the device clock are withheld. Equal times use numeric ID ordering with a string fallback. Device time and separate simulation clocks cannot establish global causality.
