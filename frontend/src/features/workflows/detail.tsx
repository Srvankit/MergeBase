"use client";
import Link from "next/link";
import { ChallengeBrief } from "../learning/brief";
import { identity, useIdentity } from "../identity/session";
import { useEffect, useState } from "react";
import { Bookmark, Copy, Activity, ArrowUpRight } from "lucide-react";
import { Badge, Button, Skeleton } from "@/components/ui/core";
import {
  detailPath,
  type Actor,
  type Scenario,
} from "@/services/contracts/workflows";
import type {
  Opportunity,
  Funded,
  Library,
} from "@/services/contracts/marketplace";
import { workflows as service } from "@/services/providers/mock-workflows";
import { asOf } from "@/mocks/marketplace";
import { localLibrary, toggleSaved, recordView } from "../marketplace/library";
import { deadline, freshness, utc } from "../marketplace/presentation";
import { formatMoney } from "@/lib/money";
import { Repo, Specification } from "./common";
import { Participation } from "./participation";
function Timeline({
  o,
  actor,
  scenario,
}: {
  o: Funded;
  actor: Actor;
  scenario: Scenario;
}) {
  const life = service.lifecycle(o, actor, scenario);
  return (
    <section className="well stack">
      <h2>
        <Activity /> Lifecycle
      </h2>
      <p>Illustrative snapshot · {o.simulatedAt ?? asOf}</p>
      <details open>
        <summary>Illustrative activity</summary>
        <ol className="track">
          {[
            "Draft created",
            "Maintainer approval",
            "Funding confirmed",
            "Activated",
          ].map((event, i) => (
            <li key={event}>
              {event} ·{" "}
              {new Date(Date.parse(o.created) - (3 - i) * 60000)
                .toISOString()
                .replace(".000Z", " UTC")
                .replace("T", " ")}
            </li>
          ))}
        </ol>
      </details>
      <ol className="track">
        {Object.entries(life).map(([k, v], i) => (
          <li
            className="row justify-between"
            key={k + v}
            style={{ animationDelay: i * 35 + "ms" }}
          >
            <span className="capitalize">{k}</span>
            <code>{v}</code>
          </li>
        ))}
      </ol>
      <details>
        <summary>What happens after a claim?</summary>
        <p>
          Submission → review → maintainer acceptance → settlement review →
          authorized payout. Each requires a separate decision. Expiry or
          cancellation closes new claims while eligible earlier work retains
          review rights. Disputes pause settlement.
        </p>
      </details>
    </section>
  );
}
export function Detail({
  id,
  kind,
}: {
  id: string;
  kind: Opportunity["kind"];
}) {
  const [currentSession] = useState(() => identity.capture());
  const [library, setLibrary] = useState<Library>(),
    [notice, setNotice] = useState(""),
    [scenario, setScenario] = useState<Scenario>("normal");
  useIdentity();
  const { actor } = identity.scope();
  const [, update] = useState(0);
  const o = service.catalog().find((x) => x.id === id && x.kind === kind);
  useEffect(() => {
    const demo = new URLSearchParams(location.search).get("demo");
    const l = localLibrary.read();
    const next = o ? recordView(l, id) : l;
    if (o && l.recent[0] !== id && currentSession()) localLibrary.write(next);
    void Promise.resolve().then(() => {
      setLibrary(next);
      if (
        process.env.NODE_ENV === "development" &&
        (demo === "expired" || demo === "cancelled" || demo === "dispute")
      )
        setScenario(demo);
    });
  }, [id, o, currentSession]);
  if (!library)
    return (
      <div role="status" className="stack min-h-screen">
        <p>Loading opportunity…</p>
        <div className="flow-grid">
          <div className="well stack">
            <Skeleton />
            <Skeleton />
            <Skeleton />
          </div>
          <div className="well stack">
            <Skeleton />
            <Skeleton />
          </div>
        </div>
      </div>
    );
  if (!o)
    return (
      <div className="stack">
        <h1>Opportunity not found</h1>
        <a href="/marketplace">Browse marketplace →</a>
      </div>
    );
  const saved = library.saved.includes(id);
  const related = service
    .catalog()
    .filter((x) => x.kind === kind && x.id !== id && x.language === o.language)
    .slice(0, 3);
  const approval = o.kind === "practice" ? undefined : service.consent(o);
  const linked =
    o.kind === "discover" || o.kind === "requested"
      ? service
          .catalog()
          .find((x) => x.kind === "funded" && x.bounty.issueId === o.issue.id)
      : undefined;
  const status =
    o.kind === "funded" ? service.lifecycle(o, actor, scenario) : undefined;
  return (
    <div className="stack enter">
      <div className="row justify-between">
        <a className="kicker" href={"/marketplace?category=" + kind}>
          ← {kind} / {id}
        </a>
        <div className="row">
          <Button
            variant="outline"
            aria-pressed={saved}
            onClick={() => {
              const next = toggleSaved(library, id);
              setLibrary(next);
              setNotice(
                currentSession() && localLibrary.write(next)
                  ? saved
                    ? "Bookmark removed"
                    : "Saved locally"
                  : "Session only",
              );
            }}
          >
            <Bookmark fill={saved ? "currentColor" : "none"} />
            {saved ? "Saved" : "Save"}
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(
                  location.origin + detailPath(o),
                );
                setNotice("Link copied");
              } catch {
                setNotice(location.origin + detailPath(o));
              }
            }}
          >
            <Copy /> Share
          </Button>
        </div>
      </div>
      {notice && <span role="status">{notice}</span>}
      <div className="flow-grid">
        <div className="stack bodycol">
          <header className="stack">
            <div className="row">
              <Badge tone="primary">
                {status?.bounty ??
                  (kind === "practice"
                    ? "Unpaid practice"
                    : linked
                      ? "Linked bounty"
                      : "Unfunded")}
              </Badge>
              <span className="meta">
                {o.kind === "practice"
                  ? o.track
                  : o.repo.fullName + " / #" + o.issue.number}
              </span>
            </div>
            <h1>{o.title}</h1>
            <p>{o.description}</p>
            <div className="row">
              {[o.difficulty, ...new Set(o.tech)].map((t) => (
                <Badge key={t}>{t}</Badge>
              ))}
            </div>
            <small>
              Updated {utc(o.updated)} · {o.updated.slice(11, 16)} UTC ·{" "}
              {o.labels.join(" / ")}
            </small>
          </header>
          {o.kind === "funded" && (
            <Specification s={service.specification(o)} />
          )}
          {o.kind === "discover" && (
            <section className="stack well">
              <h2>Contribution guide</h2>
              <p>
                {o.requirements} Check repository policy before proposing
                changes. Public discovery alone grants no approval or reward.
              </p>
              <p>{freshness(o.updated, asOf)}</p>
            </section>
          )}
          {o.kind === "practice" && (
            <section className="well stack">
              <h2>Learning objective</h2>
              <ChallengeBrief id={o.id} />
              <p>{o.objective}</p>
              <h3>Technical requirements</h3>
              <p>
                Use {o.tech.join(", ")} locally. Document a minimal example and
                explain the result.
              </p>
              <h3>Outcome</h3>
              <p>
                Learn to isolate failures and communicate reproducible evidence.
                No paid history or credential.
              </p>
            </section>
          )}
          {o.kind === "requested" && (
            <div className="well stack">
              <h2>Community proposal</h2>
              <p>
                {o.status} · Created {utc(o.created)} · {o.interest} interested
              </p>
              <p>
                An independent funder must define the specification, obtain
                consent and receive simulated funding confirmation. Interest
                alone cannot activate a bounty.
              </p>
            </div>
          )}
          {o.kind !== "practice" && approval && (
            <Repo o={o} approval={approval} />
          )}
          {o.kind === "funded" && (
            <Timeline o={o} actor={actor} scenario={scenario} />
          )}
          {related.length > 0 && (
            <div className="stack well">
              <h2>Related opportunities</h2>
              {related.map((x) => (
                <a key={x.id} className="cut" href={detailPath(x)}>
                  {x.title} <ArrowUpRight />
                </a>
              ))}
            </div>
          )}
        </div>
        <aside className="well etched stack">
          {o.kind === "funded" ? (
            <>
              <span className="kicker">USD · SIMULATED REWARD</span>
              <strong className="figure">{formatMoney(o.bounty.reward)}</strong>
              <p>Funding confirmed in sandbox · No payout authorized.</p>
              <div className="cut">
                <b>
                  {scenario === "expired"
                    ? "Expired"
                    : scenario === "cancelled"
                      ? "Cancelled"
                      : scenario === "dispute"
                        ? "Dispute open"
                        : o.availability}
                </b>
                <p>
                  {o.deadline.replace("T", " ").replace(".000Z", " UTC")} ·{" "}
                  {scenario === "normal" &&
                    deadline(o.deadline, o.simulatedAt ?? asOf)}
                </p>
              </div>
              {service.needsRecovery() ? (
                <p role="alert">
                  Participation is paused.{" "}
                  <Link href="/bounties/drafts">
                    Review workflow recovery options
                  </Link>
                </p>
              ) : (
                <Participation
                  o={o}
                  actor={actor}
                  select={identity.scenario}
                  scenario={scenario}
                  refresh={() => update((x) => x + 1)}
                />
              )}
            </>
          ) : o.kind === "practice" ? (
            <>
              <span className="kicker">PRACTICE · UNPAID</span>
              <strong className="figure">{o.hours}h</strong>
              <p>Estimated effort</p>
              <Link
                className="action"
                data-look="primary"
                href={"/workspace/learner/practice/" + o.id}
              >
                Open practice workspace
              </Link>
            </>
          ) : (
            <>
              <span className="kicker">
                {o.kind === "requested" ? "REQUESTED · USD" : "PUBLIC ISSUE"}
              </span>
              <strong className="figure">
                {o.kind === "requested"
                  ? o.amount
                    ? formatMoney(o.amount)
                    : "Open amount"
                  : "No reward"}
              </strong>
              <p>No funds collected. This listing cannot be claimed.</p>
              {linked ? (
                <a href={detailPath(linked)}>View linked bounty →</a>
              ) : (
                <>
                  {o.kind === "discover" && (
                    <a
                      className="action"
                      data-look="primary"
                      href={"/requests/create?issue=" + id}
                    >
                      Request funding
                    </a>
                  )}
                  <a
                    className="action"
                    data-look="outline"
                    href={
                      "/bounties/create?issue=" +
                      (service.sources().find((s) => s.issue.id === o.issue.id)
                        ?.id ?? id)
                    }
                  >
                    Create bounty
                  </a>
                </>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
