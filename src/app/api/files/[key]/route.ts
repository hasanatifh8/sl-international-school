import { getFile } from "@/lib/store";

/** Serves uploaded notice PDFs and gallery photos. These are public by design. */
export async function GET(request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  const file = await getFile(key);
  if (!file) return new Response("Not found", { status: 404 });
  const name = new URL(request.url).searchParams.get("name");
  const headers: Record<string, string> = {
    "Content-Type": file.mime,
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };
  if (file.mime === "application/pdf") {
    const safe = (name || "notice.pdf").replace(/[^\w.\- ]+/g, "_");
    headers["Content-Disposition"] = `inline; filename="${safe}"`;
  }
  return new Response(new Uint8Array(file.data), { headers });
}
