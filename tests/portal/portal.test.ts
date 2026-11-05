import fs from "node:fs";
import { all, get, run } from "@/lib/portal/db";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  addItem,
  closeRequest,
  dashboard,
  deleteRequestPermanently,
  getActiveLink,
  getRequestDetail,
  listRequests,
  openFileForAdmin,
  prepareReminder,
  purgeClosedRequests,
  regenerateLink,
  reviewItem,
  revokeLink,
  setLinkExpiry,
  listTemplates,
} from "@/lib/portal/admin";
import {
  cleanupExpiredUploads,
  completeUpload,
  createUploadIntent,
  deleteClientFile,
  getClientView,
  receiveUpload,
  resolveToken,
  saveAnswers,
  submitRequest,
} from "@/lib/portal/client";
import { hashToken, newToken } from "@/lib/portal/ids";
import { rateLimit, resetRateLimits } from "@/lib/portal/ratelimit";
import { admin, cleanup, fakePdf, fakePng, itemsOf, makeCtx, newRequest, toStream, upload, type TestCtx } from "./helpers";

let ctx: TestCtx;
beforeEach(async () => {
  ctx = makeCtx();
  resetRateLimits();
});
afterEach(() => cleanup(ctx));

const code = async (p: Promise<unknown> | (() => unknown)) => {
  try {
    await (typeof p === "function" ? p() : p);
    return "no-error";
  } catch (e) {
    return (e as { code?: string }).code ?? "other";
  }
};

describe("Liens clients", () => {
  it("un lien valide donne accès à la demande", async () => {
    const { token } = await newRequest(ctx);
    expect((await resolveToken(ctx, token)).state).toBe("ok");
    const v = await getClientView(ctx, token);
    expect(v.firstName).toBe("Client");
    expect(v.items).toHaveLength(4);
  });

  it("un lien expiré est refusé", async () => {
    const { token } = await newRequest(ctx, { linkTtlDays: 7 });
    ctx.advance(8 * 86_400_000);
    expect((await resolveToken(ctx, token)).state).toBe("expired");
    await expect(code(() => getClientView(ctx, token))).resolves.toBe("expired_link");
  });

  it("un lien révoqué est refusé", async () => {
    const { id, token } = await newRequest(ctx);
    await revokeLink(ctx, admin, id);
    expect((await resolveToken(ctx, token)).state).toBe("revoked");
  });

  it("une demande inexistante ou un jeton mal formé est refusé (sans fuite d'information)", async () => {
    expect((await resolveToken(ctx, newToken())).state).toBe("invalid");
    expect((await resolveToken(ctx, "abc")).state).toBe("invalid");
    expect((await resolveToken(ctx, "../../etc/passwd")).state).toBe("invalid");
  });

  it("régénérer le lien invalide l'ancien", async () => {
    const { id, token } = await newRequest(ctx);
    const fresh = await regenerateLink(ctx, admin, id);
    expect((await resolveToken(ctx, token)).state).toBe("invalid");
    expect((await resolveToken(ctx, fresh)).state).toBe("ok");
  });

  it("prolonger la durée réactive un lien expiré", async () => {
    const { id, token } = await newRequest(ctx, { linkTtlDays: 7 });
    ctx.advance(8 * 86_400_000);
    await setLinkExpiry(ctx, admin, id, 30);
    expect((await resolveToken(ctx, token)).state).toBe("ok");
  });

  it("le jeton n'est jamais stocké en clair et n'est pas exposé à l'interface", async () => {
    const { id, token } = await newRequest(ctx);
    const row = (await get(ctx.db, "SELECT token_hash, token_enc FROM requests WHERE id = ?", id)) as { token_hash: string; token_enc: string };
    expect(row.token_hash).toBe(hashToken(token));
    expect(row.token_hash).not.toContain(token);
    expect(row.token_enc).not.toContain(token);
    expect(JSON.stringify(await getRequestDetail(ctx, admin, id))).not.toContain(token);
    expect(await getActiveLink(ctx, admin, id)).toBe(`http://test.local/documents/${token}`);
  });

  it("les jetons ont une entropie suffisante et sont uniques", async () => {
    const set = new Set(Array.from({ length: 500 }, () => newToken()));
    expect(set.size).toBe(500);
    expect([...set][0]).toHaveLength(43);
  });
});

describe("Autorisations administrateur", () => {
  it("toute opération administrateur sans session est refusée", async () => {
    const { id } = await newRequest(ctx);
    const item = (await itemsOf(ctx, id))[0];
    expect(await code(() => listRequests(ctx, null))).toBe("unauthorized");
    expect(await code(() => dashboard(ctx, null))).toBe("unauthorized");
    expect(await code(() => getRequestDetail(ctx, null, id))).toBe("unauthorized");
    expect(await code(() => reviewItem(ctx, null, item.id, "validate"))).toBe("unauthorized");
    expect(await code(() => closeRequest(ctx, null, id))).toBe("unauthorized");
    expect(await code(() => regenerateLink(ctx, null, id))).toBe("unauthorized");
    expect(await code(() => openFileForAdmin(ctx, null, "x"))).toBe("unauthorized");
    expect(await code(() => listTemplates(ctx, null))).toBe("unauthorized");
    expect(await code(() => deleteRequestPermanently(ctx, null, id))).toBe("unauthorized");
    expect(await code(() => listRequests(ctx, { userId: "", email: "" }))).toBe("unauthorized");
  });
});

