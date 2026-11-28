import { requireAdmin } from "@/lib/auth";
import { ENQUIRY_STATUSES, listEnquiries, saveEnquiries, type EnquiryStatus } from "@/lib/data";

/** Download all enquiries as CSV (opens in Excel). */
export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;
  const rows = await listEnquiries();
  const cols = ["createdAt", "status", "studentName", "classApplying", "dob", "parentName", "phone", "email", "address", "previousSchool", "message"] as const;
  const esc = (v: unknown) => {
    let s = String(v ?? "");
    if (/^[=+\-@]/.test(s)) s = "'" + s; // stop spreadsheet formula injection
    return `"${s.replace(/"/g, '""')}"`;
  };
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\r\n");
  return new Response("﻿" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="admission-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}

/** Update status: { id, status } */
export async function PATCH(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { id, status } = await request.json().catch(() => ({}));
  if (!ENQUIRY_STATUSES.includes(status as EnquiryStatus)) return Response.json({ error: "Invalid status." }, { status: 400 });
  await saveEnquiries((all) => all.map((e) => (e.id === id ? { ...e, status } : e)));
  return Response.json({ ok: true });
}

/** Delete: ?id= */
export async function DELETE(request: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const id = new URL(request.url).searchParams.get("id");
  await saveEnquiries((all) => all.filter((e) => e.id !== id));
  return Response.json({ ok: true });
}
