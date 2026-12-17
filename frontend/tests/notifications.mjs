import test from "node:test";
import assert from "node:assert/strict";
import { inboxFixture } from "./notification-fixture.mjs";
import { fixture } from "./hunter-fixture.mjs";
import { sponsor } from "./funder-fixture.mjs";
import { setup, command } from "./maintainer-fixture.mjs";
import {
  createNotifications,
  settings,
  noticeKey,
} from "../src/services/providers/mock-notifications.ts";
import { createProfiles } from "../src/services/providers/mock-profile.ts";
import { storageKey } from "../src/services/providers/mock-workflows.ts";
import { createLearning } from "../src/services/providers/mock-learning.ts";
import { defaults } from "../src/services/contracts/notifications.ts";
import {
  ordered,
  query,
  funding,
  pageSize,
} from "../src/features/notifications/engine.ts";
import { safeReturn } from "../src/features/identity/model.ts";
import { tenants } from "../src/mocks/company.ts";
const service = (f, dev = true) =>
  createNotifications(f.db, f.s, dev, () => 1700000000000);
const titles = (f) =>
  service(f)
    .read()
    .items.map((x) => x.title);
const notice = (a, category) =>
  a.read().items.find((x) => x.category === category);
const read = (a, id) => a.apply({ kind: "Read", id });
const key = noticeKey("demo-lin");
test("empty without authoritative events", () =>
  assert.deepEqual(service(fixture()).read().items, []));
test("Studio Ada Lin immutable revisions and permission-specific review events", () => {
  const f = setup(),
    claim = f.revise().claim,
    review = f.read().reviews.find((x) => x.p.claim === claim);
  assert.deepEqual(
    titles(f).sort(),
    [
      "Consent requested",
      "Contribution ready for review",
      "Revision ready for review",
    ].sort(),
  );
  f.w.decide(command(review.a.id, "Accepted", review.i.repo));
  f.s.start("lin");
  const first = service(f).read();
  assert.deepEqual(service(f).read(), first);
  assert.equal(new Set(first.items.map((x) => x.id)).size, 5);
  assert.deepEqual(
    titles(f).sort(),
    [
      "Changes requested",
      "Technical acceptance",
      "Revision submitted",
      "Claim created",
      "Contribution submitted",
    ].sort(),
  );
  assert.equal(
    first.items.filter((x) => x.title === "Technical acceptance").length,
    1,
  );
  assert.doesNotMatch(
    JSON.stringify(first),
    /winner resolved|payout completed|feedback|findings/i,
  );
  f.s.start("studio");
  assert.deepEqual(
    titles(f).sort(),
    [
      "Funding confirmed",
      "Bounty activated",
      "Proposal submitted",
      "Consent · Granted",
    ].sort(),
  );
});
for (const state of Object.keys(funding))
  test("owned funding " + state, () => {
    const f = sponsor("lin");
    const d = f.draft();
    f.w.fund(d, 1, state);
    if (state === "confirmed") f.w.fund(d, 1, state);
    assert.equal(titles(f).filter((x) => x === funding[state]).length, 1);
    assert.equal(titles(f).includes("Bounty activated"), state === "confirmed");
    f.enter("ada");
    assert.deepEqual(titles(f), []);
  });
