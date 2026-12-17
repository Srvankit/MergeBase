import {
  specimen as s,
  exceptions,
  incident,
  date,
} from "../../mocks/admin.ts";
import type { ManagedIssue } from "../../services/contracts/maintainer";
import {
  examples,
  catalogProject,
  sponsoredCatalog,
} from "../../mocks/funder.ts";
import { ledger, checkRefund, report as totals } from "../funder/finance.ts";
import { quote, platformFee } from "../workflows/policy.ts";
import { journal, eligible, evidence, type EventRow } from "./controls.ts";
import type { Area, RecordView } from "../../services/contracts/admin";
import type { Receipt } from "../../services/contracts/workflows";
import type { Project } from "../../services/contracts/funder";
import { sponsorOf } from "../integration/references.ts";
import { archive } from "../../mocks/hunter.ts";
import { totals as earnings } from "../hunter/analytics.ts";
export type Tables = Record<Area, RecordView[]>;
export const stamp = (t?: number | null) =>
  t != null
    ? new Date(t).toISOString().replace(".000Z", " UTC").replace("T", " ")
    : "Unavailable";
export const usd = (n: number) => "$" + (n / 100).toFixed(2) + " USD";
export function row(
  id: string,
  title: string,
  status: string,
  fields: RecordView["fields"],
  action?: RecordView["action"],
): RecordView {
  return { id, title, status, fields, action };
}
// Validate source associations before including any amount in the USD rollup.
export function inspectProjects(projects: Project[]) {
  const seen = new Set<string>(),
    valid: Project[] = [],
    findings: RecordView[] = [];
  for (const p of projects) {
    if (
      p.state === "Not initiated" &&
      !p.receipt &&
      !p.refund &&
      !p.settlement
    ) {
      valid.push(p);
      continue;
    }
    const a = p.settlement,
      r = p.refund,
      amount = p.reward.minorUnits;
    const refs = [p.id, p.receipt, a?.id, a?.submission, r?.id].filter(
      (x): x is string => !!x,
    );
    let problem = "";
    if (!p.id || !p.receipt) problem = "Missing funding reference";
    else if (
      !["confirmed", "pending", "failed", "unknown"].includes(p.state) ||
      (p.state !== "confirmed" && (a || r)) ||
      (a &&
        {
          candidate: "Not initiated",
          authorized: "Pending",
          settled: "Completed",
          failed: "Failed",
        }[a.state] !== a.payout &&
        !(a.state === "authorized" && a.payout === "Not initiated")) ||
      (a?.disputed && a.payout === "Completed") ||
      (r &&
        !["requested", "approved", "refunded", "declined", "failed"].includes(
          r.state,
        ))
    )
      problem = "Unsupported lifecycle";
    else if (
      (a && !Number.isSafeInteger(a.at)) ||
      (r && !Number.isSafeInteger(r.at)) ||
      [p.at, a?.at, r?.at].some(
        (t) =>
          t != null &&
          (!Number.isSafeInteger(t) || t < 0 || t > 253402300799999),
      ) ||
      (p.at !== null && ((a && a.at < p.at) || (r && r.at < p.at)))
    )
      problem = "Invalid event time";
    else if (
      refs.some((k) => seen.has(k)) ||
      new Set(refs).size !== refs.length
    )
      problem = "Duplicate reference";
    else if (
      [p.reward, a?.amount, r?.amount].some((m) => m && m.currency !== "USD")
    )
      problem = "Currency mismatch";
    else if (
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      (a && r) ||
      (a && a.amount.minorUnits !== amount) ||
      (r &&
        (!Number.isSafeInteger(r.amount.minorUnits) ||
          r.amount.minorUnits <= 0 ||
          r.amount.minorUnits > amount))
    )
      problem = "Conflicting allocation";
    else if (
      a &&
      (!a.id ||
        !p.people.some((person) => {
          const latest = person.attempts.at(-1);
          return (
            latest &&
            latest.id === a.submission &&
            Number.isSafeInteger(latest.at) &&
            latest.at <= a.at &&
            (p.at === null || latest.at >= p.at) &&
            latest.review === "Accepted" &&
            latest.verification === "Successful" &&
            latest.merged &&
            latest.state === "accepted"
          );
        }))
    )
      problem = "Missing settlement evidence";
    else if (r && (!r.id || r.funding !== p.receipt))
      problem = "Missing refund association";
    if (!problem) {
      valid.push(p);
      refs.forEach((ref) => seen.add(ref));
      if (a)
        findings.push(
          row(
            "evidence-" + a.id,
            "Historical decision unavailable",
            "Unreconciled",
            {
              Bounty: p.id,
              Settlement: a.id,
              Missing:
                "Independent winner and revision-specific merge references",
            },
          ),
        );
    } else
      findings.push(
        row("exception-" + findings.length, problem, "Mismatch", {
          Bounty: p.id,
          Action: "Excluded from totals pending review",
        }),
      );
  }
  return { valid, findings };
}
// These amounts are derived from immutable examples only. Keep private rows out of the live rollup.
function archiveSummary() {
  const { settled, pending, authorized } = earnings(archive());
  return Object.freeze({ settled, pending, authorized });
}
const archiveTotals = archiveSummary();
export function finance(
  t: Tables,
  log: EventRow[],
  actor: string,
  receipts: (Receipt & { owner?: string })[],
  issues: ManagedIssue[],
) {
  const auth = log.find((e) => e.action === "Authorize settlement"),
    state = auth ? "authorized" : "candidate",
    gross = s.allocation + platformFee(s.allocation);
  const reference = {
    Bounty: s.bounty,
    Funding: s.funding,
    Reward: usd(s.allocation),
    Winner: s.decision,
    Submission: s.attempt,
    Specification: "v1",
    Verification: s.verification,
    Acceptance: "Independent · " + s.reviewer,
    Merge: stamp(s.merged),
    Deadline: stamp(s.deadline),
    Dispute: "None",
    Control: s.checker,
    Authorization: auth?.id ?? "None",
    Recorded: stamp(auth?.at),
  };
  t.winners.push(
    row(s.decision, "Resolved fixture · " + s.bounty, "Resolved", {
      ...reference,
      Mode: "Exclusive assignment",
      Source: "Independent fictional decision · no selection controls",
    }),
  );
  t.settlements.push(
    row(
      s.id,
      "Release allocation · " + s.bounty,
      state,
      {
        ...reference,
        Eligibility: auth
          ? "Already authorized"
          : "Eligible fixture · financial grant required",
        Conservation:
          usd(gross) +
          " gross · " +
          usd(gross - s.allocation) +
          " fee · no prior use",
        Evidence: evidence,
        Execution: "Not initiated",
      },
      eligible(s, actor, !!auth) ? "Authorize settlement" : undefined,
    ),
  );
  t.payouts.push(
    row(s.id, "Release allocation · " + s.bounty, "Not initiated", {
      ...reference,
      Settlement: state,
      Provider: "No execution reference",
    }),
  );
  t.transactions.push(
    row(s.funding, s.bounty + " · Funding", "confirmed", {
      Gross: usd(gross),
      Reward: usd(s.allocation),
      Fee: usd(gross - s.allocation),
      Type: "Funding",
      Account: s.owner,
      Bounty: s.bounty,
      At: stamp(date - 86400000),
    }),
  );
  const lines = journal(s.allocation);
  for (const [i, l] of lines.entries())
    t.ledger.push(
      row("J-901-" + i, l.account, "Illustrative", {
        Journal: "J-901",
        At: stamp(date - 86400000),
        Funding: s.funding,
        Debit: usd(l.debit),
        Credit: usd(l.credit),
        Correction: "Append a reversal only · preview",
      }),
    );
  t.reconciliation.push(
    row(
      "J-901",
      "Journal · " + s.funding,
      lines.reduce((v, l) => v + l.debit - l.credit, 0) === 0
        ? "Balanced"
        : "Mismatch",
      {
        Debit: usd(gross),
        Credit: usd(gross),
        Reserved: usd(auth ? s.allocation : 0),
        Executed: usd(0),
      },
    ),
  );
  const { valid: projects, findings } = inspectProjects([
    ...examples(),
    ...issues.flatMap(({ source: o, approval, spec }) =>
      o.kind === "funded" &&
      o.funding === "confirmed" &&
      sponsoredCatalog.includes(o.id) &&
      spec
        ? [catalogProject(o, approval, spec)]
        : [],
    ),
  ]);
  for (const p of projects) {
    const a = p.settlement,
      r = p.refund;
    const fields = {
      Bounty: p.id,
      Funding: p.receipt ?? "Unavailable",
      Reward: usd(p.reward.minorUnits),
      Winner: "No authoritative link",
      Dispute: p.id === incident.bounty ? incident.id : "None recorded",
    };
    if (a) {
      const detail = {
        ...fields,
        Submission: a.submission,
        At: stamp(a.at),
        Settlement: a.state,
        Payout: a.payout,
        Authorization: "Historical sample · no new authorization",
      };
      t.settlements.push(row(a.id, p.spec.title, a.state, detail));
      t.payouts.push(row(a.id, p.spec.title, a.payout, detail));
    }
    if (r) {
      checkRefund(p, r);
      t.refunds.push(
        row(r.id, p.spec.title, r.state, {
          ...fields,
          "Refund amount": usd(r.amount.minorUnits),
          Requested: usd(r.state === "requested" ? r.amount.minorUnits : 0),
          Approved: usd(r.state === "approved" ? r.amount.minorUnits : 0),
          Paid: usd(0),
          Refunded: usd(r.state === "refunded" ? r.amount.minorUnits : 0),
          At: stamp(r.at),
          Allocation:
            r.state === "requested"
              ? "Within reward cap · policy pending"
              : "Historical example",
          Authorization: "Restricted · fee and cancellation policy unresolved",
        }),
      );
    }
  }
  for (const e of ledger(projects))
    t.transactions.push(
      row(e.id, e.project.spec.title, e.state, {
        Type: e.type,
        Bounty: e.project.id,
        Account: sponsorOf(e.project.id) ?? "F07 example",
        Scope: sponsorOf(e.project.id)
          ? "Catalog sponsorship"
          : "Illustrative project history",
        Amount: usd(e.amount),
        Reference: e.project.receipt ?? "Unavailable",
        At: stamp(e.at),
        Journal: "Association unavailable",
      }),
    );
  for (const r of receipts) {
    const q = quote(r.draft.reward);
    if (q)
      t.transactions.unshift(
        row(r.reference, r.draft.title, r.state, {
          Type: "Funding",
          Bounty: r.id,
          Account: r.owner ?? "Unattributed",
          Gross: usd(q.total),
          Fee: usd(q.fee),
          At: stamp(r.respondedAt),
          Journal: "Association unavailable",
        }),
      );
  }
  for (const txn of t.transactions) {
    Object.assign(txn.fields, {
      Initiated: "Not separately recorded",
      Confirmed:
        txn.status === "confirmed" ? txn.fields.At : "No separate timestamp",
      Completed: ["settled", "refunded"].includes(txn.status)
        ? txn.fields.At
        : "No separate timestamp",
      Reconciliation: txn.id === s.funding ? "J-901" : "No journal association",
    });
  }
  t.reconciliation.push(...findings);
  const base = totals(projects, date);
  let total = base.gross + gross,
    fees = base.fees + platformFee(s.allocation);
  const references = new Set([
    s.funding,
    ...base.confirmed.map((p) => p.receipt),
  ]);
  const seen = new Set([s.bounty, ...base.confirmed.map((p) => p.id)]);
  for (const r of receipts) {
    if (r.state !== "confirmed") continue;
    const q = quote(r.draft.reward);
    if (!q || !r.reference || references.has(r.reference) || seen.has(r.id)) {
      t.reconciliation.push(
        row("check-" + r.reference, "Review funding allocation", "Mismatch", {
          Reference: r.reference,
        }),
      );
      continue;
    }
    references.add(r.reference);
    seen.add(r.id);
    total += q.total;
    fees += q.fee;
  }

  t.reconciliation.push(
    row("archive-usd", "Hunter archive · sponsor unavailable", "Unreconciled", {
      Scope:
        "Separate illustrative USD history. Excluded from sponsor, organization and ledger totals.",
      Completed: usd(archiveTotals.settled),
      Awaiting: usd(archiveTotals.pending),
      Authorized: usd(archiveTotals.authorized),
      Missing: "Funding, winner and provider references",
    }),
  );
  const authorized =
    base.rows
      .filter(
        (x) =>
          x.type === "Settlement" &&
          x.state === "authorized" &&
          !x.project.settlement?.disputed,
      )
      .reduce((n, x) => n + x.amount, 0) + (auth ? s.allocation : 0);
  const allocation = {
    Transactions:
      base.rows.filter((x) => x.type === "Funding").length +
      1 +
      receipts.length,
    Confirmations: seen.size,
    Authorized: usd(authorized),
    Allocations: usd(base.settled + base.awaiting + s.allocation),
    Organization: "No supported ownership link",
    Illustrative:
      "F07 history and independent SET-901 included. Hunter archive excluded.",
    Confirmed: usd(total),
    Scope:
      "Outstanding includes waiting F07 samples and SET-901 only after authorization. Authorized is a subset. These amounts are not an available balance.",
    Rewards: usd(total - fees),
    Fees: usd(fees),
    Completed: usd(base.settled),
    Refunded: usd(base.refunded),
    Requested: usd(base.requestedOnly),
    "Approved refunds": usd(base.approved),
    Outstanding: usd(base.awaiting + (auth ? s.allocation : 0)),
  };
  t.reconciliation.push(
    row(
      "USD",
      "Allocation arithmetic · linked USD records only",
      t.reconciliation.some((r) => r.status === "Mismatch") ||
        base.settled +
          base.awaiting +
          s.allocation +
          base.refunded +
          base.requested >
          total - fees
        ? "Mismatch"
        : "Balanced",
      allocation,
    ),
  );
  t.analytics.push(row("USD", "Financial activity", "USD", allocation));
  for (const x of exceptions) {
    const fields = {
      Bounty: x.bounty,
      Funding: x.funding,
      Amount: usd(5000),
      Provider: "Unlinked execution sample",
      Action: "Verify independently · retry blocked",
    };
    t.payouts.push(
      row(x.id, "Isolated execution · " + x.bounty, x.state, fields),
    );
    t.reconciliation.push(
      row(x.id, "Missing funding association", x.state, fields),
    );
  }
  for (const x of t.transactions.filter((r) =>
    ["unknown", "pending"].includes(r.status),
  ))
    t.reconciliation.push(
      row(x.id, x.title, x.status, {
        ...x.fields,
        Action: "Await provider evidence",
      }),
    );
  t.refunds.push(
    row("CONFLICT-1", "Allocation check · case-1", "Blocked", {
      Bounty: "case-1",
      Reward: usd(60000),
      Paid: usd(60000),
      Available: usd(0),
      Reason: "Completed payout consumes reward · no refund request created",
    }),
  );
}
