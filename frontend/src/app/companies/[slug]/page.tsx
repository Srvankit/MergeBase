import { Shell } from "@/components/layout/shell";
import { PublicOrg } from "@/features/company/organization";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <Shell>
      <PublicOrg key={slug} id={slug} />
    </Shell>
  );
}
