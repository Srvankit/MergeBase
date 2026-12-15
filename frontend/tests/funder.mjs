import { test } from "node:test";
import assert from "node:assert/strict";
import { sponsor } from "./funder-fixture.mjs";
import {
  report,
  ledger,
  checkRefund,
  cancelable,
  series,
  cost,
} from "../src/features/funder/finance.ts";
import { blank, quote } from "../src/features/workflows/policy.ts";
import { totals } from "../src/features/hunter/analytics.ts";
import { safeReturn } from "../src/features/identity/model.ts";
import { storageKey } from "../src/services/providers/mock-workflows.ts";
const snapshot = () => sponsor().service.read();
test("independent gross, platform fee and reward reconciliation", () => {
  const { projects, today } = snapshot(),
    t = report(projects, today);
  const rewards = [750, 1450, 500, 600, 900, 400, 800, 350, 200];
  assert.deepEqual(
    t.confirmed.map((p) => p.reward.minorUnits).sort((a, b) => a - b),
    rewards.map((n) => n * 100).sort((a, b) => a - b),
  );
  assert.equal(t.gross, 654500);
  assert.equal(t.rewards, 595000);
  assert.equal(t.fees, 59500);
  assert.equal(t.active, 3);
  assert.equal(t.accepted, 4);
});
test("same F04 pricing, endpoints and half-up rounding", () => {
  assert.deepEqual(quote("100"), { reward: 10000, fee: 1000, total: 11000 });
  for (const n of ["25", "25.05", "5000"])
    assert.deepEqual(
      cost({ reward: { minorUnits: Math.round(Number(n) * 100) } }),
      quote(n),
    );
  assert.equal(quote("25.05").fee, 251);
  assert.throws(() => cost({ reward: { minorUnits: 1.5 } }));
});
test("pending, failed and unknown do not contribute to gross", () => {
  const { projects, today } = snapshot(),
    t = report(
      projects.filter((p) => p.state !== "confirmed"),
      today,
    );
  assert.deepEqual(
    [t.pending, t.failed, t.unknown, t.gross, t.fees],
    [27500, 33000, 13200, 0, 0],
  );
});
test("settlement, payout and refund metrics do not increase gross", () => {
  const { projects, today } = snapshot(),
    t = report(projects, today);
  assert.deepEqual(
    [t.completed, t.settled, t.awaiting, t.refunded, t.requested],
    [2, 150000, 120000, 35000, 20000],
  );
  assert.equal(
    report(
      projects.map((p) => ({ ...p, settlement: undefined, refund: undefined })),
      today,
    ).gross,
    t.gross,
  );
});
test("duplicated records never inflate expenditure or payments", () => {
  const { projects, today } = snapshot();
  assert.deepEqual(
    report([...projects, ...structuredClone(projects)], today),
    report(projects, today),
  );
  const p = projects.find((p) => p.settlement);
  assert.equal(
    report([...projects, { ...p, receipt: "different" }], today).gross,
    654500,
  );
  assert.equal(
    report(
      [{ ...p, settlement: { ...p.settlement, submission: "unrelated" } }],
      today,
    ).settled,
    0,
  );
  assert.equal(
    report(
      [{ ...p, settlement: { ...p.settlement, submission: "unrelated" } }],
      today,
    ).repos[0].settled,
    0,
  );
});
test("integer totals stay currency partitioned", () => {
  const { projects, today } = snapshot(),
    a = projects[0];
  a.reward = { currency: "EUR", minorUnits: 10000 };
  assert.equal(report(projects, today, 0, "EUR").gross, 11000);
  assert.equal(report(projects, today).gross, 572000);
});
test("UTC boundaries and period totals match chart series and repository grouping", () => {
  const { projects, today } = snapshot();
  for (const [days, expected] of [
    [7, 297000],
    [30, 489500],
    [90, 654500],
    [0, 654500],
  ]) {
    const t = report(projects, today, days);
    assert.equal(t.gross, expected);
    assert.equal(
      t.repos.reduce((s, r) => s + r.total, 0),
      expected,
    );
    for (const [metric, n] of [
      ["total", t.gross],
      ["reward", t.rewards],
      ["fee", t.fees],
    ])
      assert.equal(series(t.confirmed, metric).at(-1).total, n);
  }
  const p = projects[0];
  p.at = Date.parse("2026-12-08T00:00:00Z");
  assert.equal(report([p], today, 7).gross, 82500);
  p.at--;
  assert.equal(report([p], today, 7).gross, 0);
});
test("empty funder sees no illustrative ownership or historical activity", () => {
  const { projects, today } = sponsor("studio").service.read();
  assert.deepEqual(projects, []);
  assert.equal(report(projects, today).gross, 0);
});
test("receipt idempotency, public activation, ownership and duplicate guard", () => {
  const { service, w, enter, draft } = sponsor("lin");
  const d = draft(),
    a = w.fund(d, 1, "confirmed");
  assert.equal(w.fund(d, 1, "confirmed").reference, a.reference);
  assert.throws(() => w.fund({ ...d, id: "other" }, 1, "confirmed"));
  const p = service.read().projects[0];
  assert.equal(p.receipt, a.reference);
  assert.deepEqual(
    p.live.opportunity,
    w.catalog().find((x) => x.id === a.id),
  );
  assert.equal(ledger([p]).length, 2);
  const other = enter("ada");
  assert(!other.read().projects.some((p) => p.receipt === a.reference));
  assert.equal(w.receipt(d.id), undefined);
});
for (const state of ["unknown", "pending", "failed"])
  test(state + " has a receipt but never activates", () => {
    const { service, w, draft } = sponsor("lin");
    const r = w.fund(draft(), 1, state);
    const p = service.read().projects[0];
    assert.equal(p.receipt, r.reference);
    assert(!p.live);
    assert(!w.catalog().some((x) => x.id === r.id));
    if (state !== "failed")
      assert.throws(() => w.fund(draft("again"), 1, "confirmed"));
  });
