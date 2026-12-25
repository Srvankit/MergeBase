# Profile privacy and visibility

## B13 backend rules

Only developer_profile controls consent. B02 onboarding and settings validate
legacy publication input for compatibility, strip it before writing and filter
it from reads. Historical JSON has no effect. B16 must use GET and POST
/api/v1/me/profile, keep the latest owner ETag and send CSRF, If-Match
and a distinct idempotency key per edit. Never infer recruitment consent.

A random immutable dev- slug doubles as public name. The public subject is an
independent profile UUID. Explicit publication authorizes that identity and
the profile headline. Bio, current self-reported skills, interests and GitHub
link status each require their own grant. History controls work and its three
descriptive dimensions. Up to twelve ordered eligible references may be
featured. The 240-work window includes featured work first for selection.
Current repository permission filters the set before totals. Only the owner
sees neutral outcomes, role facts and labelled simulation counts. No public
financial amount or reliability indicator is available. Learning and milestones
are independent. Badges require milestones. All grants default off.

## F10 simulated interface

Profile publication is opt-in. Existing F05 visible flags alone are insufficient. The optional publication v1 object extends validated F05 progress. Unknown fields and unsupported versions fail closed. The public slug is a fixed provider alias. Changing an editable handle never moves work. A published profile includes the immutable demo subject, display name, headline and public alias.

Opt-ins cover biography, skills, interests, accepted history, achievement previews, passport, simulated connected GitHub indication and aggregate eligible settlement count. History gates featured work, achievements and the optional financial count. It includes future eligible activity. No public transaction amounts, payment IDs, verification payloads, account settings, email, reviewer notes, administrative history or dispute evidence are forwarded. Only use fictional free text. No sensitive-text classifier exists.

Recruiter preference is independent and unavailable publicly. There is no search, ranking or contact delivery. Portfolio curation permits up to twelve distinct eligible references, stored in order. Featuring does not publish history. Adding, removing and moving to first never changes evidence. Owner reads require the current active Hunter. Session, identity or workflow changes invalidate stale writes.

Copy controls build addresses from the current origin and the provider slug. They omit query strings and fragments. A localhost link requires the same local browser data. Production smoke exercises the profile and passport with seeded published settings. Development-only participation events are not promoted to production evidence.

Browser storage, mock bundles and same-origin scripts cannot provide real confidentiality. Production needs server-side authorization on every read and export, revocation and cache invalidation, verified ownership, change logs and transactional preference updates. Previously printed copies cannot be withdrawn.

The browser audit repeated public lookup as a Funder, Maintainer, another Hunter and a signed-out visitor. Disabling passport access blocked direct passport and print routes while preserving the public profile. A denied clipboard write offered a manual canonical address. Copy actions recheck visibility before sharing.

## F11 learning and practice

Three optional fields extend publication v1. learning permits the public profile summary, milestones permits preview labels and education permits the passport summary when the passport is visible. Missing fields remain disabled. Public answers, practice responses, detailed attempt histories and auto-enrollment in recruiter discovery are excluded.

F11 validation exercised all eight settings combinations, the legacy shape and stale updates. A profile editor opened before a learning log change must refresh before changing publication. The passport reads its own projection even when accessed by the owner.

## F12 · Company and Talent

Saving the independent recruiter preference confirms discoverability only for eligible public profiles. See [revocation and field-level policy](CANDIDATE_DISCOVERY_AND_PRIVACY.md).

## F13 · Notifications and settings

The shared privacy form reads and saves the existing ProfileService preferences after confirmation. Publication, discovery, Passport and education remain independent. Revoked visibility is reapplied before surfacing recruitment updates.

### B14 recruitment independence

The authorized owner representation joins B14 consent with B13 publication in one statement. Profile edits and legacy account settings cannot change consentVersion. Unpublishing suspends current disclosure. Republishing can restore a still-current relationship. Withdrawing recruitment consent permanently obsoletes earlier bindings. A subsequent grant never restores those introductions.

After account restriction, require a fresh authenticated session. Restoration of account or Hunter eligibility never replaces the original consent-version check.
