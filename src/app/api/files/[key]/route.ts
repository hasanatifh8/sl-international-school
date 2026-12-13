import { route } from "@/lib/api";
import { getFile } from "@/lib/data";
import { isId } from "@/lib/validation";

/** Serves uploaded notice PDFs and gallery photos. These are public by design; enquiry data is never served here. */
export const GET = route(async (request, ctx) => {
  const { key } = await ctx.params;
  const file = isId(key) ? await getFile(key) : undefined;
  if (!file) return new Response("Not found", { status: 404 });
  const headers: Record<string, string> = {
    "Content-Type": file.mime,
    // Keys are random and a replaced file always gets a new key, so files can be cached for good.
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };
  if (file.mime === "application/pdf") {
    const name = (new URL(request.url).searchParams.get("name") || "notice.pdf").replace(/[^\w.\- ]+/g, "_");
    headers["Content-Disposition"] = `inline; filename="${name}"`;
  }
  return new Response(file.data as BodyInit, { headers });
});
