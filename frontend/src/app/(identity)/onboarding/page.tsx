import { Onboard } from "@/features/identity/setup";
import { safeReturn } from "@/features/identity/model";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ returnTo?: string | string[] }>;
}) {
  const { returnTo } = await searchParams;
  return (
    <Onboard
      complete={false}
      target={safeReturn(typeof returnTo === "string" ? returnTo : null)}
    />
  );
}
