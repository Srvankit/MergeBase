import test from "node:test";
import assert from "node:assert/strict";
import { team, slug, send } from "./company-fixture.mjs";
import { discover } from "../src/features/company/engine.ts";
import { profileKey } from "../src/services/providers/mock-identity.ts";
import { storageKey } from "../src/services/providers/mock-workflows.ts";
import { createProfiles } from "../src/services/providers/mock-profile.ts";
import { trial } from "../src/mocks/company.ts";
import { safeReturn } from "../src/features/identity/model.ts";
const log = "mergebase.company.v1.orbit";
function setup(full = false) {
  const f = team(full),
    a = f.service,
    b = a.read(),
    apply = (x) => a.apply(x);
  return { ...f, a, b, apply };
}
const group = {
  kind: "Create",
  id: "",
  title: "Platform",
  description: "Tooling",
};
function change(f, options) {
  const key = profileKey("lin"),
    data = JSON.parse(f.db.getItem(key));
  Object.assign(data.profile, options);
  f.db.setItem(key, JSON.stringify(data));
}
test("owner seat is separate from self-reported company", () => {
  const { b } = setup();
  assert.equal(b.seat, "Owner");
  assert.equal(b.label, "Orbit Systems");
  assert.equal(b.people.length, 2);
  assert.equal(
    b.choices.some((x) => x.id === "grove"),
    false,
  );
});
test("onboarding cannot assign verification or capabilities", () => {
  const { a, b, api } = setup();
  a.select("harbor");
  const c = api();
  assert.equal(c.read().profile, undefined);
  const view = c.apply({
    kind: "Profile",
    confirmed: true,
    profile: { ...b.profile, status: "Verified demo", published: true },
  });
  assert.equal(view.recruit, false);
  assert.equal(view.status, "Not started");
  assert.equal(c.published("harbor").status, undefined);
  assert.throws(() => c.apply(send));
});
test("public organization publication is reversible", () => {
  const { a, b, apply } = setup();
  for (const published of [false, true, false]) {
    apply({
      kind: "Profile",
      profile: { ...b.profile, published },
      confirmed: true,
    });
    assert.equal(!!a.published("orbit"), published);
  }
});
for (const website of [
  "javascript:alert(1)",
  "https://x@y.com",
  "http://example.org",
  "https://sample.io/a",
])
  test("unsafe homepage " + website, () => {
    const { apply, b } = setup();
    assert.throws(() =>
      apply({
        kind: "Profile",
        profile: { ...b.profile, website },
        confirmed: true,
      }),
    );
  });
for (const id of ["grove", "field", "fake"])
  test("cannot select " + id, () => assert.throws(() => setup().a.select(id)));
test("viewer cannot read targets or update profile", () => {
  const f = setup();
  f.apply(send);
  const a = f.company("ada");
  a.select("orbit");
  const b = f.api();
  assert.equal(b.read().threads.length, 0);
  assert.throws(() => b.apply(send));
  assert.throws(() =>
    b.apply({ kind: "Profile", profile: f.b.profile, confirmed: true }),
  );
});
test("organization switch invalidates old context even on return", () => {
  const { a, api } = setup();
  a.select("relay");
  const b = api();
  assert.equal(b.read().recruit, false);
  b.select("orbit");
  assert.throws(() => a.read());
});
test("separate verified organizations cannot share collections or interests", () => {
  const f = setup();
  f.apply(group);
  f.apply(send);
  f.company("ada").select("grove");
  const a = f.api(),
    b = a.read();
  assert.equal(b.id, "grove");
  assert.deepEqual(b.groups, []);
  assert.deepEqual(b.threads, []);
  assert.throws(() => a.apply({ kind: "Add member", id: "orbit-1", slug }));
  assert.throws(() =>
    a.apply({ kind: "Withdrawn", id: "orbit-2", confirmed: true }),
  );
});
for (const options of [
  { visible: false },
  { recruiters: false },
  { publication: undefined },
])
  test("deny discovery " + Object.keys(options)[0], () => {
    const f = setup();
    change(f, options);
    assert.equal(f.a.read().people.length, 1);
    assert.throws(() => f.apply(send));
  });
