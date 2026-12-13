import { route } from "@/lib/api";
import { ENQUIRY_STATUSES, exportEnquiries, formatDate, type Enquiry, type EnquiryStatus } from "@/lib/data";

const COLUMNS: [string, (e: Enquiry) => unknown][] = [
  ["Received", (e) => formatDate(e.createdAt)],
  ["Status", (e) => e.status],
  ["Student", (e) => e.studentName],
  ["Class", (e) => e.classApplying],
  ["Date of Birth", (e) => (e.dob ? formatDate(e.dob) : "")],
  ["Parent / Guardian", (e) => e.parentName],
  ["Mobile", (e) => e.phone],
  ["Email", (e) => e.email],
  ["Address", (e) => e.address],
  ["Previous School", (e) => e.previousSchool],
  ["Message", (e) => e.message],
  ["Office Notes", (e) => e.adminNotes],
];

const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s; // stop spreadsheet formula injection
  return `"${s.replace(/"/g, '""')}"`;
};

/** Download enquiries as CSV (opens in Excel). Optional ?status= and ?q= match the admin page filters. */
export const GET = route(
  async (request) => {
    const params = new URL(request.url).searchParams;
    const status = params.get("status") as EnquiryStatus | null;
    const rows = await exportEnquiries({
      status: status && ENQUIRY_STATUSES.includes(status) ? status : undefined,
      q: params.get("q")?.slice(0, 100) || undefined,
    });
    const lines = [COLUMNS.map(([h]) => cell(h)).join(","), ...rows.map((r) => COLUMNS.map(([, get]) => cell(get(r))).join(","))];
    return new Response("﻿" + lines.join("\r\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="admission-enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  },
  { admin: true },
);
