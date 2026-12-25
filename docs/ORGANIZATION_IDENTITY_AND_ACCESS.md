# Organization access · provisional mock policy

F05 Company selection and a workspace grant are necessary. A self-reported company name has no authority. Account keys map to immutable demo memberships. Selection is scoped per actor. The service checks the captured session, role, membership and current selection at each operation.

| Organization | Seats | Provider state |
| --- | --- | --- |
| Orbit Systems | Studio owner, Ada viewer | Simulated verified |
| Harbor | Studio owner | Not started |
| Grove Labs | Ada owner, Lin recruiter | Simulated verified |
| Relay | Studio recruiter | Pending |
| Flux | Studio owner | Unsuccessful |
| Field | Studio viewer | Restricted, excluded |

| Capability | Owner | Recruiter | Viewer |
| --- | --- | --- | --- |
| Read admitted organization, verification and roles | Yes | Yes | Yes |
| Onboard, edit, publish or unpublish | Yes | No | No |
| Discover, inspect, compare, shortlist and manage collections | Gated | Gated | No |
| Send, withdraw, move internal stages, view analytics and activity | Gated | Gated | No |
| View sponsorship handoff and inactive previews | Gated | Gated | No |
| Approve verification, administer seats or transact via Company | No | No | No |

Gated requires a configured simulated verified organization. Restricted organizations are excluded even for existing seats. The audit removed a recruiter seat and restricted an organization between read and send using isolated test state. Both paths failed closed.

All admitted seats can see their organization and seat roles. Only owners edit the profile. Owners and recruiters at a configured simulated verified organization can inspect, save, compare, manage collections, send interests and read recruitment activity. No seat grants financial or administrator capability. There is no member invitation or self-verification action.

Use Harbor to try introduction, profile entry, publication review and conduct confirmation. Business name, industry, size, technical interests, recruitment and sponsorship goals plus optional general region and HTTPS homepage are self-reported and public together only when explicitly published. The immutable organization label remains the sender identity. No personal contacts, documents or registration checks are required. Production needs authenticated tenant grants, revocation, independent verification, moderation and a policy for delegated administration.

### B14 recruiter authority

Resolve the tenant on every call. Require active Company authority, a verified unrestricted organization with profile and an active matching owner or recruiter membership. Publication of the organization is independent. Viewer seats and historical grants confer no recruitment access. For introductions also recheck the attributed sender's current eligible membership. No new provisioning route exists.

Multi-tenant verification uses one Company actor with an owner seat in one organization and recruiter authority in another. Receipts and validators remain tenant scoped. Removing the second seat invalidates protected replay without removing the first membership.
