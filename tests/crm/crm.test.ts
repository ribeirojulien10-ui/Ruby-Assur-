import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { crmFacets, getClientDetail, importExport, listContracts, possibleDuplicates, updateClientContact, updateContractDue } from "@/lib/crm/service";
import { excelDateToIso, formatPhone, parseAmount, titleName } from "@/lib/crm/normalize";
import { readFirstSheet } from "@/lib/crm/xlsx";
import { admin, cleanup, makeCtx, type TestCtx } from "../portal/helpers";

/** Fabrique un .xlsx minimal (zip sans compression) avec des données FICTIVES. */
function makeXlsx(rows: (string | number)[][]): Buffer {
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const col = (i: number) => String.fromCharCode(65 + i);
  const sheet =
    `<worksheet><sheetData>` +
    rows.map((r, y) => `<row r="${y + 1}">` + r.map((v, x) => (typeof v === "number" ? `<c r="${col(x)}${y + 1}"><v>${v}</v></c>` : `<c r="${col(x)}${y + 1}" t="inlineStr"><is><t>${esc(v)}</t></is></c>`)).join("") + `</row>`).join("") +
    `</sheetData></worksheet>`;
  const files: [string, Buffer][] = [["xl/worksheets/sheet1.xml", Buffer.from(sheet)], ["xl/vbaProject.bin", Buffer.from("MACRO-NE-PAS-EXECUTER")]];
  const locals: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const [name, data] of files) {
    const nm = Buffer.from(name);
    const lh = Buffer.alloc(30);
    lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt32LE(data.length, 18); lh.writeUInt32LE(data.length, 22); lh.writeUInt16LE(nm.length, 26);
    const ch = Buffer.alloc(46);
    ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt32LE(data.length, 20); ch.writeUInt32LE(data.length, 24); ch.writeUInt16LE(nm.length, 28); ch.writeUInt32LE(offset, 42);
    locals.push(lh, nm, data); central.push(ch, nm);
    offset += 30 + nm.length + data.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, cd, end]);
}

const HEADER = ["Intermédiaire", "Numéro du contrat", "Fractionnement", "Compagnie", "Risque", "Formule", "État", "Date d'Effet", "Produit", "Branche", "Numéro du client", "Client", "Date de création"];
const row = (no: string, split: string, effect: number, product: string, branch: string, clientNo: string, name: string) =>
  ["TEST", no, split, "COMPAGNIE TEST", "AA-000-AA", "TOUS RISQUES", "Contrat en cours", effect, product, branch, clientNo, name, effect];

let ctx: TestCtx;
beforeEach(() => { ctx = makeCtx(); });
afterEach(() => cleanup(ctx));

describe("Normalisation", () => {
  it("met en forme noms, dates, téléphones et montants", () => {
    expect(titleName("DUPONT JEAN-PIERRE")).toBe("Dupont Jean-Pierre");
    expect(titleName("D'ARCY  MARIE")).toBe("D'Arcy Marie");
    expect(excelDateToIso("45789.395833")).toBe("2025-05-12");
    expect(excelDateToIso("12/05/2025")).toBe("2025-05-12");
    expect(excelDateToIso("")).toBeNull();
    expect(formatPhone("07-67-26-87-68")).toBe("07 67 26 87 68");
    expect(formatPhone("+33 6 12 34 56 78")).toBe("06 12 34 56 78");
    expect(parseAmount("1 046,00 €")).toBe(1046);
    expect(parseAmount("abc")).toBeNull();
  });
  it("lit un classeur sans exécuter ni lire les macros", () => {
    expect(readFirstSheet(makeXlsx([["a", "b"], ["c", 3]]))).toEqual([["a", "b"], ["c", "3"]]);
  });
});

