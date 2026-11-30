// A real phone call's recording. We look the call up fresh each time (links
// can change) and redirect the browser to Retell's CDN copy.

import { retell, retellConfig } from "@/lib/retell";

export async function GET(req: Request) {
  const cfg = retellConfig();
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!cfg || !/^call_[A-Za-z0-9]+$/.test(id)) return new Response("not available", { status: 400 });
  try {
    const c = await retell<{ recording_url?: string; metadata?: { app?: string } }>(cfg, `/v2/get-call/${id}`);
    if (c.metadata?.app !== "haal-chaal" || !c.recording_url) return new Response("no recording yet", { status: 404 });
    // The file sits on Retell's CDN: send the browser straight there so it streams at once.
    return new Response(null, { status: 302, headers: { Location: c.recording_url, "Cache-Control": "private, max-age=600" } });
  } catch {
    return new Response("lookup failed", { status: 502 });
  }
}
