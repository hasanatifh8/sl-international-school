import { connection } from "next/server";
import { Suspense } from "react";
import AdminPanel, { type AdminTab } from "@/components/admin/AdminPanel";
import LoginForm from "@/components/admin/LoginForm";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { ENQUIRY_STATUSES, listEnquiries, listNotices, listUploadedPhotos, type EnquiryFilter, type EnquiryStatus } from "@/lib/data";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

type SearchParams = Promise<{ tab?: string; status?: string; q?: string; page?: string }>;

async function AdminContent({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  if (!(await isAdmin())) return <LoginForm configured={adminConfigured()} />;

  const sp = await searchParams;
  const filter: EnquiryFilter = {
    status: ENQUIRY_STATUSES.includes(sp.status as EnquiryStatus) ? (sp.status as EnquiryStatus) : undefined,
    q: sp.q?.trim().slice(0, 100) || undefined,
    page: Math.max(1, Number.parseInt(sp.page || "1", 10) || 1),
  };
  const tab: AdminTab = sp.tab === "gallery" || sp.tab === "enquiries" ? sp.tab : "notices";

  let data;
  try {
    const [notices, photos, enquiries] = await Promise.all([listNotices(), listUploadedPhotos(), listEnquiries(filter)]);
    data = { notices, photos, enquiries };
  } catch (e) {
    console.error("Admin: could not load data", e);
    return (
      <div className="admin-wrap">
        <div className="alert error" role="alert">
          Could not connect to the database, so nothing can be shown or changed right now. Please try again in a minute.
          If this keeps happening, check that DATABASE_URL is set correctly on the server.
        </div>
        <a href="/admin" className="btn btn-navy">Try Again</a>
      </div>
    );
  }
  return <AdminPanel {...data} filter={filter} initialTab={tab} />;
}

export default function Admin({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<div className="admin-wrap empty">Loading…</div>}>
      <AdminContent searchParams={searchParams} />
    </Suspense>
  );
}