test("private fields are absent from mixed evidence and passport visibility is independent", () => {
  const { b } = setup(true),
    [ada, lin] = b.people;
  assert.equal(ada.passport, false);
  assert.equal(lin.work.length, 1);
  assert.equal(lin.learning.passed, 1);
  assert.doesNotMatch(
    JSON.stringify(b),
    /settled|answers|attempts|connection|subject|restricted-demo|payment|financial|demo-lin|practice notes/i,
  );
});
test("hidden learning and work never match search or facets", () => {
  const f = setup(true);
  f.s.start("lin");
  const p = createProfiles(f.db, f.s, true),
    d = p.owner().preferences;
  p.save({
    ...d,
    publication: { ...d.publication, learning: false, history: false },
  });
  f.s.start("studio");
  const b = f.api().read();
  assert.equal(
    discover(b.people, "iris", "Any evidence", "", "", false).length,
    0,
  );
  assert.equal(discover(b.people, "", "Assessment", "", "", false).length, 0);
});
for (const [filter, n] of [
  ["Any evidence", 2],
  ["Self-reported", 2],
  ["Contributions", 1],
  ["Learning", 1],
  ["Assessment", 1],
  ["Practice", 0],
  ["Passport", 1],
])
  test("permitted filter " + filter, () => {
    const { b } = setup(true);
    assert.equal(discover(b.people, "", filter, "", "", false).length, n);
  });
test("neutral sort and invalid query recovery", () => {
  const { b } = setup();
  assert.equal(
    discover(b.people, "", "Any evidence", "go", "", true)[0].slug,
    slug,
  );
  assert.equal(discover(b.people, "<", "Any evidence", "", "", false), null);
});
for (const kind of ["Save", "Compare"])
  test(kind + " rejects duplicates and unknown references", () => {
    const { apply } = setup();
    apply({ kind, slug });
    assert.throws(() => apply({ kind, slug }));
    assert.throws(() => apply({ kind, slug: "restricted-demo" }));
  });
test("collection update remove and archive", () => {
  const { apply } = setup(),
    id = apply(group).groups[0].id;
  apply({ kind: "Add member", slug, id });
  assert.throws(() => apply({ kind: "Add member", slug, id }));
  apply({ kind: "Remove member", slug, id });
  assert.equal(
    apply({ ...group, kind: "Edit", id, title: "New" }).groups[0].title,
    "New",
  );
  assert.throws(() => apply({ kind: "Archive", id }));
  assert.deepEqual(apply({ kind: "Archive", id, confirmed: true }).groups, []);
});
test("revocation drops all candidate joins including history", () => {
  const f = setup();
  f.apply(group);
  f.apply({ kind: "Add member", slug, id: "orbit-1" });
  for (const kind of ["Save", "Compare"]) f.apply({ kind, slug });
  f.apply(send);
  change(f, { recruiters: false });
  const b = f.a.read();
  assert.doesNotMatch(
    JSON.stringify(b),
    /lin-demo|Lin Park|Infrastructure engineering/,
  );
  assert.equal(b.events.length, 1);
  assert.throws(() => f.apply(send));
  assert.doesNotMatch(f.db.getItem(log), /Lin Park|TypeScript/);
});
for (const patch of [
  { confirmed: false },
  { message: "short" },
  { message: "x".repeat(501) },
  { title: "<script>" },
  { message: "Reach me at sample@example.com" },
  { slug: "studio-demo" },
])
  test("invalid send " + JSON.stringify(patch).slice(0, 30), () =>
    assert.throws(() => setup().apply({ ...send, ...patch })),
  );
for (const kind of ["Accepted", "Declined"])
  test("recipient owns " + kind + " and repeat contact blocked", () => {
    const f = setup(),
      id = f.apply(send).threads[0].id;
    assert.throws(() => f.apply(send));
    assert.throws(() => f.apply({ kind, id, confirmed: true }));
    f.s.start("ada");
    const other = f.api();
    assert.deepEqual(other.inbox(), []);
    assert.throws(() => other.respond(id, kind, true));
    f.s.start("lin");
    const a = f.api();
    assert.equal(a.inbox()[0].status, "Pending");
    assert.throws(() => a.respond(id, kind, false));
    assert.equal(a.respond(id, kind, true)[0].status, kind);
    assert.throws(() => a.respond(id, kind, true));
    f.s.start("studio");
    const c = f.api();
    assert.equal(c.read().threads[0].status, kind);
    assert.throws(() => c.apply(send));
    const move = { kind: "Move", id, stage: "Discussion" };
    if (kind === "Accepted")
      assert.equal(c.apply(move).threads[0].status, "Accepted");
    else assert.throws(() => c.apply(move));
  });
