import { inflateRawSync } from "node:zlib";

/**
 * Lecteur minimal de classeurs .xlsx/.xlsm (première feuille uniquement), sans dépendance.
 * Il ne fait que LIRE les cellules : les macros (vbaProject.bin) ne sont jamais ouvertes ni exécutées.
 * Limites strictes pour refuser les archives piégées (zip bomb).
 */
const MAX_ENTRY_BYTES = 40 * 1024 * 1024;

function entries(buf: Buffer): Map<string, { method: number; csize: number; offset: number }> {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 65535); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
  }
  if (eocd < 0) throw new Error("Fichier Excel invalide.");
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const out = new Map<string, { method: number; csize: number; offset: number }>();
  for (let n = 0; n < count && n < 5000; n++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error("Fichier Excel invalide.");
    const method = buf.readUInt16LE(p + 10);
    const csize = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const offset = buf.readUInt32LE(p + 42);
    out.set(buf.toString("utf8", p + 46, p + 46 + nameLen), { method, csize, offset });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

function read(buf: Buffer, e: { method: number; csize: number; offset: number }): Buffer {
  if (buf.readUInt32LE(e.offset) !== 0x04034b50) throw new Error("Fichier Excel invalide.");
  const start = e.offset + 30 + buf.readUInt16LE(e.offset + 26) + buf.readUInt16LE(e.offset + 28);
  const raw = buf.subarray(start, start + e.csize);
  if (e.method === 0) return raw;
  if (e.method === 8) return inflateRawSync(raw, { maxOutputLength: MAX_ENTRY_BYTES });
  throw new Error("Compression Excel non prise en charge.");
}

const unescapeXml = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&amp;/g, "&");

const textOf = (xml: string) => unescapeXml([...xml.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((m) => m[1]).join(""));
const colIndex = (ref: string) => [...ref.replace(/\d+/g, "")].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;

/** Retourne les lignes de la première feuille sous forme de tableaux de chaînes (cellules vides = ""). */
export function readFirstSheet(buf: Buffer): string[][] {
  const files = entries(buf);
  const sheetName = [...files.keys()].filter((n) => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort()[0];
  if (!sheetName) throw new Error("Aucune feuille trouvée dans le fichier Excel.");
  const shared: string[] = [];
  const ssEntry = files.get("xl/sharedStrings.xml");
  if (ssEntry) for (const m of read(buf, ssEntry).toString("utf8").matchAll(/<si>([\s\S]*?)<\/si>/g)) shared.push(textOf(m[1]));
  const xml = read(buf, files.get(sheetName)!).toString("utf8");
  const rows: string[][] = [];
  for (const rm of xml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const row: string[] = [];
    for (const cm of rm[1].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = cm[1];
      const ref = /r="([A-Z]+\d+)"/.exec(attrs)?.[1];
      if (!ref) continue;
      const type = /t="([^"]+)"/.exec(attrs)?.[1];
      const body = cm[2] ?? "";
      let val = "";
      if (type === "inlineStr") val = textOf(body);
      else {
        const v = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1] ?? "";
        val = type === "s" ? (shared[Number(v)] ?? "") : unescapeXml(v);
      }
      row[colIndex(ref)] = val;
    }
    rows.push(Array.from(row, (c) => c ?? ""));
  }
  return rows;
}
