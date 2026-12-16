import test from "node:test";
import { sessionReturn, safeReturn } from "../src/features/identity/model.ts";
test("learning return paths stay internal and scoped", () => {
  for (const path of [
    "/practice",
    "/learn",
    "/learn/lessons/open-1-1",
    "/workspace/learner",
    "/workspace/learner/practice/practice-2",
    "/workspace/learner/results/demo-lin-event-1",
  ])
    assert.equal(safeReturn(path), path);
  for (const path of [
    "/learn//external",
    "/workspace/learner/../admin",
    "/workspace/learner/settings",
    "//learn",
    "/learn/%2f",
    "/workspace/learner?redirect=external",
  ])
    assert.equal(safeReturn(path), "/workspace");
});
import assert from "node:assert/strict";
import { fixture } from "./hunter-fixture.mjs";
import { subject } from "./profile-fixture.mjs";
import {
  createLearning,
  learningKey,
  replay,
  options,
} from "../src/services/providers/mock-learning.ts";
import { createProfiles } from "../src/services/providers/mock-profile.ts";
import { storageKey } from "../src/services/providers/mock-workflows.ts";
import { summary } from "../src/features/profile/engine.ts";
import {
  catalogue,
  resources,
  pathFor,
  moduleProgress,
  progress,
  summarize,
  questions,
  grade,
  passes,
  recommend,
  activity,
  calendarDays,
  outcomes,
  awards,
} from "../src/features/learning/engine.ts";
import { inventory } from "../src/mocks/marketplace.ts";
const owner = "demo-lin",
  key = learningKey(owner),
  p = catalogue.paths[0],
  u = p.units[0],
  lesson = u.lessons[0],
  id = "practice-1",
  slug = "lin-demo";
const response = {
  notes: "Private practice notes",
  sample: "<b>sample</b>",
  checked: true,
  url: "",
  choice: "a",
};
function student(f = fixture("lin")) {
  f.s.switchRole("Learner");
  let at = Date.UTC(2026, 11, 31, 23, 59, 59);
  const service = createLearning(f.db, f.s, true, () => (at += 500));
  service.read();
  const send = (type, id, rest = {}) =>
    service.apply({ type, id, ...rest }, 1).state;
  return { ...f, service, send, read: () => service.read().state };
}
function answers(moduleId, n = 5) {
  return Object.fromEntries(
    questions(moduleId)
      .slice(0, n)
      .map((q, i) => [
        q.id,
        (moduleId === "open-2"
          ? [[1], [0], [2, 3], [0], [0]]
          : moduleId === "open-3"
            ? [[0], [1], [1, 2], [1], [1]]
            : [[0], [1], [0, 3], [1], [1]])[i].map((x) => q.options[x]),
      ]),
  );
}
function check(f, unit = u, n = 5) {
  const a = f.send("quiz", unit.id).attempts.at(-1);
  return f.send("grade", a.ref, { answers: answers(unit.id, n) });
}
function finish(f) {
  f.send("enroll", p.id);
  for (const unit of p.units) {
    for (const l of unit.lessons) f.send("complete", l.id);
    check(f, unit);
  }
  f.send("start", id);
  return f.send("submit", id, { response });
}
test("attempt references cannot alias another account", () => {
  const one = student(),
    two = student(fixture("ada"));
  for (const f of [one, two]) {
    f.send("enroll", p.id);
    f.send("quiz", u.id);
  }
  assert.throws(() =>
    two.send("grade", one.read().attempts[0].ref, { answers: {} }),
  );
});
test("catalogue references, versions and inventory", () => {
  assert.deepEqual(
    [catalogue.paths.length, catalogue.units.length, catalogue.lessons.length],
    [8, 24, 48],
  );
  assert.equal(new Set(resources.map((r) => r.id)).size, resources.length);
  assert.ok(resources.every((x) => x.version === 1 && pathFor(x.id)));
  assert.equal(pathFor("constructor"), undefined);
  assert.deepEqual(
    catalogue.challenges.map((x) => x.id),
    inventory.filter((x) => x.kind === "practice").map((x) => x.id),
  );
  for (const c of catalogue.challenges) {
    assert.ok(pathFor(c.path));
    assert.ok(options(c.id).includes(c.signal));
  }
});
for (const unit of catalogue.units)
  test("assessment references and exact selections / " + unit.id, () => {
    const q = questions(unit.id);
    assert.equal(q.length, 5);
    assert.equal(new Set(q.map((x) => x.id)).size, 5);
    assert.ok(
      q.every(
        (x) =>
          unit.lessons.some((l) => l.id === x.lesson) &&
          new Set(x.options).size === x.options.length,
      ),
    );
    const empty = grade(unit.id, {}, 1);
    assert.ok(
      empty.details.every((d, i) =>
        d.expected.every((v) => q[i].options.includes(v)),
      ),
    );
    assert.equal(
      grade(
        unit.id,
        Object.fromEntries(empty.details.map((d) => [d.id, d.expected])),
        1,
      ).earned,
      5,
    );
    assert.equal(grade(unit.id, {}, 1).earned, 0);
  });
