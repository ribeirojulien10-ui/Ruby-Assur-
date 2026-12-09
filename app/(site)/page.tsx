import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";
import { BookingButton } from "@/components/BookingEmbed";
import { CtaBand } from "@/components/CtaBand";
import { FAQ } from "@/components/FAQ";
import { Gem } from "@/components/Gem";
import { HeroVault } from "@/components/home/HeroVault";
import { ProductIndex } from "@/components/home/ProductIndex";
import { VaultStory } from "@/components/home/VaultStory";
import { getProductsByAudience } from "@/lib/products";
import { legalInfo } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

const toItem = (p: { slug: string; name: string; tagline: string }) => ({ slug: p.slug, name: p.name, tagline: p.tagline });
const particulierProducts = getProductsByAudience("particulier").map(toItem);
const proProducts = getProductsByAudience("pro").map(toItem);

const phone = process.env.NEXT_PUBLIC_PHONE ?? "0671551931";
const fmtPhone = (p: string) => p.replace(/(\d{2})(?=\d)/g, "$1 ").trim();

const homeFaq = [
  { question: "Qu'est-ce qu'un courtier en assurances ?", answer: "Un courtier est un intermédiaire indépendant qui compare les offres de plusieurs compagnies d'assurance pour trouver la meilleure solution adaptée à votre profil. Contrairement à un agent exclusif, il n'est lié à aucune compagnie." },
  { question: "Est-ce payant de passer par Ruby Assur' ?", answer: "Non. Le recours à un courtier est totalement gratuit pour vous. Ruby Assur' est rémunéré par les compagnies d'assurance sous forme de commissions, sans surcoût pour le client." },
  { question: "Combien de temps faut-il pour obtenir un devis ?", answer: "En général, Ruby Assur' vous revient sous 24 à 48 heures après réception de votre demande. Pour certains produits simples (auto, habitation), une réponse peut être apportée le jour même." },
  { question: "Puis-je changer d'assureur en cours de contrat ?", answer: "Oui, dans la plupart des cas. La loi Hamon (auto, habitation) et la loi Lemoine (emprunteur) permettent de résilier et changer à tout moment après un an de contrat. Ruby Assur' gère les démarches à votre place." },
  { question: "Ruby Assur' intervient-il uniquement dans l'Aisne ?", answer: "Non. Ruby Assur' accompagne des clients dans toute la France grâce aux échanges par téléphone, email et visioconférence." },
  { question: "Que se passe-t-il en cas de sinistre ?", answer: "Ruby Assur' vous accompagne dans la déclaration et le suivi du sinistre auprès de votre assureur. Avoir un courtier à vos côtés simplifie considérablement les démarches." },
];

// Texte strictement identique aux réponses affichées dans le composant FAQ.
const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: homeFaq.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

/** Les quatre engagements déjà affichés sur le site (aucune promesse nouvelle). */
const principles = [
  { title: "Indépendant", text: "Aucune compagnie imposée. Ruby Assur' compare librement le marché pour vous." },
  { title: "Multi-offres", text: "Comparaison réelle de plusieurs assureurs pour vous obtenir le meilleur rapport qualité/prix." },
  { title: "Humain", text: "Un vrai interlocuteur, joignable, qui vous connaît et vous accompagne dans la durée." },
  { title: "Simple", text: "Les démarches administratives sont prises en charge. Vous choisissez, on s'occupe du reste." },
];

/** Compagnies comparées : liste existante du site, en mots-symboles (aucun logo, aucun partenariat suggéré). */
const partners = ["AXA", "Generali", "Swiss Life", "CMAM", "Wakam", "Fidelidad", "April", "Solly Azar", "Zéphir"];

