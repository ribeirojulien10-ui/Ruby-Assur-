/** Normalisation des données de l'export Zéphir (formats français, voir docs/portail/crm.md). */

export interface ExportContract {
  contractNo: string;
  clientNo: string;
  clientName: string;
  company: string;
  product: string;
  branch: string;
  formula: string;
  risk: string;
  paymentSplit: string;
  status: string;
  effectDate: string | null;
  createdDate: string | null;
}

const SPLIT: Record<string, string> = { A: "Annuel", S: "Semestriel", T: "Trimestriel", M: "Mensuel" };

/** « FEE MARIE FRANCE » → « Fee Marie France » (les prénoms composés gardent leur majuscule après le tiret). */
export function titleName(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/(^|[\s\-'’])(\p{L})/gu, (_, sep: string, ch: string) => sep + ch.toUpperCase())
    .replace(/\s+/g, " ");
}

/** Numéro de série Excel → date ISO (AAAA-MM-JJ). Accepte aussi JJ/MM/AAAA. */
export function excelDateToIso(v: string): string | null {
  const s = v.trim();
  if (!s) return null;
  const fr = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  if (fr) return `${fr[3]}-${fr[2]}-${fr[1]}`;
  const n = Number(s);
  if (!Number.isFinite(n) || n < 1 || n > 80000) return null;
  const d = new Date(Date.UTC(1899, 11, 30) + Math.floor(n) * 86400000);
  return d.toISOString().slice(0, 10);
}

export const isoToFr = (iso: string | null | undefined) =>
  iso && /^\d{4}-\d{2}-\d{2}/.test(iso) ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : "";

/** Téléphone français → « 06 12 34 56 78 » (valeur d'origine conservée si le format n'est pas reconnu). */
export function formatPhone(raw: string): string {
  const d = raw.replace(/[^\d+]/g, "").replace(/^\+33/, "0").replace(/^0033/, "0");
  return /^0\d{9}$/.test(d) ? d.replace(/(\d{2})(?=\d)/g, "$1 ").trim() : raw.trim();
}

/** « 1 046,00 » ou « 560 » → 1046 ; vide ou invalide → null. */
export function parseAmount(raw: string): number | null {
  const s = raw.replace(/[€\s ]/g, "").replace(",", ".");
  if (!s) return null;
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 && n < 10_000_000 ? Math.round(n * 100) / 100 : null;
}

const REQUIRED = ["Numéro du contrat", "Numéro du client", "Client"] as const;

export function parseExport(rows: string[][]): { contracts: ExportContract[]; skipped: number } {
  if (rows.length < 2) throw new Error("Le fichier ne contient aucune ligne de données.");
  const header = rows[0].map((h) => h.trim().toLowerCase());
  const col = (name: string) => header.indexOf(name.toLowerCase());
  for (const r of REQUIRED) if (col(r) < 0) throw new Error(`Colonne manquante dans l'export : « ${r} ». Est-ce bien l'export des contrats de Zéphir ?`);
  const g = (row: string[], name: string) => (row[col(name)] ?? "").trim();
  const contracts: ExportContract[] = [];
  let skipped = 0;
  for (const row of rows.slice(1)) {
    const contractNo = g(row, "Numéro du contrat");
    const clientNo = g(row, "Numéro du client");
    if (!contractNo || !clientNo) { skipped++; continue; }
    contracts.push({
      contractNo,
      clientNo,
      clientName: titleName(g(row, "Client")),
      company: g(row, "Compagnie"),
      product: g(row, "Produit"),
      branch: g(row, "Branche"),
      formula: g(row, "Formule"),
      risk: g(row, "Risque"),
      paymentSplit: SPLIT[g(row, "Fractionnement")] ?? g(row, "Fractionnement"),
      status: g(row, "État"),
      effectDate: excelDateToIso(g(row, "Date d'Effet")),
      createdDate: excelDateToIso(g(row, "Date de création")),
    });
  }
  return { contracts, skipped };
}
