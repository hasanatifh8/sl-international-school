import { clientIp, HttpError, readJson, route } from "@/lib/api";
import { adminConfigured, checkPassword, endSession, startSession } from "@/lib/auth";

const attempts = new Map<string, number[]>();

/** Log in: JSON { password } */
export const POST = route(async (request) => {
  if (!adminConfigured()) {
    throw new HttpError(503, "Admin password is not set up. Add ADMIN_PASSWORD (8+ characters) to the environment.");
  }
  const ip = clientIp(request);
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter((t) => now - t < 15 * 60_000);
  if (recent.length >= 10) throw new HttpError(429, "Too many attempts. Try again in 15 minutes.");

  const { password } = ((await readJson(request)) ?? {}) as { password?: unknown };
  if (typeof password !== "string" || !checkPassword(password)) {
    recent.push(now);
    attempts.set(ip, recent);
    throw new HttpError(401, "Wrong password.");
  }
  attempts.delete(ip);
  await startSession();
  return Response.json({ ok: true });
});

/** Log out */
export const DELETE = route(async () => {
  await endSession();
  return Response.json({ ok: true });
});