for (const [n, pass] of [
  [0, false],
  [3, false],
  [4, true],
  [5, true],
])
  test("quiz boundary " + n, () =>
    assert.equal(grade(u.id, answers(u.id, n), 1).pass, pass),
  );
test("no rounding at 79.99 percent or empty total", () => {
  assert.equal(passes(7999, 10000), false);
  assert.equal(passes(0, 0), false);
});
test("partial multiple choice receives zero", () => {
  const a = answers(u.id);
  a["open-1-q3"].pop();
  assert.equal(grade(u.id, a, 1).earned, 4);
});
for (const [name, v] of Object.entries({
  unknown: { absent: [] },
  invalid: { "open-1-q1": ["fake"] },
  duplicate: { "open-1-q3": [lesson.choice, lesson.choice] },
  multiple: { "open-1-q1": [lesson.choice, lesson.trap] },
  shape: [],
  empty: null,
}))
  test("reject answers " + name, () => assert.throws(() => grade(u.id, v, 1)));
test("no assessment on invalid module or version", () => {
  assert.throws(() => grade("missing", {}, 1));
  assert.throws(() => grade(u.id, {}, 2));
});
for (const action of [
  "enroll",
  "start",
  "save",
  "quiz",
  "begin",
  "complete",
  "grade",
  "draft",
  "submit",
  "other",
])
  test("reject unknown learning command target " + action, () =>
    assert.throws(() => student().send(action, "missing")),
  );