describe("Isolation entre clients", () => {
  it("un client ne peut pas utiliser son lien sur la pièce ou le fichier d'un autre client", async () => {
    const a = await newRequest(ctx, { newClient: { fullName: "Client Fictif A" } });
    const b = await newRequest(ctx, { newClient: { fullName: "Client Fictif B" } });
    const itemB = (await itemsOf(ctx, b.id))[0];
    // A tente d'envoyer sur une pièce de B
    expect(await code(() => createUploadIntent(ctx, a.token, { itemId: itemB.id, fileName: "x.pdf", size: 10 }))).toBe("not_found");
    // B dépose un fichier ; A tente de le supprimer
    await upload(ctx, b.token, itemB.id, "permis.pdf", fakePdf());
    const fileB = (await get(ctx.db, "SELECT id FROM files WHERE request_id = ?", b.id)) as { id: string };
    expect(await code(deleteClientFile(ctx, a.token, fileB.id))).toBe("not_found");
    // A ne voit que sa propre demande
    const view = await getClientView(ctx, a.token);
    expect(view.items.every((i) => i.files.length === 0)).toBe(true);
    // L'état de B est intact
    expect((await itemsOf(ctx, b.id))[0].state).toBe("received");
  });

  it("une autorisation de téléversement d'une demande ne sert pas pour une autre", async () => {
    const a = await newRequest(ctx);
    const b = await newRequest(ctx);
    const intent = await createUploadIntent(ctx, a.token, { itemId: (await itemsOf(ctx, a.id))[0].id, fileName: "p.pdf", size: 20 });
    await receiveUpload(ctx, intent.uploadToken, toStream(Buffer.alloc(20, 65)));
    expect(await code(completeUpload(ctx, b.token, intent.uploadId))).toBe("not_found");
  });
});

describe("Fichiers", () => {
  it("refuse un format interdit dès l'intention", async () => {
    const { token, id } = await newRequest(ctx);
    const item = (await itemsOf(ctx, id))[0];
    await expect(code(() => createUploadIntent(ctx, token, { itemId: item.id, fileName: "virus.exe", size: 100 }))).resolves.toBe("forbidden_format");
    await expect(code(() => createUploadIntent(ctx, token, { itemId: item.id, fileName: "doc.docx", size: 100 }))).resolves.toBe("forbidden_format");
  });

  it("refuse un fichier dont le contenu ne correspond pas à l'extension (exécutable renommé en .pdf)", async () => {
    const { token, id } = await newRequest(ctx);
    const item = (await itemsOf(ctx, id))[0];
    const fake = Buffer.concat([Buffer.from("MZ"), Buffer.alloc(200, 1)]);
    expect(await code(upload(ctx, token, item.id, "permis.pdf", fake))).toBe("forbidden_format");
    expect((await itemsOf(ctx, id))[0].state).toBe("to_provide");
    expect(fs.readdirSync(path.join(ctx.dir, "storage", "quarantine"))).toHaveLength(0);
  });

  it("refuse un PDF contenant des actions actives et la signature de test antivirus", async () => {
    const { token, id } = await newRequest(ctx);
    const item = (await itemsOf(ctx, id))[0];
    expect(await code(upload(ctx, token, item.id, "a.pdf", fakePdf("/JavaScript (app.alert(1))")))).toBe("infected");
    const eicar = "X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*";
    expect(await code(upload(ctx, token, item.id, "b.pdf", fakePdf(eicar)))).toBe("infected");
  });

  it("refuse un fichier trop volumineux (déclaré)", async () => {
    const { token, id } = await newRequest(ctx);
    const item = (await itemsOf(ctx, id))[0];
    await expect(code(() => createUploadIntent(ctx, token, { itemId: item.id, fileName: "gros.pdf", size: 999 * 1024 * 1024 }))).resolves.toBe("too_large");
  });

  it("refuse un fichier plus gros que ce qui a été déclaré (envoi tronqué à la limite)", async () => {
    const { token, id } = await newRequest(ctx);
    const item = (await itemsOf(ctx, id))[0];
    const intent = await createUploadIntent(ctx, token, { itemId: item.id, fileName: "p.pdf", size: 50 });
    expect(await code(receiveUpload(ctx, intent.uploadToken, toStream(fakePdf("x".repeat(500)))))).toBe("too_large");
    expect(fs.readdirSync(path.join(ctx.dir, "storage", "quarantine"))).toHaveLength(0);
  });

  it("gère un téléversement interrompu : rien n'est conservé et l'autorisation est brûlée", async () => {
    const { token, id } = await newRequest(ctx);
    const item = (await itemsOf(ctx, id))[0];
    const intent = await createUploadIntent(ctx, token, { itemId: item.id, fileName: "p.pdf", size: 1000 });
    expect(await code(receiveUpload(ctx, intent.uploadToken, toStream(fakePdf())))).toBe("bad_upload"); // moins d'octets que déclaré
    expect(fs.readdirSync(path.join(ctx.dir, "storage", "quarantine"))).toHaveLength(0);
    expect(await code(receiveUpload(ctx, intent.uploadToken, toStream(Buffer.alloc(1000, 1))))).toBe("invalid_link"); // pas de réutilisation
    expect((await itemsOf(ctx, id))[0].state).toBe("to_provide");
  });

  it("l'autorisation de téléversement est à usage unique et expire", async () => {
    const { token, id } = await newRequest(ctx);
    const item = (await itemsOf(ctx, id))[0];
    const content = fakePdf();
    const i1 = await createUploadIntent(ctx, token, { itemId: item.id, fileName: "p.pdf", size: content.length });
    await receiveUpload(ctx, i1.uploadToken, toStream(content));
    expect(await code(receiveUpload(ctx, i1.uploadToken, toStream(content)))).toBe("invalid_link");
    const i2 = await createUploadIntent(ctx, token, { itemId: item.id, fileName: "q.pdf", size: content.length });
    ctx.advance(16 * 60_000);
    expect(await code(receiveUpload(ctx, i2.uploadToken, toStream(content)))).toBe("expired_link");
    expect(await cleanupExpiredUploads(ctx)).toBeGreaterThanOrEqual(0);
  });

  it("limite le nombre de fichiers par pièce", async () => {
    const { token, id } = await newRequest(ctx);
    const item = (await itemsOf(ctx, id))[0];
    for (let i = 0; i < 4; i++) await upload(ctx, token, item.id, `p${i}.pdf`, fakePdf(String(i)));
    expect(await code(() => createUploadIntent(ctx, token, { itemId: item.id, fileName: "p5.pdf", size: 20 }))).toBe("too_many_files");
  });

  it("les noms de fichiers dangereux sont nettoyés", async () => {
    const { token, id } = await newRequest(ctx);
    const item = (await itemsOf(ctx, id))[0];
    await upload(ctx, token, item.id, "../../etc/<script>passwd?.pdf", fakePdf());
    const f = (await get(ctx.db, "SELECT original_name, storage_key FROM files")) as { original_name: string; storage_key: string };
    expect(f.original_name).not.toMatch(/[\\/<>?]/);
    expect(f.storage_key).toMatch(/^[0-9a-f-]{36}$/); // clé de stockage aléatoire, sans nom d'origine
  });

  it("les fichiers sont stockés hors de public/ avec des droits restreints", async () => {
    const { token, id } = await newRequest(ctx);
    await upload(ctx, token, (await itemsOf(ctx, id))[0].id, "p.pdf", fakePdf());
    const f = (await get(ctx.db, "SELECT storage_key FROM files")) as { storage_key: string };
    const p = path.join(ctx.dir, "storage", "files", f.storage_key);
    expect(fs.existsSync(p)).toBe(true);
    expect(fs.statSync(p).mode & 0o077).toBe(0); // illisible par les autres utilisateurs du système
    expect(p).not.toContain(`${path.sep}public${path.sep}`);
  });
});

