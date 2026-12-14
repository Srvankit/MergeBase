import { notFound } from "next/navigation";
import { Workspace } from "@/features/preview/workspace";
import { getSample } from "@/features/preview/samples";
export default async function Page() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Workspace sample={await getSample()} />;
}
