import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-guard";
import { defaultContext } from "@/lib/portal/context";
import { getClientDetail } from "@/lib/crm/service";
import { isoToFr } from "@/lib/crm/normalize";
import { PortalError } from "@/lib/portal/types";
import { saveContactAction, saveContractAction } from "@/app/espace-pro/crm-actions";

export const metadata: Metadata = { title: "Fiche client" };
type SP = Record<string, string | string[] | undefined>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function ClientPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<SP> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  let d;
  try {
    d = await getClientDetail(await defaultContext(), admin, decodeURIComponent(id));
  } catch (e) {
    if (e instanceof PortalError && e.code === "not_found") notFound();
    throw e;
  }
  const { client: c } = d;
  const ok = one(sp.ok), err = one(sp.erreur);

  return (
    <>
      <Link href="/espace-pro/crm" className="text-[0.9rem] text-ink-muted underline-offset-4 hover:underline">← Retour au CRM</Link>
      <p className="eyebrow mt-4">Client {c.id}</p>
      <h1 className="display mt-3 text-display-md text-night">{c.full_name}</h1>
      <p className="mt-1 text-[0.85rem] text-ink-muted">Source : {c.source}</p>
      {d.sameName.length > 0 && (
        <p className="mt-3 rounded-md bg-warn-soft px-4 py-3 text-[0.9rem] text-warn">
          Même nom que {d.sameName.map((s, i) => <span key={s.id}>{i > 0 && ", "}<Link className="underline" href={`/espace-pro/crm/clients/${encodeURIComponent(s.id)}`}>{s.id}</Link></span>)} : doublon possible, à vérifier.
        </p>
      )}
      <div aria-live="polite">
        {ok && <p className="mt-3 rounded-md bg-ok-soft px-4 py-3 text-[0.9rem] text-ok">{ok}</p>}
        {err && <p role="alert" className="mt-3 rounded-md bg-danger-soft px-4 py-3 text-[0.9rem] text-danger">{err}</p>}
      </div>

      <form action={saveContactAction} className="mt-6 grid gap-4 rounded-lg bg-white p-6 shadow-card sm:grid-cols-2">
        <input type="hidden" name="id" value={c.id} />
        <label className="text-[0.85rem] font-semibold text-night">Email<input name="email" type="email" defaultValue={c.email ?? ""} maxLength={200} className="field mt-1 font-normal" /></label>
        <label className="text-[0.85rem] font-semibold text-night">Téléphone<input name="phone" defaultValue={c.phone ?? ""} maxLength={30} className="field mt-1 font-normal" /></label>
        <label className="text-[0.85rem] font-semibold text-night sm:col-span-2">Adresse<input name="address" defaultValue={c.address ?? ""} maxLength={300} className="field mt-1 font-normal" /></label>
        <label className="text-[0.85rem] font-semibold text-night sm:col-span-2">Notes<textarea name="notes" defaultValue={c.notes ?? ""} maxLength={2000} rows={3} className="field mt-1 font-normal" /></label>
        <div className="sm:col-span-2"><button className="btn-primary btn-sm">Enregistrer les coordonnées</button></div>
      </form>

      <h2 className="mt-10 text-[1.1rem] font-semibold text-night">Contrats ({d.contracts.length})</h2>
      <ul className="mt-3 space-y-3">
        {d.contracts.map((k) => (
          <li key={k.id} className="rounded-lg bg-white p-5 shadow-card">
            <p className="font-semibold text-night">{k.product} <span className="font-normal text-ink-muted">· {k.id}</span></p>
            <p className="text-[0.85rem] text-ink-muted">{k.company} · {k.branch}{k.formula ? ` · ${k.formula}` : ""}{k.payment_split ? ` · ${k.payment_split}` : ""} · {k.status} · effet {isoToFr(k.effect_date)}{!k.in_last_import ? " · absent du dernier export" : ""}</p>
            <form action={saveContractAction} className="mt-3 flex flex-wrap items-end gap-3">
              <input type="hidden" name="clientId" value={c.id} />
              <input type="hidden" name="contractId" value={k.id} />
              <label className="text-[0.8rem] text-ink-muted">Prochaine échéance<input type="date" name="dueDate" defaultValue={k.due_date ?? ""} className="field mt-1" /></label>
              <label className="text-[0.8rem] text-ink-muted">Cotisation annuelle TTC (€)<input name="premium" inputMode="decimal" defaultValue={k.annual_premium ?? ""} className="field mt-1" /></label>
              <button className="btn-outline btn-sm">Enregistrer</button>
            </form>
          </li>
        ))}
      </ul>
    </>
  );
}