describe("Complétude, statuts et synchronisation", () => {
  it("dossier incomplet → complet en pièces, avec une progression calculée et non simulée", async () => {
    const { token, id } = await newRequest(ctx);
    const items = await itemsOf(ctx, id);
    expect((await getRequestDetail(ctx, admin, id)).status).toBe("incomplete");
    expect((await getRequestDetail(ctx, admin, id)).progress.percent).toBe(0);

    await upload(ctx, token, items[0].id, "permis.pdf", fakePdf("1"));
    await upload(ctx, token, items[1].id, "carte-grise.png", fakePng());
    let d = await getRequestDetail(ctx, admin, id);
    expect(d.progress.requiredDone).toBe(2);
    expect(d.progress.requiredTotal).toBe(3);
    expect(d.progress.percent).toBe(67);
    expect(d.status).toBe("incomplete");
    expect(d.progress.missing.map((m) => m.label)).toEqual(["Relevé d'informations"]);

    await upload(ctx, token, items[2].id, "releve.pdf", fakePdf("3"));
    d = await getRequestDetail(ctx, admin, id);
    expect(d.progress.percent).toBe(100);
    expect(d.status).toBe("complete"); // complet en pièces, pas encore confirmé par le client

    const filesInDb = ((await get(ctx.db, "SELECT COUNT(*) c FROM files WHERE deleted_at IS NULL")) as { c: number }).c;
    expect(filesInDb).toBe(3);
    expect((await listRequests(ctx, admin))[0].received).toBe(3);
  });

  it("le client confirme son envoi (à vérifier) mais cela ne valide rien", async () => {
    const { token, id } = await newRequest(ctx);
    const items = await itemsOf(ctx, id);
    expect(await code(() => submitRequest(ctx, token))).toBe("conflict"); // incomplet : refusé
    for (const it of items.slice(0, 3)) await upload(ctx, token, it.id, `${it.id}.pdf`, fakePdf(it.id));
    expect(await submitRequest(ctx, token)).toBe("to_review");
    expect((await getRequestDetail(ctx, admin, id)).status).toBe("to_review");
    expect((await getRequestDetail(ctx, admin, id)).items.some((i) => i.state === "validated")).toBe(false);
  });

  it("Julien est prévenu à la CONFIRMATION du client (pas dès que des pièces sont reçues), une seule fois, sans donnée sensible", async () => {
    const { token, id } = await newRequest(ctx);
    const items = await itemsOf(ctx, id);
    for (const it of items.slice(0, 3)) await upload(ctx, token, it.id, `${it.id}.pdf`, fakePdf(it.id));
    await upload(ctx, token, items[3].id, "rib.pdf", fakePdf("rib"));
    expect((await all(ctx.db, "SELECT * FROM outbox WHERE kind = 'request_ready'"))).toHaveLength(0); // aucune notification « complet »
    expect((await getRequestDetail(ctx, admin, id)).status).toBe("complete"); // « En cours »
    await submitRequest(ctx, token);
    await submitRequest(ctx, token); // un deuxième clic ne renvoie rien
    const rows = (await all(ctx.db, "SELECT kind, request_ref, sent_at FROM outbox WHERE kind = 'request_ready'")) as { kind: string; request_ref: string; sent_at: string | null }[];
    expect(rows).toHaveLength(1);
    expect(rows[0].kind).toBe("request_ready");
    expect(rows[0].sent_at).toBeNull(); // aucun e-mail envoyé
    expect(JSON.stringify(rows)).not.toMatch(/permis|Client Fictif|@/);
  });

  it("le vocabulaire des statuts ne parle plus de « complet »", async () => {
    const { STATUS_LABEL } = await import("@/lib/portal/rules");
    for (const label of Object.values(STATUS_LABEL)) expect(label.toLowerCase()).not.toContain("complet");
  });

  it("validation : tout validé → dossier validé ; un refus remet le dossier en incomplet", async () => {
    const { token, id } = await newRequest(ctx);
    const items = (await itemsOf(ctx, id)).slice(0, 3);
    for (const it of items) await upload(ctx, token, it.id, `${it.id}.pdf`, fakePdf(it.id));
    await submitRequest(ctx, token);

    await reviewItem(ctx, admin, items[0].id, "validate");
    await reviewItem(ctx, admin, items[1].id, "validate");
    await reviewItem(ctx, admin, items[2].id, "replace", { reason: "illisible", note: "Photo floue" });
    let d = await getRequestDetail(ctx, admin, id);
    expect(d.status).toBe("incomplete");
    expect(d.request.submitted_at).toBeNull(); // le client doit reconfirmer
    expect(d.progress.toReplace.map((i) => i.label)).toEqual(["Relevé d'informations"]);
    // Le client voit exactement ce qu'il doit remplacer
    const view = await getClientView(ctx, token);
    const flagged = view.items.filter((i) => i.state === "to_replace");
    expect(flagged).toHaveLength(1);
    expect(flagged[0].rejectNote).toBe("Photo floue");

    await upload(ctx, token, items[2].id, "releve-net.pdf", fakePdf("net"));
    await submitRequest(ctx, token);
    await reviewItem(ctx, admin, items[2].id, "validate");
    d = await getRequestDetail(ctx, admin, id);
    expect(d.status).toBe("validated");
    expect(d.progress.requiredValidated).toBe(3);
  });

  it("remplacement : l'ancien fichier est supprimé physiquement et l'historique le trace", async () => {
    const { token, id } = await newRequest(ctx);
    const item = (await itemsOf(ctx, id))[0];
    await upload(ctx, token, item.id, "ancien.pdf", fakePdf("ancien"));
    const old = (await get(ctx.db, "SELECT storage_key FROM files")) as { storage_key: string };
    await reviewItem(ctx, admin, item.id, "replace", { reason: "mauvais_document" });
    await upload(ctx, token, item.id, "nouveau.pdf", fakePdf("nouveau"));
    expect(fs.existsSync(path.join(ctx.dir, "storage", "files", old.storage_key))).toBe(false);
    const live = (await all(ctx.db, "SELECT original_name FROM files WHERE deleted_at IS NULL")) as { original_name: string }[];
    expect(live.map((f) => f.original_name)).toEqual(["nouveau.pdf"]);
    expect((await itemsOf(ctx, id))[0].state).toBe("received");
    const types = (await getRequestDetail(ctx, admin, id)).events.map((e) => e.type);
    expect(types).toContain("file_replaced");
    expect(types).toContain("item_to_replace");
  });

  it("une pièce validée ne peut plus être modifiée par le client", async () => {
    const { token, id } = await newRequest(ctx);
    const item = (await itemsOf(ctx, id))[0];
    await upload(ctx, token, item.id, "p.pdf", fakePdf());
    await reviewItem(ctx, admin, item.id, "validate");
    expect(await code(() => createUploadIntent(ctx, token, { itemId: item.id, fileName: "x.pdf", size: 20 }))).toBe("conflict");
    const f = (await get(ctx.db, "SELECT id FROM files")) as { id: string };
    expect(await code(deleteClientFile(ctx, token, f.id))).toBe("conflict");
  });

  it("le client supprime son fichier : la pièce redevient à fournir", async () => {
    const { token, id } = await newRequest(ctx);
    const item = (await itemsOf(ctx, id))[0];
    await upload(ctx, token, item.id, "p.pdf", fakePdf());
    const f = (await get(ctx.db, "SELECT id, storage_key FROM files")) as { id: string; storage_key: string };
    await deleteClientFile(ctx, token, f.id);
    expect((await itemsOf(ctx, id))[0].state).toBe("to_provide");
    expect(fs.existsSync(path.join(ctx.dir, "storage", "files", f.storage_key))).toBe(false);
  });

  it("enregistrement progressif : le client revient plus tard sans tout recommencer", async () => {
    const { token, id } = await newRequest(ctx);
    const items = await itemsOf(ctx, id);
    await upload(ctx, token, items[0].id, "p.pdf", fakePdf());
    ctx.advance(24 * 3600_000);
    const v = await getClientView(ctx, token);
    expect(v.items[0].state).toBe("received");
    expect(v.items[0].files[0].name).toBe("p.pdf");
    expect(v.progress.requiredDone).toBe(1);
  });
});

