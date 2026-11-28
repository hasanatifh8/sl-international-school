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
| **School admin** (post notices with PDF, upload photos, see enquiries, download CSV) | `/admin` |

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

Without `DATABASE_URL`, notices, enquiries and uploads are saved in `data/` (git-ignored).

## Deploy (Vercel + Neon Postgres)

1. Push the repo to GitHub and import it in Vercel.
2. Add a Postgres database (Neon) — Vercel sets `DATABASE_URL` / `POSTGRES_URL`.
3. Add environment variables: `ADMIN_PASSWORD`, `SESSION_SECRET`, and `NEXT_PUBLIC_SITE_URL` (e.g. `https://www.yourschool.in`).
4. Deploy. Tables are created automatically on first use.

Limits: PDFs up to 4 MB (Vercel's request limit is 4.5 MB). Gallery photos are shrunk in the browser before upload.
