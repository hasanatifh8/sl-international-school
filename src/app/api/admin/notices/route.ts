import { readForm, route, UPLOAD_BODY } from "@/lib/api";
import { createNotice } from "@/lib/data";
import { fromForm, parseNotice, parsePdf } from "@/lib/validation";

/** Create a notice. Multipart form: title, body, category, date, pinned, pdf (optional). */
export const POST = route(
  async (request) => {
    const form = await readForm(request);
    const input = parseNotice(fromForm(form));
    const pdf = await parsePdf(form);
    const notice = await createNotice(input, pdf);
    return Response.json({ ok: true, notice }, { status: 201 });
  },
  { admin: true, maxBody: UPLOAD_BODY },
);
