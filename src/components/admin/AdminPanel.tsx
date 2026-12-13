"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  ENQUIRY_STATUSES,
  NOTICE_CATEGORIES,
  fileUrl,
  formatDate,
  type Enquiry,
  type EnquiryFilter,
  type EnquiryStatus,
  type Notice,
  type UploadedPhoto,
} from "@/lib/shared";
import { GALLERY_CATEGORIES } from "@/lib/site";

export type AdminTab = "notices" | "gallery" | "enquiries";

type EnquiryPage = {
  items: Enquiry[];
  total: number;
  page: number;
  pages: number;
  countByStatus: Partial<Record<EnquiryStatus, number>>;
};

type Props = {
  notices: Notice[];
  photos: UploadedPhoto[];
  enquiries: EnquiryPage;
  filter: EnquiryFilter;
  initialTab: AdminTab;
};

const MAX_UPLOAD = 4 * 1024 * 1024;

/** Calls an admin API route; throws an Error with the server's message on failure. */
async function api(url: string, init: RequestInit) {
  let res: Response;
  try {
    res = await fetch(url, init);
  } catch {
    throw new Error("Could not reach the server. Check your internet connection and try again.");
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status}).`);
  return json;
}

const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
});

/** Shrink a photo in the browser to max 1600px JPEG so uploads stay small and fast. */
async function shrinkImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error(`Could not read "${file.name}" as a photo.`))), "image/jpeg", 0.82),
  );
}

export default function AdminPanel({ notices, photos, enquiries, filter, initialTab }: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [msg, setMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const newCount = enquiries.countByStatus.New ?? 0;

  /** Runs a change, shows the result, and reloads data from the database. Returns true on success. */
  async function run(fn: () => Promise<unknown>, ok?: string) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      if (ok) setMsg({ type: "ok", text: ok });
      return true;
    } catch (e) {
      setMsg({ type: "error", text: (e as Error).message });
      return false;
    } finally {
      setBusy(false);
      router.refresh();
    }
  }

  const switchTab = (t: AdminTab) => {
    setTab(t);
    setMsg(null);
    window.history.replaceState(null, "", t === "notices" ? "/admin" : `/admin?tab=${t}`);
  };

  const logout = async () => {
    await fetch("/api/admin/session", { method: "DELETE" }).catch(() => {});
    router.refresh();
  };

  const shared = { busy, run, setMsg };

  return (
    <div className="admin-wrap">
      <div className="admin-top">
        <div>
          <h1 className="h2" style={{ margin: 0 }}>School Admin</h1>
          <p style={{ color: "var(--muted)", margin: 0 }}>Manage notices, gallery photos and admission enquiries</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <a href="/" className="btn btn-ghost btn-sm" target="_blank">View Website ↗</a>
          <button className="btn btn-red btn-sm" onClick={logout}>Log Out</button>
        </div>
      </div>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "notices"} className={tab === "notices" ? "on" : ""} onClick={() => switchTab("notices")}>📢 Notices ({notices.length})</button>
        <button role="tab" aria-selected={tab === "gallery"} className={tab === "gallery" ? "on" : ""} onClick={() => switchTab("gallery")}>📷 Gallery ({photos.length})</button>
        <button role="tab" aria-selected={tab === "enquiries"} className={tab === "enquiries" ? "on" : ""} onClick={() => switchTab("enquiries")}>
          🎓 Enquiries{newCount > 0 && <span className="count">{newCount} new</span>}
        </button>
      </div>

      {msg && <div className={`alert ${msg.type}`} role={msg.type === "error" ? "alert" : "status"}>{msg.text}</div>}

      {tab === "notices" && <NoticesTab notices={notices} {...shared} />}
      {tab === "gallery" && <GalleryTab photos={photos} {...shared} />}
      {tab === "enquiries" && <EnquiriesTab data={enquiries} filter={filter} {...shared} />}
    </div>
  );
}

type Shared = {
  busy: boolean;
  run: (fn: () => Promise<unknown>, ok?: string) => Promise<boolean>;
  setMsg: (m: { type: "ok" | "error"; text: string } | null) => void;
};

// ─────────────────────────────── Notices ───────────────────────────────

function NoticesTab({ notices, busy, run, setMsg }: { notices: Notice[] } & Shared) {
  const [editing, setEditing] = useState<Notice | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const startEdit = (n: Notice) => {
    setEditing(n);
    setMsg(null);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("pinned", fd.get("pinned") ? "true" : "false");
    const pdf = fd.get("pdf");
    if (pdf instanceof File && pdf.size > MAX_UPLOAD) {
      return setMsg({ type: "error", text: "PDF must be 4 MB or smaller. Try compressing it first." });
    }
    const ok = await run(
      () => (editing ? api(`/api/admin/notices/${editing.id}`, { method: "PATCH", body: fd }) : api("/api/admin/notices", { method: "POST", body: fd })),
      editing ? "Notice updated ✓" : "Notice published ✓",
    );
    if (ok) {
      form.reset();
      setEditing(null);
    }
  };

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

  return (
    <>
      {/* key: remount with fresh default values when switching between new / editing notices */}
      <form key={editing?.id ?? "new"} ref={formRef} className="form-card" onSubmit={submit} style={{ scrollMarginTop: 20 }}>
        <h3>{editing ? "Edit Notice" : "Post a New Notice"}</h3>
        <div className="form-grid">
          <div className="field full">
            <label htmlFor="n-title">Title <span className="req">*</span></label>
            <input id="n-title" name="title" required minLength={3} maxLength={200} defaultValue={editing?.title} placeholder="e.g. Winter vacation from 25 December" />
          </div>
          <div className="field">
            <label htmlFor="n-cat">Category</label>
            <select id="n-cat" name="category" defaultValue={editing?.category ?? "General"}>
              {NOTICE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="n-date">Notice Date</label>
            <input id="n-date" name="date" type="date" required defaultValue={editing?.date ?? today} />
          </div>
          <div className="field full">
            <label htmlFor="n-body">Notice Text</label>
            <textarea id="n-body" name="body" maxLength={5000} defaultValue={editing?.body} placeholder="Write the notice here (optional if you attach a PDF)" />
          </div>
          <div className="field">
            <label htmlFor="n-pdf">{editing?.pdf ? "Replace PDF (optional)" : "Attach PDF (optional)"}</label>
            <input id="n-pdf" name="pdf" type="file" accept="application/pdf,.pdf" />
            <div className="hint">PDF only, up to 4 MB</div>
            {editing?.pdf && (
              <label className="check-row" style={{ marginTop: 8, fontWeight: 500 }}>
                <input type="checkbox" name="removePdf" value="true" style={{ width: "auto" }} />
                Remove current PDF ({editing.pdf.name})
              </label>
            )}
          </div>
          <div className="field" style={{ alignSelf: "center" }}>
            <label className="check-row">
              <input type="checkbox" name="pinned" value="1" defaultChecked={editing?.pinned} style={{ width: "auto" }} /> 📌 Mark as important (keeps it at the top)
            </label>
          </div>
          <div className="full" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn btn-navy" disabled={busy}>{busy ? "Saving…" : editing ? "Save Changes" : "Publish Notice"}</button>
            {editing && <button type="button" className="btn btn-ghost" disabled={busy} onClick={() => setEditing(null)}>Cancel</button>}
          </div>
        </div>
      </form>

      <div className="admin-list">
        {notices.length === 0 && <div className="empty">No notices yet. Your first notice will appear on the home page and notice board.</div>}
        {notices.map((n) => (
          <div className={`admin-row ${editing?.id === n.id ? "editing" : ""}`} key={n.id}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <h4>{n.pinned && "📌 "}{n.title}</h4>
              <div className="notice-meta">
                <span className="tag">{n.category}</span>
                <span>{formatDate(n.date)}</span>
                {n.pdf && (
                  <a className="tag pdf" href={`${fileUrl(n.pdf.key)}?name=${encodeURIComponent(n.pdf.name)}`} target="_blank" rel="noopener">
                    📄 {n.pdf.name}
                  </a>
                )}
                {n.updatedAt.slice(0, 16) !== n.createdAt.slice(0, 16) && <span>· edited {formatDate(n.updatedAt)}</span>}
              </div>
            </div>
            <div className="row-actions">
              <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => startEdit(n)}>Edit</button>
              <button className="btn btn-ghost btn-sm" disabled={busy}
                onClick={() => run(() => api(`/api/admin/notices/${n.id}`, jsonInit("PATCH", { pinned: !n.pinned })), n.pinned ? "Notice unpinned" : "Notice pinned 📌")}>
                {n.pinned ? "Unpin" : "Pin"}
              </button>
              <button className="btn btn-red btn-sm" disabled={busy}
                onClick={() => confirm(`Delete notice "${n.title}"? This cannot be undone.`) &&
                  run(async () => {
                    await api(`/api/admin/notices/${n.id}`, { method: "DELETE" });
                    if (editing?.id === n.id) setEditing(null);
                  }, "Notice deleted")}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

// ─────────────────────────────── Gallery ───────────────────────────────

function GalleryTab({ photos, busy, run, setMsg }: { photos: UploadedPhoto[] } & Shared) {
  const [editingId, setEditingId] = useState<string | null>(null);

  const upload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const files = fd.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
    if (!files.length) return setMsg({ type: "error", text: "Choose at least one photo." });
    let done = 0;
    const ok = await run(async () => {
      for (const file of files) {
        try {
          const body = new FormData();
          body.set("photo", await shrinkImage(file), file.name.replace(/\.\w+$/, "") + ".jpg");
          body.set("caption", String(fd.get("caption") || ""));
          body.set("category", String(fd.get("category") || "Events"));
          await api("/api/admin/gallery", { method: "POST", body });
          done++;
        } catch (err) {
          throw new Error(`${done} of ${files.length} uploaded. "${file.name}" failed: ${(err as Error).message}`);
        }
      }
    }, `${files.length} photo${files.length > 1 ? "s" : ""} uploaded ✓`);
    if (ok) form.reset();
  };

  const save = async (e: React.FormEvent<HTMLFormElement>, p: UploadedPhoto) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const ok = await run(
      () => api(`/api/admin/gallery/${p.id}`, jsonInit("PATCH", { caption: fd.get("caption"), category: fd.get("category") })),
      "Photo updated ✓",
    );
    if (ok) setEditingId(null);
  };

  return (
    <>
      <form className="form-card" onSubmit={upload}>
        <h3>Upload Photos</h3>
        <p style={{ color: "var(--muted)", marginTop: -6 }}>Photos are resized automatically. The built-in campus photos stay on the gallery page as well.</p>
        <div className="form-grid">
          <div className="field full">
            <label htmlFor="g-photos">Photos <span className="req">*</span></label>
            <input id="g-photos" name="photos" type="file" accept="image/jpeg,image/png,image/webp" multiple required />
          </div>
          <div className="field">
            <label htmlFor="g-caption">Caption</label>
            <input id="g-caption" name="caption" maxLength={150} placeholder="e.g. Annual Sports Day 2026" />
          </div>
          <div className="field">
            <label htmlFor="g-cat">Category</label>
            <select id="g-cat" name="category" defaultValue="Events">
              {GALLERY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="full">
            <button className="btn btn-navy" disabled={busy}>{busy ? "Uploading…" : "Upload"}</button>
          </div>
        </div>
      </form>

      {photos.length === 0 && <div className="empty">No uploaded photos yet.</div>}
      <div className="admin-photos">
        {photos.map((p) => (
          <figure key={p.id}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={fileUrl(p.key)} alt={p.caption} loading="lazy" />
            {editingId === p.id ? (
              <form className="photo-edit" onSubmit={(e) => save(e, p)}>
                <input name="caption" defaultValue={p.caption} maxLength={150} placeholder="Caption" aria-label="Caption" autoFocus />
                <select name="category" defaultValue={p.category} aria-label="Category">
                  {GALLERY_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
                <div style={{ display: "flex", gap: 6 }}>
                  <button className="btn btn-navy btn-sm" disabled={busy}>Save</button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditingId(null)}>Cancel</button>
                </div>
              </form>
            ) : (
              <figcaption>
                <span>{p.caption || <em>No caption</em>} · {p.category}</span>
                <span style={{ display: "flex", gap: 4 }}>
                  <button className="btn btn-ghost btn-sm" disabled={busy} aria-label="Edit photo" onClick={() => setEditingId(p.id)}>✎</button>
                  <button className="btn btn-red btn-sm" disabled={busy} aria-label="Delete photo"
                    onClick={() => confirm("Delete this photo? This cannot be undone.") && run(() => api(`/api/admin/gallery/${p.id}`, { method: "DELETE" }), "Photo deleted")}>
                    ✕
                  </button>
                </span>
              </figcaption>
            )}
          </figure>
        ))}
      </div>
    </>
  );
}

// ─────────────────────────────── Enquiries ───────────────────────────────

function enquiryQuery(f: EnquiryFilter, page?: number) {
  const p = new URLSearchParams({ tab: "enquiries" });
  if (f.status) p.set("status", f.status);
  if (f.q) p.set("q", f.q);
  if (page && page > 1) p.set("page", String(page));
  return p;
}

function EnquiriesTab({ data, filter, busy, run }: { data: EnquiryPage; filter: EnquiryFilter } & Shared) {
  const router = useRouter();
  const [notesFor, setNotesFor] = useState<string | null>(null);
  const go = (f: EnquiryFilter, page?: number) => router.push(`/admin?${enquiryQuery(f, page)}`);

  const csv = new URLSearchParams();
  if (filter.status) csv.set("status", filter.status);
  if (filter.q) csv.set("q", filter.q);

  const saveNotes = async (e: React.FormEvent<HTMLFormElement>, id: string) => {
    e.preventDefault();
    const adminNotes = new FormData(e.currentTarget).get("adminNotes");
    if (await run(() => api(`/api/admin/enquiries/${id}`, jsonInit("PATCH", { adminNotes })), "Notes saved ✓")) setNotesFor(null);
  };

  const filtered = !!(filter.status || filter.q);

  return (
    <>
      <form className="admin-filters" key={`${filter.status}|${filter.q}`}
        onSubmit={(e) => {
          e.preventDefault();
          const fd = new FormData(e.currentTarget);
          go({ status: (fd.get("status") as EnquiryStatus) || undefined, q: String(fd.get("q") || "").trim() || undefined });
        }}>
        <select name="status" defaultValue={filter.status ?? ""} aria-label="Filter by status"
          onChange={(e) => go({ ...filter, status: (e.target.value as EnquiryStatus) || undefined })}>
          <option value="">All statuses</option>
          {ENQUIRY_STATUSES.map((s) => <option key={s} value={s}>{s} ({data.countByStatus[s] ?? 0})</option>)}
        </select>
        <input name="q" type="search" defaultValue={filter.q} placeholder="Search name, mobile or email" aria-label="Search enquiries" maxLength={100} />
        <button className="btn btn-navy btn-sm">Search</button>
        {filtered && <button type="button" className="btn btn-ghost btn-sm" onClick={() => go({})}>Clear</button>}
        <a className="btn btn-gold btn-sm" style={{ marginLeft: "auto" }} href={`/api/admin/enquiries?${csv}`}>⬇ Download Excel (CSV)</a>
      </form>

      <p style={{ color: "var(--muted)", margin: "0 0 12px" }}>
        {data.total} {filtered ? "matching " : ""}enquir{data.total === 1 ? "y" : "ies"} from the website&apos;s admission form
        {data.pages > 1 && ` · page ${data.page} of ${data.pages}`}
      </p>

      {data.items.length === 0 ? (
        <div className="empty">{filtered ? "No enquiries match this filter." : "No enquiries yet."}</div>
      ) : (
        <div className="table-scroll">
          <table className="admin-table">
            <thead>
              <tr><th>Date</th><th>Student</th><th>Class</th><th>Parent</th><th>Mobile</th><th>Details</th><th>Status</th><th></th></tr>
            </thead>
            <tbody>
              {data.items.map((e) => (
                <tr key={e.id} className={e.status === "New" ? "is-new" : ""}>
                  <td style={{ whiteSpace: "nowrap" }}>{formatDate(e.createdAt)}</td>
                  <td><strong>{e.studentName}</strong>{e.dob && <div style={{ color: "var(--muted)" }}>DOB {formatDate(e.dob)}</div>}</td>
                  <td>{e.classApplying}</td>
                  <td>{e.parentName}{e.email && <div style={{ color: "var(--muted)" }}><a href={`mailto:${e.email}`}>{e.email}</a></div>}</td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <a href={`tel:+91${e.phone}`}>+91 {e.phone}</a>
                    <div><a href={`https://wa.me/91${e.phone}`} target="_blank" rel="noopener">WhatsApp</a></div>
                  </td>
                  <td style={{ maxWidth: 280 }}>
                    {e.address && <div>📍 {e.address}</div>}
                    {e.previousSchool && <div>🏫 {e.previousSchool}</div>}
                    {e.message && <div>💬 {e.message}</div>}
                    {notesFor === e.id ? (
                      <form className="notes-edit" onSubmit={(ev) => saveNotes(ev, e.id)}>
                        <textarea name="adminNotes" defaultValue={e.adminNotes} maxLength={2000} placeholder="e.g. Called on 12 Dec, visiting Saturday" aria-label="Office notes" autoFocus />
                        <div style={{ display: "flex", gap: 6 }}>
                          <button className="btn btn-navy btn-sm" disabled={busy}>Save</button>
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setNotesFor(null)}>Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <>
                        {e.adminNotes && <div className="office-note">📝 {e.adminNotes}</div>}
                        <button className="link-btn" onClick={() => setNotesFor(e.id)}>{e.adminNotes ? "Edit note" : "+ Add note"}</button>
                      </>
                    )}
                  </td>
                  <td>
                    <select value={e.status} disabled={busy} aria-label="Status"
                      onChange={(ev) => run(() => api(`/api/admin/enquiries/${e.id}`, jsonInit("PATCH", { status: ev.target.value })), `Marked as ${ev.target.value}`)}>
                      {ENQUIRY_STATUSES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                  <td>
                    <button className="btn btn-red btn-sm" disabled={busy} aria-label="Delete enquiry"
                      onClick={() => confirm(`Delete enquiry for ${e.studentName}? This cannot be undone.`) && run(() => api(`/api/admin/enquiries/${e.id}`, { method: "DELETE" }), "Enquiry deleted")}>
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data.pages > 1 && (
        <div className="pager">
          <button className="btn btn-ghost btn-sm" disabled={data.page <= 1} onClick={() => go(filter, data.page - 1)}>← Newer</button>
          <span>Page {data.page} of {data.pages}</span>
          <button className="btn btn-ghost btn-sm" disabled={data.page >= data.pages} onClick={() => go(filter, data.page + 1)}>Older →</button>
        </div>
      )}
    </>
  );
}
