import { Console } from "@/features/admin/console";
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const { path = [] } = await params;
  return <Console key={JSON.stringify(path)} path={path} />;
}
