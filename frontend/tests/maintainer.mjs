import { test } from "node:test";
import assert from "node:assert/strict";
import { setup, command } from "./maintainer-fixture.mjs";
import {
  projection,
  eligible,
  deadline,
} from "../src/features/maintainer/policy.ts";
import {
  createWorkflows,
  storageKey,
} from "../src/services/providers/mock-workflows.ts";
import { createHunter } from "../src/services/providers/mock-hunter.ts";
import { report } from "../src/features/funder/finance.ts";
import { safeReturn } from "../src/features/identity/model.ts";
const grant = () => command("proposal-demo-3", "Granted", "repo-103");
test("authorized overview uses listing and latest attempt counts", () => {
  const { read } = setup(),
    b = read();
  assert.deepEqual(
    [
      b.repositories.length,
      b.bounties.length,
      b.reviews.length,
      b.pending.length,
      b.requests,
      b.accepted,
      b.changes,
    ],
    [6, 24, 7, 6, 2, 0, 1],
  );
  assert.equal(b.reviews.flatMap((t) => t.p.attempts).length, 8);
});
test("role and connection cannot create permissions", () => {
  const f = setup("studio");
  f.s.connect("Connected");
  assert.deepEqual(f.read().issues, []);
  assert.throws(() => f.w.decide(grant()));
});
test("repository trust is unchanged and scoped", () => {
  const f = setup("lin");
  assert.deepEqual(
    f.read().repositories.map((r) => r.id),
    ["repo-107"],
  );
  assert.equal(f.read().issues[0].source.repo.trust, "verified");
  assert.throws(() => f.w.decide(command()));
  assert.throws(() => f.w.decide(grant()));
});
test("preferences cannot select a foreign repository or cross accounts", () => {
  const f = setup();
  f.m.select("repo-103");
  assert.throws(() => f.m.select("repo-107"));
  assert.equal(f.manage("lin").preference(), "");
  assert.equal(f.manage().preference(), "repo-103");
});
test("consent cannot be issued for different scope, version or incomplete confirmation", () => {
  const { w } = setup();
  for (const patch of [
    { repository: "repo-101" },
    { version: 2 },
    { confirmed: false },
    { target: "missing" },
    { summary: " " },
  ])
    assert.throws(() => w.decide({ ...grant(), ...patch }));
});
test("denial preserves proposal and blocks stale approval", () => {
  const f = setup();
  f.w.decide({ ...grant(), kind: "Denied" });
  assert.throws(() => f.w.decide(grant()));
  assert.equal(f.read().proposals[0].approval, "Denied");
});
test("approval replay and revocation are independent of money", () => {
  const f = setup(),
    d = f.send();
  f.manage();
  const g = command("proposal-1", "Granted", "repo-102");
  f.w.decide(g);
  assert.throws(() => f.w.decide(g));
  const fund = f.enter("studio").read();
  assert.equal(fund.projects[0].consent, "Granted");
  assert.equal(report(fund.projects, fund.today).gross, 0);
  assert.throws(() => f.w.fund({ ...d, reward: "999" }, 1, "confirmed"));
  f.manage();
  f.w.decide({ ...g, kind: "Revoked" });
  f.enter("studio");
  assert.throws(() => f.w.fund(d, 1, "confirmed"));
  assert.equal(f.w.receipt(d.id), undefined);
});
test("existing funded obligations prevent revocation", () => {
  const f = setup();
  f.create();
  f.manage();
  assert.throws(() => f.w.decide(command("proposal-1", "Revoked", "repo-102")));
  assert.equal(f.read().decisions.length, 1);
});
test("proposal approval requires independent owner", () => {
  const f = setup();
  f.enter("ada");
  const d = f.draft("other", "discover-2");
  f.w.propose(d);
  assert.throws(() => f.w.propose(d));
  f.manage();
  assert.throws(() => f.w.decide(command("proposal-1", "Granted", "repo-102")));
});
test("privilege does not follow a funding role", () => {
  const f = setup();
  f.enter("ada");
  assert.throws(() => f.w.governance());
  assert.throws(() => f.w.decide(grant()));
  assert.throws(() => f.w.decide(command()));
});
test("shared proposal, marketplace, claim, revision and acceptance preserve financial independence", () => {
  const f = setup(),
    first = f.revise();
  const b = f.read(),
    t = b.reviews.find((t) => t.p.claim === first.claim);
  assert.equal(t.i.source.capacity, 3);
  assert.equal(t.i.source.participants, 1);
  assert.equal(t.p.attempts.length, 2);
  assert.equal(t.a.pullId, first.pullId);
  assert.notEqual(t.a.revisionId, first.revisionId);
  assert.equal(t.a.version, 1);
  assert.throws(() => f.w.decide(command(first.id, "Accepted", t.i.repo)));
  const accept = command(t.a.id, "Accepted", t.i.repo);
  f.w.decide(accept);
  assert.throws(() => f.w.decide(accept));
  assert.throws(() => f.w.decide({ ...accept, kind: "Rejected" }));
  assert.equal(f.read().accepted, 1);
  assert.deepEqual(
    f.read().decisions.map((d) => d.kind),
    ["Granted", "Changes requested", "Accepted"],
  );
  const replay = createWorkflows(f.db, true, undefined, f.s.scope);
  assert.deepEqual(replay.governance(), f.w.governance());
  f.hunter();
  const work = createHunter(f.s, f.w, f.l, f.db).read().work[0];
  assert.equal(work.attempts[1].review, "Accepted");
  assert.match(work.attempts[0].feedback, /keyboard/);
  assert.equal(work.payment, undefined);
  const fund = f.enter("studio").read();
  const summary = report(fund.projects, fund.today);
  assert.deepEqual(
    [summary.gross, summary.settled, summary.awaiting, summary.accepted],
    [11000, 0, 0, 1],
  );
  assert.equal(fund.projects[0].people[0].attempts[1].review, "Accepted");
  assert(!JSON.stringify(fund.projects).includes("Cover escape"));
});
for (const [n, repo] of [
  [13, 103],
  [22, 102],
  [21, 101],
  [24, 104],
])
  test("ineligible evidence cannot be accepted m" + n, () => {
    const f = setup();
    assert.throws(() =>
      f.w.decide(command("m" + n + "-r1", "Accepted", "repo-" + repo)),
    );
    assert.equal(f.read().accepted, 0);
  });
