# S.L. International School — Website

Website for S.L. International School, Gulamipur Ganpa, Kaushambi. Built with Next.js 16.

## Pages

| Page | URL |
| --- | --- |
| Home (slider, messages, notice board, facilities, gallery) | `/` |
| About, Principal's Message, Director's Message, Facilities | `/about`, `/principal-message`, `/director-message`, `/facilities` |
| Admission process + enquiry form | `/admission` |
| Notice board (with PDF view/download, categories) | `/notices` |
| Photo gallery (filter + full-screen viewer) | `/gallery` |
| Contact + Google map | `/contact` |
| **School admin**: add/edit/delete notices (with PDF), upload/edit/delete photos, manage enquiries (status, notes, search, CSV) | `/admin` |

## Editing school details

Almost all text lives in **`src/lib/site.ts`**: name, address, phone, email, WhatsApp, timings, admission session,
principal's and director's names, photos and messages, facilities and gallery captions. Empty phone/email/WhatsApp
values are hidden on the site.

To add a principal or director photo, put it in `public/images/` (e.g. `principal.jpg`) and set `photo: "/images/principal.jpg"`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

`.env.local` holds the admin password:

```
ADMIN_PASSWORD=...      # 8+ characters — used to log in at /admin
SESSION_SECRET=...      # long random string
```

Without `DATABASE_URL`, an embedded Postgres database is created in `data/pglite/` (git-ignored), so no setup is needed.
Only one process can use it at a time: stop `npm run dev` before running `npm run build` and `npm start` locally.

## Database & backend

Notices, gallery photos, enquiries and uploaded files are stored in Postgres tables. See
**[docs/DATABASE.md](docs/DATABASE.md)** for the schema, API routes, validation and error handling.

## Deploy (Vercel + Neon Postgres)

1. Push the repo to GitHub and import it in Vercel.
2. Add a Postgres database (Neon) — Vercel sets `DATABASE_URL` / `POSTGRES_URL`.
3. Add environment variables: `ADMIN_PASSWORD` and `SESSION_SECRET` (both Sensitive). Optional: `SITE_URL` once you have your own domain (e.g. `https://www.yourschool.in`); without it the Vercel address is used.
4. Deploy. Tables are created automatically on first use. Data from an earlier version of the site is imported automatically.

Limits: PDFs up to 4 MB (Vercel's request limit is 4.5 MB). Gallery photos are shrunk in the browser before upload.