/** Fiche d'immatriculation : uniquement des informations officielles déjà publiées dans les mentions légales. */
const record = [
  { k: "Immatriculation ORIAS", v: `n° ${legalInfo.orias}`, href: "https://www.orias.fr" },
  { k: "Statut", v: legalInfo.status },
  { k: "Société", v: `${legalInfo.legalForm} ${legalInfo.name}` },
  { k: "SIREN", v: legalInfo.siren },
  { k: "Registre", v: `RCS ${legalInfo.rcs}` },
];

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <HeroVault phone={phone} />

      {/* ───────── Les assurances : la section « entre sous la voûte » ───────── */}
      <section aria-labelledby="protect-title" className="arch-top bg-paper [--arch-from:#13264A]">
        <div className="mx-auto w-full max-w-page px-gutter pb-section pt-16 sm:pt-24">
          <div className="max-w-2xl">
            <p className="eyebrow">Nos assurances</p>
            <h2 id="protect-title" className="display mt-4 text-display-lg text-night">
              Que voulez-vous protéger ?
            </h2>
            <p className="mt-5 max-w-xl text-lead text-ink-soft">
              Tous profils acceptés, même les situations complexes. Choisissez votre cas : chaque page détaille les garanties et les pièces à
              préparer.
            </p>
          </div>
          <div className="mt-10">
            <ProductIndex particuliers={particulierProducts} pros={proProducts} />
          </div>
        </div>
      </section>

      <VaultStory />

      {/* ───────── Julien : la dimension humaine ───────── */}
      <section aria-labelledby="julien-title" className="section bg-paper">
        <div className="mx-auto grid w-full max-w-page items-center gap-12 px-gutter lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            {/* Emplacement de la photographie de Julien (à fournir) : cadre en arche, jamais de photo fictive. */}
            <div className="relative mx-auto w-full max-w-[22rem] lg:max-w-none">
            <div className="on-dark relative aspect-[4/5] w-full overflow-hidden rounded-t-[999px] rounded-b-md bg-night">
              <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(70%_50%_at_50%_100%,rgb(161_29_51/0.35),transparent_70%)]" />
              <div aria-hidden="true" className="absolute inset-3 rounded-t-[999px] rounded-b-sm border border-brass/35" />
              <div aria-hidden="true" className="absolute inset-7 rounded-t-[999px] rounded-b-sm border border-dashed border-brass/15" />
              <div aria-hidden="true" className="absolute inset-0 grid place-items-center">
                <span className="display text-[7.5rem] leading-none text-brass-light/90 sm:text-[9rem]">JR</span>
              </div>
            </div>
              <Gem className="absolute left-1/2 top-0 h-9 w-9 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_6px_14px_rgba(161,29,51,0.5)]" />
            </div>
          </div>

          <div className="lg:col-span-7">
            <p className="eyebrow">Votre interlocuteur</p>
            <h2 id="julien-title" className="display mt-4 text-display-lg text-night">
              Julien Ribeiro, votre courtier.
            </h2>
            <p className="mt-6 max-w-xl text-lead text-ink-soft">
              Ruby Assur&apos; est une société de courtage et d&apos;intermédiation en assurances indépendante, dans l&apos;Aisne. L&apos;objectif est
              simple : vous aider à comprendre vos besoins, poser les bonnes questions et avancer avec un conseil clair et personnalisé.
            </p>

            <dl className="mt-10 grid gap-x-10 sm:grid-cols-2">
              {principles.map((p) => (
                <div key={p.title} className="border-t border-night/15 py-5">
                  <dt className="display text-[1.4rem] text-night">{p.title}</dt>
                  <dd className="mt-1.5 text-[1rem] leading-7 text-ink-muted">{p.text}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap sm:items-center">
              <a href={`tel:${phone}`} className="btn-night">
                <Phone className="h-4 w-4" aria-hidden="true" /> Appeler Julien, {fmtPhone(phone)}
              </a>
              <BookingButton label="Prendre rendez-vous" />
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Vérifiable : la confiance par les faits officiels ───────── */}
      <section aria-labelledby="trust-title" className="on-dark section relative overflow-hidden bg-night text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-[40%] left-1/2 h-[42rem] w-[42rem] -translate-x-1/2 rounded-t-full border border-brass/10" />
        <div className="relative mx-auto grid w-full max-w-page gap-12 px-gutter lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-5">
            <p className="eyebrow">Transparence</p>
            <h2 id="trust-title" className="display mt-4 text-display-lg text-white">
              Vérifiez par vous-même.
            </h2>
            <p className="mt-6 max-w-md text-lead text-white/75">
              Un courtier doit être immatriculé à l&apos;ORIAS. Ruby Assur&apos; l&apos;est, et vous pouvez le contrôler en une minute sur le registre
              officiel.
            </p>
            <a href="https://www.orias.fr" target="_blank" rel="noopener noreferrer" className="btn-outline mt-8">
              Consulter le registre ORIAS <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          {/* La fiche : un document, pas une carte marketing */}
          <div className="lg:col-span-7">
            <div className="relative rounded-md bg-paper p-6 text-ink shadow-lift sm:p-9">
              <div className="flex items-start justify-between gap-6 border-b border-line pb-5">
                <div>
                  <p className="text-[0.9rem] font-medium text-ink-muted">Fiche d&apos;immatriculation</p>
                  <p className="display mt-1 text-[1.75rem] leading-tight text-night">Ruby Assur&apos;</p>
                </div>
                <span className="relative grid h-16 w-16 shrink-0 place-items-center rounded-full bg-ruby shadow-gem" aria-hidden="true">
                  <span className="absolute inset-1.5 rounded-full border border-white/35" />
                  <Gem className="h-7 w-7 brightness-125" />
                </span>
              </div>
              <dl className="divide-y divide-line">
                {record.map((r) => (
                  <div key={r.k} className="grid gap-1 py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                    <dt className="text-[0.9rem] text-ink-muted">{r.k}</dt>
                    <dd className="text-[1rem] font-semibold text-night">
                      {r.href ? (
                        <a href={r.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 underline decoration-ruby/40 decoration-1 underline-offset-4 hover:decoration-ruby">
                          {r.v} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        r.v
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-[0.9rem] text-ink-muted">
                Une réclamation ?{" "}
                <Link href="/reclamations" className="font-semibold text-night underline underline-offset-4">
                  La procédure est publique
                </Link>
                .
              </p>
            </div>
          </div>

          <div className="lg:col-span-12">
            <p className="text-[0.95rem] text-white/65">Compagnies comparées</p>
            <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/10 pt-6">
              {partners.map((name) => (
                <li key={name} className="display text-[1.35rem] text-white/70 sm:text-[1.6rem]">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section aria-labelledby="faq-title" className="section bg-stone">
        <div className="mx-auto grid w-full max-w-page gap-10 px-gutter lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">Questions fréquentes</p>
            <h2 id="faq-title" className="display mt-4 text-display-md text-night">
              Les réponses aux questions qu&apos;on nous pose le plus.
            </h2>
            <Link href="/contact" className="link-arrow mt-6">
              Poser la vôtre <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="lg:col-span-8">
            <FAQ items={homeFaq} />
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