test("provider evidence, missing checks and timing cannot be overridden", () => {
  const f = setup();
  const { i, p, a } = f.read().reviews.find((t) => t.a.id === "m4-r1");
  assert(eligible(i, p, a));
  for (const patch of [
    { author: null },
    { ci: "Failed" },
    { issue: false },
    { spec: null },
    { repository: false },
  ])
    assert(!eligible(i, p, { ...a, checks: { ...a.checks, ...patch } }));
  assert(!eligible(i, p, { ...a, at: Date.parse(i.source.deadline) }));
  assert.throws(() => f.w.decide({ ...command(), compliant: false }));
  assert.throws(() => f.w.decide({ ...command(), findings: "" }));
});
test("self review and acceptance fail across roles", () => {
  const f = setup();
  f.hunter("ada");
  f.act("funded-2");
  f.w.submit(f.input(705));
  f.manage();
  for (const k of ["Changes requested", "Accepted", "Rejected"])
    assert.throws(() => f.w.decide(command("c1-r1", k, "repo-102")));
});
test("rejection preserves verification and capacity", () => {
  const f = setup();
  const t = f.read().reviews.find((t) => t.a.id === "m4-r1");
  f.w.decide({ ...command(), kind: "Rejected" });
  const next = f.read().reviews.find((x) => x.a.id === t.a.id);
  assert.deepEqual(next.a.checks, t.a.checks);
  assert.equal(next.i.source.participants, t.i.source.participants);
  assert.equal(next.a.state, "rejected");
  assert.throws(() => f.w.decide(command()));
});
test("overdue reviews do not auto-resolve", () => {
  const t = setup().read().pending[0];
  assert.equal(deadline(t.a) - t.a.at, 72 * 3600000);
  assert.equal(t.i.now - t.due, 6 * 3600000);
  assert.equal(t.a.review, "Pending");
});
test("repository metrics do not double count revisions", () => {
  const b = projection(setup().m.read(), "repo-102");
  assert.equal(b.reviews.length, 2);
  assert.equal(b.reviews.flatMap((r) => r.p.attempts).length, 3);
});
for (const change of ["expire", "account", "role", "tab"])
  test("pending decision invalidated by " + change, async () => {
    const f = setup();
    f.m.read();
    const pending = Promise.resolve().then(() => f.m.decide(command()));
    if (change === "expire") f.s.expire();
    if (change === "account") f.manage("lin");
    if (change === "role") f.s.switchRole("Hunter");
    if (change === "tab") f.db.setItem(storageKey, "{}");
    await assert.rejects(pending);
  });
