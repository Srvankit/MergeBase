"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, Card } from "@/components/ui/core";
import { Resource, Paged, useCommand, type Access } from "../identity/live";
import { Desk } from "../identity/desk";
import {
  attempts,
  governance,
  work,
  eligibility,
  participate,
  queue,
  contribute,
} from "@/services/api/work";
import { ProposalReview } from "./governance";

export function Competition({ access, id }: { access: Access; id: string }) {
  const { scope, user } = access;
  const { pending, run, feedback } = useCommand();
  const [version, refresh] = useState(0);
  return (
    <Resource key={version} load={() => eligibility(scope, id)}>
      {(data) => {
        const action = (
          {
            participating: "withdraw",
            waiting: "leave",
            offer: "accept",
            queue: "join",
            available: "claim",
            limit: null,
            restricted: null,
          } as const
        )[data.code];
        return (
          <Card className="stack">
            <h2>Participation</h2>
            <p>{data.code}</p>
            <Until date={data.expires} refresh={() => refresh((v) => v + 1)} />
            {action &&
              (data.allowed || action === "withdraw" || action === "leave") && (
                <Button
                  disabled={pending}
                  onClick={() => {
                    if (window.confirm("Confirm " + action + "?"))
                      void run(
                        () =>
                          participate(
                            scope,
                            user.csrf,
                            id,
                            action,
                            data.edition,
                            data.tag,
                          ),
                        () => location.reload(),
                      );
                  }}
                >
                  {action}
                </Button>
              )}
            {["waiting", "offer"].includes(data.code) && (
              <Paged load={(cursor) => queue(scope, id, cursor)}>
                {(q) => (
                  <>
                    {q.items.map((x) => (
                      <p key={x.rank}>
                        Position {x.rank} · {x.state}
                      </p>
                    ))}
                  </>
                )}
              </Paged>
            )}
            {feedback}
          </Card>
        );
      }}
    </Resource>
  );
}
function Until({ date, refresh }: { date: string; refresh: () => void }) {
  useEffect(() => {
    const ms = Date.parse(date) - Date.now();
    if (ms <= 0) return;
    let timer: ReturnType<typeof setTimeout>;
    function check() {
      const left = Date.parse(date) - Date.now();
      if (left <= 0) refresh();
      else timer = setTimeout(check, Math.min(left, 2147483647));
    }
    check();
    return () => clearTimeout(timer);
  }, [date, refresh]);
  return <time dateTime={date}>Expires {new Date(date).toLocaleString()}</time>;
}
export function HunterDesk() {
  return (
    <Desk title="Current work" role="Hunter">
      {(access) => (
        <Paged load={(cursor) => work(access.scope, cursor)}>
          {(data) => (
            <>
              {!data.items.length && (
                <Link href="/marketplace">Find your first opportunity</Link>
              )}
              {data.items.map((item) => (
                <article key={item.id}>
                  <h2>{item.state}</h2>
                  <p>
                    Edition {item.edition} · {item.expires}
                  </p>
                  <Link href={"/bounties/funded-" + item.bounty}>
                    View opportunity
                  </Link>
                  {["active", "submitted"].includes(item.state) && (
                    <Attempts
                      access={access}
                      claim={item.id}
                      edition={item.edition}
                    />
                  )}
                </article>
              ))}
            </>
          )}
        </Paged>
      )}
    </Desk>
  );
}
function Attempts({
  access,
  claim,
  edition,
}: {
  access: Access;
  claim: string;
  edition: number;
}) {
  const { pending, run, feedback } = useCommand();
  return (
    <Paged load={(cursor) => attempts(access.scope, claim, cursor)}>
      {(data) => {
        const previous = data.items[0];
        return (
          <>
            <h3>Contribution attempts</h3>
            {data.items.map((a) => (
              <p key={a.id}>
                Revision {a.revision} · {a.summary} ·{" "}
                {a.review ?? "Awaiting technical review"}
              </p>
            ))}
            {(!previous || previous.review === "changes") && (
              <form
                className="stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  void run(
                    () =>
                      contribute(
                        access.scope,
                        access.user.csrf,
                        claim,
                        {
                          edition,
                          reference: String(f.get("reference")),
                          summary: String(f.get("summary")),
                          tests: String(f.get("tests")),
                          docs: String(f.get("docs")),
                          ...(previous
                            ? {
                                previous: previous.id,
                                updatedFrom: previous.head,
                              }
                            : {}),
                        },
                        data.tag,
                      ),
                    () => location.reload(),
                  );
                }}
              >
                <label>
                  GitHub pull request
                  <input
                    required
                    type="url"
                    name="reference"
                    defaultValue={previous?.reference}
                    readOnly={!!previous}
                  />
                </label>
                {["summary", "tests", "docs"].map((k) => (
                  <label key={k}>
                    {k}
                    <textarea required name={k} />
                  </label>
                ))}
                <Button type="submit" loading={pending}>
                  Submit for review
                </Button>
                {feedback}
              </form>
            )}
          </>
        );
      }}
    </Paged>
  );
}
export function MaintainerDesk() {
  return (
    <Desk title="Repository governance" role="Maintainer">
      {(access) => (
        <>
          <Paged load={(cursor) => governance(access.scope, cursor)}>
            {(data) => (
              <>
                {!data.items.length && <p>No authorized repositories.</p>}
                {data.items.map((repo) => (
                  <section key={repo.id}>
                    <h2>{repo.name}</h2>
                    {repo.proposals.map((id) => (
                      <ProposalReview key={id} id={id} access={access} />
                    ))}
                    {repo.attempts.map((a) => (
                      <article key={a.id}>
                        <h3>{a.reference}</h3>
                        <p>{a.summary}</p>
                        {a.review ? (
                          <p>Technical decision · {a.review}</p>
                        ) : (
                          <Technical
                            access={access}
                            id={a.id}
                            claim={a.claim}
                          />
                        )}
                      </article>
                    ))}
                  </section>
                ))}
              </>
            )}
          </Paged>
        </>
      )}
    </Desk>
  );
}
function Technical({
  access,
  id,
  claim,
}: {
  access: Access;
  id: string;
  claim: string;
}) {
  const { pending, run, feedback } = useCommand();
  return (
    <Paged load={(cursor) => attempts(access.scope, claim, cursor)}>
      {(data) => {
        const current = data.items[0];
        if (current?.id !== id || current.review)
          return <p>Review changed. Refresh the page.</p>;
        return (
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                decision = (["accept", "reject", "changes"] as const).find(
                  (x) => x === f.get("decision"),
                );
              if (
                decision &&
                window.confirm("Record the independent technical decision?")
              )
                void run(
                  () =>
                    contribute(
                      access.scope,
                      access.user.csrf,
                      id,
                      {
                        decision,
                        confirmed: true,
                        compliant: f.has("compliant"),
                        summary: String(f.get("summary")),
                        findings: f
                          .getAll("finding")
                          .map((v, i) => i + 1 + ". " + v)
                          .join("\n"),
                      },
                      data.tag,
                    ),
                  () => location.reload(),
                );
            }}
          >
            <p>
              Revision {current.revision} · {current.head}
            </p>
            {current.fields.map((f) => (
              <div key={f.field}>
                <strong>{f.field}</strong>
                {f.lines.map((v, i) =>
                  f.field === "criteria" ? (
                    <label key={i}>
                      {v}
                      <input name="finding" required />
                    </label>
                  ) : (
                    <p key={i}>{v}</p>
                  ),
                )}
              </div>
            ))}
            <label>
              Summary
              <textarea name="summary" required />
            </label>
            <label>
              <input type="checkbox" name="compliant" /> Compliant
            </label>
            <label>
              Technical decision
              <select name="decision" required>
                <option value="">Select</option>
                <option>accept</option>
                <option>changes</option>
                <option>reject</option>
              </select>
            </label>
            <p>
              Technical acceptance does not select a winner or authorize
              payment.
            </p>
            <Button type="submit" loading={pending}>
              Record review
            </Button>
            {feedback}
          </form>
        );
      }}
    </Paged>
  );
}
