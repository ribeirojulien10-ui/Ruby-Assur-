import { all, get, run, tx } from "@/lib/portal/db";
import { iso, type PortalContext } from "@/lib/portal/context";
import { newId } from "@/lib/portal/ids";
import { assertAdmin, PortalError, type AdminSession } from "@/lib/portal/types";
import { formatPhone, parseAmount, parseExport } from "./normalize";
import { readFirstSheet } from "./xlsx";

export const CRM_SOURCE = "Zéphir (Zeolé)";
export const DUE_SOON_DAYS = 90;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export interface ImportResult {
  rowsRead: number;
  rowsSkipped: number;
  contractsNew: number;
  contractsUpdated: number;
  contractsMissing: number;
  clientsNew: number;
}

/**
 * Importe l'export Excel du portefeuille. Les champs saisis à la main (email, téléphone, adresse,
 * échéance, cotisation, notes) ne sont JAMAIS écrasés. Un contrat absent de l'export n'est pas supprimé :
 * il est signalé (« plus dans l'export »).
 */
export async function importExport(ctx: PortalContext, admin: AdminSession, file: { name: string; data: Buffer }): Promise<ImportResult> {
  assertAdmin(admin);
  if (file.data.length > MAX_UPLOAD_BYTES) throw new PortalError("invalid_input", "Fichier trop volumineux (5 Mo maximum).");
  if (!/\.(xlsx|xlsm)$/i.test(file.name)) throw new PortalError("invalid_input", "Format attendu : Excel (.xlsx ou .xlsm).");
  let parsed;
  try {
    parsed = parseExport(readFirstSheet(file.data));
  } catch (e) {
    throw new PortalError("invalid_input", (e as Error).message || "Fichier illisible.");
  }
  const now = iso(ctx);
  return tx(ctx.db, async () => {
    const existingClients = new Set((await all<{ id: string }>(ctx.db, "SELECT id FROM crm_clients")).map((r) => r.id));
    const existingContracts = new Set((await all<{ id: string }>(ctx.db, "SELECT id FROM crm_contracts")).map((r) => r.id));
    const seen = new Set<string>();
    let clientsNew = 0, contractsNew = 0, contractsUpdated = 0;
    for (const c of parsed.contracts) {
      if (!existingClients.has(c.clientNo)) {
        existingClients.add(c.clientNo);
        clientsNew++;
        await run(ctx.db, "INSERT INTO crm_clients(id, full_name, source, created_at, updated_at) VALUES (?,?,?,?,?)", c.clientNo, c.clientName, CRM_SOURCE, now, now);
      }
      if (existingContracts.has(c.contractNo)) contractsUpdated++; else { contractsNew++; existingContracts.add(c.contractNo); }
      seen.add(c.contractNo);
      await run(
        ctx.db,
        `INSERT INTO crm_contracts(id, client_id, company, product, branch, formula, risk, payment_split, status, effect_date, created_date, source, in_last_import, last_seen_at, created_at, updated_at)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1,?,?,?)
         ON CONFLICT(id) DO UPDATE SET client_id = excluded.client_id, company = excluded.company, product = excluded.product, branch = excluded.branch,
           formula = excluded.formula, risk = excluded.risk, payment_split = excluded.payment_split, status = excluded.status, effect_date = excluded.effect_date,
           created_date = excluded.created_date, in_last_import = 1, last_seen_at = excluded.last_seen_at, updated_at = excluded.updated_at`,
        c.contractNo, c.clientNo, c.company, c.product, c.branch, c.formula, c.risk, c.paymentSplit, c.status, c.effectDate, c.createdDate, CRM_SOURCE, now, now, now,
      );
    }
    // Contrats connus mais absents de cet export (résiliés ? autre filtre ?) : signalés, jamais supprimés.
    let contractsMissing = 0;
    for (const id of existingContracts) {
      if (!seen.has(id)) {
        contractsMissing++;
        await run(ctx.db, "UPDATE crm_contracts SET in_last_import = 0 WHERE id = ?", id);
      }
    }
    await run(
      ctx.db,
      "INSERT INTO crm_imports(id, at, actor, source, file_name, rows_read, rows_skipped, contracts_new, contracts_updated, contracts_missing, clients_new) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
      newId(), now, admin.email, CRM_SOURCE, file.name.slice(0, 200), parsed.contracts.length, parsed.skipped, contractsNew, contractsUpdated, contractsMissing, clientsNew,
    );
    return { rowsRead: parsed.contracts.length, rowsSkipped: parsed.skipped, contractsNew, contractsUpdated, contractsMissing, clientsNew };
  });
}