describe("Questions conditionnelles", () => {
  const conditional = {
    questions: [{ key: "deja_assure", label: "Êtes-vous déjà assuré pour ce véhicule ?" }],
    items: [
      { label: "Permis", required: true },
      { label: "Relevé d'informations", required: true, conditionQuestion: "deja_assure", conditionEquals: "yes" as const },
    ],
  };

  it("une pièce conditionnelle n'est demandée que selon la réponse", async () => {
    const { token, id } = await newRequest(ctx, conditional);
    const items = await itemsOf(ctx, id);
    expect((await getClientView(ctx, token)).items.map((i) => i.label)).toEqual(["Permis"]); // pièce masquée tant que non répondu
    await upload(ctx, token, items[0].id, "p.pdf", fakePdf());
    expect((await getRequestDetail(ctx, admin, id)).status).toBe("incomplete"); // question sans réponse

    await saveAnswers(ctx, token, { deja_assure: "no" });
    expect((await getClientView(ctx, token)).items.map((i) => i.label)).toEqual(["Permis"]);
    expect((await getRequestDetail(ctx, admin, id)).status).toBe("complete");

    await saveAnswers(ctx, token, { deja_assure: "yes" });
    expect((await getClientView(ctx, token)).items.map((i) => i.label)).toEqual(["Permis", "Relevé d'informations"]);
    expect((await getRequestDetail(ctx, admin, id)).status).toBe("incomplete");
    // pièce masquée : impossible d'y téléverser
    await saveAnswers(ctx, token, { deja_assure: "no" });
    expect(await code(() => createUploadIntent(ctx, token, { itemId: items[1].id, fileName: "r.pdf", size: 20 }))).toBe("not_found");
  });

  it("ignore les clés de réponse inconnues", async () => {
    const { token } = await newRequest(ctx, conditional);
    await saveAnswers(ctx, token, { pirate: "yes", deja_assure: "peut-etre" });
    expect((await getClientView(ctx, token)).answers).toEqual({});
  });
});

