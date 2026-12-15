import { Auth } from "@/features/identity/auth";
import { safeReturn } from "@/features/identity/model";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  const { returnTo } = await searchParams;
  return (
    <Auth
      screen="connect-github"
      target={safeReturn(typeof returnTo === "string" ? returnTo : null)}
    />
  );
}
