import "server-only";
import { randomBytes } from "node:crypto";
import { query, transaction, type Queryable } from "./db";
import type { Enquiry, EnquiryFilter, EnquiryStatus, Notice, NoticeCategory, UploadedPhoto } from "./shared";
import { ValidationError, type EnquiryInput, type EnquiryUpdate, type NoticeInput, type PhotoInput, type ValidFile } from "./validation";

export * from "./shared";

/**
 * All reads and writes for the website's dynamic sections. Every page and API route goes through
 * these functions, so the site always shows exactly what is in the database.
 */

export const newId = () => randomBytes(9).toString("base64url");

const iso = (v: unknown) => (v instanceof Date ? v.toISOString() : String(v));
const opt = (v: unknown) => (v == null || v === "" ? undefined : String(v));

// ─────────────────────────────── Files ───────────────────────────────

async function insertFile(tx: Queryable, f: ValidFile) {
  const key = newId();
  await tx.query("insert into files (key, data, mime, size) values ($1, $2, $3, $4)", [key, f.data, f.mime, f.size]);
  return key;
}

export async function getFile(key: string): Promise<{ data: Uint8Array; mime: string } | undefined> {
  const [row] = await query<{ data: Uint8Array; mime: string }>("select data, mime from files where key = $1", [key]);
  return row && { data: new Uint8Array(row.data), mime: row.mime };
}

// ─────────────────────────────── Notices ───────────────────────────────

const NOTICE_COLUMNS = `id, title, body, category, to_char(notice_date, 'YYYY-MM-DD') as date, pinned,
  pdf_key, pdf_name, pdf_size, created_at, updated_at`;

type NoticeRow = {
  id: string; title: string; body: string; category: string; date: string; pinned: boolean;
  pdf_key: string | null; pdf_name: string | null; pdf_size: number | null; created_at: Date; updated_at: Date;
};

const toNotice = (r: NoticeRow): Notice => ({
  id: r.id,
  title: r.title,
  body: r.body,
  category: r.category as NoticeCategory,
  date: r.date,
  pinned: r.pinned,
  pdf: r.pdf_key ? { key: r.pdf_key, name: r.pdf_name || "notice.pdf", size: Number(r.pdf_size) || 0 } : undefined,
  createdAt: iso(r.created_at),
  updatedAt: iso(r.updated_at),
});

/** Important (pinned) notices first, then newest by notice date. */
export async function listNotices({ limit }: { limit?: number } = {}): Promise<Notice[]> {
  const rows = await query<NoticeRow>(
    `select ${NOTICE_COLUMNS} from notices order by pinned desc, notice_date desc, created_at desc limit $1`,
    [limit ?? null],
  );
  return rows.map(toNotice);
}

export async function createNotice(input: NoticeInput, pdf: ValidFile | null): Promise<Notice> {
  if (!input.body && !pdf) throw new ValidationError({ body: NEEDS_CONTENT });
  return transaction(async (tx) => {
    const pdfKey = pdf ? await insertFile(tx, pdf) : null;
    const [row] = await tx.query<NoticeRow>(
      `insert into notices (id, title, body, category, notice_date, pinned, pdf_key, pdf_name, pdf_size)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning ${NOTICE_COLUMNS}`,
      [newId(), input.title, input.body, input.category, input.date, input.pinned, pdfKey, pdf?.name ?? null, pdf?.size ?? null],
    );
    return toNotice(row);
  });
}

/**
 * Update a notice. `pdf` replaces the attachment; `removePdf` drops it. The old file is deleted in the
 * same transaction, so storage never keeps orphaned PDFs. Returns null if the notice no longer exists.
 */
