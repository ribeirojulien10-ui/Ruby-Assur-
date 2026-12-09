import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";
import { BookingButton } from "@/components/BookingEmbed";
import { FAQ } from "@/components/FAQ";
import { CutStory } from "@/components/home/v3/CutStory";
import { FacetIndex } from "@/components/home/v3/FacetIndex";
import { HeroRuby } from "@/components/home/v3/HeroRuby";
import { RubyChoreography } from "@/components/home/v3/RubyChoreography";
import { RubyStage } from "@/components/ruby/RubyStage";
import { RubyStill } from "@/components/ruby/RubyStill";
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

      {/* Fond grenat fixe, puis le rubis 3D (fixe lui aussi) : le contenu défile par-dessus. */}
      <div aria-hidden="true" className="ruby-night grain pointer-events-none fixed inset-0 -z-10" />
      <RubyStage />
      <RubyChoreography />

      <HeroRuby phone={phone} />

      {/* ───────── Les assurances : chaque ligne est une facette ───────── */}
      <section
        id="assurances"
        aria-labelledby="protect-title"
        data-ruby-state='{"m":{"x":0.74,"y":0.64,"scale":0.3,"tilt":0.7,"crust":1,"polish":1,"opacity":1},"d":{"x":0.6,"y":0.02,"scale":0.82,"tilt":0.6,"crust":1,"polish":1,"opacity":1}}'
        className="on-dark relative z-10 py-section text-white"
      >
        <div className="mx-auto w-full max-w-page px-gutter">
          <div className="lg:max-w-[46rem]">
            <p className="eyebrow">Ce que nous assurons</p>
            <h2 id="protect-title" data-split className="display mt-4 max-w-[12ch] text-display-xl">
              <span className="line-mask"><span>Que voulez-vous</span></span>
              <span className="line-mask"><span>protéger ?</span></span>
            </h2>
            <p className="mt-6 max-w-md text-[1.05rem] leading-relaxed text-white/70">
              Tous profils acceptés, même les situations complexes. Chaque page détaille les garanties et les pièces à préparer.
            </p>
            <div className="mt-10">
              <FacetIndex particuliers={particulierProducts} pros={proProducts} />
            </div>
          </div>
        </div>
      </section>

      <CutStory />

      {/* ───────── Julien : la loupe s'ouvre sur une zone claire ───────── */}
      <section
        aria-labelledby="julien-title"
        data-reveal="circle"
        data-ruby-state='{"m":{"opacity":0}}'
        className="relative z-10 bg-stone py-section text-night"
      >
        <div className="mx-auto grid w-full max-w-page gap-12 px-gutter lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7 lg:order-2">
            <p className="eyebrow">Votre interlocuteur</p>
            <h2 id="julien-title" data-split className="display mt-4 text-[clamp(3rem,1.2rem+8vw,7.5rem)] leading-[0.88] tracking-[-0.045em]">
              <span className="line-mask"><span>Julien Ribeiro,</span></span>
              <span className="line-mask"><span className="text-ruby">votre courtier.</span></span>
            </h2>
            <p className="mt-7 max-w-xl text-lead text-ink-soft">
              Ruby Assur&apos; est une société de courtage et d&apos;intermédiation en assurances indépendante, dans l&apos;Aisne. L&apos;objectif est
              simple : vous aider à comprendre vos besoins, poser les bonnes questions et avancer avec un conseil clair et personnalisé.
            </p>
            <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap sm:items-center">
              <a href={`tel:${phone}`} className="btn-night">
                <Phone className="h-4 w-4" aria-hidden="true" /> Appeler Julien, {fmtPhone(phone)}
              </a>
              <BookingButton label="Prendre rendez-vous" />
            </div>
          </div>

          <div className="lg:col-span-5 lg:order-1">
            {/* Emplacement de la photographie de Julien (à fournir) : jamais de photo fictive. */}
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[24rem] overflow-hidden rounded-[2rem] bg-night lg:max-w-none">
              <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(80%_60%_at_70%_20%,rgb(200_20_60/0.35),transparent_70%)]" />
              <span aria-hidden="true" className="display display-tight absolute -bottom-[0.18em] -left-[0.04em] text-[13rem] leading-none text-white/[0.08] sm:text-[16rem]">
                JR
              </span>
              <RubyStill variant="side" stillOnly={false} className="absolute right-[-12%] top-[6%] w-[70%] rotate-[-8deg]" />
            </div>
          </div>

          <dl className="grid border-t border-night/15 sm:grid-cols-2 lg:col-span-12 lg:grid-cols-4">
            {principles.map((p, i) => (
              <div key={p.title} className="border-b border-night/15 py-6 sm:pr-8 lg:border-b-0 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0">
                <dt className="flex items-baseline gap-3">
                  <span className="mono text-[0.75rem] text-ruby-ink">{String(i + 1).padStart(2, "0")}</span>
                  <span className="display text-[1.6rem] leading-none">{p.title}</span>
                </dt>
                <dd className="mt-3 text-[1rem] leading-7 text-ink-muted">{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────── Certificat : la confiance par les faits officiels ───────── */}
      <section
        aria-labelledby="trust-title"
        data-ruby-state='{"m":{"x":0.62,"y":0.76,"scale":0.34,"tilt":0.5,"opacity":1},"d":{"opacity":0}}'
        className="on-dark relative z-10 py-section text-white"
      >
        <div className="relative mx-auto grid w-full max-w-page grid-cols-[minmax(0,1fr)] gap-12 px-gutter lg:grid-cols-12 lg:items-center lg:gap-16">
          <div className="lg:col-span-5">
            <p className="eyebrow">Transparence</p>
            <h2 id="trust-title" data-split className="display mt-4 text-display-xl">
              <span className="line-mask"><span>Vérifiez</span></span>
              <span className="line-mask"><span>par vous-même.</span></span>
            </h2>
            <p className="mt-6 max-w-md text-[1.05rem] leading-relaxed text-white/70">
              Une pierre précieuse s&apos;accompagne d&apos;un certificat. Un courtier, d&apos;une immatriculation à l&apos;ORIAS : celle de Ruby Assur&apos; se
              contrôle en une minute sur le registre officiel.
            </p>
            <a href="https://www.orias.fr" target="_blank" rel="noopener noreferrer" className="btn-outline mt-8">
              Consulter le registre ORIAS <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          {/* Le certificat : un document, pas une carte marketing */}
          <div className="lg:col-span-7">
            <div className="certificate relative overflow-hidden rounded-[1.25rem] bg-paper p-1.5 text-ink shadow-glow">
              <div className="relative rounded-[1rem] border border-ruby/25 p-6 sm:p-9">
                <div aria-hidden="true" className="guilloche pointer-events-none absolute inset-0 rounded-[1rem] opacity-60" />
                <div className="relative flex items-start justify-between gap-6 border-b border-line pb-5">
                  <div>
                    <p className="mono text-[0.75rem] text-ink-muted">Fiche d&apos;immatriculation</p>
                    <p className="display mt-2 text-[2rem] leading-none">Ruby Assur&apos;</p>
                  </div>
                  <RubyStill variant="cut" stillOnly={false} sizes="7rem" className="-mr-3 -mt-4 w-24 shrink-0 sm:w-28" />
                </div>
                <dl className="relative divide-y divide-line">
                  {record.map((r) => (
                    <div key={r.k} className="grid gap-1 py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                      <dt className="mono text-[0.75rem] uppercase tracking-normal text-ink-muted">{r.k}</dt>
                      <dd className="text-[1rem] font-semibold">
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
                <p className="relative mt-4 text-[0.9rem] text-ink-muted">
                  Une réclamation ?{" "}
                  <Link href="/reclamations" className="font-semibold text-night underline underline-offset-4">
                    La procédure est publique
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-12">
            <p className="mono text-[0.75rem] text-white/50">Compagnies comparées</p>
            <div className="mt-5 overflow-hidden border-y border-white/10 py-5 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
              <ul className="marquee gap-12 pr-12">
                {[...partners, ...partners].map((name, i) => (
                  <li key={`${name}-${i}`} aria-hidden={i >= partners.length ? "true" : undefined} className="display shrink-0 text-[clamp(1.8rem,1.2rem+2.4vw,3.2rem)] leading-none text-white/75">
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section aria-labelledby="faq-title" data-reveal="circle" data-ruby-state='{"m":{"opacity":0}}' className="relative z-10 bg-stone py-section text-night">
        <div className="mx-auto grid w-full max-w-page gap-10 px-gutter lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <p className="eyebrow">Questions fréquentes</p>
            <h2 id="faq-title" className="display mt-4 text-display-lg">
              Les questions qu&apos;on nous pose le plus.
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

      {/* ───────── Fin : la pierre revient au centre ───────── */}
      <section
        aria-labelledby="final-title"
        data-ruby-touch
        data-ruby-state='{"m":{"x":0,"y":0.52,"scale":0.62,"tilt":0.55,"crust":1,"polish":1,"opacity":1},"d":{"x":0,"y":0.4,"scale":0.8,"tilt":0.55,"crust":1,"polish":1,"opacity":1}}'
        className="on-dark relative z-10 flex min-h-[100svh] flex-col justify-end text-white"
      >
        <div aria-hidden="true" className="ruby-static-only pointer-events-none absolute inset-x-0 top-[8%] flex justify-center">
          <RubyStill variant="cut" stillOnly={false} className="w-[min(70vw,24rem)]" />
        </div>
        <div className="mx-auto w-full max-w-page px-gutter pb-16 pt-[44svh] text-center lg:pb-24">
          <h2 id="final-title" data-split className="display display-tight mx-auto max-w-[12ch] text-[clamp(3rem,1rem+9vw,8rem)] leading-[0.86] tracking-[-0.05em]">
            <span className="line-mask"><span>Parlons de votre</span></span>
            <span className="line-mask"><span className="text-ruby-light">situation.</span></span>
          </h2>
          <p className="mx-auto mt-6 max-w-md text-[1.05rem] leading-relaxed text-white/70">
            Décrivez votre besoin en quelques minutes : devis gratuit et sans engagement, réponse sous 24 h.
          </p>
          <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap sm:justify-center">
            <Link href="/contact" className="btn-primary min-h-[3.25rem] px-7">
              Demander un devis <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a href={`tel:${phone}`} className="btn-outline min-h-[3.25rem]">
              <Phone className="h-4 w-4" aria-hidden="true" /> {fmtPhone(phone)}
            </a>
            <BookingButton label="Prendre rendez-vous" />
          </div>
        </div>
      </section>
    </>
  );
}
