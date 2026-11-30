// Streams a real phone call's recording. Retell's recording links can expire,
// so we look the call up fresh each time and pass the audio through.

import { retell, retellConfig } from "@/lib/retell";

export async function GET(req: Request) {
  const cfg = retellConfig();
  const id = new URL(req.url).searchParams.get("id") ?? "";
  if (!cfg || !/^call_[A-Za-z0-9]+$/.test(id)) return new Response("not available", { status: 400 });
  try {
    const c = await retell<{ recording_url?: string; metadata?: { app?: string } }>(cfg, `/v2/get-call/${id}`);
    if (c.metadata?.app !== "haal-chaal" || !c.recording_url) return new Response("no recording yet", { status: 404 });
    const audio = await fetch(c.recording_url);
    if (!audio.ok || !audio.body) return new Response("no recording yet", { status: 404 });
    return new Response(audio.body, {
      headers: { "Content-Type": /^audio\//.test(audio.headers.get("content-type") ?? "") ? audio.headers.get("content-type")! : "audio/wav", "Cache-Control": "private, max-age=3600" },
    });
  } catch {
    return new Response("lookup failed", { status: 502 });
  }
}
