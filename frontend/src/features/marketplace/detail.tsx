"use client";
import { useCallback, useEffect, useState } from "react";
import { Competition } from "../workflows/work";
import Link from "next/link";
import { Live, Resource, useCommand, type Actor } from "../identity/live";
import {
  detail,
  publicSpec,
  remember,
  loadLibrary,
  saveLibrary,
  guestReferences,
  storeGuest,
  requestIssue,
} from "@/services/api/market";
import type { Scope } from "@/services/api/scope";
import { Button } from "@/components/ui/core";
import { opportunity } from "@/services/api/decode";
type Props = {
  id: string;
  kind: "funded" | "discover" | "requested" | "practice";
};
export function Detail({ id, kind }: Props) {
  try {
    if (!opportunity(id).startsWith(kind + "-")) throw Error();
  } catch {
    return <p role="alert">Opportunity unavailable.</p>;
  }
  return (
    <Live guest={(scope) => <Current scope={scope} id={id} />}>
      {({ scope, user }) => <Current scope={scope} user={user} id={id} />}
    </Live>
  );
}
function Current({
  scope,
  user,
  id,
}: {
  scope: Scope;
  user?: Actor;
  id: string;
}) {
  const load = useCallback(
    (signal: AbortSignal) => detail(scope, id, signal),
    [scope, id],
  );
  const spec = useCallback(
    (signal: AbortSignal) => publicSpec(scope, id.slice(7), signal),
    [scope, id],
  );
  return (
    <Resource load={load}>
      {(item) => (
        <div className="flow-grid">
          <article className="stack">
            <span className="meta">{item.kind}</span>
            <h1 className="text-3xl font-semibold">{item.title}</h1>
            {item.repository && (
              <p>
                {item.repository.name} · Trust {item.repository.verification}
              </p>
            )}
            {item.summary && <p>{item.summary}</p>}
            {item.reward && (
              <Resource load={spec}>
                {(entries) => (
                  <section className="stack">
                    <h2>Published specification</h2>
                    {entries.map(({ field, lines }) => (
                      <div className="id-panel" key={field}>
                        <h3 className="capitalize">{field}</h3>
                        {lines.map((line, i) => (
                          <p className="whitespace-pre-wrap" key={i}>
                            {line}
                          </p>
                        ))}
                      </div>
                    ))}
                  </section>
                )}
              </Resource>
            )}
          </article>
          <aside className="stack">
            {item.availability && (
              <p role="status">Availability &middot; {item.availability}</p>
            )}
            {user?.active === "Hunter" &&
              item.kind === "funded" &&
              item.availability !== "Restricted" && (
                <Competition access={{ scope, user }} id={id.slice(7)} />
              )}
            <History scope={scope} user={user} id={id} />
            {item.reward && (
              <strong>Simulated USD {item.reward.minorUnits} cents</strong>
            )}
            {item.kind === "practice" && (
              <Link href="/learn">Open Learning Centre</Link>
            )}
            {item.issueId && item.kind !== "funded" && user && (
              <>
                <Link href={"/bounties/create?issue=" + item.issueId}>
                  Propose a bounty
                </Link>
                <Request scope={scope} user={user} issue={item.issueId} />
              </>
            )}
            <Link href="/marketplace?category=recent">Recently viewed</Link>
          </aside>
        </div>
      )}
    </Resource>
  );
}
function History({
  scope,
  user,
  id,
}: {
  scope: Scope;
  user?: Actor;
  id: string;
}) {
  const [warning, show] = useState("");
  useEffect(() => {
    const ticket = scope.begin();
    async function update() {
      if (!user) {
        storeGuest(localStorage, remember(guestReferences(localStorage), id));
        return;
      }
      const current = await loadLibrary(scope);
      if (!ticket.current()) return;
      if (current.state !== "confirmed") throw Error();
      if (current.value.data.recent[0] === id) return;
      const result = await saveLibrary(
        scope,
        user.csrf,
        remember(current.value.data, id),
        current.value.edition,
      );
      if (result.state !== "confirmed") throw Error();
    }
    update()
      .catch(() => {
        if (ticket.current()) show("Could not confirm recent history.");
      })
      .finally(ticket.finish);
    return ticket.cancel;
  }, [scope, user, id]);
  return <span role="status">{warning}</span>;
}
function Request({
  scope,
  user,
  issue,
}: {
  scope: Scope;
  user: Actor;
  issue: string;
}) {
  const { run, pending, feedback } = useCommand();
  const [sent, done] = useState(false);
  if (sent)
    return (
      <p role="status">
        Request recorded.{" "}
        <Link href="/marketplace?category=requested">View requests</Link>
      </p>
    );
  return (
    <form
      className="stack"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        void run(
          () =>
            requestIssue(
              scope,
              user.csrf,
              issue,
              String(f.get("why")),
              String(f.get("impact")),
              Number(f.get("amount")),
            ),
          () => done(true),
        );
      }}
    >
      <label>
        Why fund this issue?
        <textarea name="why" required maxLength={2000} />
      </label>
      <label>
        Expected impact
        <textarea name="impact" required maxLength={2000} />
      </label>
      <label>
        Suggested USD cents
        <input name="amount" required type="number" min={2500} max={500000} />
      </label>
      <Button loading={pending} type="submit">
        Request funding
      </Button>
      {feedback}
    </form>
  );
}
