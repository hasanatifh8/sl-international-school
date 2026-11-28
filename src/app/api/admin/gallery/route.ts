import { requireAdmin } from "@/lib/auth";
import { savePhotos, type UploadedPhoto } from "@/lib/data";
import { GALLERY_CATEGORIES } from "@/lib/site";
import { deleteFile, newId, putFile } from "@/lib/store";

const MAX_IMAGE = 4 * 1024 * 1024;

function sniffImage(b: Buffer): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  return null;
}

/** Upload one photo (multipart: photo, caption, category). The browser shrinks photos before upload. */
export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const form = await request.formData();
  const file = form.get("photo");
  if (!(file instanceof File) || file.size === 0) return Response.json({ error: "Choose a photo." }, { status: 400 });
  if (file.size > MAX_IMAGE) return Response.json({ error: "Photo is too large (max 4 MB)." }, { status: 400 });
  const data = Buffer.from(await file.arrayBuffer());
  const mime = sniffImage(data);
  if (!mime) return Response.json({ error: "Only JPG, PNG or WebP photos are allowed." }, { status: 400 });

  const category = String(form.get("category") || "Events");
  const photo: UploadedPhoto = {
    id: newId(),
    key: newId(),
    caption: String(form.get("caption") || "").trim().slice(0, 150),
    category: GALLERY_CATEGORIES.includes(category) ? category : "Events",
    createdAt: new Date().toISOString(),
  };
  await putFile(photo.key, data, mime);
  await savePhotos((all) => [photo, ...all]);
  return Response.json({ ok: true, photo });
}

/** Delete: ?id= */
export async function DELETE(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id");
  let removed: UploadedPhoto | undefined;
  await savePhotos((all) => {
    removed = all.find((p) => p.id === id);
    return all.filter((p) => p.id !== id);
  });
  if (removed) await deleteFile(removed.key);
  return Response.json({ ok: true });
}
