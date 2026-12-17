import test from "node:test";
import assert from "node:assert/strict";
import {
  accountId,
  matchesParticipant,
  sponsorOf,
  inventoryFindings,
  repositoryId,
  sponsoredCatalog,
} from "../src/features/integration/references.ts";
import { permissions } from "../src/mocks/maintainer.ts";
import { inventory } from "../src/mocks/marketplace.ts";
import { archive } from "../src/mocks/hunter.ts";
import { examples } from "../src/mocks/funder.ts";
import { inspectProjects } from "../src/features/admin/finance.ts";
import { totals, waiting } from "../src/features/hunter/analytics.ts";
import { report, checkRefund } from "../src/features/funder/finance.ts";
import {
  createWorkflows,
  storageKey,
} from "../src/services/providers/mock-workflows.ts";
import { createNotifications } from "../src/services/providers/mock-notifications.ts";
import { createAdmin } from "../src/services/providers/mock-admin.ts";
import { createProfiles } from "../src/services/providers/mock-profile.ts";
import { createLearning } from "../src/services/providers/mock-learning.ts";
import { fixture } from "./hunter-fixture.mjs";
import { sponsor } from "./funder-fixture.mjs";
import { team, send, slug } from "./company-fixture.mjs";
import { inboxFixture } from "./notification-fixture.mjs";
import { reasons } from "../src/features/admin/controls.ts";
const admin = (f, actor = "observer") => {
  const service = createAdmin(f.db, true, () => Date.UTC(2026, 11, 16, 14));
  service.begin(actor);
  service.challenge("pass");
  return service;
};
const feed = (f) => createNotifications(f.db, f.s, true);
const entry = (a, area, id) => a.read(area, id).rows[0];
const reload = (f) => createWorkflows(f.db, true, undefined, f.s.scope);
test("A shared claim, two revisions, one profile and Passport item, independent oversight", () => {
  const f = team(true),
    a = admin(f);
  f.s.start("lin");
  const [claim] = f.w.memberships(),
    [first, last] = claim.attempts;
  assert.equal(first.pullId, last.pullId);
  assert.equal(last.previous, first.id);
  assert.equal(last.review, "Accepted");
  const profiles = createProfiles(f.db, f.s, true);
  assert.deepEqual(
    profiles.snapshot(slug).card.work.map((x) => x.id),
    [last.id],
  );
  assert.equal(profiles.owner().card.settled, 0);
  const x = entry(a, "contributions", last.id);
  assert.equal(x.fields.Attempts, 2);
  assert.match(x.fields.Winner, /Unresolved/);
  assert.equal(entry(a, "users", accountId("lin")).fields.Contributions, 1);
  assert.ok(
    !a
      .read("settlements")
      .rows.some((r) => r.fields.Bounty === x.fields.Bounty),
  );
  const n = feed(f).read().items;
  assert.equal(n.filter((x) => x.title === "Technical acceptance").length, 1);
  assert.deepEqual(feed(f).read().items, n);
  assert.equal(new Set(n.map((x) => x.id)).size, n.length);
  f.s.start("studio");
  f.s.switchRole("Funder");
  const [project] = f.w.portfolio().sponsored;
  assert.equal(project.opportunity.id, x.fields.Bounty);
  assert.equal(project.people[0].attempts.length, 2);
  assert.equal(project.people[0].attempts[1].review, "Accepted");
  assert.deepEqual(inventoryFindings(f.w.catalog(), permissions), []);
  assert.equal(
    entry(a, "reconciliation", "USD").fields.Confirmed,
    "$6765.00 USD",
  );
});
test("B explicit authorization reserves only SET-901 once", () => {
  const f = inboxFixture(),
    a = admin(f, "finance"),
    v = entry(a, "reconciliation", "USD").fields;
  assert.equal(v.Authorized, "$500.00 USD");
  assert.equal(v.Outstanding, "$1300.00 USD");
  assert.equal(v.Completed, "$1500.00 USD");
  assert.equal(entry(a, "payouts", "SET-901").status, "Not initiated");
  assert.throws(() =>
    a.confirm(
      "settlements",
      "SET-901",
      a.read("settlements", "SET-901").stamp,
      reasons[0],
      true,
    ),
  );
  assert.equal(
    feed(f)
      .read()
      .items.filter((x) => x.title === "Settlement authorized").length,
    1,
  );
  assert.equal(
    entry(a, "reconciliation", "J-901").fields.Executed,
    "$0.00 USD",
  );
});
test("C cross-scope USD diagnostic reconciles only supported links", () => {
  const f = sponsor(),
    a = admin(f),
    { projects, today } = f.service.read(),
    p = report(projects, today);
  const v = entry(a, "reconciliation", "USD").fields;
  assert.deepEqual(
    [
      v.Transactions,
      v.Confirmations,
      v.Confirmed,
      v.Rewards,
      v.Fees,
      v.Allocations,
      v.Authorized,
      v.Completed,
      v.Refunded,
      v.Requested,
      v.Outstanding,
    ],
    [
      13,
      10,
      "$6655.00 USD",
      "$6050.00 USD",
      "$605.00 USD",
      "$2800.00 USD",
      "$400.00 USD",
      "$1500.00 USD",
      "$350.00 USD",
      "$200.00 USD",
      "$1200.00 USD",
    ],
  );
  assert.equal(p.gross, p.rewards + p.fees);
  assert.equal(p.gross, 654500);
  assert.equal(p.settled + p.awaiting + p.refunded + p.requested, 325000);
  assert.equal(entry(a, "refunds", "RF-case-5").fields.Refunded, "$350.00 USD");
  assert.equal(entry(a, "reconciliation", "J-901").status, "Balanced");
  assert.deepEqual(
    sponsoredCatalog.map((id) => sponsorOf(id)),
    ["ada", "ada", "ada"],
  );
  assert.equal(sponsorOf("funded-2"), undefined);
  assert.equal(sponsorOf("funded-1002", "studio"), "studio");
  assert.equal(feed(f).read().items.length, 0);
});
test("C archive sponsor and organization are unknown across all sixteen examples", () => {
  const rows = archive(),
    r = totals(rows);
  assert.equal(rows.length, 16);
  assert.equal(r.accepted, 15);
  assert.equal(r.settled, 350500);
  assert.equal(r.pending, 62000);
  assert.equal(r.authorized, 38000);
  assert.ok(rows.every((x) => !sponsorOf(x.id)));
  const f = team(true),
    a = admin(f);
  assert.equal(
    entry(a, "reconciliation", "archive-usd").status,
    "Unreconciled",
  );
  assert.equal(
    entry(a, "reconciliation", "USD").fields.Organization,
    "No supported ownership link",
  );
  assert.equal(entry(a, "bounties", "funded-1002").fields.Funder, "studio");
});
for (const state of ["confirmed", "unknown", "pending", "failed"])
  test("D reload and retry " + state, () => {
    const f = sponsor("lin"),
      draft = f.draft(),
      first = f.w.fund(draft, 1, state),
      w = reload(f);
    assert.equal(w.receipt(draft.id).reference, first.reference);
    assert.equal(
      w.catalog().some((o) => o.id === first.id),
      state === "confirmed",
    );
    if (state === "failed") w.fund(f.draft("recovery"), 1, "confirmed");
    else assert.throws(() => w.fund(f.draft("recovery"), 1, "confirmed"));
    assert.equal(w.portfolio().receipts.length, state === "failed" ? 2 : 1);
  });
