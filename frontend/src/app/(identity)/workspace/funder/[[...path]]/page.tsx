import { Funder } from "@/features/funder/dashboard";
import "@/features/hunter/hunter.css";
import "@/features/funder/funder.css";
export const metadata = { title: "Funder workspace | MergeBase" };
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const { path = [] } = await params;
  return <Funder key={path.join("/")} path={path} />;
}
