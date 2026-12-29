"use client";
import { useEffect, useState, useRef, useSyncExternalStore } from "react";
import { Button } from "../../components/ui/core";
import Link from "next/link";
import { Entry, Hero } from "./entry";
import {
  complete,
  saveAccount,
  type AccountForm,
  type Role,
} from "../../services/api/participant";
const prompts: Record<Role, string[]> = {
  Hunter: ["Preferred difficulty", "Learn by"],
  Learner: ["Learning goal", "Practice focus"],
  Maintainer: ["Management focus", "Project category", "Review style"],
  Company: ["Discovery goal", "Hiring interest"],
  Funder: [
    "Funding goal",
    "Project category",
    "Funding as",
    "Funding preference",
  ],
};
export function ParticipantEntry() {
  return (
    <Entry>
      <Hero label="GITHUB / ACCOUNT">
        <h1>Your MergeBase workspace</h1>
        <ParticipantControls />
      </Hero>
    </Entry>
  );
}
function Setup({
  save,
  pending,
}: {
  save: (data: AccountForm) => void;
  pending: boolean;
}) {
  const [roles, setRoles] = useState<Role[]>([]);
  return (
    <form
      className="stack w-full"
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const field = (name: string) => String(form.get(name) ?? "").trim();
        const active = roles.find((r) => r === field("active"));
        if (!active) return;
        const answers = Object.fromEntries(
          roles.flatMap((role) =>
            prompts[role].map((q) => [role + "." + q, field(role + "." + q)]),
          ),
        );
        save({
          name: field("name"),
          handle: field("handle"),
          roles,
          active,
          stage: "Review",
          objectives: [field("goal")],
          skills: [field("skill")],
          answers,
          ...(roles.includes("Company") ? { company: field("company") } : {}),
        });
      }}
    >
      <label>
        Display name
        <input name="name" required minLength={2} maxLength={50} />
      </label>
      <label>
        Handle
        <input
          name="handle"
          required
          pattern="[a-z][a-z0-9\-]{2,23}"
          title="3–24 lowercase letters, digits or hyphens, starting with a letter"
        />
      </label>
      <label>
        Primary skill
        <input name="skill" required maxLength={120} />
      </label>
      <label>
        Learning or contribution goal
        <input name="goal" required maxLength={200} />
      </label>
      <fieldset>
        <legend>Choose your roles</legend>
        {(Object.keys(prompts) as Role[]).map((role) => (
          <label key={role} className="row">
            <input
              type="checkbox"
              checked={roles.includes(role)}
              onChange={(e) =>
                setRoles(
                  e.target.checked
                    ? [...roles, role]
                    : roles.filter((r) => r !== role),
                )
              }
            />
            {role}
          </label>
        ))}
      </fieldset>
      {roles.includes("Company") && (
        <label>
          Company
          <input required name="company" minLength={2} />
        </label>
      )}
      {roles.map((role) => (
        <fieldset key={role}>
          <legend>{role}</legend>
          {prompts[role].map((q) => (
            <label key={q}>
              {q}
              <input required name={role + "." + q} maxLength={200} />
            </label>
          ))}
        </fieldset>
      ))}
      <label>
        Initial role
        <select name="active" required>
          {roles.map((role) => (
            <option key={role}>{role}</option>
          ))}
        </select>
      </label>
      <Button type="submit" disabled={!roles.length} loading={pending}>
        Save and complete setup
      </Button>
    </form>
  );
}
import { participantStore } from "../../services/api/session-store";
import { logout, selectRole, signIn } from "../../services/api/participant";
const loading = { state: "loading" } as const;
const server = () => loading;
export function ParticipantControls() {
  const [store] = useState(participantStore);
  const snapshot = useSyncExternalStore(store.subscribe, store.current, server);
  const [feedback, setFeedback] = useState("");
  const [pending, setPending] = useState(false);
  const controls = useRef<ReturnType<typeof store.start> | null>(null);
  useEffect(() => {
    const connection = store.start();
    controls.current = connection;
    return () => {
      controls.current = null;
      connection.stop();
    };
  }, [store]);
  async function run(
    action: () => Promise<{ state: string; value?: unknown }>,
    navigate = false,
  ) {
    const current = controls.current;
    if (pending || !current) return;
    setPending(true);
    setFeedback("");
    try {
      const result = await action();
      if (result.state === "confirmed") {
        if (navigate && typeof result.value === "string")
          location.assign(result.value);
        else current.changed();
      } else if (result.state !== "obsolete") {
        setFeedback(
          result.state === "unknown"
            ? "Outcome unknown. Check your session before trying again."
            : result.state === "conflict"
              ? "Your account changed. Refresh your session."
              : "Could not complete this action. Check your session.",
        );
      }
    } catch {
      setFeedback("Session unavailable. Refresh to continue.");
    } finally {
      setPending(false);
    }
  }
  const user = snapshot.state === "confirmed" ? snapshot.value : null;
  return (
    <div className="flex flex-wrap items-center gap-2" aria-busy={pending}>
      {snapshot.state === "loading" ? (
        <span role="status" className="meta">
          Checking session…
        </span>
      ) : !user ? (
        <>
          <span role="status">
            {snapshot.state === "expired"
              ? "Session expired."
              : snapshot.state === "invalidated"
                ? "Session changed."
                : "Session unavailable."}
          </span>
          <Button
            disabled={pending}
            onClick={() => controls.current?.refresh()}
          >
            Check session
          </Button>
        </>
      ) : user.kind === "guest" ? (
        <Button
          loading={pending}
          onClick={() => run(() => signIn(store.scope, user), true)}
        >
          Sign in with GitHub
        </Button>
      ) : (
        <>
          {user.state === "active" && (
            <nav className="row" aria-label="Workspace">
              {user.active && (
                <Link
                  className="action"
                  href={"/workspace/" + user.active.toLowerCase()}
                >
                  Open {user.active} dashboard
                </Link>
              )}
              <Link className="action" href="/workspace/settings">
                Settings
              </Link>
              <Link className="action" href="/marketplace">
                Marketplace
              </Link>
              <Link className="action" href="/workspace/notifications">
                Notifications
              </Link>
            </nav>
          )}
          {user.state === "active" ? (
            user.granted.map((role) => (
              <Button
                key={role}
                variant="ghost"
                aria-pressed={role === user.active}
                disabled={pending || role === user.active}
                onClick={() => run(() => selectRole(store.scope, user, role))}
              >
                {role}
              </Button>
            ))
          ) : (
            <Setup
              pending={pending}
              save={(data) =>
                run(async () => {
                  const saved = await saveAccount(
                    store.scope,
                    user,
                    data,
                    user.edition,
                  );
                  if (saved.state !== "confirmed") return saved;
                  if (
                    !("kind" in saved.value) ||
                    saved.value.kind !== "participant"
                  )
                    return { state: "unknown" };
                  return complete(store.scope, saved.value);
                })
              }
            />
          )}
          <Button
            variant="outline"
            disabled={pending}
            onClick={() => run(() => logout(store.scope, user))}
          >
            Sign out
          </Button>
        </>
      )}
      {feedback && <span role="alert">{feedback}</span>}
    </div>
  );
}