for (const action of ["leave", "accept", "expire"])
  test("E FIFO offer " + action, () => {
    const f = fixture("lin");
    f.act("funded-5", "join");
    f.enter("ada");
    f.act("funded-5", "join");
    f.act("funded-5", "offer");
    assert.ok(
      !feed(f)
        .read()
        .items.some((x) => x.title === "Queue offer issued"),
    );
    f.s.start("lin");
    const offered = feed(f)
      .read()
      .items.find((x) => x.title === "Queue offer issued");
    assert.ok(offered);
    f.act("funded-5", action);
    assert.deepEqual(reload(f).memberships(), f.w.memberships());
    assert.equal(
      f.w.memberships().filter((x) => x.state === "active").length,
      Number(action === "accept"),
    );
    if (action === "expire")
      assert.equal(
        Date.parse(feed(f).read().items[0].createdAt) -
          Date.parse(offered.createdAt),
        86400000,
      );
  });
test("F learning and private practice preserve one accepted contribution and no new paid capacity", () => {
  const f = team(true);
  f.s.start("lin");
  const raw = f.db.getItem(storageKey);
  f.s.switchRole("Learner");
  const l = createLearning(f.db, f.s, true);
  l.read();
  l.apply({ type: "start", id: "practice-1" }, 1);
  l.apply(
    {
      type: "submit",
      id: "practice-1",
      response: {
        notes: "private sentinel",
        sample: "",
        checked: true,
        url: "",
        choice: "a",
      },
    },
    1,
  );
  const n = feed(f).read();
  assert.ok(n.items.some((x) => x.title === "Assessment passed"));
  f.s.switchRole("Hunter");
  assert.equal(
    feed(f)
      .read()
      .items.filter((x) => x.category === "Practice").length,
    2,
  );
  assert.doesNotMatch(
    JSON.stringify(createProfiles(f.db, f.s, true).snapshot(slug)),
    /private sentinel/,
  );
  assert.equal(f.db.getItem(storageKey), raw);
});
test("G and H shortlist, interest and response lose visibility after revocation", () => {
  const f = team(true),
    a = f.service,
    raw = f.db.getItem(storageKey);
  a.read();
  a.apply({ kind: "Save", slug });
  const id = a.apply(send).threads[0].id;
  f.s.start("lin");
  const api = f.api();
  api.inbox();
  api.respond(id, "Accepted", true);
  f.s.start("studio");
  const response = feed(f)
    .read()
    .items.find((x) => x.category === "Recruitment");
  assert.ok(response);
  f.s.start("lin");
  const p = createProfiles(f.db, f.s, true),
    pref = p.owner().preferences;
  p.save({ ...pref, visible: false, recruiters: false });
  assert.throws(() => p.snapshot(slug));
  f.s.start("studio");
  const board = f.api().read();
  assert.ok(!board.people.some((x) => x.slug === slug));
  assert.ok(!board.saved.includes(slug));
  assert.equal(feed(f).destination(response.id), null);
  assert.equal(f.db.getItem(storageKey), raw);
});
test("H organization switch and session expiration invalidate current views", () => {
  const f = team(true),
    old = f.service,
    n = feed(f);
  old.read();
  old.select("harbor");
  assert.throws(() => old.read());
  assert.equal(f.api().read().recruit, false);
  f.s.expire();
  assert.throws(() => n.read());
});
test("I separate operator session, MFA and production restrictions", () => {
  const f = fixture(),
    a = createAdmin(f.db, true);
  a.begin("finance");
  assert.throws(() => a.read("ledger"));
  a.challenge("pass");
  assert.ok(a.read("ledger").rows.length);
  assert.throws(() => createAdmin(f.db, false).read("ledger"));
  assert.doesNotMatch(JSON.stringify(feed(f).read()), /J-901|DSP-4/);
});
for (const raw of [
  "{",
  "null",
  '{"version":2,"events":[],"drafts":[]}',
  '{"events":[{"type":"unknown"}]}',
])
  test("J damaged history is never overwritten " + raw, () => {
    const f = sponsor();
    f.db.setItem(storageKey, raw);
    const w = reload(f);
    assert.throws(() => w.save(f.draft(), 1), /recovery/);
    assert.equal(f.db.getItem(storageKey), raw);
  });
