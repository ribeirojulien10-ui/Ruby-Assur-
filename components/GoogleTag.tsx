"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { ADS_ID, CONSENT_KEY, OPEN_CONSENT_EVENT } from "@/lib/ads";
import { DEMO_MODE } from "@/lib/demo";

type Choice = "granted" | "denied" | null;

function readChoice(): Choice {
  try {
    const v = window.localStorage.getItem(CONSENT_KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

// Supprime les cookies Google (publicité / mesure) déposés si l'internaute retire son accord.
function clearGoogleCookies() {
  const names = document.cookie.split(";").map((c) => c.split("=")[0].trim());
  const host = window.location.hostname;
  const domains = [host, `.${host}`, `.${host.split(".").slice(-2).join(".")}`];
  names
    .filter((n) => /^(_gcl|_ga|_gac|_gid|IDE|test_cookie)/.test(n))
    .forEach((n) =>
      domains.forEach((d) => {
        document.cookie = `${n}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${d}`;
      }),
    );
}

/**
 * Balise Google Ads soumise au consentement (CNIL) :
 *  - AUCUN script Google n'est chargé tant que l'internaute n'a pas accepté ;
 *  - « Refuser » est aussi simple et visible que « Accepter » ;
 *  - le choix est modifiable à tout moment (lien « Gérer les cookies » du pied de page).
 */
export function GoogleTag() {
  const [choice, setChoice] = useState<Choice>(null);
  const [ready, setReady] = useState(false);
  // Le bandeau est rendu dès le HTML serveur (premier affichage immédiat) ; un script en <head>
  // le masque en CSS si un choix est déjà enregistré, puis l'état React prend le relais.
  const [open, setOpen] = useState(true);

  useEffect(() => {
    const c = readChoice();
    setChoice(c);
    setOpen(c === null);
    setReady(true);
    delete document.documentElement.dataset.consentSet;
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  // Un seul élément flottant à la fois : la barre de contact se retire tant que le bandeau est ouvert.
  useEffect(() => {
    const root = document.documentElement;
    if (ready && open) root.dataset.consentOpen = "true";
    else delete root.dataset.consentOpen;
    return () => {
      delete root.dataset.consentOpen;
    };
  }, [ready, open]);

  function decide(value: "granted" | "denied") {
    const previous = choice;
    try {
      window.localStorage.setItem(CONSENT_KEY, value);
    } catch {
      /* stockage indisponible : le choix vaut pour la session */
    }
    setChoice(value);
    setOpen(false);
    if (value === "denied" && previous === "granted") {
      clearGoogleCookies();
      window.location.reload(); // décharge la balise déjà chargée
    }
  }

  return (
    <>
      {/* PRÉVERSION : la balise publicitaire n'est jamais chargée en démonstration. */}
      {!DEMO_MODE && ready && choice === "granted" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ADS_ID}`} strategy="afterInteractive" />
          <Script id="google-ads-tag" strategy="afterInteractive">{`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('js', new Date());
            gtag('config', '${ADS_ID}');
          `}</Script>
        </>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Gestion des cookies"
          className="consent fixed inset-x-2 bottom-2 z-[70] mx-auto max-w-[26rem] rounded-lg bg-night-950 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-5 text-white shadow-lift ring-1 ring-white/10 sm:inset-x-auto sm:left-5 sm:bottom-5"
        >
          <p className="text-[0.95rem] font-semibold">Cookies publicitaires</p>
          <p className="mt-1.5 text-[0.84rem] leading-[1.45] text-white/75">
            Avec votre accord, Google Ads mesure l&apos;efficacité de nos annonces. La mesure d&apos;audience du site, elle, ne dépose aucun cookie.{" "}
            <a href="/politique-confidentialite" className="underline underline-offset-2">
              En savoir plus
            </a>
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <button type="button" onClick={() => decide("denied")} className="btn btn-sm border border-white/35 text-white hover:bg-white hover:text-night">
              Refuser
            </button>
            <button type="button" onClick={() => decide("granted")} className="btn btn-sm bg-white text-night hover:bg-stone">
              Accepter
            </button>
          </div>
        </div>
      )}
    </>
  );
}
