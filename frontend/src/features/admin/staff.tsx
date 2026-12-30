"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  staffSession,
  exit,
  report,
  inspect,
  financialDecision,
  type Area,
} from "@/services/api/operator";
import { coordinate, createScope, type Scope } from "@/services/api/scope";
import { Resource, useCommand } from "../identity/live";
import "../workflows/flow.css";
function Reports({
  scope,
  csrf,
  area,
  target,
}: {
  scope: Scope;
  csrf: string;
  area: Area;
  target?: string;
}) {
  const { run, pending, feedback } = useCommand();
  return (
    <section>
      <h2>{area}</h2>
      {feedback}
      <Resource load={() => report(scope, area, target)}>
        {({ rows, tag }) => (
          <>
            {!rows.length && <p>No records.</p>}
            {rows.map((r) => (
              <article key={r.id}>
                <h3>
                  {r.title} · {r.status}
                </h3>
                {r.fields.map(([k, v]) => (
                  <p key={k}>
                    {k} · {String(v)}
                  </p>
                ))}
                {(area === "disputes" || area === "settlements") &&
                  r.decisionTag && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const reason = String(
                          new FormData(e.currentTarget).get("reason"),
                        );
                        if (
                          r.decisionTag &&
                          confirm(
                            area === "settlements"
                              ? "Authorize this simulated settlement?"
                              : "Acknowledge receipt without resolving this dispute?",
                          )
                        )
                          void run(
                            () =>
                              financialDecision(
                                scope,
                                csrf,
                                area,
                                r.id,
                                r.decisionTag!,
                                reason,
                              ),
                            () => location.reload(),
                          );
                      }}
                    >
                      <label>
                        Reason
                        <input name="reason" maxLength={2000} required />
                      </label>
                      <button disabled={pending}>
                        {area === "settlements"
                          ? "Authorize simulated settlement"
                          : "Acknowledge dispute"}
                      </button>
                    </form>
                  )}
                {["users", "repositories", "bounties", "verification"].includes(
                  area,
                ) &&
                  (target ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const reason = String(
                          new FormData(e.currentTarget).get("reason"),
                        );
                        if (confirm("Record inspection?"))
                          void run(
                            () => inspect(scope, csrf, area, r.id, tag, reason),
                            () => {},
                          );
                      }}
                    >
                      <label>
                        Reason
                        <input required maxLength={2000} name="reason" />
                      </label>
                      <button disabled={pending}>Record inspection</button>
                    </form>
                  ) : (
                    <a href={"/admin?area=" + area + "&target=" + r.id}>
                      Inspect
                    </a>
                  ))}
              </article>
            ))}
            {(area === "disputes" || area === "settlements") && (
              <p>
                Only eligible decisions with independent staff gateway proof are
                available. Financial processing is simulated.
              </p>
            )}
          </>
        )}
      </Resource>
    </section>
  );
}
function Console() {
  const [scope] = useState(() => createScope("staff"));
  const [locked, lock] = useState(false);
  const { run, pending, feedback } = useCommand();
  useEffect(() => {
    const channel = coordinate(scope),
      stop = scope.subscribe(() => lock(true));
    const hide = () => scope.invalidate();
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", hide);
    return () => {
      stop();
      channel.close();
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", hide);
    };
  }, [scope]);
  if (locked)
    return (
      <p role="alert">
        Check staff session before continuing. {feedback}
        <button disabled={pending} onClick={() => location.reload()}>
          Refresh
        </button>
      </p>
    );
  const params = new URLSearchParams(location.search);
  return (
    <Resource load={() => staffSession(scope)}>
      {(s) => {
        if (s.kind === "challenge")
          return <p>Sign in through the trusted staff gateway with MFA.</p>;
        const area = s.areas.find((x) => x === params.get("area"));
        return (
          <>
            <Expiry scope={scope} at={s.expiresAt} />
            <button
              onClick={() => {
                void run(
                  () => exit(scope, s.csrf),
                  () => {
                    const channel = coordinate(scope);
                    channel.clear();
                    channel.close();
                    location.reload();
                  },
                );
              }}
            >
              Operator logout
            </button>
            <nav>
              {s.areas.map((a) => (
                <a key={a} href={"/admin?area=" + a}>
                  {a}{" "}
                </a>
              ))}
            </nav>
            {area &&
            [
              "risk",
              "contributions",
              "appeals",
              "audit",
              "policies",
              "permissions",
              "activity",
            ].includes(area) ? (
              <p role="status">This report is unavailable.</p>
            ) : area ? (
              <Reports
                scope={scope}
                csrf={s.csrf}
                area={area}
                target={params.get("target") ?? undefined}
              />
            ) : (
              <p>Select an authorized report. Other reports are unavailable.</p>
            )}
          </>
        );
      }}
    </Resource>
  );
}
function Expiry({ scope, at }: { scope: Scope; at: string }) {
  useEffect(() => {
    const t = setTimeout(() => scope.invalidate(), Date.parse(at) - Date.now());
    return () => clearTimeout(t);
  }, [scope, at]);
  return null;
}
export function Staff() {
  const staff = useSyncExternalStore(
    () => () => {},
    () =>
      location.origin ===
      (process.env.NEXT_PUBLIC_MB_STAFF ?? "https://127.0.0.1:3443"),
    () => false,
  );
  return (
    <main className="flow">
      <h1>Oversight</h1>
      {staff ? <Console /> : <p>Staff origin required.</p>}
    </main>
  );
}
