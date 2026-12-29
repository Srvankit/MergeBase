import { Developer } from "@/features/profile/publication";
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string; path?: string[] }>;
}) {
  const { slug, path } = await params;
  return (
    <Developer
      key={slug + path}
      id={slug}
      passport={path?.[0] === "passport"}
    />
  );
}
