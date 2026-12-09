import { ArrowRight, Hand, Phone } from "lucide-react";
import Link from "next/link";
import { RubyStill } from "@/components/ruby/RubyStill";

/**
 * Ouverture : le rubis (3D, derrière) occupe le haut de l'écran ; le titre, massif, vient mordre sur sa base.
 * Tout le texte est dans le HTML et s'affiche sans attendre la 3D. La zone `data-ruby-touch` accepte le geste.
 */
export function HeroRuby({ phone }: { phone: string }) {
  const fmt = phone.replace(/(\d{2})(?=\d)/g, "$1 ").trim();
  return (
    <section
      id="hero"
      data-ruby-touch
      data-ruby-state='{"m":{"x":0,"y":0.56,"scale":0.7,"tilt":0.55,"crust":1,"polish":1,"opacity":1,"turn":0},"d":{"x":0.5,"y":0.02,"scale":1.02,"tilt":0.5,"crust":1,"polish":1,"opacity":1,"turn":0}}'
      aria-labelledby="hero-title"
      className="on-dark relative z-10 flex min-h-[calc(100svh-var(--header-h))] flex-col text-white"
    >
      {/* Image fixe de la pierre : visible au premier affichage, puis remplacée par la 3D (ou à sa place en mode léger). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[calc(var(--header-h)-0.5rem)] mx-auto flex justify-center lg:inset-x-auto lg:right-[4%] lg:top-1/2 lg:-translate-y-1/2">
        <RubyStill variant="cut" className="w-[min(66vw,18rem)] lg:w-[32rem]" priority />
      </div>

      <div className="hero-copy relative mx-auto flex w-full max-w-page flex-1 flex-col justify-end px-gutter pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[24svh] lg:justify-center lg:pb-14 lg:pt-16">
        <p className="eyebrow hero-fade">Courtier en assurances indépendant, dans l&apos;Aisne</p>
        <h1 id="hero-title" className="display display-tight mt-3 max-w-[11ch] text-[clamp(3.1rem,0.6rem+11vw,7.4rem)] leading-[0.84] tracking-[-0.05em] lg:max-w-[9ch]">
          <span className="line-mask"><span>Votre</span></span>
          <span className="line-mask"><span>assurance,</span></span>
          <span className="line-mask"><span className="text-ruby-light">taillée</span></span>
          <span className="line-mask"><span>pour vous.</span></span>
        </h1>
        <p className="hero-fade mt-4 max-w-[24rem] text-[0.98rem] leading-snug text-white/75 sm:text-[1.06rem] sm:leading-relaxed lg:text-lead">
          Plusieurs assureurs comparés pour vous, et un conseil qui vous suit du devis jusqu&apos;au sinistre.
        </p>
        <div className="hero-fade mt-6 grid grid-cols-[1fr_auto] gap-3 sm:flex sm:flex-wrap">
          <Link href="/contact" className="btn-primary shine min-h-[3.25rem] whitespace-nowrap px-4 text-[0.95rem] max-[359px]:px-3 max-[359px]:text-[0.9rem] sm:px-6 sm:text-[1rem]">
            Demander mon devis gratuit <ArrowRight className="h-4 w-4 max-[359px]:hidden" aria-hidden="true" />
          </Link>
          <a href={`tel:${phone}`} aria-label={`Appeler le ${fmt}`} className="btn-outline min-h-[3.25rem] w-[3.25rem] px-0 backdrop-blur-sm sm:w-auto sm:px-6">
            <Phone className="h-4 w-4" aria-hidden="true" /> <span className="hidden sm:inline">{fmt}</span>
          </a>
        </div>
        <div className="hero-fade mt-5 flex items-center justify-between gap-4 border-t border-white/10 pt-4">
          <p className="mono text-[0.75rem] text-white/55">ORIAS n° 24007878</p>
          <p className="drag-hint mono flex items-center gap-2 text-[0.75rem] text-white/55">
            <Hand className="h-3.5 w-3.5" aria-hidden="true" /> Faites tourner la pierre
          </p>
        </div>
      </div>
    </section>
  );
}