test("duplicate enrollment and explicit completion idempotent", () => {
  const f = student();
  assert.throws(() => f.send("complete", lesson.id));
  for (let i = 0; i < 2; i++) {
    f.send("enroll", p.id);
    f.send("begin", lesson.id);
    f.send("complete", lesson.id);
  }
  assert.equal(f.read().entries.length, 3);
  assert.equal(activity(f.read()).length, 1);
  assert.equal(moduleProgress(u, f.read()).steps, 1);
  assert.equal(progress(p, f.read()).percent, 11);
});
test("invalid and empty modules fail closed", () => {
  const s = finish(student());
  for (const lessons of [
    [],
    [lesson],
    [lesson, lesson],
    [{ ...lesson, version: 2 }, u.lessons[1]],
  ])
    assert.equal(moduleProgress({ ...u, lessons }, s).complete, false);
  assert.equal(progress({ ...p, units: [] }, s).percent, 0);
});
test("required checks separate from reported lessons", () => {
  const f = student();
  f.send("enroll", p.id);
  for (const l of p.units.flatMap((u) => u.lessons)) f.send("complete", l.id);
  assert.equal(progress(p, f.read()).percent, 66);
  assert.equal(summarize(f.read()).modules, 0);
  check(f, u, 3);
  assert.equal(moduleProgress(u, f.read()).complete, false);
  check(f, u, 4);
  assert.equal(moduleProgress(u, f.read()).complete, true);
});
test("complete path and deduplicated previews", () => {
  const f = student(),
    s = finish(f);
  assert.equal(progress(p, s).percent, 100);
  assert.deepEqual(summarize(s), {
    version: 1,
    modules: 3,
    paths: [p.title],
    practice: 1,
    passed: 3,
  });
  assert.equal(awards(s).filter((a) => a.ref).length, 5);
  assert.deepEqual(awards(check(f)), awards(s));
});
test("three independent practice checks required for preview", () => {
  const f = student();
  for (const id of ["practice-1", "practice-3", "practice-5"]) {
    f.send("start", id);
    f.send("submit", id, { response });
    f.send("submit", id, { response });
  }
  assert.equal(summarize(f.read()).practice, 3);
  assert.ok(awards(f.read()).at(-1).ref);
});
test("assessment draft survives refresh and retakes have distinct immutable refs", () => {
  const f = student();
  f.send("enroll", p.id);
  const ref = f.send("quiz", u.id).attempts[0].ref;
  f.send("draft", ref, { answers: answers(u.id, 1) });
  const state = createLearning(f.db, f.s, true).read().state;
  assert.deepEqual(state.attempts[0].answers, answers(u.id, 1));
  const first = check(f, u, 3).attempts[0];
  assert.ok(first.ended > first.started);
  for (const type of ["grade", "draft"])
    assert.throws(() => f.send(type, ref, { answers: {} }));
  const second = check(f);
  assert.deepEqual(second.attempts[0], first);
  assert.notEqual(second.attempts[1].ref, ref);
});
test("UTC rollover and activity deduplication", () => {
  const f = student();
  f.send("start", id);
  const s = f.send("submit", id, { response });
  s.entries.push(...s.entries);
  assert.deepEqual(
    activity(s).map((a) => a.day),
    ["2026-12-31", "2027-01-01"],
  );
});
test("practice stays unassessed without diagnostic selection", () => {
  const f = student();
  assert.throws(() => f.send("submit", id, { response }));
  f.send("start", id);
  f.send("start", id);
  assert.equal(f.read().practice.length, 1);
  for (const choice of ["", "b"])
    assert.equal(
      summarize(f.send("submit", id, { response: { ...response, choice } }))
        .practice,
      0,
    );
  const rows = f.send("submit", id, { response }).submissions;
  assert.equal(rows[2].previous, rows[1].ref);
  assert.equal(rows[2].met, true);
});
for (const patch of [
  { notes: " " },
  { url: "javascript:alert(0)" },
  { url: "https://user:pw@example.org" },
  { sample: 3 },
  { checked: "yes" },
  { choice: "c" },
])
  test("reject practice payload " + JSON.stringify(patch), () => {
    const f = student();
    f.send("start", id);
    assert.throws(() =>
      f.send("submit", id, { response: { ...response, ...patch } }),
    );
    assert.equal(f.read().submissions.length, 0);
  });
test("shared library for practice and account-local learning bookmarks", () => {
  const f = student();
  for (const x of [p, u, lesson]) f.send("save", x.id);
  f.send("save", id);
  assert.deepEqual(f.l.read().saved, [id]);
  assert.deepEqual(f.read().saved, [p.id, u.id, lesson.id]);
  f.send("save", id);
  f.send("save", lesson.id);
  assert.deepEqual(f.l.read().saved, []);
  assert.equal(f.read().saved.length, 2);
  f.enter("ada");
  f.s.switchRole("Learner");
  assert.equal(createLearning(f.db, f.s, true).read().state.saved.length, 0);
});
for (const change of ["role", "expired", "out", "restricted", "other", "stale"])
  test("invalidated learner command " + change, () => {
    const f = student();
    if (change === "role") f.s.switchRole("Hunter");
    if (change === "expired") f.s.expire();
    if (change === "out") f.s.end();
    if (change === "restricted") f.s.start("restricted");
    if (change === "other") f.enter("ada");
    if (change === "stale") f.db.setItem(key, "[]");
    for (const [type, target] of [
      ["enroll", p.id],
      ["start", id],
      ["save", id],
    ])
      assert.throws(() => f.send(type, target));
  });
