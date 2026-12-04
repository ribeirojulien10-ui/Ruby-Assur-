"use client";

import { useActionState } from "react";
import { Upload } from "lucide-react";
import { importExportAction, type ImportState } from "@/app/espace-pro/crm-actions";

export function CrmImportForm() {
  const [state, action, pending] = useActionState<ImportState, FormData>(importExportAction, undefined);
  return (
    <form action={action} className="mt-6 space-y-4 rounded-lg bg-white p-6 shadow-card">
      <label className="block text-[0.9rem] font-semibold text-night">
        Export Excel du portefeuille (.xlsx ou .xlsm)
        <input type="file" name="file" accept=".xlsx,.xlsm" required className="field mt-2" />
      </label>
      <button className="btn-primary" disabled={pending}>
        <Upload className="h-4 w-4" aria-hidden="true" /> {pending ? "Import en cours…" : "Importer"}
      </button>
      <div aria-live="polite">
        {state?.error && <p role="alert" className="rounded-md bg-danger-soft px-4 py-3 text-[0.92rem] text-danger">{state.error}</p>}
        {state?.result && (
          <div className="rounded-md bg-ok-soft px-4 py-3 text-[0.92rem] text-ok">
            <p className="font-semibold">Import terminé ({state.fileName})</p>
            <ul className="mt-1 list-disc pl-5">
              <li>{state.result.rowsRead} contrats lus{state.result.rowsSkipped ? `, ${state.result.rowsSkipped} lignes ignorées (numéro manquant)` : ""}</li>
              <li>{state.result.contractsNew} nouveaux contrats, {state.result.contractsUpdated} mis à jour</li>
              <li>{state.result.clientsNew} nouveaux clients</li>
              {state.result.contractsMissing > 0 && <li>{state.result.contractsMissing} contrats connus mais absents de cet export (conservés, signalés)</li>}
            </ul>
          </div>
        )}
      </div>
    </form>
  );
}
