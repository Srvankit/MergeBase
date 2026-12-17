import { areas, type Area, type RecordView } from "../contracts/admin.ts";
import type { Governance } from "../contracts/maintainer";
import type { Receipt } from "../contracts/workflows";
import { createIdentity, sessionKey } from "./mock-identity.ts";
import { createWorkflows } from "./mock-workflows.ts";
import { permissions } from "../../mocks/maintainer.ts";
import { examples } from "../../mocks/funder.ts";
import { sponsorOf } from "../../features/integration/references.ts";
import { grants, incident, pair } from "../../mocks/admin.ts";
import { projection } from "../../features/maintainer/policy.ts";
import {
  finance,
  row,
  stamp,
  usd,
  type Tables,
} from "../../features/admin/finance.ts";
import {
  authority,
  version,
  type EventRow,
} from "../../features/admin/controls.ts";
type DB = Pick<Storage, "getItem" | "setItem">;
export function report(db: DB, actor: string, log: EventRow[], dev: boolean) {
  const routes = authority(actor)!.rights.filter((a): a is Area =>
    Object.hasOwn(areas, a),
  );
  const t = Object.fromEntries(
    Object.keys(areas).map((k) => [k, [] as RecordView[]]),
  ) as Tables;
  const metrics: Record<string, number> = {};
  if (actor === "empty") return { t, metrics };
  let data!: Governance, receipts!: (Receipt & { owner?: string })[];
  createWorkflows(db, dev, undefined, undefined, (g, r) => {
    data = g;
    receipts = r;
  });
  const { repositories, bounties, issues, reviews, requests } =
    projection(data);
  const reviewed = (a: Area, id: string) =>
    log
      .filter((e) => e.area === a && e.target === id && e.action !== "Denied")
      .map((e) => e.id + " · " + e.reason)
      .join(", ") || "None recorded";
  const add = (
    area: Area,
    id: string,
    title: string,
    status: string,
    fields: RecordView["fields"],
  ) =>
    t[area].push(
      row(
        id,
        title,
        status,
        { ...fields, History: reviewed(area, id) },
        "Record review",
      ),
    );
  if (routes.includes("users") || routes.includes("verification")) {
    for (const key of ["ada", "lin", "studio", "restricted"]) {
      const session = createIdentity(
        {
          getItem: (k) => (k === sessionKey ? key : db.getItem(k)),
          setItem: () => {},
          removeItem: () => {},
        },
        true,
      ).current();
      if (!("account" in session)) continue;
      const a = session.account;
      const proof = {
        Connection: a.connection,
        Email: a.verification.email,
        Financial: a.verification.financial,
        Identity: "No KYC evidence",
        Company: a.verification.company,
      };
      add("users", a.id, a.profile.name, a.status, {
        Roles: a.profile.roles.join(", ") || "Onboarding",
        ...proof,
        Registered: "Timestamp unavailable",
        Contributions: reviews.filter((r) => r.p.subject === a.id).length,
        Restriction:
          a.status === "restricted" ? "Provider restriction" : "None",
        Risk: "No attributed signals",
        Policy: "Restriction preview only · no account changes",
      });
      add(
        "verification",
        a.id,
        "Account · " + a.id,
        a.verification.repository,
        proof,
      );
    }
  }
  for (const repo of repositories) {
    const trust = repo.issues[0]?.source.repo.trust ?? "Unknown",
      assignment = permissions.find(
        (r) => r.name === repo.name && r.id === repo.id,
      );
    const fields = {
      Maintainer: assignment?.owner ?? "Unassigned",
      Active: bounties.filter((i) => i.repo === repo.id).length,
      Consent: repo.issues.filter((i) => i.proposal?.status === "Pending")
        .length,
      Permission: assignment ? "Simulated assignment" : "No assignment",
      Enablement: "No independent grant record",
      Trust:
        "T0 discovery / T1 maintainer verified / T2 bounty enabled / T3 trusted partner",
      Progression:
        "Restricted · independent proof and approved criteria required",
    };
    add("repositories", repo.id, repo.name, trust, fields);
    add("verification", repo.id, repo.name, trust, {
      ...fields,
      Evidence: "Catalog label only · GitHub evidence unavailable",
    });
  }
  for (const i of issues) {
    const o = i.source;
    if (o.kind !== "funded") continue;
    const receipt = receipts.find(
      (r) => r.id === o.id && r.state === "confirmed",
    );
    add("bounties", o.id, o.title, o.bounty.state, {
      Repository: o.repo.fullName,
      Issue: o.issue.id,
      Funder: sponsorOf(o.id, receipt?.owner) ?? "Unattributed",
      Mode: o.bounty.mode,
      Reward: usd(o.bounty.reward.minorUnits),
      Consent: i.approval,
      Funding: o.funding,
      Specification: "v1",
      Participants: o.participants,
      Queue: i.queue,
      Attempts: i.participants.reduce((n, p) => n + p.attempts.length, 0),
      Reviews:
        i.participants
          .map((p) => p.attempts.at(-1)?.review)
          .filter(Boolean)
          .join(", ") || "None",
      Deadline: o.deadline,
      Settlement: "None linked",
      Refund: "None linked",
      Dispute: "None linked",
    });
  }
  for (const { a, p, i } of reviews) {
    const o = i.source;
    if (o.kind !== "funded") continue;
    const fields = {
      Bounty: o.id,
      Repository: o.repo.fullName,
      Issue: o.issue.id,
      Mode: o.bounty.mode,
      Claim: p.claim,
      Author: p.author,
      PR: a.pullId,
      Specification: "v" + a.version,
      Attempts: p.attempts.length,
      History: p.attempts
        .map((v) =>
          [
            v.id,
            v.revisionId,
            v.review,
            v.decision?.id ?? "No decision reference",
            v.verificationId,
            stamp(v.at),
          ].join(" / "),
        )
        .join(" → "),
      Technical: a.checks.result,
      CI: a.checks.ci,
      Verification: a.verificationId,
      Submitted: stamp(a.at),
      Merge: stamp(a.checks.evidence?.mergedAt),
      Review: a.review,
      Decision: a.decision?.id ?? "None",
      Winner: "Unresolved · settlement blocked",
      Earlier:
        i.participants
          .filter((x) => x.attempts.length && x.attempts[0]!.at < a.at)
          .map((x) => x.claim)
          .join(", ") || "None recorded",
      Policy: version,
    };
    t.contributions.push(row(a.id, o.title, a.review, fields));
    t.winners.push(
      row(
        a.id,
        o.title,
        a.review === "Accepted" ? "Unresolved" : "Ineligible",
        fields,
      ),
    );
    if (a.checks.result === "Failed")
      t.risk.push(
        row(a.id, "Technical check failed", "Review", {
          Source: a.id,
          Action: "Inspect evidence · no misconduct finding",
        }),
      );
  }
  for (const c of pair)
    t.winners.push(
      row(c.attempt, "Race lab · open race", "Unresolved", {
        Claim: c.claim,
        Review: c.review,
        Submitted: stamp(c.submitted),
        Merge: stamp(c.merged),
        Earlier: c === pair[1] ? pair[0]!.attempt : "None",
        Technical: "Passed · fictional v1",
        Policy: "Tie-break unresolved · no selection",
      }),
    );
  if (routes.includes("settlements")) finance(t, log, actor, receipts, issues);
  const ack = reviewed("disputes", incident.id);
  const subject = examples().find((p) => p.id === incident.bounty)!;
  const participant = subject.people[0]!,
    attempt = participant.attempts[0]!;
  t.disputes.push(
    row(
      incident.id,
      "Keyboard navigation · settlement review",
      incident.state,
      {
        Bounty: incident.bounty,
        Category: "Settlement",
        Statements: "Original participant statements unavailable",
        Allegation: "Allocation challenged · allegation only",
        Opened: stamp(incident.opened),
        Parties: "Initiator unavailable · responding party unassigned",
        Reviewer:
          log.find((e) => e.action === "Acknowledge evidence")?.actor ??
          "Unassigned",
        Specification: "v" + participant.version + " · " + subject.spec.title,
        Deliverables: subject.spec.deliverables.join(" / "),
        Testing: subject.spec.tests,
        Criteria: subject.spec.criteria.join(" / "),
        Consent: subject.consent,
        Funding: subject.receipt + " · " + subject.state,
        Claim: participant.label + " · " + stamp(participant.entered),
        Submission: attempt.id + " · " + stamp(attempt.at),
        Verification: attempt.verification,
        Review: attempt.review,
        Settlement: subject.settlement!.state,
        Refund: "None",
        Evidence: incident.evidence.join(" → "),
        Missing: incident.missing,
        Timeline: "Opened → records preserved → " + ack,
        Deadlines:
          "Provisional · acknowledge 24h / evidence 72h / resolution 7 business days / appeal 7 days",
        Clock: "Trigger and calendar unresolved",
        Resolution:
          "Blocked · requires independent adjudication. No release or reversal.",
      },
      ack === "None recorded" ? "Acknowledge evidence" : undefined,
    ),
  );
  t.appeals.push(
    row("AP-4", "Appeal pathway · " + incident.id, "Preview", {
      Window: "7 days provisional",
      Eligibility: "No final decision",
      Outcome: "Unavailable · finality and reviewer policy unresolved",
    }),
  );
  t.risk.push(
    row(incident.id, "Incomplete case evidence", "Review", {
      Source: incident.id,
      Signal: incident.missing,
      Action: "Request independent evidence · no automatic sanctions",
    }),
  );
  t.audit = log
    .slice()
    .reverse()
    .map((e) =>
      row(
        e.id,
        e.action + " · " + e.target,
        e.action === "Denied" ? "Rejected" : "Recorded",
        {
          Actor: e.actor,
          Capability: e.action,
          Area: e.area,
          Target: e.target,
          Previous: e.before,
          Result: e.after,
          Reason: e.reason,
          Timestamp: stamp(e.at),
          Policy: e.policy,
          Correlation: e.id,
          Evidence: e.evidence ?? "None",
        },
      ),
    );
  t.activity = t.audit.map((e) => ({ ...e }));
  t.permissions = grants.map((g) =>
    row(g.id, g.label, "Fixed grant", {
      Read: g.rights.filter((k) => Object.hasOwn(areas, k)).join(" · "),
      Write:
        g.rights.filter((k) => !Object.hasOwn(areas, k)).join(" · ") || "None",
      Change: "Provisioning unavailable",
      Source: "Provider fixture · MFA required",
      Scope: "Local simulation only · no self approval",
    }),
  );
  t.policies = [
    ["Funding", "USD 25–5,000 · 10% on top · half up"],
    ["Review", "72h review · 7d inactivity · 24h warning and offers"],
    ["Disputes", "24h / 72h / 7 business days / 7 days"],
    ["Resolution", "Winner ties, dual control and fee refunds blocked"],
    ["Bounty terms", "10–150 title characters · 3–90 days · 14 default"],
    [
      "Capacity",
      "Limited competition 2–5 · 3 default · claim tiers 1/2/3/5/8 · queue independent",
    ],
    [
      "Trust",
      "T0–T3 evidence review only · partner promotion and reputation weights unresolved",
    ],
  ].map(([title, value], i) =>
    row("POL-" + i, title!, "Read only", {
      Current: value!,
      Version: "Workflow v2",
      Comparison: version + " · administrative preview only",
      Impact: "No retroactive changes",
    }),
  );
  t.system = [
    row("local", "Browser storage", "Readable", {
      Workflow: "Local replay",
      Provider: "Fictional",
      Telemetry: "No infrastructure data",
      Backend: "Deferred",
      GitHub: "No connection",
      Payments: "No live provider",
      Validation: "Administrative log parsed successfully",
      Execution: dev ? "Development simulation" : "Read only",
    }),
  ];
  const count = (a: Area, label: string, n: number) => {
    if (routes.includes(a)) metrics[label] = n;
  };
  const total = (a: Area, status: string) =>
    t[a].filter((r) => r.status === status).length;
  count("users", "Demo accounts", t.users.length);
  count("users", "Active accounts", total("users", "active"));
  count("users", "Restricted", total("users", "restricted"));
  count(
    "users",
    "Participant sessions",
    Number(t.users.some((u) => u.id === "demo-" + db.getItem(sessionKey))),
  );
  count("repositories", "Repositories", repositories.length);
  count("repositories", "Verified labels", total("repositories", "verified"));
  count("repositories", "Consent pending", requests);
  count("bounties", "Active funded", bounties.length);
  count("contributions", "Contributions", reviews.length);
  count(
    "contributions",
    "Attempts",
    reviews.reduce((n, r) => n + r.p.attempts.length, 0),
  );
  count("contributions", "Awaiting review", total("contributions", "Pending"));
  count("contributions", "Accepted", total("contributions", "Accepted"));
  count("winners", "Unresolved candidates", total("winners", "Unresolved"));
  count("winners", "Resolved fixtures", total("winners", "Resolved"));
  count("settlements", "Candidates", total("settlements", "candidate"));
  count("settlements", "Authorized", total("settlements", "authorized"));
  count("payouts", "Paid", total("payouts", "Completed"));
  count("refunds", "Pending refunds", total("refunds", "requested"));
  count("refunds", "Refunded", total("refunds", "refunded"));
  count("disputes", "Open disputes", total("disputes", "open"));
  count("verification", "Verification subjects", t.verification.length);
  count("risk", "Risk signals", t.risk.length);
  t.notifications = routes
    .filter((a) =>
      [
        "disputes",
        "risk",
        "reconciliation",
        "verification",
        "winners",
        "contributions",
      ].includes(a),
    )
    .flatMap((a) =>
      t[a]
        .filter(
          (r) =>
            !["Balanced", "Resolved", "Accepted", "Rejected"].includes(
              r.status,
            ),
        )
        .map((r) =>
          row(a + "-" + r.id, areas[a] + " · " + r.title, r.status, {
            Source: r.id,
            Delivery: "Local preview only",
          }),
        ),
    );
  t.analytics.push(
    ...Object.entries(metrics).map(([title, n], i) =>
      row("KPI-" + i, title, "Inventory", { Count: n }),
    ),
  );
  for (const a of [
    "users",
    "bounties",
    "contributions",
    "disputes",
    "audit",
  ] as const) {
    if (!routes.includes(a)) continue;
    for (const state of new Set(t[a].map((x) => x.status)))
      t.analytics.push(
        row(
          "slice-" + t.analytics.length,
          areas[a] + " · " + state,
          "Distribution",
          { Count: total(a, state) },
        ),
      );
  }
  if (routes.includes("users"))
    for (const role of ["Hunter", "Funder", "Maintainer", "Company", "Learner"])
      t.analytics.push(
        row("role-" + role, role, "Participation", {
          Count: t.users.filter((u) =>
            String(u.fields.Roles).split(", ").includes(role),
          ).length,
        }),
      );
  t.dashboard = routes.includes("audit")
    ? t.activity.slice(0, 4)
    : t.notifications.slice(0, 4);
  return { t, metrics };
}
