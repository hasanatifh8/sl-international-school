/** Types and helpers safe to use in both server and browser code. */

export const NOTICE_CATEGORIES = ["General", "Admission", "Examination", "Holiday", "Event", "Fee"] as const;
export type NoticeCategory = (typeof NOTICE_CATEGORIES)[number];

export type Notice = {
  id: string;
  title: string;
  body: string;
  category: NoticeCategory;
  date: string; // YYYY-MM-DD, shown on the notice
  pinned: boolean;
  pdf?: { key: string; name: string; size: number };
  createdAt: string;
  updatedAt: string;
};

export const ENQUIRY_STATUSES = ["New", "Contacted", "Visited", "Admitted", "Closed"] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];

export type Enquiry = {
  id: string;
  studentName: string;
  classApplying: string;
  dob?: string;
  parentName: string;
  phone: string;
  email?: string;
  address?: string;
  previousSchool?: string;
  message?: string;
  status: EnquiryStatus;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
};

export type EnquiryFilter = { status?: EnquiryStatus; q?: string; page?: number };

export type UploadedPhoto = {
  id: string;
  key: string;
  caption: string;
  category: string;
  createdAt: string;
  updatedAt: string;
};

export const fileUrl = (key: string) => `/api/files/${key}`;

/** Notices dated within the last 10 days get a "New" badge. */
export function isNew(n: Notice) {
  const age = Date.now() - new Date(n.date + "T00:00:00").getTime();
  return age >= 0 && age < 10 * 86400_000;
}

export function formatDate(d: string) {
  return new Date(d.length === 10 ? d + "T00:00:00" : d).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });
}
