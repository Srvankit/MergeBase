import test from "node:test";
import assert from "node:assert/strict";
import {
  createWorkflows,
  workflows,
  storageKey,
} from "../src/services/providers/mock-workflows.ts";
import { mockMarketplace } from "../src/services/providers/mock-marketplace.ts";
import { parseQuery } from "../src/features/marketplace/query.ts";
import { blank, quote, sampleSpec } from "../src/features/workflows/policy.ts";
import { detailPath } from "../src/services/contracts/workflows.ts";
const fresh = (store) => createWorkflows(store, true);
const draft = () => ({
  ...blank("d1"),
  ...sampleSpec(workflows.catalog().find((o) => o.id === "funded-1")),
  issue: "discover-1",
  reward: "100",
});
const store = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k), setItem: (k, v) => m.set(k, v) };
};
test("detail identity, route prefixes and invalid IDs", async () => {
  for (const o of workflows.catalog()) {
    assert.equal(await mockMarketplace.summary(o.id), o);
    assert(detailPath(o).endsWith("/" + o.id));
  }
  assert.equal(await mockMarketplace.summary("funded-01"), undefined);
  assert.equal(detailPath(workflows.catalog()[0]), "/bounties/funded-1");
});
test("integer USD boundaries and half up fee", () => {
  assert.deepEqual(quote("100"), { reward: 10000, fee: 1000, total: 11000 });
  assert.equal(quote("25.04").fee, 250);
  assert.equal(quote("25.05").fee, 251);
  assert.equal(quote("5000").total, 550000);
  for (const v of ["24.99", "5000.01", "1e2", "100.333", "-30", ""])
    assert.equal(quote(v), undefined);
});
test("draft reload, malformed recovery, deletion and step bounds", () => {
  const db = store(),
    s = fresh(db);
  s.save(draft(), 8);
  assert.equal(fresh(db).drafts()[0].step, 7);
  const data = JSON.parse(db.getItem(storageKey));
  data.drafts.unshift(null, { draft: { id: "bad" } });
  db.setItem(storageKey, JSON.stringify(data));
  const recovered = fresh(db);
  assert.deepEqual(
    recovered.drafts().map((r) => r.draft),
    [draft()],
  );
  recovered.remove("d1");
  assert.equal(fresh(db).drafts().length, 0);
  db.setItem(storageKey, "{");
  assert.deepEqual(fresh(db).drafts(), []);
});
test("service repeats complete validation, slot limits, consent and review", () => {
  const s = fresh();
  assert.deepEqual(s.validate(draft(), 7), {});
  for (const patch of [
    { duration: 2 },
    { duration: 91 },
    { duration: 4.5 },
    { mode: "limited-competition", slots: 6 },
    { mode: "limited-competition", slots: 1 },
    { title: "short" },
    { criteria: [""] },
    { tests: "" },
    { skills: "" },
    { issue: "funded-1" },
    { issue: "bogus" },
    { tech: [] },
  ]) {
    assert.throws(() => s.fund({ ...draft(), ...patch }, 1, "confirmed"));
  }
  for (const duration of [3, 90])
    assert.deepEqual(s.validate({ ...draft(), duration }, 7), {});
  for (const i of [2, 3, 4, 5])
    assert(s.validate({ ...draft(), issue: "discover-" + i }, 6).consent);
  assert.throws(() => s.fund(draft(), 0, "confirmed"));
});
test("provider outcomes, replay, duplicates and activation", () => {
  for (const outcome of ["pending", "failed", "unknown", "confirmed"]) {
    const db = store(),
      s = fresh(db),
      d = draft();
    s.save(d, 7);
    const receipt = s.fund(d, 1, outcome);
    assert.deepEqual(fresh(db).fund(d, 1, "confirmed"), receipt);
    assert.equal(s.drafts().length, 0);
    assert.equal(
      fresh(db).catalog().length,
      outcome === "confirmed" ? 121 : 120,
    );
    if (outcome === "pending" || outcome === "unknown")
      assert.throws(() => s.fund({ ...d, id: "other" }, 1, "confirmed"));
    assert.deepEqual(fresh(db).receipt(d.id), receipt);
    if (outcome === "confirmed") {
      assert.throws(() => s.fund({ ...d, id: "another" }, 1, "confirmed"));
      assert.equal(s.specification(s.catalog()[0]).title, d.title);
    }
  }
});
test("claims require dev context, valid specification, live deadline and free capacity", () => {
  const s = fresh(),
    id = "funded-2";
  assert.throws(() => createWorkflows().participate(id, "Ada", "claim", 1));
  for (const a of ["Restricted", "Unverified", "At limit"])
    assert.throws(() => s.participate(id, a, "claim", 1));
  for (const scenario of ["expired", "cancelled", "dispute"])
    assert.throws(() => s.participate(id, "Ada", "claim", 1, scenario));
  assert.throws(() => s.participate(id, "Ada", "claim", 0));
  s.participate(id, "Ada", "claim", 1);
  assert.throws(() => s.participate(id, "Ada", "claim", 1));
  assert.equal(s.eligibility(id, "Lin").code, "queue");
  assert.equal(s.eligibility("funded-1", "Ada").code, "limit");
  s.participate(id, "Ada", "withdraw", 0);
  assert.equal(s.eligibility(id, "Lin").code, "available");
});
test("FIFO, withdrawal, explicit offers and deterministic expiry", () => {
  const s = fresh(),
    id = "funded-5";
  const act = (a, k) => s.participate(id, a, k, 1);
  act("Ada", "join");
  assert.throws(() => act("Ada", "join"));
  act("Lin", "join");
  assert.equal(s.catalog()[4].participants, 1);
  act("Ada", "leave");
  act("Ada", "join");
  assert.deepEqual(
    s.queue(id).map((q) => q.actor),
    ["Lin", "Ada"],
  );
  act("Lin", "offer");
  assert.throws(() => act("Ada", "accept"));
  act("Lin", "expire");
  assert.throws(() => act("Lin", "accept"));
  act("Ada", "offer");
  act("Ada", "accept");
  assert.equal(s.catalog()[4].participants, 1);
});
test("storage failure rolls back mutations", () => {
  const s = fresh({
    getItem: () => null,
    setItem() {
      throw Error();
    },
  });
  assert.throws(() => s.fund(draft(), 1, "confirmed"));
  assert.equal(s.catalog().length, 120);
});
test("request and activated bounty propagate into search, saved and recent", async () => {
  const r = {
    issue: "discover-2",
    why: "Test proposal",
    impact: "Fewer failures",
    reward: "",
  };
  assert.throws(() => workflows.request({ ...r, why: "" }));
  const id = workflows.request(r);
  assert.throws(() => workflows.request(r));
  const receipt = workflows.fund(draft(), 1, "confirmed");
  for (const category of ["recent", "saved"]) {
    const ids = [id, receipt.id];
    const result = await mockMarketplace.browse(
      parseQuery("category=" + category, mockMarketplace.options),
      { recent: ids, saved: ids, view: "grid" },
    );
    assert.equal(result.total, 2);
  }
  const result = await mockMarketplace.browse(
    parseQuery("category=requested&q=proposal", mockMarketplace.options),
    { recent: [], saved: [], view: "grid" },
  );
  assert.equal(result.items[0].id, id);
});

