import { useState } from "react";
import { ledger, cost } from "./finance";
import { stamp, utc } from "../hunter/analytics";
import {
  type Props,
  Head,
  Empty,
  money,
  transaction,
  LinkTitle,
  Print,
  base,
} from "./common";
import type { Entry } from "@/services/contracts/funder";
const types: Record<string, string> = {
  funding: "Funding",
  settlements: "Settlement",
  refunds: "Refund",
};
function Notes({ r }: { r: Entry }) {
  const p = r.project;
  if (r.type === "Refund")
    return (
      <p>
        Requested {money(r.amount)} ·{" "}
        {r.state === "refunded"
          ? "Completed " + money(r.amount)
          : "Awaiting review · no execution"}{" "}
        · Original {p.receipt}. Fee treatment unresolved.
      </p>
    );
  if (r.type === "Settlement")
    return (
      <p>
        Accepted {p.settlement!.submission} · {p.settlement!.state} · Payout{" "}
        {p.settlement!.payout} ·{" "}
        {p.settlement!.disputed
          ? "Dispute open"
          : "Independent settlement checks"}
      </p>
    );
  if (r.type === "Fee") return <p>Included in funding · charged to funder.</p>;
  return (
    <p>
      {r.state === "failed"
        ? "Simulation failed. No activation."
        : r.state === "pending" || r.state === "unknown"
          ? "Await reconciliation. Do not retry. No activation."
          : "Confirmed by the simulation. Settlement remains independent."}
    </p>
  );
}
export function Books({ data, page }: Props & { page: string }) {
  const [q, search] = useState(""),
    [kind, type] = useState(types[page] ?? ""),
    [state, filter] = useState(""),
    [from, start] = useState(""),
    [to, end] = useState(""),
    [sort, order] = useState("Newest"),
    [index, set] = useState(0);
  const rows = ledger(data.projects);
  const found = rows
    .filter(
      (r) =>
        (!kind || kind === r.type) &&
        (!state || state === r.state) &&
        (!from || (r.at !== null && utc(r.at) >= from)) &&
        (!to || (r.at !== null && utc(r.at) <= to)) &&
        [
          r.id,
          r.project.spec.title,
          r.project.receipt,
          r.project.source.repo.fullName,
        ]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Amount"
        ? b.amount - a.amount
        : sort === "Oldest"
          ? (a.at ?? Infinity) - (b.at ?? Infinity)
          : (b.at ?? -Infinity) - (a.at ?? -Infinity),
    );
  const size = 8,
    n = Math.min(index, Math.max(0, Math.ceil(found.length / size) - 1));
  return (
    <section className="pane">
      <Head
        title={
          page === "funding"
            ? "Funding history"
            : page === "refunds"
              ? "Refund tracking"
              : page === "settlements"
                ? "Settlement monitoring"
                : "Transaction history"
        }
      />
      <div className="row" onChange={() => set(0)}>
        <input
          aria-label="Find record"
          placeholder="Search reference or project"
          value={q}
          onChange={(e) => search(e.target.value)}
        />
        {page === "transactions" && (
          <select
            aria-label="Record type"
            value={kind}
            onChange={(e) => {
              type(e.target.value);
              filter("");
            }}
          >
            {["", "Funding", "Fee", "Settlement", "Refund"].map((k) => (
              <option key={k} value={k}>
                {k || "All types"}
              </option>
            ))}
          </select>
        )}
        <select
          aria-label="Record status"
          value={state}
          onChange={(e) => filter(e.target.value)}
        >
          {[
            "",
            ...new Set(
              rows.filter((r) => !kind || kind === r.type).map((r) => r.state),
            ),
          ].map((k) => (
            <option key={k} value={k}>
              {k || "All statuses"}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort transactions"
          value={sort}
          onChange={(e) => order(e.target.value)}
        >
          {["Newest", "Oldest", "Amount"].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
      </div>
      <div className="row">
        <label>
          From{" "}
          <input
            type="date"
            value={from}
            onChange={(e) => {
              start(e.target.value);
              set(0);
            }}
          />
        </label>
        <label>
          Through{" "}
          <input
            type="date"
            value={to}
            onChange={(e) => {
              end(e.target.value);
              set(0);
            }}
          />
        </label>
        <small>{found.length} records · UTC</small>
      </div>
      {!found.length && <Empty>No matching transactions.</Empty>}
      {found.slice(n * size, (n + 1) * size).map((r) => (
        <article key={r.id} className="entry">
          <div className="between">
            <small>
              {r.type} · {r.at === null ? "Date unavailable" : stamp(r.at)} ·{" "}
              {r.id}
            </small>
            <span className="badge">{r.state}</span>
          </div>
          <div className="between">
            <LinkTitle p={r.project} />
            <strong>{money(r.amount)}</strong>
          </div>
          {r.type === "Funding" && (
            <small>
              Reward {money(cost(r.project).reward)} + fee{" "}
              {money(cost(r.project).fee)}
            </small>
          )}
          <Notes r={r} />
          <a href={transaction(r.id)}>
            {r.type === "Funding" ? "View demo receipt" : "Inspect record"} →
          </a>
        </article>
      ))}
      {found.length > size && (
        <div className="between">
          <button disabled={!n} onClick={() => set(n - 1)}>
            Previous
          </button>
          <small>
            {n + 1} / {Math.ceil(found.length / size)}
          </small>
          <button
            disabled={(n + 1) * size >= found.length}
            onClick={() => set(n + 1)}
          >
            Next
          </button>
        </div>
      )}
    </section>
  );
}
export function ReceiptView({ data, id, account }: Props & { id: string }) {
  const r = ledger(data.projects).find((r) => r.id === id);
  if (!r) return <Empty>Transaction unavailable for this account.</Empty>;
  const p = r.project,
    c = cost(p);
  return (
    <div className="bento">
      <section className="pane paper">
        <Head
          title={
            r.type === "Funding" ? "Demonstration receipt" : r.type + " record"
          }
        >
          <Print />
        </Head>
        <span className="micro">
          {id} · {r.at === null ? "Date unavailable" : stamp(r.at)}
        </span>
        <LinkTitle p={p} />
        <div className="between">
          <b>{account.profile.name} · Funder</b>
          <span className="badge">{r.state}</span>
        </div>
        <strong className="figure">{money(r.amount)}</strong>
        <Notes r={r} />
        <div className="entry">
          <small>
            Receipt {p.receipt} · Simulated provider MOCK-{p.receipt}
          </small>
          {Object.entries({
            "Reward allocation": c.reward,
            "Funder fee": c.fee,
            "Funding total": c.total,
          }).map(([label, v]) => (
            <div className="between" key={label}>
              <p>{label}</p>
              <b>{money(v)}</b>
            </div>
          ))}
        </div>
        <p>
          Fictional records only. No proof of payment, invoice or tax validity.
        </p>
      </section>
      <section className="pane">
        <Head title="Related records" />
        {ledger([p]).map((row) => (
          <a className="entry" key={row.id} href={transaction(row.id)}>
            {row.type} · {row.state}
            <small>
              {row.id} · {row.at === null ? "Date unavailable" : stamp(row.at)}
            </small>
          </a>
        ))}
        <a href={base + "/transactions"}>All transactions →</a>
      </section>
    </div>
  );
}