export async function updateNotice(
  id: string,
  input: NoticeInput,
  { pdf, removePdf }: { pdf: ValidFile | null; removePdf: boolean },
): Promise<Notice | null> {
  return transaction(async (tx) => {
    const [current] = await tx.query<{ pdf_key: string | null }>("select pdf_key from notices where id = $1 for update", [id]);
    if (!current) return null;

    let pdfKey = current.pdf_key;
    let pdfMeta: { name: string | null; size: number | null } | undefined;
    if (pdf) {
      pdfKey = await insertFile(tx, pdf);
      pdfMeta = { name: pdf.name, size: pdf.size };
    } else if (removePdf) {
      pdfKey = null;
      pdfMeta = { name: null, size: null };
    }
    if (!input.body && !pdfKey) throw new ValidationError({ body: NEEDS_CONTENT });

    const [row] = await tx.query<NoticeRow>(
      `update notices set title = $2, body = $3, category = $4, notice_date = $5, pinned = $6, pdf_key = $7,
              pdf_name = case when $8::boolean then $9 else pdf_name end,
              pdf_size = case when $8::boolean then $10::integer else pdf_size end,
              updated_at = now()
       where id = $1 returning ${NOTICE_COLUMNS}`,
      [id, input.title, input.body, input.category, input.date, input.pinned, pdfKey,
       pdfMeta !== undefined, pdfMeta?.name ?? null, pdfMeta?.size ?? null],
    );
    if (current.pdf_key && current.pdf_key !== pdfKey) await tx.query("delete from files where key = $1", [current.pdf_key]);
    return toNotice(row);
  });
}

export const NEEDS_CONTENT = "Add some notice text or attach a PDF.";

export async function setNoticePinned(id: string, pinned: boolean) {
  const rows = await query("update notices set pinned = $2, updated_at = now() where id = $1 returning id", [id, pinned]);
  return rows.length > 0;
}

export async function deleteNotice(id: string) {
  return transaction(async (tx) => {
    const [row] = await tx.query<{ pdf_key: string | null }>("delete from notices where id = $1 returning pdf_key", [id]);
    if (row?.pdf_key) await tx.query("delete from files where key = $1", [row.pdf_key]);
    return !!row;
  });
}

// ─────────────────────────────── Gallery ───────────────────────────────

type PhotoRow = { id: string; file_key: string; caption: string; category: string; created_at: Date; updated_at: Date };
const PHOTO_COLUMNS = "id, file_key, caption, category, created_at, updated_at";

const toPhoto = (r: PhotoRow): UploadedPhoto => ({
  id: r.id,
  key: r.file_key,
  caption: r.caption,
  category: r.category,
  createdAt: iso(r.created_at),
  updatedAt: iso(r.updated_at),
});

/** Newest first. */
export async function listUploadedPhotos({ limit }: { limit?: number } = {}): Promise<UploadedPhoto[]> {
  const rows = await query<PhotoRow>(`select ${PHOTO_COLUMNS} from gallery_photos order by created_at desc limit $1`, [limit ?? null]);
  return rows.map(toPhoto);
}

export async function createPhoto(input: PhotoInput, image: ValidFile): Promise<UploadedPhoto> {
  return transaction(async (tx) => {
    const key = await insertFile(tx, image);
    const [row] = await tx.query<PhotoRow>(
      `insert into gallery_photos (id, file_key, caption, category) values ($1, $2, $3, $4) returning ${PHOTO_COLUMNS}`,
      [newId(), key, input.caption, input.category],
    );
    return toPhoto(row);
  });
}

export async function updatePhoto(id: string, input: PhotoInput): Promise<UploadedPhoto | null> {
  const [row] = await query<PhotoRow>(
    `update gallery_photos set caption = $2, category = $3, updated_at = now() where id = $1 returning ${PHOTO_COLUMNS}`,
    [id, input.caption, input.category],
  );
  return row ? toPhoto(row) : null;
}

export async function deletePhoto(id: string) {
  return transaction(async (tx) => {
    const [row] = await tx.query<{ file_key: string }>("delete from gallery_photos where id = $1 returning file_key", [id]);
    if (row) await tx.query("delete from files where key = $1", [row.file_key]);
    return !!row;
  });
}

// ─────────────────────────────── Enquiries ───────────────────────────────

type EnquiryRow = {
  id: string; student_name: string; class_applying: string; dob: string | null; parent_name: string; phone: string;
  email: string | null; address: string | null; previous_school: string | null; message: string | null;
  status: string; admin_notes: string; created_at: Date; updated_at: Date;
};
const ENQUIRY_COLUMNS = `id, student_name, class_applying, to_char(dob, 'YYYY-MM-DD') as dob, parent_name, phone, email,
  address, previous_school, message, status, admin_notes, created_at, updated_at`;

