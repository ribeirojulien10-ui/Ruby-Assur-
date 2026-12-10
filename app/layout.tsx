import { CONSENT_KEY } from "@/lib/ads";
import type { Metadata, Viewport } from "next";
import { Fraunces, Geist, Geist_Mono } from "next/font/google";
import { DEMO_MODE } from "@/lib/demo";
import "./globals.css";

// Titres : Fraunces (axe optique, italique pour le mot humain) — Texte : Geist — Données réglementaires : Geist Mono.
const display = Fraunces({ subsets: ["latin"], variable: "--font-display", axes: ["opsz"], style: ["normal", "italic"], display: "swap" });
const body = Geist({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL("https://rubyassur.fr"),
  title: { default: "Ruby Assur' — Courtier en assurances dans l'Aisne", template: "%s | Ruby Assur'" },
  description: "Ruby Assur', courtier en assurances indépendant, ORIAS 24007878. Assurance auto, habitation, mutuelle, RC Pro, décennale. Devis gratuit et sans engagement.",
  openGraph: {
    type: "website",
    locale: "fr_FR",
    url: "https://rubyassur.fr",
    siteName: "Ruby Assur'",
    title: "Ruby Assur' — Courtier en assurances dans l'Aisne",
    description: "Ruby Assur', courtier en assurances indépendant, ORIAS 24007878. Assurance auto, habitation, mutuelle, RC Pro, décennale. Devis gratuit et sans engagement.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ruby Assur' — Courtier en assurances dans l'Aisne",
    description: "Ruby Assur', courtier en assurances indépendant, ORIAS 24007878. Devis gratuit et sans engagement.",
  },
  // PRÉVERSION : jamais indexée.
  ...(DEMO_MODE ? { robots: { index: false, follow: false } } : {}),
};

export const viewport: Viewport = {
  themeColor: "#0C2A33",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // Mise en page racine volontairement MINIMALE : le site public (en-tête, pied de page, suivi publicitaire…)
  // vit dans app/(site)/layout.tsx ; le portail documentaire (app/espace-pro, app/documents) n'en hérite pas.
  return (
    <html lang="fr" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Marque la page « JavaScript actif » avant le premier rendu : seules les entrées animées en dépendent. */}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add('js');try{var c=localStorage.getItem(${JSON.stringify(CONSENT_KEY)});if(c==='granted'||c==='denied')document.documentElement.dataset.consentSet='1'}catch(e){}` }} />
      </head>
      <body className="font-body">{children}</body>
    </html>
  );
}