test("invalid version and archived content", () => {
  const f = student();
  assert.throws(() => f.service.apply({ type: "enroll", id: p.id }, 0));
  const e = f.send("enroll", p.id).entries[0];
  const old = replay(owner, JSON.stringify([{ ...e, version: 2 }]));
  assert.equal(old.enrolled.length, 0);
  assert.equal(old.entries.length, 1);
  assert.throws(() => replay("demo-ada", JSON.stringify([e])));
});
for (const raw of ["", "{}", "[null]", "[{}]", "invalid"])
  test("invalid persisted value " + raw, () =>
    assert.throws(() => replay(owner, raw)),
  );
test("result recomputed from recorded answers", () => {
  const f = student();
  f.send("enroll", p.id);
  const s = check(f, u, 0);
  s.entries.at(-1).result = { pass: true, earned: 5 };
  assert.equal(
    replay(owner, JSON.stringify(s.entries)).attempts[0].result.pass,
    false,
  );
});
test("explainable matching and context do not establish contribution skill", () => {
  const f = student(),
    v = f.service.read();
  assert.equal(v.skills.length, 0);
  assert.match(recommend(v.state, ["Testing"])[0].reason, /Testing/);
  assert.ok(
    v.opportunities.every(
      (o) =>
        o.kind === "discover" ||
        (o.kind === "funded" && o.availability === "Available"),
    ),
  );
  finish(f);
  assert.deepEqual(f.service.read().skills, []);
});
for (const accepted of [true, false])
  test(
    "Lin learning to Hunter with independent contribution history " + accepted,
    () => {
      const f = subject(accepted);
      const before = f.service.owner().card,
        raw = f.db.getItem(storageKey),
        members = f.w.memberships();
      const learner = student(f);
      finish(learner);
      assert.equal(f.db.getItem(storageKey), raw);
      assert.equal(
        learner.service.read().skills.includes("Pull request revision"),
        accepted,
      );
      f.s.switchRole("Hunter");
      assert.deepEqual(f.w.memberships(), members);
      const profiles = createProfiles(f.db, f.s, true);
      const { card, preferences } = profiles.owner();
      assert.deepEqual(summary(card), summary(before));
      assert.equal(card.work.length, Number(accepted));
      assert.equal(card.work[0]?.attempts.length ?? 0, accepted ? 2 : 0);
      assert.equal(card.settled, 0);
      assert.equal(card.learning.modules, 3);
      assert.equal(profiles.lookup(slug), null);
      for (const [learning, milestones, education] of [
        [false, false, false],
        [true, false, false],
        [false, true, false],
        [false, false, true],
        [true, true, false],
        [true, false, true],
        [false, true, true],
        [true, true, true],
      ]) {
        profiles.save({
          ...preferences,
          visible: true,
          publication: {
            ...preferences.publication,
            learning,
            milestones,
            education,
            passport: true,
          },
        });
        const pub = profiles.lookup(slug),
          print = profiles.snapshot(slug).card;
        assert.equal(!!pub.learning, learning);
        assert.equal(!!pub.milestones, milestones);
        assert.equal(!!print.learning, education);
        assert.equal(print.milestones, undefined);
        assert.doesNotMatch(
          JSON.stringify([pub, print]),
          /Private practice notes|answers|response|sample|event-|recruiters/,
        );
        assert.equal(profiles.owner().preferences.recruiters, false);
      }
      profiles.save({
        ...preferences,
        visible: true,
        publication: {
          ...preferences.publication,
          education: true,
          passport: false,
        },
      });
      assert.throws(() => profiles.snapshot(slug));
      f.enter("ada");
      f.s.switchRole("Learner");
      assert.equal(
        createLearning(f.db, f.s, true).read().state.entries.length,
        0,
      );
      assert.throws(() => learner.service.read());
    },
  );

