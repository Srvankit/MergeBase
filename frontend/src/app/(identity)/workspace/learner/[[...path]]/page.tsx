import { Studio } from "@/features/learning/studio";

export const metadata = { title: "Learner workspace | MergeBase" };
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const path: string[] = (await params).path ?? [];
  return <Studio key={JSON.stringify(path)} path={path} workspace={true} />;
}