describe("Clôture, relances et suppression", () => {
  it("une demande clôturée n'accepte plus de fichiers", async () => {
    const { token, id } = await newRequest(ctx);
    await closeRequest(ctx, admin, id);
    expect((await resolveToken(ctx, token)).state).toBe("closed");
    expect((await getRequestDetail(ctx, admin, id)).status).toBe("closed");
    expect(await code(async () => createUploadIntent(ctx, token, { itemId: (await itemsOf(ctx, id))[0].id, fileName: "p.pdf", size: 20 }))).toBe("closed");
  });

  it("le message de relance liste uniquement ce qui manque ou est à remplacer", async () => {
    const { token, id } = await newRequest(ctx);
    const items = await itemsOf(ctx, id);
    await upload(ctx, token, items[0].id, "p.pdf", fakePdf());
    await upload(ctx, token, items[1].id, "c.pdf", fakePdf("c"));
    await reviewItem(ctx, admin, items[1].id, "replace", { reason: "illisible", note: "Photo floue" });
    const r = await prepareReminder(ctx, admin, id);
    expect(r.text).toContain("Relevé d'informations");
    expect(r.text).toContain("Carte grise — Photo floue");
    expect(r.text).not.toContain("Permis");
    expect(r.text).toContain(`http://test.local/documents/${token}`);
    expect(r.mailto).toContain("mailto:un@example.invalid");
  });

  it("la suppression définitive efface fichiers et données et ne garde qu'une trace anonyme", async () => {
    const { token, id } = await newRequest(ctx);
    await upload(ctx, token, (await itemsOf(ctx, id))[0].id, "p.pdf", fakePdf());
    const f = (await get(ctx.db, "SELECT storage_key FROM files")) as { storage_key: string };
    await deleteRequestPermanently(ctx, admin, id);
    expect(fs.existsSync(path.join(ctx.dir, "storage", "files", f.storage_key))).toBe(false);
    expect((await get(ctx.db, "SELECT COUNT(*) c FROM requests"))).toEqual({ c: 0 });
    expect((await get(ctx.db, "SELECT COUNT(*) c FROM files"))).toEqual({ c: 0 });
    const audit = (await all(ctx.db, "SELECT action, request_ref FROM audit_log")) as { action: string; request_ref: string }[];
    expect(audit).toHaveLength(1);
    expect(audit[0].action).toBe("request_deleted");
  });

  it("la purge ne supprime que les dossiers clôturés depuis plus longtemps que la durée donnée", async () => {
    const a = await newRequest(ctx);
    const b = await newRequest(ctx);
    const c = await newRequest(ctx);
    await closeRequest(ctx, admin, a.id);
    ctx.advance(40 * 86_400_000);
    await closeRequest(ctx, admin, b.id); // clôturé récemment
    expect(await purgeClosedRequests(ctx, admin, 30)).toBe(1);
    const left = ((await all(ctx.db, "SELECT id FROM requests")) as { id: string }[]).map((r) => r.id).sort();
    expect(left).toEqual([b.id, c.id].sort());
  });

  it("téléchargement : réservé à l'administrateur, uniquement les fichiers sains, et tracé", async () => {
    const { token, id } = await newRequest(ctx);
    await upload(ctx, token, (await itemsOf(ctx, id))[0].id, "p.pdf", fakePdf("contenu"));
    const f = (await get(ctx.db, "SELECT id FROM files")) as { id: string };
    const opened = await openFileForAdmin(ctx, admin, f.id);
    expect(opened.name).toBe("p.pdf");
    expect(opened.type).toBe("pdf");
    expect((await getRequestDetail(ctx, admin, id)).events.map((e) => e.type)).toContain("file_downloaded");
    expect(await code(openFileForAdmin(ctx, admin, "00000000-0000-0000-0000-000000000000"))).toBe("not_found");
  });

  it("Julien peut ajouter une pièce à un dossier existant ; le client doit alors reconfirmer", async () => {
    const { token, id } = await newRequest(ctx);
    const items = await itemsOf(ctx, id);
    for (const it of items.slice(0, 3)) await upload(ctx, token, it.id, `${it.id}.pdf`, fakePdf(it.id));
    await submitRequest(ctx, token);
    await addItem(ctx, admin, id, { label: "Justificatif de domicile", required: true });
    const d = await getRequestDetail(ctx, admin, id);
    expect(d.status).toBe("incomplete");
    expect(d.progress.missing.map((m) => m.label)).toEqual(["Justificatif de domicile"]);
  });
});

describe("Limiteur de débit", () => {
  it("bloque après le seuil puis libère après la fenêtre", async () => {
    for (let i = 0; i < 3; i++) expect(rateLimit("k", 3, 1000, 1000)).toBe(true);
    expect(rateLimit("k", 3, 1000, 1500)).toBe(false);
    expect(rateLimit("k", 3, 1000, 2500)).toBe(true);
  });
});

