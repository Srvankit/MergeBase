import {
  edition,
  LearningError,
  type State,
  type Question,
  type Answers,
  type Result,
  type Unit,
  type Path,
  type LearningSummary,
  type LearningCatalogue,
} from "../../services/contracts/learning.ts";
import { cases, variant } from "../../mocks/learning-cases.ts";
import { paths, challenges } from "../../mocks/studio-learning.ts";
export const units = paths.flatMap((p) => p.units);
export const lessons = units.flatMap((u) => u.lessons);
export const catalogue: LearningCatalogue = {
  paths,
  units,
  lessons,
  challenges,
};
export const resources = [...paths, ...units, ...lessons];
export function fail(
  reason = "Learning record unavailable. Reload and check your workspace.",
): never {
  throw new LearningError(reason);
}
export function pathFor(id: string) {
  return paths.find(
    (p) =>
      p.id === id ||
      p.units.some((u) => u.id === id || u.lessons.some((l) => l.id === id)),
  );
}
function assessment(id: string) {
  const u = units.find((u) => u.id === id);
  if (
    !u ||
    u.version !== edition ||
    u.lessons.some((l) => l.version !== edition) ||
    u.lessons.length !== 2 ||
    !cases[id] ||
    variant[id] === undefined
  )
    return [];
  const [a, b] = [u.lessons[0]!, u.lessons[1]!],
    [scenario, wrong, right] = cases[id]!,
    position = variant[id],
    positive = position % 2 === 1;
  return [
    {
      prompt: "Which approach fits “" + a.title + "”?",
      options: [a.choice, a.trap],
      expected: [a.choice],
      kind: "single" as const,
      lesson: a.id,
    },
    {
      prompt: "Is this good advice? " + (positive ? b.choice : b.trap),
      options: ["True", "False"],
      expected: [positive ? "True" : "False"],
      kind: "boolean" as const,
      lesson: b.id,
    },
    {
      prompt: "Select both practices supported by this module.",
      options: [b.choice, a.trap, b.trap, a.choice],
      expected: [a.choice, b.choice],
      kind: "multiple" as const,
      lesson: a.id,
    },
    {
      prompt: scenario,
      options: [wrong, right],
      expected: [right],
      kind: "single" as const,
      lesson: a.id,
    },
    {
      prompt: "For this exercise, choose the stronger approach. " + b.exercise,
      options: [b.trap, b.choice],
      expected: [b.choice],
      kind: "single" as const,
      lesson: b.id,
    },
  ].map((q, i) => ({
    ...q,
    options:
      q.kind === "boolean"
        ? q.options
        : q.options
            .slice(position % q.options.length)
            .concat(q.options.slice(0, position % q.options.length)),
    id: id + "-q" + (i + 1),
    points: 1,
  }));
}
export function questions(id: string): Question[] {
  return assessment(id).map(
    ({ id, prompt, kind, options, points, lesson }) => ({
      id,
      prompt,
      kind,
      options,
      points,
      lesson,
    }),
  );
}
export function passes(earned: number, total: number) {
  return (
    Number.isSafeInteger(earned) &&
    Number.isSafeInteger(total) &&
    total > 0 &&
    earned >= 0 &&
    earned <= total &&
    earned * 100 >= total * 80
  );
}
export function grade(id: string, answers: Answers, version: number): Result {
  const qs = assessment(id);
  if (
    version !== edition ||
    qs.length !== 5 ||
    new Set(qs.map((q) => q.id)).size !== qs.length ||
    qs.some(
      (q) =>
        q.points !== 1 ||
        new Set(q.options).size !== q.options.length ||
        q.expected.some((v) => !q.options.includes(v)),
    ) ||
    !answers ||
    Object.getPrototypeOf(answers) !== Object.prototype ||
    typeof answers !== "object" ||
    Array.isArray(answers) ||
    Object.keys(answers).some((k) => !qs.some((q) => q.id === k))
  )
    return fail("Invalid assessment or question.");
  let earned = 0;
  const details = qs.map((q, i) => {
    const input = Object.hasOwn(answers, q.id) ? answers[q.id]! : [];
    if (
      !Array.isArray(input) ||
      Object.keys(input).length !== input.length ||
      new Set(input).size !== input.length ||
      input.some((v) => !q.options.includes(v)) ||
      (q.kind !== "multiple" && input.length > 1)
    )
      return fail("Invalid answer.");
    const expected = q.expected;
    const correct =
      input.length === expected.length &&
      expected.every((v) => input.includes(v));
    if (correct) earned += q.points;
    return {
      id: q.id,
      correct,
      expected,
      why:
        i === 2 || i === 3
          ? units
              .find((u) => u.id === id)!
              .lessons.map((l) => l.concept)
              .join(" ")
          : lessons.find((l) => l.id === q.lesson)!.concept,
    };
  });
  const possible = qs.reduce((sum, q) => sum + q.points, 0);
  return { earned, possible, pass: passes(earned, possible), details };
}
export function outcomes(s: State, id?: string) {
  const scores = s.attempts.flatMap((a) =>
    a.result && (!id || id === a.id) ? [a.result] : [],
  );
  const passed = scores.filter((r) => r.pass).length;
  return {
    submitted: scores.length,
    passed,
    failed: scores.length - passed,
    latest: scores.at(-1)?.earned,
    best: scores.length
      ? scores.reduce((best, r) => Math.max(best, r.earned), 0)
      : undefined,
  };
}
export function moduleProgress(u: Unit, s: State) {
  const valid = units.find((x) => x.id === u.id);
  const done = u.lessons.filter(
    (l) => l.version === edition && s.complete.includes(l.id),
  ).length;
  const passed = s.attempts.some((a) => a.id === u.id && a.result?.pass);
  const total = u.lessons.length + 1;
  const complete =
    !!valid &&
    valid.version === u.version &&
    u.lessons.length > 0 &&
    valid.lessons.length === u.lessons.length &&
    u.lessons.every((l, i) => l.id === valid.lessons[i]?.id) &&
    done === u.lessons.length &&
    passed;
  return { done, passed, total, complete, steps: done + Number(passed) };
}
export function progress(p: Path, s: State) {
  const modules = p.units.map((u) => moduleProgress(u, s)),
    done = modules.reduce((n, m) => n + m.steps, 0),
    total = modules.reduce((n, m) => n + m.total, 0);
  const complete =
    p.version === edition &&
    s.enrolled.includes(p.id) &&
    modules.length > 0 &&
    modules.every((m) => m.complete) &&
    paths.some(
      (x) =>
        x.id === p.id &&
        x.units.length === p.units.length &&
        x.units.every((u, i) => p.units[i]?.id === u.id),
    );
  return {
    done,
    total,
    complete,
    percent: complete
      ? 100
      : Math.min(99, Math.floor((100 * done) / (total || 1))),
  };
}
export function summarize(s: State): LearningSummary {
  return {
    version: edition,
    paths: paths.filter((p) => progress(p, s).complete).map((p) => p.title),
    modules: units.filter((u) => moduleProgress(u, s).complete).length,
    passed: new Set(s.attempts.filter((a) => a.result?.pass).map((a) => a.id))
      .size,
    practice: new Set(s.submissions.filter((x) => x.met).map((x) => x.id)).size,
  };
}
export function awards(s: State) {
  const summary = summarize(s);
  return [
    ["First lesson", s.complete[0]],
    ["Module complete", units.find((u) => moduleProgress(u, s).complete)?.id],
    ["Assessment passed", s.attempts.find((a) => a.result?.pass)?.ref],
    ["Path complete", summary.paths[0]],
    ["First practice check", s.submissions.find((x) => x.met)?.ref],
    [
      "Three practice checks",
      summary.practice >= 3
        ? [...new Set(s.submissions.filter((x) => x.met).map((x) => x.id))]
            .slice(0, 3)
            .join(", ")
        : undefined,
    ],
  ].map(([name, ref]) => ({ name: name!, ref }));
}
export function calendarDays(end?: string) {
  if (!end || !Number.isFinite(Date.parse(end))) return [];
  return Array.from({ length: 84 }, (_, i) =>
    new Date(Date.parse(end) - (83 - i) * 86400000).toISOString().slice(0, 10),
  );
}
export function activity(s: State) {
  const seen = new Set<string>();
  return s.entries
    .filter((e) => {
      if (
        e.version !== edition ||
        !Number.isSafeInteger(e.at) ||
        e.at < 0 ||
        e.at > 253402300799999 ||
        !["complete", "grade", "start", "submit"].includes(e.action.type) ||
        seen.has(e.ref)
      )
        return false;
      seen.add(e.ref);
      return true;
    })
    .map((e) => ({
      ref: e.ref,
      day: new Date(e.at).toISOString().slice(0, 10),
      label: e.action.type + " · " + e.action.id,
    }));
}
export function recommend(s: State, preferences: string[]) {
  return paths
    .map((p) => {
      const match = p.topics.filter((t) =>
          preferences.some(
            (x) =>
              x.toLowerCase().includes(t.toLowerCase()) &&
              (t.length > 2 || x.toLowerCase() === t.toLowerCase()),
          ),
        ),
        active = s.enrolled.includes(p.id);
      return {
        p,
        rank: progress(p, s).complete ? -1 : active ? 100 : match.length,
        reason: active
          ? "Continue your enrolled path"
          : match.length
            ? "Matches your preferences · " + match.join(", ")
            : "Explore a new topic",
      };
    })
    .filter((x) => x.rank >= 0)
    .sort((a, b) => b.rank - a.rank);
}
