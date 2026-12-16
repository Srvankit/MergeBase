import test from "node:test";
import assert from "node:assert/strict";
import { setup, command } from "./maintainer-fixture.mjs";
import { createAdmin, adminKey } from "../src/services/providers/mock-admin.ts";
import {
  eligible,
  journal,
  key,
  history,
  reasons,
  version,
} from "../src/features/admin/controls.ts";
import { specimen } from "../src/mocks/admin.ts";
import { sessionKey } from "../src/services/providers/mock-identity.ts";
import { storageKey } from "../src/services/providers/mock-workflows.ts";
const lab = (actor = "observer") => {
  const records = new Map(),
    db = {
      getItem: (k) => records.get(k) ?? null,
      setItem: (k, v) => records.set(k, v),
    };
  let clock = 1234567;
  const s = createAdmin(db, true, () => clock);
  const login = (id) => {
    s.begin(id);
    s.challenge("pass");
  };
  if (actor) login(actor);
  function act(area = "settlements", id = "SET-901", confirmed = true) {
    const { stamp } = s.read(area, id);
    s.confirm(area, id, stamp, reasons[0], confirmed);
  }
  return {
    db,
    s,
    login,
    act,
    tick: (n) => (clock += n),
    read: (area, id) => s.read(area, id).rows,
  };
};
test("independent coverage of catalog, claims and attempts", () => {
  const { metrics: m } = lab().s.read("dashboard");
  assert.deepEqual(
    [
      m.Repositories,
      m.Contributions,
      m.Attempts,
      m.Accepted,
      m["Active funded"],
      m.Restricted,
    ],
    [10, 7, 8, 0, 40, 1],
  );
});
test("empty inventory", () =>
  assert.deepEqual(lab("empty").s.read("dashboard").metrics, {}));
test("participant sessions do not confer grants", () => {
  const { s, db } = lab(null);
  db.setItem(sessionKey, "ada");
  assert.throws(() => s.read("users"));
  assert.throws(() => s.begin("ada"));
});
test("production is closed", () => {
  const s = createAdmin(lab().db);
  assert.equal(s.session(), null);
  assert.throws(() => s.begin("finance"));
});
test("no arbitrary grants", () =>
  assert.throws(() => lab().s.begin("Superadmin")));
test("challenge required", () => {
  const { s } = lab();
  s.begin("finance");
  assert.throws(() => s.read("settlements"));
});
test("challenge expiry boundary", () => {
  const { tick, s } = lab();
  s.begin("finance");
  tick(120000);
  assert.throws(() => s.challenge("pass"));
});
test("failed MFA revokes challenge", () => {
  const { s } = lab();
  s.begin("ops");
  assert.throws(() => s.challenge("fail"));
  assert.throws(() => s.challenge("pass"));
});
test("cancel MFA", () => {
  const { s } = lab();
  s.begin("ops");
  s.challenge("cancel");
  assert.equal(s.session(), null);
});
test("session timeout", () => {
  const { s, tick } = lab();
  tick(900000);
  assert.throws(() => s.read("dashboard"));
});
test("direct access and KPI redaction", () => {
  const { s } = lab("ops");
  assert.throws(() => s.read("ledger"));
  assert.equal(s.read("dashboard").metrics.Paid, undefined);
});
test("unknown detail", () =>
  assert.throws(() => lab().read("users", "constructor")));
for (const [area, id] of [
  ["users", "demo-ada"],
  ["repositories", "repo-101"],
  ["bounties", "funded-1"],
  ["verification", "repo-101"],
])
  test(area + " reviews preserve domain state", () => {
    const { read, act, db } = lab(area === "verification" ? "proof" : "ops"),
      before = read(area, id)[0];
    act(area, id);
    const after = read(area, id)[0];
    assert.equal(before.status, after.status);
    assert.match(after.fields.History, /EV-1/);
    assert.equal(db.getItem(storageKey), null);
  });
test("two reviewed candidates do not settle", () =>
  assert.equal(
    lab()
      .read("winners")
      .filter((x) => x.status === "Unresolved").length,
    2,
  ));
