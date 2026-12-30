# F17 source index

Source paths relative to frontend/src. Service chains use operationId from the draft contract. See [adapter rules](FRONTEND_BACKEND_TRACEABILITY.md).

| Service member | Local signature | Target or handling |
| --- | --- | --- |
| Admin.operators | operators: readonly Operator[]; | Fixture directory only |
| Admin.session | session(): Access \| null; | operator |
| Admin.begin | begin(id: string): void; | challenge |
| Admin.challenge | challenge(result: "pass" \| "fail" \| "cancel" \| "expire"): void; | verify |
| Admin.exit | exit(): void; | exit |
| Admin.read | read(area: Area, id?: string): Report; | report |
| Admin.confirm | confirm( area: Area, target: string, stamp: string, reason: string, confirmed: boolean, ): void; | inspect, acknowledge, reserve |
| Company.read | read(): Workspace; | seats, talent, collections, outreach |
| Company.select | select(id: string): void; | seats |
| Company.apply | apply(action: Command): Workspace; | editCompany, shortlist, send, advance |
| Company.inbox | inbox(): Interest[]; | inbox |
| Company.respond | respond( id: string, kind: "Accepted" \| "Declined", confirmed: boolean, ): Interest[]; | respond |
| Company.published | published(id: string): Organization \| null; | company |
| Funder.read | read(): Snapshot; | browse, portfolio, history |
| Funder.period | period(days: number): void; | Local series window |
| Funder.remove | remove(id: string): void; | discard |
| Funder.preview | preview(project: string, category: Category, reason: string): void; | Local nonbinding simulation only |
| Hunter.read | read(): Snapshot; | browse, work, attempts, history |
| Hunter.preview | preview(input: Input): Checks; | Syntax hints only, verification on submit |
| Hunter.submit | submit(input: Input): string; | submit |
| Hunter.manage | manage( claim: string, action: "withdraw" \| "accept" \| "leave", version: number, ): void; | participate |
| Hunter.remove | remove(id: string): void; | saveLibrary |
| Hunter.clearRecent | clearRecent(): void; | saveLibrary |
| Hunter.period | period(days: number): void; | Local series window |
| Identity.current | current(): Session; | session |
| Identity.capture | capture(): () => boolean; | Capture principal and epoch, invalidate stale continuations |
| Identity.subscribe | subscribe(fn: () => void): () => void; | Listen for tab changes then reload session |
| Identity.hasRegistration | hasRegistration(): boolean; | Remove device account probe, use authenticated session |
| Identity.start | start(id: Demo): void; | authorize |
| Identity.register | register(name: string, handle: string): void; | authorize |
| Identity.save | save(data: Progress): void; | onboarding |
| Identity.finish | finish(): void; | complete |
| Identity.switchRole | switchRole(role: Role): void; | selectRole |
| Identity.connect | connect(state: Connection): void; | link |
| Identity.end | end(): void; | logout |
| Identity.expire | expire(): void; | Fixture only, server expiry drives 401 |
| Identity.restore | restore(): void; | Local recovery only, require new OAuth |
| Identity.scope | scope(): Scope; | session |
| Identity.scenario | scenario(actor: Actor): void; | Never ship provider switches |
| Learning.read | read(): LearningView; | browse, library, catalogue, progress |
| Learning.apply | apply(action: Action, version: number): LearningView; | saveLibrary, learn, assess, practice |
| Maintainer.read | read(): Governance; | governance, attempts |
| Maintainer.decide | decide(input: DecisionInput): void; | decideConsent, review |
| Maintainer.preference | preference(): string; | Local repository filter |
| Maintainer.select | select(id: string): void; | Local selection constrained to governance response |
| Marketplace.categories | readonly categories: readonly Category[]; | Static category keys |
| Marketplace.options | readonly options: Options; | Filter metadata from facets |
| Marketplace.browse | browse(query: Query, library: Library): Promise<Results>; | browse |
| Marketplace.summary | summary(id: string): Promise<Opportunity \| undefined>; | opportunity |
| Library.read | read(): Library; | library |
| Library.write | write(value: Library): boolean; | saveLibrary |
| Settings.preview | preview(): Pick< Progress, "name" \| "handle" \| "headline" \| "bio" \| "interests" >; | settings |
| Settings.connect | connect(connected: boolean, confirmed: boolean): void; | link, unlink |
| Settings.save | save(profile: Progress, confirmed: boolean): void; | saveSettings, discoverability |
| Notification.read | read(): Snapshot; | notices |
| Notification.apply | apply(action: Action): Snapshot; | mark, preferences |
| Notification.destination | destination(id: string): string \| null; | destination |
| Preview.getMilestone | getMilestone(): Promise<Readonly<{ code: string; title: string }>>; | Build-time sample labels |
| Profile.lookup | lookup(slug: string, passport?: boolean): PublicCard \| null; | publicCard, passport |
| Profile.owner | owner(): OwnerCard; | myProfile |
| Profile.save | save(p: Preferences): OwnerCard; | publication, discoverability |
| Profile.snapshot | snapshot(slug: string): Passport; | passport |
| Workflow.needsRecovery | needsRecovery(): boolean; | Block damaged local writes and isolate legacy data |
| Workflow.governance | governance(): import("./maintainer").Governance; | governance |
| Workflow.decide | decide(input: import("./maintainer").DecisionInput): void; | decideConsent, review |
| Workflow.propose | propose(draft: Draft): void; | propose |
| Workflow.proposals | proposals(): import("./maintainer").Proposal[]; | proposals |
| Workflow.portfolio | portfolio(): import("./funder").Portfolio; | portfolio |
| Workflow.memberships | memberships(): import("./hunter").Participation[]; | work |
| Workflow.submit | submit(input: import("./hunter").Input): string; | submit |
| Workflow.catalog | catalog(): Opportunity[]; | browse |
| Workflow.sources | sources(): Source[]; | browse |
| Workflow.consent | consent(source: Source): Consent; | consent |
| Workflow.specification | specification(o: Funded): Spec; | spec |
| Workflow.drafts | drafts(): Saved[]; | drafts |
| Workflow.save | save(draft: Draft, step: number): Saved; | saveDraft |
| Workflow.remove | remove(id: string): void; | discard |
| Workflow.validate | validate(draft: Draft, step: number): Record<string, string>; | Client policy hints repeated on propose |
| Workflow.receipt | receipt(id: string): Receipt \| undefined; | receipt |
| Workflow.fund | fund(draft: Draft, acceptedVersion: number, outcome: Outcome): Receipt; | fund |
| Workflow.request | request(input: RequestInput): string; | requestIssue |
| Workflow.eligibility | eligibility(id: string, actor: Actor, scenario?: Scenario): Eligibility; | eligibility |
| Workflow.participate | participate( id: string, actor: Actor, action: Action, version: number, scenario?: Scenario, ): void; | participate |
| Workflow.queue | queue(id: string): (Omit<Seat, "actor"> & { actor: string })[]; | queue |
| Workflow.lifecycle | lifecycle(o: Funded, actor: Actor, scenario: Scenario): Lifecycle; | opportunity, eligibility, work, attempts |