test("queue events belong to the head participant", () => {
  const f = fixture("lin");
  f.act("funded-5", "join");
  f.enter("ada");
  f.act("funded-5", "offer");
  f.act("funded-5", "expire");
  assert.deepEqual(titles(f), []);
  f.s.start("lin");
  assert.deepEqual(
    titles(f).sort(),
    ["Queue joined", "Queue offer issued", "Queue offer expired"].sort(),
  );
});
test("authorization cannot pay or disclose audit fields", () => {
  const f = inboxFixture(),
    a = f.load(),
    x = notice(a, "Funding");
  assert.equal(x.title, "Settlement authorized");
  assert.match(x.message, /Payout not initiated/);
  assert.doesNotMatch(
    JSON.stringify(a.read()),
    /internal risk|audit|EV-1|finance|Payout completed/i,
  );
  assert.ok(
    !service(f, false)
      .read()
      .items.some((x) => x.message.includes("SET-901")),
  );
  f.s.start("ada");
  assert.ok(!titles(f).includes(x.title));
});
test("read archive restore unread and confirmed bulk across filters", () => {
  const f = inboxFixture(),
    a = f.load(),
    initial = a.read(),
    id = initial.items[0].id;
  const before = [...f.records];
  assert.equal(read(a, id).unread, initial.unread - 1);
  assert.equal(read(a, id).unread, initial.unread - 1);
  assert.equal(a.apply({ kind: "Unread", id }).unread, initial.unread);
  const archived = a.apply({ kind: "Archive", id });
  assert.equal(archived.unread, initial.unread - 1);
  assert.throws(() => a.apply({ kind: "Read all", confirmed: false }));
  assert.equal(a.apply({ kind: "Read all", confirmed: true }).unread, 0);
  assert.equal(a.apply({ kind: "Restore", id }).unread, 1);
  assert.equal(f.load().read().unread, 1);
  assert.deepEqual(
    [...f.records].filter(([k]) => k !== key),
    before,
  );
  assert.doesNotMatch(
    f.records.get(key),
    /message|target|headline|summary|answers|employment/,
  );
});
test("stale notification tab rejects overwrite", () => {
  const f = inboxFixture(),
    a = f.load(),
    b = f.load(),
    id = a.read().items[0].id;
  b.read();
  read(a, id);
  assert.throws(() => read(b, id));
});
for (const mode of ["expire", "end", "account", "role", "restricted"])
  test("identity boundary " + mode, () => {
    const f = inboxFixture(),
      a = f.load(),
      id = a.read().items[0].id,
      p = settings(f.db, f.s);
    if (mode === "role") f.s.switchRole("Learner");
    else if (mode === "account" || mode === "restricted")
      f.s.start(mode === "account" ? "ada" : "restricted");
    else f.s[mode]();
    assert.throws(() => a.read());
    assert.throws(() => read(a, id));
    assert.throws(() => p.connect(true, true));
    assert.throws(() => a.destination(id));
    if (["expire", "end", "restricted"].includes(mode))
      assert.throws(() => f.load());
  });