test("stale response after withdrawal", () => {
  const f = setup(),
    id = f.apply(send).threads[0].id;
  const pending = f.db.getItem(log);
  f.apply({ kind: "Withdrawn", id, confirmed: true });
  const closed = f.db.getItem(log);
  f.db.setItem(log, pending);
  f.s.start("lin");
  const a = f.api();
  a.inbox();
  f.db.setItem(log, closed);
  assert.throws(() => a.respond(id, "Accepted", true));
  assert.equal(a.inbox()[0].status, "Withdrawn");
});
test("concurrent send fails closed", () => {
  const f = setup(),
    a = f.api();
  a.read();
  f.apply(group);
  assert.throws(() => a.apply(send));
});
for (const op of ["expire", "role", "account"])
  test("invalidated " + op, () => {
    const f = setup();
    if (op === "expire") f.s.expire();
    else if (op === "role") f.s.switchRole("Hunter");
    else f.s.start("ada");
    assert.throws(() => f.a.read());
    assert.throws(() => f.apply(send));
  });
for (const raw of ["{}", "[null]", "invalid"])
  test("corrupt history " + raw, () => {
    const f = setup();
    f.db.setItem(log, raw);
    assert.throws(() => f.a.read());
    assert.equal(f.db.getItem(log), raw);
  });
test("cross-tenant injected log rejected", () => {
  const f = setup();
  f.apply(send);
  f.db.setItem(log, f.db.getItem(log).replaceAll("orbit", "grove"));
  assert.throws(() => f.a.read());
});
test("no funding, historical attribution, claim, reputation or learning writes", () => {
  const f = setup(true),
    before = new Map(f.records);
  assert.ok(before.get(storageKey));
  f.apply(send);
  f.apply({ kind: "Save", slug });
  assert.deepEqual(
    [...f.records].filter(([k]) => k !== log),
    [...before],
  );
  assert.equal(f.b.funding, undefined);
  assert.equal(f.a.fund, undefined);
  assert.equal(typeof trial.review, "string");
  assert.throws(() => f.apply({ kind: "Pay" }));
});
test("internal safe paths only", () => {
  for (const path of [
    "/workspace/company/talent/lin-demo",
    "/workspace/hunter/interests",
  ])
    assert.equal(safeReturn(path), path);
  assert.equal(safeReturn("/workspace/company/../admin"), "/workspace");
});

import { comparison, directoryPage } from "../src/features/company/engine.ts";
import { tenants } from "../src/mocks/company.ts";
function inventory(n) {
  return Array.from({ length: n }, (_, i) => ({
    slug: "sample-" + String(i).padStart(5, "0"),
    name: "Same name",
    headline: i % 2 ? "Systems" : "Tools",
    skills: [i % 2 ? "Go" : "Rust"],
    passport: false,
  }));
}
const search = (people, q = "", skill = "") =>
  discover(people, q, "Any evidence", skill, "", false);
for (const n of [0, 1, 2, 3, 4, 9, 101])
  test("two-row boundaries and stable ties " + n, () => {
    const people = inventory(n),
      result = search([...people].reverse()),
      first = directoryPage(result, 0);
    assert.equal(first.pages, Math.ceil(n / 2));
    assert.equal(first.total, n);
    assert.deepEqual(
      Array.from(
        { length: first.pages },
        (_, i) => directoryPage(result, i).items,
      ).flat(),
      people,
    );
    for (const bad of [NaN, Infinity, -1, 1.2])
      assert.equal(directoryPage(result, bad).page, 0);
    assert.equal(directoryPage(result, 999).page, Math.max(0, first.pages - 1));
  });
