import type { Db } from "./db";
import { all, get, getDb, run } from "./db";
import { newId } from "./ids";
import { getStorage, type StorageAdapter } from "./storage";
import type { EventRow, FileRow, ItemRow, RequestRow } from "./types";
import { PortalError } from "./types";

export interface PortalContext {
  db: Db;
  storage: StorageAdapter;
  now: () => Date;
  /** Origine publique utilisée pour construire les liens clients (ex. http://localhost:3000). */
  baseUrl: string;
}

export async function defaultContext(): Promise<PortalContext> {
  return {
    db: await getDb(),
    storage: getStorage(),
    now: () => new Date(),
    baseUrl: process.env.PORTAL_BASE_URL ?? "http://localhost:3000",
  };
}

export const iso = (ctx: PortalContext) => ctx.now().toISOString();

export async function logEvent(
  ctx: PortalContext,
  requestId: string,
  actor: EventRow["actor"],
  type: string,
  meta: Record<string, unknown> = {},
  itemId: string | null = null,
) {
  // Les métadonnées ne contiennent jamais le contenu d'un document ni de donnée sensible.
  await run(
    ctx.db,
    "INSERT INTO events(id, request_id, item_id, actor, type, meta, created_at) VALUES (?,?,?,?,?,?,?)",
    newId(),
    requestId,
    itemId,
    actor,
    type,
    JSON.stringify(meta),
    iso(ctx),
  );
}

export async function touch(ctx: PortalContext, requestId: string) {
  const t = iso(ctx);
  await run(ctx.db, "UPDATE requests SET updated_at = ?, last_activity_at = ? WHERE id = ?", t, t, requestId);
}

export const getRequest = async (ctx: PortalContext, id: string): Promise<RequestRow> => {
  const r = await get<RequestRow>(ctx.db, "SELECT * FROM requests WHERE id = ?", id);
  if (!r) throw new PortalError("not_found");
  return r;
};

export const getItems = (ctx: PortalContext, requestId: string): Promise<ItemRow[]> =>
  all<ItemRow>(ctx.db, "SELECT * FROM request_items WHERE request_id = ? ORDER BY sort, rowid", requestId);

export const getFiles = (ctx: PortalContext, requestId: string): Promise<FileRow[]> =>
  all<FileRow>(
    ctx.db,
    "SELECT * FROM files WHERE request_id = ? AND deleted_at IS NULL ORDER BY created_at, rowid",
    requestId,
  );

export const getItem = async (ctx: PortalContext, itemId: string): Promise<ItemRow> => {
  const i = await get<ItemRow>(ctx.db, "SELECT * FROM request_items WHERE id = ?", itemId);
  if (!i) throw new PortalError("not_found");
  return i;
};

export const queueNotification = (ctx: PortalContext, kind: string, requestId: string) =>
  run(
    ctx.db,
    "INSERT INTO outbox(id, kind, request_ref, created_at) VALUES (?,?,?,?)",
    newId(),
    kind,
    requestId,
    iso(ctx),
  );

/** Supprime physiquement un fichier (stockage + trace en base marquée supprimée). */
export async function deleteFileRecord(ctx: PortalContext, file: FileRow) {
  await run(ctx.db, "UPDATE files SET deleted_at = ? WHERE id = ?", iso(ctx), file.id);
  await ctx.storage.remove(file.storage_key);
}

/** Premier geste du client sur un dossier (même incomplet) : UNE seule alerte « dossier démarré » par dossier. */
export async function queueFirstActivity(ctx: PortalContext, requestId: string) {
  const known = await get<{ id: string }>(ctx.db, "SELECT id FROM outbox WHERE kind = 'request_started' AND request_ref = ?", requestId);
  if (!known) await queueNotification(ctx, "request_started", requestId);
}
