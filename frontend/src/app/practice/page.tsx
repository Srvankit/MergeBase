import { Shell } from "@/components/layout/shell";
import { Studio } from "@/features/learning/studio";

export const metadata = { title: "Practice Arena | MergeBase" };
export default async function Page() {
  const path: string[] = ["practice"];
  return (
    <Shell section="learn">
      <Studio key={JSON.stringify(path)} path={path} workspace={false} />
    </Shell>
  );
}
