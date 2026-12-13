import { readForm, route, UPLOAD_BODY } from "@/lib/api";
import { createPhoto } from "@/lib/data";
import { fromForm, parseImage, parsePhoto } from "@/lib/validation";

/** Upload one photo. Multipart form: photo, caption, category. The admin page shrinks photos before upload. */
export const POST = route(
  async (request) => {
    const form = await readForm(request);
    const input = parsePhoto(fromForm(form));
    const image = await parseImage(form);
    const photo = await createPhoto(input, image);
    return Response.json({ ok: true, photo }, { status: 201 });
  },
  { admin: true, maxBody: UPLOAD_BODY },
);
