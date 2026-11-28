import { adminConfigured, checkPassword, endSession, startSession } from "@/lib/auth";

const attempts = new Map<string, number[]>();

/** Log in */
export async function POST(request: Request) {
  if (!adminConfigured()) {
    return Response.json({ error: "Admin password is not set up. Add ADMIN_PASSWORD (8+ characters) to the environment." }, { status: 503 });
  }
  const ip = (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter((t) => now - t < 15 * 60_000);
  if (recent.length >= 10) return Response.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });

  const { password } = await request.json().catch(() => ({}));
  if (typeof password !== "string" || !checkPassword(password)) {
    recent.push(now);
    attempts.set(ip, recent);
    return Response.json({ error: "Wrong password." }, { status: 401 });
  }
  attempts.delete(ip);
  await startSession();
  return Response.json({ ok: true });
}

/** Log out */
export async function DELETE() {
  await endSession();
  return Response.json({ ok: true });
}