## Routes, components, providers and domain symbols

| Source | Declared functions, models and named exports |
| --- | --- |
| app/(identity)/auth/connect-github/page.tsx | Page |
| app/(identity)/auth/recovery/page.tsx | Page |
| app/(identity)/auth/sign-in/page.tsx | default or support |
| app/(identity)/auth/sign-up/page.tsx | default or support |
| app/(identity)/auth/verify/page.tsx | default or support |
| app/(identity)/error.tsx | Fallback |
| app/(identity)/layout.tsx | metadata, Layout |
| app/(identity)/onboarding/complete/page.tsx | default or support |
| app/(identity)/onboarding/page.tsx | default or support |
| app/(identity)/workspace/company/[[...path]]/loading.tsx | Loading |
| app/(identity)/workspace/company/[[...path]]/page.tsx | default or support |
| app/(identity)/workspace/funder/[[...path]]/page.tsx | default or support |
| app/(identity)/workspace/funder/loading.tsx | Loading |
| app/(identity)/workspace/hunter/[[...path]]/page.tsx | default or support |
| app/(identity)/workspace/hunter/loading.tsx | Loading |
| app/(identity)/workspace/learner/[[...path]]/loading.tsx | Loading |
| app/(identity)/workspace/learner/[[...path]]/page.tsx | default or support |
| app/(identity)/workspace/maintainer/[[...path]]/page.tsx | default or support |
| app/(identity)/workspace/maintainer/loading.tsx | Loading |
| app/(identity)/workspace/notifications/loading.tsx | Loading |
| app/(identity)/workspace/notifications/page.tsx | default or support |
| app/(identity)/workspace/page.tsx | default or support |
| app/(identity)/workspace/settings/[[...path]]/loading.tsx | Loading |
| app/(identity)/workspace/settings/[[...path]]/page.tsx | default or support |
| app/(workflows)/bounties/[id]/page.tsx | Page |
| app/(workflows)/bounties/create/page.tsx | Page |
| app/(workflows)/bounties/drafts/page.tsx | Page |
| app/(workflows)/error.tsx | ErrorView |
| app/(workflows)/issues/[id]/page.tsx | Page |
| app/(workflows)/layout.tsx | metadata, Layout |
| app/(workflows)/loading.tsx | Loading |
| app/(workflows)/practice/[id]/page.tsx | Page |
| app/(workflows)/requests/[id]/page.tsx | Page |
| app/(workflows)/requests/create/page.tsx | Page |
| app/admin/[[...path]]/loading.tsx | Loading |
| app/admin/[[...path]]/page.tsx | default or support |
| app/api/v1/[...path]/route.ts | runtime, dynamic, GET, POST |
| app/business/page.tsx | Page |
| app/companies/[slug]/page.tsx | Page |
| app/design-system/application/page.tsx | Page |
| app/design-system/layout.tsx | metadata, Layout |
| app/design-system/page.tsx | Index, Section, Foundations, Page |
| app/developers/[slug]/[[...path]]/loading.tsx | Loading |
| app/developers/[slug]/[[...path]]/page.tsx | Page |
| app/layout.tsx | metadata, Layout |
| app/learn/[[...path]]/loading.tsx | Loading |
| app/learn/[[...path]]/page.tsx | default or support |
| app/mark.svg/route.ts | dynamic, GET |
| app/marketplace/page.tsx | metadata, Page |
| app/page.tsx | metadata, Home |
| app/practice/page.tsx | default or support |
| app/talent/page.tsx | Page |
| components/layout/application.tsx | Application |
| components/layout/shell.tsx | destination, Section, Nav, Start, Shell |
| components/layout/theme.tsx | Themes, ThemePicker |
| components/layout/workspace-shell.tsx | NavigationItem, NavigationByRole, ShellProps, WorkspaceShell |
| components/shared/dashboard.tsx | Header, PageHeader, SectionHeader, MetricCard, FilterToolbar, SearchFilters, DataTable |
| components/shared/domain.tsx | Currency, Reward, Status, TransactionStatus, FundingStatus, Sandbox, PaymentStatus, ModeBadge, DifficultyBadge, ClaimAvailability, Deadline, Tags, TrustBadge, RepositoryIdentity, Activity, RepositoryMetadata, IssueReference, ReputationBadge, VerifiedContribution, Achievement, DeveloperIdentity, Props, BountyCard |
| components/shared/logo.tsx | Logo |
| components/ui/core.tsx | Children, LoadingIndicator, Action, Button, IconButton, ButtonGroup, LinkAction, Card, Tone, Badge, initials, Avatar, AvatarGroup, Separator, Skeleton, Progress, Breadcrumb, ScrollArea, Table, Pagination, Alert, Feedback |
| components/ui/empty-trace.tsx | EmptyTrace |
| components/ui/forms.tsx | Label, Input, Textarea, Select, Checkbox, Switch, RadioGroup, SearchInput, PasswordInput, Association, Field |
| components/ui/interactive.tsx | Overlay, Dialog, DialogClose, AlertDialog, Popover, Tooltip, Command, Dropdown, CommandPalette, Tabs, Accordion, Toast |
| config/brand.ts | brand |
| config/environment.ts | previewLabel |
| config/public.ts | navigation, footerLinks |
| features/admin/allocation.tsx | subscribe, visible, Allocation |
| features/admin/console.tsx | Mark, Gate, View, Console, Overview, Queue, Detail |
| features/admin/controls.ts | key, version, authority, eligible, journal, EventRow, reasons, deny, allocationTime, history, evidence |
| features/admin/finance.ts | Tables, stamp, usd, row, inspectProjects, archiveSummary, finance |
| features/admin/staff.tsx | Reports, Console, Expiry, Staff |
| features/company/discovery.tsx | evidence, rows, Comparison, Card, Directory, Editor, Collections |
| features/company/engine.ts | denied, canRecruit, safe, organization, empty, replay, comparisonLimit, comparison, directoryPage, filters, discover |
| features/company/interests.tsx | History, Inbox, Compose, Threads |
| features/company/introduction.tsx | Introduction |
| features/company/introductions-api.tsx | Interests |
| features/company/organization.tsx | Profile, Published, PublicOrg, Setup, Preview |
| features/company/shared.tsx | root, CompanyContext, useBoard, Jump, useLocal, Failure |
| features/company/tenant.tsx | Organization, Directory, Tenant, Company, Installation |
| features/company/weave.tsx | Weave |
| features/company/workspace.tsx | Insights, Content, Board, Company |
| features/funder/common.tsx | base, projectLink, transaction, Props, Empty, LinkTitle, Print |
| features/funder/dashboard.tsx | Funder, Board |
| features/funder/finance.ts | reject, amount, cost, checkRefund, active, accepted, cancelable, timestamp, ledger, report, series |
| features/funder/insights.tsx | Summary, Period, Chart, Allocation, Metrics, Overview, Command, Repositories, Analytics |
| features/funder/projects.tsx | Participants, Consent, Projects, Detail, Drafts, Requests, Preview |
| features/funder/records.tsx | Notes, Books, ReceiptView |
| features/hunter/analytics.ts | periods, utc, stamp, latest, canSubmit, status, uniqueWork, totals, timeline, calendar, recommend, paid, waiting |
| features/hunter/common.tsx | base, Props, money, reward, Empty, Head |
| features/hunter/dashboard.tsx | Hunter, Board, Overview |
| features/hunter/discovery.tsx | Card, Recommendations, Collection |
| features/hunter/plot.ts | projectEvents, stepPath |
| features/hunter/verification.ts | reference, fixtureReference, identities, invalid, verify, attempt, providerEvidence |
| features/hunter/visuals.tsx | Chart, Series, CashChart, Finance, Bar, Calendar, Timeline, Reputation |
| features/hunter/work.tsx | Actions, when, Records, Results, Submission, Editor, Detail |
| features/identity/account.tsx | SessionSync, signOut, AccountMenu, WorkflowGate |
| features/identity/auth.tsx | AccessRequired, Auth |
| features/identity/desk.tsx | Desk |
| features/identity/entry.tsx | Circuit, Entry, Hero |
| features/identity/frame.tsx | Frame, Hero, Preview, ConnectionPreview |
| features/identity/live.tsx | Actor, Access, Live, Outcome, failure, Resource, useCommand, Paged, findPage |
| features/identity/model.ts | objectives, interests, experience, groups, skills, skillLimit, roleInfo, stages, initial, sessionReturn, safeReturn, profileErrors, issue, firstMissing, validProgress, access |
| features/identity/participant-controls.tsx | ParticipantEntry, Setup, ParticipantControls |
| features/identity/session.ts | useIdentity |
| features/identity/setup.tsx | toggle, Chips, Profile, Part, Skills, Preferences, RoleSettings, RoleArt, Setup, Onboard |
| features/identity/workspace.tsx | Workspace |
| features/integration/references.ts | accountId, participantKey, matchesParticipant, archiveOwner, portfolioOwner, sponsoredCatalog, sponsorOf, repositoryId, inventoryFindings |
| features/landing/art.tsx | Circuit, HeroArt |
| features/landing/checkpoints.tsx | Checkpoints |
| features/landing/content.ts | journey, workflow, modes, categories, finance, roadmap, faq |
| features/landing/data.ts | LandingData, landingData |
| features/landing/heading.tsx | Intro, Calls |
| features/landing/interactive.tsx | Choice, Explorer, Competition, Lessons |
| features/landing/motion-features.ts | default or support |
| features/landing/motion.tsx | load, Motion, Slide, Indicator |
| features/landing/network.tsx | Network |
| features/landing/story.tsx | RouteMap, Features, Process, Career, Partners |
| features/learning/brief.tsx | ChallengeBrief |
| features/learning/checks.tsx | Attempts, Quiz, Result, CircuitScore, Workshop |
| features/learning/education.tsx | Practice, Catalogue, Learn, LearnerDesk, Lessons, RevisionProvider, Activity |
| features/learning/engine.ts | units, lessons, catalogue, resources, fail, pathFor, assessment, questions, passes, grade, outcomes, moduleProgress, progress, summarize, awards, calendarDays, activity, recommend |
| features/learning/explore.tsx | Explore, Module, Reader |
| features/learning/insights.tsx | Skills, Saved, Insights |
| features/learning/shared.tsx | root, Context, useSchool, Jump, Save, Meter, Circuit, Hero, next, Roadmap |
| features/learning/studio.tsx | Content, Private, Studio |
| features/maintainer/dashboard.tsx | Maintainer, Board |
| features/maintainer/directory.tsx | Row, Directory |
| features/maintainer/inspect.tsx | Issue, DecisionForm, Pipeline, Review, Inspect |
| features/maintainer/overview.tsx | Graph, Overview, Checks, Insights |
| features/maintainer/policy.ts | deadline, eligible, supported, projection, BoardData, Task |
| features/maintainer/shared.tsx | base, Props, Empty, link, Tag, remaining, Ticket, History |
| features/marketplace/branches.tsx | Branches |
| features/marketplace/detail.tsx | Props, Detail, Current, History, Request |
| features/marketplace/discovery.tsx | Store, Market, Card, Library, Results, RepositorySearch |
| features/marketplace/filters.tsx | FilterProps, RewardRange, Filters, MobileFilters, Chips |
| features/marketplace/library.ts | storageKey, emptyLibrary, clean, parseLibrary, recordView, toggleSaved, libraryKey, createLibrary, localLibrary |
| features/marketplace/loading.tsx | Loading |
| features/marketplace/market.tsx | SearchBar, Pages, Market |
| features/marketplace/opportunity.tsx | Match, Source, Value, Metadata, Summary, Props, OpportunityCard |
| features/marketplace/presentation.ts | day, days, deadline, freshness, utc, trustText, participation |
| features/marketplace/query.ts | pageSizes, applicable, sorts, normalize, pick, toMinor, major, parseQuery, serialize, updateQuery |
| features/marketplace/service.ts | marketplace |
| features/marketplace/use-market.ts | subscribe, writeQuery, Change, useMarket |
| features/notifications/engine.ts | fail, validate, decode, parse, ordered, pageSize, query, seats, funding |
| features/notifications/hub.tsx | menu, Feed, Hub |
| features/notifications/inbox.tsx | Inbox, Page, Feed, individual |
| features/notifications/settings.tsx | useProtection, Check, useAccount, AccountPanel, Publication, PreferencesPanel, Appearance, ExportPreview, Controls, Settings |
| features/notifications/shared.tsx | centre, root, dev, Value, useFeed, load, Provider, Boundary, Confirm, relative, Row, Empty, Failure, NotificationBell |
| features/preview/examples.tsx | Actions, Forms, States, Ledger |
| features/preview/index.ts | getPreview |
| features/preview/samples.ts | Sample, SampleProvider, getSample |
| features/preview/workspace.tsx | Workspace |
| features/profile/engine.ts | version, dimensions, maintainer, reliability, levels, preview, windowDays, requiredSkills, evidence, Result, settledCount, summary, timeline, day, calendar, badges |
| features/profile/evidence.tsx | Orbit, Metrics, Dimensions, Skills, Collection, History, Activity |
| features/profile/profile.tsx | address, CopyLinks, Learning, Profile, Document, PublicProfile |
| features/profile/publication.tsx | Evidence, Developer, refresh, Domain, Settings |
| features/profile/studio.tsx | Studio, Editor |
| features/workflows/common.tsx | rules, Diagram, Repo, Specification, Price |
| features/workflows/detail.tsx | Timeline, Detail |
| features/workflows/editor.tsx | Errors, Field, Picker, Editor |
| features/workflows/finance.tsx | History, FundingChart, Transactions, FunderDesk |
| features/workflows/governance.tsx | Editor, Form, Drafts, Proposals, ProposalReview, Review, Receipt |
| features/workflows/participation.tsx | Participation |
| features/workflows/policy.ts | policy, usd, platformFee, quote, blank, validShape, fields, lists, validateStep, validateRequest, sampleSpec |
| features/workflows/studio.tsx | useLocationQuery, focus, Faults, RecoveryGate, Wizard, WizardContent, Studio, Drafts, DraftsContent, RequestForm, RequestFormContent, Proposal |
| features/workflows/work.tsx | Competition, Until, HunterDesk, Attempts, MaintainerDesk, Technical |
| lib/money.ts | formatMoney |
| lib/utils.ts | cn |
| mocks/admin.ts | grant, grants, operators, date, specimen, incident, exceptions, pair |
| mocks/company.ts | blankOrganization, demo, tenants, trial |
| mocks/engineering.ts | engineering |
| mocks/foundations.ts | foundations |
| mocks/funder.ts | catalogProject, examples |
| mocks/hunter.ts | archive |
| mocks/learning-cases.ts | variant, cases |
| mocks/maintainer.ts | permissions, proposals, ExampleSeat, reviews |
| mocks/marketplace.ts | asOf, sampleLimits, make, inventory |
| mocks/preview.ts | milestone, example |
| mocks/studio-learning.ts | paths, challenges |
| services/api/decode.ts | requireValue, uuid, opportunity, natural, validator, instant, databaseInstant, choice, record |
| services/api/education.ts | progress, lesson, learning, Submission, submitLearning, questions, Lesson, Progress, visibleProgress |
| services/api/funding.ts | usd, receipt, initiate, reconcile, portfolio, history |
| services/api/governance.ts | modes, terms, Terms, Spec, draft, Draft, proposal, list, drafts, proposals, Member, saveDraft, discard, propose, consent, decide |
| services/api/market.ts | categories, Query, card, detail, counts, browse, keys, library, Library, guestReferences, storeGuest, accountLibrary, loadLibrary, saveLibrary, requestIssue, repository, repositories, fields, specification, publicSpec, remember, registerInstallation |
| services/api/notices.ts | options, item, Target, notices, Version, mark, preferences, destination |
| services/api/operator.ts | operator, staffSession, challenge, exit, Area, report, inspect, financialDecision |
| services/api/participant.ts | Role, csrf, session, Participant, discover, signIn, selectRole, logout, AccountForm, account, settings, saveAccount, withToken, complete |
| services/api/polling.ts | Outcome, foreground, watchReceipt, watchInbox |
| services/api/profile.ts | flags, text, list, bool, slug, developer, card, owner, myProfile, publish, recruitment |
| services/api/scope.ts | Realm, Context, createScope, Scope, coordinate |
| services/api/session-store.ts | Discovery, Snapshot, participantStore |
| services/api/tenancy.ts | attributes, company, publicCompany, seats, editCompany, interest, interests, talent, collections, Change, Contact, contact, shortlist |
| services/api/transport.ts | Operation, Command, command, Failure, Result, Lifecycle, RequestSpec, exchange |
| services/api/work.ts | Action, eligibility, commitment, participate, page, work, queue, attempt, attempts, governance, Contribution, Review, contribute |
| services/contracts/admin.ts | areas, Area, Action, Capability, RecordView, Operator, Access, Report, AdminService, AdminError |
| services/contracts/company.ts | Candidate, Organization, Seat, Tenant, stages, Stage, Command, Entry, Activity, Interest, Group, Board, Workspace, CompanyService |
| services/contracts/funder.ts | PublicAttempt, Participant, Sponsorship, Portfolio, ReturnRecord, Project, Entry, categories, Category, Preview, Snapshot, FunderService |
| services/contracts/hunter.ts | Input, ProviderEvidence, Checks, Attempt, Payment, Participation, Work, Activity, Snapshot, HunterService |
| services/contracts/identity.ts | roles, Role, Capability, Demo, Access, Stage, Connection, Progress, Account, Session, Scope, IdentityService, IdentityError |
| services/contracts/learning.ts | edition, Lesson, Unit, Path, Challenge, LearningCatalogue, Question, Answers, Response, Action, Entry, Attempt, Result, Submission, State, LearningSummary, LearningView, LearningService, LearningError |
| services/contracts/maintainer.ts | DecisionKind, DecisionInput, Decision, Proposal, Review, ManagedIssue, ManagedRepository, Governance, MaintainerService |
| services/contracts/marketplace.ts | categories, Category, levels, modes, Availability, Base, Source, Funded, Opportunity, fields, Field, keys, Options, sorting, Sort, Query, Library, Results, MarketplaceService, LibraryService |
| services/contracts/notifications.ts | zones, categories, Category, optional, Notice, Preferences, defaults, Flag, Snapshot, Action, NotificationError, Progress, SettingsService, NotificationService, SeatSignal, changed |
| services/contracts/preview.ts | PreviewService |
| services/contracts/profile.ts | fields, Publication, defaults, validPublication, Evidence, PublicCard, Preferences, OwnerCard, Passport, ProfileService, ProfileError |
| services/contracts/workflows.ts | Source, outcomes, Outcome, consents, Consent, Spec, Draft, Saved, RequestInput, Receipt, Lifecycle, personas, Actor, Action, Seat, Eligibility, Scenario, WorkflowService, WorkflowError, paths, detailPath |
| services/providers/admin-report.ts | DB, report |
| services/providers/mock-admin.ts | adminKey, DB, createAdmin |
| services/providers/mock-company.ts | Store, createCompany |
| services/providers/mock-funder.ts | Store, createFunder, funderService |
| services/providers/mock-hunter.ts | createHunter, hunterService |
| services/providers/mock-identity.ts | sessionKey, profileKey, publicSlug, subjectFor, Store, denied, invalid, unavailable, fixture, createIdentity, identity |
| services/providers/mock-learning.ts | Store, learningKey, validate, options, apply, replay, learningProjection, createLearning |
| services/providers/mock-maintainer.ts | createMaintainer, maintainerService |
| services/providers/mock-marketplace.ts | attributes, indexItem, mapFields, belongs, amount, browse, mockMarketplace |
| services/providers/mock-notifications.ts | Store, noticeKey, Time, timestamp, accountGuard, exportPreview, settings, events, createNotifications |
| services/providers/mock-preview.ts | mockPreview |
| services/providers/mock-profile.ts | Store, fail, createProfiles, profiles |
| services/providers/mock-workflows.ts | storageKey, due, immutable, Owner, Owned, Event, reject, sponsorConflict, createWorkflows, workflows |
| types/domain.ts | Id, UtcTimestamp, Money, Entity, GitHubAccount, User, RepositoryTrustLevel, Repository, Issue, BountySpecification, BountyMode, Bounty, Claim, PullRequest, Submission, FundingTransaction, Settlement, Refund, Dispute, Notification, Reputation |
