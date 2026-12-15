import test from "node:test";
import assert from "node:assert/strict";
import { fixture } from "./hunter-fixture.mjs";
import {
  totals,
  calendar,
  recommend,
  timeline,
  status,
} from "../src/features/hunter/analytics.ts";
import {
  createWorkflows,
  storageKey,
} from "../src/services/providers/mock-workflows.ts";
import { safeReturn } from "../src/features/identity/model.ts";
const demo = () => fixture().h.read();
test("Ada ledger excludes pending, failed, disputed and rejected", () => {
  const t = totals(demo().work);
  assert.equal(t.settled, 350500);
  assert.equal(t.pending, 62000);
  assert.equal(t.authorized, 38000);
  assert.equal(t.accepted, 15);
  assert.equal(t.active, 0);
});
test("currency and safe integer boundaries", () => {
  const work = demo().work;
  work[0].payment.amount = { currency: "EUR", minorUnits: 123 };
  assert.equal(totals(work, "EUR").settled, 123);
  assert.equal(totals(work).settled, 318500);
  work[1].payment.amount = { currency: "USD", minorUnits: 1.2 };
  assert.throws(() => totals(work));
});
test("selected UTC period changes payout series", () => {
  const { today, work } = demo();
  assert.equal(totals(work, "USD", today, 7).settled, 95000);
  assert.equal(totals(work, "USD", today, 30).settled, 248500);
});
test("studio has no invented activity or participation", () => {
  const { h, act } = fixture("studio");
  assert.deepEqual(h.read().events, []);
  assert.equal(totals(h.read().work).settled, 0);
  assert.throws(() => act());
});
test("claim and withdrawal share the workflow projection", () => {
  const { h, act } = fixture();
  act();
  const w = h.read().work[0];
  assert.equal(w.version, 1);
  assert.equal(totals(h.read().work).active, 1);
  h.manage(w.claim, "withdraw", 0);
  assert.equal(h.read().work[0].state, "released");
  assert.throws(() => h.manage(w.claim, "withdraw", 0));
});
test("queue position, vacancy and explicit versioned acceptance", () => {
  const { h, act } = fixture();
  act("funded-5", "join");
  assert.equal(h.read().work[0].position, 1);
  assert.equal(totals(h.read().work).active, 0);
  act("funded-5", "offer");
  const w = h.read().work[0];
  assert.equal(w.until - w.offered, 86400000);
  assert.throws(() => h.manage(w.claim, "accept", 0));
  h.manage(w.claim, "accept", 1);
  assert.equal(h.read().work[0].state, "active");
});
test("expired offer cannot be accepted", () => {
  const { act, h } = fixture();
  for (const op of ["join", "offer", "expire"]) act("funded-5", op);
  const w = h.read().work[0];
  assert.equal(w.state, "expired");
  assert.throws(() => h.manage(w.claim, "accept", 1));
});
test("unsafe and mismatched references cannot be submitted", () => {
  const { h, input, act } = fixture();
  act();
  for (const reference of [
    "javascript:alert(0)",
    "https://github.com/o/r/pull/3",
    input().reference + "?private",
    input().reference + "#x",
    input().reference.replace("1701", "0"),
    input().reference.replace("github.com", "github.com.example"),
  ])
    assert.throws(() => h.submit({ ...input(), reference }));
});
test("arbitrary syntax remains pending, deterministic mismatches fail", () => {
  const { h, input, act } = fixture();
  act();
  assert.equal(h.preview(input(901)).result, "Pending");
  for (const n of [703, 706, 707, 708])
    assert.equal(h.preview(input(n)).result, "Failed");
});
test("invalid spec, ownership and incomplete notes rejected", () => {
  const { h, input, act } = fixture();
  act();
  for (const patch of [
    { version: 2 },
    { claim: "h1" },
    { summary: " " },
    { docs: null },
    { previous: "x" },
  ])
    assert.throws(() => h.submit({ ...input(), ...patch }));
});
test("unknown commands and privileged fields rejected", () => {
  const { h, input, act } = fixture();
  act();
  for (const state of ["accepted", "authorized", "settled"]) {
    assert.throws(() => h.submit({ ...input(), state }));
    assert.throws(() => h.manage(input().claim, state, 1));
  }
});
test("changes requested preserve prior submission and reject replay", () => {
  const { h, input, act } = fixture();
  act();
  const i = input();
  const id = h.submit(i);
  assert.throws(() => h.submit(i));
  assert.equal(status(h.read().work[0]), "Changes requested");
  assert.throws(() => h.submit(input()));
  const revision = input(702);
  h.submit(revision);
  assert.throws(() => h.submit(revision));
  const w = h.read().work[0];
  assert.equal(w.attempts.length, 2);
  assert.equal(w.attempts[1].previous, id);
  assert.equal(status(w), "Review pending");
  assert.throws(() => h.submit(input(704)));
});
test("merge does not imply acceptance or payment", () => {
  const { act, h, input } = fixture("lin");
  act();
  h.submit(input(705));
  const w = h.read().work[0];
  assert.equal(status(w), "Merged");
  assert.equal(totals([w]).accepted, 0);
  assert.equal(w.payment, undefined);
});
test("withdraw and reclaim cannot reuse earlier claim identity", () => {
  const { act, h, input } = fixture();
  act();
  const i = input();
  h.submit(i);
  h.manage(i.claim, "withdraw", 0);
  act();
  assert.throws(() => h.submit(i));
  assert.equal(h.read().work[0].attempts.length, 1);
  assert.notEqual(input().claim, i.claim);
});
test("cross-account read, history, submission and ABA blocked", () => {
  const { act, h, input, enter, load } = fixture();
  act();
  const i = input();
  enter("lin");
  assert.throws(() => h.submit(i));
  assert.throws(() => load().submit(i));
  assert.equal(load().read().work.length, 0);
  enter("ada");
  assert.throws(() => h.read());
});
test("expiry between preview and confirm", () => {
  const { act, h, input, s } = fixture();
  act();
  const i = input();
  h.preview(i);
  s.expire();
  assert.throws(() => h.submit(i));
});
test("switching role removes Hunter mutation access", () => {
  const { act, h, input, s, w } = fixture();
  act();
  const i = input();
  s.switchRole("Learner");
  assert.throws(() => h.submit(i));
  assert.throws(() => w.submit(i));
});
test("production rejects development mutations", () => {
  const { act, w } = fixture("ada", false);
  assert.throws(() => act());
  assert.throws(() => w.submit({}));
});
test("recommendations respect participation and include preference reasons", () => {
  const { act, h } = fixture();
  const r = h.read().recommendations[0];
  assert.match(r.reason, /Matches/);
  act(r.o.id);
  assert(!h.read().recommendations.some((x) => x.o.id === r.o.id));
});
test("recommendation fallback avoids unavailable opportunities", () => {
  const r = recommend(
    demo().catalog,
    { skills: [], interests: [], answers: {} },
    [],
  );
  assert(r.length);
  assert(
    r.every(
      (x) =>
        x.reason.includes("Open") &&
        x.o.kind === "funded" &&
        !["Full", "Queue"].includes(x.o.availability),
    ),
  );
});
test("calendar counts unique ordered events", () => {
  const { events, work, today } = demo();
  assert.deepEqual(timeline(work), events);
  assert.equal(events.length, new Set(events.map((x) => x.id)).size);
  assert(events.every((e, i) => !i || events[i - 1].at >= e.at));
  assert.equal(
    calendar(events, today, 180).flatMap((d) => d.items).length,
    events.length,
  );
});
test("stored attempts replay through validation and ignore corrupt extras", () => {
  const { act, h, input, db, s } = fixture();
  act();
  h.submit(input());
  const log = JSON.parse(db.getItem(storageKey));
  log.events.push({ ...log.events.at(-1), input: { state: "accepted" } });
  db.setItem(storageKey, JSON.stringify(log));
  const restored = createWorkflows(db, true, undefined, s.scope);
  assert.equal(restored.memberships()[0].attempts.length, 1);
  assert.equal(
    restored.memberships()[0].attempts[0].review,
    "Changes requested",
  );
});
test("library updates and period preferences stay account scoped", () => {
  const { h, l, load, enter } = fixture();
  l.write({ saved: ["funded-1"], recent: ["funded-1"], view: "list" });
  h.remove("funded-1");
  h.clearRecent();
  assert.deepEqual(l.read(), { saved: [], recent: [], view: "list" });
  h.period(90);
  assert.equal(load().read().period, 90);
  enter("lin");
  assert.equal(load().read().period, 30);
});
test("return routes are constrained", () => {
  const path = "/workspace/hunter/submissions/c1-r1";
  assert.equal(safeReturn(path), path);
  assert.equal(safeReturn(path + "/evil"), "/workspace");
});

