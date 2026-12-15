import test from "node:test";
import assert from "node:assert/strict";
import {
  createIdentity,
  sessionKey,
  profileKey,
} from "../src/services/providers/mock-identity.ts";
import { roles } from "../src/services/contracts/identity.ts";
import {
  access,
  safeReturn,
  validProgress,
  profileErrors,
  stages,
  initial,
  roleInfo,
  firstMissing,
  skills,
} from "../src/features/identity/model.ts";
import {
  createLibrary,
  libraryKey,
  storageKey as guestLibrary,
} from "../src/features/marketplace/library.ts";
import {
  createWorkflows,
  storageKey,
} from "../src/services/providers/mock-workflows.ts";
import { blank, policy, sampleSpec } from "../src/features/workflows/policy.ts";
import { mockMarketplace } from "../src/services/providers/mock-marketplace.ts";
const db = () => {
  const m = new Map();
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
    removeItem: (k) => m.delete(k),
  };
};
const fresh = () => createIdentity(db(), true);
function complete(service, key = "ada", selected = ["Hunter", "Learner"]) {
  service.start(key);
  const p = service.current().account.profile;
  const answers = {};
  for (const role of selected)
    for (const [q, options] of Object.entries(roleInfo[role].questions))
      answers[role + "." + q] = options[0];
  service.save({
    ...p,
    roles: selected,
    objectives: ["Gain experience"],
    company: "Fictional",
    active: selected[0],
    skills: ["Go"],
    stage: "Review",
    answers,
  });
  service.finish();
}
test("local session starts, restores, expires and ends", () => {
  const store = db(),
    s = createIdentity(store);
  assert.equal(s.current().state, "out");
  s.start("ada");
  assert.equal(s.current().state, "incomplete");
  assert.deepEqual(createIdentity(store).current(), s.current());
  s.expire();
  assert.equal(createIdentity(store).current().state, "expired");
  s.end();
  assert.equal(createIdentity(store).current().state, "out");
});
test("invalid and unavailable storage recover without inventing accounts", () => {
  const store = db();
  store.setItem(sessionKey, "__proto__");
  const s = createIdentity(store);
  assert.equal(s.current().state, "error");
  s.end();
  s.start("ada");
  for (const raw of ["{", '{"profile":{"complete":true}}']) {
    store.setItem(profileKey("ada"), raw);
    s.restore();
    assert.equal(s.current().account.profile.stage, "Welcome");
  }
  const bad = createIdentity({
    ...store,
    getItem() {
      throw Error();
    },
  });
  assert.equal(bad.current().state, "error");
});
test("restricted accounts and production scenario gates", () => {
  const s = fresh();
  s.start("restricted");
  assert.equal(access(s.current(), "session"), "restricted");
  assert.throws(() => s.finish());
  assert.throws(() => s.connect("Connected"));
  const prod = createIdentity(db());
  assert.throws(() => prod.start("restricted"));
  assert.throws(() => prod.scenario("Lin"));
  complete(prod);
  assert.equal(prod.scope().participate, false);
});
test("return destinations reject external, escaped, recursive and malformed routes", () => {
  for (const t of [
    "//evil.example",
    "https://example.com",
    "%2F%2Fevil",
    "/\\evil",
    "/marketplace?redirect=//evil",
    "/auth/sign-in",
    "/onboarding",
    "/issues/../admin",
    "/marketplace\n",
    "javascript:alert(1)",
    null,
  ])
    assert.equal(safeReturn(t), "/workspace");
  for (const t of [
    "/",
    "/marketplace",
    "/marketplace?category=saved",
    "/issues/discover-2",
    "/bounties/funded-5",
    "/bounties/drafts",
    "/practice/practice-2",
  ])
    assert.equal(safeReturn(t), t);
});
test("registration validates fictional input and rejects replacement", () => {
  const s = fresh();
  assert.throws(() => s.register("a", "x"));
  s.register("Sample Dev", "dev-01");
  assert.equal(s.current().account.key, "studio");
  s.end();
  assert.throws(() => s.register("Sample", "demo"));
});
test("roles and role switching never change identity or grants", () => {
  const s = fresh();
  complete(s, "ada", [...roles]);
  const before = s.current().account;
  for (const r of roles) {
    s.switchRole(r);
    assert.equal(s.current().account.id, before.id);
    assert.deepEqual(s.current().account.grants, before.grants);
  }
  for (const role of [
    "administration",
    "Admin",
    "Moderator",
    "Finance administrator",
  ]) {
    assert.throws(() => s.switchRole(role));
    assert.throws(() => s.save({ ...before.profile, roles: [role] }));
  }
  assert.throws(() => s.save({ ...before.profile, grants: ["admin"] }));
});
test("role interests and GitHub connection cannot unlock participation", () => {
  const s = fresh();
  complete(s, "studio", ["Hunter", "Company", "Maintainer"]);
  const before = s.current().account;
  assert.throws(() => s.switchRole("Funder"));
  assert.equal(s.scope().participate, false);
  for (const state of ["Connected", "Disconnected", "Failed", "Cancelled"]) {
    s.connect(state);
    assert.deepEqual(s.current().account.verification, before.verification);
    assert.equal(s.scope().participate, false);
  }
  assert.equal(before.profile.recruiters, false);
  assert.equal(before.profile.visible, false);
});
test("adaptive stages require objectives, selected role answers and company name", () => {
  const p = initial("Sample", "sample");
  assert.equal(firstMissing(p), "Welcome");
  assert(!stages({ ...p, roles: ["Hunter"] }).includes("Company"));
  assert(stages({ ...p, roles: ["Company"] }).includes("Company"));
  const s = fresh();
  s.start("ada");
  assert.throws(() => s.finish());
  assert.throws(() => s.save({ ...p, complete: true, stage: "Review" }));
  assert.equal(access(s.current(), "workspace"), "onboarding");
  assert.equal(access(s.current(), "public"), "allow");
});
test("setup progress recovers to first missing prerequisite", () => {
  const store = db(),
    s = createIdentity(store);
  s.start("ada");
  const p = {
    ...s.current().account.profile,
    objectives: ["Gain experience"],
    stage: "Roles",
  };
  s.save(p);
  s.restore();
  assert.deepEqual(s.current().account.profile, p);
  store.setItem(
    profileKey("ada"),
    JSON.stringify({
      profile: { ...p, complete: true, stage: "Review" },
      connection: "Connected",
    }),
  );
  s.restore();
  assert.equal(s.current().state, "incomplete");
  assert.equal(s.current().account.profile.stage, "Roles");
});
test("profile validation excludes unsafe links and overlong fields", () => {
  const p = initial("Example", "example");
  for (const link of [
    "data:text/html,bad",
    "javascript:bad",
    "https://u:p@host/",
    "http://example.org",
    "https://host/?secret=abc",
  ])
    assert(profileErrors({ ...p, link }).link);
  assert.deepEqual(
    profileErrors({ ...p, link: "https://example.org/dev" }),
    {},
  );
  assert(profileErrors({ ...p, bio: "a".repeat(241) }).bio);
  assert(profileErrors({ ...p, headline: "a".repeat(81) }).headline);
});
test("skill limits, uniqueness and marketplace taxonomy", () => {
  const p = initial("Name", "name");
  for (const list of [["Go", "Go"], ["Unknown"], skills.slice(0, 13)])
    assert(!validProgress({ ...p, skills: list }));
  for (const tech of mockMarketplace.options.tech)
    assert(skills.includes(tech), tech);
  assert(validProgress({ ...p, skills: skills.slice(0, 12) }));
});
test("guest bookmarks and layout have independent account keys", () => {
  assert.equal(libraryKey("guest"), guestLibrary);
  assert.equal(
    new Set(["guest", "ada", "lin", "studio"].map(libraryKey)).size,
    4,
  );
});
test("guest and account drafts survive reload and reject foreign writes", () => {
  const store = db(),
    s = createIdentity(store, true);
  const w = createWorkflows(store, true, undefined, s.scope);
  w.save(blank("guest"), 1);
  const legacy = JSON.parse(store.getItem(storageKey));
  delete legacy.drafts[0].owner;
  store.setItem(storageKey, JSON.stringify(legacy));
  complete(s);
  const reloaded = createWorkflows(store, true, undefined, s.scope);
  assert.deepEqual(reloaded.drafts(), []);
  reloaded.save(blank("ada"), 1);
  complete(s, "lin");
  assert.deepEqual(reloaded.drafts(), []);
  assert.throws(() => reloaded.save(blank("ada"), 1));
  reloaded.remove("ada");
  s.start("ada");
  assert.equal(reloaded.drafts()[0].draft.id, "ada");
  s.expire();
  assert.deepEqual(reloaded.drafts(), []);
  s.end();
  assert.equal(reloaded.drafts()[0].draft.id, "guest");
});
test("funding receipts stay private while public issue uniqueness remains enforced", () => {
  const store = db(),
    s = createIdentity(store, true);
  complete(s);
  const w = createWorkflows(store, true, undefined, s.scope);
  const d = {
    ...blank("ada"),
    ...sampleSpec(w.catalog()[0]),
    issue: "discover-1",
    reward: "100",
  };
  const receipt = w.fund(d, 1, "confirmed");
  complete(s, "lin");
  assert.equal(w.receipt("ada"), undefined);
  assert(!("id" in w.specification(w.catalog()[0])));
  assert.throws(() => w.fund(d, 1, "confirmed"));
  assert.throws(() => w.fund({ ...d, id: "lin" }, 1, "confirmed"));
  assert(w.catalog().some((o) => o.id === receipt.id));
  s.start("ada");
  assert.deepEqual(
    createWorkflows(store, true, undefined, s.scope).receipt("ada"),
    receipt,
  );
});
test("claims bind the current identity and preserve public capacity and private history", () => {
  const store = db(),
    s = createIdentity(store, true);
  complete(s);
  const w = createWorkflows(store, true, undefined, s.scope);
  assert.throws(() => w.participate("funded-2", "Lin", "claim", 1));
  w.participate("funded-2", "Ada", "claim", 1);
  s.switchRole("Learner");
  assert.equal(w.eligibility("funded-1", "Ada").code, "limit");
  complete(s, "lin");
  assert.equal(w.lifecycle(w.catalog()[1], "Ada", "normal").claim, "none");
  assert.equal(w.eligibility("funded-2", "Lin").code, "queue");
  s.end();
  assert.equal(w.lifecycle(w.catalog()[1], "Ada", "normal").claim, "none");
  s.start("ada");
  assert.equal(w.lifecycle(w.catalog()[1], "Ada", "normal").claim, "active");
  s.expire();
  assert.throws(() => w.participate("funded-2", "Ada", "withdraw", 0));
});
test("F04 title, offer and competition policy remains intact", () => {
  assert.deepEqual(
    [
      policy.minTitle,
      policy.maxTitle,
      policy.offerHours,
      policy.minSlots,
      policy.defaultSlots,
      policy.maximumSlots,
    ],
    [10, 150, 24, 2, 3, 5],
  );
});

