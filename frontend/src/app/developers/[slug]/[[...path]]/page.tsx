import Link from "next/link";
import { Shell } from "@/components/layout/shell";
import { PublicProfile } from "@/features/profile/profile";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
}) {
  const { slug, path = [] } = await params;
  return (
    <Shell
      auth={
        <Link href="/workspace" className="action" data-look="outline">
          Workspace
        </Link>
      }
    >
      <PublicProfile
        key={JSON.stringify([slug, path])}
        slug={slug}
        path={path}
      />
    </Shell>
  );
}
