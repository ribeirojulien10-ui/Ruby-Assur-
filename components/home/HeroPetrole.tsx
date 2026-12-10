import Link from "next/link";
import { ArrowRight, HeartPulse, Phone } from "lucide-react";
import { photo, type PhotoKey } from "@/lib/photos";

const tiles: { label: string; href: string; img?: PhotoKey }[] = [
  { label: "Auto / Moto", href: "/contact?assurance=assurance-auto-moto", img: "auto" },
  { label: "Habitation", href: "/contact?assurance=assurance-habitation", img: "habitation" },
  { label: "Santé", href: "/contact?assurance=mutuelle-sante" },
  { label: "Professionnel", href: "/professionnels", img: "reunion" },
];

/**
 * Ouverture « Pétrole » : une photographie de vie qui se fond dans le pétrole, un titre éditorial,
 * et une seule carte utile — l'interlocuteur et l'entrée directe dans le devis.
 * Tout est en HTML/CSS : rien n'attend le JavaScript pour s'afficher.
 */
export function HeroPetrole({ phone }: { phone: string }) {
  const fmt = phone.replace(/(\d{2})(?=\d)/g, "$1 ").trim();
  const hero = photo("hero");
  return (
    <section
      id="hero"
      aria-labelledby="hero-title"
      className="on-dark grain relative isolate -mt-[var(--header-h)] flex min-h-[100svh] flex-col overflow-hidden bg-night-950 text-white"
    >
      <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={hero.src}
          srcSet={hero.srcSet}
          sizes="100vw"
          alt=""
          fetchPriority="high"
          decoding="async"
          className="drift absolute inset-x-0 top-0 h-[64%] w-full object-cover object-[50%_40%] [filter:saturate(.72)_contrast(1.05)] lg:h-full lg:object-[60%_45%]"
        />
        {/* Voile pétrole : la photo se fond dans la couleur, jamais l'inverse. */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(8_29_36/.62)_0%,rgb(12_42_51/.45)_18%,rgb(20_61_74/.8)_38%,#0C2A33_58%,#081D24_100%)] lg:bg-[linear-gradient(90deg,#081D24_0%,rgb(12_42_51/.94)_32%,rgb(20_61_74/.35)_62%,rgb(12_42_51/.45)_100%)]" />
        <div className="absolute inset-x-0 bottom-0 hidden h-1/3 bg-gradient-to-t from-night-950 to-transparent lg:block" />
      </div>

      <div className="mx-auto grid w-full max-w-page flex-1 content-end gap-7 px-gutter pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[calc(var(--header-h)+4rem)] lg:grid-cols-[minmax(0,1.15fr)_25rem] lg:items-end lg:gap-x-20 lg:pb-12">
        <div>
          <p className="eyebrow hero-fade">Courtier en assurances indépendant</p>
          <h1 id="hero-title" className="mt-4 text-[clamp(2.9rem,0.9rem+9.5vw,6.4rem)] leading-[0.98] tracking-[-0.035em]">
            <span className="line-mask"><span>Votre assurance,</span></span>
            <span className="line-mask"><span><em>choisie avec vous.</em></span></span>
          </h1>
          <p className="hero-fade mt-5 max-w-[32rem] text-[1.02rem] leading-relaxed text-white/75 sm:text-lead">
            Ruby Assur&apos; compare plusieurs assureurs pour vous et vous conseille, sans jargon. Tous profils, même les situations complexes.
          </p>
        </div>

        {/* La seule carte : l'interlocuteur, et l'entrée directe dans le devis */}
        <div className="hero-fade-2 rounded-[1.5rem] border border-sage/25 bg-[linear-gradient(160deg,rgb(173_196_184/.16),rgb(173_196_184/.05))] p-4 shadow-[inset_0_1px_0_rgb(255_255_255/.1),0_30px_60px_-24px_rgb(0_0_0/.65)] backdrop-blur-xl lg:p-5">
          <div className="flex items-center gap-3">
            <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-[0.9rem] bg-sage font-display text-xl text-night">
              J
              <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-[2.5px] border-night-700 bg-[#8FD3A8]" />
            </span>
            <span className="min-w-0">
              <span className="block text-[0.98rem] font-semibold">Julien, votre courtier</span>
              <span className="block text-[0.82rem] text-white/60">Un seul interlocuteur, en direct</span>
            </span>
            <a href={`tel:${phone}`} aria-label={`Appeler Julien au ${fmt}`} className="ml-auto grid h-11 w-11 shrink-0 place-items-center rounded-[0.9rem] border border-white/15 bg-white/[0.07] transition-colors hover:bg-white/15">
              <Phone className="h-[1.05rem] w-[1.05rem]" aria-hidden="true" />
            </a>
          </div>
          <p className="mb-2.5 mt-4 px-0.5 text-[0.88rem] text-white/70">Que souhaitez-vous assurer ?</p>
          <ul className="grid grid-cols-2 gap-2">
            {tiles.map((t) => {
              const p = t.img ? photo(t.img) : null;
              return (
                <li key={t.label}>
                  <Link
                    href={t.href}
                    className="group relative isolate flex h-[5.75rem] items-end overflow-hidden rounded-2xl p-3 text-[0.95rem] font-semibold ring-1 ring-white/10 transition-transform duration-200 active:scale-[.98] lg:h-[6.75rem]"
                  >
                    {p ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/images/photos/${t.img}-640.webp`} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover [filter:saturate(.75)] transition-transform duration-700 ease-out group-hover:scale-105" />
                    ) : (
                      <span className="absolute inset-0 -z-20 bg-[linear-gradient(150deg,#2C6170,#143D4A)]">
                        <HeartPulse className="absolute right-3 top-3 h-5 w-5 text-sage" aria-hidden="true" />
                      </span>
                    )}
                    <span className="absolute inset-0 -z-10 bg-gradient-to-b from-night-950/0 from-20% to-night-950/80" />
                    <span className="flex w-full items-center justify-between">
                      {t.label}
                      <ArrowRight className="h-4 w-4 -translate-x-1 opacity-0 transition duration-300 group-hover:translate-x-0 group-hover:opacity-100" aria-hidden="true" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link href="/contact" className="btn-primary mt-2.5 min-h-[3.4rem] w-full justify-between rounded-2xl pl-5 pr-2.5">
            Demander mon devis gratuit
            <span className="grid h-8 w-8 place-items-center rounded-full bg-night text-white"><ArrowRight className="h-4 w-4" aria-hidden="true" /></span>
          </Link>
        </div>

        <dl className="hero-fade-3 grid grid-cols-3 border-t border-white/10 pt-4 lg:col-span-2 lg:grid-cols-4">
          {[
            ["ORIAS", "n° 24 007 878"],
            ["Gratuit", "sans engagement"],
            ["Partout", "en France, à distance"],
          ].map(([k, v]) => (
            <div key={k} className="pr-3">
              <dt className="font-display text-[1.1rem] leading-tight">{k}</dt>
              <dd className={`mt-0.5 text-[0.76rem] text-white/55 ${k === "ORIAS" ? "mono" : ""}`}>{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
