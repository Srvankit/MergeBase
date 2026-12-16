import { Maintainer } from "@/features/maintainer/dashboard";
import "@/features/hunter/hunter.css";
import "@/features/maintainer/maintainer.css";
export const metadata = { title: "Maintainer workspace | MergeBase" };
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const { path = [] } = await params;
  return <Maintainer path={path} key={path.join("/")} />;
}
