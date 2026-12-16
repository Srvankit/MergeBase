import { useState } from "react";
import Link from "next/link";
import {
  catalogue,
  activity,
  calendarDays,
  outcomes,
  summarize,
  awards,
  recommend,
  resources,
  progress,
} from "./engine";
import {
  useSchool,
  Jump,
  root,
  Hero,
  Meter,
  Roadmap,
  Save,
  next,
} from "./shared";
import { Attempts } from "./checks";
import { detailPath } from "@/services/contracts/workflows";
const { paths, units, challenges } = catalogue;
export function Skills({ ready = false }: { ready?: boolean }) {
  const { data, profile } = useSchool(),
    [selected, set] = useState(paths[0]!),
    s = data?.state;
  const context = data?.opportunities
    .filter((o) => o.tech.some((t) => selected.topics.includes(t)))
    .slice(0, 3);
  return (
    <>
      <h1>{ready ? "Contribution readiness" : "Skill explorer"}</h1>
      <p>
        Inspect a topic to compare preparation with the module requirements.
        Missing evidence does not imply missing skill. This preview cannot
        change eligibility.
      </p>
      <div className="lc-grid">
        <div className="lc-box lc-tree">
          {paths.map((p) => (
            <button
              key={p.id}
              aria-pressed={p === selected}
              onClick={() => set(p)}
            >
              {p.title}
            </button>
          ))}
        </div>
        <section className="lc-box lc-stack" key={selected.id}>
          <small>Topic context / {selected.topics.join(" · ")}</small>
          <h2>{selected.title}</h2>
          {data && s && (
            <>
              <p>
                Self-reported · {profile?.skills.join(", ") || "None"}
                <br />
                Contribution-backed observations ·{" "}
                {data.skills.join(", ") || "Evidence not available"}
              </p>
              {selected.units.map((u) => (
                <div key={u.id}>
                  <Link href={root + "/modules/" + u.id}>{u.title} ↗</Link>
                  <Meter
                    label="Reported lessons"
                    n={
                      u.lessons.filter((l) => s.complete.includes(l.id)).length
                    }
                    total={u.lessons.length}
                  />
                  <p>
                    {s.attempts.some((a) => a.id === u.id && a.result?.pass)
                      ? "Simulated check passed"
                      : "Suggested preparation · module check"}
                  </p>
                </div>
              ))}
              <p>
                Related practice ·{" "}
                {s.submissions.some(
                  (x) =>
                    (x.id === selected.practice ||
                      challenges.some(
                        (c) => c.path === selected.id && c.id === x.id,
                      )) &&
                    x.met,
                )
                  ? "Diagnostic check completed"
                  : "Evidence not available"}
              </p>
            </>
          )}
          <Jump to={(data ? root : "/learn") + "/paths/" + selected.id}>
            Explore modules
          </Jump>
          <Jump to={"/practice/" + selected.practice}>Related exercise</Jump>
        </section>
      </div>
      {data && (
        <section className="lc-box lc-stack">
          <h2>Marketplace connections</h2>
          <p>
            Technology context only. Check requirements and eligibility
            separately. No claims are made here.
          </p>
          {context?.length ? (
            context.map((o) => (
              <Link key={o.id} href={detailPath(o)}>
                {o.kind} · {o.title} · {o.tech.join(" / ")}{" "}
                {"requirements" in o && o.requirements}
              </Link>
            ))
          ) : (
            <p>No matching opportunity evidence.</p>
          )}
        </section>
      )}
    </>
  );
}
export function Saved() {
  const { data } = useSchool(),
    [filter, set] = useState("All");
  const items = [...resources, ...challenges]
    .filter(
      (r) => data!.state.saved.includes(r.id) || data!.bookmarks.includes(r.id),
    )
    .map((r) => ({
      r,
      type:
        "units" in r
          ? "paths"
          : "lessons" in r
            ? "modules"
            : "scenario" in r
              ? "practice"
              : "lessons",
    }))
    .filter((x) => filter === "All" || filter === x.type);
  return (
    <>
      <h1>Saved resources</h1>
      <label>
        Resource type
        <select value={filter} onChange={(e) => set(e.target.value)}>
          {["All", "paths", "modules", "lessons", "practice"].map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      {items.map(({ r, type }) => (
        <div className="lc-box row" key={r.id}>
          <Jump to={root + "/" + type + "/" + r.id}>{r.title}</Jump>
          <Save id={r.id} />
        </div>
      ))}
      {!items.length && <p>No saved resources in this selection.</p>}
    </>
  );
}
export function Insights({ page }: { page: string }) {
  const { data, profile } = useSchool(),
    s = data!.state,
    stats = summarize(s),
    events = activity(s),
    badges = awards(s),
    suggest = recommend(s, [
      ...profile!.objectives,
      ...profile!.skills,
      ...profile!.interests,
      ...Object.values(profile!.answers),
    ]),
    p = suggest[0]?.p ?? paths[0]!,
    enrolled = s.enrolled.includes(p.id);
  const totals = outcomes(s),
    end = events.at(-1)?.day,
    [day, set] = useState(end);
  const days = calendarDays(end);
  if (page === "achievements")
    return (
      <>
        <h1>Learning achievements</h1>
        <p>Provisional local previews · no credential or reputation bonus</p>
        <Meter
          n={badges.filter((x) => x.ref).length}
          total={badges.length}
          label="Eligible previews"
        />
        <div className="lc-grid">
          {badges.map((b) => (
            <details className="lc-box" key={b.name}>
              <summary>
                {b.name} · {b.ref ? "Eligible" : "Locked"}
              </summary>
              <p>
                {b.ref
                  ? "Supporting evidence · " + b.ref
                  : "Complete the named activity to reveal supporting evidence."}
              </p>
            </details>
          ))}
        </div>
      </>
    );
  if (page === "assessments")
    return (
      <>
        <h1>Assessments</h1>
        <Attempts list={s.attempts} />
        <div className="lc-grid">
          {units.map((u) => (
            <Jump key={u.id} to={root + "/assessments/" + u.id}>
              {u.title}
            </Jump>
          ))}
        </div>
      </>
    );
  return (
    <>
      {page === "progress" ? (
        <h1>Learning analytics</h1>
      ) : (
        <Hero
          tag={"Learner / " + (profile!.experience || "Local workspace")}
          title={"Welcome, " + profile!.name.split(" ")[0] + "."}
        >
          <p>
            {!s.enrolled.length
              ? "Your learning record starts here. Choose a path to begin."
              : suggest.length
                ? suggest[0]!.reason
                : "All paths completed."}
          </p>
          <h2>{p.title}</h2>
          <small>{p.topics.join(" / ")}</small>
          <Jump primary to={root + (enrolled ? next(p, s) : "/paths/" + p.id)}>
            {!suggest.length
              ? "View progress"
              : enrolled
                ? "Continue learning"
                : "Explore path"}
          </Jump>
        </Hero>
      )}
      <div className="lc-metrics">
        {[
          [s.enrolled.length, "Enrolled"],
          [s.complete.length, "Lessons"],
          [stats.modules, "Modules"],
          [stats.paths.length, "Paths complete"],
          [stats.passed, "Checks passed"],
          [stats.practice, "Practice checks"],
        ].map(([n, label]) => (
          <div key={label}>
            <strong>{n}</strong>
            <small>{label}</small>
          </div>
        ))}
      </div>
      {page !== "progress" && <Roadmap p={p} />}
      <div className="lc-grid lc-bento">
        <section className="lc-box lc-stack">
          <h2>Learning activity</h2>
          {end ? (
            <>
              <p>
                84 UTC days ending {end} · lessons, assessment submissions,
                practice starts and responses
              </p>
              <div className="lc-days">
                {days.map((d) => {
                  const n = events.filter((e) => e.day === d).length;
                  return (
                    <button
                      key={d}
                      aria-label={d + " · " + n + " events"}
                      aria-pressed={day === d}
                      onClick={() => set(d)}
                    >
                      {n || "·"}
                    </button>
                  );
                })}
              </div>
              <small>{day}</small>
              {events
                .filter((e) => e.day === day)
                .map((e) => (
                  <p key={e.ref}>{e.label}</p>
                ))}
            </>
          ) : (
            <p>No activity yet. Reading alone never marks lessons complete.</p>
          )}
        </section>
        <section className="lc-box lc-stack">
          <h2>Path progress</h2>
          {!s.enrolled.length && <p>No enrolled paths yet.</p>}
          {paths
            .filter((x) => s.enrolled.includes(x.id))
            .map((x) => (
              <Link key={x.id} href={root + "/paths/" + x.id}>
                <Meter
                  label={x.title + " · " + progress(x, s).percent + "%"}
                  n={progress(x, s).done}
                  total={progress(x, s).total}
                />
              </Link>
            ))}
          <h3>Practice participation</h3>
          <Meter
            label="Started"
            n={s.practice.length}
            total={challenges.length}
          />
          <Meter
            label="Submitted"
            n={new Set(s.submissions.map((x) => x.id)).size}
            total={challenges.length}
          />
          {s.practice.map((id) => (
            <Link key={id} href={root + "/practice/" + id}>
              {id} · {s.submissions.filter((x) => x.id === id).length}{" "}
              submissions
            </Link>
          ))}
        </section>
        <section className="lc-box lc-stack">
          <h2>Recommended paths</h2>
          {suggest.slice(0, 3).map((x) => (
            <div key={x.p.id}>
              <Link href={root + "/paths/" + x.p.id}>{x.p.title} ↗</Link>
              <p>{x.reason}</p>
            </div>
          ))}
          <Jump to={root + "/saved"}>
            Saved · {s.saved.length + data!.bookmarks.length}
          </Jump>
        </section>
        <section className="lc-box lc-stack">
          <h2>Contribution readiness</h2>
          <p>
            {stats.modules} completed modules ·{" "}
            {badges.filter((b) => b.ref).length} previews. No automatic
            qualification.
          </p>
          <Jump to={root + "/readiness"}>Compare skill evidence</Jump>
          <small>Marketplace suggestions / context only</small>
          {data!.opportunities
            .filter((o) =>
              o.tech.some((t) => [...p.topics, ...profile!.skills].includes(t)),
            )
            .slice(0, 2)
            .map((o) => (
              <Link key={o.id} href={detailPath(o)}>
                {o.kind} · {o.title} ↗
              </Link>
            ))}
        </section>
      </div>
      <p>
        Submitted attempts · {totals.submitted} total · {totals.passed} passed ·{" "}
        {totals.failed} failed. Checks passed counts distinct modules.
      </p>
      {units.map((u) => {
        const results = outcomes(s, u.id);
        return results.submitted ? (
          <p key={u.id}>
            {u.title} · Latest {results.latest}/5 · Best {results.best}
            /5
          </p>
        ) : null;
      })}
      <Attempts list={s.attempts} />
      {s.entries
        .filter((e) => e.version !== 1)
        .map((e) => (
          <p key={e.ref}>
            Archived v{e.version} · {e.action.id} · excluded from current
            progress
          </p>
        ))}
      <p>
        Private by default. Switch to Hunter in Workspace to manage profile and
        passport learning visibility.
      </p>
    </>
  );
}