test("edition 1 covers each module, question and challenge exactly once", () => {
  const ids = new Set();
  for (const path of catalogue.paths) {
    assert.equal(path.units.length, 3);
    assert.ok(catalogue.challenges.some((c) => c.id === path.practice));
    for (const unit of path.units) {
      assert.equal(unit.lessons.length, 2);
      for (const q of questions(unit.id)) {
        assert.equal(q.points, 1);
        assert.equal(ids.has(q.id), false);
        assert.ok(!("expected" in q));
        ids.add(q.id);
      }
    }
  }
  assert.equal(ids.size, 120);
  assert.equal(catalogue.challenges.length, 20);
  assert.equal(new Set(catalogue.challenges.map((c) => c.id)).size, 20);
  assert.ok(
    catalogue.challenges.every((c) => c.version === 1 && c.decoy !== c.signal),
  );
  assert.equal(awards(student().read()).length, 6);
});
test("catalogue sorting cannot reinterpret the same draft", () => {
  const before = questions(u.id),
    draft = answers(u.id);
  catalogue.units.reverse();
  try {
    assert.deepEqual(questions(u.id), before);
    assert.equal(grade(u.id, draft, 1).earned, 5);
  } finally {
    catalogue.units.reverse();
  }
});
test("score ladder and malformed point definitions", () => {
  for (let n = 0; n <= 5; n++) {
    const r = grade(u.id, answers(u.id, n), 1);
    assert.equal(r.possible, 5);
    assert.equal((r.earned / r.possible) * 100, n * 20);
    assert.equal(r.pass, n >= 4);
  }
  for (const pair of [
    [Infinity, Infinity],
    [NaN, 5],
    [5, NaN],
    [-1, 5],
    [4.5, 5],
    [6, 5],
    ["5", 5],
    [1, 0],
  ])
    assert.equal(passes(...pair), false);
  assert.throws(() => grade(u.id, { "open-1-q2": ["Maybe"] }, 1));
  assert.throws(() => grade(u.id, { "open-1-q2": ["True", "False"] }, 1));
  assert.throws(() => grade(u.id, new Date(), 1));
});
test("exact multiple selection including reordered answers, extras and duplicates", () => {
  const [a, b] = [lesson.choice, u.lessons[1].choice];
  const key = "open-1-q3";
  for (const [values, points] of [
    [[a, b], 1],
    [[b, a], 1],
    [[a], 0],
    [[a, b, lesson.trap], 0],
    [[lesson.trap], 0],
    [[], 0],
  ])
    assert.equal(grade(u.id, { [key]: values }, 1).earned, points);
  assert.throws(() => grade(u.id, { [key]: [a, a] }, 1));
});
test("single module requirements and eight of nine path steps", () => {
  const f = student();
  const zero = f.send("enroll", p.id);
  assert.equal(progress(p, zero).percent, 0);
  assert.equal(moduleProgress(u, zero).steps, 0);
  let s = check(f);
  assert.deepEqual(moduleProgress(u, s), {
    done: 0,
    passed: true,
    total: 3,
    steps: 1,
    complete: false,
  });
  assert.equal(progress(p, check(f)).done, 1);
  for (const unit of p.units)
    for (const l of unit.lessons) f.send("complete", l.id);
  s = check(f, p.units[1]);
  assert.deepEqual(progress(p, s), {
    done: 8,
    total: 9,
    complete: false,
    percent: 88,
  });
  s = check(f, p.units[2]);
  assert.deepEqual(progress(p, s), {
    done: 9,
    total: 9,
    complete: true,
    percent: 100,
  });
  assert.equal(progress({ ...p, version: 2 }, s).complete, false);
  assert.equal(progress({ ...p, units: [u, u, u] }, s).complete, false);
  assert.ok(!recommend(s, []).some((r) => r.p.id === p.id));
});
test("two tabs reject stale enrollment, submission and stale draft updates", () => {
  const f = student(),
    other = createLearning(f.db, f.s, true);
  other.read();
  f.send("enroll", p.id);
  assert.throws(() => other.apply({ type: "enroll", id: p.id }, 1));
  const a = f.send("quiz", u.id).attempts[0];
  other.read();
  const draft = f.send("draft", a.ref, { answers: answers(u.id, 3) });
  assert.equal(summarize(draft).passed, 0);
  assert.throws(() =>
    other.apply({ type: "grade", id: a.ref, answers: {} }, 1),
  );
  other.read();
  const final = check(f);
  assert.throws(() =>
    other.apply({ type: "draft", id: a.ref, answers: {} }, 1),
  );
  assert.deepEqual(other.read().state, final);
  assert.deepEqual(f.read(), final);
});
test("rapid retakes reconcile submitted and unique successes independently", () => {
  const f = student(),
    s = createLearning(f.db, f.s, true, () => 1234);
  s.read();
  s.apply({ type: "enroll", id: p.id }, 1);
  for (const n of [5, 4, 2]) {
    const attempt = s
      .apply({ type: "quiz", id: u.id }, 1)
      .state.attempts.at(-1);
    s.apply({ type: "grade", id: attempt.ref, answers: answers(u.id, n) }, 1);
  }
  const state = s.apply({ type: "quiz", id: u.id }, 1).state;
  assert.equal(new Set(state.attempts.map((x) => x.ref)).size, 4);
  assert.ok(state.attempts.every((x) => x.version === 1 && x.started === 1234));
  assert.deepEqual(outcomes(state, u.id), {
    submitted: 3,
    passed: 2,
    failed: 1,
    best: 5,
    latest: 2,
  });
  assert.equal(summarize(state).passed, 1);
});
test("activity window includes both endpoints and handles leap day", () => {
  assert.deepEqual(calendarDays(), []);
  const days = calendarDays("2028-03-01");
  assert.equal(days.length, 84);
  assert.deepEqual(days.slice(-2), ["2028-02-29", "2028-03-01"]);
  assert.equal(Date.parse(days.at(-1)) - Date.parse(days[0]), 83 * 86400000);
  const f = student();
  f.send("save", p.id);
  f.send("enroll", p.id);
  f.send("begin", lesson.id);
  assert.equal(activity(f.read()).length, 0);
  const s = f.send("complete", lesson.id);
  for (const at of [-1, Infinity, NaN, 9e15]) {
    const bad = structuredClone(s);
    bad.entries.at(-1).at = at;
    assert.equal(activity(bad).length, 0);
    assert.throws(() => replay(owner, JSON.stringify(bad.entries)));
  }
});
test("supported events reconcile with independent totals", () => {
  const f = student(),
    s = finish(f);
  assert.deepEqual(
    [
      s.enrolled.length,
      s.complete.length,
      s.attempts.length,
      s.practice.length,
      s.submissions.length,
      activity(s).length,
    ],
    [1, 6, 3, 1, 1, 11],
  );
  assert.equal(activity(f.send("submit", id, { response })).length, 12);
  assert.equal(summarize(f.read()).practice, 1);
});
test("untrusted destinations and return addresses from a different role or owner fall back", () => {
  const f = student();
  const base = "/workspace/learner/results/";
  assert.equal(
    sessionReturn(base + "demo-lin-event-2", f.s.current()),
    base + "demo-lin-event-2",
  );
  assert.equal(
    sessionReturn(base + "demo-ada-event-2", f.s.current()),
    "/workspace",
  );
  f.s.switchRole("Hunter");
  assert.equal(
    sessionReturn("/workspace/learner", f.s.current()),
    "/workspace",
  );
  for (const href of [
    "https://example.org",
    "//example.org",
    "%2F%2Fevil.invalid",
    "javascript:alert(1)",
    "file:///a",
    "/admin",
    "/workspace/learner//x",
    "/practice/%0d%0a",
    "/learn/paths/..",
    "/learn?redirect=//x",
  ])
    assert.equal(safeReturn(href), "/workspace");
});

