# F16 dependency review

Node 24.22.1 with project pnpm 11.25.0. Offline install with --lockfile-only --frozen-lockfile --ignore-scripts reported up to date. This verifies manifest resolution against the lock. The build used installed dependencies and does not establish clean-machine offline installation. pnpm peers check reported no issues. F14 to F15 changed only test scripts in package.json and left pnpm-lock.yaml unchanged. F16 adds no packages.

The first pnpm audit --json failed to fetch. The network-enabled retry reported 340 total dependencies, 138 dependencies, 152 development and 73 optional (categories overlap), zero advisories at every severity. This is point-in-time registry coverage. Keep lock review, license review, advisory refresh and isolated install checks in release engineering. No dependency lifecycle scripts enabled or package upgrades performed.