test("J unowned legacy receipt remains guest-only and stable across reload", () => {
  const f = sponsor();
  f.w.fund(f.draft(), 1, "confirmed");
  const data = JSON.parse(f.db.getItem(storageKey));
  delete data.events[0].owner;
  delete data.events[0].respondedAt;
  const raw = JSON.stringify(data);
  f.db.setItem(storageKey, raw);
  for (let i = 0; i < 2; i++) {
    assert.equal(reload(f).portfolio().receipts.length, 0);
    assert.equal(
      createWorkflows(f.db, true).receipt("sample").respondedAt,
      undefined,
    );
    assert.equal(f.db.getItem(storageKey), raw);
  }
});
test("J actor mismatch cannot transfer a claim or its notification", () => {
  const f = fixture("lin");
  f.act();
  const data = JSON.parse(f.db.getItem(storageKey));
  data.events[0].owner = "ada";
  f.db.setItem(storageKey, JSON.stringify(data));
  f.enter("ada");
  assert.equal(reload(f).memberships().length, 0);
  assert.equal(feed(f).read().items.length, 0);
});
test("J stale draft edits preserve newer records", () => {
  const f = sponsor(),
    w = reload(f);
  f.w.save(f.draft(), 2);
  assert.throws(() => w.save(f.draft("other"), 2));
  assert.equal(reload(f).drafts().length, 1);
});
test("identity binding uses provider tokens and never editable display names", () => {
  assert.ok(matchesParticipant("demo-lin", "Lin"));
  for (const value of ["lin", "Lin Park", "Lin Demo", "Ada", "LIN"])
    assert.equal(matchesParticipant("demo-lin", value), false);
});
test("invalid refund time or outcome is quarantined before arithmetic", () => {
  const r = examples()[4];
  for (const patch of [{ at: null }, { state: "unknown" }]) {
    const { valid, findings } = inspectProjects([
      { ...r, refund: { ...r.refund, ...patch } },
    ]);
    assert.equal(valid.length, 0);
    assert.equal(findings[0].status, "Mismatch");
  }
});
test("canonical repositories, issues and trust cover the full catalogue", () => {
  assert.deepEqual(inventoryFindings(inventory, permissions), []);
  assert.equal(repositoryId("canvas-grove/iris", permissions), "repo-102");
  assert.ok(
    inventoryFindings(inventory, [...permissions, permissions[0]]).length,
  );
});
for (const [name, patch] of Object.entries({
  duplicate: {},
  foreign: { bounty: { ...inventory[0].bounty, issueId: "invalid" } },
  trust: { repo: { ...inventory[0].repo, trust: "invalid" } },
  location: { issue: { ...inventory[0].issue, number: 99999 } },
  capacity: { capacity: 0, participants: 1 },
}))
  test("inventory rejects " + name, () => {
    const o = inventory[0];
    const copy =
      name === "duplicate"
        ? o
        : { ...o, id: "new", bounty: { ...o.bounty, id: "new" }, ...patch };
    assert.ok(
      inventoryFindings([...inventory, copy], permissions).some((x) =>
        x.startsWith(
          {
            duplicate: "Duplicate listing",
            foreign: "Bounty reference",
            trust: "Trust",
            location: "Issue",
            capacity: "Activation",
          }[name],
        ),
      ),
    );
  });
