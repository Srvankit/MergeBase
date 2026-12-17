"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, X } from "lucide-react";
import { Avatar, Button } from "@/components/ui/core";
import { ThemePicker } from "@/components/layout/theme";
import { localLibrary } from "../marketplace/library";
import { policy } from "../workflows/policy";
import {
  roles,
  type Progress,
  type Stage,
  type Role,
  type Account,
} from "@/services/contracts/identity";
import {
  groups,
  skillLimit,
  skills,
  experience,
  roleInfo,
  objectives,
  interests,
  stages,
  issue,
  profileErrors,
  sessionReturn,
  access,
} from "./model";
import { Frame, ConnectionPreview, Circuit } from "./frame";
import { AccessRequired } from "./auth";
import { identity, useIdentity } from "./session";
const guide: Record<Role, string> = {
  Hunter:
    "Open Race, Exclusive Assignment and Limited Competition have different capacity rules. Claim limits apply. Accept the current specification before participating. A merge still requires eligibility, maintainer acceptance and settlement review. Earnings are never guaranteed.",
  Funder:
    "Write a specification and obtain maintainer consent. The provisional " +
    policy.feeBps / 100 +
    "% fee is added on top. Confirmed funding is required for activation. Settlement is a separate decision.",
  Maintainer:
    "A GitHub preview does not prove repository authority. Ownership verification, maintainer consent and activation approval are independent.",
  Learner:
    "Preview a practice issue and learn to reproduce a failure. Practice has no paid credit or scoring.",
  Company:
    "Future discovery will use opt-in profiles and verified contribution history. This demo grants no company verification or hiring access.",
};
const suggestions: Record<string, Role> = {
  [objectives[0]!]: "Hunter",
  [objectives[1]!]: "Hunter",
  [objectives[2]!]: "Learner",
  [objectives[3]!]: "Learner",
  [objectives[4]!]: "Funder",
  [objectives[5]!]: "Maintainer",
  [objectives[6]!]: "Company",
};
function toggle<T>(values: T[], v: T) {
  return values.includes(v) ? values.filter((x) => x !== v) : [...values, v];
}
function Chips({
  values,
  chosen,
  change,
  limit,
}: {
  limit?: number;
  values: string[];
  chosen: string[];
  change: (s: string[]) => void;
}) {
  return (
    <div className="row">
      {values.map((v) => (
        <button
          className="pick"
          key={v}
          disabled={!!limit && chosen.length >= limit && !chosen.includes(v)}
          aria-pressed={chosen.includes(v)}
          onClick={() => change(toggle(chosen, v))}
        >
          {chosen.includes(v) && <Check size={15} />}
          {v}
        </button>
      ))}
    </div>
  );
}
export function Profile({ p }: { p: Progress }) {
  return (
    <div className="stack id-panel profile">
      <div className="mono-id">PROFILE / DEMO</div>
      <div className="row">
        <Avatar name={p.name || "Preview"} />
        <div>
          <h2>{p.name || "Your name"}</h2>
          <small>@{p.handle}</small>
        </div>
      </div>
      <p>{p.headline || p.experience}</p>
      {p.bio && <p>{p.bio}</p>}
      {p.interests.length > 0 && (
        <small>Interests · {p.interests.join(" / ")}</small>
      )}
      {p.roles.includes("Company") && p.company && (
        <small>Demo organization · {p.company}</small>
      )}
      {p.link && <small>{p.link}</small>}
      <div className="row">
        {p.roles.map((r) => (
          <span key={r} className="role-tag">
            {r}
          </span>
        ))}
      </div>
      {p.skills.length > 0 && (
        <small>Self-reported · {p.skills.join(" / ")}</small>
      )}
      <p>
        Private earnings ·{" "}
        {p.recruiters
          ? "Discovery preference saved"
          : "Recruiter discovery off"}
      </p>
    </div>
  );
}
type Part = { p: Progress; patch: (changes: Partial<Progress>) => void };
function Skills({ p, patch }: Part) {
  const [q, search] = useState("");
  const selected = p.skills;
  function change(values: string[]) {
    if (values.length <= skillLimit) patch({ skills: values });
  }
  const related = Object.values(groups)
    .filter((g) => g.some((x) => selected.includes(x)))
    .flat()
    .filter((x) => !selected.includes(x))
    .slice(0, 3);
  return (
    <>
      <p>
        Choose up to {skillLimit} preferred technologies. These self-reported
        skills never change reputation.
      </p>
      <label>
        Search skills
        <input
          type="search"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="row" aria-live="polite">
        <small>
          {selected.length}/{skillLimit} selected
        </small>
        {selected.map((x) => (
          <button
            className="pick appear"
            key={x}
            aria-label={"Remove " + x}
            onClick={() => change(toggle(selected, x))}
          >
            {x}
            <X size={14} />
          </button>
        ))}
      </div>
      {related.length > 0 && !q && (
        <small>Related in your groups · {related.join(", ")}</small>
      )}
      {!skills.some((x) => x.toLowerCase().includes(q.toLowerCase())) && (
        <p>No matching skills</p>
      )}
      {Object.entries(groups).map(([name, values]) => {
        const filtered = values.filter((x) =>
          x.toLowerCase().includes(q.toLowerCase()),
        );
        return filtered.length ? (
          <div key={name} className="stack gap-2">
            <h3>{name}</h3>
            <Chips
              limit={skillLimit}
              values={filtered}
              chosen={selected}
              change={change}
            />
          </div>
        ) : null;
      })}
    </>
  );
}
export function Preferences({ p, patch }: Part) {
  const [view, set] = useState(() => localLibrary.read().view);
  const [message, show] = useState("");
  return (
    <>
      <label>
        Preferred workspace
        <select
          value={p.active ?? ""}
          onChange={(e) => patch({ active: e.target.value as Role })}
        >
          {p.roles.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>
      <div className="row justify-between">
        <span>Device theme</span>
        <ThemePicker />
      </div>
      <label>
        Marketplace layout
        <select
          value={view}
          onChange={(e) => {
            const next = e.target.value as "grid" | "list";
            if (localLibrary.write({ ...localLibrary.read(), view: next }))
              set(next);
            else show("Layout could not be saved.");
          }}
        >
          <option value="grid">Grid</option>
          <option value="list">Compact list</option>
        </select>
      </label>
      {(["notifications", "visible", "recruiters"] as const).map((k, i) => (
        <label className="row id-line" key={k}>
          <input
            type="checkbox"
            checked={p[k]}
            onChange={(e) => patch({ [k]: e.target.checked })}
          />
          {
            [
              "Weekly update preview",
              "Public profile preview",
              "Opt in to recruiter discovery preview",
            ][i]
          }
        </label>
      ))}
      <p>
        Saving with a published Hunter profile and discovery enabled allows demo
        recruiters to search public evidence and send local interests. Disable
        to suspend access. Earnings stay private.
      </p>
      <span role="status">{message}</span>
    </>
  );
}
function RoleSettings({ p, patch, role }: Part & { role: Role }) {
  return (
    <>
      <p>{guide[role]}</p>
      {role === "Company" && (
        <label>
          Fictional organization
          <input
            maxLength={60}
            autoComplete="off"
            value={p.company}
            onChange={(e) => patch({ company: e.target.value })}
          />
        </label>
      )}
      {Object.entries(roleInfo[role].questions).map(([q, opts]) => {
        const key = role + "." + q;
        return (
          <label key={q}>
            {q}
            <select
              value={p.answers[key] ?? ""}
              onChange={(e) =>
                patch({ answers: { ...p.answers, [key]: e.target.value } })
              }
            >
              <option disabled value="">
                Choose a preference
              </option>
              {opts.map((v) => (
                <option key={v}>{v}</option>
              ))}
            </select>
          </label>
        );
      })}
      <div className="id-panel">
        <b>From your profile</b>
        <p>
          {p.experience} · {p.skills.join(", ")}
        </p>
        <small>{p.objectives.join(" / ")}</small>
      </div>
    </>
  );
}
function RoleArt({ i }: { i: number }) {
  return (
    <svg
      width="64"
      height="44"
      viewBox="0 0 64 44"
      fill="none"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      {Array.from({ length: 2 + (i % 3) }, (_, j) => (
        <path
          key={j}
          d={
            "M5 " +
            (8 + 10 * j) +
            " C32 " +
            (8 + 10 * j) +
            " " +
            (12 + i * 6) +
            " " +
            (34 - i * 5) +
            " 57 " +
            (34 - i * 5)
          }
        />
      ))}
      <circle cx="57" cy={34 - i * 5} r="4" fill="var(--surface)" />
      <circle cx="5" cy="8" r="3" />
    </svg>
  );
}
function Setup({ account: a, target }: { account: Account; target: string }) {
  const [p, set] = useState(a.profile),
    [error, show] = useState(""),
    [saved, status] = useState("Saved locally");
  const steps = stages(p),
    stage = p.stage,
    index = steps.indexOf(stage),
    validation = profileErrors(p);
  const recommended = p.objectives.map((x) => suggestions[x]);
  function patch(changes: Partial<Progress>) {
    set({ ...p, ...changes });
    show("");
    status("Editing…");
  }
  function store(next: Progress) {
    try {
      identity.save(next);
      status("Saved locally");
      return true;
    } catch (e) {
      show((e as Error).message);
      return false;
    }
  }
  useEffect(() => {
    if (
      JSON.stringify(p) === JSON.stringify(a.profile) ||
      Object.keys(profileErrors(p)).length
    )
      return;
    const current = identity.capture();
    const timer = setTimeout(() => {
      if (current()) store(p);
    }, 320);
    return () => clearTimeout(timer);
  }, [p, a.profile]);
  function go(to: Stage, forward = false) {
    const fault = forward ? issue(p, stage) : undefined;
    if (fault) {
      show(fault);
      requestAnimationFrame(() =>
        document.getElementById("setup-error")?.focus(),
      );
      return;
    }
    const next = { ...p, stage: to };
    if (!store(next)) return;
    set(next);
    show("");
    requestAnimationFrame(() => {
      document.getElementById("setup-title")?.focus();
      window.scrollTo(0, 0);
    });
  }
  function finish() {
    if (!store(p)) return;
    try {
      identity.finish();
      location.replace(
        "/onboarding/complete?returnTo=" + encodeURIComponent(target),
      );
    } catch (e) {
      show((e as Error).message);
    }
  }
  const headings: Record<string, string> = {
    Welcome: "What brings you here?",
    Roles: "Choose your roles",
    GitHub: "Connect GitHub",
    Profile: "Build your profile",
    Skills: "Choose your stack",
    Preferences: "Make it yours",
    Review: "Review your setup",
  };
  return (
    <div className="setup-grid">
      <aside className="stack">
        <div className="mono-id">
          SETUP / {index + 1} OF {steps.length}
        </div>
        <div
          className="step-rail"
          role="progressbar"
          aria-label="Onboarding progress"
          aria-valuemin={1}
          aria-valuenow={index + 1}
          aria-valuemax={steps.length}
        >
          {steps.map((s, i) => (
            <span key={s} data-selected={i <= index} />
          ))}
        </div>
        <ol className="setup-steps">
          {steps.map((s, i) => (
            <li key={s} aria-current={stage === s ? "step" : undefined}>
              <span>{i < index ? "✓" : String(i + 1).padStart(2, "0")}</span>
              {s}
            </li>
          ))}
        </ol>
        <small role="status" key={saved} className="appear">
          {saved}
        </small>
      </aside>
      <section className="stack appear setup-form" key={stage}>
        <div className="mono-id">DEMO ONLY / {stage}</div>
        <h1 tabIndex={-1} id="setup-title">
          {headings[stage] ?? stage + " preferences"}
        </h1>
        {error && (
          <div role="alert" id="setup-error" tabIndex={-1}>
            {error}
          </div>
        )}
        {stage === "Welcome" && (
          <>
            <p>
              Welcome, {p.name}. Choose your goals to shape this preview. You
              can follow several paths.
            </p>
            <Chips
              values={objectives}
              chosen={p.objectives}
              change={(objectives) => patch({ objectives })}
            />
          </>
        )}
        {stage === "Roles" && (
          <>
            <p>
              Select one or more interests. These choices personalize the
              workspace without granting authority.
            </p>
            <div className="role-grid">
              {roles.map((r, i) => (
                <button
                  key={r}
                  className="id-panel"
                  aria-pressed={p.roles.includes(r)}
                  onClick={() => {
                    const roles = toggle(p.roles, r);
                    patch({
                      roles,
                      active:
                        p.active && roles.includes(p.active)
                          ? p.active
                          : (roles[0] ?? null),
                    });
                  }}
                >
                  <div className="row justify-between">
                    <RoleArt i={i} />
                    {p.roles.includes(r) ? (
                      <Check />
                    ) : recommended.includes(r) ? (
                      <small>Matches goals</small>
                    ) : null}
                  </div>
                  <strong>{r}</strong>
                  <p>{roleInfo[r].intro}</p>
                </button>
              ))}
            </div>
          </>
        )}
        {stage === "GitHub" && <ConnectionPreview a={a} />}
        {stage === "Profile" && (
          <>
            <p>
              Fictional details only. Your immutable demo ID stays the same.
            </p>
            {(["name", "handle", "headline", "bio", "link"] as const).map(
              (k, i) => (
                <label key={k}>
                  {
                    [
                      "Display name",
                      "Demo username",
                      "Developer headline (optional)",
                      "Short biography (optional)",
                      "Public HTTPS link (optional)",
                    ][i]
                  }
                  <input
                    autoComplete="off"
                    value={p[k]}
                    maxLength={[50, 24, 80, 240, 180][i]}
                    onChange={(e) => patch({ [k]: e.target.value })}
                    aria-invalid={!!validation[k]}
                    aria-describedby={k + "-message"}
                  />
                  <small id={k + "-message"}>{validation[k]}</small>
                </label>
              ),
            )}
            <label>
              Open-source experience
              <select
                value={p.experience}
                onChange={(e) => patch({ experience: e.target.value })}
              >
                {experience.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <h3>Contribution interests</h3>
            <Chips
              values={interests}
              chosen={p.interests}
              change={(interests) => patch({ interests })}
            />
          </>
        )}
        {stage === "Skills" && <Skills p={p} patch={patch} />}
        {roles.includes(stage as Role) && (
          <RoleSettings role={stage as Role} p={p} patch={patch} />
        )}
        {stage === "Preferences" && <Preferences p={p} patch={patch} />}
        {stage === "Review" && (
          <>
            <Profile p={p} />
            <p>{p.objectives.join(" · ")}</p>
            <p>
              GitHub preview · {a.connection} / Preferred workspace · {p.active}
            </p>
            {steps.slice(0, -1).map((s) => (
              <div className="row justify-between id-line" key={s}>
                <div>
                  <strong>{s}</strong>
                  <p>
                    {Object.entries(p.answers)
                      .filter(([k]) => k.startsWith(s + "."))
                      .map(([, v]) => v)
                      .join(" · ")}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => go(s)}>
                  Edit {s}
                </Button>
              </div>
            ))}
          </>
        )}
        <div className="row justify-between id-line">
          {index > 0 ? (
            <Button variant="ghost" onClick={() => go(steps[index - 1]!)}>
              Back
            </Button>
          ) : (
            <small>Saved on this device</small>
          )}
          {stage === "Review" ? (
            <Button onClick={finish}>
              Finish setup <Check />
            </Button>
          ) : (
            <Button onClick={() => go(steps[index + 1]!, true)}>
              {stage === "GitHub" && a.connection !== "Connected"
                ? "Skip for now"
                : "Continue"}
              <ArrowRight />
            </Button>
          )}
        </div>
      </section>
      <div className="side-preview">
        {stage === "Profile" || stage === "Skills" ? (
          <Profile p={p} />
        ) : (
          <div className="id-panel stack">
            <Circuit compact />
            <h3>{p.active ?? "Your path"}</h3>
            <p>
              {p.active
                ? roleInfo[p.active].intro
                : "Choose your goals to see relevant role suggestions."}
            </p>
            {stage === "Maintainer" && (
              <small>
                GitHub · {a.connection} / Authority ·{" "}
                {a.verification.repository}
              </small>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
export function Onboard({
  target,
  complete,
}: {
  target: string;
  complete: boolean;
}) {
  const s = useIdentity();
  if (
    access(s, complete ? "onboarded" : "session") !== "allow" ||
    !("account" in s)
  )
    return <AccessRequired session={s} target={target} />;
  const a = s.account,
    p = a.profile;
  return (
    <Frame account>
      {s.state === "active" ? (
        <div className="entry-grid appear">
          <div className="illustration">
            <div className="mono-id">DEMO / SETUP COMPLETE</div>
            <Circuit />
            <h1>Welcome, {p.name}.</h1>
            <p>Start with {p.active}. Switch roles anytime.</p>
          </div>
          <div className="stack id-form">
            <Profile p={p} />
            <Link className="action" data-look="primary" href="/workspace">
              Enter workspace →
            </Link>
            {sessionReturn(target, s) !== "/workspace" && (
              <Link href={sessionReturn(target, s)}>
                Continue to {sessionReturn(target, s)}
              </Link>
            )}
            <Link href="/marketplace">Explore marketplace</Link>
          </div>
        </div>
      ) : (
        <Setup account={a} target={target} />
      )}
    </Frame>
  );
}
