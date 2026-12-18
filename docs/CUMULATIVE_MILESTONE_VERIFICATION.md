# Cumulative milestone verification

Every row is **complete with documented limitations** within its frontend scope. Evidence combines Git ancestry, the built route inventory and executable checks. Feature names below refer to frontend/src/features. Domain interfaces live under services/contracts with matching mock providers unless noted. See [record ownership](DOMAIN_SOURCE_OF_TRUTH_MATRIX.md) and [storage keys](LOCAL_PERSISTENCE_COMPATIBILITY.md) for persistence by domain.

|Milestone|Source|Route, implementation and integration|Regression evidence and limit|
|---|---|---|---|
|F00|4032b89|/ preview, brand config, typed money and PowerShell launcher|money and production smoke, runtime path specific|
|F01|2554113|/design-system and /design-system/application, shared shell, theme and navigation|browser, production 404, device theme only|
|F02|4e30bea|/ landing, lazy Motion and discovery links|landing, fictional metrics|
|F03|bd40614|/marketplace, marketplace query and library feed Hunter|marketplace and market, local bookmarks|
|F04|19efbcf|/bounties/{id,create,drafts}, /issues/id, /requests/{id,create}, /practice/id, workflows policy and replay|workflows, no payment execution|
|F05|19415ab|/auth/{connect-github,recovery,sign-in,sign-up,verify}, /onboarding and /complete suffix, /workspace, identity scopes|identity, fictional accounts|
|F06|2a590db|/workspace/hunter, hunter attempts from workflow claims|hunter, no live PR verification|
|F07|27b8837|/workspace/funder, funder finance and ownership projections|funder, historical samples|
|F08|4a72f67|/workspace/maintainer, governance decisions against workflow attempts|maintainer, simulated repository grants|
|F09|34696d5|/admin, admin controls and independent journal|admin, development operators only|
|F10|c88caab|/developers/slug and Passport, profile derives evidence from acceptance|profile, unsigned exports|
|F11|1dc8151|/learn, /practice, /workspace/learner, learning modules and assessments|learning, private self-report|
|F12|e6723e5|/business, /companies/slug, /talent, /workspace/company, company disclosure and interest|company, no real verification|
|F13|2b40644|/workspace/notifications and /workspace/settings, notifications engine and preference sync|notifications, in-app only|
|F14|57a5742|integration references connect the existing routes and providers|integration and fresh journey, no multi-device transactions|
|F15|157e98d|landing network, ten checkpoints, workspace styles over existing records|visual, local rendering samples|

The build also emits /mark.svg and the framework not-found route. Workspace, learning, admin and developer catch-all routes include nested screens. Suite coverage samples paths and states, without enumerating every possible identifier.

## F16 local checkpoint

Product-owner accepted and finalized locally within the frontend simulation scope. The 19-file change set retains all F00–F15 ancestors and leaves frontend/src, package manifests, lockfile and backup/f15-recovery unchanged.
