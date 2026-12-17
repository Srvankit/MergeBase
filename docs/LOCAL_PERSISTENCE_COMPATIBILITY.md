# Browser persistence and recovery

All keys except the device theme below have the prefix `mergebase.`. Version 1 denotes the existing key namespace. The providers retain their original object and event formats.

| Key suffix | Owner and contents | Read and recovery |
| --- | --- | --- |
| session.v1 | Browser session demo selector | Recognized accounts only, restricted and expired states retain access checks |
| identity.v1.KEY | Account profile, publication, connection, roles and answers | Identity validation and stored-profile checks. Reauthenticate or restore the local profile |
| marketplace.v1 and marketplace.v1.OWNER | Guest or account saved IDs, recent IDs and layout | Clean bounded lists. Guest history never becomes personal automatically |
| workflows.v1 | Shared ordered events and owner-scoped drafts | Validate event, specification, consent, owner and identity relationships. Stale writes roll back |
| hunter.period.v1.KEY | Account period | Supported period or default |
| funder.v1.KEY | Account period and request previews | Provider validation and snapshot check. No payment instructions |
| maintainer.v1.KEY | Account workspace preferences | Authorized repositories only. No writable grants |
| operator.v1 | Independent operator, phase, nonce and time | Development challenge, session checks and expiration |
| admin.v1 | Administrative audit events | Validate event chain, actor and capability. Invalid evidence cannot authorize execution |
| learning.v1.USER | Owner and edition scoped ordered actions | Replay references and timestamps, reject corrupt logs, retain prior editions |
| company.v1.selected.KEY | Account organization selection | Revalidate seats and replace context on switch |
| company.v1.TENANT | Organization actions including recipient responses | Replay authorized events, recheck visibility and record revision |
| notifications.v1.USER | Owner, preferences and read/archive markers | Strict shape and canonical marker validation, stale writes rejected |
| mergebase-theme (full key) | Device-wide theme | next-themes browser preference, independent of account |

No schema conversion or destructive migration is required. Replaying the same supported history is idempotent. Missing owner remains guest, missing response time remains undated. Personal actor mismatches do not confer rights. Production preserves development seat history without replaying restricted actions. Damaged, oversized and unsupported workflow envelopes block subsequent writes. Valid earlier entries can remain visible. Malformed draft shells are filtered by the existing draft reader. Duplicate otherwise valid draft IDs and invalid owners place the store in recovery mode. Invalid event slots retain their positions so later valid event IDs and notification markers cannot shift. An invalid record grants no authority.

Preserve the original browser profile before investigating damage. Reopen a valid snapshot or use a separate browser profile for a clean simulation. There is no automated repair, import or remote backup. Same-tab activity signals, storage events, session checks and revision comparisons reduce stale views. They cannot prevent concurrent last-writer races, direct device tampering or lost data after browser storage removal. No cross-device session or server revocation exists.

### Recovery behaviour verified in Chrome

Unreadable workflow JSON produces an alert on creation, request and draft screens in place of the form or empty list. Paid detail shows participation paused and links to recovery. The workflow provider denies writes even if a caller bypasses the interface. A user can browse unaffected content. Restoring a known-good backup is external to the application. Existing draft sanitation still ignores incomplete draft shells. An empty history must never be taken as proof that an account has no records after storage failure.
