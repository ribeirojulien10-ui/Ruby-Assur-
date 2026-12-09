import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RubyStill } from "@/components/ruby/RubyStill";

/** Les trois étapes déjà présentes sur le site, mises en regard de la taille d'une pierre. */
const steps = [
  { word: "Brut.", title: "Vous décrivez votre besoin", text: "En quelques minutes, via le formulaire ou par téléphone. Aucun engagement." },
  { word: "Taillé.", title: "On compare pour vous", text: "Ruby Assur' analyse les offres du marché et sélectionne les meilleures options pour votre profil." },
  { word: "Poli.", title: "Vous choisissez en confiance", text: "Vous recevez un conseil clair, sans jargon, et vous décidez librement." },
];

/**
 * Récit épinglé : pendant trois écrans, la pierre 3D passe de la gangue brute à la taille, puis au poli.
 * Le défilement pilote la pierre (RubyChoreography). Sans animation (ou sans JavaScript), la section
 * reste une liste lisible de trois étapes.
 */
export function CutStory() {
  return (
    <section
      id="taille"
      aria-labelledby="taille-title"
      data-ruby-state='{"m":{"x":0,"y":0.36,"scale":0.92,"tilt":0.35,"opacity":1},"d":{"x":0.46,"y":0,"scale":1.0,"tilt":0.35,"opacity":1}}'
      className="on-dark relative z-10 text-white"
    >
      <div className="cut-pin relative flex min-h-[100svh] flex-col justify-end lg:justify-center">
        <div aria-hidden="true" className="ruby-static-only pointer-events-none absolute -right-14 top-6 w-40 opacity-80 lg:right-[6%] lg:top-1/2 lg:w-auto lg:-translate-y-1/2 lg:opacity-100">
          <RubyStill variant="cut" stillOnly={false} sizes="(min-width: 1024px) 32rem, 10rem" className="w-full lg:w-[32rem]" />
        </div>

        <div className="relative mx-auto w-full max-w-page px-gutter pb-10 pt-24 lg:py-24">
          <div className="max-w-[34rem]">
            <p className="eyebrow">Comment ça marche</p>
            <h2 id="taille-title" className="sr-only">
              Trois étapes, de votre besoin au bon contrat
            </h2>

            <ol className="cut-steps mt-5">
              {steps.map((s, i) => (
                <li key={s.word} className="cut-step" data-step={i}>
                  <p aria-hidden="true" className="cut-word display display-tight text-[clamp(4.6rem,2rem+12vw,10.5rem)] leading-[0.82] tracking-[-0.05em]">
                    {s.word}
                  </p>
                  <div className="mt-5 grid grid-cols-[auto_1fr] gap-x-4">
                    <span className="mono pt-1 text-[0.75rem] text-ruby-light">
                      {i + 1}/{steps.length}
                    </span>
                    <div>
                      <h3 className="display text-[1.45rem] leading-tight sm:text-display-sm">{s.title}</h3>
                      <p className="mt-2 max-w-[26rem] text-[1rem] leading-relaxed text-white/70">{s.text}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>

            <div aria-hidden="true" className="cut-progress mt-8 hidden grid-cols-3 gap-2">
              {steps.map((s, i) => (
                <span key={s.word} className="h-[3px] overflow-hidden rounded-full bg-white/12">
                  <span className="cut-bar block h-full origin-left scale-x-0 bg-ruby-light" data-bar={i} />
                </span>
              ))}
            </div>

            <Link href="/contact" className="btn-primary mt-8 hidden lg:inline-flex">
              Commencer ma demande <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
