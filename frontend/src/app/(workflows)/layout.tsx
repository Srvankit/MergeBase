import Link from "next/link";
import { Shell } from "@/components/layout/shell";
import "@/features/workflows/flow.css";
export const metadata = {
  title: "Contribution studio | MergeBase",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <Shell>
      <div className="wrap flow">
        <div className="row justify-between flow-nav">
          <nav aria-label="Workflow" className="row">
            <a href="/marketplace">Marketplace</a>
            <span>/</span>
            <Link href="/bounties/create">Create bounty</Link>
            <Link href="/requests/create">Request funding</Link>
            <Link href="/bounties/drafts">Drafts</Link>
          </nav>
          <span className="meta">◇ SANDBOX · Fictional data only</span>
        </div>
        {children}
      </div>
    </Shell>
  );
}