test("same pull request keeps its identity across commits and replay", () => {
  const { act, h, input, db, s } = fixture();
  act();
  h.submit(input());
  const first = h.read().work[0].attempts[0];
  const revision = {
    ...input(),
    summary: "Add boundary test",
    updatedFrom: first.revisionId,
  };
  assert.equal(h.preview(revision).result, "Successful");
  h.submit(revision);
  assert.throws(() => h.submit(revision));
  const [a, b] = createWorkflows(db, true, undefined, s.scope).memberships()[0]
    .attempts;
  assert.deepEqual(a, first);
  assert.equal(a.pullId, b.pullId);
  assert.equal(a.reference, b.reference);
  assert.equal(b.version, a.version);
  assert.equal(a.version, 1);
  assert.equal(b.previous, a.id);
  for (const k of ["id", "revisionId", "verificationId"])
    assert.notEqual(a[k], b[k]);
  assert.equal(a.review, "Changes requested");
  assert.equal(b.review, "Pending");
  assert.equal(b.state, "under-review");
  assert.equal(b.merged, false);
});
test("stale commits, wrong specs and forged revision outcomes fail closed", () => {
  const { act, h, input } = fixture();
  act();
  h.submit(input());
  const first = h.read().work[0].attempts[0];
  const next = { ...input(), updatedFrom: first.revisionId };
  for (const patch of [
    { updatedFrom: "old" },
    { previous: "invalid" },
    { version: 2 },
    { checks: {} },
    { review: "Accepted" },
    { merged: true },
    { winner: "ada" },
    { payout: "Completed" },
    { owner: "lin" },
    { verificationId: "trusted" },
  ])
    assert.throws(() => h.submit({ ...next, ...patch }));
  assert.deepEqual(h.read().work[0].attempts, [first]);
});
test("different eligible PR has independent identity and unchanged specification", () => {
  const { act, h, input } = fixture();
  act();
  h.submit(input());
  h.submit(input(702));
  const [a, b] = h.read().work[0].attempts;
  assert.notEqual(a.pullId, b.pullId);
  assert.equal(b.version, a.version);
  assert.equal(b.previous, a.id);
});
test("delayed revision cannot cross accounts or expiry", async () => {
  const { act, h, input, enter, load, s } = fixture();
  act();
  h.submit(input());
  const next = {
    ...input(),
    updatedFrom: h.read().work[0].attempts[0].revisionId,
  };
  h.preview(next);
  const pending = Promise.resolve().then(() => h.submit(next));
  enter("lin");
  await assert.rejects(pending);
  assert.throws(() => load().submit(next));
  assert.deepEqual(load().read().events, []);
  enter("ada");
  const fresh = load();
  fresh.preview(next);
  s.expire();
  assert.throws(() => fresh.submit(next));
});
test("duplicate rows do not inflate totals, cumulative series or activity", () => {
  const { work } = demo();
  const repeated = [...work, structuredClone(work[0])];
  assert.deepEqual(totals(repeated), totals(work));
  assert.deepEqual(timeline(repeated), timeline(work));
  const duplicate = structuredClone(work[0]);
  duplicate.claim = "other";
  assert.equal(totals([...work, duplicate]).settled, 350500);
  const t = totals(work);
  assert.equal(t.paid.length, 11);
  assert.equal(t.processing, 38000);
  assert.deepEqual(
    t.series.map((x) => x.total),
    [
      40000, 75000, 102000, 157000, 178000, 217000, 243000, 255500, 300500,
      318500, 350500,
    ],
  );
});
test("UTC window includes first midnight and excludes future or earlier payments", () => {
  const { today, work } = demo();
  const start = Date.parse("2026-12-08T00:00:00Z");
  for (const [at, amount] of [
    [start - 1, 0],
    [start, 32000],
    [today, 32000],
    [today + 1, 0],
  ]) {
    work[0].payment.at = at;
    const t = totals([work[0]], "USD", today, 7);
    assert.equal(t.settled, amount);
    assert.equal(t.series.at(-1)?.total ?? 0, amount);
  }
});
test("dispute and failed payout override contradictory financial projections", () => {
  const { work } = demo();
  work[0].payment.disputed = true;
  work[12].payment.payout = "Failed";
  const t = totals(work);
  assert.equal(t.settled, 318500);
  assert.equal(t.authorized, 0);
  assert.equal(t.pending, 24000);
  assert.equal(t.processing, 0);
});
test("bookmarks and browsing cannot add activity or income to new accounts", () => {
  const { h, l } = fixture("studio");
  l.write({ recent: ["funded-2"], saved: ["funded-1"], view: "grid" });
  const { events, work } = h.read();
  assert.deepEqual(events, []);
  assert.equal(totals(work).settled, 0);
  assert.equal(totals(work).accepted, 0);
});
test("a different claim's fictional reference grants no verification", () => {
  const { act, h, input } = fixture();
  act();
  const old = input();
  h.manage(old.claim, "withdraw", 0);
  act();
  const check = h.preview({ ...input(), reference: old.reference });
  assert.equal(check.result, "Pending");
  assert.equal(check.author, null);
});
