import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import { TwoFactorSetup } from "@/components/portal/TwoFactorSetup";
import { getAdminSession } from "@/lib/auth-guard";

export const metadata: Metadata = { title: "Sécurité du compte" };

export default async function SecurityPage() {
  if (!(await getAdminSession({ allowWithout2fa: true }))) redirect("/espace-pro/connexion");
  return (
    <main className="grid min-h-screen place-items-center bg-ivory px-gutter py-12">
      <div className="w-full max-w-md">
        <div className="flex justify-center"><Logo /></div>
        <div className="mt-8 rounded-xl bg-white p-7 shadow-card sm:p-9">
          <h1 className="display text-display-sm text-night">Double authentification</h1>
          <p className="mt-2 text-[0.95rem] text-ink-muted">
            Pour protéger les documents de vos clients, un code temporaire est demandé à chaque connexion.
            Cette étape est obligatoire.
          </p>
          <TwoFactorSetup />
        </div>
      </div>
    </main>
  );
}