test("administrative evidence rejects conflicting state, chronology and duplicate submission", () => {
  const [p, q] = examples();
  for (const item of [
    { ...p, state: "pending" },
    { ...p, settlement: { ...p.settlement, payout: "Pending" } },
    { ...p, settlement: { ...p.settlement, at: 1 } },
    {
      ...p,
      settlement: { ...p.settlement, submission: q.settlement.submission },
    },
  ]) {
    assert.equal(inspectProjects([q, item]).findings.at(-1).status, "Mismatch");
  }
  assert.equal(waiting({ ...p.settlement, state: "authorized" }), false);
});
test("mixed currency refund history cannot reserve a different allocation", () => {
  const p = examples()[4],
    r = p.refund;
  assert.throws(() =>
    checkRefund(p, r, [
      { ...r, id: "other", amount: { currency: "EUR", minorUnits: 0 } },
    ]),
  );
});
import { journal } from "../src/features/admin/controls.ts";
import { cost } from "../src/features/funder/finance.ts";
import { setup } from "./maintainer-fixture.mjs";
import { noticeKey } from "../src/services/providers/mock-notifications.ts";
test("unknown account keys cannot create canonical subjects", () => {
  for (const key of [
    "",
    "guest",
    "__proto__",
    "Ada",
    "demo-ada",
    "%61da",
    null,
  ])
    assert.throws(() => accountId(key));
});
test("escaped directory aliases cannot substitute for permission grants", () => {
  const name = "orbit-labs/relay";
  assert.equal(repositoryId(name, permissions), "repo-101");
  assert.equal(repositoryId(name, []), "catalog-orbit-labs-2Frelay");
  for (const alias of [
    "orbit-labs%2Frelay",
    "../relay",
    "orbit-labs-2Frelay",
    "repo-101",
    "/",
    "orbit-labs//relay",
  ])
    assert.throws(() => repositoryId(alias, permissions));
  for (const row of [
    { name, id: "repo-202" },
    { name: "other/relay", id: "repo-101" },
  ])
    assert.throws(() => repositoryId(name, [...permissions, row]));
  const f = setup(),
    service = f.m;
  service.read();
  assert.throws(() => service.select("catalog-orbit-labs-2Frelay"));
  f.s.switchRole("Hunter");
  assert.throws(() => service.select("repo-101"));
  assert.throws(() => f.w.governance());
  assert.equal(f.manage("studio").read().repositories.length, 0);
});
test("subject counts survive duplicate names and changed handles", () => {
  const f = team(true);
  for (const k of ["ada", "lin"]) {
    f.s.start(k);
    f.s.save({
      ...f.s.current().account.profile,
      name: "Shared Name",
      handle: "changed-" + k,
    });
  }
  const a = admin(f);
  for (const k of ["ada", "lin"]) {
    const row = entry(a, "users", accountId(k));
    assert.equal(row.title, "Shared Name");
    assert.equal(row.fields.Contributions, Number(k === "lin"));
  }
});
test("ownerless seat is never attributed using the matching persona", () => {
  const f = fixture("lin");
  f.act();
  const log = JSON.parse(f.db.getItem(storageKey));
  delete log.events[0].owner;
  f.db.setItem(storageKey, JSON.stringify(log));
  assert.deepEqual(reload(f).memberships(), []);
  assert.equal(feed(f).read().items.length, 0);
});
test("invalid log entry cannot renumber surviving references or overwrite the log", () => {
  const f = fixture("lin");
  f.act("funded-5", "join");
  f.act("funded-2");
  const items = feed(f).read().items,
    x = items.find((i) => i.title === "Claim created");
  const a = feed(f);
  a.read();
  a.apply({ kind: "Read", id: x.id });
  a.apply({ kind: "Archive", id: x.id });
  const flags = f.db.getItem(noticeKey("demo-lin"));
  const log = JSON.parse(f.db.getItem(storageKey));
  log.events[0].id = "missing";
  const raw = JSON.stringify(log);
  f.db.setItem(storageKey, raw);
  for (let i = 0; i < 2; i++) {
    const w = reload(f);
    assert.ok(w.needsRecovery());
    assert.equal(w.memberships()[0].claim, "c2");
    const [item] = feed(f).read().items;
    assert.equal(item.id, x.id);
    assert.ok(item.archived && item.readAt);
    assert.throws(() => w.participate("funded-2", "Lin", "withdraw", 1));
    assert.equal(f.db.getItem(storageKey), raw);
    assert.equal(f.db.getItem(noticeKey("demo-lin")), flags);
  }
});
for (const change of ["unsupported", "duplicate", "invalid owner"])
  test("recovery preserves draft bytes " + change, () => {
    const f = sponsor();
    f.w.save(f.draft(), 2);
    const data = JSON.parse(f.db.getItem(storageKey));
    if (change === "unsupported") data.version = 42;
    if (change === "duplicate")
      data.drafts.push({ ...data.drafts[0], owner: "lin" });
    if (change === "invalid owner") data.drafts[0].owner = "developer";
    const raw = JSON.stringify(data);
    f.db.setItem(storageKey, raw);
    const w = reload(f);
    assert.ok(w.needsRecovery());
    assert.throws(() => w.save(f.draft("other"), 2));
    assert.equal(f.db.getItem(storageKey), raw);
  });
