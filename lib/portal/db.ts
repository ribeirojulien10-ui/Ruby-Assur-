import fs from "node:fs";
import path from "node:path";
import { AsyncLocalStorage } from "node:async_hooks";
import type { DatabaseSync } from "node:sqlite";
import type { Pool, PoolClient } from "pg";
import { dataDir } from "./config";

/**
 * Base SQLite locale (module `node:sqlite` de Node, aucune dépendance native).
 * Le schéma est volontairement relationnel et simple pour être transposé en PostgreSQL
 * (voir supabase/migrations/0002_portail_schema_complet.sql).
 */
const SCHEMA = `
CREATE TABLE IF NOT EXISTS clients(
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS templates(
  id TEXT PRIMARY KEY,
  insurance_slug TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  instructions TEXT,
  questions TEXT NOT NULL DEFAULT '[]',
  is_default INTEGER NOT NULL DEFAULT 0,
  sort INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS template_items(
  id TEXT PRIMARY KEY,
  template_id TEXT NOT NULL REFERENCES templates(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  instructions TEXT,
  required INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  allowed_formats TEXT NOT NULL,
  max_mb INTEGER,
  condition_question TEXT,
  condition_equals TEXT
);

CREATE TABLE IF NOT EXISTS requests(
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL REFERENCES clients(id),
  insurance_slug TEXT NOT NULL,
  title TEXT NOT NULL,
  instructions TEXT,
  questions TEXT NOT NULL DEFAULT '[]',
  answers TEXT NOT NULL DEFAULT '{}',
  token_hash TEXT UNIQUE,
  token_enc TEXT,
  token_issued_at TEXT,
  expires_at TEXT,
  revoked_at TEXT,
  submitted_at TEXT,
  completed_notified_at TEXT,
  closed_at TEXT,
  is_demo INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  last_activity_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS request_items(
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  instructions TEXT,
  required INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  allowed_formats TEXT NOT NULL,
  max_bytes INTEGER NOT NULL,
  condition_question TEXT,
  condition_equals TEXT,
  state TEXT NOT NULL DEFAULT 'to_provide'
    CHECK(state IN ('to_provide','received','to_replace','validated')),
  reject_reason TEXT,
  reject_note TEXT,
  reviewed_at TEXT,
  validated_at TEXT
);

CREATE TABLE IF NOT EXISTS files(
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL REFERENCES request_items(id) ON DELETE CASCADE,
  storage_key TEXT NOT NULL UNIQUE,
  original_name TEXT NOT NULL,
  size INTEGER NOT NULL,
  detected_type TEXT NOT NULL,
  sha256 TEXT NOT NULL,
  scan_status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS uploads(
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  item_id TEXT NOT NULL REFERENCES request_items(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  declared_size INTEGER NOT NULL,
  received_size INTEGER,
  received_sha256 TEXT,
  expires_at TEXT NOT NULL,
  received_at TEXT,
  consumed_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS events(
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  item_id TEXT,
  actor TEXT NOT NULL,
  type TEXT NOT NULL,
  meta TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS reminders(
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL REFERENCES requests(id) ON DELETE CASCADE,
  channel TEXT NOT NULL,
  missing_count INTEGER NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS outbox(
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL,
  request_ref TEXT NOT NULL,
  created_at TEXT NOT NULL,
  sent_at TEXT,
  error TEXT
);

-- Trace minimale conservée même après suppression définitive d'un dossier (aucune donnée personnelle).
CREATE TABLE IF NOT EXISTS audit_log(
  id TEXT PRIMARY KEY,
  at TEXT NOT NULL,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  request_ref TEXT
);

-- CRM (courtage) : données issues des extranets des compagnies, saisies complémentaires de Julien.
CREATE TABLE IF NOT EXISTS crm_clients(
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  address TEXT,
  notes TEXT,
  source TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS crm_contracts(
  id TEXT PRIMARY KEY,
  client_id TEXT NOT NULL REFERENCES crm_clients(id) ON DELETE CASCADE,
  company TEXT,
  product TEXT,
  branch TEXT,
  formula TEXT,
  risk TEXT,
  payment_split TEXT,
  status TEXT,
  effect_date TEXT,
  created_date TEXT,
  due_date TEXT,
  annual_premium REAL,
  source TEXT NOT NULL,
  in_last_import SMALLINT NOT NULL DEFAULT 1,
  last_seen_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS crm_imports(
  id TEXT PRIMARY KEY,
  at TEXT NOT NULL,
  actor TEXT NOT NULL,
  source TEXT NOT NULL,
  file_name TEXT NOT NULL,
  rows_read INTEGER NOT NULL,
  rows_skipped INTEGER NOT NULL,
  contracts_new INTEGER NOT NULL,
  contracts_updated INTEGER NOT NULL,
  contracts_missing INTEGER NOT NULL,
  clients_new INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_crm_contracts_client ON crm_contracts(client_id);
CREATE INDEX IF NOT EXISTS idx_crm_contracts_due ON crm_contracts(due_date);

CREATE INDEX IF NOT EXISTS idx_requests_client ON requests(client_id);
CREATE INDEX IF NOT EXISTS idx_items_request ON request_items(request_id);
CREATE INDEX IF NOT EXISTS idx_files_item ON files(item_id);
CREATE INDEX IF NOT EXISTS idx_events_request ON events(request_id, created_at);
CREATE INDEX IF NOT EXISTS idx_uploads_request ON uploads(request_id);
`;

