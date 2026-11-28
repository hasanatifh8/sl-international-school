import { connection } from "next/server";
import { Suspense } from "react";
import AdminPanel from "@/components/admin/AdminPanel";
import LoginForm from "@/components/admin/LoginForm";
import { adminConfigured, isAdmin } from "@/lib/auth";
import { listEnquiries, listNotices, listUploadedPhotos } from "@/lib/data";

export const metadata = { title: "Admin", robots: { index: false, follow: false } };

async function AdminContent() {
  await connection();
  if (!(await isAdmin())) return <LoginForm configured={adminConfigured()} />;
  const [notices, enquiries, photos] = await Promise.all([listNotices(), listEnquiries(), listUploadedPhotos()]);
  return <AdminPanel notices={notices} enquiries={enquiries} photos={photos} />;
}

export default function Admin() {
  return (
    <Suspense fallback={<div className="admin-wrap empty">Loading…</div>}>
      <AdminContent />
    </Suspense>
  );
}