test("same identifier in unrelated domains never grants ownership", () => {
  const f = sponsor("lin");
  const r = f.w.fund(f.draft("h1"), 1, "confirmed");
  assert.equal(r.reference, archive()[0].payment.id);
  assert.equal(
    report(f.service.read().projects, Date.parse("2026-12-17")).settled,
    0,
  );
  assert.equal(
    feed(f)
      .read()
      .items.filter((x) => x.category === "Funding").length,
    1,
  );
});
test("mapped sponsors match catalogue records and conflicting owner evidence fails closed", () => {
  const f = sponsor(),
    { projects } = f.service.read();
  for (const [i, id] of sponsoredCatalog.entries()) {
    const source = inventory.find((o) => o.id === id),
      project = projects.find((p) => p.id === id);
    assert.equal(source.bounty.id, id);
    assert.equal(project.receipt, "EX-" + id);
    assert.equal(project.reward.minorUnits, [75000, 145000, 50000][i]);
    assert.equal(project.source.issue.id, source.issue.id);
    assert.equal(sponsorOf(id, "lin"), undefined);
  }
  assert.equal(sponsorOf("funded-5%20"), undefined);
  assert.equal(sponsorOf("funded-1002", "orbit"), undefined);
});
test("invalid mode capacities and inactive prerequisites fail catalogue validation", () => {
  const base = inventory[0];
  for (const patch of [
    { capacity: 2 },
    { participants: -1 },
    { funding: "pending" },
    { consent: "Required" },
    { issue: { ...base.issue, number: 0 } },
    { bounty: { ...base.bounty, mode: "limited-competition" }, capacity: 6 },
    {
      bounty: { ...base.bounty, mode: "exclusive-assignment" },
      capacity: null,
    },
  ]) {
    assert.ok(inventoryFindings([{ ...base, ...patch }], permissions).length);
  }
  assert.ok(
    inventoryFindings(
      [
        base,
        {
          ...base,
          id: "funded-999",
          bounty: { ...base.bounty, id: "funded-999" },
        },
      ],
      permissions,
    ).some((x) => x.startsWith("Duplicate active issue")),
  );
});
test("archive payment partitions and unresolved amounts use source states", () => {
  const rows = archive(),
    t = totals(rows);
  const sum = (records) => records.reduce((n, p) => n + p.amount.minorUnits, 0);
  const failed = t.payments.filter((p) => p.payout === "Failed"),
    disputed = t.payments.filter((p) => p.disputed);
  assert.equal(sum(failed), 20000);
  assert.equal(sum(disputed), 17500);
  assert.equal(t.paid.length, 11);
  assert.equal(
    sum(t.payments),
    t.settled + t.pending + sum(failed) + sum(disputed),
  );
  assert.equal(t.pending - t.authorized, 24000);
});
test("SET-901 moves into recognized outstanding once without changing total allocations", () => {
  const f = fixture(),
    a = admin(f, "finance");
  const fields = () => entry(a, "reconciliation", "USD").fields;
  const before = fields();
  a.confirm(
    "settlements",
    "SET-901",
    a.read("settlements", "SET-901").stamp,
    reasons[0],
    true,
  );
  const after = fields();
  assert.deepEqual(
    [
      before.Outstanding,
      before.Authorized,
      after.Outstanding,
      after.Authorized,
    ],
    ["$1200.00 USD", "$400.00 USD", "$1300.00 USD", "$500.00 USD"],
  );
  for (const k of [
    "Allocations",
    "Confirmed",
    "Completed",
    "Refunded",
    "Fees",
    "Rewards",
  ])
    assert.equal(before[k], after[k]);
  assert.equal(after.Allocations, "$2800.00 USD");
});
test("integer journal rejects non-money and unsafe gross values", () => {
  for (const amount of [
    0,
    -1,
    0.5,
    Number.NaN,
    Infinity,
    Number.MAX_SAFE_INTEGER,
    Number.MAX_SAFE_INTEGER + 1,
  ])
    assert.throws(() => journal(amount));
  for (const amount of [2500, 2505, 500000]) {
    const rows = journal(amount),
      fee = Math.floor((amount + 5) / 10);
    assert.equal(rows[0].debit, amount + fee);
    assert.equal(rows[1].credit + rows[2].credit, rows[0].debit);
  }
});
test("portfolio outcome sums match independent receipt enumeration", () => {
  const f = sponsor(),
    { projects, today } = f.service.read(),
    r = report(projects, today);
  const rows = projects.filter((x) => x.receipt);
  assert.equal(new Set(rows.map((x) => x.receipt)).size, 12);
  for (const [state, value] of Object.entries({
    pending: 27500,
    failed: 33000,
    unknown: 13200,
    confirmed: 654500,
  })) {
    const amounts = rows
      .filter((p) => p.state === state)
      .map((p) => cost(p).total);
    assert.equal(
      amounts.reduce((a, b) => a + b, 0),
      value,
    );
    assert.equal(r[state === "confirmed" ? "gross" : state], value);
  }
  assert.equal(r.gross, r.fees + r.rewards);
});
test("private archival diagnostic requires financial scope even with a workspace session", () => {
  const f = fixture();
  assert.throws(() =>
    createAdmin(f.db, true).read("reconciliation", "archive-usd"),
  );
  const a = admin(f, "cases");
  assert.throws(() => a.read("reconciliation", "archive-usd"));
  assert.throws(() => a.read("reconciliation", "USD"));
  assert.throws(() => createAdmin(f.db, false).read("reconciliation", "USD"));
});
test("refund statuses remain disjoint while the pending subtotal includes approvals", () => {
  const p = examples()[4];
  for (const [state, expected] of Object.entries({
    requested: [35000, 0, 0, 35000],
    approved: [0, 35000, 0, 35000],
    refunded: [0, 0, 35000, 0],
    failed: [0, 0, 0, 0],
    declined: [0, 0, 0, 0],
  })) {
    const r = report(
      [{ ...p, refund: { ...p.refund, state } }],
      Date.UTC(2026, 11, 17),
    );
    assert.deepEqual(
      [r.requestedOnly, r.approved, r.refunded, r.requested],
      expected,
    );
  }
  assert.throws(() => checkRefund(p, { ...p.refund, state: "unknown" }));
});
test("unsupported archive payment dates and execution outcomes cannot increase earnings", () => {
  for (const patch of [
    { at: null },
    { at: 1.5 },
    { at: -1 },
    { at: Infinity },
    { id: "" },
    { payout: "Unknown" },
    { payout: "Pending" },
    { payout: "Failed" },
    { disputed: true },
  ]) {
    const w = archive()[0];
    Object.assign(w.payment, patch);
    assert.equal(totals([w]).settled, 0);
  }
});
test("all supported signed-in workspace personas share account-owned preferences only", () => {
  const f = team(true);
  const a = feed(f),
    value = { ...a.read().preferences, reduce: true, email: true };
  a.apply({ kind: "Preferences", value });
  for (const role of ["Funder", "Hunter", "Learner", "Company"]) {
    f.s.switchRole(role);
    assert.deepEqual(feed(f).read().preferences, value);
  }
  f.s.start("ada");
  assert.equal(feed(f).read().preferences.reduce, false);
});
