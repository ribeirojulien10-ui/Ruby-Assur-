import type { Metadata } from "next";
import Link from "next/link";
import { CrmImportForm } from "@/components/portal/CrmImportForm";
import { requireAdmin } from "@/lib/auth-guard";

export const metadata: Metadata = { title: "Importer le portefeuille" };

export default async function CrmImportPage() {
  await requireAdmin();
  return (
    <>
      <Link href="/espace-pro/crm" className="text-[0.9rem] text-ink-muted underline-offset-4 hover:underline">← Retour au CRM</Link>
      <p className="eyebrow mt-4">CRM</p>
      <h1 className="display mt-3 text-display-md text-night">Importer l&apos;export de Zéphir</h1>
      <div className="mt-4 max-w-2xl space-y-2 text-[0.95rem] text-ink-soft">
        <p>Dans Zeolé : Portefeuille, « Mes contrats en cours », puis le bouton « Export Excel ». Déposez ici le fichier téléchargé.</p>
        <p>Les contrats déjà présents sont mis à jour sans doublon. Ce que vous avez saisi (email, téléphone, adresse, échéance, cotisation, notes) n&apos;est jamais écrasé. Un contrat absent de l&apos;export est conservé et signalé.</p>
        <p>Le fichier est lu en mémoire puis jeté : il n&apos;est pas conservé. Les macros qu&apos;il contient ne sont jamais exécutées.</p>
      </div>
      <div className="max-w-2xl"><CrmImportForm /></div>
    </>
  );
}
