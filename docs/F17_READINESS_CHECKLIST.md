# Readiness for future integration planning

- [x] Verify F00–F15 source history and preserve the F15 recovery reference.
- [x] Rebuild and replay all 603 tests, ten integration scenarios and development and production browser suites.
- [x] Record [trust boundaries](FRONTEND_SECURITY_BOUNDARIES.md), [risks](TECHNICAL_DEBT_REGISTER.md) and [future enforcement](BACKEND_SECURITY_REQUIREMENTS.md).
- [x] Product-owner accepted and finalized locally within the frontend simulation scope with documented limitations.
- [x] F17 architecture preparation authorized after the F16 checkpoint. See the [new entry gates](B00_READINESS_CHECKLIST.md) for future work.
- [ ] Agree on authoritative identity, organization, repository and financial interfaces, including migration, concurrency, consent and negative test cases.
- [ ] Resolve [open business decisions](BUSINESS_RULES.md) before affected real operations. Review deployment, legal, privacy and security controls independently.

F17 local design checkpoint completed with documented limitations. Real identity, money and production data remain blocked. No backend implementation has begun.

## Release gates

The owner accepts these limitations for preparation only. Before production release, complete Firefox interaction coverage, physical-device and manual assistive-technology checks, exhaustive focus restoration, long-duration memory and rendering profiling, representative performance verification and a fresh frozen dependency installation. Review and validate deployment-specific script CSP. Require server-enforced authentication, authorization, privacy and financial integrity, production database persistence, transactional concurrency controls and tested migration guarantees. See [backend requirements](BACKEND_SECURITY_REQUIREMENTS.md).
