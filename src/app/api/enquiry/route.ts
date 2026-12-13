import { clientIp, HttpError, readJson, route } from "@/lib/api";
import { createEnquiry } from "@/lib/data";
import { fromJson, parseEnquiry } from "@/lib/validation";

// Small in-memory rate limit: at most 5 enquiries per IP per 10 minutes (per server instance).
const hits = new Map<string, number[]>();
const WINDOW = 10 * 60_000;

/** Public admission enquiry form. Saves to the enquiries table; the office sees it in /admin. */
export const POST = route(async (request) => {
  const ip = clientIp(request);
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  if (recent.length >= 5) {
    throw new HttpError(429, "Too many enquiries. Please try again after some time or call the school office.");
  }

  const body = await readJson(request);
  // Honeypot field: real visitors never see or fill it. Pretend success so bots move on.
  if (fromJson(body)("website")) return Response.json({ ok: true });

  const input = parseEnquiry(fromJson(body));
  await createEnquiry(input);

  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (now - v[v.length - 1] > WINDOW) hits.delete(k);
  }
  return Response.json({ ok: true }, { status: 201 });
});
