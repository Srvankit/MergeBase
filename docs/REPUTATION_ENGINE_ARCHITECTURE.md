# Reputation evidence · F10

## B13 backend authority

The F10 simulation below remains separate. Under B13-evidence.1 a qualifying
accepted B11 claim supplies one Contribution, one Quality and one positive
Reliability observation. Experience counts distinct repository UUIDs among the
applicable contributions, including independent non-winners. No payment,
practice result, review volume or company role creates technical credit.
Financial credibility and Community remain Unrated. Scores stay null.
Quantity bands are Unrated at zero, Limited evidence at 1–4, Established
evidence at 5–19 and Extended evidence at 20 or more. They convey neither
skill nor calibrated confidence. No weights, penalties or aggregate apply.

### Evidence projector

V0023 backfills immutable accepted reviews. Each reputation.projector.v1
batch locks up to 32 technical_review.changed.v1 events with SKIP LOCKED.
Audit delivery and parking are independent. The same source function verifies
the exact attempt, PR, head, person association through the claim, decision,
specification, timing and B11 verification facts. Unique claim and PR indexes
deduplicate inserts. A new record, system audit, outbox and consumer receipt
share a transaction. No network calls occur there. Nonqualifying immutable
reviews yield no credit. A rollback leaves work available. Projection lag can
omit recent work. Current authorization is checked again on every read.

D19 permits no discretionary correction. See [the decision record](ARCHITECTURE_DECISIONS.md).
No reachable historical contradiction is approved today. A future source
requires independent authority, structured proof, correlation, transactional
audit and outbox, idempotent processing and review governance. Temporary
uncertainty withholds disclosure. Terminal records retain proof and remain
excluded, even on replay. Only new independent support restores derived
experience. Synthetic invalidation is confined to the PostgreSQL test fixture.

The profile adapter replays the F04–F09 workflow log and passes a read-only governance projection to pure functions in frontend/src/features/profile/engine.ts. The internal projection carries the immutable account association for owned seats. Guest and historical records have no inferred ownership. Display names, public handles, profile claims and admin grants cannot assign work.

## Evidence eligibility

The latest attempt must belong to an active v1 claim on a confirmed, consented listing. The F08 checks bind provider evidence to author, repository, issue, listing, PR, attempt, revision, specification and verification. Submission and merge precede the deadline. Provider checks must pass. The recorded independent compliant acceptance must match the current revision and follow the simulated merge. A later human decision is allowed.

A claim and normalized PR each contribute at most once. Same-PR revisions retain their timestamps and references. Submitted work without acceptance is excluded. Conflicting attribution, missing evidence or invalid links require inspection and earn no penalty. Bookmarks, browsing, raw activity, queue seats and administrative activity never add credit.

## Policy F10-preview.1

The brief proposes these weights. Existing business rules specify claim limits and prohibit adverse treatment of insufficient history. They supply no approved numerical reputation formula.

| Dimension | Weight | Available evidence |
| --- | ---: | --- |
| Contribution | 25% | Distinct eligible claims |
| Reliability | 25% | No resolved reliability dataset |
| Quality | 20% | Accepted attempts with verified checks |
| Experience | 15% | Distinct represented repositories |
| Financial credibility | 10% | Independently attributed completed settlements only |
| Community | 5% | No eligible community records |

Coverage counts dimensions with at least one supporting record, out of six. It is not a percentage score. Counts can overlap. Each score and aggregate remains null. Missing dimensions receive neither zero nor redistributed weight. Confidence, decay, demotion, samples and normalization remain open.

| Preview | Minimum score | Settled contributions | Active claim limit |
| --- | ---: | ---: | ---: |
| L1 | Entry | 0 | 1 |
| L2 | 40 | 1 | 2 |
| L3 | 60 | 5 | 3 |
| L4 | 75 | 15 | 5 |
| L5 | 90 | 40 | 8 |

The preview chooses the highest tier meeting both exact thresholds. Null scores stay unrated. Limits come from workflow policy v2. The existing eligibility service remains authoritative. No score writes, queue changes, upgrades or claim revocations occur.

The isolated SET-901 has no completed execution. F06 and F07 historical financial examples lack the full immutable winner and subject join. None count. Only a test vector exercises the completed, undisputed, matching subject, submission, bounty and winner path. Duplicate payment IDs and duplicate claims count once. Refunds and disputes imply no misconduct.

## Maintainer model

The brief proposes response 20%, review 25%, completion 30%, dispute outcomes 15% and activity 10%, with five resolved interactions as a proposed minimum. F08 supplies no approved sample or score calculation. Local decisions are context only. Governance displays existing repository assignments, catalog labels and decision counts. Reviews, allegations, trust and verification remain independent. No endorsement or score authority is added.

## Final audit

The shared Studio, Ada and Lin replay yielded one eligible claim c4, revisions c4-r1 and c4-r2 on PR 4705, and one acceptance decision-8. Contribution counts the claim. Quality references the simulated checks and independent acceptance of c4-r2 on funded-1002, issue-discover-2 v1. Experience counts canvas-grove/iris once. The administrative winner remained unresolved. The Hunter, Funder and published projections agreed. Missing or inconsistent prior review links invalidate the revision chain.

The synthetic settlement test also requires a resolution reference, a matching confirmed funding reference and exact positive USD minor units against the allocation. Reused references cannot multiply credit. SET-901 authorization still contributes nothing. F14 must resolve historical attribution before older examples can qualify. Production needs authoritative event joins and independent validation of resolution and execution.

## F11 learning and practice

F10-preview.1 remains unchanged. F11 displays eligible contribution-backed skills separately from preparation. No learning entry is a reputation input. See [readiness](LEARNING_EVIDENCE_AND_READINESS.md).

The combined F11 replay preserved the F10 summary before and after learning for zero and one accepted claim. Financial authorization of SET-901 still contributes no completed execution or promotion.

## F12 · Company and Talent

Recruiter views remain Unrated. Saves, interests, responses and pipeline moves never supply evidence or affect participation limits.
