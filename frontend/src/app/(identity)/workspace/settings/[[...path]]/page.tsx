import { Hub } from "@/features/notifications/hub";
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const { path = [] } = await params;
  return <Hub key={JSON.stringify(path)} path={path} />;
}
