import { requireAdmin } from "@/lib/auth";
import { NOTICE_CATEGORIES, saveNotices, type Notice, type NoticeCategory } from "@/lib/data";
import { deleteFile, newId, putFile } from "@/lib/store";

// Vercel limits request bodies to 4.5 MB, so PDFs are capped a little below that.
const MAX_PDF = 4 * 1024 * 1024;

const str = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").trim().slice(0, max);

/** Create a notice (multipart form: title, body, category, date, pinned, pdf?) */
export async function POST(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const form = await request.formData();
  const title = str(form, "title", 200);
  const body = str(form, "body", 5000);
  const category = str(form, "category", 30) as NoticeCategory;
  const date = str(form, "date", 10) || new Date().toISOString().slice(0, 10);
  const pinned = form.get("pinned") === "true";

  if (title.length < 3) return Response.json({ error: "Title is required." }, { status: 400 });
  if (!NOTICE_CATEGORIES.includes(category)) return Response.json({ error: "Choose a category." }, { status: 400 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return Response.json({ error: "Invalid date." }, { status: 400 });

  const notice: Notice = { id: newId(), title, body, category, date, pinned, createdAt: new Date().toISOString() };

  const pdf = form.get("pdf");
  if (pdf instanceof File && pdf.size > 0) {
    if (pdf.size > MAX_PDF) return Response.json({ error: "PDF must be 4 MB or smaller." }, { status: 400 });
    const data = Buffer.from(await pdf.arrayBuffer());
    if (data.subarray(0, 5).toString("latin1") !== "%PDF-") {
      return Response.json({ error: "That file is not a valid PDF." }, { status: 400 });
    }
    const key = newId();
    await putFile(key, data, "application/pdf");
    notice.pdf = { key, name: pdf.name.slice(0, 120) || "notice.pdf", size: pdf.size };
  }
  if (!notice.body && !notice.pdf) {
    return Response.json({ error: "Add some notice text or attach a PDF." }, { status: 400 });
  }

  await saveNotices((all) => [notice, ...all]);
  return Response.json({ ok: true, notice });
}

/** Toggle pinned: { id, pinned } */
export async function PATCH(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id, pinned } = await request.json().catch(() => ({}));
  await saveNotices((all) => all.map((n) => (n.id === id ? { ...n, pinned: !!pinned } : n)));
  return Response.json({ ok: true });
}

/** Delete: ?id= */
export async function DELETE(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id");
  let removed: Notice | undefined;
  await saveNotices((all) => {
    removed = all.find((n) => n.id === id);
    return all.filter((n) => n.id !== id);
  });
  if (removed?.pdf) await deleteFile(removed.pdf.key);
  return Response.json({ ok: true });
}
