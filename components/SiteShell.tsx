import { Analytics } from "@vercel/analytics/react";
import { AdventNewsletter } from "@/components/AdventNewsletter";
import { ContactDock } from "@/components/ContactDock";
import { Footer } from "@/components/Footer";
import { GoogleTag } from "@/components/GoogleTag";
import { Header } from "@/components/Header";
import { JsonLd } from "@/components/JsonLd";
import { DEMO_MODE } from "@/lib/demo";

/** Coquille du site PUBLIC. Le portail documentaire n'utilise pas cette coquille (ni suivi, ni assistant). */
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#contenu"
        className="sr-only z-[100] rounded-md bg-night px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Aller au contenu
      </a>
      <JsonLd />
      {/* v2 : l'Avent est un bandeau fin au-dessus de l'en-tête (plus de modale plein écran). */}
      <AdventNewsletter />
      <Header />
      <main id="contenu">{children}</main>
      <Footer />
      {/* Réserve sous le pied de page pour la barre de contact mobile (rien n'est jamais caché dessous). */}
      <div aria-hidden="true" className="h-[calc(4.5rem+env(safe-area-inset-bottom))] bg-night-950 lg:hidden" />
      {/* v2 : une seule barre de contact remplace la bulle d'assistant et le bouton WhatsApp. */}
      <ContactDock />
      {/* PRÉVERSION : pas de mesure d'audience sur la démonstration. */}
      {!DEMO_MODE && <Analytics />}
      <GoogleTag />
    </>
  );
}
