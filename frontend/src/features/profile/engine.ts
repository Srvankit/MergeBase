import type { Governance } from "../../services/contracts/maintainer";
import type { Evidence, PublicCard } from "../../services/contracts/profile";
import { matchesParticipant } from "../integration/references.ts";
import { supported } from "../maintainer/policy.ts";
import { policy } from "../workflows/policy.ts";
export const version = "F10-preview.1";
export const dimensions = [
  ["Contribution", 25, "Distinct accepted claims with independent evidence."],
  [
    "Reliability",
    25,
    "No resolved reliability history. Inactivity alone has no penalty.",
  ],
  [
    "Quality",
    20,
    "Timely provider merge, checks and independent review. Revisions carry no penalty.",
  ],
  [
    "Experience",
    15,
    "Distinct repositories with accepted work. No years or seniority inferred.",
  ],
  [
    "Financial credibility",
    10,
    "Only independently linked, completed and undisputed payouts. Authorization is excluded.",
  ],
  [
    "Community",
    5,
    "No eligible community evidence. Bookmarks and browsing do not qualify.",
  ],
] as const;
export const maintainer = [
  ["Responsiveness", 20],
  ["Review quality", 25],
  ["Completion reliability", 30],
  ["Dispute history", 15],
  ["Activity", 10],
] as const;
export function reliability(resolved: number) {
  return {
    score: null,
    minimum: 5,
    covered: Number.isSafeInteger(resolved) && resolved >= 5,
  };
}
export const levels = policy.limits.map((limit, i) => ({
  limit,
  level: "L" + (i + 1),
  score: [0, 40, 60, 75, 90][i]!,
  count: [0, 1, 5, 15, 40][i]!,
}));
export function preview(score: number | null, count: number) {
  return score === null ||
    !Number.isFinite(score) ||
    score < 0 ||
    score > 100 ||
    !Number.isSafeInteger(count) ||
    count < 0
    ? null
    : (levels.findLast((l) => score >= l.score && count >= l.count) ?? null);
}
export const windowDays = 84;
const timestamp = (value: number) =>
  Number.isSafeInteger(value) && value >= 0 && value <= 8640000000000000;
