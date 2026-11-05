"use client";

import { useActionState } from "react";
import { loginAction, verifyCodeAction } from "@/app/espace-pro/actions";

export function LoginForm() {
  const [state, action, pending] = useActionState(loginAction, undefined);
  const [codeState, codeAction, codePending] = useActionState(verifyCodeAction, undefined);

  if (state?.step === "code" || codeState?.step === "code") {
    return (
      <form action={codeAction} className="mt-6 space-y-4">
        <div>
          <label htmlFor="code" className="mb-1.5 block text-[0.85rem] font-semibold text-night">Code de l&apos;application d&apos;authentification</label>
          <input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" autoFocus required className="field" />
          <p className="mt-1.5 text-[0.8rem] text-ink-muted">6 chiffres. En cas de perte du téléphone, saisissez un code de secours.</p>
        </div>
        {codeState?.error && <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-[0.88rem] text-danger">{codeState.error}</p>}
        <button type="submit" disabled={codePending} className="btn-primary w-full">{codePending ? "Vérification…" : "Valider"}</button>
      </form>
    );
  }

  return (
    <form action={action} className="mt-6 space-y-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-[0.85rem] font-semibold text-night">Adresse e-mail</label>
        <input id="email" name="email" type="email" autoComplete="username" required className="field" />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-[0.85rem] font-semibold text-night">Mot de passe</label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className="field" />
      </div>
      {state?.error && <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-[0.88rem] text-danger">{state.error}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full">{pending ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}
