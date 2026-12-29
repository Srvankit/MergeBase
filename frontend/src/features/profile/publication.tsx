"use client";
import Link from "next/link";
import { useState } from "react";
import { Shell } from "@/components/layout/shell";
import { Desk } from "../identity/desk";
import { Live, Resource, useCommand, type Access } from "../identity/live";
import {
  card,
  developer,
  myProfile,
  flags,
  publish,
  recruitment,
} from "@/services/api/profile";
import { coordinate, type Scope } from "@/services/api/scope";
import { settings, saveAccount } from "@/services/api/participant";
import { notices, preferences } from "@/services/api/notices";
import { ThemePicker } from "@/components/layout/theme";
import { Interests } from "../company/introductions-api";

export function Evidence({ data }: { data: ReturnType<typeof developer> }) {
  return (
    <article>
      <h2>{data.name}</h2>
      <p>{data.headline}</p>
      <p>{data.bio}</p>
      {data.dimensions?.map((d) => (
        <p key={d.name}>
          {d.name} · {d.band} ({d.count})
        </p>
      ))}
      {data.experience != null && <p>Repositories · {data.experience}</p>}
      {data.work?.map((w, i) => (
        <p key={i}>
          {w.repository} · {w.title} · {w.at}
        </p>
      ))}
      {data.milestones?.map((m) => (
        <p key={m}>Education · {m}</p>
      ))}
    </article>
  );
}
export function Developer({ id, passport }: { id: string; passport: boolean }) {
  const view = (scope: Scope) => (
    <Resource load={() => card(scope, id, passport)}>
      {(data) => (
        <>
          <Evidence data={data} />
          {passport ? (
            <button
              className="print:hidden!"
              data-look="primary"
              onClick={() => window.print()}
            >
              Print Passport
            </button>
          ) : (
            data.passport && (
              <Link href={"/developers/" + id + "/passport"}>
                View Passport
              </Link>
            )
          )}
        </>
      )}
    </Resource>
  );
  return (
    <Shell>
      <main className="wrap py-10">
        <div className="mb-hub flow">
          <h1>{passport ? "Contribution Passport" : "Developer profile"}</h1>
          <Live guest={view}>{(a) => view(a.scope)}</Live>
        </div>
      </main>
    </Shell>
  );
}
function refresh(scope: Scope) {
  const channel = coordinate(scope);
  channel.clear();
  channel.close();
  location.reload();
}
function Domain({
  a,
  kind,
}: {
  a: Access;
  kind: "Account" | "Publication" | "Recruitment" | "Notifications";
}) {
  const { user, scope } = a;
  const [preferenceRevision, reloadPreferences] = useState(0);
  const { pending, feedback, run } = useCommand();
  return (
    <section>
      <h2>{kind}</h2>
      {feedback}
      <fieldset disabled={pending}>
        {kind === "Account" ? (
          <Resource load={() => settings(scope)}>
            {({ form, edition }) =>
              form && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const data = new FormData(e.currentTarget);
                    void run<unknown>(
                      () =>
                        saveAccount(
                          scope,
                          user,
                          {
                            ...form,
                            name: String(data.get("name")),
                            headline: String(data.get("headline")),
                          },
                          edition,
                        ),
                      () => refresh(scope),
                    );
                  }}
                >
                  <label>
                    Name
                    <input name="name" defaultValue={form.name} required />
                  </label>
                  <label>
                    Headline
                    <input name="headline" defaultValue={form.headline} />
                  </label>
                  <button>Save account</button>
                </form>
              )
            }
          </Resource>
        ) : kind === "Notifications" ? (
          <Resource
            key={preferenceRevision}
            load={() => notices(scope, { kind: "preferences" })}
          >
            {({ preferences: p, validator }) => (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const d = new FormData(e.currentTarget);
                  void run(
                    () =>
                      preferences(
                        scope,
                        user.csrf,
                        { kind: "preferences", edition: validator.edition },
                        {
                          ...p,
                          quiet: d.has("quiet"),
                          reduce: d.has("reduce"),
                          from: String(d.get("from")),
                          until: String(d.get("until")),
                          muted: categories.filter((c) => d.has(c)),
                        },
                      ),
                    () => reloadPreferences((value) => value + 1),
                  );
                }}
              >
                <p>Email and push delivery are inactive.</p>
                {(["quiet", "reduce"] as const).map((k) => (
                  <label key={k}>
                    <input type="checkbox" name={k} defaultChecked={p[k]} />
                    {k}
                  </label>
                ))}
                {(["from", "until"] as const).map((k) => (
                  <label key={k}>
                    {k}
                    <input type="time" required name={k} defaultValue={p[k]} />
                  </label>
                ))}
                {categories.map((k) => (
                  <label key={k}>
                    <input
                      type="checkbox"
                      name={k}
                      defaultChecked={p.muted.includes(k)}
                    />
                    Mute {k}
                  </label>
                ))}
                <button>Save preferences</button>
              </form>
            )}
          </Resource>
        ) : (
          <Resource load={() => myProfile(scope)}>
            {({ data, prefs, tag, version, granted, discoverable }) =>
              kind === "Recruitment" && user.active !== "Hunter" ? (
                <p>Select Hunter to manage recruitment consent.</p>
              ) : kind === "Recruitment" ? (
                <>
                  <p>
                    {discoverable
                      ? "Discoverable"
                      : "Hidden from talent search"}
                  </p>
                  <button
                    onClick={() => {
                      if (
                        confirm(
                          granted
                            ? "Withdraw recruitment consent?"
                            : "Allow recruitment discovery?",
                        )
                      )
                        void run(
                          () =>
                            recruitment(scope, user.csrf, version, !granted),
                          () => refresh(scope),
                        );
                    }}
                  >
                    {granted ? "Withdraw" : "Grant"} consent
                  </button>
                </>
              ) : (
                <>
                  <Evidence data={data} />
                  {prefs.visible && (
                    <Link href={"/developers/" + data.slug}>
                      View public profile
                    </Link>
                  )}
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const d = new FormData(e.currentTarget),
                        publication = { ...prefs.publication };
                      for (const k of flags)
                        publication[k] = d.has("publish." + k);
                      void run(
                        () =>
                          publish(scope, user.csrf, tag, {
                            visible: d.has("visible"),
                            bio: String(d.get("bio")),
                            headline: String(d.get("headline")),
                            publication,
                          }),
                        () => refresh(scope),
                      );
                    }}
                  >
                    <label>
                      Headline
                      <input name="headline" defaultValue={prefs.headline} />
                    </label>
                    <label>
                      Biography
                      <textarea name="bio" defaultValue={prefs.bio} />
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        name="visible"
                        defaultChecked={prefs.visible}
                      />
                      Public profile
                    </label>
                    {flags.map((k) => (
                      <label key={k}>
                        <input
                          type="checkbox"
                          name={"publish." + k}
                          defaultChecked={prefs.publication[k]}
                        />
                        {k === "financial" ? "Simulated financial activity" : k}
                      </label>
                    ))}
                    <button>Save publication</button>
                  </form>
                </>
              )
            }
          </Resource>
        )}
      </fieldset>
    </section>
  );
}
const categories = [
  "Learning",
  "Practice",
  "Achievements",
  "Organization",
] as const;
export function Settings() {
  return (
    <Desk title="Settings">
      {(a) => (
        <>
          {(
            ["Account", "Publication", "Recruitment", "Notifications"] as const
          ).map((k) => (
            <Domain key={k} a={a} kind={k} />
          ))}
          <ThemePicker />
          {a.user.active === "Hunter" ? (
            <Interests a={a} />
          ) : (
            <p>Select Hunter for recruitment introductions.</p>
          )}
        </>
      )}
    </Desk>
  );
}
