# Database & Backend

The website's dynamic sections (notices, gallery photos, admission enquiries and uploaded files) are stored in
**PostgreSQL**. The school office manages them at **`/admin`**, and the public pages read them straight from the
database on every request, so visitors always see the latest saved data.

| Environment | Database |
| --- | --- |
| Production (Vercel) | Postgres from `DATABASE_URL` (or `POSTGRES_URL`), e.g. Neon |
| Local development, no `DATABASE_URL` | Embedded Postgres (PGlite) in `data/pglite/` (git-ignored) |

Both run the same SQL. Tables are created and upgraded automatically the first time the site touches the
database (`src/lib/db.ts` → `MIGRATIONS`). Applied versions are recorded in `schema_migrations`.

## Tables

### `notices`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | text, PK | random id |
| `title` | text | 3–200 characters |
| `body` | text | up to 5000 characters; may be empty only if a PDF is attached |
| `category` | text | General, Admission, Examination, Holiday, Event, Fee |
| `notice_date` | date | the date shown on the notice |
| `pinned` | boolean | "Important": kept at the top |
| `pdf_key` / `pdf_name` / `pdf_size` | text / text / int | optional attachment → `files.key` |
| `created_at`, `updated_at` | timestamptz | |

Board order: pinned first, then newest `notice_date` (index `notices_board_order`).

### `gallery_photos`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | text, PK | |
| `file_key` | text → `files.key` | the image |
| `caption` | text | up to 150 characters |
| `category` | text | one of `GALLERY_CATEGORIES` in `src/lib/site.ts` |
| `created_at`, `updated_at` | timestamptz | newest shown first |

### `enquiries`
| Column | Type | Notes |
| --- | --- | --- |
| `id` | text, PK | |
| `student_name`, `parent_name` | text | 2–80 characters |
| `class_applying` | text | one of `classes` in `src/lib/site.ts` |
| `dob` | date, nullable | not in the future, at most 25 years ago |
| `phone` | text | 10-digit Indian mobile, stored without +91 (DB check constraint) |
| `email`, `address`, `previous_school`, `message` | text, nullable | |
| `status` | text | New → Contacted → Visited → Admitted / Closed (DB check constraint) |
| `admin_notes` | text | office follow-up notes, up to 2000 characters |
| `created_at`, `updated_at` | timestamptz | |

Indexes: `enquiries_newest`, `enquiries_status`.

### `files`
Uploaded notice PDFs and gallery photos (`key`, `data` bytea, `mime`, `size`, `created_at`). Served publicly at
`/api/files/<key>`. When a notice or photo is deleted, or a PDF is replaced or removed, its file is deleted in the
same transaction, so no orphaned files are left behind.

## API

All `/api/admin/*` routes need the admin login cookie. Changes (POST/PATCH/DELETE) must also come from the site itself.

| Method & path | Purpose |
| --- | --- |
| `POST /api/admin/session` · `DELETE` | log in (`{ password }`) · log out |
| `POST /api/admin/notices` | create (multipart: title, body, category, date, pinned, pdf?) |
| `PATCH /api/admin/notices/:id` | edit (same multipart fields + `removePdf`), or JSON `{ pinned }` |
| `DELETE /api/admin/notices/:id` | delete notice and its PDF |
| `POST /api/admin/gallery` | upload one photo (multipart: photo, caption, category) |
| `PATCH /api/admin/gallery/:id` · `DELETE` | edit caption/category (JSON) · delete photo and file |
| `GET /api/admin/enquiries?status=&q=` | CSV download (Excel), same filters as the admin page |
| `PATCH /api/admin/enquiries/:id` · `DELETE` | JSON `{ status?, adminNotes? }` · delete |
| `POST /api/enquiry` | public admission form (rate-limited, spam honeypot) |
| `GET /api/files/:key` | public PDFs and photos |

### Validation & errors
- All input is validated on the server (`src/lib/validation.ts`): required fields, lengths, allowed categories,
  real calendar dates, mobile and email format, and file contents (PDF and JPG/PNG/WebP are checked by their bytes,
  max 4 MB). The database also enforces the key rules with check constraints.
- Invalid input → `400 { error, fields: { fieldName: message } }`. The enquiry form shows each message under its field.
- Missing record → `404`. Not logged in → `401`. Cross-site request → `403`. Too large → `413`. Rate-limited → `429`.
- Unexpected failures (e.g. the database is unreachable) are logged on the server and return
  `500 { error }` with a friendly message. Nothing partial is saved, because each change runs in one transaction.
- Public pages keep working if the database is down: built-in gallery photos still show, and the notice sections
  show a "could not be loaded" message instead of breaking the page.

## Upgrading from the earlier version

The first version kept each section as a single JSON document in `site_documents` and files in `site_files`.
Migration 2 copies that data into the tables above, skipping any record that fails validation. It then drops
`site_files` and renames `site_documents` to `site_documents_backup`. Once you have checked the new tables, you can
remove the backup with `drop table site_documents_backup;`.
