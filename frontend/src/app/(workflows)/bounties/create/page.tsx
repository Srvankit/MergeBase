import { Editor } from "@/features/workflows/governance";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ issue?: string; edit?: string }>;
}) {
  const { issue, edit } = await searchParams;
  return <Editor issue={issue} edit={edit} />;
}
