import { idParam, notFound, readJson, route } from "@/lib/api";
import { deletePhoto, updatePhoto } from "@/lib/data";
import { fromJson, parsePhoto } from "@/lib/validation";

/** Edit caption / category: JSON { caption, category } */
export const PATCH = route(
  async (request, ctx) => {
    const id = await idParam(ctx);
    const photo = await updatePhoto(id, parsePhoto(fromJson(await readJson(request))));
    if (!photo) throw notFound("Photo");
    return Response.json({ ok: true, photo });
  },
  { admin: true },
);

/** Delete a photo and its image file. */
export const DELETE = route(
  async (_request, ctx) => {
    if (!(await deletePhoto(await idParam(ctx)))) throw notFound("Photo");
    return Response.json({ ok: true });
  },
  { admin: true },
);
