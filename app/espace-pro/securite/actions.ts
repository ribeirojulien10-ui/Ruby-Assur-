"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import QRCode from "qrcode";
import { authReady, getAuth } from "@/lib/auth";
import { getAdminSession } from "@/lib/auth-guard";
import { clientIp, rateLimit } from "@/lib/portal/ratelimit";

type Setup = { error?: string; qr?: string; secret?: string; backupCodes?: string[] };

/** Étape 1 : le mot de passe est redemandé, puis un secret est généré (QR code + clés de secours). */
export async function startTwoFactorAction(_prev: Setup | undefined, formData: FormData): Promise<Setup> {
  if (!(await getAdminSession({ allowWithout2fa: true }))) redirect("/espace-pro/connexion");
  const h = await headers();
  if (!rateLimit(`2fa-setup:${clientIp(h)}`, 6, 600_000)) return { error: "Trop de tentatives. Réessayez dans quelques minutes." };
  try {
    await authReady();
    const r = await getAuth().api.enableTwoFactor({ body: { password: String(formData.get("password") ?? "") }, headers: h });
    if (!("totpURI" in r)) return { error: "Configuration impossible." };
    const secret = new URL(r.totpURI).searchParams.get("secret") ?? undefined;
    return { qr: await QRCode.toDataURL(r.totpURI, { margin: 1, width: 220 }), secret, backupCodes: r.backupCodes };
  } catch {
    return { error: "Mot de passe incorrect." };
  }
}

/** Étape 2 : la configuration n'est validée que lorsqu'un premier code correct est saisi. */
export async function confirmTwoFactorAction(_prev: Setup | undefined, formData: FormData): Promise<Setup> {
  if (!(await getAdminSession({ allowWithout2fa: true }))) redirect("/espace-pro/connexion");
  const h = await headers();
  if (!rateLimit(`2fa-confirm:${clientIp(h)}`, 8, 600_000)) return { error: "Trop de tentatives. Réessayez dans quelques minutes." };
  try {
    await getAuth().api.verifyTOTP({ body: { code: String(formData.get("code") ?? "").replace(/\s/g, "") }, headers: h });
  } catch {
    return { error: "Code incorrect. Vérifiez l'heure de votre téléphone et réessayez." };
  }
  redirect("/espace-pro");
}