describe("Modèles de documents initiaux", () => {
  it("reprennent la liste de Julien et pointent tous vers une assurance existante", async () => {
    const { DEFAULT_TEMPLATES } = await import("@/lib/portal/default-templates");
    const { getProductBySlug } = await import("@/lib/products");
    for (const t of DEFAULT_TEMPLATES) {
      expect(getProductBySlug(t.insuranceSlug), t.name).toBeTruthy();
      expect(t.items.length + (t.fields?.length ?? 0), t.name).toBeGreaterThan(0);
    }
    const names = DEFAULT_TEMPLATES.map((t) => t.name);
    for (const n of ["Auto", "Moto", "Habitation", "Propriétaire non occupant (PNO)", "Mutuelle santé", "Prévoyance", "Multirisque professionnelle", "Responsabilité civile professionnelle", "Emprunteur", "Animaux", "Protection juridique"])
      expect(names).toContain(n);
    const labels = (n: string) => DEFAULT_TEMPLATES.find((t) => t.name === n)!.items.map((i) => i.label);
    expect(labels("Auto")).toEqual(["Carte grise", "Permis de conduire", "Relevé d'information", "Pièce d'identité", "RIB"]);
    expect(labels("Moto")).toContain("Permis A / A2 (ou justificatif de formation)");
    expect(labels("Emprunteur")).toEqual(expect.arrayContaining(["Offre de prêt", "Tableau d'amortissement", "Justificatif de revenus"]));
  });

  it("le remplacement des modèles initiaux conserve les modèles personnels de Julien", async () => {
    const { ensureDefaultTemplates, resetDefaultTemplates, saveTemplate, listTemplates } = await import("@/lib/portal/admin");
    await ensureDefaultTemplates(ctx);
    await saveTemplate(ctx, admin, { insuranceSlug: "rc-pro", name: "Mon modèle perso", items: [{ label: "Un document", required: true }] });
    await resetDefaultTemplates(ctx);
    const all = await listTemplates(ctx, admin);
    expect(all.some((t) => t.name === "Mon modèle perso" && !t.isDefault)).toBe(true);
    expect(all.filter((t) => t.isDefault).length).toBeGreaterThanOrEqual(14);
    expect(all.filter((t) => t.isDefault && t.name === "Auto")).toHaveLength(1); // pas de doublon
  });
});


describe("Informations saisies par le client", () => {
  const fields = [
    { key: "adresse", label: "Adresse", type: "textarea" as const },
    { key: "surface", label: "Surface", type: "number" as const, unit: "m²" },
    { key: "naissance", label: "Date de naissance", type: "date" as const },
    { key: "type", label: "Type de bien", type: "choice" as const, options: ["Maison", "Appartement"] },
    { key: "profession", label: "Profession", type: "text" as const, required: true },
  ];

  it("le client enregistre ses informations ; les champs inconnus sont ignorés", async () => {
    const { saveInfo } = await import("@/lib/portal/client");
    const { token, id } = await newRequest(ctx, { fields });
    await saveInfo(ctx, token, { adresse: "1 rue Fictive", surface: "45,5", type: "Maison", pirate: "x" });
    expect((await getClientView(ctx, token)).info).toEqual({ adresse: "1 rue Fictive", surface: "45,5", type: "Maison" });
    expect((await getRequestDetail(ctx, admin, id)).info.pirate).toBeUndefined();
    expect((await getRequestDetail(ctx, admin, id)).events.map((e) => e.type)).toContain("info_saved");
  });

  it("valide les types (nombre, date) et ignore un choix hors liste", async () => {
    const { saveInfo } = await import("@/lib/portal/client");
    const { token } = await newRequest(ctx, { fields });
    expect(await code(() => saveInfo(ctx, token, { surface: "beaucoup" }))).toBe("invalid_input");
    expect(await code(() => saveInfo(ctx, token, { naissance: "12/05/1990" }))).toBe("invalid_input");
    await saveInfo(ctx, token, { type: "Château" });
    expect((await getClientView(ctx, token)).info.type).toBeUndefined();
  });

  it("une information obligatoire vide garde le dossier « en attente du client »", async () => {
    const { saveInfo } = await import("@/lib/portal/client");
    const { token, id } = await newRequest(ctx, { fields, items: [{ label: "Permis", required: true }] });
    await upload(ctx, token, (await itemsOf(ctx, id))[0].id, "p.pdf", fakePdf());
    expect((await getRequestDetail(ctx, admin, id)).status).toBe("incomplete");
    expect((await getRequestDetail(ctx, admin, id)).infoMissing.map((f) => f.key)).toEqual(["profession"]);
    expect(await code(() => submitRequest(ctx, token))).toBe("conflict");
    await saveInfo(ctx, token, { profession: "Boulanger fictif" });
    expect((await getRequestDetail(ctx, admin, id)).status).toBe("complete");
    expect(await submitRequest(ctx, token)).toBe("to_review");
  });

  it("les valeurs saisies sont plafonnées (pas de contenu démesuré)", async () => {
    const { saveInfo } = await import("@/lib/portal/client");
    const { token } = await newRequest(ctx, { fields });
    await saveInfo(ctx, token, { adresse: "x".repeat(10_000) });
    expect((await getClientView(ctx, token)).info.adresse).toHaveLength(2000);
  });
});

