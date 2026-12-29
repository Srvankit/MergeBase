"use client";
import { useState } from "react";
import { Shell } from "@/components/layout/shell";
import { Desk } from "../identity/desk";
import {
  Live,
  Resource,
  findPage,
  Paged,
  useCommand,
  type Access,
} from "../identity/live";
import { type Scope } from "@/services/api/scope";
import {
  attributes,
  publicCompany,
  seats,
  talent,
  collections,
  shortlist,
  contact,
  editCompany,
  type Change,
} from "@/services/api/tenancy";
import { registerInstallation } from "@/services/api/market";
import { Evidence } from "../profile/publication";
import { Interests } from "./introductions-api";
export function Organization({ id }: { id: string }) {
  const view = (scope: Scope) => (
    <Resource load={() => publicCompany(scope, id)}>
      {(data) => (
        <article>
          <h2>{data.name}</h2>
          {attributes.slice(1).map((k) => (
            <p key={k}>
              {k} · {data[k]}
            </p>
          ))}
        </article>
      )}
    </Resource>
  );
  return (
    <Shell>
      <main className="wrap py-10">
        <div className="mb-hub flow">
          <h1>Company profile</h1>
          <Live guest={view}>{(a) => view(a.scope)}</Live>
        </div>
      </main>
    </Shell>
  );
}
function Directory({ a: { scope, user }, org }: { a: Access; org: string }) {
  const [q, query] = useState("");
  const { run, feedback, pending } = useCommand();
  const done = () => location.reload();
  function update(tag: string, input: Change) {
    void run(() => shortlist(scope, user.csrf, org, tag, input), done);
  }
  return (
    <section>
      <h2>Talent</h2>
      {feedback}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          query(String(new FormData(e.currentTarget).get("q")));
        }}
      >
        <label>
          Search
          <input name="q" />
        </label>
        <button>Search talent</button>
      </form>
      <Paged load={(cursor) => collections(scope, org, cursor)}>
        {({ create, items: lists }) => (
          <fieldset disabled={pending}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const d = new FormData(e.currentTarget);
                update(create, {
                  action: "create",
                  title: String(d.get("title")),
                  description: String(d.get("description")),
                });
              }}
            >
              <label>
                Collection title
                <input name="title" required />
              </label>
              <label>
                Description
                <input name="description" />
              </label>
              <button>Create collection</button>
            </form>
            {lists
              .filter((l) => !l.archived)
              .map((l) => (
                <article key={l.id}>
                  <h3>{l.title}</h3>
                  {l.kind === "custom" && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const d = new FormData(e.currentTarget);
                        update(l.tag, {
                          action: "edit",
                          collectionId: l.id,
                          title: String(d.get("title")),
                          description: String(d.get("description")),
                        });
                      }}
                    >
                      <label>
                        Rename collection
                        <input name="title" defaultValue={l.title} required />
                      </label>
                      <label>
                        Collection description
                        <input
                          name="description"
                          defaultValue={l.description}
                        />
                      </label>
                      <button>Save collection</button>
                    </form>
                  )}
                  {l.members.map((s) => (
                    <p key={s}>
                      {s}{" "}
                      <button
                        onClick={() =>
                          update(
                            l.tag,
                            l.kind === "custom"
                              ? {
                                  action: "removeMember",
                                  collectionId: l.id,
                                  slug: s,
                                }
                              : {
                                  action:
                                    l.kind === "comparison"
                                      ? "exclude"
                                      : "remove",
                                  slug: s,
                                },
                          )
                        }
                      >
                        Remove
                      </button>
                    </p>
                  ))}
                  {l.kind === "custom" && (
                    <button
                      onClick={() => {
                        if (confirm("Archive collection?"))
                          update(l.tag, {
                            action: "archive",
                            collectionId: l.id,
                            confirmed: true,
                          });
                      }}
                    >
                      Archive
                    </button>
                  )}
                </article>
              ))}
            <Paged key={q} load={(cursor) => talent(scope, org, q, cursor)}>
              {({ items }) => (
                <>
                  {!items.length && <p>No matching candidates.</p>}
                  {items.map((c) => (
                    <article key={c.slug}>
                      <Evidence data={c} />
                      {lists
                        .filter(
                          (l) => !l.archived && !l.members.includes(c.slug),
                        )
                        .map((l) => (
                          <button
                            key={l.id}
                            onClick={() =>
                              update(
                                l.tag,
                                l.kind === "custom"
                                  ? {
                                      action: "addMember",
                                      collectionId: l.id,
                                      slug: c.slug,
                                    }
                                  : {
                                      action:
                                        l.kind === "comparison"
                                          ? "compare"
                                          : "save",
                                      slug: c.slug,
                                    },
                              )
                            }
                          >
                            Add to {l.title}
                          </button>
                        ))}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          const d = new FormData(e.currentTarget);
                          if (confirm("Send this one-time introduction?"))
                            void run(
                              () =>
                                contact(scope, user.csrf, org, c.tag, {
                                  slug: c.slug,
                                  title: String(d.get("title")),
                                  message: String(d.get("message")),
                                  confirmed: true,
                                }),
                              done,
                            );
                        }}
                      >
                        <label>
                          Subject
                          <input name="title" required />
                        </label>
                        <label>
                          Introduction
                          <textarea name="message" required />
                        </label>
                        <button>Send introduction</button>
                      </form>
                    </article>
                  ))}
                </>
              )}
            </Paged>
          </fieldset>
        )}
      </Paged>
    </section>
  );
}
function Tenant({ a }: { a: Access }) {
  const { scope, user } = a;
  const { run, feedback, pending } = useCommand();
  const [selected] = useState(() =>
    new URLSearchParams(location.search).get("seat"),
  );
  return (
    <Resource
      load={(signal) =>
        findPage(
          (cursor) => seats(scope, cursor),
          selected ?? undefined,
          signal,
        )
      }
    >
      {({ items, tag }) => {
        const seat = items.find((s) => s.id === selected);
        return (
          <>
            <nav>
              <Paged load={(next) => seats(scope, next)}>
                {(data) => (
                  <>
                    {data.items.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          scope.invalidate();
                          location.assign("/workspace/company?seat=" + s.id);
                        }}
                      >
                        {s.label}
                      </button>
                    ))}
                  </>
                )}
              </Paged>
            </nav>
            {!seat ? (
              <p>
                {items.length
                  ? "Select a current organization."
                  : "No active memberships."}
              </p>
            ) : (
              <>
                <h2>
                  {seat.label} · {seat.role} · {seat.verification}
                </h2>
                {feedback}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const d = new FormData(e.currentTarget),
                      values = {
                        ...seat.profile,
                        published: d.has("published"),
                      };
                    for (const k of attributes) values[k] = String(d.get(k));
                    void run(
                      () => editCompany(scope, user.csrf, seat.id, tag, values),
                      () => location.reload(),
                    );
                  }}
                >
                  {attributes.map((k) => (
                    <label key={k}>
                      {k}
                      <input name={k} defaultValue={seat.profile[k]} />
                    </label>
                  ))}
                  <label>
                    <input
                      type="checkbox"
                      name="published"
                      defaultChecked={seat.profile.published}
                    />
                    Published
                  </label>
                  {seat.role === "owner" && (
                    <button disabled={pending}>Save organization</button>
                  )}
                </form>
                {seat.role === "owner" && <Installation a={a} />}
                {seat.verification === "verified" &&
                seat.profile.name.trim() &&
                ["owner", "recruiter"].includes(seat.role) ? (
                  <>
                    <Directory a={a} org={seat.id} />
                    <Interests a={a} org={seat.id} />
                  </>
                ) : (
                  <p>Recruitment unavailable for this seat.</p>
                )}
              </>
            )}
          </>
        );
      }}
    </Resource>
  );
}
export function Company() {
  return (
    <Desk title="Company" role="Company">
      {(a) => <Tenant a={a} />}
    </Desk>
  );
}

function Installation({ a: { scope, user } }: { a: Access }) {
  const { run, pending, feedback } = useCommand();
  return (
    <details>
      <summary>Register an existing GitHub installation</summary>
      <p>
        Self-service initiation is unavailable. Use the state issued for this
        session and organization. GitHub administrator proof is checked
        independently.
      </p>
      <form
        autoComplete="off"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          e.currentTarget.reset();
          void run(
            () =>
              registerInstallation(
                scope,
                user.csrf,
                String(data.get("installation")),
                String(data.get("state")),
              ),
            () => {},
          );
        }}
      >
        <label>
          Installation ID
          <input required pattern="[1-9][0-9]{0,18}" name="installation" />
        </label>
        <label>
          Single-use state
          <input
            type="password"
            required
            pattern="[a-f0-9]{64}"
            name="state"
            autoComplete="off"
          />
        </label>
        <button disabled={pending}>Register installation</button>
        {feedback}
      </form>
    </details>
  );
}