test("stale sandbox writes cannot replace another account's newer draft", () => {
  const store = db(),
    a = createIdentity(store, true),
    b = createIdentity(store, true);
  complete(a);
  const first = createWorkflows(store, true, undefined, a.scope);
  const second = createWorkflows(store, true, undefined, b.scope);
  first.save(blank("a"), 1);
  complete(b, "lin");
  assert.throws(() => first.save(blank("stale"), 1), /onboarding/);
  assert.throws(() => second.save(blank("b"), 1), /another tab/);
  a.start("ada");
  assert.equal(
    createWorkflows(store, true, undefined, a.scope).drafts()[0].draft.id,
    "a",
  );
});
test("production storage updates preserve legacy development claims without exposing controls", () => {
  const store = db(),
    dev = createWorkflows(store, true);
  dev.participate("funded-2", "Ada", "claim", 1);
  const prod = createWorkflows(store, false);
  assert.equal(prod.catalog()[1].participants, 0);
  prod.save(blank("demo"), 1);
  assert.equal(createWorkflows(store, true).catalog()[1].participants, 1);
});
test("deferred saves cannot cross account changes, reentry, expiry or logout", async () => {
  const store = db(),
    s = createIdentity(store, true),
    w = createWorkflows(store, true, undefined, s.scope);
  complete(s);
  function pending() {
    const current = s.capture(),
      p = s.current().account.profile;
    return Promise.resolve().then(() => {
      if (current()) {
        s.save({ ...p, name: "Stale" });
        w.save(blank("stale"), 1);
        return true;
      }
      return false;
    });
  }
  let work = pending();
  complete(s, "lin");
  assert.equal(await work, false);
  assert.equal(w.drafts().length, 0);
  work = pending();
  s.start("ada");
  s.start("lin");
  assert.equal(await work, false);
  work = pending();
  s.expire();
  assert.equal(await work, false);
  s.start("lin");
  work = pending();
  s.end();
  assert.equal(await work, false);
  assert.equal(w.drafts().length, 0);
});
test("another tab changing session blocks writes before storage event delivery", () => {
  const store = db(),
    s = createIdentity(store, true),
    w = createWorkflows(store, true, undefined, s.scope);
  complete(s);
  const current = s.capture();
  store.setItem(sessionKey, "lin");
  assert.equal(current(), false);
  assert.throws(() => s.save(s.current().account.profile));
  assert.throws(() => w.save(blank("a"), 1));
  assert.throws(() => w.participate("funded-2", "Ada", "claim", 1));
  s.restore();
  assert.equal(s.current().account.key, "lin");
});
test("library adapter isolates bookmarks, history and layout and protects guest on expiry", () => {
  const store = db(),
    s = createIdentity(store, true),
    l = createLibrary(() => store, s);
  const value = (n) => ({
    saved: ["funded-" + n],
    recent: ["discover-" + n],
    view: n === 1 ? "grid" : "list",
  });
  assert.ok(l.write(value(1)));
  complete(s);
  assert.ok(l.write(value(2)));
  complete(s, "lin");
  assert.deepEqual(l.read().recent, []);
  assert.ok(l.write(value(3)));
  s.start("ada");
  assert.deepEqual(l.read(), value(2));
  s.expire();
  assert.equal(l.write(value(4)), false);
  s.end();
  assert.deepEqual(l.read(), value(1));
  s.start("lin");
  assert.deepEqual(l.read(), value(3));
});
test("unsubscribed identity observers receive no further notifications", () => {
  const s = fresh();
  let calls = 0;
  const stop = s.subscribe(() => calls++);
  s.start("ada");
  stop();
  s.end();
  assert.equal(calls, 1);
});
test("profile links reject malformed authorities and encoded controls", () => {
  for (const link of [
    "https:///example.org",
    "https://example.org/%0d",
    "https://example.org/\u0000",
    "https://example.org/?",
  ])
    assert.ok(profileErrors({ ...initial("Demo", "demo"), link }).link);
});
