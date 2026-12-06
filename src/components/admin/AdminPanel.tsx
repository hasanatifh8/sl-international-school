"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  ENQUIRY_STATUSES,
  NOTICE_CATEGORIES,
  formatDate,
  type Enquiry,
  type Notice,
  type UploadedPhoto,
} from "@/lib/shared";
import { GALLERY_CATEGORIES } from "@/lib/site";

type Tab = "notices" | "gallery" | "enquiries";

async function api(url: string, init: RequestInit) {
  const res = await fetch(url, init);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `Request failed (${res.status})`);
  return json;
}

/** Shrink a photo in the browser to max 1600px JPEG so uploads stay small and fast. */
async function shrinkImage(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not process image"))), "image/jpeg", 0.82),
  );
}

export default function AdminPanel({ notices, enquiries, photos }: { notices: Notice[]; enquiries: Enquiry[]; photos: UploadedPhoto[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("notices");
  const [msg, setMsg] = useState<{ type: "ok" | "error"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const noticeForm = useRef<HTMLFormElement>(null);
  const photoForm = useRef<HTMLFormElement>(null);
  const newCount = enquiries.filter((e) => e.status === "New").length;

  async function run(fn: () => Promise<unknown>, ok?: string) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      if (ok) setMsg({ type: "ok", text: ok });
      router.refresh();
    } catch (e) {
      setMsg({ type: "error", text: (e as Error).message });
      if ((e as Error).message.includes("log in")) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  const addNotice = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    fd.set("pinned", fd.get("pinned") ? "true" : "false");
    const pdf = fd.get("pdf") as File | null;
    if (pdf && pdf.size > 4 * 1024 * 1024) return setMsg({ type: "error", text: "PDF must be 4 MB or smaller. Try compressing it first." });
    run(async () => {
      await api("/api/admin/notices", { method: "POST", body: fd });
      noticeForm.current?.reset();
    }, "Notice published ✓");
  };

  const addPhotos = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const files = fd.getAll("photos").filter((f): f is File => f instanceof File && f.size > 0);
    if (!files.length) return setMsg({ type: "error", text: "Choose at least one photo." });
    run(async () => {
      for (const file of files) {
        const body = new FormData();
        body.set("photo", await shrinkImage(file), file.name.replace(/\.\w+$/, ".jpg"));
        body.set("caption", String(fd.get("caption") || ""));
        body.set("category", String(fd.get("category") || "Events"));
        await api("/api/admin/gallery", { method: "POST", body });
      }
      photoForm.current?.reset();
    }, `${files.length} photo${files.length > 1 ? "s" : ""} uploaded ✓`);
  };

  const logout = async () => {
    await fetch("/api/admin/session", { method: "DELETE" });
    router.refresh();
  };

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
        <button role="tab" aria-selected={tab === "notices"} className={tab === "notices" ? "on" : ""} onClick={() => setTab("notices")}>📢 Notices ({notices.length})</button>
        <button role="tab" aria-selected={tab === "gallery"} className={tab === "gallery" ? "on" : ""} onClick={() => setTab("gallery")}>📷 Gallery ({photos.length})</button>
        <button role="tab" aria-selected={tab === "enquiries"} className={tab === "enquiries" ? "on" : ""} onClick={() => setTab("enquiries")}>
          🎓 Enquiries ({enquiries.length}){newCount > 0 && <span className="count">{newCount} new</span>}
        </button>
      </div>

      {msg && <div className={`alert ${msg.type}`} role="status">{msg.text}</div>}

      {tab === "notices" && (
        <>
          <form ref={noticeForm} className="form-card" onSubmit={addNotice}>
            <h3>Post a New Notice</h3>
            <div className="form-grid">
              <div className="field full">
                <label htmlFor="n-title">Title <span className="req">*</span></label>
                <input id="n-title" name="title" required minLength={3} maxLength={200} placeholder="e.g. Winter vacation from 25 December" />
              </div>
              <div className="field">
                <label htmlFor="n-cat">Category</label>
                <select id="n-cat" name="category" defaultValue="General">
                  {NOTICE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="n-date">Notice Date</label>
                <input id="n-date" name="date" type="date" defaultValue={new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })} />
              </div>
              <div className="field full">
                <label htmlFor="n-body">Notice Text</label>
                <textarea id="n-body" name="body" maxLength={5000} placeholder="Write the notice here (optional if you attach a PDF)" />
              </div>
              <div className="field">
                <label htmlFor="n-pdf">Attach PDF (optional)</label>
                <input id="n-pdf" name="pdf" type="file" accept="application/pdf,.pdf" />
                <div className="hint">PDF only, up to 4 MB</div>
              </div>
              <div className="field" style={{ alignSelf: "center" }}>
                <label className="check-row"><input type="checkbox" name="pinned" value="1" style={{ width: "auto" }} /> 📌 Mark as important (keeps it at the top)</label>
              </div>
              <div className="full">
                <button className="btn btn-navy" disabled={busy}>{busy ? "Publishing…" : "Publish Notice"}</button>
              </div>
            </div>
          </form>

          <div className="admin-list">
            {notices.length === 0 && <div className="empty">No notices yet. Your first notice will appear on the home page and notice board.</div>}
            {notices.map((n) => (
              <div className="admin-row" key={n.id}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <h4>{n.pinned && "📌 "}{n.title}</h4>
                  <div className="notice-meta">
                    <span className="tag">{n.category}</span>
                    <span>{formatDate(n.date)}</span>
                    {n.pdf && (
                      <a className="tag pdf" href={`/api/files/${n.pdf.key}?name=${encodeURIComponent(n.pdf.name)}`} target="_blank" rel="noopener">
                        📄 {n.pdf.name}
                      </a>
                    )}
                  </div>
                </div>
                <div className="row-actions">
                  <button className="btn btn-ghost btn-sm" disabled={busy}
                    onClick={() => run(() => api("/api/admin/notices", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: n.id, pinned: !n.pinned }) }))}>
                    {n.pinned ? "Unpin" : "Pin"}
                  </button>
                  <button className="btn btn-red btn-sm" disabled={busy}
                    onClick={() => confirm(`Delete notice "${n.title}"?`) && run(() => api(`/api/admin/notices?id=${n.id}`, { method: "DELETE" }), "Notice deleted")}>
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "gallery" && (
        <>
          <form ref={photoForm} className="form-card" onSubmit={addPhotos}>
            <h3>Upload Photos</h3>
            <p style={{ color: "var(--muted)", marginTop: -6 }}>Photos are resized automatically. The 23 built-in campus photos stay on the gallery page as well.</p>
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
          <div className="admin-photos">
            {photos.map((p) => (
              <figure key={p.id}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/files/${p.key}`} alt={p.caption} loading="lazy" />
                <figcaption>
                  <span>{p.caption || <em>No caption</em>} · {p.category}</span>
                  <button className="btn btn-red btn-sm" disabled={busy}
                    onClick={() => confirm("Delete this photo?") && run(() => api(`/api/admin/gallery?id=${p.id}`, { method: "DELETE" }), "Photo deleted")}>
                    ✕
                  </button>
                </figcaption>
              </figure>
            ))}
          </div>
        </>
      )}

      {tab === "enquiries" && (
        <>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, gap: 10, flexWrap: "wrap" }}>
            <p style={{ margin: 0, color: "var(--muted)" }}>Enquiries submitted from the website&apos;s admission form.</p>
            <a className="btn btn-gold btn-sm" href="/api/admin/enquiries">⬇ Download Excel (CSV)</a>
          </div>
          {enquiries.length === 0 ? (
            <div className="empty">No enquiries yet.</div>
          ) : (
            <div className="table-scroll">
              <table className="admin-table">
                <thead>
                  <tr><th>Date</th><th>Student</th><th>Class</th><th>Parent</th><th>Mobile</th><th>Details</th><th>Status</th><th></th></tr>
                </thead>
                <tbody>
                  {enquiries.map((e) => (
                    <tr key={e.id}>
                      <td style={{ whiteSpace: "nowrap" }}>{formatDate(e.createdAt)}</td>
                      <td><strong>{e.studentName}</strong>{e.dob && <div style={{ color: "var(--muted)" }}>DOB {formatDate(e.dob)}</div>}</td>
                      <td>{e.classApplying}</td>
                      <td>{e.parentName}{e.email && <div style={{ color: "var(--muted)" }}>{e.email}</div>}</td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <a href={`tel:+91${e.phone}`}>+91 {e.phone}</a>
                        <div><a href={`https://wa.me/91${e.phone}`} target="_blank" rel="noopener">WhatsApp</a></div>
                      </td>
                      <td style={{ maxWidth: 260 }}>
                        {e.address && <div>📍 {e.address}</div>}
                        {e.previousSchool && <div>🏫 {e.previousSchool}</div>}
                        {e.message && <div>💬 {e.message}</div>}
                      </td>
                      <td>
                        <select value={e.status} disabled={busy} aria-label="Status"
                          onChange={(ev) => run(() => api("/api/admin/enquiries", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: e.id, status: ev.target.value }) }))}>
                          {ENQUIRY_STATUSES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                      </td>
                      <td>
                        <button className="btn btn-red btn-sm" disabled={busy} aria-label="Delete enquiry"
                          onClick={() => confirm(`Delete enquiry for ${e.studentName}?`) && run(() => api(`/api/admin/enquiries?id=${e.id}`, { method: "DELETE" }), "Enquiry deleted")}>
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