test("title policy accepts 10 and 150, rejects 9, 151 and padded short titles", () => {
  for (const length of [9, 10, 150, 151]) {
    const service = fresh(),
      d = { ...draft(), title: "a".repeat(length) };
    if (length === 9 || length === 151) {
      assert.match(service.validate(d, 2).title, /10–150/);
      assert.throws(() => service.fund(d, 1, "confirmed"));
    } else {
      assert.deepEqual(service.validate(d, 7), {});
      assert.equal(service.fund(d, 1, "confirmed").draft.title, d.title);
    }
  }
  assert.throws(() =>
    fresh().fund({ ...draft(), title: " abcdefghi " }, 1, "confirmed"),
  );
});
test("24-hour FIFO offer survives reload and rejects late acceptance", () => {
  const db = store(),
    id = "funded-5",
    s = fresh(db);
  s.participate(id, "Ada", "join", 0);
  s.participate(id, "Lin", "join", 0);
  s.participate(id, "Ada", "offer", 0);
  assert.equal(
    fresh(db).queue(id)[0].until,
    Date.parse("2026-12-15T12:00:00Z"),
  );
  assert.throws(() => s.participate(id, "Ada", "accept", 2));
  s.participate(id, "Ada", "expire", 0);
  const after = fresh(db);
  assert.throws(() => after.participate(id, "Ada", "accept", 1));
  assert.equal(after.queue(id)[0].actor, "Lin");
  assert.equal(after.catalog().find((o) => o.id === id).participants, 0);
  after.participate(id, "Lin", "offer", 0);
  after.participate(id, "Lin", "accept", 1);
  assert.equal(after.catalog().find((o) => o.id === id).participants, 1);
});
test("expiry at the bounty deadline closes the queue and updates availability", () => {
  const s = fresh(),
    id = "funded-29";
  s.participate(id, "Lin", "join", 0);
  s.participate(id, "Lin", "offer", 0);
  s.participate(id, "Lin", "expire", 0);
  const o = s.catalog().find((x) => x.id === id);
  assert.equal(o.bounty.state, "expired");
  assert.equal(o.availability, "Expired");
  assert.equal(s.eligibility(id, "Lin").code, "unavailable");
  assert.equal(s.lifecycle(o, "Lin", "normal").claim, "expired");
});
test("consent revoked after review blocks confirmation before any receipt", () => {
  let approval = "Granted";
  const s = createWorkflows(undefined, true, () => approval);
  const d = draft();
  assert.deepEqual(s.validate(d, 7), {});
  approval = "Revoked";
  assert.throws(() => s.fund(d, 1, "confirmed"), /maintainer approval/);
  assert.equal(s.receipt(d.id), undefined);
  assert.equal(s.catalog().length, 120);
});
test("failed funding can retry with a new ID while stale reviews and changed replays fail", () => {
  const db = store(),
    d = draft(),
    s = fresh(db);
  assert.throws(() => s.fund(d, 2, "confirmed"));
  assert.throws(() => s.participate("funded-1", "Ada", "claim", 2));
  s.fund(d, 1, "failed");
  const reload = fresh(db);
  assert.throws(() => reload.fund(d, 0, "confirmed"));
  assert.throws(() =>
    reload.fund({ ...d, title: "Changed after review" }, 1, "confirmed"),
  );
  assert.equal(
    reload.fund({ ...d, id: "retry" }, 1, "confirmed").state,
    "confirmed",
  );
  assert.equal(fresh(db).catalog().length, 121);
});
test("limited capacity, tier limits, default duration and reward endpoints", () => {
  assert.equal(draft().duration, 14);
  assert.equal(draft().slots, 3);
  assert.deepEqual(quote("25"), { reward: 2500, fee: 250, total: 2750 });
  for (const slots of [2, 3, 5]) {
    const s = fresh(),
      d = { ...draft(), mode: "limited-competition", slots };
    const { id } = s.fund(d, 1, "confirmed");
    assert.equal(s.catalog()[0].capacity, slots);
    s.participate(id, "Ada", "claim", 1);
    s.participate(id, "Lin", "claim", 1);
    assert.throws(() => s.participate("funded-1", "Ada", "claim", 1));
    s.participate("funded-1", "Lin", "claim", 1);
    assert.throws(() => s.participate("funded-4", "Lin", "claim", 1));
    assert.equal(s.catalog()[0].participants, 2);
    s.participate(id, "Ada", "withdraw", 0);
    assert.equal(s.catalog()[0].participants, 1);
  }
});
test("draft cap, duplicate storage records and production seat isolation", () => {
  const db = store(),
    s = fresh(db);
  for (let i = 0; i < 20; i++) s.save({ ...draft(), id: "d" + i }, 2);
  assert.throws(() => s.save({ ...draft(), id: "overflow" }, 1));
  s.participate("funded-2", "Ada", "claim", 1);
  const data = JSON.parse(db.getItem(storageKey));
  data.drafts.unshift(data.drafts[0]);
  data.events.unshift(null, { type: "seat", actor: "invalid" });
  db.setItem(storageKey, JSON.stringify(data));
  const prod = createWorkflows(db, false);
  assert.equal(new Set(prod.drafts().map((x) => x.draft.id)).size, 20);
  assert.equal(prod.catalog()[1].participants, 0);
  assert.equal(fresh(db).catalog()[1].participants, 1);
  assert.throws(() => prod.participate("funded-2", "Lin", "claim", 1));
});
