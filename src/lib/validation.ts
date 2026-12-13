import { ENQUIRY_STATUSES, NOTICE_CATEGORIES, type EnquiryStatus, type NoticeCategory } from "./shared";
import { GALLERY_CATEGORIES, classes } from "./site";

/**
 * Input validation for everything written to the database.
 * Each parser either returns clean values or throws a ValidationError listing the problem per field,
 * which the API turns into a 400 response the forms can show next to the right input.
 */

export class ValidationError extends Error {
  constructor(public fields: Record<string, string>) {
    super(Object.values(fields).join(" "));
  }
}

type Source = (key: string) => unknown;
export const fromForm = (f: FormData): Source => (k) => f.get(k);
export const fromJson = (o: unknown): Source => (k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined);

class Fields {
  errors: Record<string, string> = {};
  constructor(private get: Source) {}

  /** Trimmed text with control characters removed (Postgres rejects NUL bytes). */
  text(key: string, label: string, { min = 0, max }: { min?: number; max: number }) {
    const raw = this.get(key);
    const v = typeof raw === "string" ? raw.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim() : "";
    if (min > 0 && v.length === 0) this.errors[key] = `${label} is required.`;
    else if (v.length < min) this.errors[key] = `${label} must be at least ${min} characters.`;
    else if (v.length > max) this.errors[key] = `${label} must be at most ${max} characters.`;
    return v;
  }

  oneOf<T extends string>(key: string, label: string, allowed: readonly T[]): T {
    const v = this.get(key);
    if (typeof v !== "string" || !allowed.includes(v as T)) this.errors[key] = `Please choose a valid ${label.toLowerCase()}.`;
    return v as T;
  }

  /** YYYY-MM-DD that is a real calendar date, optionally within a range. */
  date(key: string, label: string, opts: { required?: boolean; min?: string; max?: string } = {}) {
    const v = this.text(key, label, { max: 10 });
    if (!v) {
      if (opts.required) this.errors[key] = `${label} is required.`;
      return "";
    }
    if (!isRealDate(v)) this.errors[key] = `${label} is not a valid date.`;
    else if (opts.min && v < opts.min) this.errors[key] = `${label} is too far in the past.`;
    else if (opts.max && v > opts.max) this.errors[key] = `${label} cannot be in the future.`;
    return v;
  }

  bool(key: string) {
    const v = this.get(key);
    return v === true || v === "true" || v === "on" || v === "1";
  }

  done() {
    if (Object.keys(this.errors).length) throw new ValidationError(this.errors);
  }
}

export function isRealDate(v: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v + "T00:00:00Z");
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

/** Today's date in India, as YYYY-MM-DD. */
export const todayIST = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

const shiftYears = (ymd: string, years: number) => `${Number(ymd.slice(0, 4)) + years}${ymd.slice(4)}`;

/** Record ids and file keys are random url-safe strings. */
export const isId = (v: unknown): v is string => typeof v === "string" && /^[A-Za-z0-9_-]{6,64}$/.test(v);

// ─────────────────────────────── Notices ───────────────────────────────

export type NoticeInput = { title: string; body: string; category: NoticeCategory; date: string; pinned: boolean };

export function parseNotice(get: Source): NoticeInput {
  const f = new Fields(get);
  const today = todayIST();
  const input = {
    title: f.text("title", "Title", { min: 3, max: 200 }),
    body: f.text("body", "Notice text", { max: 5000 }),
    category: f.oneOf("category", "Category", NOTICE_CATEGORIES),
    date: f.date("date", "Notice date", { min: shiftYears(today, -10), max: shiftYears(today, 2) }) || today,
    pinned: f.bool("pinned"),
  };
  f.done();
  return input;
}

// ─────────────────────────────── Files ───────────────────────────────

/** Vercel limits request bodies to 4.5 MB, so uploads are capped a little below that. */
export const MAX_UPLOAD = 4 * 1024 * 1024;

export type ValidFile = { data: Buffer; mime: string; name: string; size: number };

async function readUpload(file: FormDataEntryValue | null, field: string, what: string): Promise<Buffer | null> {
  if (!(file instanceof File) || file.size === 0) return null;
  if (file.size > MAX_UPLOAD) throw new ValidationError({ [field]: `${what} must be 4 MB or smaller.` });
  return Buffer.from(await file.arrayBuffer());
}