test("explicit winner fixture", () =>
  assert.equal(
    lab().read("winners", "WIN-901")[0].fields.Submission,
    "SUB-901",
  ));
test("observer cannot authorize", () => {
  const { act, db } = lab();
  assert.throws(() => act());
  assert.equal(history(db)[0].action, "Denied");
});
test("moderator cannot authorize", () => assert.throws(() => lab("ops").act()));
test("confirmation required", () =>
  assert.throws(() => lab("finance").act("settlements", "SET-901", false)));
test("cannot retarget stamp", () => {
  const { s } = lab("finance");
  const { stamp } = s.read("settlements", "PAY-case-4");
  assert.throws(() =>
    s.confirm("settlements", "SET-901", stamp, reasons[0], true),
  );
});
test("session substitution", () => {
  const { s, login } = lab("finance");
  const { stamp } = s.read("settlements", "SET-901");
  login("finance");
  assert.throws(() =>
    s.confirm("settlements", "SET-901", stamp, reasons[0], true),
  );
});
test("intervening workflow update", () => {
  const { db, s } = lab("finance");
  const { stamp } = s.read("settlements", "SET-901");
  db.setItem(storageKey, "{}");
  assert.throws(() =>
    s.confirm("settlements", "SET-901", stamp, reasons[0], true),
  );
});
test("authorization is independent of payout", () => {
  const { act, s, read } = lab("finance"),
    n = s.read("dashboard").metrics.Paid;
  act();
  assert.equal(read("settlements", "SET-901")[0].status, "authorized");
  assert.equal(read("payouts", "SET-901")[0].status, "Not initiated");
  assert.equal(s.read("dashboard").metrics.Paid, n);
});
test("no duplicate authorization", () => {
  const { act, db } = lab("finance");
  act();
  assert.throws(() => act());
  assert.equal(
    history(db).filter((e) => e.action === "Authorize settlement").length,
    1,
  );
});
for (const [name, value] of Object.entries({
  winner: "",
  accepted: "",
  decision: "",
  funding: "",
  disputed: true,
  paid: 1,
  refunded: 1,
  currency: "EUR",
  allocation: 9999,
  passed: false,
  confirmed: false,
  author: "finance",
  owner: "finance",
  reviewer: "lin",
  checker: "finance",
  merged: specimen.deadline,
  version: 2,
}))
  test("reject settlement with invalid " + name, () =>
    assert.equal(
      eligible({ ...specimen, [name]: value }, "finance", false),
      false,
    ),
  );
test("unknown stays unresolved", () =>
  assert.equal(lab().read("reconciliation", "EXEC-92")[0].status, "Unknown"));
test("refund previews cannot authorize or duplicate", () => {
  const { act, read } = lab("finance");
  assert.equal(read("refunds", "CONFLICT-1")[0].fields.Available, "$0.00 USD");
  assert.throws(() => act("refunds", "RF-case-6"));
  assert.equal(read("refunds", "RF-case-6")[0].status, "requested");
});
test("journal conservation including half cent", () => {
  for (const reward of [2505, 500000])
    assert.equal(
      journal(reward).reduce((n, e) => n + e.debit - e.credit, 0),
      0,
    );
});
test("missing journal remains unavailable", () =>
  assert.ok(
    lab()
      .read("transactions")
      .some((r) => r.fields.Journal === "Association unavailable"),
  ));
test("case acknowledgement preserves evidence and money", () => {
  const { act, read, login } = lab("cases"),
    before = read("disputes")[0];
  act("disputes", "DSP-4");
  assert.deepEqual(read("disputes")[0].fields.Evidence, before.fields.Evidence);
  assert.throws(() => act("disputes", "DSP-4"));
  login("finance");
  assert.equal(read("settlements", "PAY-case-4")[0].status, "candidate");
});
for (const area of [
  "appeals",
  "risk",
  "policies",
  "permissions",
  "audit",
  "winners",
  "contributions",
])
  test(area + " is inspection only", () => {
    const { read, act } = lab();
    assert.throws(() => act("policies", "POL-0"));
    const row = read(area)[0];
    assert.ok(row);
    assert.throws(() => act(area, row.id));
  });
