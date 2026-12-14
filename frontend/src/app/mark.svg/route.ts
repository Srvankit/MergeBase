import { brand } from "@/config/brand";
export const dynamic = "force-static";
export function GET() {
  return new Response(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 34 34"><path fill="#10b981" d="' +
      brand.mark +
      '"/></svg>',
    { headers: { "Content-Type": "image/svg+xml" } },
  );
}
