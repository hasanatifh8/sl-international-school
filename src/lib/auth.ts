import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

/**
 * Single admin login for the school office. The password comes from ADMIN_PASSWORD;
 * the session cookie is signed with SESSION_SECRET (falls back to the password).
 */
const COOKIE = "sl_admin";
const MAX_AGE = 60 * 60 * 12; // 12 hours

const secret = () => process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "";

const sign = (payload: string) => createHmac("sha256", secret()).update(payload).digest("base64url");

function safeEqual(a: string, b: string) {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

export function adminConfigured() {
  return (process.env.ADMIN_PASSWORD || "").length >= 8;
}

export function checkPassword(input: string) {
  return adminConfigured() && safeEqual(input, process.env.ADMIN_PASSWORD!);
}

export async function startSession() {
  const expires = Date.now() + MAX_AGE * 1000;
  const payload = String(expires);
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function isAdmin() {
  if (!adminConfigured()) return false;
  const value = (await cookies()).get(COOKIE)?.value;
  if (!value) return false;
  const [payload, sig] = value.split(".");
  if (!payload || !sig || !safeEqual(sig, sign(payload))) return false;
  return Number(payload) > Date.now();
}

/** For admin API routes: returns a 401 Response if not logged in, otherwise null. */
export async function requireAdmin() {
  return (await isAdmin()) ? null : Response.json({ error: "Please log in again." }, { status: 401 });
}
