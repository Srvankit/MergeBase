# Opportunity details · F04

The App Router (workflows) group shares Shell, navigation, loading and retry boundaries. The canonical paths use the F03 opportunity ID. Examples include /bounties/funded-1, /issues/discover-1, /requests/requested-1 and /practice/practice-1. The detail component checks both kind and ID after hydration so a locally created opportunity can survive a direct refresh. Unknown or mismatched IDs show an in-page missing state. This is not an HTTP 404. New entries are private to this browser. Copying their URLs cannot transfer data.

Cards expose a details link alongside the preview dialog. Opening a detail records a deduplicated recent ID. Bookmark actions reuse the marketplace library. The service projects claims, new bounties and requests into one catalog. The search index is rebuilt on a changed catalog reference. The original public issue remains distinct from the linked funded entity.

## Presentation

Specification, Repo, Diagram and Participation compose the funded page. The sidebar shows the exact USD reward, fixed sample deadline, simulated consent and funding, eligibility and competition. The lifecycle view projects independent state dimensions. A submission, acceptance, settlement review and payout are possible separate future steps. No payout or winner decision is made. Development previews accept ?demo=expired, ?demo=cancelled or ?demo=dispute. These read-only projections block participation without deleting earlier claims.

Discovery shows freshness and requirements. Requests present interest and optional suggested amounts. Practice shows objectives and time estimates without paid participation or achievements. No fictional GitHub links or real verification. Reliability labels come from the fixtures. Unrated means insufficient history. License information is unavailable.

All authored content is plain text escaped by React. Specification v1 is frozen on simulated confirmation. Claims store the acknowledged version. No amendment workflow exists. Future amendments need immutable snapshots and explicit treatment of existing claims. A REST adapter must resolve immutable identities, enforce permissions, return versioned specifications and provide authoritative timestamps.

Responsive layout moves participation below the title on narrow screens. Transform and opacity transitions, staggered SVG branches and lifecycle entries respect reduced motion. Keyboard checks cover dialog dismissal and focus restoration. Automated scans cannot establish full WCAG compliance, physical-device usability or field performance.

## Finalization

The local provider retains the latest claim state, including release and expiry. The same simulated clock feeds the detail deadline and marketplace projection. FIFO offers close after 24 hours or at bounty expiry, whichever comes first. Titles are validated at 10–150 characters during creation. See [business rules](BUSINESS_RULES.md#f04-workflow-policy) for remaining decisions.

## F05 integration

Details remain public. Identity-scoped bookmark and recent records use the marketplace adapter. Claim history and queue membership use the bound demo scope. Public specifications exclude private draft metadata. The development guest picker is hidden during demo sessions and in production.

## F06 synchronization

Development claim and queue changes feed the Hunter workspace through WorkflowService. The current claim’s latest submission projects independently in the lifecycle readout. Technical verification and fictional merge events do not change funding, settlement or consent.

## F11 learning and practice

The original /practice/[id] route now adds instructions and a link to the Learner response workspace. The public detail remains unpaid. The independent diagnostic check cannot create contribution history.
