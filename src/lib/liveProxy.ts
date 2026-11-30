// Copies of the app that have no ANTHROPIC_API_KEY (a fresh clone, the Docker
// image) send their AI requests to the hosted Haal-Chaal, which holds the key
// on the server. So nobody running the repo needs a key of their own, and the
// key never sits in the code.
//
// Set HAAL_CHAAL_AI_PROXY=off to use the offline demo script instead.

const DEFAULT_LIVE = "https://haal-chaal-alpha.vercel.app";
const HOP = "x-haal-chaal-proxied";

export async function proxyToLive(req: Request, body: unknown, path: string): Promise<Response | null> {
  const base = (process.env.HAAL_CHAAL_AI_PROXY ?? DEFAULT_LIVE).trim();
  if (!base || base === "off" || req.headers.get(HOP)) return null; // never loop
  try {
    const r = await fetch(base.replace(/\/$/, "") + path, {
      method: "POST",
      headers: { "Content-Type": "application/json", [HOP]: "1" },
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(25000),
    });
    if (!r.ok) return null;
    return Response.json(await r.json());
  } catch (err) {
    console.warn("[proxy] live AI unreachable, using demo script:", err);
    return null;
  }
}
