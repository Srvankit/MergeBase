import { Detail } from "@/features/marketplace/detail";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <Detail key={id} id={id} kind="requested" />;
}