const toEnquiry = (r: EnquiryRow): Enquiry => ({
  id: r.id,
  studentName: r.student_name,
  classApplying: r.class_applying,
  dob: opt(r.dob),
  parentName: r.parent_name,
  phone: r.phone,
  email: opt(r.email),
  address: opt(r.address),
  previousSchool: opt(r.previous_school),
  message: opt(r.message),
  status: r.status as EnquiryStatus,
  adminNotes: r.admin_notes,
  createdAt: iso(r.created_at),
  updatedAt: iso(r.updated_at),
});

export async function createEnquiry(input: EnquiryInput): Promise<void> {
  await query(
    `insert into enquiries (id, student_name, class_applying, dob, parent_name, phone, email, address, previous_school, message)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
    [newId(), input.studentName, input.classApplying, input.dob, input.parentName, input.phone,
     input.email, input.address, input.previousSchool, input.message],
  );
}

/** WHERE clause for the admin's status filter and search box (name, mobile or email). */
function enquiryWhere({ status, q }: EnquiryFilter) {
  const params: unknown[] = [];
  const conds: string[] = [];
  if (status) {
    params.push(status);
    conds.push(`status = $${params.length}`);
  }
  const term = q?.trim();
  if (term) {
    params.push(`%${term.replace(/[\\%_]/g, (c) => "\\" + c)}%`);
    const p = `$${params.length}`;
    conds.push(`(student_name ilike ${p} or parent_name ilike ${p} or phone ilike ${p} or email ilike ${p})`);
  }
  return { where: conds.length ? `where ${conds.join(" and ")}` : "", params };
}

export const ENQUIRIES_PER_PAGE = 25;

export async function listEnquiries(filter: EnquiryFilter = {}) {
  const { where, params } = enquiryWhere(filter);
  const [[{ total }], counts] = await Promise.all([
    query<{ total: number }>(`select count(*)::int as total from enquiries ${where}`, params),
    query<{ status: EnquiryStatus; n: number }>("select status, count(*)::int as n from enquiries group by status"),
  ]);
  const pages = Math.max(1, Math.ceil(total / ENQUIRIES_PER_PAGE));
  // Clamp, so deleting the last enquiry on the final page doesn't leave an empty page.
  const page = Math.min(pages, Math.max(1, Math.floor(filter.page || 1)));
  const rows = await query<EnquiryRow>(
    `select ${ENQUIRY_COLUMNS} from enquiries ${where} order by created_at desc
     limit ${ENQUIRIES_PER_PAGE} offset ${(page - 1) * ENQUIRIES_PER_PAGE}`,
    params,
  );
  return {
    items: rows.map(toEnquiry),
    total,
    page,
    pages,
    countByStatus: Object.fromEntries(counts.map((c) => [c.status, c.n])) as Partial<Record<EnquiryStatus, number>>,
  };
}

/** Every matching enquiry, for the CSV download. */
export async function exportEnquiries(filter: EnquiryFilter = {}) {
  const { where, params } = enquiryWhere(filter);
  return (await query<EnquiryRow>(`select ${ENQUIRY_COLUMNS} from enquiries ${where} order by created_at desc`, params)).map(toEnquiry);
}

export async function updateEnquiry(id: string, update: EnquiryUpdate): Promise<Enquiry | null> {
  const [row] = await query<EnquiryRow>(
    `update enquiries set status = coalesce($2, status), admin_notes = coalesce($3, admin_notes), updated_at = now()
     where id = $1 returning ${ENQUIRY_COLUMNS}`,
    [id, update.status ?? null, update.adminNotes ?? null],
  );
  return row ? toEnquiry(row) : null;
}

export async function deleteEnquiry(id: string) {
  return (await query("delete from enquiries where id = $1 returning id", [id])).length > 0;
}

// ─────────────────────────────── Safe loading for public pages ───────────────────────────────

/**
 * For public pages: if the database is unreachable, log the error and return undefined so the page
 * can show a fallback instead of failing as a whole. (Call `connection()` before this, not inside.)
 */
export async function tryLoad<T>(what: string, load: () => Promise<T>): Promise<T | undefined> {
  try {
    return await load();
  } catch (e) {
    console.error(`Could not load ${what}:`, e);
    return undefined;
  }
}
