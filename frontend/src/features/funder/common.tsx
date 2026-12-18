import { EmptyTrace } from "@/components/ui/empty-trace";
import type {
  Snapshot,
  FunderService,
  Project,
} from "@/services/contracts/funder";
import type { Account } from "@/services/contracts/identity";
export { money, Head } from "../hunter/common";
export const base = "/workspace/funder";
export const projectLink = (p: Project) => base + "/bounties/" + p.id;
export const transaction = (id: string) => base + "/transactions/" + id;
export type Props = {
  data: Snapshot;
  service: FunderService;
  account: Account;
  run: (fn: () => void, msg?: string) => boolean;
};
export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="quiet">
      <EmptyTrace kind="funding" />
      {children}
      <a href="/marketplace?category=discover">Explore issues ↗</a>
    </div>
  );
}
export function LinkTitle({ p }: { p: Project }) {
  return (
    <a className="work-name" href={projectLink(p)}>
      <small>
        {p.source.repo.fullName} #{p.source.issue.number}
      </small>
      <b>{p.spec.title}</b>
    </a>
  );
}
export function Print() {
  return (
    <button
      className="action no-print"
      data-look="outline"
      onClick={() => window.print()}
    >
      Print preview
    </button>
  );
}
