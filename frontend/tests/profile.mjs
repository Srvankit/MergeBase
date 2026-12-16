import test from "node:test";
import assert from "node:assert/strict";
import { subject } from "./profile-fixture.mjs";
import { profileKey } from "../src/services/providers/mock-identity.ts";
import { createProfiles } from "../src/services/providers/mock-profile.ts";
import { createAdmin } from "../src/services/providers/mock-admin.ts";
import { specimen } from "../src/mocks/admin.ts";
import { reasons } from "../src/features/admin/controls.ts";
import {
  requiredSkills,
  dimensions,
  maintainer,
  preview,
  reliability,
  summary,
  evidence,
  calendar,
  timeline,
  settledCount,
  badges,
  version,
} from "../src/features/profile/engine.ts";
import { policy } from "../src/features/workflows/policy.ts";
const slug = "lin-demo";
test("legacy visibility alone never publishes", () => {
  const { service, s } = subject();
  s.save({ ...s.current().account.profile, visible: true });
  assert.equal(service.lookup(slug), null);
});
test("public allowlist omits private payloads and retains revision IDs", () => {
  const { service, publish } = subject();
  publish();
  const c = service.lookup(slug);
  assert.equal(c.work[0].attempts.length, 2);
  assert.doesNotMatch(
    JSON.stringify(c),
    /Local biography|reviewer|feedback|findings|verificationId|connection|payment|amount|session|recruiters|email|summary|settled/i,
  );
});
test("signed-out public read, owner session required", () => {
  const { service, publish, s } = subject();
  publish();
  s.end();
  assert.equal(service.lookup(slug).subject, "demo-lin");
  assert.throws(() => service.owner());
});
for (const name of [
  "restricted-demo",
  "../lin-demo",
  "constructor",
  "lin",
  "LIN-DEMO",
  "lin-demo?private=1",
])
  test("hidden or invalid identifier " + name, () =>
    assert.equal(subject(false).service.lookup(name), null),
  );
test("only published fields enter export even for owner", () => {
  const { service, publish } = subject();
  publish({ history: false, skills: false });
  const x = service.snapshot(slug);
  assert.equal(x.policy, version);
  assert.equal(x.generated, "2026-12-16T12:00:00.000Z");
  assert.equal(x.card.work, undefined);
  assert.equal(x.card.skills, undefined);
  assert.doesNotMatch(JSON.stringify(x), /c4-r2|Local biography|TypeScript/);
});
test("publication withdrawal does not mutate earlier snapshot", () => {
  const { service, publish } = subject(),
    p = publish().preferences,
    x = service.snapshot(slug);
  service.save({ ...p, visible: false });
  assert.throws(() => service.snapshot(slug));
  assert.equal(x.card.work.length, 1);
});
test("passport hidden independently", () => {
  const { service, publish } = subject();
  publish({ passport: false });
  assert.ok(service.lookup(slug));
  assert.throws(() => service.snapshot(slug));
});
test("handle edits cannot change subject or canonical lookup", () => {
  const { service, publish, s } = subject();
  publish();
  s.save({ ...s.current().account.profile, handle: "someone-else" });
  assert.equal(service.lookup(slug).work[0].subject, "demo-lin");
  assert.equal(service.lookup("someone-else"), null);
});
test("recruiter opt-in does not publish, opt-out independent", () => {
  const { service } = subject(false);
  const p = service.owner().preferences;
  service.save({ ...p, recruiters: true });
  assert.equal(service.lookup(slug), null);
  service.save({ ...p, visible: true });
  assert.ok(service.lookup(slug));
  assert.equal(service.owner().preferences.recruiters, false);
});
test("featured order survives reload without bypassing history privacy", () => {
  const { service, publish, s, db } = subject(),
    p = publish({ featured: ["c4-r2"] }).preferences;
  assert.deepEqual(createProfiles(db, s, true).owner().preview.featured, [
    "c4-r2",
  ]);
  service.save({ ...p, publication: { ...p.publication, history: false } });
  assert.equal(service.lookup(slug).featured, undefined);
});
for (const patch of [
  { featured: ["c5-r2"] },
  { featured: ["c4-r2", "c4-r2"] },
  { version: 0 },
  { score: 99 },
  { level: 5 },
  { claimLimit: 8 },
  { endorsement: true },
  { skills: 1 },
])
  test("reject preference injection " + JSON.stringify(patch), () => {
    const { service } = subject(),
      p = service.owner().preferences;
    assert.throws(() =>
      service.save({ ...p, publication: { ...p.publication, ...patch } }),
    );
  });