test("draft isolation includes legacy guests and deletion checks", () => {
  const { service, w, enter, s, load } = sponsor("lin");
  w.save(blank("lin"), 1);
  service.read();
  const a = enter("ada");
  assert.deepEqual(a.read().drafts, []);
  assert.throws(() => a.remove("lin"));
  s.end();
  w.save(blank("guest"), 1);
  enter("lin");
  const b = load();
  assert.equal(b.read().drafts.length, 1);
  b.remove("lin");
  s.end();
  assert.equal(w.drafts()[0].draft.id, "guest");
});
test("all five consent states are independent of provider result", () => {
  const { projects } = snapshot();
  assert.equal(new Set(projects.map((p) => p.consent)).size, 5);
  assert(
    projects
      .filter((p) => p.consent !== "Granted")
      .every((p) => p.state === "Not initiated"),
  );
});
test("community request activation repeats consent and issue uniqueness", () => {
  const { service, w, draft } = sponsor("lin");
  assert.throws(() => w.fund(draft("bad", "requested-5"), 1, "confirmed"));
  const r = w.fund(draft("ok", "requested-1"), 1, "confirmed");
  const d = service.read();
  assert(d.requests.find((r) => r.issue === "requested-1").blocked);
  assert.equal(d.projects[0].source.id, "requested-1");
  assert.equal(d.projects[0].id, r.id);
  assert.equal(
    w.catalog().find((o) => o.id === "requested-1").kind,
    "requested",
  );
});
test("Hunter activity, FIFO membership and revisions project without private data", () => {
  const { act, s, w, input, enter } = sponsor("lin");
  s.switchRole("Hunter");
  act("funded-3");
  act("funded-5", "join");
  w.submit(input());
  const previous = w.memberships()[0].attempts[0];
  w.submit({ ...input(), updatedFrom: previous.revisionId });
  const { projects } = enter("ada").read();
  const p = projects.find((x) => x.id === "funded-3"),
    q = projects.find((x) => x.id === "funded-5");
  assert.equal(q.live.queue, 1);
  assert.equal(q.live.opportunity.participants, 1);
  assert.equal(p.live.opportunity.participants, 1);
  assert.equal(p.live.opportunity.capacity, 3);
  const a = p.people[0];
  assert.equal(a.attempts.length, 2);
  assert.equal(a.attempts[0].review, "Changes requested");
  assert.equal(a.attempts[1].revision, true);
  assert.equal(report([p], Date.now()).accepted, 0);
  for (const privateField of [
    "owner",
    "actor",
    "reference",
    "summary",
    "tests",
    "docs",
    "checks",
    "feedback",
    "pullId",
  ])
    assert(!JSON.stringify(a).includes('"' + privateField + '"'));
});
test("F06 payment rules agree on the same settlement examples", () => {
  const { projects, today } = snapshot();
  const settled = projects.filter((p) => p.settlement);
  const hunter = totals(
    settled.map((p) => ({
      claim: p.id,
      payment: p.settlement,
      attempts: p.people[0].attempts,
    })),
  );
  const t = report(projects, today);
  assert.equal(hunter.settled, t.settled);
  assert.equal(hunter.pending, t.awaiting);
  assert(!projects.some((p) => p.id.startsWith("archive-")));
});
test("refunds reject duplicates, currency mismatch, over-allocation and settlement conflict", () => {
  const { projects } = snapshot();
  const p = projects.find((p) => p.refund),
    r = p.refund;
  checkRefund(p, r);
  for (const patch of [
    { funding: "other" },
    { amount: { currency: "EUR", minorUnits: 10 } },
    { amount: { currency: "USD", minorUnits: 0 } },
    { amount: { currency: "USD", minorUnits: 35001 } },
  ])
    assert.throws(() => checkRefund(p, { ...r, ...patch }));
  assert.throws(() => checkRefund(p, r, [r]));
  assert.throws(() => checkRefund(p, { ...r, id: "other" }, [r]));
  assert.throws(() => checkRefund({ ...p, settlement: {} }, r));
});
test("cancellation preview cannot alter a bounty, bypass acceptance or issue a refund", () => {
  const { service, w, db } = sponsor();
  const { projects } = service.read(),
    p = projects.find(cancelable),
    before = w.catalog();
  service.preview(p.id, "Cancellation", "Review scope");
  assert.deepEqual(w.catalog(), before);
  assert.equal(db.getItem(storageKey), null);
  assert.throws(() => service.preview(p.id, "Cancellation", "Again"));
  for (const q of projects.filter((x) => x.settlement))
    assert.throws(() => service.preview(q.id, "Cancellation", "Blocked"));
  assert(
    !cancelable({ ...p, people: projects.find((x) => x.settlement).people }),
  );
});
test("dispute preview rejects invalid targets and stores no explanation", () => {
  const { service, records } = sponsor();
  service.read();
  assert.throws(() => service.preview("unknown", "Funding", "Review"));
  assert.throws(() => service.preview("funded-3", "Settlement", "Review"));
  assert.throws(() => service.preview("case-1", "Settlement", " "));
  service.preview("case-1", "Settlement", "Private example text");
  assert(![...records.values()].join("").includes("Private example text"));
  assert.equal(
    service.read().projects.find((p) => p.id === "case-1").settlement.state,
    "settled",
  );
});
test("Funder has no consent, acceptance, payout, refund or winner commands", () => {
  const { service } = sponsor();
  service.read();
  for (const k of [
    "grant",
    "accept",
    "authorize",
    "refund",
    "winner",
    "settle",
    "cancel",
  ]) {
    assert.equal(service[k], undefined);
    assert.throws(() => service.preview("funded-1", k, "Unauthorized"));
  }
});
test("role change and expiration invalidate pending work", async () => {
  const { service, s } = sponsor();
  service.read();
  s.switchRole("Hunter");
  assert.throws(() => service.period(7));
  s.switchRole("Funder");
  const pending = Promise.resolve().then(() =>
    service.preview("funded-1", "Cancellation", "Review"),
  );
  s.expire();
  await assert.rejects(pending);
});
test("account changes invalidate stale calls even after reentry", async () => {
  const { service, enter } = sponsor();
  service.read();
  service.period(90);
  const stale = Promise.resolve().then(() => service.period(7));
  const other = enter("lin");
  await assert.rejects(stale);
  assert.equal(other.read().period, 30);
  const back = enter("ada");
  assert.equal(back.read().period, 90);
  assert.throws(() => service.read());
});
test("malformed preferences recover and stale tab writes fail", () => {
  const { db, service, load } = sponsor();
  db.setItem("mergebase.funder.v1.ada", "{");
  assert.equal(service.read().period, 30);
  const tab = load();
  tab.read();
  service.period(7);
  assert.throws(() => tab.period(90));
  assert.throws(() => service.period(2));
});
test("safe return path allowlist excludes external traversal", () => {
  for (const path of [
    "/workspace/funder",
    "/workspace/funder/transactions/fund-SIM-abc",
    "/workspace/funder/bounties/funded-1",
  ])
    assert.equal(safeReturn(path), path);
  for (const path of [
    "//outside",
    "/workspace/funder/../admin",
    "/workspace/funder/bounties/%2F",
  ])
    assert.equal(safeReturn(path), "/workspace");
});

