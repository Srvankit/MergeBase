"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Live,
  Resource,
  Paged,
  findPage,
  useCommand,
  type Access,
} from "../identity/live";
import {
  drafts,
  saveDraft,
  discard,
  propose,
  proposals,
  consent,
  decide,
  modes,
  type Draft,
  type Spec,
} from "@/services/api/governance";
import { fields } from "@/services/api/market";
import { initiate, reconcile } from "@/services/api/funding";
import { watchReceipt } from "@/services/api/polling";
import { Button, Card } from "@/components/ui/core";
import "./flow.css";

export function Editor({ issue, edit }: { issue?: string; edit?: string }) {
  return (
    <Live>
      {(access) => (
        <Resource
          load={(signal) =>
            findPage((cursor) => drafts(access.scope, cursor), edit, signal)
          }
        >
          {(data) => {
            const previous = data.items.find((d) => d.id === edit);
            if (edit && !previous)
              return <p role="alert">Draft unavailable.</p>;
            return (
              <Form
                access={access}
                tag={data.tag}
                previous={previous}
                issue={issue}
              />
            );
          }}
        </Resource>
      )}
    </Live>
  );
}
function Form({
  access,
  tag,
  previous,
  issue,
}: {
  access: Access;
  tag: string;
  previous?: Draft;
  issue?: string;
}) {
  const { pending, run, feedback } = useCommand();
  const [mode, setMode] = useState(previous?.terms?.mode ?? modes[0]);
  return (
    <form
      className="flow-grid"
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const text = (k: string) => String(f.get(k) ?? "").trim();
        const values: Spec = {};
        for (const field of fields)
          if (text(field))
            values[field] = ["criteria", "tech", "deliverables"].includes(field)
              ? text(field).split(/\r?\n/).filter(Boolean)
              : text(field);
        const quote = {
          mode,
          durationDays: Number(f.get("durationDays")),
          slots:
            mode === modes[0]
              ? 1
              : mode === modes[2]
                ? 0
                : Number(f.get("slots")),
          rewardMinor: Number(f.get("rewardMinor")),
        };
        const id = previous?.issueId ?? text("issueId");
        if (
          (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") ===
          "submit"
        ) {
          if (
            window.confirm(
              "Submit this immutable proposal? Your draft will remain available.",
            )
          )
            void run(
              () => propose(access, id, values, quote),
              () => location.assign("/workspace/funder"),
            );
        } else
          void run(
            () =>
              saveDraft(
                access,
                tag,
                id,
                values,
                text("rewardMinor") ? quote : undefined,
                previous,
              ),
            () => location.assign("/bounties/drafts"),
          );
      }}
    >
      <div className="stack">
        <h1 className="text-3xl font-semibold">
          {previous ? "Edit draft" : "Propose a bounty"}
        </h1>
        <label>
          Issue ID
          <input
            name="issueId"
            defaultValue={previous?.issueId ?? issue}
            readOnly={!!previous}
            required
          />
        </label>
        {fields.map((k) => {
          const v = previous?.values[k];
          const list = ["deliverables", "tech", "criteria"].includes(k);
          return (
            <label key={k}>
              <span className="capitalize">{k}</span>
              {list ? " (one per line)" : ""}
              {k === "difficulty" ? (
                <select name={k} defaultValue={String(v ?? "")} required>
                  <option value="">Choose difficulty</option>
                  {["Beginner", "Intermediate", "Advanced", "Expert"].map(
                    (x) => (
                      <option key={x}>{x}</option>
                    ),
                  )}
                </select>
              ) : (
                <textarea
                  name={k}
                  required
                  minLength={k === "title" ? 10 : 1}
                  maxLength={k === "title" ? 150 : 2000}
                  defaultValue={Array.isArray(v) ? v.join("\n") : v}
                />
              )}
            </label>
          );
        })}
      </div>
      <Card className="stack">
        <h2>Competition terms</h2>
        <label>
          Mode
          <select
            value={mode}
            onChange={(e) =>
              setMode(modes.find((m) => m === e.target.value) ?? modes[0])
            }
          >
            {modes.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        {mode === modes[1] && (
          <label>
            Slots
            <input
              name="slots"
              type="number"
              min={2}
              max={5}
              required
              defaultValue={previous?.terms?.slots ?? 2}
            />
          </label>
        )}
        <label>
          Reward in USD cents
          <input
            name="rewardMinor"
            required
            type="number"
            min={2500}
            max={500000}
            defaultValue={previous?.terms?.rewardMinor}
          />
        </label>
        <label>
          Duration in days
          <input
            name="durationDays"
            required
            type="number"
            min={3}
            max={90}
            defaultValue={previous?.terms?.durationDays}
          />
        </label>
        <Button
          type="submit"
          value="draft"
          formNoValidate
          variant="outline"
          disabled={pending}
        >
          Save draft
        </Button>
        <Button type="submit" value="submit" disabled={pending}>
          Submit proposal
        </Button>
        {feedback}
      </Card>
    </form>
  );
}
export function Drafts() {
  const { run, pending, feedback } = useCommand();
  return (
    <Live>
      {(access) => (
        <Paged load={(cursor) => drafts(access.scope, cursor)}>
          {(data) => (
            <div className="stack">
              <h1>Drafts</h1>
              {feedback}
              {!data.items.length && <p>No saved drafts.</p>}
              {data.items.map((d) => (
                <Card className="stack" key={d.id}>
                  <Link href={"/bounties/create?edit=" + d.id}>
                    {d.values.title || "Untitled draft"}
                  </Link>
                  <Button
                    variant="outline"
                    disabled={pending}
                    onClick={() => {
                      if (window.confirm("Discard this draft?"))
                        void run(
                          () => discard(access, d.id, data.tag),
                          () => location.reload(),
                        );
                    }}
                  >
                    Discard
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </Paged>
      )}
    </Live>
  );
}
export function Proposals({ access }: { access: Access }) {
  const [cursor, move] = useState<string>();
  return (
    <Resource
      key={cursor ?? "first"}
      load={() => proposals(access.scope, cursor)}
    >
      {(data) => (
        <div className="stack">
          {!data.items.length && <p>No current proposals.</p>}
          {data.items.map((p) => (
            <Card key={p.id} className="stack">
              <h2>{p.title}</h2>
              <p>
                Edition {p.edition} · {p.status}
              </p>
              <ProposalReview access={access} id={p.id} />
            </Card>
          ))}
          {data.cursor && (
            <Button onClick={() => move(data.cursor)}>Next page</Button>
          )}
        </div>
      )}
    </Resource>
  );
}
export function ProposalReview({ access, id }: { access: Access; id: string }) {
  const [open, set] = useState(false);
  return (
    <details onToggle={(e) => set(e.currentTarget.open)}>
      <summary>Review proposal</summary>
      {open && <Review access={access} id={id} />}
    </details>
  );
}
function Review({ access, id }: { access: Access; id: string }) {
  const { pending, run, feedback } = useCommand();
  const [receipt, setReceipt] = useState<string>();
  const [locked, lock] = useState(false);
  return (
    <Resource load={() => consent(access.scope, id)}>
      {(data) => (
        <div className="stack">
          {data.submission.fields.map(({ field, lines }) => (
            <div key={field}>
              <strong className="capitalize">{field}</strong>
              {lines.map((v, i) => (
                <p className="whitespace-pre-wrap" key={i}>
                  {v}
                </p>
              ))}
            </div>
          ))}
          <p>
            {data.submission.terms.mode} · {data.submission.terms.slots} slots ·{" "}
            {data.submission.terms.durationDays} days
          </p>
          <p>
            Simulated USD cents · Reward {data.submission.terms.rewardMinor} ·
            Fee {data.fee} · Total {data.total}
          </p>
          <p>Maintainer consent · {data.state}</p>
          {access.user.active === "Maintainer" && (
            <form
              className="stack"
              onSubmit={(e) => {
                e.preventDefault();
                const f = new FormData(e.currentTarget);
                const decision = (
                  ["Granted", "Denied", "Revoked"] as const
                ).find((x) => x === f.get("decision"));
                if (
                  decision &&
                  window.confirm("Record this independent decision?")
                )
                  void run(
                    () =>
                      decide(
                        access,
                        id,
                        data.tag,
                        data.submission.edition,
                        decision,
                        String(f.get("summary")),
                        String(f.get("findings")),
                      ),
                    () => location.reload(),
                  );
              }}
            >
              <label>
                Summary
                <textarea required name="summary" />
              </label>
              <label>
                Findings
                <textarea required name="findings" />
              </label>
              <label>
                Decision
                <select name="decision" required>
                  <option value="">Select</option>
                  {(data.current ? ["Revoked"] : ["Granted", "Denied"]).map(
                    (d) => (
                      <option key={d}>{d}</option>
                    ),
                  )}
                </select>
              </label>
              <Button type="submit" disabled={pending}>
                Record decision
              </Button>
            </form>
          )}
          {access.user.active === "Funder" && data.current && !receipt && (
            <Button
              disabled={pending || locked}
              onClick={() => {
                if (
                  window.confirm("Initiate simulated funding for this edition?")
                ) {
                  lock(true);
                  void run(
                    () =>
                      initiate(
                        access.scope,
                        access.user.csrf,
                        id,
                        data.submission.edition,
                        data.tag,
                        true,
                      ),
                    (result) => setReceipt(result.id),
                  );
                }
              }}
            >
              Initiate simulated funding
            </Button>
          )}
          {feedback}
          {receipt && <Receipt access={access} id={receipt} />}
        </div>
      )}
    </Resource>
  );
}
export function Receipt({ access, id }: { access: Access; id: string }) {
  const [state, set] = useState<
    Awaited<ReturnType<typeof reconcile>> | "manual" | "purge"
  >();
  useEffect(() => watchReceipt(access.scope, id, set), [access.scope, id]);
  if (!state || state === "purge")
    return <p role="status">Checking simulated funding…</p>;
  if (state === "manual" || state.state !== "confirmed")
    return (
      <div role="status">
        Outcome unknown.{" "}
        <Button onClick={async () => set(await reconcile(access.scope, id))}>
          Reconcile
        </Button>
      </div>
    );
  const x = state.value;
  return (
    <p role="status">
      Simulated funding · {x.state} · Bounty {x.bounty ?? "not activated"} ·
      Settlement {x.settlement ?? "unavailable"}
    </p>
  );
}