test("filter before counting and clamp after later page revocation", () => {
  const people = inventory(21),
    rows = search(
      [...people, people[0], { ...people[0], slug: "../unknown" }],
      "tools",
      "Rust",
    );
  assert.equal(rows.length, 11);
  assert.equal(directoryPage(rows, 5).items[0].slug, people[20].slug);
  const remaining = search(people.slice(0, -1), "tools", "Rust");
  assert.equal(directoryPage(remaining, 5).page, 4);
  assert.equal(directoryPage(remaining, 5).items.length, 2);
});
for (const n of [0, 1, 2, 3, 4, 5])
  test("comparison bounds " + n, () => {
    const people = inventory(n),
      refs = people.map((c) => c.slug);
    assert.equal(
      comparison(people, [...refs, ...refs, "missing"]).length,
      n >= 2 && n <= 4 ? n : 0,
    );
  });
for (const kind of ["Save", "Compare", "Send", "Add member"])
  test("missing reference rejected " + kind, () => {
    const f = setup();
    assert.throws(() =>
      f.apply(kind === "Send" ? { ...send, slug: undefined } : { kind }),
    );
    assert.equal(f.db.getItem(log), null);
  });
test("replay cannot redirect a response with an extra subject", () => {
  const f = setup();
  f.apply(send);
  const rows = JSON.parse(f.db.getItem(log));
  rows.push({
    ...rows[0],
    actor: "ada",
    id: "orbit-2",
    action: {
      kind: "Accepted",
      slug: "lin-demo",
      id: "orbit-1",
      confirmed: true,
    },
  });
  f.db.setItem(log, JSON.stringify(rows));
  assert.throws(() => f.a.read());
});
test("malformed selection never defaults to another tenant", () => {
  const f = setup();
  f.db.setItem("mergebase.company.v1.selected.studio", "orbit:invalid");
  assert.throws(() => f.api().read());
});
test("membership revocation blocks recruiter without granting other seats", () => {
  const f = setup(),
    r = f.company("lin"),
    grove = tenants.find((t) => t.id === "grove");
  assert.equal(r.read().seat, "Recruiter");
  assert.throws(() =>
    r.apply({ kind: "Profile", profile: f.b.profile, confirmed: true }),
  );
  const members = grove.members;
  try {
    grove.members = { ada: "Owner" };
    assert.throws(() => r.read());
    assert.throws(() => r.apply({ ...send, slug: "ada-demo" }));
    assert.throws(() => f.api().read());
  } finally {
    grove.members = members;
  }
});
for (const mode of ["out", "restricted", "expired", "Hunter"])
  test("denied workspace " + mode, () => {
    const f = setup();
    if (mode === "out") f.s.end();
    else if (mode === "restricted") f.s.start("restricted");
    else if (mode === "expired") f.s.expire();
    else f.s.start("lin");
    const a = f.api();
    assert.throws(() => a.read());
    assert.throws(() => a.apply(send));
    if (mode !== "Hunter") assert.throws(() => a.inbox());
  });