describe("Case « première assurance » (relevé d'information)", () => {
  const q = [{ key: "premiere_assurance", label: "C'est ma première assurance", type: "checkbox" as const }];
  const items = [
    { label: "Carte grise", required: true },
    { label: "Relevé d'information", required: true, conditionQuestion: "premiere_assurance", conditionEquals: "no" as const },
  ];

  it("par défaut (case décochée), le relevé est demandé et obligatoire, sans question bloquante", async () => {
    const { token, id } = await newRequest(ctx, { questions: q, items });
    const view = await getClientView(ctx, token);
    expect(view.items.map((i) => i.label)).toEqual(["Carte grise", "Relevé d'information"]);
    expect(view.unanswered).toEqual([]);
    await upload(ctx, token, (await itemsOf(ctx, id))[0].id, "cg.pdf", fakePdf());
    expect((await getRequestDetail(ctx, admin, id)).status).toBe("incomplete"); // le relevé manque
  });

  it("case cochée : le relevé n'est plus demandé et le dossier peut être confirmé", async () => {
    const { saveAnswers } = await import("@/lib/portal/client");
    const { token, id } = await newRequest(ctx, { questions: q, items });
    await upload(ctx, token, (await itemsOf(ctx, id))[0].id, "cg.pdf", fakePdf());
    await saveAnswers(ctx, token, { premiere_assurance: "yes" });
    expect((await getClientView(ctx, token)).items.map((i) => i.label)).toEqual(["Carte grise"]);
    expect((await getRequestDetail(ctx, admin, id)).status).toBe("complete");
    expect(await submitRequest(ctx, token)).toBe("to_review");
    await saveAnswers(ctx, token, { premiere_assurance: "no" }); // décochée : le relevé redevient obligatoire
    expect((await getRequestDetail(ctx, admin, id)).status).toBe("incomplete");
  });

  it("modèles initiaux : relevé conditionnel, RIB facultatif, pièce d'identité obligatoire", async () => {
    const { DEFAULT_TEMPLATES } = await import("@/lib/portal/default-templates");
    for (const n of ["Auto", "Moto"]) {
      const t = DEFAULT_TEMPLATES.find((x) => x.name === n)!;
      expect(t.questions?.[0]).toMatchObject({ key: "premiere_assurance", type: "checkbox" });
      const rel = t.items.find((i) => i.label === "Relevé d'information")!;
      expect(rel.required).toBe(true);
      expect(rel.conditionQuestion).toBe("premiere_assurance");
    }
    for (const t of DEFAULT_TEMPLATES) {
      const ribItem = t.items.find((i) => i.label === "RIB");
      if (ribItem) expect(ribItem.required, `RIB facultatif (${t.name})`).toBe(false);
    }
    for (const n of ["Auto", "Moto", "Habitation", "Propriétaire non occupant (PNO)", "Mutuelle santé", "Emprunteur", "Prévoyance", "Protection juridique"])
      expect(DEFAULT_TEMPLATES.find((x) => x.name === n)!.items.find((i) => i.label.startsWith("Pièce d'identité"))?.required, n).toBe(true);
  });
});

describe("Champ « personnes » (ex. bénéficiaires d'une mutuelle)", () => {
  const fields = [{ key: "benef", label: "Bénéficiaires", type: "persons" as const, required: true }];

  it("obligatoire : vide ou sans nom = manquant ; une personne nommée suffit", async () => {
    const { saveInfo } = await import("@/lib/portal/client");
    const { token } = await newRequest(ctx, { fields });
    expect((await getClientView(ctx, token)).infoMissing).toBe(1);
    await saveInfo(ctx, token, { benef: [{ name: "", birth: "1990-01-01" }] });
    expect((await getClientView(ctx, token)).infoMissing).toBe(1); // date seule : toujours manquant
    await saveInfo(ctx, token, { benef: [{ name: "Personne Fictive", birth: "1990-01-01" }] });
    expect((await getClientView(ctx, token)).infoMissing).toBe(0);
  });

  it("accepte la forme JSON, nettoie les lignes vides, plafonne à 8 personnes et refuse une date invalide", async () => {
    const { saveInfo } = await import("@/lib/portal/client");
    const { token } = await newRequest(ctx, { fields });
    await saveInfo(ctx, token, { benef: JSON.stringify([{ name: "A", birth: "" }, { name: "", birth: "" }]) });
    expect(JSON.parse((await getClientView(ctx, token)).info.benef)).toEqual([{ name: "A", birth: "" }]);
    await saveInfo(ctx, token, { benef: Array.from({ length: 20 }, (_, i) => ({ name: `P${i}`, birth: "" })) });
    expect(JSON.parse((await getClientView(ctx, token)).info.benef)).toHaveLength(8);
    expect(await code(() => saveInfo(ctx, token, { benef: [{ name: "A", birth: "12/05/1990" }] }))).toBe("invalid_input");
    await saveInfo(ctx, token, { benef: [] });
    expect((await getClientView(ctx, token)).info.benef).toBeUndefined();
  });
});

describe("Informations obligatoires des modèles initiaux", () => {
  it("chaque modèle à informations indique au moins l'essentiel comme obligatoire (sauf négoce et décennale)", async () => {
    const { DEFAULT_TEMPLATES } = await import("@/lib/portal/default-templates");
    for (const t of DEFAULT_TEMPLATES) {
      const fieldsOf = t.fields ?? [];
      if (!fieldsOf.length || ["Négoce automobile", "Assurance décennale", "Auto", "Moto", "Véhicule terrestre à moteur (VTM)"].includes(t.name)) continue;
      expect(fieldsOf.some((f) => f.required), t.name).toBe(true);
    }
    const hab = DEFAULT_TEMPLATES.find((t) => t.name === "Habitation")!;
    expect(hab.fields!.filter((f) => f.required).map((f) => f.key)).toEqual(["adresse", "type-bien", "surface", "pieces", "statut"]);
  });
});

