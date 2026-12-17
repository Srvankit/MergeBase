# Source of truth by domain

The storage column refers to the [key inventory](LOCAL_PERSISTENCE_COMPATIBILITY.md). Static records are immutable simulation inputs. UI labels, counts, saved filters and badges never confer authority.

| Entity and canonical key | Owner and authoritative source | Mutation and authority | Storage and event | Consumers and limits |
| --- | --- | --- | --- | --- |
| Account, demo key and demo user ID | IdentityService | Active owner saves allowed fields, role must be available | session and identity profile | Ordinary workspaces share one account. GitHub connection is simulated |
| Organization and seat, tenant ID plus demo key | Tenant directory and CompanyService | Provider grants membership. Owner edits profile | company events, selected context | Verified recruiter view, no inherited financial rights |
| Repository, permission ID or catalogue alias | Maintainer permission directory | Static grant by name and ID | static | Governance, oversight and evidence. Trust is independent |
| Issue, issue ID and repository number | Marketplace inventory and workflow replay | Request or proposal by eligible actor | workflow events | Discovery and funded routes retain distinct IDs |
| Listing, route ID and bounty ID | WorkflowService | Confirmed funding plus valid consent | static inventory, fund | Marketplace and role dashboards. Requests and practice stay unpaid |
| Draft and specification, draft ID and version | WorkflowService | Scoped save, propose, review and funding | drafts, proposal, decision | Consent binds the exact specification |
| Seat and queue, claim ID | WorkflowService | Eligible participant commands, explicit offer progression | seat | Capacity, submissions, activity and FIFO. No timer |
| Attempt, claim plus revision ID | WorkflowService | Claim owner submits, independent assigned reviewer decides | submit, decision | Dashboards, profile, alerts. Previous attempts retained |
| Winner, decision ID | Governance evidence and independent SET-901 fixture | No winner command | static | Oversight, unresolved current candidates remain blocked |
| Funding, receipt reference | WorkflowService and F07 fixtures | Explicit eligible funding command | fund and scoped samples | Portfolio, ledger, notifications. Receipt state controls activation |
| Settlement, payout and refund IDs | F07 projects, Hunter archive, F09 specimen | Independent financial grant can authorize SET-901 only | static evidence and admin log | Separate reporting scopes, no execution |
| Dispute and journal references | F09 incident and journal | Privileged evidence acknowledgement | static and admin audit | Restricted oversight. No binding outcome |
| Evidence, subject plus claim and attempt | ProfileService and F10 engine | Derived from eligible reviews, owner controls publication | projection and identity | Reputation, Passport and talent. No automatic level |
| Lesson, practice and assessment refs | LearningService | Owner actions, immutable completed checks | learning event log | Learner, recommendations, opt-in evidence. No professional credit |
| Shortlist, collection and interest, tenant event ID | CompanyService | Authorized recruiter and addressed developer | organization log | Candidate filters, inbox and response. Current consent required |
| Notice, recipient plus category and source | NotificationService | Owner marks or archives, provider checks eligibility | domain events and notification flags | Bell and centre. No external delivery |
| Preferences, account or device key | SettingsService, identity and library | Owner saves allowlisted fields | identity, notification, library and theme | Shared across roles, theme shared by device |
| Operator and audit event IDs | AdminService | Independent challenge, grant, fresh snapshot and confirmation | operator and admin log | Development-only oversight. Ordinary roles grant no control |

## Audit clarification

Verification evidence belongs to the workflow submission and provider simulation. Attempt, claim, revision, repository, specification, author, UTC verification and merge references must agree. A profile, notification or administrative row cannot write this evidence. F07 fee, settlement and refund entries are derived from the same scoped project. The illustrative J-901 lines derive from the independent specimen and have no general posting command. Project and administrative subtotals are overlapping projections.