test("audit copy isolation and policy binding", () => {
  const { db, act } = lab("finance");
  act();
  history(db)[0].actor = "lin";
  assert.equal(history(db)[0].actor, "finance");
  assert.equal(history(db)[0].policy, version);
});
test("corrupt storage fails closed", () => {
  const { db, s } = lab();
  db.setItem(key, "{");
  assert.throws(() => s.read("users"));
  db.setItem(adminKey, "invalid");
  assert.equal(s.session(), null);
});
test("shared two-attempt acceptance without winner", () => {
  const f = setup(),
    a = f.revise(),
    t = f.read().reviews.find((r) => r.p.claim === a.claim);
  f.w.decide(command(t.a.id, "Accepted", t.i.repo));
  const s = createAdmin(f.db, true);
  s.begin("observer");
  s.challenge("pass");
  const x = s.read("contributions", t.a.id).rows[0];
  assert.equal(x.fields.Attempts, 2);
  assert.equal(x.status, "Accepted");
  assert.equal(s.read("winners", x.id).rows[0].status, "Unresolved");
  assert.ok(
    !s
      .read("settlements")
      .rows.some((z) => z.fields.Bounty === x.fields.Bounty),
  );
});

test("F07 and operator rollups reconcile without counting authorization as new expenditure", async () => {
  const { sponsor } = await import("./funder-fixture.mjs");
  const { report } = await import("../src/features/funder/finance.ts");
  const { asOf } = await import("../src/mocks/marketplace.ts");
  const { usd } = await import("../src/features/admin/finance.ts");
  const base = report(sponsor("ada").service.read().projects, Date.parse(asOf));
  const { act, read } = lab("finance");
  const expected = usd(base.gross + 11000);
  for (const id of ["funded-1", "funded-3", "funded-5"])
    assert.equal(
      read("transactions").filter(
        (t) => t.fields.Bounty === id && t.fields.Type === "Funding",
      ).length,
      1,
    );
  assert.equal(read("reconciliation", "USD")[0].fields.Confirmed, expected);
  act();
  assert.equal(read("reconciliation", "USD")[0].fields.Confirmed, expected);
});