describe("Import de l'export", () => {
  const file = () => ({ name: "export.xlsm", data: makeXlsx([HEADER, row("C1", "A", 45789, "Auto", "Automobile", "K1", "MARTIN ANNE"), row("C2", "M", 45790, "Habitation", "Habitation", "K1", "MARTIN ANNE"), row("C3", "M", 45791, "Auto", "Automobile", "K2", "DURAND LUC")]) });

  it("crée clients et contrats, sans doublon de client", async () => {
    const r = await importExport(ctx, admin, file());
    expect(r).toMatchObject({ rowsRead: 3, contractsNew: 3, clientsNew: 2, contractsUpdated: 0 });
    const list = await listContracts(ctx, admin);
    expect(list).toHaveLength(3);
    expect(list.find((c) => c.id === "C2")).toMatchObject({ client_name: "Martin Anne", payment_split: "Mensuel", effect_date: "2025-05-13" });
  });

  it("réimporter ne duplique rien et conserve la saisie manuelle", async () => {
    await importExport(ctx, admin, file());
    await updateClientContact(ctx, admin, "K1", { email: "anne@example.invalid", phone: "0612345678", address: "1 rue Test" });
    await updateContractDue(ctx, admin, "C1", { dueDate: "2027-04-01", premium: "267,5" });
    const r = await importExport(ctx, admin, file());
    expect(r).toMatchObject({ contractsNew: 0, contractsUpdated: 3, clientsNew: 0 });
    const d = await getClientDetail(ctx, admin, "K1");
    expect(d.client).toMatchObject({ email: "anne@example.invalid", phone: "06 12 34 56 78" });
    expect(d.contracts.find((c) => c.id === "C1")).toMatchObject({ due_date: "2027-04-01", annual_premium: 267.5 });
  });

  it("signale (sans supprimer) un contrat absent du nouvel export", async () => {
    await importExport(ctx, admin, file());
    const smaller = { name: "export.xlsx", data: makeXlsx([HEADER, row("C1", "A", 45789, "Auto", "Automobile", "K1", "MARTIN ANNE")]) };
    const r = await importExport(ctx, admin, smaller);
    expect(r.contractsMissing).toBe(2);
    expect((await listContracts(ctx, admin)).filter((c) => !c.in_last_import)).toHaveLength(2);
    expect((await crmFacets(ctx, admin)).totals.absent).toBe(2);
  });

  it("refuse un mauvais fichier, une mauvaise extension et l'absence de session", async () => {
    await expect(importExport(ctx, admin, { name: "x.xlsx", data: makeXlsx([["Autre"], ["1"]]) })).rejects.toThrow(/Colonne manquante/);
    await expect(importExport(ctx, admin, { name: "x.csv", data: Buffer.from("a") })).rejects.toThrow(/Excel/);
    await expect(importExport(ctx, admin, { name: "x.xlsx", data: Buffer.from("pas un zip") })).rejects.toThrow();
    await expect(importExport(ctx, null as never, file())).rejects.toThrow();
    await expect(listContracts(ctx, null as never)).rejects.toThrow();
  });

  it("filtre par recherche, branche et échéance à moins de 90 jours", async () => {
    await importExport(ctx, admin, file());
    const soon = new Date(ctx.now().getTime() + 30 * 86400000).toISOString().slice(0, 10);
    const far = new Date(ctx.now().getTime() + 200 * 86400000).toISOString().slice(0, 10);
    await updateContractDue(ctx, admin, "C1", { dueDate: soon });
    await updateContractDue(ctx, admin, "C3", { dueDate: far });
    expect((await listContracts(ctx, admin, { q: "durand" })).map((c) => c.id)).toEqual(["C3"]);
    expect((await listContracts(ctx, admin, { q: "100%" }))).toHaveLength(0);
    expect((await listContracts(ctx, admin, { branch: "Habitation" })).map((c) => c.id)).toEqual(["C2"]);
    expect((await listContracts(ctx, admin, { due: "soon" })).map((c) => c.id)).toEqual(["C1"]);
    expect((await listContracts(ctx, admin, { due: "missing" })).map((c) => c.id)).toEqual(["C2"]);
    expect((await crmFacets(ctx, admin)).totals).toMatchObject({ contracts: 3, clients: 2, soon: 1, missing_due: 1 });
  });

  it("signale les clients de même nom sans les fusionner", async () => {
    const f = { name: "e.xlsx", data: makeXlsx([HEADER, row("C1", "A", 45789, "Auto", "Automobile", "K1", "MARTIN ANNE"), row("C2", "A", 45790, "Auto", "Automobile", "K9", "MARTIN ANNE")]) };
    await importExport(ctx, admin, f);
    expect(await possibleDuplicates(ctx, admin)).toEqual([{ full_name: "Martin Anne", ids: ["K1", "K9"] }]);
    expect((await getClientDetail(ctx, admin, "K1")).sameName).toEqual([{ id: "K9" }]);
  });

  it("valide les saisies manuelles", async () => {
    await importExport(ctx, admin, file());
    await expect(updateClientContact(ctx, admin, "K1", { email: "pas-un-email" })).rejects.toThrow(/email/i);
    await expect(updateContractDue(ctx, admin, "C1", { dueDate: "31/12/2027" })).rejects.toThrow(/échéance/i);
    await expect(updateContractDue(ctx, admin, "C1", { premium: "abc" })).rejects.toThrow(/Cotisation/);
  });
});