/** Optional PDF: returns null when no file was chosen. Checks the bytes, not just the extension. */
export async function parsePdf(form: FormData, field = "pdf"): Promise<ValidFile | null> {
  const file = form.get(field);
  const data = await readUpload(file, field, "The PDF");
  if (!data) return null;
  if (data.subarray(0, 5).toString("latin1") !== "%PDF-") throw new ValidationError({ [field]: "That file is not a valid PDF." });
  const name = (file as File).name.replace(/[^\w.\- ()]+/g, "_").slice(0, 120) || "notice.pdf";
  return { data, mime: "application/pdf", name: /\.pdf$/i.test(name) ? name : `${name}.pdf`, size: data.length };
}

function sniffImage(b: Buffer): string | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return "image/webp";
  return null;
}

export async function parseImage(form: FormData, field = "photo"): Promise<ValidFile> {
  const file = form.get(field);
  const data = await readUpload(file, field, "The photo");
  if (!data) throw new ValidationError({ [field]: "Choose a photo." });
  const mime = sniffImage(data);
  if (!mime) throw new ValidationError({ [field]: "Only JPG, PNG or WebP photos are allowed." });
  return { data, mime, name: (file as File).name.slice(0, 120), size: data.length };
}

// ─────────────────────────────── Gallery ───────────────────────────────

export type PhotoInput = { caption: string; category: string };

export function parsePhoto(get: Source): PhotoInput {
  const f = new Fields(get);
  const input = {
    caption: f.text("caption", "Caption", { max: 150 }),
    category: f.oneOf("category", "Category", GALLERY_CATEGORIES),
  };
  f.done();
  return input;
}

// ─────────────────────────────── Enquiries ───────────────────────────────

export type EnquiryInput = {
  studentName: string;
  classApplying: string;
  dob: string | null;
  parentName: string;
  phone: string;
  email: string | null;
  address: string | null;
  previousSchool: string | null;
  message: string | null;
};

/** Accepts "98765 43210", "+91 98765-43210", "098765 43210"; returns the 10 digits. */
export function normalisePhone(v: unknown) {
  return (typeof v === "string" ? v : "").replace(/[\s\-().]/g, "").replace(/^(\+?91|0)(?=\d{10}$)/, "");
}

export function parseEnquiry(get: Source): EnquiryInput {
  const f = new Fields(get);
  const today = todayIST();
  const phone = normalisePhone(get("phone"));
  const input: EnquiryInput = {
    studentName: f.text("studentName", "Student's name", { min: 2, max: 80 }),
    classApplying: f.oneOf("classApplying", "Class", classes),
    // A child from about 1 to 25 years old.
    dob: f.date("dob", "Date of birth", { min: shiftYears(today, -25), max: today }) || null,
    parentName: f.text("parentName", "Parent's name", { min: 2, max: 80 }),
    phone,
    email: f.text("email", "Email", { max: 120 }).toLowerCase() || null,
    address: f.text("address", "Address", { max: 300 }) || null,
    previousSchool: f.text("previousSchool", "Previous school", { max: 120 }) || null,
    message: f.text("message", "Message", { max: 1000 }) || null,
  };
  if (!phone) f.errors.phone = "Mobile number is required.";
  else if (!/^[6-9]\d{9}$/.test(phone)) f.errors.phone = "Please enter a valid 10-digit mobile number.";
  if (input.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email)) f.errors.email = "Please enter a valid email address.";
  f.done();
  return input;
}

export type EnquiryUpdate = { status?: EnquiryStatus; adminNotes?: string };

export function parseEnquiryUpdate(get: Source): EnquiryUpdate {
  const f = new Fields(get);
  const update: EnquiryUpdate = {};
  if (get("status") !== undefined) update.status = f.oneOf("status", "Status", ENQUIRY_STATUSES);
  if (get("adminNotes") !== undefined) update.adminNotes = f.text("adminNotes", "Notes", { max: 2000 });
  if (!Object.keys(update).length) f.errors.status = "Nothing to update.";
  f.done();
  return update;
}