test("corrupt draft and attempted financial events fail without workflow writes", () => {
  const f = student(),
    before = f.db.getItem(storageKey);
  f.send("enroll", p.id);
  const a = f.send("quiz", u.id).attempts[0];
  const s = f.send("draft", a.ref, { answers: answers(u.id) });
  for (const action of [
    { type: "draft", id: "missing", answers: {} },
    { type: "draft", id: a.ref, answers: { foreign: ["x"] } },
    { type: "fund", id },
    { type: "claim", id },
    { type: "settle", id },
    { type: "complete", id: "ghost" },
  ]) {
    const invalid = structuredClone(s.entries);
    invalid.at(-1).action = action;
    const raw = JSON.stringify(invalid);
    f.db.setItem(key, raw);
    assert.throws(() => f.read());
    assert.throws(() => f.service.apply(action, 1));
    assert.equal(f.db.getItem(key), raw);
    assert.equal(f.db.getItem(storageKey), before);
  }
});
test("unavailable, expired and cross-account submissions cannot change history", () => {
  const f = student();
  f.send("start", id);
  const r = f.send("submit", id, {
    response: { ...response, url: "https://example.org/demo", checked: false },
  });
  assert.equal(r.submissions[0].version, 1);
  assert.equal(r.submissions[0].met, true);
  const raw = f.db.getItem(key);
  f.s.expire();
  assert.throws(() => f.send("submit", id, { response }));
  f.enter("ada");
  f.s.switchRole("Learner");
  const other = createLearning(f.db, f.s, true);
  other.read();
  assert.throws(() => other.apply({ type: "submit", id, response }, 1));
  assert.equal(f.db.getItem(key), raw);
});
test("guest library stays separate and practice saves round trip both ways", () => {
  const f = student();
  f.db.setItem("mergebase.marketplace.v1", JSON.stringify({ saved: [id] }));
  assert.deepEqual(f.service.read().bookmarks, []);
  f.l.write({ ...f.l.read(), saved: [id, id, "practice-999"] });
  assert.deepEqual(f.service.read().bookmarks, [id]);
  f.send("save", id);
  assert.ok(!f.l.read().saved.includes(id));
  assert.ok(f.db.getItem("mergebase.marketplace.v1").includes(id));
});
test("legacy F10 settings remain private and stale publication writes fail", () => {
  const f = student();
  finish(f);
  f.s.switchRole("Hunter");
  const service = createProfiles(f.db, f.s, true);
  const pref = service.owner().preferences;
  const legacy = { ...pref.publication, passport: true };
  for (const k of ["milestones", "learning", "education"]) delete legacy[k];
  f.s.save({
    ...f.s.current().account.profile,
    visible: true,
    publication: legacy,
  });
  const fresh = createProfiles(f.db, f.s, true);
  assert.equal(fresh.lookup(slug).learning, undefined);
  assert.equal(fresh.snapshot(slug).card.learning, undefined);
  assert.equal(fresh.owner().preferences.publication.learning, false);
  assert.throws(() => service.save({ ...pref, visible: true }));
  const next = fresh.owner().preferences;
  assert.throws(() =>
    fresh.save({
      ...next,
      publication: { ...next.publication, education: "yes" },
    }),
  );
  assert.equal(fresh.owner().preferences.recruiters, false);
  f.db.setItem(key, "[]");
  assert.throws(() => fresh.save(next));
});
test("recommendations respect complete paths, actual matches and missing preferences", () => {
  const f = student();
  assert.equal(recommend(f.read(), [])[0].reason, "Explore a new topic");
  assert.equal(recommend(f.read(), ["Testing skills"])[0].p.id, "test");
  assert.ok(
    !recommend(f.read(), ["goal"]).some((x) => x.reason.endsWith("Go")),
  );
  finish(f);
  assert.ok(
    !recommend(f.read(), ["First contribution"]).some((x) => x.p.id === p.id),
  );
});

test("a replaced storage value never returns a misleading success view", () => {
  const f = student(),
    db = {
      ...f.db,
      setItem(k, v) {
        f.db.setItem(k, v);
        f.db.setItem(k, "[]");
      },
    };
  const service = createLearning(db, f.s, true);
  service.read();
  assert.throws(
    () => service.apply({ type: "enroll", id: p.id }, 1),
    /during save/,
  );
  assert.equal(service.read().state.enrolled.length, 0);
});
test("session return refuses malformed references even for matching owners", () => {
  const f = student();
  assert.equal(
    sessionReturn(
      "/workspace/learner/results/demo-lin-event-none",
      f.s.current(),
    ),
    "/workspace",
  );
});
test("an unsupported edition is retained with its answers and excluded from current evidence", () => {
  const f = student();
  f.send("enroll", p.id);
  const s = check(f);
  const archived = s.entries.map((e) => ({ ...e, version: 2 }));
  const read = replay(owner, JSON.stringify(archived));
  assert.deepEqual(read.entries, archived);
  assert.deepEqual(read.attempts, []);
  assert.equal(summarize(read).passed, 0);
  assert.deepEqual(activity(read), []);
});