import { inventory, asOf as sampleDate } from "../src/mocks/marketplace.ts";
import { examples, sponsoredCatalog } from "../src/mocks/funder.ts";
import { reviews, proposals } from "../src/mocks/maintainer.ts";
import { pair, incident } from "../src/mocks/admin.ts";
import { inspectProjects } from "../src/features/admin/finance.ts";
import { areas } from "../src/services/contracts/admin.ts";
import { createIdentity } from "../src/services/providers/mock-identity.ts";
test("independent fresh counts from underlying records", () => {
  const seats = reviews(),
    latest = seats.map((p) => p.attempts.at(-1)),
    projects = examples();
  const repo = new Map(
    inventory
      .filter((o) => o.kind !== "practice")
      .map((o) => [o.repo.fullName, o.repo.trust]),
  );
  const accounts = ["ada", "lin", "studio", "restricted"].map(
    (id) =>
      createIdentity(
        { getItem: (k) => (k === sessionKey ? id : null) },
        true,
      ).current().account,
  );
  const expected = {
    "Demo accounts": accounts.length,
    "Active accounts": accounts.filter((a) => a.status === "active").length,
    Restricted: accounts.filter((a) => a.status === "restricted").length,
    "Participant sessions": 0,
    Repositories: repo.size,
    "Verified labels": [...repo.values()].filter((v) => v === "verified")
      .length,
    "Consent pending": proposals().filter((p) => p.status === "Pending").length,
    "Active funded": inventory.filter(
      (o) =>
        o.kind === "funded" &&
        o.bounty.state === "active" &&
        o.funding === "confirmed" &&
        Date.parse(o.deadline) > Date.parse(sampleDate),
    ).length,
    Contributions: new Set(seats.map((p) => p.claim)).size,
    Attempts: seats.flatMap((p) => p.attempts).length,
    "Awaiting review": latest.filter((a) => a.review === "Pending").length,
    Accepted: latest.filter((a) => a.review === "Accepted").length,
    "Unresolved candidates": pair.filter((c) => c.review === "Accepted").length,
    "Resolved fixtures": Number(specimen.winner === specimen.accepted),
    Candidates: [...projects.map((p) => p.settlement), specimen.payment].filter(
      (s) => s?.state === "candidate",
    ).length,
    Authorized: projects.filter((p) => p.settlement?.state === "authorized")
      .length,
    Paid: projects.filter((p) => p.settlement?.payout === "Completed").length,
    "Pending refunds": projects.filter((p) => p.refund?.state === "requested")
      .length,
    Refunded: projects.filter((p) => p.refund?.state === "refunded").length,
    "Open disputes": Number(incident.state === "open"),
    "Verification subjects": accounts.length + repo.size,
    "Risk signals":
      Number(!!incident.missing) +
      latest.filter((a) => a.checks.result === "Failed").length,
  };
  assert.deepEqual(lab().s.read("dashboard").metrics, expected);
});
test("independent minor unit checks, journal and transaction provenance", () => {
  const projects = examples().filter((p) => p.state === "confirmed");
  const amounts = [
    ...inventory
      .filter((o) => sponsoredCatalog.includes(o.id))
      .map((o) => o.bounty.reward.minorUnits),
    ...projects.map((p) => p.reward.minorUnits),
    specimen.allocation,
  ];
  const sum = (a) => a.reduce((n, v) => n + v, 0);
  assert.deepEqual(
    [sum(amounts), sum(amounts.map((x) => Math.floor((x + 5) / 10)))],
    [605000, 60500],
  );
  const { read } = lab();
  const totals = read("reconciliation", "USD")[0].fields;
  assert.deepEqual(
    [
      "Confirmed",
      "Rewards",
      "Fees",
      "Completed",
      "Refunded",
      "Requested",
      "Outstanding",
    ].map((k) => totals[k]),
    [
      "$6655.00 USD",
      "$6050.00 USD",
      "$605.00 USD",
      "$1500.00 USD",
      "$350.00 USD",
      "$200.00 USD",
      "$1200.00 USD",
    ],
  );
  for (const id of sponsoredCatalog) {
    const r = read("transactions", "fund-EX-" + id)[0];
    assert.equal(r.fields.Account, "ada");
    assert.equal(r.fields.Reference, "EX-" + id);
  }
  const lines = read("ledger");
  assert.equal(new Set(lines.map((l) => l.id)).size, 3);
  for (const { fields: l } of lines) {
    assert.equal(l.Journal, "J-901");
    assert.equal(l.Funding, "TX-901");
    assert.match(l.At, /UTC/);
    assert.match(l.Credit, /USD/);
  }
  assert.deepEqual(
    lines.map((l) => [l.fields.Debit, l.fields.Credit]),
    [
      ["$110.00 USD", "$0.00 USD"],
      ["$0.00 USD", "$100.00 USD"],
      ["$0.00 USD", "$10.00 USD"],
    ],
  );
});
for (const role of ["Hunter", "Funder", "Maintainer", "Learner", "Company"])
  test(
    role + " preferences and participant identity cannot grant access",
    () => {
      const { s, db } = lab(null);
      db.setItem(sessionKey, "ada");
      db.setItem(
        "mergebase.identity.v1.ada",
        JSON.stringify({
          profile: { active: role, roles: [role], admin: "finance" },
          connection: "Connected",
        }),
      );
      assert.equal(s.session(), null);
      assert.throws(() => s.begin(role));
      assert.throws(() =>
        s.confirm("settlements", "SET-901", "1", reasons[0], true),
      );
    },
  );