test("unrelated account cannot act on notification IDs", () => {
  const f = inboxFixture(),
    id = f.load().read().items[0].id;
  f.s.start("ada");
  const a = f.load();
  a.read();
  for (const bad of [
    id,
    "https://example.org",
    "//host",
    "__proto__",
    "../admin",
    "unknown",
  ]) {
    assert.equal(a.destination(bad), null);
    assert.throws(() => read(a, bad));
  }
});
test("only current authorized role opens safe sources", () => {
  const f = inboxFixture(),
    a = f.load(),
    learner = notice(a, "Learning");
  assert.equal(a.destination(learner.id), null);
  for (const x of a.read().items)
    if (x.target) assert.equal(safeReturn(x.target), x.target);
  f.s.switchRole("Learner");
  assert.match(f.load().destination(learner.id), /^\/workspace\/learner\//);
});
test("privacy revocation removes recruitment search results and invalidates prior targets", () => {
  const f = inboxFixture(),
    a = f.load(),
    x = notice(a, "Recruitment");
  assert.equal(x.target, "/workspace/hunter/interests");
  const api = f.api();
  api.inbox();
  api.respond(f.id, "Accepted", true);
  assert.throws(() => api.respond(f.id, "Accepted", true));
  f.s.start("studio");
  const sender = f.load(),
    response = notice(sender, "Recruitment");
  assert.equal(response.title, "Interest · Accepted");
  assert.equal(
    sender.read().items.filter((x) => x.category === "Recruitment").length,
    1,
  );
  f.s.start("lin");
  const profile = createProfiles(f.db, f.s, true),
    p = profile.owner().preferences;
  profile.save({ ...p, recruiters: false });
  assert.equal(f.load().destination(x.id), null);
  f.s.start("studio");
  const b = f.load();
  assert.equal(b.destination(response.id), null);
  assert.equal(query(b.read().items, "All", "Recruitment", "", "", 0).total, 0);
  assert.throws(() => read(b, response.id));
});
test("organization switch and removed membership revalidate", () => {
  const f = inboxFixture();
  const api = f.api();
  api.inbox();
  api.respond(f.id, "Declined", true);
  f.s.start("studio");
  const a = f.load(),
    x = notice(a, "Recruitment"),
    tenant = tenants[0],
    members = tenant.members;
  try {
    tenant.members = {};
    assert.equal(a.destination(x.id), null);
    assert.throws(() => read(a, x.id));
  } finally {
    tenant.members = members;
  }
  f.api().select("harbor");
  assert.equal(a.destination(x.id), null);
});
test("withdrawal remains distinct from an offer", () => {
  const f = inboxFixture();
  f.s.start("studio");
  const api = f.api();
  api.read();
  api.apply({ kind: "Withdrawn", id: f.id, confirmed: true });
  f.s.start("lin");
  assert.ok(titles(f).includes("Interest withdrawn"));
  assert.ok(!titles(f).includes("Interest · Accepted"));
});
test("practice and private assessment data stay outside the projection", () => {
  const f = inboxFixture();
  f.s.switchRole("Learner");
  const before = f.db.getItem(storageKey),
    school = createLearning(f.db, f.s, true);
  school.read();
  school.apply({ type: "start", id: "practice-1" }, 1);
  school.apply(
    {
      type: "submit",
      id: "practice-1",
      response: {
        notes: "private sentinel",
        sample: "private sentinel",
        checked: true,
        url: "",
        choice: "a",
      },
    },
    1,
  );
  const view = f.load().read();
  assert.equal(view.items.filter((x) => x.category === "Practice").length, 2);
  assert.equal(
    view.items.filter((x) => x.title === "Assessment passed").length,
    1,
  );
  assert.doesNotMatch(
    JSON.stringify(view),
    /private sentinel|answers|feedback|rawScore|certified/i,
  );
  assert.equal(f.db.getItem(storageKey), before);
});
test("account preferences follow role while device theme remains separate", () => {
  const f = inboxFixture(),
    a = f.load(),
    p = a.read().preferences;
  const value = {
    ...p,
    muted: ["Learning"],
    email: true,
    digest: "Daily",
    reduce: true,
    zone: "Asia/Kolkata",
  };
  const after = a.apply({ kind: "Preferences", value });
  assert.ok(!after.items.some((x) => x.category === "Learning"));
  assert.ok(after.items.some((x) => x.category === "Funding"));
  f.s.switchRole("Learner");
  assert.deepEqual(f.load().read().preferences, value);
  f.s.start("ada");
  assert.deepEqual(f.load().read().preferences, defaults());
  assert.equal(f.db.getItem("mergebase-theme"), null);
});
for (const patch of [
  { zone: "Unknown/Nowhere" },
  { from: "24:00" },
  { until: "4:61" },
  { quiet: true, from: "07:00" },
  { muted: ["Funding"] },
  { muted: ["Practice", "Practice"] },
  { digest: "Immediately" },
  { push: 1 },
  { reduce: "yes" },
  { email: "address" },
  { extra: true },
])
  test("reject " + JSON.stringify(patch), () => {
    const f = fixture(),
      a = service(f);
    a.read();
    assert.throws(() =>
      a.apply({ kind: "Preferences", value: { ...defaults(), ...patch } }),
    );
  });
for (const raw of [
  "{",
  "[]",
  "null",
  '{"version":2}',
  JSON.stringify({
    version: 1,
    owner: "demo-ada",
    preferences: defaults(),
    flags: {},
  }),
  JSON.stringify({
    version: 1,
    owner: "demo-lin",
    preferences: defaults(),
    flags: { bad: {} },
  }),
])
  test("corrupt records preserved " + raw.slice(0, 35) + raw.length, () => {
    const f = fixture("lin");
    f.db.setItem(key, raw);
    assert.throws(() => service(f).read());
    assert.equal(f.db.getItem(key), raw);
  });
test("account editing allowlist excludes grants publication and ownership", () => {
  const f = inboxFixture(),
    a = f.s.current().account,
    s = settings(f.db, f.s),
    p = a.profile;
  assert.throws(() => s.save(p, false));
  assert.throws(() => s.save({ ...p, active: "Company" }, true));
  s.save(
    {
      ...p,
      roles: ["Company"],
      visible: false,
      recruiters: false,
      name: "Example developer",
    },
    true,
  );
  const after = f.s.current().account;
  assert.equal(after.id, a.id);
  assert.equal(after.profile.visible, true);
  assert.equal(after.profile.recruiters, true);
  assert.deepEqual(after.grants, a.grants);
  assert.deepEqual(after.profile.roles, p.roles);
  assert.equal(after.profile.name, "Example developer");
  assert.throws(() => s.save(p, true));
});
test("connection and data preview cannot delete or change workflows", () => {
  const f = inboxFixture(),
    before = f.db.getItem(storageKey),
    api = settings(f.db, f.s);
  assert.deepEqual(Object.keys(api.preview()).sort(), [
    "bio",
    "handle",
    "headline",
    "interests",
    "name",
  ]);
  assert.throws(() => api.connect(true, false));
  api.connect(true, true);
  assert.equal(f.s.current().account.connection, "Connected");
  settings(f.db, f.s).connect(false, true);
  assert.equal(f.db.getItem(storageKey), before);
  assert.equal(api.delete, undefined);
});
for (const n of [0, 1, 6, 7, 51, 10000])
  test("stable paging and deduplication " + n, () => {
    const items = Array.from({ length: n }, (_, i) => ({
      id: "n" + i,
      createdAt: "2026-12-16T00:00:00.000Z",
      archived: false,
      title: "Systems " + i,
      message: "Local",
      role: "Hunter",
      category: "Reviews",
      readAt: null,
    }));
    const sorted = ordered([...items, ...items].reverse());
    assert.equal(sorted.length, n);
    const pages = Math.ceil(n / pageSize);
    assert.equal(
      query(sorted, "All", "", "", "", 999999).index,
      Math.max(0, pages - 1),
    );
    if (n) {
      assert.equal(sorted[0].id, "n" + (n - 1));
      assert.equal(
        query(sorted, "Unread", "Reviews", "Hunter", "systems", 0).total,
        n,
      );
      assert.equal(query(sorted, "Archived", "", "", "", 0).total, 0);
    }
  });
import { practiceHistory } from "./notification-fixture.mjs";
import { profileKey } from "../src/services/providers/mock-identity.ts";
import { sponsorConflict } from "../src/services/providers/mock-workflows.ts";
test("personal and historical sponsorship disqualify review recipients", () => {
  assert.ok(sponsorConflict("ada", "funded-1"));
  assert.ok(sponsorConflict("lin", "new", "lin"));
  assert.ok(sponsorConflict("lin", "new", undefined, "lin"));
  assert.ok(!sponsorConflict("lin", "funded-1", "ada"));
});
test("FIFO expiry is attributed to the offered participant across account changes", () => {
  const f = fixture("lin");
  f.act("funded-5", "join");
  f.enter("ada");
  f.act("funded-5", "join");
  f.act("funded-5", "offer");
  assert.deepEqual(titles(f), ["Queue joined"]);
  f.act("funded-5", "expire");
  f.s.start("lin");
  const items = service(f).read().items;
  assert.equal(
    Date.parse(items.find((x) => x.title === "Queue offer expired").createdAt) -
      Date.parse(items.find((x) => x.title === "Queue offer issued").createdAt),
    86400000,
  );
});
test("separate funding attempts survive same-time ordering", () => {
  const f = sponsor("lin");
  f.w.fund(f.draft("first"), 1, "failed");
  f.w.fund(f.draft("again"), 1, "confirmed");
  assert.deepEqual(titles(f).sort(), [
    "Bounty activated",
    "Funding confirmed",
    "Funding failed",
  ]);
});
test("future learning timestamps never appear as completed events", () =>
  assert.deepEqual(titles(practiceHistory(2, Date.now() + 60000)), []));
test("UTC year boundary and history pagination preserve source identities", () => {
  const a = service(practiceHistory()),
    items = a.read().items;
  assert.equal(items.at(-1).createdAt, "2025-12-31T23:59:59.000Z");
  assert.equal(items.at(-2).createdAt, "2026-01-01T00:00:00.000Z");
  const page = (n) =>
    query(items, "Unread", "Practice", "Learner", "practice", n);
  assert.equal(page(999).index, 16);
  assert.equal(page(NaN).index, 0);
  assert.deepEqual(
    Array.from({ length: 17 }, (_, i) => page(i).items).flat(),
    items,
  );
  assert.equal(new Set(items.map((x) => x.id)).size, 101);
  assert.equal(query(items, "All", "", "", "sentinel", 0).total, 0);
});
test("ambiguous duplicate marker keys fail closed", () => {
  const f = inboxFixture(),
    a = f.load();
  read(a, a.read().items[0].id);
  f.db.setItem(
    key,
    f.db
      .getItem(key)
      .replace('"archived":false', '"archived":true,"archived":false'),
  );
  assert.throws(() => a.read());
});
test("stale profile prevents both new and captured export previews", () => {
  const f = inboxFixture(),
    a = settings(f.db, f.s),
    k = profileKey("lin"),
    raw = JSON.parse(f.db.getItem(k));
  raw.profile.name = "Changed elsewhere";
  f.db.setItem(k, JSON.stringify(raw));
  assert.throws(() => a.preview());
  assert.throws(() => settings(f.db, f.s).preview());
});
test("muting preserves read state when eligible history returns", () => {
  const a = service(practiceHistory(2));
  read(a, a.read().items[0].id);
  assert.equal(
    a.apply({
      kind: "Preferences",
      value: { ...defaults(), muted: ["Practice"] },
    }).items.length,
    0,
  );
  assert.equal(a.apply({ kind: "Preferences", value: defaults() }).unread, 1);
});
test("read command needs only one fresh projection", () => {
  const f = inboxFixture(),
    get = f.db.getItem;
  let reads = 0;
  f.db.getItem = (k) => {
    if (k === storageKey) reads++;
    return get(k);
  };
  const a = f.load(),
    id = a.read().items[0].id,
    baseline = reads;
  assert.ok(baseline > 0);
  reads = 0;
  read(a, id);
  assert.equal(reads, baseline);
});
test("unlisted but valid time zone is rejected", () => {
  const a = service(fixture());
  a.read();
  assert.throws(() =>
    a.apply({
      kind: "Preferences",
      value: { ...defaults(), zone: "Pacific/Honolulu" },
    }),
  );
});
