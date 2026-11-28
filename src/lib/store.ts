import { mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import postgres from "postgres";

/**
 * Persistence for JSON documents (notices, enquiries, gallery) and uploaded files (PDF notices, photos).
 *
 * - With DATABASE_URL (or POSTGRES_URL) set — e.g. Neon on Vercel — everything lives in Postgres.
 *   Vercel's filesystem is read-only, so this is required in production.
 * - Without it (local development), documents are JSON files under data/ and files under data/uploads/.
 */
const DB_URL = process.env.DATABASE_URL || process.env.POSTGRES_URL || "";
export const usingDatabase = DB_URL !== "";

const DATA_DIR = path.join(process.cwd(), "data");
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");

type Sql = postgres.Sql;
const g = globalThis as unknown as { __slSql?: Sql; __slSchema?: Promise<void> };

function sql(): Sql {
  g.__slSql ??= postgres(DB_URL, { max: 5, idle_timeout: 20, prepare: false, onnotice: () => {} });
  return g.__slSql;
}

function ensureSchema() {
  g.__slSchema ??= (async () => {
    await sql()`create table if not exists site_documents (key text primary key, value jsonb not null, updated_at timestamptz not null default now())`;
    await sql()`create table if not exists site_files (key text primary key, data bytea not null, mime text not null, created_at timestamptz not null default now())`;
  })().catch((e) => {
    g.__slSchema = undefined;
    throw e;
  });
  return g.__slSchema;
}

// ─────────────────────────────── JSON documents ───────────────────────────────

const docFile = (key: string) => path.join(DATA_DIR, `${key}.json`);

export async function getJson<T>(key: string, fallback: T): Promise<T> {
  if (usingDatabase) {
    await ensureSchema();
    const rows = await sql()`select value from site_documents where key = ${key}`;
    return rows.length ? (rows[0].value as T) : fallback;
  }
  try {
    return JSON.parse(await readFile(docFile(key), "utf8")) as T;
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw e;
  }
}

async function writeLocal(key: string, value: unknown) {
  // Write to a temp file and rename, so a crash mid-write never leaves a truncated file.
  await mkdir(DATA_DIR, { recursive: true });
  const tmp = `${docFile(key)}.${randomBytes(6).toString("hex")}.tmp`;
  await writeFile(tmp, JSON.stringify(value, null, 2));
  await rename(tmp, docFile(key));
}

const localQueues = new Map<string, Promise<unknown>>();

/** Read-modify-write a document without losing concurrent updates. */
export async function updateJson<T>(key: string, fallback: T, fn: (current: T) => T): Promise<T> {
  if (usingDatabase) {
    await ensureSchema();
    return sql().begin(async (tx) => {
      await tx`insert into site_documents (key, value) values (${key}, ${tx.json(fallback as postgres.JSONValue)}) on conflict (key) do nothing`;
      const rows = await tx`select value from site_documents where key = ${key} for update`;
      const next = fn(rows[0].value as T);
      await tx`update site_documents set value = ${tx.json(next as postgres.JSONValue)}, updated_at = now() where key = ${key}`;
      return next;
    }) as Promise<T>;
  }
  const prev = localQueues.get(key) ?? Promise.resolve();
  const run = prev.catch(() => {}).then(async () => {
    const next = fn(await getJson<T>(key, fallback));
    await writeLocal(key, next);
    return next;
  });
  localQueues.set(key, run);
  return run;
}

// ─────────────────────────────── Files ───────────────────────────────

const safeKey = (key: string) => {
  if (!/^[a-zA-Z0-9_-]{6,64}$/.test(key)) throw new Error("Invalid file key");
  return key;
};

export async function putFile(key: string, data: Buffer, mime: string) {
  safeKey(key);
  if (usingDatabase) {
    await ensureSchema();
    await sql()`insert into site_files (key, data, mime) values (${key}, ${data}, ${mime})
                on conflict (key) do update set data = excluded.data, mime = excluded.mime`;
    return;
  }
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(path.join(UPLOAD_DIR, key), data);
  await writeFile(path.join(UPLOAD_DIR, `${key}.mime`), mime);
}

export async function getFile(key: string): Promise<{ data: Buffer; mime: string } | undefined> {
  try {
    safeKey(key);
  } catch {
    return undefined;
  }
  if (usingDatabase) {
    await ensureSchema();
    const rows = await sql()`select data, mime from site_files where key = ${key}`;
    return rows.length ? { data: Buffer.from(rows[0].data), mime: rows[0].mime } : undefined;
  }
  try {
    const [data, mime] = await Promise.all([
      readFile(path.join(UPLOAD_DIR, key)),
      readFile(path.join(UPLOAD_DIR, `${key}.mime`), "utf8"),
    ]);
    return { data, mime };
  } catch {
    return undefined;
  }
}

export async function deleteFile(key: string) {
  safeKey(key);
  if (usingDatabase) {
    await ensureSchema();
    await sql()`delete from site_files where key = ${key}`;
    return;
  }
  await rm(path.join(UPLOAD_DIR, key), { force: true });
  await rm(path.join(UPLOAD_DIR, `${key}.mime`), { force: true });
}

export const newId = () => randomBytes(9).toString("base64url");