test("invalid storage and unauthorized events cannot confer access", () => {
  const f = setup();
  for (const value of [
    "{",
    JSON.stringify({
      events: [{ type: "decision", owner: "studio", input: command() }],
    }),
  ]) {
    f.db.setItem(storageKey, value);
    assert.equal(
      createWorkflows(f.db, true, undefined, f.s.scope).governance().decisions
        .length,
      0,
    );
  }
});
test("failed storage restores prior review state", () => {
  const f = setup();
  const before = f.read();
  f.db.setItem = () => {
    throw Error("full");
  };
  assert.throws(() => f.w.decide(command()));
  assert.deepEqual(f.read(), before);
});
test("production adapter refuses privileged commands", () => {
  const f = setup(),
    w = createWorkflows(f.db, false, undefined, f.s.scope);
  assert(w.governance().readonly);
  assert.throws(() => w.decide(command()));
});
test("only safe workspace return paths are permitted", () => {
  const route = "/workspace/maintainer/reviews/m4-r1";
  assert.equal(safeReturn(route), route);
  assert.equal(safeReturn(route + "/../../x"), "/workspace");
});

test("merge evidence must be dated, timely and attached to this exact attempt", () => {
  const { i, p, a } = setup()
    .read()
    .reviews.find((t) => t.a.id === "m4-r1");
  const e = a.checks.evidence;
  for (const patch of [
    { mergedAt: undefined },
    { mergedAt: NaN },
    { mergedAt: 1.2 },
    { mergedAt: Date.parse(i.source.deadline) },
    { verifiedAt: e.mergedAt + 1 },
    { verifiedAt: undefined },
    { mergedAt: i.now + 1 },
    { author: "Other" },
    { attemptId: "stale" },
    { claim: "other" },
    { issue: "other" },
    { pull: "other" },
    { revision: "other" },
    { repository: "other" },
    { listing: "other" },
    { verification: "other" },
    { version: 2 },
  ]) {
    assert.equal(
      eligible(i, p, {
        ...a,
        checks: { ...a.checks, evidence: { ...e, ...patch } },
      }),
      false,
    );
  }
});
test("review after expiry preserves timely work and rejects a late merge", () => {
  const { i, p, a } = setup()
    .read()
    .reviews.find((t) => t.a.id === "m4-r1");
  const end = Date.parse(i.source.deadline);
  i.now = end + 86400000;
  i.source.bounty.state = "expired";
  assert(eligible(i, p, a));
  a.checks.evidence.mergedAt = end;
  assert(!eligible(i, p, a));
});
test("aggregate CI cannot waive a required job or create missing provider results", () => {
  const { i, p, a } = setup()
    .read()
    .reviews.find((t) => t.a.id === "m4-r1");
  for (const result of [
    undefined,
    "Skipped",
    "Unavailable",
    "Pending",
    "Failed",
  ]) {
    const checks = {
      ...a.checks,
      jobs: { ...a.checks.jobs, Integration: result },
    };
    assert(!eligible(i, p, { ...a, checks }));
  }
  for (const ci of [undefined, "Unknown", "Failed"])
    assert(!eligible(i, p, { ...a, checks: { ...a.checks, ci } }));
});
test("old and malformed provider timestamps stay unavailable on replay", () => {
  const f = setup(),
    a = f.submit(),
    raw = JSON.parse(f.db.getItem(storageKey)),
    event = raw.events.find((x) => x.type === "submit");
  const proof = event.evidence;
  assert(proof.mergedAt > proof.verifiedAt);
  for (const evidence of [
    undefined,
    { ...proof, mergedAt: 0 },
    { ...proof, revision: "wrong" },
  ]) {
    event.evidence = evidence;
    f.db.setItem(storageKey, JSON.stringify(raw));
    const w = createWorkflows(f.db, true, undefined, f.s.scope);
    const task = projection(w.governance()).reviews.find(
      (t) => t.a.id === a.id,
    );
    assert.equal(task.a.checks.evidence, undefined);
    assert.throws(() => w.decide(command(a.id, "Accepted", "repo-102")));
  }
});
test("approved terms cannot be edited through a draft, catalog or specification projection", () => {
  const f = setup(),
    d = f.send();
  f.manage();
  f.w.decide(command("proposal-1", "Granted", "repo-102"));
  f.enter("studio");
  for (const field of [
    "deliverables",
    "criteria",
    "tests",
    "docs",
    "exclusions",
    "mode",
    "solution",
  ]) {
    const changed = structuredClone(d);
    if (Array.isArray(changed[field])) changed[field][0] = "Changed scope";
    else changed[field] = field === "mode" ? "open-race" : "Changed scope";
    assert.throws(() => f.w.fund(changed, 1, "confirmed"));
    assert.equal(f.w.receipt(d.id), undefined);
  }
  const r = f.w.fund(d, 1, "confirmed"),
    o = f.w.catalog().find((x) => x.id === r.id);
  const copy = f.w.specification(o);
  copy.criteria[0] = "Rewrite";
  assert.deepEqual(f.w.specification(o).criteria, d.criteria);
  assert.throws(() => {
    o.repo.fullName = "other/repo";
  });
});
test("two independently accepted open-race attempts produce no winner or payment", () => {
  const f = setup();
  f.hunter();
  f.act("funded-4");
  f.w.submit(f.input(705));
  const claim = f.w.memberships()[0];
  f.manage();
  const current = () =>
    f.read().reviews.filter((t) => t.i.source.id === "funded-4");
  const before = current();
  assert.equal(before.length, 2);
  assert.equal(before[0].i.source.bounty.mode, "open-race");
  assert.notEqual(before[0].p.author, before[1].p.author);
  assert.notEqual(before[0].a.pullId, before[1].a.pullId);
  for (const t of before) {
    assert(eligible(t.i, t.p, t.a));
    f.w.decide(command(t.a.id));
  }
  assert.equal(current().filter((t) => t.a.state === "accepted").length, 2);
  assert.equal(
    current()[0].i.source.participants,
    before[0].i.source.participants,
  );
  assert.equal(current()[0].i.source.bounty.state, "active");
  assert.equal(new Set(f.read().decisions.map((d) => d.claim)).size, 2);
  f.hunter();
  const work = createHunter(f.s, f.w, f.l, f.db)
    .read()
    .work.find((w) => w.claim === claim.claim);
  assert.equal(work.payment, undefined);
  assert.equal(
    f.w.lifecycle(work.opportunity, "Lin", "normal").settlement,
    "none",
  );
});
test("repository scope excludes foreign activity and cannot be supplied by a reviewer", () => {
  const f = setup();
  f.w.decide(grant());
  f.w.decide(command());
  const lin = f.manage("lin");
  const b = projection(lin.read());
  assert.equal(b.decisions.length, 0);
  assert.equal(b.reviews.length, 0);
  assert.equal(b.participants.length, 0);
  assert.equal(b.proposals.length, 0);
  assert(b.issues.every((i) => i.repo === "repo-107"));
  assert.equal(projection(lin.read(), "repo-104").issues.length, 0);
  assert.throws(() => lin.decide({ ...command(), actor: "ada" }));
  assert.throws(() => lin.decide(command("m12-r2", "Accepted", "repo-107")));
});
test("privileged reviewer cannot replace actor, evidence, or claim", () => {
  const f = setup();
  for (const extra of [
    { actor: "lin" },
    { evidence: {} },
    { claim: "m12" },
    { merged: true },
    { checks: { ci: "Passed" } },
  ])
    assert.throws(() => f.w.decide({ ...command(), ...extra }));
  assert.equal(f.read().decisions.length, 0);
});
test("same PR revision requires fresh verification and consent withdrawal preserves funded work", () => {
  const f = setup(),
    first = f.revise();
  const t = f.read().reviews.find((t) => t.p.claim === first.claim);
  const [a, b] = t.p.attempts;
  assert.equal(a.review, "Changes requested");
  assert.equal(a.pullId, b.pullId);
  assert.notEqual(a.checks.evidence.revision, b.checks.evidence.revision);
  assert.notEqual(a.verificationId, b.verificationId);
  assert(a.checks.evidence.mergedAt < b.checks.evidence.mergedAt);
  assert(!eligible(t.i, t.p, { ...b, checks: a.checks }));
  f.w.decide(command(b.id, "Accepted", t.i.repo));
  const before = f.w.governance();
  assert.throws(() => f.w.decide(command("proposal-1", "Revoked", "repo-102")));
  assert.deepEqual(f.w.governance(), before);
  const replay = createWorkflows(f.db, true, undefined, f.s.scope);
  assert.deepEqual(replay.governance(), before);
  f.hunter();
  assert.equal(replay.memberships()[0].attempts[1].state, "accepted");
  f.enter("studio");
  assert.equal(
    replay.portfolio().sponsored[0].people[0].attempts[1].review,
    "Accepted",
  );
});
test("unresolved funding cannot activate or be revoked around obligations", () => {
  for (const outcome of ["pending", "unknown"]) {
    const f = setup(),
      d = f.send();
    f.manage();
    f.w.decide(command("proposal-1", "Granted", "repo-102"));
    f.enter("studio");
    const r = f.w.fund(d, 1, outcome);
    assert(!f.w.catalog().some((x) => x.id === r.id));
    f.manage();
    assert.throws(() =>
      f.w.decide(command("proposal-1", "Revoked", "repo-102")),
    );
  }
});
test("active totals exclude invalid funding and expired work, restricted claims leave actionable queue", () => {
  const g = setup().m.read(),
    list = projection(g).bounties;
  list[0].source.bounty.state = "cancelled";
  list[1].source.funding = "pending";
  list[2].source.deadline = "2026-12-01T00:00:00Z";
  assert.equal(projection(g).bounties.length, 21);
  const row = projection(g).pending[0];
  row.p.conflict = true;
  assert.equal(projection(g).pending.length, 5);
});

test("restoring the same active role does not revive an open confirmation", () => {
  const f = setup();
  f.m.read();
  f.s.switchRole("Hunter");
  f.s.switchRole("Maintainer");
  assert.throws(() => f.m.decide(command()));
  assert.equal(f.read().decisions.length, 0);
});
test("a second tab changing roles invalidates a captured decision before reload", () => {
  const f = setup();
  f.m.read();
  const key = "mergebase.identity.v1.ada";
  const item = JSON.parse(f.db.getItem(key));
  item.profile.active = "Hunter";
  f.db.setItem(key, JSON.stringify(item));
  assert.throws(() => f.m.decide(command()));
  assert.equal(f.db.getItem(storageKey), null);
});
