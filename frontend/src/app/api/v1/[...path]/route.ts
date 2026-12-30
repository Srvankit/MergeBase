import { config, handle } from "../../../../../server/managed.mjs";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  try {
    return await handle(
      request,
      config(
        process.env,
        process.env.NEXT_PUBLIC_MB_APP,
        process.env.NEXT_PUBLIC_MB_STAFF,
      ),
    );
  } catch {
    return new Response(null, {
      status: 403,
      headers: { "cache-control": "no-store" },
    });
  }
}
export const POST = GET;
