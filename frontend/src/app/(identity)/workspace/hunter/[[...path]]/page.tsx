import { Hunter } from "@/features/hunter/dashboard";
import "@/features/hunter/hunter.css";
export const metadata = { title: "Hunter workspace | MergeBase" };
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const { path = [] } = await params;
  return <Hunter key={path.join("/")} path={path} />;
}