test("invalid storage fails closed", () => {
  const { publish, service, db } = subject();
  publish();
  db.setItem(profileKey("lin"), "{");
  assert.equal(service.lookup(slug), null);
  assert.throws(() => service.owner());
});
for (const change of ["expire", "role", "account", "stale"])
  test("owner write guard " + change, () => {
    const { service, s, db } = subject(),
      p = service.owner().preferences;
    if (change === "role") s.switchRole("Learner");
    if (change === "expire") s.expire();
    if (change === "account") s.start("ada");
    if (change === "stale") db.setItem(profileKey("lin"), "{}");
    assert.throws(() => service.save(p));
  });
test("weights, missing evidence and no score", () => {
  assert.deepEqual(
    dimensions.map((x) => x[1]),
    [25, 25, 20, 15, 10, 5],
  );
  const s = summary(subject(false).service.owner().card);
  assert.equal(s.score, null);
  assert.equal(s.coverage, 0);
  assert.ok(s.parts.every((p) => p.score === null));
  assert.equal(s.level, null);
});
test("two attempts one claim, deterministic partial evidence, no promotion", () => {
  const { service } = subject(),
    c = service.owner().card,
    s = summary(c);
  assert.equal(s.work.length, 1);
  assert.equal(s.attempts, 2);
  assert.equal(s.coverage, 3);
  assert.equal(s.level, null);
  assert.equal(c.settled, 0);
  assert.deepEqual(s, summary(c));
  assert.deepEqual(policy.limits, [1, 2, 3, 5, 8]);
});
for (const [score, n, level] of [
  [39.999, 40, "L1"],
  [40, 0, "L1"],
  [40, 1, "L2"],
  [60, 4, "L2"],
  [60, 5, "L3"],
  [75, 14, "L3"],
  [75, 15, "L4"],
  [89.999, 40, "L4"],
  [90, 40, "L5"],
  [100, 0, "L1"],
  [101, 50, undefined],
  [null, 40, undefined],
])
  test("preview " + score + " and " + n, () =>
    assert.equal(preview(score, n)?.level, level),
  );
test("maintainer sample gate supplies no formula or trust grant", () => {
  assert.deepEqual(
    maintainer.map((x) => x[1]),
    [20, 25, 30, 15, 10],
  );
  assert.equal(reliability(4).covered, false);
  assert.equal(reliability(5).covered, true);
  assert.equal(reliability(99).score, null);
});
test("calendar uses unique acceptances and timeline retains attempts", () => {
  const w = subject().service.owner().card.work;
  assert.equal(
    calendar([...w, ...w], w[0].at).flatMap((x) => x.items).length,
    1,
  );
  assert.equal(
    calendar(w, w[0].at + 84 * 86400000).flatMap((x) => x.items).length,
    0,
  );
  assert.equal(timeline(w).length, 3);
});
test("claims and contextual technologies cannot yield proficiency or badges", () => {
  const { card } = subject().service.owner();
  assert.ok(card.skills.includes("Go"));
  assert.deepEqual(card.work[0].skills, ["Pull request revision"]);
  assert.equal(
    badges([...card.work, ...card.work]).filter((b) => b.ref).length,
    2,
  );
  assert.ok(badges([]).every((b) => !b.ref));
});
for (const change of [
  "author",
  "subject",
  "revision",
  "ci",
  "decision",
  "version",
  "merge",
  "owner",
])
  test("reject stale or manipulated evidence " + change, () => {
    const { governance: g } = subject(),
      i = g.repositories
        .flatMap((r) => r.issues)
        .find((i) => i.participants.some((p) => p.subject === "demo-lin")),
      p = i.participants.find((p) => p.subject),
      a = p.attempts.at(-1);
    if (change === "author") p.author = "Ada";
    if (change === "subject") p.subject = "demo-ada";
    if (change === "revision") a.revisionId = "forged";
    if (change === "ci") a.checks.ci = "Failed";
    if (change === "decision") g.decisions.at(-1).actor = "lin";
    if (change === "version") a.version = 2;
    if (change === "merge") delete a.checks.evidence.mergedAt;
    if (change === "owner") i.participants.push({ ...p, subject: "demo-ada" });
    assert.equal(evidence(g, "demo-lin").work.length, 0);
  });
