import "server-only";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";
import type { PGlite } from "@electric-sql/pglite";

/**
 * Database connection and schema.
 *
 * - Production (Vercel): set DATABASE_URL (or POSTGRES_URL), e.g. a Neon Postgres database.
 * - Local development without DATABASE_URL: an embedded Postgres (PGlite) stored in data/pglite/.
 *
 * Both run the same SQL. Tables are created and upgraded automatically on first use (see MIGRATIONS);
 * the full schema is documented in docs/DATABASE.md.
 */

const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";

export type Row = Record<string, unknown>;
export interface Queryable {
  query<T extends Row = Row>(text: string, params?: unknown[]): Promise<T[]>;
}
interface Driver extends Queryable {
  transaction<T>(fn: (tx: Queryable) => Promise<T>): Promise<T>;
}

// ─────────────────────────────── Drivers ───────────────────────────────

function postgresDriver(): Driver {
  const sql = postgres(DB_URL, {
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false, // works with poolers such as Neon's pgbouncer
    onnotice: () => {},
  });
  const wrap = (s: postgres.Sql | postgres.TransactionSql): Queryable => ({
    query: async <T extends Row>(text: string, params: unknown[] = []) =>
      (await s.unsafe(text, params as never[])) as unknown as T[],
  });
  return {
    ...wrap(sql),
    transaction: <T,>(fn: (tx: Queryable) => Promise<T>) => sql.begin((tx) => fn(wrap(tx))) as Promise<T>,
  };
}

async function pgliteDriver(): Promise<Driver> {
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = path.join(process.cwd(), "data", "pglite");
  await mkdir(path.dirname(dir), { recursive: true });
  const db = await PGlite.create(dir);
  const wrap = (q: Pick<PGlite, "query">): Queryable => ({
    query: async <T extends Row>(text: string, params: unknown[] = []) => (await q.query<T>(text, params)).rows,
  });
  return { ...wrap(db), transaction: (fn) => db.transaction((tx) => fn(wrap(tx))) };
}

// Kept on globalThis so dev hot-reloads reuse one connection pool / one embedded database.
const g = globalThis as unknown as { __slDb?: Promise<Driver> };

/** The ready-to-use database (connected and migrated). */
export function db(): Promise<Driver> {
  g.__slDb ??= (async () => {
    const driver = DB_URL ? postgresDriver() : await pgliteDriver();
    await migrate(driver);
    return driver;
  })().catch((e) => {
    g.__slDb = undefined; // retry on the next request instead of caching the failure
    throw e;
  });
  return g.__slDb;
}

export async function query<T extends Row = Row>(text: string, params?: unknown[]) {
  return (await db()).query<T>(text, params);
}

export async function transaction<T>(fn: (tx: Queryable) => Promise<T>) {
  return (await db()).transaction(fn);
}

// ─────────────────────────────── Schema migrations ───────────────────────────────
// Append new migrations to the end; never edit one that has already run in production.

type Migration = { version: number; name: string; up: (tx: Queryable) => Promise<void> };

const sqlSteps = (...statements: string[]) => async (tx: Queryable) => {
  for (const s of statements) await tx.query(s);
};

const MIGRATIONS: Migration[] = [
  {
    version: 1,
    name: "create tables",
    up: sqlSteps(
      `create table files (
        key        text primary key,
        data       bytea not null,
        mime       text not null,
        size       integer not null,
        created_at timestamptz not null default now()
      )`,
      `create table notices (
        id          text primary key,
        title       text not null check (char_length(title) between 3 and 200),
        body        text not null default '' check (char_length(body) <= 5000),
        category    text not null,
        notice_date date not null,
        pinned      boolean not null default false,
        pdf_key     text references files(key) on delete set null,
        pdf_name    text,
        pdf_size    integer,
        created_at  timestamptz not null default now(),
        updated_at  timestamptz not null default now(),
        check (body <> '' or pdf_key is not null)
      )`,
      `create index notices_board_order on notices (pinned desc, notice_date desc, created_at desc)`,
      `create table gallery_photos (
        id         text primary key,
        file_key   text not null references files(key),
        caption    text not null default '' check (char_length(caption) <= 150),
        category   text not null,
        created_at timestamptz not null default now(),
        updated_at timestamptz not null default now()
      )`,
      `create index gallery_photos_newest on gallery_photos (created_at desc)`,
      `create table enquiries (
        id              text primary key,
        student_name    text not null check (char_length(student_name) between 2 and 80),
        class_applying  text not null,
        dob             date,
        parent_name     text not null check (char_length(parent_name) between 2 and 80),
        phone           text not null check (phone ~ '^[6-9][0-9]{9}$'),
        email           text,
        address         text,
        previous_school text,
        message         text,
        status          text not null default 'New'
                        check (status in ('New', 'Contacted', 'Visited', 'Admitted', 'Closed')),
        admin_notes     text not null default '' check (char_length(admin_notes) <= 2000),
        created_at      timestamptz not null default now(),
        updated_at      timestamptz not null default now()
      )`,
      `create index enquiries_newest on enquiries (created_at desc)`,
      `create index enquiries_status on enquiries (status, created_at desc)`,
    ),
  },
  {
    // Earlier versions of the site kept each section as one JSON document in site_documents and
    // uploads in site_files. Copy anything found there into the new tables, then retire the old tables.
    version: 2,
    name: "import data from the old JSON storage",
    up: importLegacyData,
  },
];

