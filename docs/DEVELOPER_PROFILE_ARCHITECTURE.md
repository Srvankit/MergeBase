# Developer profiles

## Routes

| Route | Purpose |
| --- | --- |
| /developers/[slug] | Published profile, featured work, sharing and analytics |
| /developers/[slug]/contributions | Shared history, revision details, repository distribution and timeline |
| /developers/[slug]/passport | Public passport |
| /developers/[slug]/print | Public export preview |
| /workspace/hunter/profile | Owner profile |
| /workspace/hunter/profile/privacy | Publication and recruiter controls |
| /workspace/hunter/portfolio | Headline, biography and featured work |
| /workspace/hunter/reputation | Evidence coverage, dimension inspection, level and claim explanation |
| /workspace/hunter/skills | Skill associations |
| /workspace/hunter/achievements | Provisional collection and endorsement restrictions |
| /workspace/hunter/passport | Private preview |
| /workspace/maintainer/reliability | Existing F08 reliability and governance view |

The public route uses the shared Shell with neutral workspace navigation. Unknown, hidden and restricted identities share one unavailable response. Stable provider addresses include lin-demo and ada-demo. Profiles start hidden. In a completed Hunter workspace open Profile privacy, opt into the desired fields and save. The public link appears after publication in that browser. Existing profile fields remain under IdentityService.

ProfileService provides lookup, owner, save and snapshot. One local adapter composes validated identity and workflow records. Public presentation takes a field allowlist projection. Browser reads refresh on storage events and page restoration. No separate profile database, reputation cache or persisted score exists.

## Analytics and accessibility

The heatmap groups eligible accepted claims by UTC decision date for 84 days ending at the latest eligible acceptance. Empty datasets have no fabricated activity. Buttons label each date and count. Intensity bands represent zero, one and two or more. Revisions appear in the UTC timeline ordered by timestamp and stable event reference. Repository bars use visible claims as the denominator. There is no inferred productivity or acceptance rate.

The six-position SVG is a dimension selector illustration. Native buttons show the proposed weights and actual record coverage. No radar polygon implies a score. Keyboard controls, details, labelled fields, progress values and text accompany the visuals. Finite opacity, orbit, stroke and transform effects honor reduced motion. Print has independent styling.

The local implementation uses synchronous replay over small fixtures. Production needs scoped server projections, validated provider identity, durable visibility enforcement, indexed pagination and measured performance. Browser checks cannot establish WCAG compliance, physical-device comfort or cross-engine compatibility.

## Local audit measurements

Windows Chrome 159.0.8154.59 ran headless on loopback with GPU disabled, a dark theme and a 1440 × 1000 viewport. The browser reused its normal cache. The earlier 285.9 ms development sample was a document navigation timing. The audit recorded 223.4 ms on a repeated public load during capture with motion allowed. The harness otherwise requests reduced motion.

The production run used reduced motion, seeded local settings and no development contribution events. Each route was loaded twice in the same context. The second load supplied one Navigation Timing duration and one performance.now() observation after load, the heading and the visible profile container. The latter includes automation delay. It does not measure completion of every interactive feature.

| Production route | Document ms | Container observed by ms |
| --- | ---: | ---: |
| Public profile | 45.9 | 97.8 |
| Public passport | 39.6 | 84.1 |
| Private reputation | 31.8 | 89.6 |

No cold-cache distribution, network latency study, Core Web Vitals or production-scale service measurements are available. The local gallery and PDF exports stay under ignored frontend/coverage.
