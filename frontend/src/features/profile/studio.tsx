"use client";
import Link from "next/link";
import { useState } from "react";
import { profiles } from "@/services/providers/mock-profile";
import {
  fields,
  type OwnerCard,
  type Preferences,
} from "@/services/contracts/profile";
import { Dimensions, Skills, Collection } from "./evidence";
import { Profile, Document, address } from "./profile";
export function Studio({ page }: { page: string }) {
  const [data] = useState(() => {
    try {
      const service = profiles();
      return { service, owner: service.owner() };
    } catch {
      return null;
    }
  });
  if (!data) return <p>Profile unavailable. Reload to resume.</p>;
  return <Editor initial={data.owner} page={page} save={data.service.save} />;
}
function Editor({
  initial,
  page,
  save,
}: {
  initial: OwnerCard;
  page: string;
  save: (p: Preferences) => OwnerCard;
}) {
  const [state, set] = useState(initial),
    [draft, edit] = useState(state.preferences),
    [status, say] = useState(""),
    [preview, show] = useState(false);
  const { card } = state,
    pub = draft.publication,
    featured = pub.featured;
  function update(patch: Partial<Preferences>) {
    edit({ ...draft, ...patch });
    say("Unsaved changes");
    show(false);
  }
  function arrange(values: string[]) {
    update({ publication: { ...pub, featured: values } });
  }
  return (
    <div className="fp">
      <div className="fp-actions">
        <Link href="/workspace/hunter/profile">My profile</Link>
        <Link href="/workspace/hunter/portfolio">Portfolio</Link>
        <Link href="/workspace/hunter/profile/privacy">Privacy settings</Link>
        <Link href="/workspace/hunter/passport">Passport</Link>
      </div>
      {page === "reputation" ? (
        <Dimensions card={card} />
      ) : page === "achievements" ? (
        <Collection card={card} />
      ) : page === "skills" ? (
        <Skills card={card} />
      ) : page === "passport" ? (
        <>
          <p>Private preview · exports use only published fields.</p>
          {state.preview?.passport ? (
            <Link href={address(card) + "/passport"}>
              View public passport →
            </Link>
          ) : (
            <p>Public passport hidden</p>
          )}
          <Document card={card} />
        </>
      ) : page === "profile" ? (
        <>
          <p>
            Private view · {state.excluded} submitted claims without eligible
            acceptance. Historical archive excluded.
          </p>
          <Profile card={card} />
        </>
      ) : (
        <>
          <form
            className="fp-panel"
            onSubmit={(e) => {
              e.preventDefault();
              try {
                const next = save(draft);
                set(next);
                edit(next.preferences);
                say("Saved locally");
              } catch {
                say("Unable to save. Reload to check the current profile.");
              }
            }}
          >
            {page === "portfolio" ? (
              <>
                <h2>Professional introduction</h2>
                <label>
                  Headline
                  <input
                    className="field"
                    maxLength={80}
                    value={draft.headline}
                    onChange={(e) => update({ headline: e.target.value })}
                  />
                </label>
                <label>
                  Biography
                  <textarea
                    className="field"
                    maxLength={240}
                    value={draft.bio}
                    onChange={(e) => update({ bio: e.target.value })}
                  />
                </label>
                <h3>Featured contributions</h3>
                <p>Up to twelve. Public display requires shared history.</p>
                {!card.work?.length && (
                  <p>No eligible contributions to feature.</p>
                )}
                {[...(card.work ?? [])]
                  .sort(
                    (a, b) =>
                      (featured.includes(a.id) ? featured.indexOf(a.id) : 99) -
                      (featured.includes(b.id) ? featured.indexOf(b.id) : 99),
                  )
                  .map((w) => {
                    const i = featured.indexOf(w.id);
                    return (
                      <div className="fp-note" key={w.id}>
                        <b>{w.title}</b>
                        <div className="fp-actions">
                          <button
                            type="button"
                            className="action"
                            data-look="outline"
                            onClick={() =>
                              arrange(
                                i < 0
                                  ? [...featured, w.id]
                                  : featured.filter((x) => x !== w.id),
                              )
                            }
                          >
                            {i < 0 ? "Feature" : "Unfeature"}
                          </button>
                          {i > 0 && (
                            <button
                              type="button"
                              className="action"
                              onClick={() =>
                                arrange([
                                  w.id,
                                  ...featured.filter((x) => x !== w.id),
                                ])
                              }
                            >
                              Move to first
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </>
            ) : (
              <>
                <h2>Publication settings</h2>
                <p>
                  Publication shares your display name, stable public address
                  and headline. Only share fictional details. Financial amounts
                  and reviewer notes stay private.
                </p>
                <label className="fp-option">
                  Public profile
                  <input
                    type="checkbox"
                    checked={draft.visible}
                    onChange={(e) => update({ visible: e.target.checked })}
                  />
                </label>
                {(Object.keys(fields) as (keyof typeof fields)[]).map((k) => (
                  <label key={k} className="fp-option">
                    {fields[k]}
                    <input
                      type="checkbox"
                      checked={pub[k]}
                      onChange={(e) =>
                        update({
                          publication: { ...pub, [k]: e.target.checked },
                        })
                      }
                    />
                  </label>
                ))}
                <p>
                  Achievements and settlement counts also require contribution
                  history. Enabling history includes future eligible work.
                </p>
                <h3>Recruiter visibility</h3>
                <label className="fp-option">
                  Recruiter opt-in
                  <input
                    type="checkbox"
                    checked={draft.recruiters}
                    onChange={(e) => update({ recruiters: e.target.checked })}
                  />
                </label>
                <p>
                  Saving confirms your choice. With a public profile, authorized
                  demo recruiters can search published skills, work and learning
                  and send local interests. Turning this off hides your record
                  and suspends even accepted interests. Re-enabling restores
                  references. No contact details are shared automatically.{" "}
                  <Link href="/workspace/hunter/interests">Interest inbox</Link>
                </p>
              </>
            )}
            <div className="fp-actions">
              <button className="action" data-look="primary">
                Save changes
              </button>
              <button
                type="button"
                className="action"
                data-look="outline"
                onClick={() => show(!preview)}
              >
                Preview saved profile
              </button>
              {state.preview && (
                <Link href={address(card)}>Open public profile</Link>
              )}
            </div>
            <p role="status">{status}</p>
          </form>
          {preview &&
            (state.preview ? (
              <Profile card={state.preview} publicView />
            ) : (
              <p>Public profile hidden</p>
            ))}
        </>
      )}
    </div>
  );
}
