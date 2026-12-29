import { Organization } from "@/features/company/tenant";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
}) {
  const { slug, path } = await params;
  return <Organization key={slug + path} id={slug} />;
}
