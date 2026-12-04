"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth-guard";
import { defaultContext } from "@/lib/portal/context";
import { importExport, updateClientContact, updateContractDue, type ImportResult } from "@/lib/crm/service";
import { PortalError } from "@/lib/portal/types";

export type ImportState = { error?: string; result?: ImportResult; fileName?: string } | undefined;

const text = (f: FormData, k: string) => String(f.get(k) ?? "");

export async function importExportAction(_prev: ImportState, formData: FormData): Promise<ImportState> {
  const admin = await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choisissez le fichier Excel exporté depuis Zéphir." };
  try {
    const result = await importExport(await defaultContext(), admin, { name: file.name, data: Buffer.from(await file.arrayBuffer()) });
    revalidatePath("/espace-pro/crm", "layout");
    return { result, fileName: file.name };
  } catch (e) {
    if (e instanceof PortalError && e.code === "unauthorized") redirect("/espace-pro/connexion");
    if (e instanceof PortalError) return { error: e.message };
    console.error("[crm] import:", (e as Error)?.name);
    return { error: "L'import a échoué. Aucune donnée n'a été modifiée." };
  }
}

function back(id: string, msg: { ok?: string; error?: string }): never {
  const qs = msg.error ? `erreur=${encodeURIComponent(msg.error)}` : `ok=${encodeURIComponent(msg.ok ?? "")}`;
  redirect(`/espace-pro/crm/clients/${encodeURIComponent(id)}?${qs}`);
}

export async function saveContactAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = text(formData, "id");
  try {
    await updateClientContact(await defaultContext(), admin, id, { email: text(formData, "email"), phone: text(formData, "phone"), address: text(formData, "address"), notes: text(formData, "notes") });
  } catch (e) {
    if (e instanceof PortalError && e.code === "invalid_input") back(id, { error: e.message });
    throw e;
  }
  revalidatePath("/espace-pro/crm", "layout");
  back(id, { ok: "Coordonnées enregistrées." });
}

export async function saveContractAction(formData: FormData) {
  const admin = await requireAdmin();
  const id = text(formData, "clientId");
  try {
    await updateContractDue(await defaultContext(), admin, text(formData, "contractId"), { dueDate: text(formData, "dueDate"), premium: text(formData, "premium") });
  } catch (e) {
    if (e instanceof PortalError && e.code === "invalid_input") back(id, { error: e.message });
    throw e;
  }
  revalidatePath("/espace-pro/crm", "layout");
  back(id, { ok: "Contrat mis à jour." });
}
