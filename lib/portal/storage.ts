import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import { dataDir } from "./config";
import { PortalError } from "./types";

/**
 * Stockage PRIVÉ des fichiers.
 *
 * Interface commune : en local, les fichiers vivent sur le disque (dossier `.data/`, hors de /public
 * et ignoré par Git). En production, cette interface serait implémentée par un stockage objet privé
 * (ex. Supabase Storage avec URL de téléversement signées) — voir docs/portail/architecture.md.
 *
 * Les clés de stockage sont des UUID aléatoires : aucun nom de client ni nom de fichier d'origine.
 * Aucun fichier n'est jamais accessible par une URL publique.
 */
export interface StorageAdapter {
  /** Reçoit un flux dans la zone de QUARANTAINE (jamais lisible par le client). */
  putQuarantine(uploadId: string, body: ReadableStream<Uint8Array> | null, maxBytes: number): Promise<{ size: number; sha256: string }>;
  readQuarantine(uploadId: string): Promise<Buffer>;
  /** Passe le fichier de la quarantaine au stockage définitif. */
  promote(uploadId: string, storageKey: string): Promise<void>;
  dropQuarantine(uploadId: string): Promise<void>;
  open(storageKey: string): Promise<{ stream: ReadableStream<Uint8Array>; size: number }>;
  read(storageKey: string): Promise<Buffer>;
  remove(storageKey: string): Promise<void>;
  /**
   * Téléversement DIRECT du navigateur vers le stockage (URL signée, usage unique) : le fichier ne transite pas par
   * le serveur (limite de 4,5 Mo par requête chez Vercel). Absent en local : on utilise alors la route du serveur.
   */
  directUpload?(uploadId: string): Promise<{ url: string }>;
}

export class LocalStorage implements StorageAdapter {
  private root: string;
  private quarantine: string;
  private files: string;

  constructor(root: string = path.join(dataDir(), "storage")) {
    this.root = root;
    this.quarantine = path.join(root, "quarantine");
    this.files = path.join(root, "files");
    fs.mkdirSync(this.quarantine, { recursive: true, mode: 0o700 });
    fs.mkdirSync(this.files, { recursive: true, mode: 0o700 });
  }

  private qpath(id: string) {
    if (!/^[0-9a-f-]{36}$/.test(id)) throw new PortalError("bad_upload");
    return path.join(this.quarantine, id);
  }
  private fpath(key: string) {
    if (!/^[0-9a-f-]{36}$/.test(key)) throw new PortalError("not_found");
    return path.join(this.files, key);
  }

  async putQuarantine(uploadId: string, body: ReadableStream<Uint8Array> | null, maxBytes: number) {
    if (!body) throw new PortalError("bad_upload", "Corps de requête vide");
    const target = this.qpath(uploadId);
    const hash = createHash("sha256");
    let size = 0;
    const counter = new Transform({
      transform(chunk: Buffer, _enc, cb) {
        size += chunk.length;
        if (size > maxBytes) return cb(new PortalError("too_large"));
        hash.update(chunk);
        cb(null, chunk);
      },
    });
    try {
      await pipeline(Readable.fromWeb(body as never), counter, fs.createWriteStream(target, { mode: 0o600, flags: "wx" }));
    } catch (e) {
      await fs.promises.rm(target, { force: true });
      if (e instanceof PortalError) throw e;
      // Téléversement interrompu (connexion coupée) : on nettoie, rien n'est conservé.
      throw new PortalError("bad_upload", "Téléversement interrompu");
    }
    return { size, sha256: hash.digest("hex") };
  }

  async readQuarantine(uploadId: string) {
    return fs.promises.readFile(this.qpath(uploadId));
  }

  async promote(uploadId: string, storageKey: string) {
    await fs.promises.rename(this.qpath(uploadId), this.fpath(storageKey));
  }

  async dropQuarantine(uploadId: string) {
    await fs.promises.rm(this.qpath(uploadId), { force: true });
  }

  async open(storageKey: string) {
    const p = this.fpath(storageKey);
    const stat = await fs.promises.stat(p).catch(() => null);
    if (!stat) throw new PortalError("not_found");
    return { stream: Readable.toWeb(fs.createReadStream(p)) as ReadableStream<Uint8Array>, size: stat.size };
  }

  async read(storageKey: string) {
    return fs.promises.readFile(this.fpath(storageKey));
  }

  async remove(storageKey: string) {
    await fs.promises.rm(this.fpath(storageKey), { force: true });
  }
}