import { createWorkflows } from "../src/services/providers/mock-workflows.ts";
import { createFunder } from "../src/services/providers/mock-funder.ts";
test("per-transaction half cents are rounded before aggregation", () => {
  const { projects, today } = snapshot();
  const t = report(
    projects
      .slice(0, 2)
      .map((p) => ({ ...p, reward: { currency: "USD", minorUnits: 2505 } })),
    today,
  );
  assert.equal(t.fees, 502);
  assert.equal(t.gross, 5512);
});
test("payouts cannot exceed reward, cross currencies or consume refunded value", () => {
  const { projects, today } = snapshot(),
    p = projects.find((x) => x.settlement?.payout === "Completed");
  for (const amount of [
    { ...p.reward, minorUnits: p.reward.minorUnits + 1 },
    { ...p.reward, currency: "EUR" },
  ]) {
    assert.equal(
      report([{ ...p, settlement: { ...p.settlement, amount } }], today)
        .settled,
      0,
    );
  }
  const r = projects.find((x) => x.refund?.state === "refunded");
  assert.throws(() =>
    ledger([{ ...p, refund: { ...r.refund, funding: p.receipt } }]),
  );
  assert.equal(
    report(
      [
        r,
        {
          ...r,
          id: "again",
          receipt: "copy",
          refund: { ...r.refund, funding: "copy" },
        },
      ],
      today,
    ).refunded,
    35000,
  );
});
test("receipt replay and reopening retain original UTC confirmation and reference", () => {
  const { w, db, s, draft } = sponsor("lin"),
    d = draft(),
    r = w.fund(d, 1, "confirmed");
  assert.equal(r.respondedAt, Date.parse("2026-12-14T12:00:00Z"));
  const copy = w.receipt(d.id);
  copy.respondedAt = 0;
  copy.draft.reward = "5000";
  assert.deepEqual(w.receipt(d.id), r);
  const replay = createWorkflows(db, true, undefined, s.scope);
  assert.deepEqual(replay.fund(d, 1, "confirmed"), r);
  const service = createFunder(s, replay, db);
  for (let i = 0; i < 2; i++) {
    const { projects, today } = service.read();
    assert.equal(projects[0].at, r.respondedAt);
    assert.equal(projects[0].receipt, r.reference);
    assert.equal(report(projects, today + 7 * 86400000, 7).gross, 0);
  }
});
test("legacy receipts stay undated and malformed chronology fails closed", () => {
  const { w, db, s, draft } = sponsor("lin");
  w.fund(draft(), 1, "confirmed");
  const raw = JSON.parse(db.getItem(storageKey));
  delete raw.events[0].respondedAt;
  db.setItem(storageKey, JSON.stringify(raw));
  const { projects, today } = createFunder(
    s,
    createWorkflows(db, true, undefined, s.scope),
    db,
  ).read();
  assert.equal(projects[0].at, null);
  assert.equal(report(projects, today).gross, 11000);
  assert.equal(report(projects, today, 90).gross, 0);
  assert.deepEqual(series(projects, "total"), []);
  for (const at of [NaN, Infinity, 1.5, 9e15])
    assert.throws(() => report([{ ...projects[0], at }], today));
  const p = snapshot().projects.find((x) => x.settlement);
  assert.throws(() =>
    ledger([{ ...p, settlement: { ...p.settlement, at: p.at - 1 } }]),
  );
});
test("funding owner cannot claim their own creation after switching roles", () => {
  const { w, draft, s, act } = sponsor();
  const r = w.fund(draft(), 1, "confirmed");
  s.switchRole("Hunter");
  assert.throws(() => act(r.id), /you funded/i);
  assert.equal(w.memberships().length, 0);
});
test("new confirmed work follows one shared claim and revision across accounts", () => {
  const { w, draft, s, act, input, enter, service } = sponsor();
  const d = { ...draft(), mode: "limited-competition", slots: 3 };
  assert.equal(w.consent(w.sources().find((x) => x.id === d.issue)), "Granted");
  const r = w.fund(d, 1, "confirmed");
  const listing = () => w.catalog().find((o) => o.id === r.id);
  assert.equal(listing().funding, "confirmed");
  const own = (a) => a.read().projects.find((p) => p.id === r.id);
  assert.equal(own(service).receipt, r.reference);
  function hunter() {
    const other = enter("lin");
    assert(!own(other));
    assert.equal(w.receipt(d.id), undefined);
    s.switchRole("Hunter");
  }
  hunter();
  act(r.id);
  assert.equal(listing().participants, 1);
  assert.equal(own(enter("ada")).people[0].attempts.length, 0);
  hunter();
  w.submit(input());
  const first = w.memberships()[0].attempts[0];
  const a = enter("ada");
  const p = own(a);
  assert.equal(p.people[0].attempts[0].review, "Changes requested");
  a.preview(p.id, "Cancellation", "Review");
  a.preview(p.id, "Participation", "Review");
  assert.equal(enter("lin").read().previews.length, 0);
  hunter();
  w.submit({ ...input(), updatedFrom: first.revisionId });
  const attempts = w.memberships()[0].attempts;
  assert.equal(attempts.length, 2);
  assert.equal(attempts[0].pullId, attempts[1].pullId);
  const back = own(enter("ada"));
  assert.equal(back.live.opportunity.capacity, 3);
  assert.equal(back.live.opportunity.participants, 1);
  assert.equal(back.people.length, 1);
  assert.deepEqual(
    back.people[0].attempts.map((x) => x.revision),
    [false, true],
  );
  assert(!JSON.stringify(back.people).includes(first.reference));
  assert.equal(back.settlement, undefined);
});
