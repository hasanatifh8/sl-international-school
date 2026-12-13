import { idParam, notFound, readJson, route } from "@/lib/api";
import { deleteEnquiry, updateEnquiry } from "@/lib/data";
import { fromJson, parseEnquiryUpdate } from "@/lib/validation";

/** Update follow-up status and/or office notes: JSON { status?, adminNotes? } */
export const PATCH = route(
  async (request, ctx) => {
    const id = await idParam(ctx);
    const enquiry = await updateEnquiry(id, parseEnquiryUpdate(fromJson(await readJson(request))));
    if (!enquiry) throw notFound("Enquiry");
    return Response.json({ ok: true, enquiry });
  },
  { admin: true },
);

export const DELETE = route(
  async (_request, ctx) => {
    if (!(await deleteEnquiry(await idParam(ctx)))) throw notFound("Enquiry");
    return Response.json({ ok: true });
  },
  { admin: true },
);