/**
 * Couche base de données ASYNCHRONE à deux pilotes :
 *  - SQLite (node:sqlite) : développement local et tests ;
 *  - PostgreSQL (Supabase) : production, activé par la variable DATABASE_URL.
 * Le SQL reste le même (placeholders « ? » convertis en $1, $2… pour PostgreSQL).
 */
export interface Db {
  dialect: "sqlite" | "pg";
  query<T>(sql: string, params: unknown[]): Promise<T[]>;
  exec(sql: string, params: unknown[]): Promise<void>;
  transaction<T>(fn: () => Promise<T>): Promise<T>;
}

// ── SQLite ──
function addColumnIfMissing(db: DatabaseSync, table: string, column: string, ddl: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (!cols.some((c) => c.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${ddl}`);
}

export class SqliteDb implements Db {
  dialect = "sqlite" as const;
  private queue: Promise<unknown> = Promise.resolve();
  private txStore = new AsyncLocalStorage<boolean>();
  constructor(readonly raw: DatabaseSync) {}
  async query<T>(sql: string, params: unknown[]): Promise<T[]> {
    return (this.raw.prepare(sql).all(...(params as never[])) as unknown[]).map((r) => ({ ...(r as object) }) as T);
  }
  async exec(sql: string, params: unknown[]): Promise<void> {
    this.raw.prepare(sql).run(...(params as never[]));
  }
  async transaction<T>(fn: () => Promise<T>): Promise<T> {
    if (this.txStore.getStore()) return fn(); // transaction imbriquée : on réutilise l'externe
    // Les transactions sont sérialisées : une seule connexion, donc une seule transaction à la fois.
    const run = async () =>
      this.txStore.run(true, async () => {
        this.raw.exec("BEGIN IMMEDIATE");
        try {
          const out = await fn();
          this.raw.exec("COMMIT");
          return out;
        } catch (e) {
          this.raw.exec("ROLLBACK");
          throw e;
        }
      });
    const next = this.queue.then(run, run);
    this.queue = next.catch(() => undefined);
    return next;
  }
}

export function openDatabase(file: string): SqliteDb {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  // Chargement paresseux : le module n'est lu que si le portail est réellement utilisé.
  const { DatabaseSync: Sqlite } = process.getBuiltinModule("node:sqlite") as typeof import("node:sqlite");
  const db = new Sqlite(file);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec(SCHEMA);
  addColumnIfMissing(db, "templates", "fields", "TEXT NOT NULL DEFAULT '[]'");
  addColumnIfMissing(db, "requests", "fields", "TEXT NOT NULL DEFAULT '[]'");
  addColumnIfMissing(db, "requests", "info", "TEXT NOT NULL DEFAULT '{}'");
  addColumnIfMissing(db, "requests", "auto_reminders", "SMALLINT NOT NULL DEFAULT 1");
  return new SqliteDb(db);
}

// ── PostgreSQL (Supabase) ──
class PgDb implements Db {
  dialect = "pg" as const;
  private txStore = new AsyncLocalStorage<PoolClient>();
  constructor(private pool: Pool) {}
  private convert(sql: string) {
    let i = 0;
    return sql.replace(/\?/g, () => `$${++i}`);
  }
  async query<T>(sql: string, params: unknown[]): Promise<T[]> {
    const c = this.txStore.getStore();
    const r = await (c ?? this.pool).query(this.convert(sql), params as never[]);
    return r.rows as T[];
  }
  async exec(sql: string, params: unknown[]): Promise<void> {
    await this.query(sql, params);
  }
  async transaction<T>(fn: () => Promise<T>): Promise<T> {
    if (this.txStore.getStore()) return fn();
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const out = await this.txStore.run(client, fn);
      await client.query("COMMIT");
      return out;
    } catch (e) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw e;
    } finally {
      client.release();
    }
  }
}

export async function openPostgres(connectionString: string): Promise<Db> {
  const pg = await import("pg");
  // Les entiers 64 bits (tailles de fichiers) sont renvoyés en nombres.
  pg.types.setTypeParser(20, (v: string) => Number(v)); // bigint (COUNT, tailles)
  pg.types.setTypeParser(1700, (v: string) => Number(v)); // numeric (SUM)
  const ca = process.env.PORTAL_DB_CA;
  const pool = new pg.Pool({
    connectionString,
    max: 3,
    idleTimeoutMillis: 10_000,
    ssl: ca ? { ca } : { rejectUnauthorized: false },
  });
  return new PgDb(pool);
}

const g = globalThis as unknown as { __rubyPortalDb?: Promise<Db>; __rubySqlite?: SqliteDb; __rubyAuthPool?: Pool };

function sqliteSingleton(): SqliteDb {
  if (!g.__rubySqlite) g.__rubySqlite = openDatabase(path.join(dataDir(), "portal.sqlite"));
  return g.__rubySqlite;
}

/** Une seule connexion (ou un seul pool) par processus. */
export function getDb(): Promise<Db> {
  if (!g.__rubyPortalDb) {
    g.__rubyPortalDb = process.env.DATABASE_URL ? openPostgres(process.env.DATABASE_URL) : Promise.resolve(sqliteSingleton());
  }
  return g.__rubyPortalDb;
}

/** Base fournie à Better Auth (qui gère ses propres tables) : pool PostgreSQL en production, SQLite en local. */
export function authDatabase(): DatabaseSync | Pool {
  if (!process.env.DATABASE_URL) return sqliteSingleton().raw;
  if (!g.__rubyAuthPool) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { Pool: PgPool } = require("pg") as typeof import("pg");
    const ca = process.env.PORTAL_DB_CA;
    g.__rubyAuthPool = new PgPool({ connectionString: process.env.DATABASE_URL, max: 2, idleTimeoutMillis: 10_000, ssl: ca ? { ca } : { rejectUnauthorized: false } });
  }
  return g.__rubyAuthPool;
}

export const all = <T>(db: Db, sql: string, ...params: unknown[]): Promise<T[]> => db.query<T>(sql, params);
export async function get<T>(db: Db, sql: string, ...params: unknown[]): Promise<T | undefined> {
  return (await db.query<T>(sql, params))[0];
}
export const run = (db: Db, sql: string, ...params: unknown[]): Promise<void> => db.exec(sql, params);
export const tx = <T>(db: Db, fn: () => Promise<T>): Promise<T> => db.transaction(fn);
