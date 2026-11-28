import { getJson, updateJson } from "./store";
import type { Enquiry, Notice, UploadedPhoto } from "./shared";

export * from "./shared";

// ── Notices ──
export async function listNotices(): Promise<Notice[]> {
  const all = await getJson<Notice[]>("notices", []);
  return [...all].sort(
    (a, b) => Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
  );
}
export const saveNotices = (fn: (n: Notice[]) => Notice[]) => updateJson<Notice[]>("notices", [], fn);

// ── Enquiries ──
export async function listEnquiries(): Promise<Enquiry[]> {
  const all = await getJson<Enquiry[]>("enquiries", []);
  return [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export const saveEnquiries = (fn: (e: Enquiry[]) => Enquiry[]) => updateJson<Enquiry[]>("enquiries", [], fn);

// ── Admin-uploaded gallery photos ──
export async function listUploadedPhotos(): Promise<UploadedPhoto[]> {
  const all = await getJson<UploadedPhoto[]>("gallery", []);
  return [...all].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export const savePhotos = (fn: (p: UploadedPhoto[]) => UploadedPhoto[]) => updateJson<UploadedPhoto[]>("gallery", [], fn);