export function requiredSkills(value: unknown) {
  if (typeof value !== "string") return [];
  const names = new Map<string, string>();
  for (const item of value.split(",")) {
    const name = item.trim(),
      key = name.toLowerCase();
    if (
      /^[\p{L}\p{N}][\p{L}\p{N}+.# /_-]{0,63}$/u.test(name) &&
      !names.has(key)
    )
      names.set(key, name);
  }
  return [...names.values()];
}
export function evidence(g: Governance, subject: string) {
  const work: Evidence[] = [],
    seen = new Set<string>();
  let excluded = 0;
  for (const r of g.repositories)
    for (const i of r.issues)
      for (const p of i.participants) {
        const a = p.attempts.at(-1),
          o = i.source;
        if (p.subject !== subject || !a) continue;
        const d = g.decisions.find((x) => x.id === a.decision?.id);
        const attempts = [
          ...new Map(p.attempts.map((x) => [x.id, x])).values(),
        ];
        if (
          !d ||
          !d.id ||
          !a.id ||
          !a.pullId ||
          !p.claim ||
          !d.actor ||
          !o.issue.id ||
          !r.id ||
          !o.id ||
          !timestamp(d.at) ||
          !timestamp(i.now) ||
          !timestamp(p.entered) ||
          attempts.some(
            (v, n) =>
              !v.id ||
              !v.revisionId ||
              !v.verificationId ||
              !timestamp(v.at) ||
              v.at < p.entered ||
              v.at > d.at ||
              (n > 0 && v.at < attempts[n - 1]!.at),
          ) ||
          new Set(attempts.map((v) => v.revisionId)).size !== attempts.length ||
          attempts
            .slice(0, -1)
            .some(
              (v) =>
                !g.decisions.some(
                  (review) =>
                    review.kind === "Changes requested" &&
                    review.target === v.id &&
                    review.claim === p.claim &&
                    review.revision === v.revisionId &&
                    review.id === v.decision?.id &&
                    review.actor === v.decision.reviewer &&
                    review.repository === r.id &&
                    review.listing === o.id &&
                    review.version === v.version &&
                    review.at === v.decision.at &&
                    review.at >= v.at &&
                    review.at <= a.at &&
                    review.confirmed,
                ),
            ) ||
          seen.has(d.id) ||
          attempts.some((v) => seen.has(v.id)) ||
          !i.spec ||
          r.name !== o.repo.fullName ||
          !matchesParticipant(subject, p.author) ||
          i.participants.some(
            (other) => other.claim === p.claim && other.subject !== p.subject,
          ) ||
          attempts.some(
            (v, n) =>
              p.attempts.some(
                (w) => w.id === v.id && w.revisionId !== v.revisionId,
              ) ||
              (n > 0 && v.previous !== attempts[n - 1]!.id),
          ) ||
          d.kind !== "Accepted" ||
          !d.confirmed ||
          !d.compliant ||
          d.actor !== a.decision?.reviewer ||
          "demo-" + d.actor === subject ||
          d.target !== a.id ||
          d.revision !== a.revisionId ||
          d.claim !== p.claim ||
          d.repository !== r.id ||
          d.issue !== o.issue.id ||
          d.listing !== o.id ||
          d.version !== a.version ||
          a.state !== "accepted" ||
          a.review !== "Accepted" ||
          !supported(i, p, a) ||
          d.at !== a.decision.at ||
          d.at < a.checks.evidence!.mergedAt! ||
          d.at > i.now ||
          seen.has(p.claim) ||
          seen.has(a.pullId) ||
          attempts.some(
            (v, j) =>
              v.pullId !== a.pullId ||
              v.claim !== p.claim ||
              v.version !== a.version ||
              (j > 0 &&
                (v.updatedFrom !== attempts[j - 1]!.revisionId ||
                  attempts[j - 1]!.review !== "Changes requested")),
          )
        ) {
          excluded++;
          continue;
        }
        seen.add(p.claim);
        seen.add(d.id);
        attempts.forEach((v) => seen.add(v.id));
        seen.add(a.pullId);
        work.push({
          subject,
          policy: version,
          eligible: true,
          verification: "Passed",
          id: a.id,
          claim: p.claim,
          repository: r.name,
          issue: o.issue.id,
          bounty: o.id,
          title: o.title,
          at: d.at,
          merged: a.checks.evidence!.mergedAt!,
          decision: d.id,
          version: a.version,
          context: [...o.tech],
          required: requiredSkills(i.spec.skills),
          skills: attempts.length > 1 ? ["Pull request revision"] : [],
          attempts: attempts.map((v) => ({
            id: v.id,
            revision: v.revisionId,
            at: v.at,
            outcome: v.review,
          })),
        });
      }
  return {
    work: work.sort((a, b) => b.at - a.at || a.id.localeCompare(b.id)),
    excluded,
  };
}
type Result = {
  funding: {
    id: string;
    bounty: string;
    confirmed: boolean;
    allocation: number;
    currency: string;
  };
  fundingId: string;
  amount: { minorUnits: number; currency: string };
  resolution: string;
  subject: string;
  submission: string;
  bounty: string;
  winner: string;
  id: string;
  state: string;
  payout: string;
  disputed: boolean;
};
export function settledCount(work: Evidence[], payments: Result[]) {
  const ids = new Set<string>(),
    claims = new Set<string>();
  for (const p of payments) {
    const item = work.find(
      (w) =>
        w.subject === p.subject &&
        w.id === p.submission &&
        w.bounty === p.bounty,
    );
    if (
      !item ||
      item.policy !== version ||
      !item.eligible ||
      !p.resolution ||
      !p.funding?.id ||
      p.funding.confirmed !== true ||
      p.funding.bounty !== p.bounty ||
      p.fundingId !== p.funding.id ||
      p.funding.currency !== "USD" ||
      p.amount?.currency !== p.funding.currency ||
      !Number.isSafeInteger(p.amount.minorUnits) ||
      p.amount.minorUnits <= 0 ||
      p.amount.minorUnits !== p.funding.allocation ||
      ids.has(p.fundingId) ||
      ids.has(p.resolution) ||
      p.winner !== item.id ||
      !p.id ||
      ids.has(p.id) ||
      p.disputed !== false ||
      p.state !== "settled" ||
      p.payout !== "Completed"
    )
      continue;
    ids.add(p.id);
    ids.add(p.fundingId);
    ids.add(p.resolution);
    claims.add(item.claim);
  }
  return claims.size;
}
export function summary(card: PublicCard) {
  const work = Array.from(
    new Map((card.work ?? []).map((w) => [w.claim, w])).values(),
  );
  const repos = Array.from(new Set(work.map((w) => w.repository)));
  const counts = [
    work.length,
    null,
    work.length,
    repos.length,
    card.settled ?? null,
    null,
  ];
  const parts = dimensions.map(([name, weight, rule], i) => ({
    name,
    weight,
    rule,
    count: counts[i] ?? null,
    score: null,
  }));
  return {
    work,
    repos,
    parts,
    coverage: parts.filter((p) => p.count).length,
    score: null,
    level: preview(null, card.settled ?? 0),
    attempts: work.reduce((s, w) => s + w.attempts.length, 0),
  };
}
export function timeline(work: Evidence[]) {
  return [
    ...new Map(
      work.filter((w) => timestamp(w.at)).map((w) => [w.claim, w]),
    ).values(),
  ]
    .flatMap((w) => [
      ...w.attempts
        .filter((a) => timestamp(a.at))
        .map((a) => ({
          id: a.id,
          at: a.at,
          label: "Submitted · " + a.outcome,
        })),
      { id: w.decision, at: w.at, label: "Accepted · " + w.title },
    ])
    .sort((a, b) => b.at - a.at || a.id.localeCompare(b.id));
}
export const day = (at: number) => new Date(at).toISOString().slice(0, 10);
export function calendar(work: Evidence[], end: number) {
  if (!timestamp(end)) return [];
  const items = new Map(
    work.filter((w) => timestamp(w.at)).map((w) => [w.claim, w]),
  );
  return Array.from({ length: windowDays }, (_, i) => {
    const date = day(end - (windowDays - 1 - i) * 86400000);
    return {
      date,
      items: [...items.values()].filter((w) => day(w.at) === date),
    };
  });
}
export function badges(work: Evidence[]) {
  const first = work.at(-1),
    revision = work.find((w) => w.skills.includes("Pull request revision"));
  return [
    {
      name: "First acceptance",
      rule: "One eligible accepted contribution",
      ref: first?.id,
    },
    {
      name: "Revision loop",
      rule: "Accepted after requested changes to the same PR",
      ref: revision?.id,
    },
    {
      name: "Settlement",
      rule: "Requires independent completion evidence",
      ref: undefined,
    },
    { name: "Community", rule: "Criteria awaiting approval", ref: undefined },
  ] as const;
}