/**
 * Stockage de production : Supabase Storage, bucket PRIVÉ « portail-documents ».
 * Accès uniquement côté serveur avec la clé secrète (jamais envoyée au navigateur, jamais dans le code).
 * Le navigateur reçoit seulement une URL signée à usage unique pour déposer UN fichier en quarantaine.
 */
export class SupabaseStorage implements StorageAdapter {
  private base: string;
  private bucket: string;
  constructor(private url: string, private key: string, bucket = "portail-documents") {
    this.base = `${url.replace(/\/$/, "")}/storage/v1`;
    this.bucket = bucket;
  }
  private headers(extra: Record<string, string> = {}) {
    return { Authorization: `Bearer ${this.key}`, apikey: this.key, ...extra };
  }
  private qkey(id: string) {
    if (!/^[0-9a-f-]{36}$/.test(id)) throw new PortalError("bad_upload");
    return `quarantine/${id}`;
  }
  private fkey(key: string) {
    if (!/^[0-9a-f-]{36}$/.test(key)) throw new PortalError("not_found");
    return `files/${key}`;
  }
  private objectUrl(path: string) {
    return `${this.base}/object/${this.bucket}/${path}`;
  }

  async directUpload(uploadId: string) {
    const res = await fetch(`${this.base}/object/upload/sign/${this.bucket}/${this.qkey(uploadId)}`, {
      method: "POST",
      headers: this.headers({ "Content-Type": "application/json" }),
      body: "{}",
    });
    if (!res.ok) throw new PortalError("bad_upload", "Stockage indisponible.");
    const { url } = (await res.json()) as { url: string };
    return { url: `${this.base}${url}` };
  }

  async putQuarantine(uploadId: string, body: ReadableStream<Uint8Array> | null, maxBytes: number) {
    if (!body) throw new PortalError("bad_upload", "Corps de requête vide");
    const chunks: Buffer[] = [];
    let size = 0;
    for await (const c of Readable.fromWeb(body as never) as AsyncIterable<Buffer>) {
      size += c.length;
      if (size > maxBytes) throw new PortalError("too_large");
      chunks.push(c);
    }
    const buf = Buffer.concat(chunks);
    const res = await fetch(this.objectUrl(this.qkey(uploadId)), {
      method: "POST",
      headers: this.headers({ "Content-Type": "application/octet-stream" }),
      body: new Uint8Array(buf),
    });
    if (!res.ok) throw new PortalError("bad_upload", "Stockage indisponible.");
    return { size, sha256: createHash("sha256").update(buf).digest("hex") };
  }

  private async download(path: string) {
    const res = await fetch(this.objectUrl(path), { headers: this.headers() });
    if (!res.ok) throw new PortalError("not_found");
    return res;
  }
  async readQuarantine(uploadId: string) {
    return Buffer.from(await (await this.download(this.qkey(uploadId))).arrayBuffer());
  }
  async read(storageKey: string) {
    return Buffer.from(await (await this.download(this.fkey(storageKey))).arrayBuffer());
  }
  async open(storageKey: string) {
    const res = await this.download(this.fkey(storageKey));
    return { stream: res.body as ReadableStream<Uint8Array>, size: Number(res.headers.get("content-length") ?? 0) };
  }
  async promote(uploadId: string, storageKey: string) {
    const res = await fetch(`${this.base}/object/move`, {
      method: "POST",
      headers: this.headers({ "Content-Type": "application/json" }),
      body: JSON.stringify({ bucketId: this.bucket, sourceKey: this.qkey(uploadId), destinationKey: this.fkey(storageKey) }),
    });
    if (!res.ok) throw new PortalError("bad_upload", "Stockage indisponible.");
  }
  private async del(path: string) {
    await fetch(this.objectUrl(path), { method: "DELETE", headers: this.headers() }).catch(() => undefined);
  }
  async dropQuarantine(uploadId: string) {
    await this.del(this.qkey(uploadId));
  }
  async remove(storageKey: string) {
    await this.del(this.fkey(storageKey));
  }
}

const g = globalThis as unknown as { __rubyPortalStorage?: StorageAdapter };
export function getStorage(): StorageAdapter {
  if (!g.__rubyPortalStorage) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SECRET_KEY;
    g.__rubyPortalStorage = url && key ? new SupabaseStorage(url, key) : new LocalStorage();
  }
  return g.__rubyPortalStorage;
}