describe("Consultation discrète des dossiers incomplets", () => {
  const fields = [
    { key: "adresse", label: "Adresse", type: "text" as const, required: true },
    { key: "surface", label: "Surface", type: "number" as const, required: true },
  ];

  it("un dossier incomplet apparaît dans « en cours » avec ce qui manque et la dernière action du client", async () => {
    const { saveInfo } = await import("@/lib/portal/client");
    const untouched = await newRequest(ctx, { newClient: { fullName: "Client Fictif Muet" }, fields });
    const started = await newRequest(ctx, { newClient: { fullName: "Client Fictif Début" }, fields });
    await saveInfo(ctx, started.token, { adresse: "1 rue Fictive" });
    await upload(ctx, started.token, (await itemsOf(ctx, started.id))[0].id, "p.pdf", fakePdf());

    const d = await dashboard(ctx, admin);
    const row = (id: string) => d.inProgress.find((r) => r.id === id)!;
    expect(row(untouched.id)).toBeTruthy(); // visible même si le client n'a rien fait
    expect(row(untouched.id).lastClientActivityAt).toBeNull();
    expect(row(started.id).status).toBe("incomplete");
    expect(row(started.id).infoMissingCount).toBe(1); // la surface manque
    expect(row(started.id).missingCount).toBe(2); // 2 pièces obligatoires encore à fournir
    expect(row(started.id).lastClientActivityAt).not.toBeNull();
    // le dossier démarré remonte avant celui où le client n'a rien fait
    expect(d.inProgress.findIndex((r) => r.id === started.id)).toBeLessThan(d.inProgress.findIndex((r) => r.id === untouched.id));
  });

  it("consulter, prévisualiser, télécharger ne change RIEN de ce que voit le client", async () => {
    const { saveInfo } = await import("@/lib/portal/client");
    const { id, token } = await newRequest(ctx, { fields });
    await saveInfo(ctx, token, { adresse: "1 rue Fictive" });
    await upload(ctx, token, (await itemsOf(ctx, id))[0].id, "p.pdf", fakePdf("discret"));
    const file = (await get(ctx.db, "SELECT id FROM files")) as { id: string };

    const clientBefore = JSON.stringify(await getClientView(ctx, token));
    const stateBefore = (await get(ctx.db, "SELECT updated_at, last_activity_at, submitted_at FROM requests WHERE id = ?", id));
    const reminders = (await get(ctx.db, "SELECT COUNT(*) c FROM reminders"));

    // Julien consulte tout
    await getRequestDetail(ctx, admin, id);
    await listRequests(ctx, admin);
    await dashboard(ctx, admin);
    await prepareReminder(ctx, admin, id); // préparer un message ne l'envoie pas
    await openFileForAdmin(ctx, admin, file.id);

    expect(JSON.stringify(await getClientView(ctx, token))).toBe(clientBefore);
    expect((await get(ctx.db, "SELECT updated_at, last_activity_at, submitted_at FROM requests WHERE id = ?", id))).toEqual(stateBefore);
    expect((await get(ctx.db, "SELECT COUNT(*) c FROM reminders"))).toEqual(reminders);
    // la vue client n'expose ni historique, ni relances, ni consultations de Julien
    expect(clientBefore).not.toMatch(/file_downloaded|reminder|events|julien/i);
  });
});

describe("Alerte « dossier démarré » (même incomplet)", () => {
  it("une seule alerte dès le premier geste du client, sans donnée sensible, et jamais avant", async () => {
    const { saveInfo } = await import("@/lib/portal/client");
    const { id, token } = await newRequest(ctx, { fields: [{ key: "adresse", label: "Adresse", type: "text", required: true }] });
    expect(await all(ctx.db, "SELECT * FROM outbox WHERE kind = 'request_started'")).toHaveLength(0);
    await saveInfo(ctx, token, { adresse: "1 rue Fictive" });
    await saveInfo(ctx, token, { adresse: "2 rue Fictive" });
    const rows = await all<{ request_ref: string }>(ctx.db, "SELECT request_ref FROM outbox WHERE kind = 'request_started'");
    expect(rows).toHaveLength(1);
    expect(rows[0].request_ref).toBe(id);
    expect(getRequestDetail(ctx, admin, id)).toBeTruthy();
  });
});

describe("Relances automatiques (24 h puis 48 h)", () => {
  it("désactivées par défaut ; envoient 2 relances max, uniquement en journée, sans stopper les dossiers complets", async () => {
    const { runReminders } = await import("@/lib/portal/reminders");
    const sent: { to: string; text: string }[] = [];
    const send = async (m: { to: string; subject: string; text: string }) => { sent.push(m); };
    const mk = () => newRequest(ctx, { isDemo: false, newClient: { fullName: "Client Réel Fictif", email: "reel@example.invalid", phone: "0600000009" } });
    const { token } = await mk();
    delete process.env.PORTAL_REMINDERS_ENABLED;
    expect((await runReminders(ctx, send)).skipped).toBe("désactivé");
    process.env.PORTAL_REMINDERS_ENABLED = "true";
    ctx.clock.t = Date.parse("2030-01-02T11:00:00Z"); // mercredi 12 h Paris, 25 h après la création
    expect((await runReminders(ctx, send)).sent).toBe(1);
    expect(sent[0].text).toContain(token);
    expect((await runReminders(ctx, send)).sent).toBe(0); // pas deux fois d'affilée
    ctx.advance(25 * 3_600_000); // jeudi
    expect((await runReminders(ctx, send)).sent).toBe(1);
    ctx.advance(25 * 3_600_000);
    expect((await runReminders(ctx, send)).sent).toBe(0); // maximum atteint
    ctx.clock.t = Date.parse("2030-01-05T11:00:00Z"); // samedi
    expect((await runReminders(ctx, send)).skipped).toBe("hors plage horaire");
    delete process.env.PORTAL_REMINDERS_ENABLED;
  });
});
