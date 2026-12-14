import * as m from "motion/react-m";
import { detailPath } from "@/services/contracts/workflows";
import { memo, type ReactNode } from "react";
import {
  BadgeCheck,
  Bookmark,
  Clock3,
  GitBranch,
  GraduationCap,
  ShieldQuestion,
  Users,
  Activity,
} from "lucide-react";
import { Dialog, Tooltip } from "@/components/ui/interactive";
import { Badge, IconButton } from "@/components/ui/core";
import {
  Currency,
  Reward,
  Tags,
  Deadline,
  DifficultyBadge,
} from "@/components/shared/domain";
import { modes, type Opportunity } from "@/services/contracts/marketplace";
import type { UtcTimestamp } from "@/types/domain";
import {
  deadline,
  freshness,
  participation,
  trustText,
  utc,
} from "./presentation";
function Match({ text, q }: { text: string; q: string }) {
  const at = text.toLowerCase().indexOf(q.toLowerCase());
  return !q || at < 0 ? (
    text
  ) : (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + q.length)}</mark>
      {text.slice(at + q.length)}
    </>
  );
}
function Source({ item: o }: { item: Opportunity }) {
  if (o.kind === "practice")
    return (
      <span className="row gap-2 meta">
        <GraduationCap size={18} />
        {o.track} · Practice
      </span>
    );
  const trust = o.repo.trust;
  const Shield = trust === "verified" ? BadgeCheck : ShieldQuestion;
  return (
    <div className="source">
      <span className="monogram" aria-hidden>
        {o.repo.fullName.slice(0, 1).toUpperCase()}
      </span>
      <span className="meta">
        {o.repo.fullName} #{o.issue.number}
      </span>
      <Tooltip
        title={trustText[trust]}
        trigger={
          <button
            className="trust"
            aria-label={"Sample repository trust: " + trust}
          >
            <Shield size={15} />
            {trust}
          </button>
        }
      />
    </div>
  );
}
function Value({ item: o }: { item: Opportunity }) {
  switch (o.kind) {
    case "funded":
      return (
        <div className="row gap-2">
          <Reward value={o.bounty.reward} />
          <Badge tone="success">Funded</Badge>
        </div>
      );
    case "requested":
      return (
        <div className="row gap-2">
          <Badge tone="warning">Unfunded request</Badge>
          {o.amount ? (
            <span>
              Requested <Currency value={o.amount} />
            </span>
          ) : (
            "Amount open"
          )}
        </div>
      );
    case "discover":
      return <Badge>Unfunded issue</Badge>;
    case "practice":
      return <Badge tone="information">Practice · Unpaid · {o.hours}h</Badge>;
  }
}
function Metadata({
  item: o,
  asOf,
}: {
  item: Opportunity;
  asOf: UtcTimestamp;
}) {
  switch (o.kind) {
    case "funded":
      return (
        <>
          <span>
            <GitBranch />
            {modes[o.bounty.mode]}
          </span>
          <span>
            <Users />
            {participation(o)}
          </span>
          <span
            className={o.availability === "Available" ? "text-primary" : ""}
          >
            {o.availability === "Queue" ? "Queue open" : o.availability}
          </span>
          <span title={utc(o.deadline) + " UTC"}>
            <Clock3 />
            {deadline(o.deadline, o.simulatedAt ?? asOf)}
          </span>
          <span>@{o.maintainer}</span>
        </>
      );
    case "discover":
      return (
        <>
          <span>
            <Clock3 />
            {freshness(o.updated, asOf)}
          </span>
          <span>
            <Activity />
            Repo · {utc(o.activity)}
          </span>
          <span>{o.labels.join(" · ")}</span>
        </>
      );
    case "requested":
      return (
        <>
          <span>{o.status}</span>
          <span>
            <Users />
            {o.interest} interested
          </span>
          <span>Requested {utc(o.created)}</span>
        </>
      );
    case "practice":
      return <span>Guided workflow planned for F11</span>;
  }
}
function Summary({ item: o, asOf }: { item: Opportunity; asOf: UtcTimestamp }) {
  return (
    <div className="stack">
      <p className="meta">Sample data · Summary only</p>
      <h3 className="section-title">{o.title}</h3>
      <Source item={o} />
      <Value item={o} />
      <p>{o.description}</p>
      <Tags items={o.tech} />
      <div className="metadata">
        <Metadata item={o} asOf={asOf} />
      </div>
      {o.kind !== "practice" && (
        <div className="stack gap-1 border-t pt-3">
          <strong>Repository · Simulated</strong>
          <p>{trustText[o.repo.trust]}</p>
          <p>Last activity {utc(o.activity)} UTC</p>
          <p>
            @{o.maintainer} ·{" "}
            {o.reliability === "Unrated"
              ? "Unrated — insufficient history"
              : "Established history"}
          </p>
        </div>
      )}
      {o.kind === "funded" && (
        <>
          <Deadline at={o.deadline} />
          <p>
            Simulated funding confirmed · Maintainer consent verified in this
            example.
          </p>
          <p>
            {
              {
                "open-race":
                  "Parallel participation is open. Submission order does not decide the winner.",
                "exclusive-assignment":
                  "One active assignment at a time. A queue does not guarantee assignment.",
                "limited-competition":
                  "Only contributors with an active slot can compete.",
              }[o.bounty.mode]
            }
          </p>
          <p>
            Eligibility, merge and maintainer acceptance are reviewed before
            settlement can be authorized. A merge alone never triggers payment.
          </p>
        </>
      )}
      {o.kind === "discover" && (
        <p>{o.requirements} No funding or paid claim is attached.</p>
      )}
      {o.kind === "requested" && (
        <p>
          Community interest is not confirmed funding. No payments or claims are
          available.
        </p>
      )}
      {o.kind === "practice" && (
        <p>
          {o.objective} Educational credit stays separate from paid history.
        </p>
      )}
      <a className="action" data-look="primary" href={detailPath(o)}>
        View full details →
      </a>
    </div>
  );
}

