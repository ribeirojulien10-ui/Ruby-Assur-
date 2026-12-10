import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Phone } from "lucide-react";
import { BookingButton } from "@/components/BookingEmbed";
import { FAQ } from "@/components/FAQ";
import { Contours } from "@/components/brand/Contours";
import { Motion } from "@/components/brand/Motion";
import { HeroPetrole } from "@/components/home/HeroPetrole";
import { ProtectIndex } from "@/components/home/ProtectIndex";
import { photo } from "@/lib/photos";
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

/** Les trois étapes déjà présentées sur le site. */
const steps = [
  { title: "Vous décrivez votre besoin", text: "En quelques minutes, via le formulaire ou par téléphone. Aucun engagement." },
  { title: "On compare pour vous", text: "Ruby Assur' analyse les offres du marché et sélectionne les meilleures options pour votre profil." },
  { title: "Vous choisissez en confiance", text: "Vous recevez un conseil clair, sans jargon, et vous décidez librement." },
];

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
  const sign = photo("signature");
  const city = photo("ville");
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <Motion />

      <HeroPetrole phone={phone} />

      {/* ───────── Les assurances : une feuille porcelaine glisse sur le héros ───────── */}
      <section id="assurances" aria-labelledby="protect-title" className="sheet bg-paper py-section text-night">
        <div className="mx-auto w-full max-w-page px-gutter">
          <div data-rv className="max-w-[44rem]">
            <p className="eyebrow">Nos assurances</p>
            <h2 id="protect-title" className="mt-5 text-display-xl">
              <span className="line-mask"><span>Que voulez-vous</span></span>
              <span className="line-mask"><span><em>protéger ?</em></span></span>
            </h2>
            <p className="mt-6 max-w-md text-[1.05rem] leading-relaxed text-ink-muted">
              Tous profils acceptés, même les situations complexes. Chaque page détaille les garanties et les pièces à préparer.
            </p>
          </div>
          <div data-rv className="mt-10">
            <ProtectIndex particuliers={particulierProducts} pros={proProducts} />
          </div>
        </div>
      </section>

      {/* ───────── La méthode : une photographie, un fil qui avance avec la lecture ───────── */}
      <section id="methode" aria-labelledby="method-title" className="relative overflow-hidden bg-stone py-section text-night">
        <Contours className="absolute -right-[30%] -top-[20%] w-[110%] lg:-right-[10%] lg:w-[60%]" stroke="#4B7766" opacity={0.16} />
        <div className="relative mx-auto grid w-full max-w-page gap-12 px-gutter lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div data-rv>
              <p className="eyebrow">Comment ça marche</p>
              <h2 id="method-title" className="mt-5 text-display-lg">
                <span className="line-mask"><span>Un courtier travaille <em>pour vous,</em></span></span>
                <span className="line-mask"><span>pas pour un assureur.</span></span>
              </h2>
            </div>
            <div data-curtain className="relative mt-10 aspect-[5/4] overflow-hidden rounded-[2rem] bg-night lg:aspect-[4/5]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={sign.src} srcSet={sign.srcSet} sizes="(min-width:1024px) 32rem, 92vw" alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover [filter:saturate(.75)]" />
              <div className="absolute inset-0 bg-gradient-to-t from-night-950/60 to-transparent" />
              <p className="absolute bottom-5 left-6 right-6 mono text-[0.72rem] uppercase tracking-[0.12em] text-white/80">Gratuit · sans engagement</p>
            </div>
          </div>

          <ol data-progress className="relative self-center lg:col-span-6 lg:col-start-7" style={{ ["--p" as string]: 0 }}>
            <span aria-hidden="true" className="absolute bottom-6 left-[1.35rem] top-6 w-px bg-night/15">
              <span className="block h-full origin-top bg-night transition-transform duration-150" style={{ transform: "scaleY(var(--p))" }} />
            </span>
            {steps.map((s, i) => (
              <li key={s.title} data-rv className="relative grid grid-cols-[2.75rem_minmax(0,1fr)] gap-6 py-7 first:pt-0 last:pb-0" style={{ transitionDelay: `${i * 80}ms` }}>
                <span className="relative z-10 grid h-11 w-11 place-items-center rounded-full bg-night font-display text-[1.15rem] italic text-white ring-[6px] ring-stone">{i + 1}</span>
                <div className="border-b border-night/10 pb-7">
                  <h3 className="text-[1.3rem] sm:text-[1.45rem]">{s.title}</h3>
                  <p className="mt-2 max-w-md text-[1rem] leading-7 text-ink-muted">{s.text}</p>
                </div>
              </li>
            ))}
            <li data-rv className="pl-[4.25rem] pt-8">
              <Link href="/contact" className="btn-primary">
                Commencer ma demande <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </li>
          </ol>
        </div>
      </section>

      {/* ───────── Julien : le pétrole revient, avec les lignes de niveau ───────── */}
      <section aria-labelledby="julien-title" className="on-dark ruby-night grain sheet overflow-hidden py-section text-white">
        <Contours className="absolute -left-[40%] top-[4%] w-[140%] lg:-left-[12%] lg:top-[-8%] lg:w-[70%]" opacity={0.22} />
        <div className="relative mx-auto grid w-full max-w-page gap-12 px-gutter lg:grid-cols-12 lg:items-center lg:gap-16">
          <div data-rv className="lg:col-span-5">
            {/* Emplacement de la photographie de Julien (à fournir) : jamais de photo fictive. */}
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[26rem] overflow-hidden rounded-[2rem] bg-[linear-gradient(160deg,#1D4E5D,#0C2A33)] shadow-[0_0_0_1px_rgb(255_255_255/.08),0_50px_90px_-40px_rgb(0_0_0/.7)] lg:max-w-none">
              <span aria-hidden="true" className="absolute -bottom-[0.22em] -left-[0.04em] font-display text-[15rem] italic leading-none text-sage/[0.14] sm:text-[18rem]">JR</span>
              <span className="mono absolute left-5 top-5 rounded-lg border border-dashed border-white/25 px-2.5 py-1.5 text-[0.68rem] uppercase tracking-[0.1em] text-white/55">Portrait à venir</span>
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-night-950/45 px-4 py-3.5 backdrop-blur-lg">
                <span><span className="block font-semibold">Julien Ribeiro</span><span className="block text-[0.82rem] text-white/60">Courtier en assurances</span></span>
                <span className="mono rounded-full bg-sage/15 px-3 py-1 text-[0.7rem] text-sage">ORIAS</span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <div data-rv>
              <p className="eyebrow">Votre interlocuteur</p>
              <h2 id="julien-title" className="mt-5 text-display-xl">
                <span className="line-mask"><span>Julien Ribeiro,</span></span>
                <span className="line-mask"><span><em>votre courtier.</em></span></span>
              </h2>
              <p className="mt-7 max-w-xl text-lead text-white/75">
                Ruby Assur&apos; est une société de courtage et d&apos;intermédiation en assurances indépendante, dans l&apos;Aisne. L&apos;objectif est
                simple : vous aider à comprendre vos besoins, poser les bonnes questions et avancer avec un conseil clair et personnalisé.
              </p>
              <div className="mt-8 grid gap-3 sm:flex sm:flex-wrap sm:items-center">
                <a href={`tel:${phone}`} className="btn-light">
                  <Phone className="h-4 w-4" aria-hidden="true" /> Appeler Julien, {fmtPhone(phone)}
                </a>
                <BookingButton label="Prendre rendez-vous" />
              </div>
            </div>
          </div>
          <dl data-rv className="grid border-t border-white/10 sm:grid-cols-2 lg:col-span-12 lg:mt-6 lg:grid-cols-4">
            {principles.map((p, i) => (
              <div key={p.title} className="border-b border-white/10 py-6 sm:pr-8 lg:border-b-0 lg:border-r lg:px-7 lg:first:pl-0 lg:last:border-r-0">
                <dt className="flex items-baseline gap-3">
                  <span className="mono text-[0.72rem] text-sage">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-[1.6rem] leading-none">{p.title}</span>
                </dt>
                <dd className="mt-3 text-[0.98rem] leading-7 text-white/65">{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────── Transparence : la confiance par les faits officiels ───────── */}
      <section aria-labelledby="trust-title" className="sheet overflow-hidden bg-paper py-section text-night">
        <div className="relative mx-auto grid w-full max-w-page grid-cols-[minmax(0,1fr)] gap-12 px-gutter lg:grid-cols-12 lg:items-center lg:gap-16">
          <div data-rv className="lg:col-span-5">
            <p className="eyebrow">Transparence</p>
            <h2 id="trust-title" className="mt-5 text-display-xl">
              <span className="line-mask"><span>Un cabinet</span></span>
              <span className="line-mask"><span><em>vérifiable.</em></span></span>
            </h2>
            <p className="mt-6 max-w-md text-[1.05rem] leading-relaxed text-ink-muted">
              Un courtier exerce sous immatriculation à l&apos;ORIAS. Celle de Ruby Assur&apos; se contrôle en une minute sur le registre officiel.
            </p>
            <a href="https://www.orias.fr" target="_blank" rel="noopener noreferrer" className="btn-outline mt-8">
              Consulter le registre ORIAS <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          {/* La fiche : un document, avec sa trame de sécurité */}
          <div data-rv className="lg:col-span-7 lg:[perspective:1600px]">
            <div className="relative overflow-hidden rounded-[1.5rem] bg-white p-1.5 shadow-[0_0_0_1px_rgb(20_61_74/.08),0_50px_90px_-50px_rgb(10_34_42/.55)] transition-transform duration-700 ease-out lg:[transform:rotateY(-5deg)_rotateX(2deg)] lg:hover:[transform:none]">
              <div className="relative overflow-hidden rounded-[1.15rem] border border-night/10 p-6 sm:p-9">
                <div aria-hidden="true" className="guilloche pointer-events-none absolute inset-0" />
                <Contours className="absolute -right-[35%] -top-[45%] w-[90%]" stroke="#143D4A" opacity={0.12} />
                <div className="relative flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b border-line pb-5">
                  <div>
                    <p className="mono text-[0.72rem] uppercase tracking-[0.1em] text-ink-muted">Fiche d&apos;immatriculation</p>
                    <p className="mt-2 whitespace-nowrap font-display text-[2.1rem] leading-none">Ruby Assur&apos;</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-ok-soft px-3 py-1 text-[0.8rem] font-medium text-ok">
                    <span className="h-1.5 w-1.5 rounded-full bg-ok" /> Immatriculé
                  </span>
                </div>
                <dl className="relative divide-y divide-line">
                  {record.map((r) => (
                    <div key={r.k} className="grid gap-1 py-3.5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                      <dt className="mono text-[0.72rem] uppercase tracking-[0.06em] text-ink-muted">{r.k}</dt>
                      <dd className="text-[1rem] font-semibold">
                        {r.href ? (
                          <a href={r.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 underline decoration-night/30 decoration-1 underline-offset-4 hover:decoration-night">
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
            <p className="mono text-[0.72rem] uppercase tracking-[0.1em] text-ink-muted">Compagnies comparées</p>
            <div className="mt-5 overflow-hidden border-y border-line py-6 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
              <ul className="marquee gap-14 pr-14">
                {[...partners, ...partners].map((name, i) => (
                  <li key={`${name}-${i}`} aria-hidden={i >= partners.length ? "true" : undefined} className="shrink-0 font-display text-[clamp(1.8rem,1.2rem+2.4vw,3.2rem)] leading-none text-night/45 transition-colors hover:text-night">
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section aria-labelledby="faq-title" className="bg-stone py-section text-night">
        <div className="mx-auto grid w-full max-w-page gap-10 px-gutter lg:grid-cols-12 lg:gap-12">
          <div data-rv className="lg:col-span-4">
            <p className="eyebrow">Questions fréquentes</p>
            <h2 id="faq-title" className="mt-5 text-display-lg">
              <span className="line-mask"><span>Vous vous</span></span>
              <span className="line-mask"><span><em>demandez sûrement…</em></span></span>
            </h2>
            <Link href="/contact" className="link-arrow mt-6">
              Poser votre question <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div data-rv className="lg:col-span-8">
            <FAQ items={homeFaq} />
          </div>
        </div>
      </section>

      {/* ───────── Fin : la ville, partout en France ───────── */}
      <section aria-labelledby="final-title" className="on-dark grain sheet relative isolate overflow-hidden bg-night-950 text-white">
        <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
          <div data-parallax="0.12" className="absolute inset-[-12%_0]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={city.src} srcSet={city.srcSet} sizes="100vw" alt="" loading="lazy" className="h-full w-full object-cover [filter:grayscale(.35)_contrast(1.05)]" />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,#081D24_0%,rgb(12_42_51/.78)_35%,rgb(20_61_74/.86)_70%,#081D24_100%)] mix-blend-normal" />
          <Contours className="absolute -right-[40%] bottom-[-30%] w-[140%] lg:-right-[10%] lg:w-[70%]" opacity={0.2} />
        </div>
        <div data-rv className="mx-auto w-full max-w-page px-gutter py-[clamp(6rem,4rem+10vw,12rem)]">
          <p className="eyebrow">Gratuit · sans engagement</p>
          <h2 id="final-title" className="mt-5 max-w-[12ch] text-[clamp(3rem,1rem+9vw,7.5rem)] leading-[0.95] tracking-[-0.04em]">
            <span className="line-mask"><span>Parlons de</span></span>
            <span className="line-mask"><span><em>votre situation.</em></span></span>
          </h2>
          <p className="mt-6 max-w-md text-[1.05rem] leading-relaxed text-white/72">
            Décrivez votre besoin en quelques minutes : devis gratuit et sans engagement, réponse sous 24 h.
          </p>
          <div className="mt-9 grid max-w-md gap-3 sm:flex sm:max-w-none sm:flex-wrap">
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
