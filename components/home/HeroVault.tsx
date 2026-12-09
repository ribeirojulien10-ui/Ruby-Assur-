"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, Phone } from "lucide-react";
import { Gem } from "@/components/Gem";

const fmtPhone = (p: string) => p.replace(/(\d{2})(?=\d)/g, "$1 ").trim();

/**
 * Hero « la voûte » : trois arches qui reculent dans la nuit, une lumière d'aube au sol, la clé de voûte en rubis.
 * Entrée (une fois) : les arches montent depuis le sol, la clé se pose, le texte suit.
 * Défilement : on « passe sous l'arche » (les arches s'approchent et s'ouvrent) vers la section suivante.
 * Sans JavaScript ou en mouvement réduit : tout est visible et immobile.
 */
export function HeroVault({ phone }: { phone: string }) {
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
      mm.add(
        { motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" },
        (c) => {
          const q = gsap.utils.selector(el);
          const enter = q("[data-enter]");
          if (c.conditions?.reduce) {
            gsap.set(enter, { opacity: 1, clearProps: "animation" });
            return;
          }
          gsap.set(enter, { animation: "none" });
          const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
          tl.fromTo(q(".arch-layer"), { opacity: 0, clipPath: "inset(100% 0% 0% 0%)" }, { opacity: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, stagger: 0.12, ease: "power3.inOut" })
            .fromTo(q(".hero-gem"), { opacity: 0, y: -26, scale: 0.85 }, { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "back.out(1.6)" }, "-=0.45");
          // Le texte du hero entre en CSS (.hero-line) : il s'affiche dès le premier rendu, sans attendre GSAP.

          // Passer sous l'arche : léger travelling vers l'avant, lié au défilement du seul hero.
          gsap.to(q(".arch-depth-1"), { scale: 1.18, opacity: 0.25, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 } });
          gsap.to(q(".arch-depth-2"), { scale: 1.1, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 } });
          gsap.to(q(".arch-depth-3"), { scale: 1.05, ease: "none", scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: 0.6 } });
          gsap.to(q(".hero-copy"), { y: -40, opacity: 0, ease: "none", scrollTrigger: { trigger: el, start: "30% top", end: "85% top", scrub: 0.4 } });
        },
      );
      ctx = mm;
    })();

    return () => {
      cancelled = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section ref={root} aria-labelledby="hero-title" className="on-dark vault-sky relative isolate overflow-hidden text-white">
      {/* Les arches (décor) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 [perspective:1200px]">
        <div className="absolute inset-x-0 bottom-0 top-[4.5%] mx-auto w-[min(94%,58rem)]">
          <div data-enter className="arch-layer arch-depth-1 absolute inset-0 origin-bottom rounded-t-[999px] border border-b-0 border-brass/45">
            {/* joints des claveaux */}
            <div className="absolute inset-[0.9rem] rounded-t-[999px] border border-dashed border-b-0 border-brass/20" />
          </div>
          <div data-enter className="arch-layer arch-depth-2 absolute inset-x-[6%] bottom-0 top-[7%] origin-bottom rounded-t-[999px] border border-b-0 border-brass/25" />
          <div
            data-enter
            className="arch-layer arch-depth-3 absolute inset-x-[12%] bottom-0 top-[14%] origin-bottom rounded-t-[999px] border border-b-0 border-white/10 bg-[radial-gradient(85%_55%_at_50%_100%,rgb(242_184_193/0.20),transparent_70%),linear-gradient(180deg,rgb(255_255_255/0.035),rgb(255_255_255/0.07))]"
          />
          {/* Clé de voûte */}
          <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-[42%]">
            <div data-enter className="hero-gem relative">
              <span className="absolute inset-0 -z-10 scale-150 rounded-full bg-ruby/40 blur-2xl" />
              <Gem glint className="h-12 w-[3.1rem] drop-shadow-[0_8px_18px_rgba(161,29,51,0.6)] sm:h-14 sm:w-[3.6rem]" />
            </div>
          </div>
        </div>
        {/* Ligne d'horizon */}
        <div className="absolute inset-x-0 bottom-[18%] h-px bg-gradient-to-r from-transparent via-brass/30 to-transparent" />
      </div>

      <div className="hero-copy relative mx-auto flex min-h-[calc(100svh-var(--header-h))] w-full max-w-page flex-col items-center justify-center px-gutter pb-14 pt-24 text-center sm:pb-20 sm:pt-28">
        <p className="hero-line eyebrow">Courtier indépendant dans l&apos;Aisne</p>
        <h1 id="hero-title" className="hero-line display mt-5 max-w-[13ch] text-display-2xl text-white">
          Votre assurance, enfin claire.
        </h1>
        <p className="hero-line mt-6 max-w-[30rem] text-lead text-white/80">
          Plusieurs assureurs comparés pour vous, et un conseil qui vous suit du devis jusqu&apos;au sinistre.
        </p>
        <div className="hero-line mt-9 grid w-full max-w-sm gap-3 sm:flex sm:max-w-none sm:justify-center">
          <Link href="/contact" className="btn-primary px-7">
            Demander mon devis gratuit <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <a href={`tel:${phone}`} className="btn-outline px-7">
            <Phone className="h-4 w-4" aria-hidden="true" /> {fmtPhone(phone)}
          </a>
        </div>
        <p className="hero-line mt-7 text-[0.92rem] text-white/65">Immatriculé à l&apos;ORIAS sous le n° 24007878</p>
      </div>
    </section>
  );
}