type Props = {
  view: string;
  recent: boolean;
  item: Opportunity;
  asOf: UtcTimestamp;
  saved: boolean;
  q: string;
  save: (id: string) => void;
  preview: (id: string) => void;
};
export const OpportunityCard = memo(function OpportunityCard({
  item: o,
  view,
  recent,
  asOf,
  saved,
  q,
  save,
  preview,
}: Props) {
  let extra: ReactNode;
  if (o.kind === "discover") extra = o.requirements;
  if (o.kind === "practice") extra = o.objective;
  return (
    <m.article
      layout="position"
      layoutDependency={view}
      className="opportunity"
      data-kind={o.kind}
      data-saved={saved}
    >
      <div className="flex items-start justify-between gap-1">
        <Source item={o} />
        <IconButton
          className="bookmark px-2"
          aria-pressed={saved}
          label={(saved ? "Remove saved: " : "Save: ") + o.title}
          onClick={() => save(o.id)}
        >
          <Bookmark fill={saved ? "currentColor" : "none"} />
        </IconButton>
      </div>
      <div className="value">
        <Value item={o} />
      </div>
      <h3>
        <Dialog
          title="Opportunity preview"
          onOpenChange={(open) => {
            if (open !== recent) preview(o.id);
          }}
          trigger={
            <button className="text-left">
              <Match text={o.title} q={q} />
            </button>
          }
        >
          <Summary item={o} asOf={asOf} />
        </Dialog>
      </h3>
      <p className="secondary">
        <Match text={o.description} q={q} /> {extra}
      </p>
      <div className="row gap-2">
        <span title="Estimated difficulty">
          <DifficultyBadge difficulty={o.difficulty} />
        </span>
        <Tags items={o.tech} />
      </div>
      <div className="metadata">
        <Metadata item={o} asOf={asOf} />
        <a className="text-primary py-2 font-medium" href={detailPath(o)}>
          Details →
        </a>
      </div>
    </m.article>
  );
});