function consent(f, value) {
  f.s.start("lin");
  const service = createProfiles(f.db, f.s, true),
    p = service.owner().preferences;
  service.save({ ...p, recruiters: value });
  f.s.start("studio");
  return f.api();
}
for (const outcome of ["Declined", "Withdrawn", "Pending", "Accepted"])
  test("explicit re-consent preserves " + outcome, () => {
    const f = setup(true);
    const off = consent(f, false);
    assert.equal(off.read().people.length, 1);
    assert.throws(() => off.apply(send));
    const a = consent(f, true),
      lin = discover(
        a.read().people,
        "iris",
        "Contributions",
        "",
        "",
        false,
      )[0];
    assert.equal(lin.slug, slug);
    assert.equal(lin.passport, true);
    const ledger = f.db.getItem(storageKey);
    const id = a.apply(group).groups[0].id;
    a.apply({ kind: "Add member", id, slug });
    a.apply({ kind: "Save", slug });
    const msg = a.apply(send).threads[0].id;
    const move = { kind: "Move", id: msg, stage: "Evaluation preview" };
    assert.throws(() => a.apply(move));
    if (outcome === "Withdrawn")
      a.apply({ kind: "Withdrawn", id: msg, confirmed: true });
    if (["Accepted", "Declined"].includes(outcome)) {
      f.s.start("lin");
      const h = f.api();
      assert.equal(h.inbox().length, 1);
      h.respond(msg, outcome, true);
      f.s.start("studio");
    }
    const hidden = consent(f, false),
      v = hidden.read();
    assert.equal(
      v.threads.length + v.saved.length + v.groups[0].people.length,
      0,
    );
    assert.throws(() => hidden.apply(move));
    const restored = consent(f, true),
      view = restored.read();
    assert.equal(view.threads.length, 1);
    assert.equal(view.threads[0].status, outcome);
    assert.equal(view.events.filter((e) => e.kind === "Send").length, 1);
    assert.throws(() => restored.apply(send));
    if (outcome === "Accepted") {
      restored.apply(move);
      assert.equal(
        restored.apply({ ...move, stage: "Closed" }).threads[0].status,
        "Accepted",
      );
    } else assert.throws(() => restored.apply(move));
    if (outcome !== "Pending")
      assert.throws(() =>
        restored.apply({ kind: "Withdrawn", id: msg, confirmed: true }),
      );
    assert.equal(f.db.getItem(storageKey), ledger);
  });
test("two sends reconcile against visible activity after revocation", () => {
  const f = setup();
  f.apply(send);
  f.apply({ ...send, slug: "ada-demo" });
  f.apply({ kind: "Withdrawn", id: "orbit-2", confirmed: true });
  const view = f.a.read();
  assert.deepEqual(
    view.threads.map((t) => t.status),
    ["Pending", "Withdrawn"],
  );
  assert.equal(view.events.length, 3);
  change(f, { recruiters: false });
  const after = f.a.read();
  assert.equal(after.events.length, 2);
  assert.equal(after.threads.length, 1);
  assert.equal(JSON.parse(f.db.getItem(log)).length, 3);
});
test("storage replacement cannot report a successful write", () => {
  const f = setup();
  f.db.setItem = () => {};
  assert.throws(() => f.apply(send));
});
for (let mask = 0; mask < 8; mask++)
  test("recruiter and Passport learning gates " + mask, () => {
    const f = setup(true);
    f.s.start("lin");
    const service = createProfiles(f.db, f.s, true),
      p = service.owner().preferences;
    const learning = !!(mask & 1),
      milestones = !!(mask & 2),
      education = !!(mask & 4);
    service.save({
      ...p,
      publication: { ...p.publication, learning, milestones, education },
    });
    assert.equal(!!service.lookup(slug, true).learning, education);
    const expected = service.lookup(slug);
    f.s.start("studio");
    const candidate = f
      .api()
      .read()
      .people.find((x) => x.slug === slug);
    assert.equal(!!candidate.learning, learning);
    assert.deepEqual(candidate.milestones, expected.milestones);
    if (!milestones) assert.equal(candidate.milestones, undefined);
    assert.doesNotMatch(
      JSON.stringify(candidate),
      /answers|attempts|draft|notes|sample|session|checked|score/i,
    );
  });
test("organization restriction before confirmation blocks a stale draft", () => {
  const f = setup(),
    tenant = tenants.find((t) => t.id === "orbit"),
    status = tenant.status;
  try {
    tenant.status = "Restricted";
    assert.throws(() => f.apply(send));
    assert.equal(f.db.getItem(log), null);
  } finally {
    tenant.status = status;
  }
});
test("visibility is joined before paging a larger set", () => {
  const f = setup();
  const input = inventory(101).map((row, i) => ({
    ...row,
    restricted: i % 5 === 0,
    optIn: i % 4 !== 0,
  }));
  const eligible = input.filter((x) => !x.restricted && x.optIn);
  const before = search([...eligible, ...f.a.read().people]);
  assert.equal(before.length, 62);
  change(f, { recruiters: false });
  const after = search([...eligible, ...f.a.read().people]);
  assert.equal(after.length, 61);
  assert.equal(directoryPage(after, 30).items.length, 1);
  assert.equal(
    after.some((x) => x.restricted || x.optIn === false || x.slug === slug),
    false,
  );
});
