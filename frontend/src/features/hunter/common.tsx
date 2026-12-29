import { EmptyTrace } from "@/components/ui/empty-trace";
import { ArrowUpRight } from "lucide-react";
import type {
  Snapshot,
  HunterService,
  Work,
} from "@/services/contracts/hunter";
import type { Account } from "@/services/contracts/identity";
import { formatMoney } from "@/lib/money";
import type { Money } from "@/types/domain";
export const base = "/workspace/hunter";
export type Props = {
  data: Snapshot;
  service: HunterService;
  account: Account;
  run: (fn: () => void, message?: string) => void;
};
export const money = (amount: number) =>
  formatMoney({ minorUnits: amount, currency: "USD" } as Money) + " USD";
export const reward = (w: Work) =>
  formatMoney(w.opportunity.bounty.reward) +
  " " +
  w.opportunity.bounty.reward.currency;
export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="quiet">
      <EmptyTrace kind="work" />
      {children}
      <a href="/marketplace?category=funded">
        Discover opportunities <ArrowUpRight size={14} />
      </a>
    </div>
  );
}
export function Head({
  title,
  href,
  children,
}: {
  title: string;
  href?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="between">
      <h2>{title}</h2>
      {children}
      {href && <a href={base + href}>View all ↗</a>}
    </div>
  );
}