for (const [id, allowed] of Object.entries({
  ops: "users repositories bounties contributions winners risk",
  proof: "repositories verification",
  finance:
    "winners settlements refunds transactions ledger reconciliation payouts",
  cases: "disputes appeals risk",
  empty: "",
  observer: Object.keys(areas).join(" "),
}))
  test(id + " read allowlist across all routes", () => {
    const { s } = lab(id),
      routes = new Set(
        ("dashboard system analytics notifications " + allowed)
          .trim()
          .split(" "),
      );
    assert.deepEqual(new Set(s.session().routes), routes);
    for (const area of Object.keys(areas))
      if (!routes.has(area)) assert.throws(() => s.read(area));
    if (!routes.has("transactions"))
      for (const area of routes)
        assert.doesNotMatch(
          JSON.stringify(s.read(area)),
          /TX-901|SET-901|J-901|WIN-901|USD 6655|6655.00 USD/,
        );
  });
test("old MFA cannot verify replacement grant, valid until final millisecond", () => {
  const { s, db, tick } = lab(null);
  s.begin("ops");
  const other = createAdmin(db, true, () => 1234567);
  other.begin("finance");
  assert.throws(() => s.challenge("pass"));
  const fresh = createAdmin(db, true, () => 1234567 + 119999);
  fresh.challenge("pass");
  assert.throws(() => fresh.challenge("pass"));
  fresh.exit();
  assert.throws(() => fresh.read("settlements"));
  tick(120000);
});
test("expired, missing MFA and participant switch cannot authorize", () => {
  for (const change of ["timeout", "switch", "challenge"]) {
    const { s, db, tick } = lab("finance"),
      { stamp } = s.read("settlements", "SET-901");
    if (change === "switch") db.setItem(sessionKey, "lin");
    if (change === "timeout") tick(900000);
    if (change === "challenge") s.begin("finance");
    assert.throws(() =>
      s.confirm("settlements", "SET-901", stamp, reasons[0], true),
    );
    assert.equal(db.getItem(key), null);
  }
});
test("stale concurrent detail and production adapter fail closed", () => {
  const { s, act, db } = lab("finance"),
    prod = createAdmin(db, false),
    second = createAdmin(db, true, () => 1234567);
  const { stamp } = second.read("settlements", "SET-901");
  act();
  for (const service of [prod, second])
    assert.throws(() =>
      service.confirm("settlements", "SET-901", stamp, reasons[0], true),
    );
  assert.equal(history(db).length, 1);
  assert.equal(s.read("settlements", "SET-901").rows[0].status, "authorized");
});
test("silent and explicit storage failure never report success", () => {
  for (const fail of [
    () => {},
    () => {
      throw Error();
    },
  ]) {
    const { db, act } = lab("finance");
    db.setItem = fail;
    assert.throws(() => act());
    assert.equal(history(db).length, 0);
  }
});
test("tampered identity, funding state, reviewer, winner and verification fail eligibility", () => {
  for (const patch of [
    { confirmed: "pending" },
    { confirmed: "unknown" },
    { reviewer: "finance" },
    { checker: "" },
    { winner: ["SUB-901", "SUB-901"] },
    { winner: "other" },
    { merged: -1 },
    { deadline: Infinity },
    { passed: "failed" },
    { verification: null },
    { allocation: NaN },
  ])
    assert.equal(eligible({ ...specimen, ...patch }, "finance", false), false);
});
test("duplicate references and corrupt historical associations excluded", () => {
  const [p, q, , , r] = examples();
  for (const invalid of [
    p,
    { ...q, receipt: p.receipt },
    { ...q, settlement: { ...q.settlement, submission: "missing" } },
    { ...q, reward: { currency: "EUR", minorUnits: 90000 } },
    { ...q, refund: r.refund },
    { ...r, refund: { ...r.refund, funding: "unrelated" } },
    { ...q, reward: { ...q.reward, minorUnits: -1 } },
    { ...q, receipt: null },
  ]) {
    const { valid, findings } = inspectProjects([p, invalid]);
    assert.deepEqual(valid, [p]);
    assert.equal(findings.at(-1).status, "Mismatch");
  }
});
test("production cannot turn on persisted dev session by passing a flag", () => {
  const { db } = lab("finance");
  const old = process.env.NODE_ENV;
  try {
    process.env.NODE_ENV = "production";
    const service = createAdmin(db, true, () => 1234567);
    assert.equal(service.session(), null);
    assert.throws(() => service.begin("finance"));
  } finally {
    if (old === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = old;
  }
});
