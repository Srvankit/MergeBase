import { Studio } from "@/features/learning/studio";
import { Shell } from "@/components/layout/shell";
export const metadata = { title: "Learning Centre | MergeBase" };
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const path: string[] = (await params).path ?? [];
  return (
    <Shell section="learn">
      <Studio key={JSON.stringify(path)} path={path} workspace={false} />
    </Shell>
  );
}
