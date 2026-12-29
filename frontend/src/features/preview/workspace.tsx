"use client";
import {
  WorkspaceShell as Application,
  type NavigationByRole,
} from "@/components/layout/workspace-shell";
import {
  PageHeader,
  MetricCard,
  SectionHeader,
} from "@/components/shared/dashboard";
import { BountyCard, Currency, Sandbox } from "@/components/shared/domain";
import { Ledger } from "./examples";
import type { Sample } from "./samples";
const navigation: NavigationByRole = {
  hunter: [
    { icon: "overview", label: "Overview", href: "#overview" },
    { icon: "work", label: "Transactions", href: "#transactions" },
    { icon: "discover", label: "Discover" },
    { icon: "settings", label: "Settings" },
  ],
};
export function Workspace({ sample }: { sample: Sample }) {
  const commands = [
    {
      label: "View transactions",
      run: () => {
        location.hash = "transactions";
      },
    },
    { label: "Design system", run: () => location.assign("/design-system") },
  ];
  return (
    <Application
      navigation={navigation.hunter ?? []}
      trail={["Sample workspace", "Overview"]}
      identity="Simulated user menu"
      notifications="No sample notifications"
      commands={commands}
      account={commands}
    >
      <div className="stack gap-7" id="overview">
        <PageHeader
          title="Workspace preview"
          description={"Simulated hunter · " + sample.developer.name}
        >
          <Sandbox />
        </PageHeader>
        <div className="tiles">
          <MetricCard title="Sample reward" description="Sandbox only">
            <Currency value={sample.bounty.reward} />
          </MetricCard>
          <MetricCard title="Sample transactions" description="Local fixture">
            {sample.transactions.length}
          </MetricCard>
        </div>
        <SectionHeader title="Bounty example" />
        <BountyCard {...sample} />
        <div id="transactions">
          <SectionHeader title="Transactions" />
        </div>
        <Ledger sample={sample} />
        <a className="text-primary underline" href="/design-system">
          Back to design system
        </a>
      </div>
    </Application>
  );
}
