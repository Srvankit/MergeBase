"use client";
import Link from "next/link";
import { Desk } from "../identity/desk";
import { Paged, type Access } from "../identity/live";
import { portfolio, history } from "@/services/api/funding";
import { Proposals } from "./governance";
import { CashChart } from "../hunter/visuals";
import "../hunter/hunter.css";

type History = Extract<
  Awaited<ReturnType<typeof history>>,
  { state: "confirmed" }
>["value"];
function FundingChart({ items }: History) {
  let total = 0;
  const confirmed = items
    .flatMap((item) =>
      item.kind === "funding" && item.state === "confirmed"
        ? [{ id: item.id, at: item.at, amount: { minorUnits: item.total } }]
        : [],
    )
    .sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
  const series = [];
  for (const p of confirmed) {
    total += p.amount.minorUnits;
    series.push({ p, total });
  }
  if (!series.length) return <p>No confirmed funding on this page.</p>;
  if (!Number.isSafeInteger(total)) return <p>Page total unavailable.</p>;
  return (
    <div className="board">
      <section className="pane chart">
        <h3>Confirmed simulated funding on this page</h3>
        <p>Including fees, by intent creation date.</p>
        <CashChart
          series={series}
          period={0}
          today={series[series.length - 1]!.p.at}
          label="funding"
        />
      </section>
    </div>
  );
}
export function Transactions({ access }: { access: Access }) {
  return (
    <Paged load={(cursor) => history(access.scope, cursor)}>
      {(data) => (
        <section>
          <h2>Simulated transactions</h2>
          <FundingChart {...data} />
          {!data.items.length && <p>No transactions on this page.</p>}
          {data.items.map((x) => (
            <article key={x.id}>
              <h3>
                {x.kind} · {x.state}
              </h3>
              <p>{x.total} USD cents</p>
              {x.kind === "funding" && (
                <p>
                  Activation ·{" "}
                  {x.bounty ??
                    (x.state === "confirmed"
                      ? "unavailable, check operational hold"
                      : "unavailable")}{" "}
                  · Settlement · {x.settlement ?? "unavailable"}
                </p>
              )}
            </article>
          ))}
        </section>
      )}
    </Paged>
  );
}
export function FunderDesk() {
  return (
    <Desk role="Funder" title="Funding workspace">
      {(access) => (
        <>
          <div className="row">
            <Link href="/bounties/create">Create proposal</Link>
            <Link href="/bounties/drafts">Drafts</Link>
          </div>
          <h2>Portfolio</h2>
          <Paged load={(cursor) => portfolio(access.scope, cursor)}>
            {(data) => (
              <div className="tiles">
                {!data.items.length && <p>No projects on this page.</p>}
                {data.items.map((x) => (
                  <article key={x.id}>
                    <h3>{x.title}</h3>
                    <p>
                      {x.funding
                        ? "Simulated funding · " + x.funding.state
                        : "No funding receipt"}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </Paged>
          <h2>Proposals</h2>
          <Proposals access={access} />
          <Transactions access={access} />
        </>
      )}
    </Desk>
  );
}
