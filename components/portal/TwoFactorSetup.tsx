"use client";

import { useActionState } from "react";
import { confirmTwoFactorAction, startTwoFactorAction } from "@/app/espace-pro/securite/actions";

export function TwoFactorSetup() {
  const [start, startAction, starting] = useActionState(startTwoFactorAction, undefined);
  const [confirm, confirmAction, confirming] = useActionState(confirmTwoFactorAction, undefined);

  if (!start?.qr) {
    return (
      <form action={startAction} className="mt-6 space-y-4">
        <p className="text-[0.9rem] text-ink-soft">
          Vous aurez besoin d&apos;une application d&apos;authentification sur votre téléphone (Google Authenticator,
          Microsoft Authenticator, 1Password, Authy…).
        </p>
        <div>
          <label htmlFor="password" className="mb-1.5 block text-[0.85rem] font-semibold text-night">Confirmez votre mot de passe</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
        </div>
        {start?.error && <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-[0.88rem] text-danger">{start.error}</p>}
        <button type="submit" disabled={starting} className="btn-primary w-full">{starting ? "Préparation…" : "Commencer"}</button>
      </form>
    );
  }

  return (
    <div className="mt-6 space-y-5">
      <ol className="list-decimal space-y-2 pl-5 text-[0.9rem] text-ink-soft">
        <li>Scannez ce QR code avec votre application d&apos;authentification.</li>
        <li>Conservez les codes de secours ci-dessous dans un endroit sûr (gestionnaire de mots de passe) : ils ne seront plus affichés.</li>
        <li>Saisissez le code à 6 chiffres affiché par l&apos;application pour terminer.</li>
      </ol>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={start.qr} alt="QR code à scanner avec l'application d'authentification" width={220} height={220} className="mx-auto rounded-md border border-line" />
      {start.secret && (
        <p className="break-all text-center text-[0.8rem] text-ink-muted">
          Impossible de scanner ? Clé de saisie manuelle : <span className="font-mono text-night">{start.secret}</span>
        </p>
      )}
      <div className="rounded-md bg-ivory p-3">
        <p className="text-[0.8rem] font-semibold text-night">Codes de secours (usage unique)</p>
        <ul className="mt-2 grid grid-cols-2 gap-1 font-mono text-[0.82rem] text-ink">
          {start.backupCodes?.map((c) => <li key={c}>{c}</li>)}
        </ul>
      </div>
      <form action={confirmAction} className="space-y-3">
        <label htmlFor="code" className="block text-[0.85rem] font-semibold text-night">Code à 6 chiffres</label>
        <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,7}" required className="field" />
        {confirm?.error && <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-[0.88rem] text-danger">{confirm.error}</p>}
        <button type="submit" disabled={confirming} className="btn-primary w-full">{confirming ? "Vérification…" : "Activer la double authentification"}</button>
      </form>
    </div>
  );
}
