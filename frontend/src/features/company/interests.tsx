"use client";
import Link from "next/link";
import { useState } from "react";
import {
  stages,
  type Interest,
  type Stage,
} from "@/services/contracts/company";
import { useLocal, Failure, useBoard, Jump } from "./shared";
export function History({ item: x }: { item: Interest }) {
  return (
    <>
      <small>
        {x.organization} · {x.sender} · {x.status}
      </small>
      <h3>{x.title}</h3>
      <p>{x.message}</p>
      {x.history.map((h) => (
        <small key={h.id}>
          {h.kind} · {h.by} · {new Date(h.at).toUTCString()}
        </small>
      ))}
    </>
  );
}
export function Inbox() {
  const { data, act, message } = useLocal((api) => api.inbox());
  return (
    <div className="co">
      <p>
        Simulated interests only. Acceptance shares no contact information and
        makes no commitment. Opting out suspends access.
      </p>
      <Link href="/workspace/hunter/profile/privacy">Privacy settings</Link>
      <div role="status">{message}</div>
      {!data ? (
        <Failure />
      ) : !data.length ? (
        <p>No available interests.</p>
      ) : (
        data.map((x) => (
          <article key={x.id}>
            <History item={x} />
            {x.status === "Pending" && (
              <div className="row">
                {(["Accepted", "Declined"] as const).map((kind) => (
                  <button
                    key={kind}
                    onClick={() => {
                      if (confirm("Set simulated interest to " + kind + "?"))
                        act((api) => api.respond(x.id, kind, true));
                    }}
                  >
                    {kind === "Accepted" ? "Accept" : "Decline"}
                  </button>
                ))}
              </div>
            )}
          </article>
        ))
      )}
    </div>
  );
}
export function Compose({ slug }: { slug: string }) {
  const { board, run } = useBoard(),
    [title, set] = useState(""),
    [message, write] = useState(""),
    [review, show] = useState(false);
  const existing = board.threads.find((x) => x.slug === slug);
  return (
    <section>
      <h2>Professional interest</h2>
      {existing ? (
        <>
          <History item={existing} />
          <Jump to="interests">View interests</Jump>
        </>
      ) : review ? (
        <>
          <small>
            Confirm local outreach · one per organization and developer
          </small>
          <h3>{title}</h3>
          <p>{message}</p>
          <button onClick={() => show(false)}>Edit draft</button>
          <button
            onClick={() =>
              run({ kind: "Send", title, message, slug, confirmed: true })
            }
          >
            Confirm simulated send
          </button>
        </>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            show(true);
          }}
        >
          <p>
            Draft · plain text only. No links, contact details or external
            delivery.
          </p>
          <label>
            Opportunity context
            <input
              required
              minLength={4}
              maxLength={80}
              value={title}
              onChange={(e) => set(e.target.value)}
            />
          </label>
          <label>
            Professional message · 20–500 characters
            <input
              required
              minLength={20}
              maxLength={500}
              value={message}
              onChange={(e) => write(e.target.value)}
            />
          </label>
          <button>Review interest</button>
        </form>
      )}
    </section>
  );
}
export function Threads({ pipeline }: { pipeline: boolean }) {
  const { board: b, run } = useBoard();
  return (
    <>
      <p>
        Local simulation · pipeline organization never changes a developer
        response. No external communication, evaluation or hiring.
      </p>
      {pipeline && (
        <section>
          <h2>Saved · {b.saved.length}</h2>
          <Jump to="shortlist">Open shortlist</Jump>
        </section>
      )}
      {!b.threads.length && <Jump to="talent">Find consenting developers</Jump>}
      <div className="co-grid">
        {b.threads.map((x) => (
          <article key={x.id}>
            <Jump to={"talent/" + x.slug}>
              {b.people.find((p) => p.slug === x.slug)?.name}
            </Jump>
            <History item={x} />
            {x.status === "Pending" && (
              <button
                onClick={() => {
                  if (confirm("Withdraw this interest permanently?"))
                    run({ kind: "Withdrawn", id: x.id, confirmed: true });
                }}
              >
                Withdraw
              </button>
            )}
            {pipeline && x.stage && (
              <label>
                Internal stage
                <select
                  value={x.stage}
                  onChange={(e) =>
                    run({
                      kind: "Move",
                      id: x.id,
                      stage: e.target.value as Stage,
                    })
                  }
                >
                  {stages.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
