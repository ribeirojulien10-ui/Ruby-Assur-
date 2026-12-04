import type { Metadata } from "next";
import Link from "next/link";
import { Search, Upload } from "lucide-react";
import { requireAdmin } from "@/lib/auth-guard";
import { defaultContext } from "@/lib/portal/context";
import { crmFacets, listContracts, possibleDuplicates, DUE_SOON_DAYS, type ContractFilters } from "@/lib/crm/service";
import { isoToFr } from "@/lib/crm/normalize";
import { fmtDateTime } from "@/lib/portal/ui";

export const metadata: Metadata = { title: "CRM" };

type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const eur = (n: number | null) => (n == null ? "—" : n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" }));

export default async function CrmPage({ searchParams }: { searchParams: Promise<SP> }) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  const due = one(sp.due);
  const f: ContractFilters = { q: one(sp.q), branch: one(sp.branch), company: one(sp.company), due: due === "soon" || due === "missing" ? due : "" };
  const ctx = await defaultContext();
  const [rows, facets, dups] = await Promise.all([listContracts(ctx, admin, f), crmFacets(ctx, admin), possibleDuplicates(ctx, admin)]);
  const active = Object.values(f).some(Boolean);
  const t = facets.totals;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">CRM</p>
          <h1 className="display mt-3 text-display-md text-night">Clients et contrats</h1>
          <p className="mt-2 text-[0.9rem] text-ink-muted">
            {t.contracts} contrats · {t.clients} clients
            {facets.lastImport ? ` · dernier import ${fmtDateTime(facets.lastImport.at)}` : " · aucun import pour l'instant"}
          </p>
        </div>
        <Link href="/espace-pro/crm/import" className="btn-primary"><Upload className="h-4 w-4" aria-hidden="true" /> Importer un export</Link>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Link href="/espace-pro/crm?due=soon" className="rounded-lg bg-white p-4 shadow-card"><span className="block text-[1.6rem] font-semibold text-night">{t.soon}</span><span className="text-[0.85rem] text-ink-muted">À relancer (échéance sous {DUE_SOON_DAYS} jours)</span></Link>
        <Link href="/espace-pro/crm?due=missing" className="rounded-lg bg-white p-4 shadow-card"><span className="block text-[1.6rem] font-semibold text-night">{t.missing_due}</span><span className="text-[0.85rem] text-ink-muted">Sans échéance renseignée</span></Link>
        <div className="rounded-lg bg-white p-4 shadow-card"><span className="block text-[1.6rem] font-semibold text-night">{t.absent}</span><span className="text-[0.85rem] text-ink-muted">Absents du dernier export</span></div>
      </div>

      {dups.length > 0 && (
        <details className="mt-4 rounded-lg bg-warn-soft p-4 text-[0.9rem] text-warn">
          <summary className="cursor-pointer font-semibold">{dups.length} doublon{dups.length > 1 ? "s" : ""} possible{dups.length > 1 ? "s" : ""} (même nom, numéros clients différents)</summary>
          <ul className="mt-2 space-y-1">
            {dups.map((d) => (
              <li key={d.full_name}>{d.full_name} : {d.ids.map((id, i) => <span key={id}>{i > 0 && ", "}<Link href={`/espace-pro/crm/clients/${encodeURIComponent(id)}`} className="underline">{id}</Link></span>)}</li>
            ))}
          </ul>
          <p className="mt-2 text-ink-muted">À vérifier à la main : rien n&apos;est fusionné automatiquement.</p>
        </details>
      )}

      <form method="get" role="search" aria-label="Filtrer les contrats" className="mt-6 grid gap-3 rounded-lg bg-white p-4 shadow-card sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_auto]">
        <label className="relative">
          <span className="sr-only">Rechercher</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
          <input name="q" defaultValue={f.q} placeholder="Nom, n° client, n° contrat, email…" className="field pl-10" />
        </label>
        <label><span className="sr-only">Branche</span>
          <select name="branch" defaultValue={f.branch} className="field"><option value="">Toutes les branches</option>{facets.branches.map((b) => <option key={b}>{b}</option>)}</select>
        </label>
        <label><span className="sr-only">Compagnie</span>
          <select name="company" defaultValue={f.company} className="field"><option value="">Toutes les compagnies</option>{facets.companies.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label><span className="sr-only">Échéance</span>
          <select name="due" defaultValue={f.due} className="field"><option value="">Toutes les échéances</option><option value="soon">À relancer (sous {DUE_SOON_DAYS} j)</option><option value="missing">Sans échéance</option></select>
        </label>
        <div className="flex gap-2">
          <button className="btn-primary btn-sm flex-1">Filtrer</button>
          {active && <Link href="/espace-pro/crm" className="btn-outline btn-sm">Réinitialiser</Link>}
        </div>
      </form>

      <p className="mt-6 text-[0.9rem] text-ink-muted" aria-live="polite">{rows.length}{rows.length === 500 ? "+" : ""} contrat{rows.length > 1 ? "s" : ""}</p>
      {rows.length === 0 ? (
        <p className="mt-3 rounded-lg bg-white p-8 text-center text-ink-muted shadow-card">{t.contracts === 0 ? "Aucune donnée. Importez l'export Excel de Zéphir pour commencer." : "Aucun contrat ne correspond à ces critères."}</p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-lg bg-white shadow-card">
          <table className="w-full min-w-[56rem] text-left text-[0.9rem]">
            <thead className="bg-ivory text-[0.72rem] uppercase tracking-[0.14em] text-ink-muted">
              <tr>{["Client", "Contrat", "Produit", "Compagnie", "Effet", "Échéance", "Cotisation"].map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id} className="transition hover:bg-ivory-soft">
                  <td className="px-4 py-3"><Link href={`/espace-pro/crm/clients/${encodeURIComponent(r.client_id)}`} className="font-semibold text-night underline-offset-4 hover:underline">{r.client_name}</Link><span className="block text-[0.78rem] text-ink-muted">{r.client_id}</span></td>
                  <td className="px-4 py-3 text-ink-soft">{r.id}{!r.in_last_import && <span className="block text-[0.78rem] text-warn">Absent du dernier export</span>}</td>
                  <td className="px-4 py-3 text-ink-soft">{r.product}<span className="block text-[0.78rem] text-ink-muted">{r.branch}</span></td>
                  <td className="px-4 py-3 text-ink-muted">{r.company}</td>
                  <td className="px-4 py-3 text-ink-muted">{isoToFr(r.effect_date)}</td>
                  <td className="px-4 py-3 text-ink-soft">{isoToFr(r.due_date) || "—"}</td>
                  <td className="px-4 py-3 text-ink-soft">{eur(r.annual_premium)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
