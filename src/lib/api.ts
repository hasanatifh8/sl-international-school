import "server-only";
import { isAdmin } from "./auth";
import { MAX_UPLOAD, ValidationError, isId } from "./validation";

/**
 * Wraps a route handler with consistent checks and error handling:
 * - admin routes need a valid login, and changes must come from this site (blocks cross-site requests);
 * - bad input → 400 with a message per field; missing record → 404;
 * - anything unexpected (e.g. the database is unreachable) is logged and returns a friendly 500,
 *   always as JSON so the forms can show it.
 */

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const notFound = (what: string) => new HttpError(404, `${what} not found. It may have been deleted already.`);

type Ctx = { params: Promise<Record<string, string>> };
type Handler = (request: Request, ctx: Ctx) => Promise<Response>;

const json = (body: unknown, status: number, admin: boolean) =>
  Response.json(body, { status, headers: admin ? { "Cache-Control": "no-store" } : undefined });

function sameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return true; // non-browser clients; the login cookie is still required
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function route(handler: Handler, { admin = false, maxBody = 64 * 1024 }: { admin?: boolean; maxBody?: number } = {}): Handler {
  return async (request, ctx) => {
    try {
      if (admin) {
        if (request.method !== "GET" && !sameOrigin(request)) throw new HttpError(403, "Request blocked.");
        if (!(await isAdmin())) throw new HttpError(401, "Your session has expired. Please log in again.");
      }
      const length = Number(request.headers.get("content-length") || 0);
      if (length > maxBody) throw new HttpError(413, "The upload is too large (max 4 MB).");
      const res = await handler(request, ctx);
      if (admin) res.headers.set("Cache-Control", "no-store");
      return res;
    } catch (e) {
      if (e instanceof ValidationError) return json({ error: e.message, fields: e.fields }, 400, admin);
      if (e instanceof HttpError) return json({ error: e.message }, e.status, admin);
      console.error(`[${request.method} ${new URL(request.url).pathname}]`, e);
      return json({ error: "Something went wrong on the server, so nothing was saved. Please try again in a moment." }, 500, admin);
    }
  };
}

/** Body limit for routes that accept one uploaded file plus form fields. */
export const UPLOAD_BODY = MAX_UPLOAD + 256 * 1024;

export async function idParam(ctx: Ctx) {
  const { id } = await ctx.params;
  if (!isId(id)) throw new HttpError(404, "Not found.");
  return id;
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, "Invalid request.");
  }
}

export async function readForm(request: Request): Promise<FormData> {
  try {
    return await request.formData();
  } catch {
    throw new HttpError(400, "Invalid form data.");
  }
}

/** Client IP for rate limiting (Vercel sets x-forwarded-for). */
export const clientIp = (request: Request) => (request.headers.get("x-forwarded-for") || "local").split(",")[0].trim();
