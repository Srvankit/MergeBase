import { createContext, useContext } from "react";
import Link from "next/link";
import { Bookmark, ArrowUpRight } from "lucide-react";
import type { Progress } from "@/services/contracts/identity";
import type { Action, LearningView } from "@/services/contracts/learning";
import { catalogue, moduleProgress, progress } from "./engine";
import type { Path } from "@/services/contracts/learning";
export const root = "/workspace/learner";
export const Context = createContext<{
  privatePage: boolean;
  profile?: Progress;
  data?: LearningView;
  send: (a: Action) => LearningView | undefined;
}>({ privatePage: false, send: () => undefined });
export const useSchool = () => useContext(Context);
export function Jump({
  to,
  children,
  primary = false,
}: {
  to: string;
  children: React.ReactNode;
  primary?: boolean;
}) {
  return (
    <Link
      className="action"
      data-look={primary ? "primary" : "outline"}
      href={to}
    >
      {children}
      <ArrowUpRight size={15} />
    </Link>
  );
}
export function Save({ id }: { id: string }) {
  const { data, send } = useSchool();
  if (!data) return null;
  const saved = data.state.saved.includes(id) || data.bookmarks.includes(id);
  return (
    <button
      className="action"
      data-look="outline"
      aria-pressed={saved}
      onClick={() => send({ type: "save", id })}
    >
      <Bookmark size={15} />
      {saved ? "Remove saved" : "Save resource"}
    </button>
  );
}
export function Meter({
  n,
  total,
  label,
}: {
  n: number;
  total: number;
  label: string;
}) {
  return (
    <div className="lc-meter">
      <span>
        {label} · {n} / {total}
      </span>
      <progress aria-label={label} value={n} max={total || 1} />
    </div>
  );
}
export function Circuit() {
  return (
    <svg
      className="lc-circuit"
      aria-hidden="true"
      viewBox="0 0 400 245"
      fill="none"
    >
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={"translate(0 " + i * 28 + ")"}>
          <path
            d="M20 80 185 6 380 80 215 158Z"
            fill="var(--surface)"
            stroke="currentColor"
            strokeOpacity=".45"
          />
          <path
            className="wire"
            d="m22 80 86 32 91-43 83 30 68-31 M199 69l-56-20 47-22 85 32"
            stroke="currentColor"
            strokeWidth="2"
          />
          {[
            [108, 112],
            [199, 69],
            [282, 99],
            [275, 59],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="5" fill="currentColor" />
          ))}
        </g>
      ))}
    </svg>
  );
}
export function Hero({
  practice = false,
  tag,
  title,
  children,
}: {
  practice?: boolean;
  tag: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="lc-hero">
      <div className="lc-stack">
        <small>{tag}</small>
        <h1>{title}</h1>
        {children}
      </div>
      {practice ? (
        <svg
          className="lc-circuit"
          viewBox="0 0 400 245"
          fill="none"
          stroke="currentColor"
          aria-hidden="true"
        >
          <rect
            x="28"
            y="25"
            width="344"
            height="195"
            rx="14"
            fill="var(--surface)"
          />
          <path d="M28 60H372M49 42h6m8 0h6m8 0h6" strokeWidth="3" />
          <path d="m59 90 15 12-15 12M88 115h24" strokeWidth="4" />
          <path d="M58 160h280M58 185h280" opacity=".3" />
          <path
            className="wire"
            strokeWidth="3"
            d="M58 174h85l13-35 20 55 18-44 11 24h43l28-74 26 74h39"
          />
        </svg>
      ) : (
        <Circuit />
      )}
    </section>
  );
}
export function next(p: Path, s: LearningView["state"]) {
  for (const u of p.units) {
    const lesson = u.lessons.find((l) => !s.complete.includes(l.id));
    if (lesson) return "/lessons/" + lesson.id;
    if (!moduleProgress(u, s).passed) return "/assessments/" + u.id;
  }
  return "/progress";
}
export function Roadmap({ p }: { p: Path }) {
  const { data, privatePage, send } = useSchool(),
    s = data?.state,
    enrolled = s?.enrolled.includes(p.id),
    prefix = privatePage ? root : "/learn",
    current = p.units.find((u) => !s || !moduleProgress(u, s).complete);
  const c = catalogue.challenges.find((x) => x.id === p.practice)!;
  return (
    <section className="lc-box lc-stack">
      <small>Roadmap / v{p.version} · suggested order</small>
      <h2>{p.title}</h2>
      <p>
        {p.goal} {p.difficulty} · {p.topics.join(" / ")} · ~60 min estimated
      </p>
      <p>
        Complete six lessons and pass all three checks. Earlier modules are
        recommended, never locked.
      </p>
      <div className="row">
        {privatePage && s ? (
          enrolled ? (
            <Jump primary to={root + next(p, s)}>
              {progress(p, s).complete ? "View progress" : "Continue learning"}
            </Jump>
          ) : (
            <button
              className="action"
              data-look="primary"
              onClick={() => send({ type: "enroll", id: p.id })}
            >
              Enroll in path
            </button>
          )
        ) : (
          <Jump primary to={root + "/paths/" + p.id}>
            Open in workspace
          </Jump>
        )}
        <Save id={p.id} />
      </div>
      {enrolled && s && (
        <Meter
          label="Required steps"
          n={progress(p, s).done}
          total={progress(p, s).total}
        />
      )}
      <ol className="lc-route">
        {p.units.map((u, i) => (
          <li key={u.id} aria-current={current === u ? "step" : undefined}>
            <details open={current === u}>
              <summary>
                <small>
                  0{i + 1} /{" "}
                  {s && moduleProgress(u, s).complete
                    ? "Completed"
                    : current === u
                      ? "Up next"
                      : "Available"}
                </small>
                {u.title}
              </summary>
              <div className="lc-stack">
                {u.lessons.map((l) => (
                  <Link key={l.id} href={prefix + "/lessons/" + l.id}>
                    {s?.complete.includes(l.id) ? "✓ " : "→ "}
                    {l.title}
                  </Link>
                ))}
                <Jump to={prefix + "/modules/" + u.id}>Inspect module</Jump>
              </div>
            </details>
          </li>
        ))}
      </ol>
      <Link href={"/practice/" + p.practice}>
        Practice branch · {c.title} ↗
      </Link>
    </section>
  );
}