// ───────────────────────── Lecture ─────────────────────────

export interface ContractRow {
  id: string;
  client_id: string;
  client_name: string;
  company: string | null;
  product: string | null;
  branch: string | null;
  formula: string | null;
  risk: string | null;
  payment_split: string | null;
  status: string | null;
  effect_date: string | null;
  due_date: string | null;
  annual_premium: number | null;
  in_last_import: number;
}

export interface ContractFilters {
  q?: string;
  branch?: string;
  company?: string;
  due?: "soon" | "missing" | "";
}

const dayStr = (ctx: PortalContext, plusDays = 0) => new Date(ctx.now().getTime() + plusDays * 86400000).toISOString().slice(0, 10);

/** Échappe % et _ pour un LIKE (recherche littérale). */
const like = (q: string) => `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;

export async function listContracts(ctx: PortalContext, admin: AdminSession, f: ContractFilters = {}): Promise<ContractRow[]> {
  assertAdmin(admin);
  const where: string[] = [];
  const params: unknown[] = [];
  const q = f.q?.trim().slice(0, 100);
  if (q) {
    where.push("(LOWER(cl.full_name) LIKE LOWER(?) ESCAPE '\\' OR LOWER(c.id) LIKE LOWER(?) ESCAPE '\\' OR LOWER(c.client_id) LIKE LOWER(?) ESCAPE '\\' OR LOWER(cl.email) LIKE LOWER(?) ESCAPE '\\')");
    params.push(like(q), like(q), like(q), like(q));
  }
  if (f.branch) { where.push("c.branch = ?"); params.push(f.branch); }
  if (f.company) { where.push("c.company = ?"); params.push(f.company); }
  if (f.due === "soon") { where.push("c.due_date IS NOT NULL AND c.due_date >= ? AND c.due_date <= ?"); params.push(dayStr(ctx), dayStr(ctx, DUE_SOON_DAYS)); }
  if (f.due === "missing") where.push("c.due_date IS NULL");
  return all<ContractRow>(
    ctx.db,
    `SELECT c.id, c.client_id, cl.full_name AS client_name, c.company, c.product, c.branch, c.formula, c.risk, c.payment_split, c.status, c.effect_date, c.due_date, c.annual_premium, c.in_last_import
     FROM crm_contracts c JOIN crm_clients cl ON cl.id = c.client_id
     ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY CASE WHEN c.due_date IS NULL THEN 1 ELSE 0 END, c.due_date, cl.full_name
     LIMIT 500`,
    ...params,
  );
}

export async function crmFacets(ctx: PortalContext, admin: AdminSession) {
  assertAdmin(admin);
  const branches = await all<{ v: string }>(ctx.db, "SELECT DISTINCT branch AS v FROM crm_contracts WHERE branch IS NOT NULL AND branch <> '' ORDER BY branch");
  const companies = await all<{ v: string }>(ctx.db, "SELECT DISTINCT company AS v FROM crm_contracts WHERE company IS NOT NULL AND company <> '' ORDER BY company");
  const totals = await get<{ contracts: number; clients: number; soon: number; missing_due: number; absent: number }>(
    ctx.db,
    `SELECT (SELECT COUNT(*) FROM crm_contracts) AS contracts,
            (SELECT COUNT(*) FROM crm_clients) AS clients,
            (SELECT COUNT(*) FROM crm_contracts WHERE due_date IS NOT NULL AND due_date >= ? AND due_date <= ?) AS soon,
            (SELECT COUNT(*) FROM crm_contracts WHERE due_date IS NULL) AS missing_due,
            (SELECT COUNT(*) FROM crm_contracts WHERE in_last_import = 0) AS absent`,
    dayStr(ctx), dayStr(ctx, DUE_SOON_DAYS),
  );
  const lastImport = await get<{ at: string; file_name: string }>(ctx.db, "SELECT at, file_name FROM crm_imports ORDER BY at DESC LIMIT 1");
  return { branches: branches.map((b) => b.v), companies: companies.map((c) => c.v), totals: totals!, lastImport };
}

export interface ClientDetail {
  client: { id: string; full_name: string; email: string | null; phone: string | null; address: string | null; notes: string | null; source: string };
  contracts: ContractRow[];
  sameName: { id: string }[];
}

export async function getClientDetail(ctx: PortalContext, admin: AdminSession, id: string): Promise<ClientDetail> {
  assertAdmin(admin);
  const client = await get<ClientDetail["client"]>(ctx.db, "SELECT id, full_name, email, phone, address, notes, source FROM crm_clients WHERE id = ?", id);
  if (!client) throw new PortalError("not_found");
  const contracts = await all<ContractRow>(
    ctx.db,
    `SELECT c.id, c.client_id, cl.full_name AS client_name, c.company, c.product, c.branch, c.formula, c.risk, c.payment_split, c.status, c.effect_date, c.due_date, c.annual_premium, c.in_last_import
     FROM crm_contracts c JOIN crm_clients cl ON cl.id = c.client_id WHERE c.client_id = ? ORDER BY c.effect_date DESC`,
    id,
  );
  const sameName = await all<{ id: string }>(ctx.db, "SELECT id FROM crm_clients WHERE LOWER(full_name) = LOWER(?) AND id <> ?", client.full_name, id);
  return { client, contracts, sameName };
}

/** Clients ayant le même nom mais des numéros différents : à vérifier à la main, jamais fusionnés automatiquement. */
export async function possibleDuplicates(ctx: PortalContext, admin: AdminSession): Promise<{ full_name: string; ids: string[] }[]> {
  assertAdmin(admin);
  const rows = await all<{ id: string; full_name: string }>(
    ctx.db,
    "SELECT id, full_name FROM crm_clients WHERE LOWER(full_name) IN (SELECT LOWER(full_name) FROM crm_clients GROUP BY LOWER(full_name) HAVING COUNT(*) > 1) ORDER BY full_name, id",
  );
  const map = new Map<string, string[]>();
  for (const r of rows) map.set(r.full_name, [...(map.get(r.full_name) ?? []), r.id]);
  return [...map].map(([full_name, ids]) => ({ full_name, ids }));
}

// ───────────────────────── Saisie manuelle ─────────────────────────

const clip = (s: string | undefined, n: number) => (s ?? "").trim().slice(0, n) || null;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function updateClientContact(ctx: PortalContext, admin: AdminSession, id: string, input: { email?: string; phone?: string; address?: string; notes?: string }) {
  assertAdmin(admin);
  const email = clip(input.email, 200);
  if (email && !EMAIL.test(email)) throw new PortalError("invalid_input", "Adresse email invalide.");
  const phone = clip(input.phone, 30);
  await run(
    ctx.db,
    "UPDATE crm_clients SET email = ?, phone = ?, address = ?, notes = ?, updated_at = ? WHERE id = ?",
    email, phone ? formatPhone(phone) : null, clip(input.address, 300), clip(input.notes, 2000), iso(ctx), id,
  );
}

export async function updateContractDue(ctx: PortalContext, admin: AdminSession, id: string, input: { dueDate?: string; premium?: string }) {
  assertAdmin(admin);
  const raw = (input.dueDate ?? "").trim();
  let due: string | null = null;
  if (raw) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw) || Number.isNaN(Date.parse(raw))) throw new PortalError("invalid_input", "Date d'échéance invalide.");
    due = raw;
  }
  const premiumRaw = (input.premium ?? "").trim();
  const premium = premiumRaw ? parseAmount(premiumRaw) : null;
  if (premiumRaw && premium === null) throw new PortalError("invalid_input", "Cotisation invalide.");
  await run(ctx.db, "UPDATE crm_contracts SET due_date = ?, annual_premium = ?, updated_at = ? WHERE id = ?", due, premium, iso(ctx), id);
}
