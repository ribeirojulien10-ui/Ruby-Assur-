"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";

/** Les trois étapes déjà décrites sur le site (texte inchangé). */
const steps = [
  { n: "1", title: "Vous décrivez votre besoin", text: "En quelques minutes, via le formulaire ou par téléphone. Aucun engagement." },
  { n: "2", title: "On compare pour vous", text: "Ruby Assur' analyse les offres du marché et sélectionne les meilleures options pour votre profil." },
  { n: "3", title: "Vous choisissez en confiance", text: "Vous recevez un conseil clair, sans jargon, et vous décidez librement." },
];

// ── Géométrie de l'arche (viewBox 400 × 400) : 9 claveaux sur un demi-cercle + 2 piliers de 2 blocs. ──
const CX = 200;
const CY = 210;
const R_IN = 112;
const R_OUT = 168;
const GAP = 1.6; // degrés de joint entre claveaux
const pt = (r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(CX + r * Math.cos(a)).toFixed(1)} ${(CY - r * Math.sin(a)).toFixed(1)}`;
};
const voussoir = (k: number) => {
  const a0 = 180 - k * 20 - GAP / 2;
  const a1 = 180 - (k + 1) * 20 + GAP / 2;
  return `M${pt(R_OUT, a0)} A${R_OUT} ${R_OUT} 0 0 1 ${pt(R_OUT, a1)} L${pt(R_IN, a1)} A${R_IN} ${R_IN} 0 0 0 ${pt(R_IN, a0)}Z`;
};
const pillar = (x: number, y0: number, y1: number) => `M${x} ${y0}H${x + R_OUT - R_IN}V${y1}H${x}Z`;
const leftX = CX - R_OUT;
const rightX = CX + R_IN;

const stones = {
  left: [pillar(leftX, 300, 388), pillar(leftX, 212, 298), voussoir(0), voussoir(1), voussoir(2), voussoir(3)],
  right: [pillar(rightX, 300, 388), pillar(rightX, 212, 298), voussoir(8), voussoir(7), voussoir(6), voussoir(5)],
  key: voussoir(4),
};

/**
 * « Comment ça marche » : l'arche se construit au rythme des trois étapes.
 * Étape 1 : le pilier gauche (votre besoin). Étape 2 : le pilier droit (la comparaison). Étape 3 : la clé de voûte en rubis
 * se pose et la lumière passe sous l'arche. Épinglé et lié au défilement sur ordinateur et mobile.
 * Mouvement réduit ou sans JavaScript : arche complète et trois étapes lisibles en liste.
 */
export function VaultStory() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let ctx: { revert: () => void } | undefined;
    let cancelled = false;

    (async () => {
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(el);
        el.dataset.story = "on";
        const items = q(".story-step");
        gsap.set(items, { autoAlpha: 0, y: 24 });
        gsap.set(items[0], { autoAlpha: 1, y: 0 });

        const tl = gsap.timeline({
          defaults: { ease: "power3.out" },
          scrollTrigger: { trigger: el, start: "top top", end: "+=220%", pin: true, scrub: 0.8, anticipatePin: 1 },
        });
        // Étape 1 — pilier gauche, de bas en haut
        tl.from(q(".st-left"), { y: -60, opacity: 0, stagger: 0.12, duration: 0.5 })
          .to(q(".st-progress"), { scaleX: 1 / 3, duration: 0.6, ease: "none" }, 0)
          // Étape 2 — pilier droit
          .to(items[0], { autoAlpha: 0, y: -24, duration: 0.3 })
          .to(items[1], { autoAlpha: 1, y: 0, duration: 0.3 }, "<0.1")
          .from(q(".st-right"), { y: -60, opacity: 0, stagger: 0.12, duration: 0.5 }, "<")
          .to(q(".st-progress"), { scaleX: 2 / 3, duration: 0.6, ease: "none" }, "<")
          // Étape 3 — la clé se pose, la lumière passe
          .to(items[1], { autoAlpha: 0, y: -24, duration: 0.3 })
          .to(items[2], { autoAlpha: 1, y: 0, duration: 0.3 }, "<0.1")
          .from(q(".st-key"), { y: -140, opacity: 0, duration: 0.6, ease: "back.out(1.4)" }, "<")
          .to(q(".st-progress"), { scaleX: 1, duration: 0.6, ease: "none" }, "<")
          .from(q(".st-light"), { opacity: 0, scaleY: 0.4, transformOrigin: "50% 100%", duration: 0.6 }, "-=0.2")
          .to({}, { duration: 0.35 }); // temps de pose avant de libérer l'épinglage
      });
      ctx = mm;
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
      if (root.current) delete root.current.dataset.story;
    };
  }, []);

  return (
    <section ref={root} id="comment-ca-marche" aria-labelledby="story-title" className="group/story relative overflow-hidden bg-stone">
      <div className="mx-auto grid min-h-[100svh] w-full max-w-page items-center gap-6 px-gutter py-16 lg:grid-cols-12 lg:gap-12 lg:py-0">
        <div className="lg:col-span-5 lg:col-start-1">
          <p className="eyebrow">Comment ça marche</p>
          <h2 id="story-title" className="display mt-4 text-display-lg text-night">
            Trois étapes, sans jargon.
          </h2>
          <div aria-hidden="true" className="mt-6 hidden h-px w-full max-w-sm bg-line group-data-[story=on]/story:block">
            <span className="st-progress block h-px origin-left scale-x-0 bg-ruby" />
          </div>

          {/* Les étapes : liste lisible par défaut, superposées quand l'animation est active */}
          <ol className="relative mt-8 grid gap-7 group-data-[story=on]/story:min-h-[11rem] group-data-[story=on]/story:gap-0">
            {steps.map((s) => (
              <li key={s.n} className="story-step group-data-[story=on]/story:absolute group-data-[story=on]/story:inset-x-0 group-data-[story=on]/story:top-0">
                <p className="display text-[1.05rem] text-ruby-ink">Étape {s.n} sur 3</p>
                <h3 className="display mt-2 text-display-sm text-night">{s.title}</h3>
                <p className="mt-3 max-w-md text-[1.05rem] leading-7 text-ink-soft">{s.text}</p>
              </li>
            ))}
          </ol>

          <Link href="/contact" className="btn-primary mt-8 hidden lg:inline-flex">
            Commencer ma demande <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="order-first lg:order-none lg:col-span-6 lg:col-start-7">
          <svg viewBox="0 0 400 400" className="mx-auto h-auto w-full max-w-[17rem] sm:max-w-sm lg:max-w-[34rem]" aria-hidden="true">
            <defs>
              <linearGradient id="st-stone" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#1A3152" />
                <stop offset="1" stopColor="#0B1830" />
              </linearGradient>
              <linearGradient id="st-ruby" x1="0" y1="0" x2="0.3" y2="1">
                <stop offset="0" stopColor="#D8435E" />
                <stop offset="1" stopColor="#7D1426" />
              </linearGradient>
              <radialGradient id="st-glow" cx="50%" cy="100%" r="80%">
                <stop offset="0" stopColor="#F2B8C1" stopOpacity="0.85" />
                <stop offset="0.5" stopColor="#E4D2AA" stopOpacity="0.35" />
                <stop offset="1" stopColor="#E4D2AA" stopOpacity="0" />
              </radialGradient>
            </defs>
            {/* tracé fantôme de l'arche complète */}
            <path d={`M${leftX} 388V${CY}A${R_OUT} ${R_OUT} 0 0 1 ${CX + R_OUT} ${CY}V388`} fill="none" stroke="#0B1830" strokeOpacity="0.12" strokeDasharray="3 6" />
            <path className="st-light" d={`M${CX - R_IN} 388V${CY}A${R_IN} ${R_IN} 0 0 1 ${CX + R_IN} ${CY}V388Z`} fill="url(#st-glow)" />
            {stones.left.map((d, i) => (
              <path key={`l${i}`} className="st-left" d={d} fill="url(#st-stone)" stroke="#C8A96E" strokeOpacity="0.35" strokeWidth="0.8" />
            ))}
            {stones.right.map((d, i) => (
              <path key={`r${i}`} className="st-right" d={d} fill="url(#st-stone)" stroke="#C8A96E" strokeOpacity="0.35" strokeWidth="0.8" />
            ))}
            <path className="st-key" d={stones.key} fill="url(#st-ruby)" stroke="#F2B8C1" strokeOpacity="0.6" strokeWidth="0.8" />
            <line x1="10" y1="388.5" x2="390" y2="388.5" stroke="#0B1830" strokeOpacity="0.25" />
          </svg>
        </div>
      </div>
    </section>
  );
}
