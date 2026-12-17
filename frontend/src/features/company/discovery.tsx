import { useState } from "react";
import Link from "next/link";
import type { Candidate, Group } from "@/services/contracts/company";
import { discover, filters, comparison, directoryPage } from "./engine";
import { useBoard, Jump } from "./shared";
import { Compose } from "./interests";
function evidence(c: Candidate) {
  const l = c.learning;
  return {
    "Self-reported": c.skills?.join(" · "),
    "Accepted work": c.work?.length.toString(),
    "Contribution skills": c.work?.flatMap((w) => w.skills).join(" · "),
    Repositories: c.work?.map((w) => w.repository).join(", "),
    "Published learning":
      l &&
      l.modules +
        " modules · " +
        l.passed +
        " simulated passes · " +
        l.practice +
        " practice",
    Achievements:
      c.milestones?.join(", ") ||
      (c.badges && c.work?.length ? "Accepted contribution" : ""),
    Reputation: "Unrated",
    Passport: c.passport ? "Available" : "Unavailable",
  };
}
function rows(c: Candidate) {
  return Object.entries(evidence(c)).map(
    ([k, v]) => [k, !v ? "No published evidence" : v] as const,
  );
}
export function Comparison() {
  const { board: b } = useBoard(),
    people = comparison(b.people, b.compare);
  return (
    <>
      <p>
        Compare 2–4 profiles · provisional limit. Missing evidence carries no
        penalty.
      </p>
      <Jump to="talent">Choose candidates</Jump>
      {people.length >= 2 && (
        <div
          tabIndex={0}
          role="region"
          aria-label="Scrollable comparison"
          className="co-table"
        >
          <table>
            <caption>Published evidence · no ranking</caption>
            <thead>
              <tr>
                <th scope="col">Source</th>
                {people.map((c) => (
                  <th scope="col" key={c.slug}>
                    <Jump to={"talent/" + c.slug}>{c.name}</Jump>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows(people[0]!).map(([k], i) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  {people.map((c) => (
                    <td key={c.slug}>{rows(c)[i]?.[1]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
function Card({ c, details = false }: { c: Candidate; details?: boolean }) {
  const { board: b, run } = useBoard(),
    slug = c.slug,
    saved = b.saved.includes(slug),
    compared = b.compare.includes(slug);
  return (
    <>
      <article>
        <div className="row">
          <span className="co-mark">{c.name.slice(0, 1)}</span>
          <h2>{c.name}</h2>
        </div>
        <p>{c.headline}</p>
        {rows(c).map(([k, v]) => (
          <div className="co-line" key={k}>
            <small>{k}</small>
            {v}
          </div>
        ))}
        <div className="row">
          <button
            onClick={() => run({ kind: saved ? "Remove" : "Save", slug })}
          >
            {saved ? "Remove saved" : "Save candidate"}
          </button>
          <button
            aria-pressed={compared}
            onClick={() =>
              run({ kind: compared ? "Exclude" : "Compare", slug })
            }
          >
            {compared ? "Exclude" : "Compare"}
          </button>
          {!details && <Jump to={"talent/" + slug}>Inspect</Jump>}
        </div>
        {b.groups.map((g) => {
          const added = g.people.includes(slug);
          return (
            <button
              key={g.id}
              onClick={() =>
                run({
                  kind: added ? "Remove member" : "Add member",
                  slug,
                  id: g.id,
                })
              }
            >
              {added ? "Remove from " : "Add to "}
              {g.title}
            </button>
          );
        })}
      </article>
      {details && (
        <>
          <section>
            <h2>Published profile</h2>
            <p>{c.bio}</p>
            <p>{c.interests?.join(" · ")}</p>
            <Link href={"/developers/" + slug}>Developer profile ↗</Link>
            {c.passport && (
              <Link href={"/developers/" + slug + "/passport"}>
                Contribution Passport ↗
              </Link>
            )}
          </section>
          <section id="technical">
            <h2>Technical evidence</h2>
            <p>
              Accepted simulated work. Context describes the task, not a
              certification.
            </p>
            {c.work?.length
              ? c.work.map((w, i) => (
                  <article key={i}>
                    <small>
                      {w.repository} · {new Date(w.at).toUTCString()}
                    </small>
                    <h3>{w.title}</h3>
                    <p>Skills · {w.skills.join(", ") || "Unavailable"}</p>
                    <p>Context · {w.context.join(", ")}</p>
                  </article>
                ))
              : "No published work"}
          </section>
          <section id="learning">
            <h2>Learning evidence</h2>
            <p>{evidence(c)["Published learning"] || "No published summary"}</p>
            <p>{c.learning?.paths.join(" · ")}</p>
            <small>Local learning and practice do not certify skill.</small>
          </section>
          <Compose slug={slug} />
        </>
      )}
    </>
  );
}
export function Directory({ id, list }: { id?: string; list?: string[] }) {
  const { board: b } = useBoard(),
    [q, set] = useState(["", "Any evidence", "", "", "A–Z"]),
    [requested, go] = useState(0);
  if (id) {
    const c = b.people.find((x) => x.slug === id);
    return c ? <Card c={c} details /> : <p>Candidate unavailable</p>;
  }
  const results = discover(
      b.people.filter((c) => !list || list.includes(c.slug)),
      q[0]!,
      q[1]!,
      q[2]!,
      q[3]!,
      q[4] === "Z–A",
    ),
    { page, pages, items } = directoryPage(results, requested);
  return (
    <>
      <section>
        <small>Explicit opt-in · alphabetical by name then public ID</small>
        <div className="co-grid">
          {[
            "Search talent",
            "Evidence",
            "Technical skill",
            "Repository",
            "Order",
          ].map((label, i) => {
            const options = i === 1 ? filters : i === 4 ? ["A–Z", "Z–A"] : null;
            const props = {
              value: q[i],
              onChange: (
                e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
              ) => {
                go(0);
                set(q.map((v, j) => (i === j ? e.target.value : v)));
              },
            };
            return (
              <label key={label}>
                {label}
                {options ? (
                  <select {...props}>
                    {options.map((v) => (
                      <option key={v}>{v}</option>
                    ))}
                  </select>
                ) : (
                  <input maxLength={100} {...props} />
                )}
              </label>
            );
          })}
        </div>
        <div className="row">
          <button
            onClick={() => {
              set(["", "Any evidence", "", "", "A–Z"]);
              go(0);
            }}
          >
            Clear filters
          </button>
          <Jump to="compare">Comparison ({b.compare.length})</Jump>
          <Jump to="collections">Collections</Jump>
        </div>
      </section>
      <div role="status">
        {results
          ? results.length + " matching profiles"
          : "Invalid filter. Use plain text."}
      </div>
      {!results?.length && (
        <p>
          No matches. Try clearing filters. Demo Hunters must publish a profile
          and enable recruiter discovery in Privacy settings.
        </p>
      )}
      <div className="co-grid">
        {items.map((c) => (
          <Card c={c} key={c.slug} />
        ))}
      </div>
      <div className="row">
        <button disabled={!page} onClick={() => go(page - 1)}>
          Previous
        </button>
        Page {page + 1}
        <button disabled={page + 1 >= pages} onClick={() => go(page + 1)}>
          Next
        </button>
      </div>
    </>
  );
}
function Editor({ group: g }: { group?: Group }) {
  const { run } = useBoard(),
    [title, set] = useState(g?.title ?? ""),
    [description, write] = useState(g?.description ?? "");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (
          run({
            kind: g ? "Edit" : "Create",
            id: g?.id ?? "",
            title,
            description,
          }) &&
          !g
        ) {
          set("");
          write("");
        }
      }}
    >
      <label>
        Collection name
        <input
          required
          minLength={2}
          maxLength={60}
          value={title}
          onChange={(e) => set(e.target.value)}
        />
      </label>
      <label>
        Description
        <input
          maxLength={200}
          value={description}
          onChange={(e) => write(e.target.value)}
        />
      </label>
      <button>{g ? "Update collection" : "Create collection"}</button>
    </form>
  );
}
export function Collections({ id }: { id?: string }) {
  const { board: b, run } = useBoard(),
    g = b.groups.find((x) => x.id === id);
  if (id)
    return g ? (
      <>
        <section>
          <h2>{g.title}</h2>
          <Editor group={g} />
          <button
            onClick={() => {
              if (
                confirm("Archive this collection?") &&
                run({ kind: "Archive", confirmed: true, id })
              )
                location.assign("/workspace/company/collections");
            }}
          >
            Archive
          </button>
        </section>
        <Jump to="talent">Manage candidates</Jump>
        <Directory list={g.people} />
      </>
    ) : (
      <p>Collection unavailable</p>
    );
  return (
    <>
      <section>
        <h2>Private to this organization</h2>
        <p>
          Use plain text. Keep personal information out of collection labels.
        </p>
        <Editor />
      </section>
      <Jump to="talent">Add from talent</Jump>
      {b.groups.map((x) => (
        <article key={x.id}>
          <Jump to={"collections/" + x.id}>
            {x.title} · {x.people.length}
          </Jump>
          <p>{x.description}</p>
        </article>
      ))}
    </>
  );
}
