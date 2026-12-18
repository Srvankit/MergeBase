import { EmptyTrace } from "@/components/ui/empty-trace";
import type { Account } from "@/services/contracts/identity";
import type {
  Governance,
  DecisionInput,
} from "@/services/contracts/maintainer";
import type { BoardData, Task } from "./policy";
import { GitPullRequest } from "lucide-react";
import { stamp } from "../hunter/analytics";
export const base = "/workspace/maintainer";
export type Props = {
  account: Account;
  data: Governance;
  board: BoardData;
  page: string;
  id?: string;
  filter: string;
  decide: (i: DecisionInput) => boolean;
  select: (s: string) => void;
};
export function Empty({
  text = "Record unavailable for this workspace.",
}: {
  text?: string;
}) {
  return (
    <section className="pane">
      <EmptyTrace kind="review" />
      <p>{text}</p>
      <a href="/workspace">Workspace settings →</a>
    </section>
  );
}
export const link = (page: string, id?: string) =>
  base + "/" + page + (id ? "/" + id : "");
export function Tag({ value }: { value: string }) {
  return (
    <span
      className="signal"
      data-tone={
        ["Successful", "Passed", "Granted", "Accepted", "verified"].includes(
          value,
        )
          ? "yes"
          : ["Failed", "Rejected", "Denied", "Revoked"].includes(value)
            ? "no"
            : "wait"
      }
    >
      {value}
    </span>
  );
}
export const remaining = ({ due, i }: Task) => {
  const hours = Math.ceil(Math.abs(due - i.now) / 3600000);
  return due < i.now ? hours + "h overdue" : hours + "h left";
};
export function Ticket({ task: t }: { task: Task }) {
  return (
    <a className="ticket" href={link("reviews", t.a.id)}>
      <GitPullRequest size={18} />
      <span>
        <small>
          {t.i.source.repo.fullName} #{t.i.source.issue.number} · {t.a.id}
        </small>
        <b>{t.i.source.title}</b>
      </span>
      <span>
        <Tag value={t.a.checks.result} />
        <small>{t.a.review === "Pending" ? remaining(t) : t.a.review}</small>
      </span>
    </a>
  );
}
export function History({ board }: { board: BoardData }) {
  return (
    <>
      {!board.decisions.length && <p>No decisions recorded yet.</p>}
      {board.decisions
        .slice()
        .reverse()
        .map((d) => (
          <a className="ticket" key={d.id} href={link("history", d.id)}>
            <span>
              <b>
                {d.kind} · {d.target}
              </b>
              <small>
                {d.actor} · {stamp(d.at)}
              </small>
            </span>
          </a>
        ))}
    </>
  );
}