async function migrate(d: Driver) {
  await d.transaction(async (tx) => {
    // Serialise migrations if several server instances start at once.
    await tx.query("select pg_advisory_xact_lock(4207711)");
    await tx.query(`create table if not exists schema_migrations (
      version    integer primary key,
      name       text not null,
      applied_at timestamptz not null default now()
    )`);
    const done = new Set((await tx.query<{ version: number }>("select version from schema_migrations")).map((r) => r.version));
    for (const m of MIGRATIONS) {
      if (done.has(m.version)) continue;
      await m.up(tx);
      await tx.query("insert into schema_migrations (version, name) values ($1, $2)", [m.version, m.name]);
    }
  });
}

// ─────────────────────────────── Legacy import (migration 2) ───────────────────────────────

type LegacyDoc = Record<string, unknown>;
const s = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\0/g, "").slice(0, max) : "");
const dateOrNull = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
const tsOrNow = (v: unknown) => (typeof v === "string" && !Number.isNaN(Date.parse(v)) ? v : new Date().toISOString());

async function importLegacyData(tx: Queryable) {
  const [found] = await tx.query<{ docs: boolean; files: boolean }>(
    "select to_regclass('site_documents') is not null as docs, to_regclass('site_files') is not null as files",
  );

  if (found.files) {
    await tx.query(`insert into files (key, data, mime, size, created_at)
                    select key, data, mime, length(data), created_at from site_files on conflict (key) do nothing`);
    await tx.query("drop table site_files");
  }
  if (!found.docs) return;

  const docs = new Map(
    (await tx.query<{ key: string; value: unknown }>("select key, value from site_documents")).map((r) => [
      r.key,
      Array.isArray(r.value) ? (r.value as LegacyDoc[]) : [],
    ]),
  );

  for (const n of docs.get("notices") ?? []) {
    const pdf = n.pdf as { key?: string; name?: string; size?: number } | undefined;
    const title = s(n.title, 200);
    const body = s(n.body, 5000);
    if (title.length < 3 || !dateOrNull(n.date)) continue;
    await tx.query(
      `insert into notices (id, title, body, category, notice_date, pinned, pdf_key, pdf_name, pdf_size, created_at, updated_at)
       select $1::text, $2::text, $3::text, $4::text, $5::date, $6::boolean, f.key, $8::text, $9::integer, $10::timestamptz, $10::timestamptz
       from (select 1) one left join files f on f.key = $7::text
       where $3::text <> '' or f.key is not null
       on conflict (id) do nothing`,
      [s(n.id, 64), title, body, s(n.category, 30) || "General", n.date, n.pinned === true,
       pdf?.key ?? null, pdf?.name ? s(pdf.name, 120) : null, pdf?.size ?? null, tsOrNow(n.createdAt)],
    );
  }

  for (const p of docs.get("gallery") ?? []) {
    await tx.query(
      `insert into gallery_photos (id, file_key, caption, category, created_at, updated_at)
       select $1::text, key, $3::text, $4::text, $5::timestamptz, $5::timestamptz from files where key = $2::text
       on conflict (id) do nothing`,
      [s(p.id, 64), s(p.key, 64), s(p.caption, 150), s(p.category, 30) || "Events", tsOrNow(p.createdAt)],
    );
  }

  for (const e of docs.get("enquiries") ?? []) {
    const phone = s(e.phone, 10);
    if (!/^[6-9]\d{9}$/.test(phone) || s(e.studentName, 80).length < 2 || s(e.parentName, 80).length < 2) continue;
    const status = ["New", "Contacted", "Visited", "Admitted", "Closed"].includes(e.status as string) ? e.status : "New";
    await tx.query(
      `insert into enquiries (id, student_name, class_applying, dob, parent_name, phone, email, address,
                              previous_school, message, status, created_at, updated_at)
       values ($1, $2, $3, $4, $5, $6, nullif($7, ''), nullif($8, ''), nullif($9, ''), nullif($10, ''), $11, $12, $12)
       on conflict (id) do nothing`,
      [s(e.id, 64), s(e.studentName, 80), s(e.classApplying, 20), dateOrNull(e.dob), s(e.parentName, 80), phone,
       s(e.email, 120), s(e.address, 300), s(e.previousSchool, 120), s(e.message, 1000), status, tsOrNow(e.createdAt)],
    );
  }

  // Kept (renamed) as a backup; safe to drop by hand once the new tables are confirmed.
  await tx.query("alter table site_documents rename to site_documents_backup");
}
