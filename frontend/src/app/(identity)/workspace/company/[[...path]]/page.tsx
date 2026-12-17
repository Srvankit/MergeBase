import { Company } from "@/features/company/workspace";
export default async function Page({
  params,
}: {
  params: Promise<{ path?: string[] }>;
}) {
  const path = (await params).path ?? [];
  return <Company key={JSON.stringify(path)} path={path} />;
}
