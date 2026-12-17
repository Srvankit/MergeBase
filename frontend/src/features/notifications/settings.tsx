"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun, ArrowUpRight, ShieldCheck } from "lucide-react";
import type { Account, Role } from "@/services/contracts/identity";
import {
  categories,
  zones,
  optional,
  type Preferences,
} from "@/services/contracts/notifications";
import {
  fields,
  type Preferences as Privacy,
} from "@/services/contracts/profile";
import { profiles } from "@/services/providers/mock-profile";
import { settings } from "@/services/providers/mock-notifications";
import { localLibrary } from "../marketplace/library";
import { identity } from "../identity/session";
import { interests, profileErrors } from "../identity/model";
import { signOut } from "../identity/account";
import { Confirm, Failure, root, useFeed, centre } from "./shared";
function useProtection(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    function unload(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = true;
    }
    function click(e: MouseEvent) {
      if (
        e.target instanceof Element &&
        e.target.closest("a[href]") &&
        !confirm("Discard unsaved changes?")
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", unload);
    document.addEventListener("click", click, true);
    return () => {
      window.removeEventListener("beforeunload", unload);
      document.removeEventListener("click", click, true);
    };
  }, [dirty]);
}
function Check({
  name,
  value,
  set,
  description,
}: {
  name: string;
  value: boolean;
  set: (value: boolean) => void;
  description?: string;
}) {
  return (
    <label className="mb-toggle">
      <span>
        {name}
        {description && <small>{description}</small>}
      </span>
      <input
        type="checkbox"
        aria-label={name}
        checked={value}
        onChange={(e) => set(e.target.checked)}
      />
    </label>
  );
}
function useAccount() {
  const [api, refresh] = useState(() => {
    try {
      return settings(localStorage, identity);
    } catch {
      return null;
    }
  });
  const [status, say] = useState("");
  function commit(fn: () => void) {
    try {
      fn();
      refresh(settings(localStorage, identity));
      say("Saved locally");
    } catch {
      say("Unable to save. Review your input and reload before retrying.");
    }
  }
  return { api, status, commit };
}
function AccountPanel({ a }: { a: Account }) {
  const { api, status, commit } = useAccount(),
    [p, set] = useState(a.profile);
  useProtection(JSON.stringify(p) !== JSON.stringify(a.profile));
  const errors = profileErrors(p);
  return (
    <section>
      <small>Demo account · {a.id}</small>
      <p>
        Changes to published fields affect your public profile. Handles are
        local and have no uniqueness guarantee.
      </p>
      <div className="mb-grid">
        {(["name", "handle", "headline", "bio"] as const).map((k, i) => (
          <label key={k}>
            {
              [
                "Display name",
                "Username",
                "Professional headline",
                "Biography",
              ][i]
            }
            <input
              maxLength={[50, 24, 80, 240][i]}
              value={p[k]}
              onChange={(e) => set({ ...p, [k]: e.target.value })}
            />
            {errors[k] && <span role="alert">{errors[k]}</span>}
          </label>
        ))}
      </div>
      <label>
        Preferred workspace
        <select
          value={p.active ?? ""}
          onChange={(e) => set({ ...p, active: e.target.value as Role })}
        >
          {p.roles.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      <h2>Technical interests</h2>
      <div className="mb-line">
        {interests.map((x) => (
          <button
            key={x}
            aria-pressed={p.interests.includes(x)}
            onClick={() =>
              set({
                ...p,
                interests: p.interests.includes(x)
                  ? p.interests.filter((y) => x !== y)
                  : [...p.interests, x],
              })
            }
          >
            {x}
          </button>
        ))}
      </div>
      <Check
        name="Weekly update preview"
        value={p.notifications}
        set={(notifications) => set({ ...p, notifications })}
        description="Existing onboarding preference. No messages sent."
      />
      {!Object.keys(errors).length && (
        <Confirm
          label="Review account"
          detail="Apply these account changes and the selected workspace? Published fields update immediately."
          accept="Save account"
          action={() => commit(() => api!.save(p, true))}
        />
      )}
      {!api && <Failure />}
      <div role="status">{status}</div>
    </section>
  );
}
function Publication() {
  const [initial] = useState(() => {
    try {
      const api = profiles();
      return { api, p: api.owner().preferences };
    } catch {
      return null;
    }
  });
  const [draft, set] = useState(initial?.p),
    [saved, mark] = useState(initial?.p),
    [status, say] = useState("");
  useProtection(JSON.stringify(draft) !== JSON.stringify(saved));
  if (!draft || !initial) return <Failure />;
  function save(p: Privacy) {
    try {
      const next = initial!.api.save(p).preferences;
      set(next);
      mark(next);
      say("Visibility saved locally");
    } catch {
      say("Visibility changed or unavailable. Reload and review settings.");
    }
  }
  return (
    <>
      <section>
        <h2>Discovery</h2>
        <p>
          Publication reveals your display name and headline. A public profile
          and separate opt-in allow eligible demo recruiters to discover your
          published evidence. Revocation suspends access. Re-enabling restores
          eligible references and prior responses.
        </p>
        <Check
          name="Public profile"
          value={draft.visible}
          set={(visible) => set({ ...draft, visible })}
        />
        <Check
          name="Recruiter discoverability"
          value={draft.recruiters}
          set={(recruiters) => set({ ...draft, recruiters })}
        />
      </section>
      <section>
        <h2>Published evidence</h2>
        <p>
          Passport learning also requires a published Passport. Achievements
          from contributions and settlement counts require visible history.
          Earnings amounts and private learning submissions remain private.
        </p>
        {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => (
          <Check
            key={k}
            name={fields[k]}
            value={!!draft.publication[k]}
            set={(v) =>
              set({ ...draft, publication: { ...draft.publication, [k]: v } })
            }
          />
        ))}
        <Confirm
          label="Review privacy"
          detail={
            "Public profile " +
            (draft.visible ? "on" : "off") +
            " · Recruiter discovery " +
            (draft.recruiters ? "on" : "off") +
            ". Selected publication fields apply immediately to eligible local views. Confirm these choices?"
          }
          accept="Confirm visibility"
          action={() => save(draft)}
        />
        <div role="status">{status}</div>
        <Link href="/workspace/hunter/profile/privacy">
          Hunter privacy studio ↗
        </Link>
      </section>
    </>
  );
}
function PreferencesPanel({
  page,
  initial,
}: {
  page: string;
  initial: Preferences;
}) {
  const { run, message } = useFeed(),
    [p, set] = useState(initial),
    [error, say] = useState("");
  useProtection(JSON.stringify(p) !== JSON.stringify(initial));
  const patch = (x: Partial<Preferences>) => {
    say("");
    set({ ...p, ...x });
  };
  return (
    <section>
      {page === "accessibility" ? (
        <>
          <h2>Motion comfort</h2>
          <Check
            name="Reduce workspace motion"
            description="Minimize CSS transitions and animation in shared workspaces. System reduced motion always takes priority."
            value={p.reduce}
            set={(reduce) => patch({ reduce })}
          />
          <p>
            Keyboard focus indicators stay visible. Browser zoom and system
            contrast remain under your control.
          </p>
        </>
      ) : page === "communication" ? (
        <>
          <h2>Channels · preview only</h2>
          <p>
            Only the local inbox operates. No delivery, push permissions,
            schedules or background reminders.
          </p>
          <Check
            name="Email preview"
            value={p.email}
            set={(email) => patch({ email })}
          />
          <Check
            name="Browser push preview"
            value={p.push}
            set={(push) => patch({ push })}
          />
          <label>
            Digest preview
            <select
              value={p.digest}
              onChange={(e) =>
                patch({ digest: e.target.value as Preferences["digest"] })
              }
            >
              {["Off", "Daily", "Weekly"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <Check
            name="Quiet hours preview"
            value={p.quiet}
            set={(quiet) => patch({ quiet })}
          />
          <div className="mb-grid">
            {(["from", "until"] as const).map((k) => (
              <label key={k}>
                {k === "from" ? "Start" : "End"}
                <input
                  type="time"
                  value={p[k]}
                  onChange={(e) => patch({ [k]: e.target.value })}
                />
              </label>
            ))}
            <label>
              Timezone
              <select
                value={p.zone}
                onChange={(e) => patch({ zone: e.target.value })}
              >
                {zones.map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            </label>
          </div>
        </>
      ) : (
        <>
          <h2>In-app updates</h2>
          <p>
            Optional categories hide matching updates and remove them from
            unread counts. Enabling a category restores its eligible history.
          </p>
          {optional.map((x) => (
            <Check
              key={x}
              name={x}
              value={!p.muted.includes(x)}
              set={(v) =>
                patch({
                  muted: v ? p.muted.filter((y) => y !== x) : [...p.muted, x],
                })
              }
            />
          ))}
          <h2>Always available</h2>
          <p>
            {categories.filter((x) => !optional.includes(x)).join(" · ")}.
            Operational records remain available while authorized.
          </p>
          <Link href={centre}>Open inbox ↗</Link>
        </>
      )}
      <button
        onClick={() => {
          if (p.quiet && p.from === p.until) {
            say("Select different start and end times.");
            return;
          }
          if (!p.from || !p.until) {
            say("Choose both times.");
            return;
          }
          run({ kind: "Preferences", value: p });
        }}
      >
        Save preferences
      </button>
      <div role="status">{error || message}</div>
    </section>
  );
}
function Appearance() {
  const { theme, setTheme } = useTheme(),
    [view, set] = useState(() => localLibrary.read().view),
    [status, say] = useState("");
  return (
    <>
      <section>
        <h2>Device theme</h2>
        <p>Applies immediately across accounts on this browser.</p>
        <div className="mb-grid">
          {(["dark", "light", "system"] as const).map((x, i) => {
            const Icon = [Moon, Sun, Monitor][i]!;
            return (
              <button
                key={x}
                className="mb-theme"
                data-preview={x}
                aria-pressed={theme === x}
                onClick={() => setTheme(x)}
              >
                <span aria-hidden>
                  <i />
                  <i />
                  <i />
                </span>
                <Icon size={16} />
                {x} {theme === x ? "· Active" : ""}
              </button>
            );
          })}
        </div>
      </section>
      <section>
        <label>
          Marketplace layout
          <select
            value={view}
            onChange={(e) => {
              const next = e.target.value as "grid" | "list";
              if (localLibrary.write({ ...localLibrary.read(), view: next })) {
                set(next);
                say("Layout saved locally");
              } else say("Layout unavailable");
            }}
          >
            <option value="grid">Grid</option>
            <option value="list">Compact list</option>
          </select>
        </label>
        <p>
          Use Toggle sidebar in the desktop header to collapse navigation for
          the current workspace.
        </p>
        <div role="status">{status}</div>
      </section>
    </>
  );
}
function ExportPreview({ read }: { read: () => unknown }) {
  let value;
  try {
    value = read();
  } catch {
    return <Failure />;
  }
  return value ? <pre>{JSON.stringify(value, null, 2)}</pre> : <Failure />;
}
function Controls({ page, a }: { page: string; a: Account }) {
  const { api, status, commit } = useAccount(),
    [show, set] = useState(false);
  if (page === "security")
    return (
      <section>
        <ShieldCheck aria-hidden />
        <h2>Active demo session</h2>
        <p>
          Email · {a.verification.email} / GitHub · {a.connection}. A simulated
          connection provides no independent verification.
        </p>
        <p>
          Password changes and multi-factor enrollment are future security
          controls. No credentials are collected.
        </p>
        <Link href="/auth/recovery">Recovery preview ↗</Link>
        <Link href={root + "/sessions"}>Sessions ↗</Link>
      </section>
    );
  if (page === "sessions")
    return (
      <section>
        <h2>Current browser · Active</h2>
        <p>
          {a.profile.name} · {a.profile.active}. Session history, remote devices
          and remote revocation are unavailable.
        </p>
        <button onClick={signOut}>Sign out locally</button>
      </section>
    );
  if (page === "connections") {
    const connected = a.connection === "Connected";
    return (
      <section>
        <h2>GitHub · {a.connection}</h2>
        <p>
          {a.github?.login} Simulated association only. No token exchange,
          repository authority or reassignment of contributions.
        </p>
        <Confirm
          label={connected ? "Disconnect GitHub" : "Connect GitHub preview"}
          detail="Update this simulated association? Contribution ownership remains unchanged."
          accept="Confirm connection change"
          action={() => commit(() => api!.connect(!connected, true))}
        />
        <Link href="/auth/connect-github">Connection and retry preview ↗</Link>
        <div role="status">{status}</div>
      </section>
    );
  }
  return (
    <>
      <section>
        <h2>Account export preview</h2>
        <p>
          Only your local profile fields are shown. This preview provides no
          statutory portability guarantee.
        </p>
        <button onClick={() => set(!show)}>
          {show ? "Hide preview" : "Preview export"}
        </button>
        {show && <ExportPreview read={() => api?.preview()} />}
      </section>
      <section>
        <h2>Account deletion preview</h2>
        <p>
          Production requests require ownership checks, retention review and
          backend processing. Anonymization and financial record retention
          remain unresolved. No request is submitted or local data removed.
        </p>
        <details>
          <summary>Review deletion steps</summary>
          <p>
            Verify ownership, review open obligations and preserve required
            audit, dispute, contribution and payment history. Request submission
            is unavailable.
          </p>
        </details>
      </section>
    </>
  );
}
export function Settings({
  account: a,
  page,
  menu,
}: {
  account: Account;
  page: string;
  menu: [string, string, string][];
}) {
  const { data } = useFeed();
  if (page === "account") return <AccountPanel a={a} />;
  if (page === "profile")
    return (
      <section>
        <h2>{a.profile.name}</h2>
        <p>
          @{a.profile.handle} · {a.profile.headline}
        </p>
        <p>{a.profile.bio}</p>
        <Link href={root + "/account"}>Edit account</Link>
        <Link href={root + "/privacy"}>Manage visibility</Link>
        <Link href="/workspace/hunter/profile">Hunter profile studio ↗</Link>
      </section>
    );
  if (page === "privacy")
    return a.profile.active === "Hunter" ? (
      <Publication />
    ) : (
      <section>
        <p>
          Choose your Hunter workspace to change publication and
          discoverability.
        </p>
        <Link href="/workspace#roles">Switch workspace ↗</Link>
      </section>
    );
  if (page === "appearance") return <Appearance />;
  if (["notifications", "communication", "accessibility"].includes(page))
    return data ? (
      <PreferencesPanel
        key={JSON.stringify(data.preferences)}
        page={page}
        initial={data.preferences}
      />
    ) : (
      <Failure />
    );
  if (page) return <Controls page={page} a={a} />;
  return (
    <>
      <section className="mb-banner">
        <small>Account / {a.profile.active}</small>
        <h2>{a.profile.name}</h2>
        <p>
          @{a.profile.handle} · GitHub {a.connection} ·{" "}
          {a.profile.visible && a.profile.publication
            ? "Public profile"
            : "Private profile"}
        </p>
        <Link href={centre}>{data?.unread ?? "—"} unread · Open inbox ↗</Link>
      </section>
      <div className="mb-grid">
        {menu.slice(1).map(([id, name], i) => (
          <Link className="mb-card" key={id} href={root + "/" + id}>
            <small>
              {String(i + 1).padStart(2, "0")} /{" "}
              {
                [
                  "Identity",
                  "Publication",
                  "Device",
                  "Motion",
                  "Inbox",
                  "Delivery preview",
                  "Discovery",
                  "GitHub",
                  "Protection",
                  "Access",
                  "Retention",
                ][i]
              }
            </small>
            <h3>
              {name} <ArrowUpRight size={16} aria-hidden />
            </h3>
          </Link>
        ))}
      </div>
    </>
  );
}
