import Link from "next/link";
import { useState } from "react";
import { catalogue, moduleProgress, progress, pathFor } from "./engine";
import { Hero, Jump, Save, root, useSchool, Meter, Roadmap } from "./shared";
import type { Lesson, Unit } from "@/services/contracts/learning";
const { paths, challenges } = catalogue;
export function Explore({
  practice = false,
  home = false,
}: {
  practice?: boolean;
  home?: boolean;
}) {
  const { privatePage, data } = useSchool(),
    [query, q] = useState(""),
    [topic, t] = useState(""),
    [level, l] = useState(""),
    [sort, order] = useState("");
  const items = practice
    ? challenges.map((c) => ({
        ...c,
        topics: [c.track, ...c.tech],
        goal: c.scenario,
        href: (privatePage ? root : "") + "/practice/" + c.id,
      }))
    : paths.map((p) => ({
        ...p,
        href: (privatePage ? root : "/learn") + "/paths/" + p.id,
      }));
  const matches = items
    .filter(
      (x) =>
        (!topic || x.topics.includes(topic)) &&
        (!level || x.difficulty === level) &&
        [x.title, ...x.topics, x.goal]
          .join(" ")
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    )
    .sort((a, b) => (sort ? a.title.localeCompare(b.title) : 0));
  return (
    <>
      {practice ? (
        <Hero
          practice
          tag="Practice Arena / 20 local exercises"
          title="Trace a failure. Test a fix."
        >
          <p>
            Practice exercise — no financial reward. Inspect fictional
            scenarios, submit a response and test your choice of diagnostic
            signal.
          </p>
          <Jump to="/marketplace?category=practice">Marketplace inventory</Jump>
        </Hero>
      ) : home ? (
        <Hero
          title="Learn by contributing."
          tag="Learning Centre / Field guides 01—08"
        >
          <p>
            From a first issue to a reviewable patch. Trace a real engineering
            decision through a lesson, a knowledge check and an unpaid exercise.
          </p>
          <div className="row">
            <Jump primary to="/learn/catalogue">
              Explore catalogue
            </Jump>
            <Jump to={root}>Learner dashboard</Jump>
          </div>
        </Hero>
      ) : (
        <h1>Learning paths</h1>
      )}
      {!home && (
        <div className="lc-filters">
          <label>
            Search
            <input
              type="search"
              value={query}
              onChange={(e) => q(e.target.value)}
            />
          </label>
          <label>
            Skill
            <select value={topic} onChange={(e) => t(e.target.value)}>
              <option value="">All skills</option>
              {[...new Set(items.flatMap((x) => x.topics))].sort().map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Difficulty
            <select value={level} onChange={(e) => l(e.target.value)}>
              <option value="">All levels</option>
              {[...new Set(items.map((x) => x.difficulty))].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            Sort
            <select value={sort} onChange={(e) => order(e.target.value)}>
              <option value="">Featured</option>
              <option>Title</option>
            </select>
          </label>
        </div>
      )}
      <div className="row">
        <h2>
          {home
            ? "Start here"
            : practice
              ? "Challenge library"
              : "Path library"}
        </h2>
        <small role="status">
          {home ? "Beginner selection" : matches.length + " results"}
        </small>
      </div>
      <div className="lc-grid">
        {matches.slice(0, home ? 2 : undefined).map((x, i) => (
          <article key={x.id} className="lc-box lc-stack">
            <small>
              {String(i + 1).padStart(2, "0")} / {x.difficulty} ·{" "}
              {"hours" in x
                ? x.hours + "h estimate · unpaid"
                : "3 modules / 6 lessons"}
            </small>
            <h3>
              <Link href={x.href}>{x.title} ↗</Link>
            </h3>
            <p>{x.goal}</p>
            {"hours" in x && (
              <Link href={"/learn/paths/" + x.path}>
                Prepare · {paths.find((p) => p.id === x.path)?.title}
              </Link>
            )}
            <small>{x.topics.join(" · ")}</small>
            {data &&
              ("units" in x ? (
                <Meter
                  label="Progress"
                  n={progress(x, data.state).done}
                  total={progress(x, data.state).total}
                />
              ) : (
                <strong>
                  {data.state.submissions.some((s) => s.id === x.id && s.met)
                    ? "Check complete"
                    : data.state.practice.includes(x.id)
                      ? "Started"
                      : "Available"}
                </strong>
              ))}
            <Save id={x.id} />
          </article>
        ))}
      </div>
      {!matches.length && (
        <p>No matches. Try another skill or clear the search.</p>
      )}
      {home && (
        <>
          <Roadmap p={paths[0]!} />
          <div className="lc-grid">
            <section className="lc-box lc-stack">
              <h2>Practice Arena</h2>
              <p>
                Debug a missing header or design a keyboard test. Practice is
                unpaid.
              </p>
              <Jump to="/practice">Try an exercise</Jump>
            </section>
            <section className="lc-box lc-stack">
              <h2>Prepare for a contribution</h2>
              <p>
                Compare learning evidence with requirements. Preparation never
                determines paid eligibility.
              </p>
              <Jump to="/marketplace?category=discover">Discover issues</Jump>
            </section>
          </div>
        </>
      )}
    </>
  );
}
export function Module({ u }: { u: Unit }) {
  const { data, privatePage } = useSchool(),
    p = pathFor(u.id)!,
    prefix = privatePage ? root : "/learn",
    m = data && moduleProgress(u, data.state);
  return (
    <section className="lc-box lc-stack">
      <small>Module / {u.id} · ~20 min estimate</small>
      <h1>{u.title}</h1>
      <p>
        {p.goal} · {p.topics.join(" / ")}
      </p>
      <Link href={prefix + "/paths/" + p.id}>
        Suggested sequence · {p.title}
      </Link>
      <Save id={u.id} />
      {m && (
        <Meter
          n={m.steps}
          total={m.total}
          label={m.complete ? "Completed module" : "Required steps"}
        />
      )}
      {u.lessons.map((l) => (
        <div key={l.id}>
          <Jump to={prefix + "/lessons/" + l.id}>{l.title}</Jump>
          <p>{l.exercise}</p>
        </div>
      ))}
      <p>
        Complete both lessons and pass the knowledge check. Practice is
        optional.
      </p>
      <div className="row">
        <Jump primary to={root + "/assessments/" + u.id}>
          Module assessment
        </Jump>
        <Jump to={"/practice/" + p.practice}>Related practice</Jump>
      </div>
    </section>
  );
}
export function Reader({ lesson: l }: { lesson: Lesson }) {
  const { privatePage, data, send } = useSchool(),
    s = data?.state,
    p = pathFor(l.id)!,
    ls = p.units.flatMap((u) => u.lessons),
    i = ls.indexOf(l),
    u = p.units.find((x) => x.lessons.includes(l))!,
    prefix = privatePage ? root : "/learn",
    [message, set] = useState("");
  return (
    <article className="lc-box lc-stack lc-reader">
      <small>
        {p.title} / {i + 1} of 6 · v{l.version}
      </small>
      <h1>{l.title}</h1>
      <nav className="row">
        <a href="#concept">Concept</a>
        <a href="#example">Example</a>
        <a href="#exercise">Exercise</a>
      </nav>
      <Save id={l.id} />
      <h2 id="concept">Key concept</h2>
      <p>{l.concept}</p>
      <div className="lc-flow">
        <span>{u.title}</span>→<span>{l.choice}</span>
      </div>
      <h2 id="example">Static example</h2>
      <pre>
        <code>{l.example}</code>
      </pre>
      <button
        className="action"
        data-look="outline"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(l.example);
            set("Copied example");
          } catch {
            set("Select the example above to copy manually.");
          }
        }}
      >
        Copy example
      </button>
      <span role="status">{message}</span>
      <h2 id="exercise">Try it yourself</h2>
      <p>{l.exercise}</p>
      <details>
        <summary>Common pitfall</summary>
        <p>
          {l.trap}. Revisit the example and explain why this would weaken the
          result.
        </p>
      </details>
      {!s?.enrolled.includes(p.id) ? (
        <Jump primary to={root + "/paths/" + p.id}>
          Enroll to track progress
        </Jump>
      ) : s.complete.includes(l.id) ? (
        <strong>
          Self-reported completed ·{" "}
          {moduleProgress(u, s).passed
            ? "assessment passed"
            : "assessment pending"}
        </strong>
      ) : (
        <div className="row">
          {!s.started.includes(l.id) ? (
            <button
              className="action"
              data-look="outline"
              onClick={() => send({ type: "begin", id: l.id })}
            >
              Start lesson
            </button>
          ) : (
            <strong>In progress</strong>
          )}
          <button
            className="action"
            data-look="primary"
            onClick={() => send({ type: "complete", id: l.id })}
          >
            Mark lesson complete
          </button>
        </div>
      )}
      <div className="row">
        {i > 0 && (
          <Jump to={prefix + "/lessons/" + ls[i - 1]!.id}>Previous lesson</Jump>
        )}
        {ls[i + 1] && (
          <Jump to={prefix + "/lessons/" + ls[i + 1]!.id}>Next lesson</Jump>
        )}
        <Jump to={prefix + "/modules/" + u.id}>Module overview</Jump>
        <Jump to={root + "/assessments/" + u.id}>Knowledge check</Jump>
      </div>
      {p.id === "git" && <a href="https://git-scm.com/docs">Git reference ↗</a>}
      {p.id === "ui" && (
        <a href="https://www.w3.org/WAI/ARIA/apg/">WAI patterns ↗</a>
      )}
    </article>
  );
}
