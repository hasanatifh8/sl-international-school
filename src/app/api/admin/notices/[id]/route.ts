import { HttpError, idParam, notFound, readForm, readJson, route, UPLOAD_BODY } from "@/lib/api";
import { deleteNotice, setNoticePinned, updateNotice } from "@/lib/data";
import { fromForm, parseNotice, parsePdf } from "@/lib/validation";

/**
 * Edit a notice.
 * - Multipart form (title, body, category, date, pinned, pdf?, removePdf?) replaces all fields.
 * - JSON { pinned } only pins / unpins it.
 */
export const PATCH = route(
  async (request, ctx) => {
    const id = await idParam(ctx);
    if (request.headers.get("content-type")?.includes("application/json")) {
      const { pinned } = ((await readJson(request)) ?? {}) as { pinned?: unknown };
      if (typeof pinned !== "boolean") throw new HttpError(400, "Invalid request.");
      if (!(await setNoticePinned(id, pinned))) throw notFound("Notice");
      return Response.json({ ok: true });
    }
    const form = await readForm(request);
    const input = parseNotice(fromForm(form));
    const pdf = await parsePdf(form);
    const notice = await updateNotice(id, input, { pdf, removePdf: form.get("removePdf") === "true" });
    if (!notice) throw notFound("Notice");
    return Response.json({ ok: true, notice });
  },
  { admin: true, maxBody: UPLOAD_BODY },
);

/** Delete a notice and its PDF. */
export const DELETE = route(
  async (_request, ctx) => {
    if (!(await deleteNotice(await idParam(ctx)))) throw notFound("Notice");
    return Response.json({ ok: true });
  },
  { admin: true },
);
