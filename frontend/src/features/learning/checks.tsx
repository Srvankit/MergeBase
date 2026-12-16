import { useState } from "react";
import { useRouter } from "next/navigation";
import type {
  Attempt,
  Challenge,
  Response,
  Unit,
} from "@/services/contracts/learning";
import { options } from "@/services/providers/mock-learning";
import { questions } from "./engine";
import { useSchool, root, Jump, Meter, Save } from "./shared";
import { ChallengeBrief } from "./brief";
export function Attempts({ list }: { list: Attempt[] }) {
  return (
    <section className="lc-box lc-stack">
      <h2>Attempt history</h2>
      {!list.some((a) => a.result) && <p>No submitted attempts yet.</p>}
      {list.map((a) => (
        <div key={a.ref}>
          <Jump
            to={
              root + (a.result ? "/results/" + a.ref : "/assessments/" + a.id)
            }
          >
            {a.id} · v{a.version} · {a.ref} ·{" "}
            {a.result
              ? a.result.pass
                ? "Passed"
                : "Review needed"
              : "In progress"}
          </Jump>
          {a.result && (
            <Meter
              label="Points"
              n={a.result.earned}
              total={a.result.possible}
            />
          )}
        </div>
      ))}
    </section>
  );
}
export function Quiz({ u }: { u: Unit }) {
  const { data, send } = useSchool(),
    router = useRouter(),
    [index, set] = useState(0),
    list = data!.state.attempts.filter((a) => a.id === u.id),
    a = list.find((x) => !x.result),
    qs = questions(u.id),
    q = qs[index];
  function move(i: number) {
    set(i);
    document.getElementById("quiz-heading")?.focus();
  }
  return (
    <>
      <section className="lc-box lc-stack">
        <small>Module check / v{u.version}</small>
        <h1 id="quiz-heading" tabIndex={-1}>
          {u.title}
        </h1>
        <p>
          Five points · provisional pass at 80% · exact selections only.
          Unanswered items earn zero. Local simulation, unlimited retakes.
        </p>
        {!data!.state.enrolled.includes(u.id.split("-")[0]!) ? (
          <Jump to={root + "/paths/" + u.id.split("-")[0]}>Enroll first</Jump>
        ) : !a ? (
          <button
            className="action"
            data-look="primary"
            onClick={() => send({ type: "quiz", id: u.id })}
          >
            {list.length ? "Retake assessment" : "Start assessment"}
          </button>
        ) : (
          <>
            <Meter
              label="Answered"
              n={qs.filter((x) => a.answers[x.id]?.length).length}
              total={qs.length}
            />
            <div className="row">
              {qs.map((x, i) => (
                <button
                  className="action"
                  data-look="outline"
                  key={x.id}
                  aria-label={
                    "Question " +
                    (i + 1) +
                    (a.answers[x.id]?.length ? ", answered" : ", unanswered")
                  }
                  aria-current={index === i ? "step" : undefined}
                  onClick={() => move(i)}
                >
                  {i + 1} {a.answers[x.id]?.length ? "✓" : "–"}
                </button>
              ))}
            </div>
            {q ? (
              <fieldset key={q.id} className="lc-stack lc-enter">
                <legend className="mb-3">
                  {index + 1}. {q.prompt}
                </legend>
                {q.options.map((v) => {
                  const values = a.answers[q.id] ?? [],
                    checked = values.includes(v);
                  return (
                    <label className="lc-choice" key={v}>
                      <input
                        type={q.kind === "multiple" ? "checkbox" : "radio"}
                        name={q.id}
                        checked={checked}
                        onChange={() =>
                          send({
                            type: "draft",
                            id: a.ref,
                            answers: {
                              ...a.answers,
                              [q.id]:
                                q.kind !== "multiple"
                                  ? [v]
                                  : checked
                                    ? values.filter((x) => x !== v)
                                    : [...values, v],
                            },
                          })
                        }
                      />
                      {v}
                    </label>
                  );
                })}
              </fieldset>
            ) : (
              <div className="lc-stack">
                <h2>Review answers</h2>
                {qs.map((x) => (
                  <p key={x.id}>
                    {x.prompt} — {a.answers[x.id]?.join(" / ") || "Unanswered"}
                  </p>
                ))}
              </div>
            )}
            <div className="row">
              {index > 0 && (
                <button
                  className="action"
                  data-look="outline"
                  onClick={() => move(index - 1)}
                >
                  Previous
                </button>
              )}
              {q ? (
                <button
                  className="action"
                  data-look="primary"
                  onClick={() => move(index + 1)}
                >
                  {index === qs.length - 1 ? "Review answers" : "Next question"}
                </button>
              ) : (
                <button
                  className="action"
                  data-look="primary"
                  onClick={() => {
                    if (send({ type: "grade", id: a.ref, answers: a.answers }))
                      router.push(root + "/results/" + a.ref);
                  }}
                >
                  Confirm submission
                </button>
              )}
            </div>
          </>
        )}
      </section>
      <Attempts list={list} />
    </>
  );
}
export function Result({ a }: { a: Attempt }) {
  const { data } = useSchool(),
    r = a.result!,
    qs = questions(a.id);
  return (
    <>
      <section className="lc-hero">
        <div className="lc-stack">
          <small>
            Simulated assessment / v{a.version} / {a.ref}
          </small>
          <h1>{r.pass ? "Assessment passed" : "Review needed"}</h1>
          <Meter label="Points" n={r.earned} total={r.possible} />
          <Jump to={root + "/assessments/" + a.id}>
            Review attempts or retake
          </Jump>
        </div>
        <CircuitScore n={r.earned} total={r.possible} />
      </section>
      {r.details.map((d, i) => (
        <section key={d.id} className="lc-box lc-stack">
          <small>
            {d.correct ? "Correct" : "Revise"} · {i + 1}
          </small>
          <h2>{qs[i]!.prompt}</h2>
          <p>Your selection · {a.answers[d.id]?.join(", ") || "Unanswered"}</p>
          <strong>Expected · {d.expected.join(", ")}</strong>
          <p>{d.why}</p>
          <Jump to={root + "/lessons/" + qs[i]!.lesson}>Review lesson</Jump>
        </section>
      ))}
      <Attempts list={data!.state.attempts.filter((x) => x.id === a.id)} />
    </>
  );
}
function CircuitScore({ n, total }: { n: number; total: number }) {
  return (
    <svg className="lc-circuit" viewBox="0 0 200 180" aria-hidden="true">
      <circle
        cx="100"
        cy="90"
        r="72"
        fill="none"
        stroke="var(--border)"
        strokeWidth="8"
      />
      <circle
        cx="100"
        cy="90"
        r="72"
        pathLength="100"
        transform="rotate(-90 100 90)"
        strokeDasharray={(100 * n) / total + " 100"}
        fill="none"
        stroke="currentColor"
        strokeWidth="8"
      />
      <text
        x="100"
        y="99"
        textAnchor="middle"
        fontSize="28"
        fill="currentColor"
      >
        {(100 * n) / total}%
      </text>
    </svg>
  );
}
export function Workshop({ c }: { c: Challenge }) {
  const { data, send } = useSchool(),
    s = data!.state,
    started = s.practice.includes(c.id),
    list = s.submissions.filter((x) => x.id === c.id),
    last = list.at(-1);
  const [r, set] = useState<Response>(
    last?.response ?? {
      notes: "",
      sample: "",
      url: "",
      checked: false,
      choice: "",
    },
  );
  return (
    <>
      <section className="lc-box lc-stack">
        <small>
          {c.track} / {c.difficulty} · v{c.version} · {c.hours}h estimate
        </small>
        <h1>{c.title}</h1>
        <p>
          {c.objective} · {c.tech.join(" / ")}
        </p>
        <ChallengeBrief id={c.id} />
        <div className="row">
          <Save id={c.id} />
          <Jump to={"/practice/" + c.id}>Marketplace detail</Jump>
        </div>
        {!started ? (
          <button
            className="action"
            data-look="primary"
            onClick={() => send({ type: "start", id: c.id })}
          >
            Start practice
          </button>
        ) : (
          <form
            className="lc-stack lc-enter"
            onSubmit={(e) => {
              e.preventDefault();
              if (send({ type: "submit", id: c.id, response: r }))
                requestAnimationFrame(() =>
                  document.getElementById("feedback")?.focus(),
                );
            }}
          >
            <h2>{last ? "Revise submission" : "In progress"}</h2>
            <label>
              Expected and observed behavior
              <textarea
                required
                maxLength={1600}
                value={r.notes}
                onChange={(e) => set({ ...r, notes: e.target.value })}
              />
            </label>
            <label>
              Static example (optional, never run)
              <textarea
                maxLength={3000}
                value={r.sample}
                onChange={(e) => set({ ...r, sample: e.target.value })}
              />
            </label>
            <label>
              Optional HTTPS reference (unverified)
              <input
                type="url"
                maxLength={500}
                value={r.url}
                onChange={(e) => set({ ...r, url: e.target.value })}
              />
            </label>
            <label className="lc-choice">
              <input
                type="checkbox"
                checked={r.checked}
                onChange={(e) => set({ ...r, checked: e.target.checked })}
              />
              I included a control case · self-report only
            </label>
            <label>
              Diagnostic check · choose the stronger observation
              <select
                value={r.choice}
                onChange={(e) => set({ ...r, choice: e.target.value })}
              >
                <option value="">Skip check · unassessed</option>
                {options(c.id).map((x, i) => (
                  <option key={x} value={i ? "b" : "a"}>
                    {x}
                  </option>
                ))}
              </select>
            </label>
            <button className="action" data-look="primary">
              {last ? "Submit revision" : "Submit practice"}
            </button>
          </form>
        )}
      </section>
      {last && (
        <section className="lc-box lc-stack" id="feedback" tabIndex={-1}>
          <h2>Submission history</h2>
          {list
            .slice()
            .reverse()
            .map((x) => (
              <details open={x === last} key={x.ref}>
                <summary>
                  {x.ref} ·{" "}
                  {x.met
                    ? "Practice check completed"
                    : x.response.choice
                      ? "Try another observation"
                      : "Unassessed submission"}
                </summary>
                <small>
                  v{x.version} · {new Date(x.at).toISOString()}{" "}
                  {x.previous && " · Revises " + x.previous}
                </small>
                <p>
                  Simulated feedback ·{" "}
                  {x.response.choice
                    ? c.signal +
                      ". This directly observes the failure described above."
                    : "Select a diagnostic observation to complete the check."}{" "}
                  Notes and code remain unassessed.
                </p>
                <p>{x.response.notes}</p>
                <p>
                  Control case ·{" "}
                  {x.response.checked ? "Self-reported" : "Not reported"}
                </p>
                {x.response.url && (
                  <p>Unverified reference · {x.response.url}</p>
                )}
                <pre>{x.response.sample}</pre>
              </details>
            ))}
        </section>
      )}
    </>
  );
}
