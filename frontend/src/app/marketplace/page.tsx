import { Suspense } from "react";
import { Shell } from "@/components/layout/shell";
import { brand } from "@/config/brand";
import { Market } from "@/features/marketplace/market";
import { Loading } from "@/features/marketplace/loading";
import "@/features/marketplace/market.css";
export const metadata = {
  title: "Marketplace | " + brand.name,
  description:
    "Explore sample funded bounties, open-source issues, funding requests and practice challenges.",
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <Shell>
      <div className="market wrap">
        <Suspense fallback={<Loading />}>
          <Market />
        </Suspense>
      </div>
    </Shell>
  );
}
