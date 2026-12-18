# System boundaries

The [backend blueprint](BACKEND_ARCHITECTURE.md) and [domain ownership](DOMAIN_OWNERSHIP_MATRIX.md) describe future authority. Runtime behavior remains the local frontend described by the [F16 audit](F16_ENGINEERING_SECURITY_AUDIT_REPORT.md).

F00 runs a standalone Next.js app. The preview is statically rendered and has no network or persistence dependency. The seven engines in PRODUCT_OVERVIEW.md are logical domains. Keep discovery separate from funded opportunities, isolate settlement from pull request tracking and keep practice records separate from professional history. Apply BUSINESS_RULES.md before implementing workflows.

After F17, plan a Java 21 Spring Boot modular monolith under com.mergebase with Spring Security and versioned REST endpoints. PostgreSQL (mergebase_db) and Flyway follow as a separate step. GitHub OAuth, immutable identities, GitHub App events and sandbox payments come later. Authorization, transaction integrity and audit controls belong on the server. Browser state cannot authorize transitions.

Backend, infrastructure and .github directories reserve space for future application code, deployment definitions and CI. No services run there. External launch depends on provider access, independent security and compliance review, legal approval and payment readiness. Real money requires separate explicit authorization.