test("duplicate provider rows cannot inflate counts", () => {
  const { governance: g } = subject();
  g.repositories.push(...structuredClone(g.repositories));
  assert.equal(evidence(g, "demo-lin").work.length, 1);
});
for (const payout of [
  "Pending",
  "Failed",
  "Unknown",
  "Not initiated",
  "Completed",
])
  test("settlement eligibility " + payout, () => {
    const w = subject().service.owner().card.work,
      a = w[0],
      payment = {
        subject: a.subject,
        id: "test-only",
        resolution: "test-resolution",
        fundingId: "test-tx",
        funding: {
          id: "test-tx",
          bounty: a.bounty,
          confirmed: true,
          allocation: 10000,
          currency: "USD",
        },
        amount: { minorUnits: 10000, currency: "USD" },
        bounty: a.bounty,
        winner: a.id,
        submission: a.id,
        disputed: false,
        state: "settled",
        payout,
      };
    assert.equal(
      settledCount(w, [payment, payment]),
      payout === "Completed" ? 1 : 0,
    );
    assert.equal(
      settledCount(w, [
        ...[
          { resolution: "" },
          { fundingId: "unrelated" },
          { funding: null },
          { funding: { ...payment.funding, confirmed: false } },
          { funding: { ...payment.funding, bounty: "other" } },
          { amount: { minorUnits: 1, currency: "USD" } },
          { amount: { minorUnits: 10000, currency: "EUR" } },
        ].map((change) => ({ ...payment, ...change })),
        { ...payment, winner: "" },
        { ...payment, disputed: true },
        { ...payment, subject: "unknown" },
      ]),
      0,
    );
  });
test("SET-901 authorization cannot raise settled count or edit reputation", () => {
  const { service, db } = subject(),
    a = createAdmin(db, true);
  a.begin("finance");
  a.challenge("pass");
  const before = service.owner().card,
    { stamp } = a.read("settlements", specimen.id);
  a.confirm("settlements", specimen.id, stamp, reasons[0], true);
  assert.deepEqual(service.owner().card, before);
  assert.throws(() => a.read("reputation"));
  assert.equal(before.settled, 0);
});

for (const [i, threshold] of [40, 60, 75, 90].entries()) {
  test("both gates around score " + threshold, () => {
    const n = [1, 5, 15, 40][i];
    assert.equal(preview(threshold - 0.001, n).level, "L" + (i + 1));
    assert.equal(preview(threshold + 0.001, n - 1).level, "L" + (i + 1));
    assert.equal(preview(threshold + 0.001, n).level, "L" + (i + 2));
  });
}
test("invalid scores and counts never qualify", () => {
  for (const pair of [
    [NaN, 1],
    [Infinity, 1],
    [-1, 1],
    [100, -1],
    [100, 1.2],
    [100, Infinity],
  ])
    assert.equal(preview(...pair), null);
});
test("skill associations normalize duplicates and reject invalid tokens", () => {
  assert.deepEqual(requiredSkills(" React ,react, , C++, <tag>,TypeScript "), [
    "React",
    "C++",
    "TypeScript",
  ]);
  assert.deepEqual(requiredSkills(null), []);
});
test("UTC rollover, distinct claims and duplicates within a repository", () => {
  const w = subject().service.owner().card.work[0],
    end = Date.UTC(2027, 0, 1),
    a = { ...w, at: end - 1 },
    b = { ...w, at: end, claim: "other" };
  const days = calendar(
    [
      a,
      b,
      a,
      { ...w, claim: "invalid", at: NaN },
      { ...w, claim: "outside", at: end - 84 * 86400000 },
    ],
    end,
  );
  assert.equal(days.length, 84);
  assert.deepEqual(
    days.slice(-2).map((d) => [d.date, d.items.length]),
    [
      ["2026-12-31", 1],
      ["2027-01-01", 1],
    ],
  );
  assert.equal(days.flatMap((d) => d.items).length, 2);
  assert.deepEqual(timeline([a, a]), timeline([a]));
});
test("revision history requires its prior independent decision", () => {
  const { governance: g } = subject();
  g.decisions = g.decisions.filter((d) => d.id === g.decisions.at(-1).id);
  assert.deepEqual(evidence(g, "demo-lin").work, []);
});

test("marketplace, Hunter, Funder, administration and public passport reconcile after switching", async () => {
  const { createHunter } =
    await import("../src/services/providers/mock-hunter.ts");
  const f = subject();
  f.publish();
  const card = f.service.lookup(slug),
    [row] = card.work;
  assert.ok(f.w.catalog().some((x) => x.id === row.bounty));
  const hunter = createHunter(f.s, f.w, f.l, f.db).read().work[0];
  assert.equal(hunter.attempts.at(-1).review, "Accepted");
  assert.equal(hunter.payment, undefined);
  const project = f.enter("studio").read().projects[0];
  assert.equal(project.people[0].attempts.at(-1).review, "Accepted");
  const admin = createAdmin(f.db, true);
  admin.begin("observer");
  admin.challenge("pass");
  const contribution = admin.read("contributions", row.id).rows[0];
  assert.equal(contribution.status, "Accepted");
  assert.equal(contribution.fields.Attempts, 2);
  assert.equal(
    admin.read("winners", contribution.id).rows[0].status,
    "Unresolved",
  );
  assert.throws(() => f.service.owner());
  assert.deepEqual(createProfiles(f.db, f.s, true).snapshot(slug).card, card);
});
