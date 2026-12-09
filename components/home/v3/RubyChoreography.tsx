"use client";

import { useEffect } from "react";
import { flashRuby, rubyTarget, type RubyTarget } from "@/lib/ruby3d/store";

type StateMap = { m: Partial<RubyTarget>; d?: Partial<RubyTarget> };

/**
 * Chorégraphie de l'accueil : le défilement dirige le rubis.
 * - Chaque section porte `data-ruby-state` (position, taille, gangue, poli) : quand elle occupe le centre
 *   de l'écran, la pierre y glisse (l'amorti de la scène fait la transition).
 * - « Brut, taillé, poli » : section épinglée, le défilement fait éclater la gangue puis polit la pierre.
 * - Les sections claires s'ouvrent en cercle depuis le haut, comme une loupe de joaillier.
 * Mouvement réduit : rien n'est épinglé ni animé, la page reste une lecture simple.
 */
export function RubyChoreography() {
  useEffect(() => {
    let cancelled = false;
    let revert: (() => void) | undefined;

    // Position de départ de la pierre (hero), posée tout de suite pour que la 3D apparaisse au bon endroit.
    const heroEl = document.getElementById("hero");
    if (heroEl && window.scrollY < 10) {
      const st = JSON.parse(heroEl.dataset.rubyState || "{}") as StateMap;
      Object.assign(rubyTarget, (window.matchMedia("(min-width: 1024px)").matches ? st.d : undefined) ?? st.m);
    }

    // Initialisée au repos du navigateur, après le chargement : le premier écran n'attend jamais GSAP.
    const idle = () =>
      new Promise<void>((resolve) => {
        const go = () => {
          const ric = (window as unknown as { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
          if (ric) ric(() => resolve(), { timeout: 1500 });
          else window.setTimeout(resolve, 200);
        };
        if (document.readyState === "complete") go();
        else window.addEventListener("load", go, { once: true });
      });

    (async () => {
      await idle();
      if (cancelled) return;
      const [{ gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      revert = () => mm.revert();

      mm.add(
        { desk: "(min-width: 1024px)", motion: "(prefers-reduced-motion: no-preference)" },
        (c) => {
          const desk = Boolean(c.conditions?.desk);
          const motion = Boolean(c.conditions?.motion);
          const stateOf = (el: HTMLElement) => {
            const s = JSON.parse(el.dataset.rubyState || "{}") as StateMap;
            return (desk ? s.d : undefined) ?? s.m;
          };

          // 1) Récit épinglé (créé en premier : son espacement décale les déclencheurs suivants)
          const story = document.getElementById("taille");
          let lastStage = -1;
          if (story && motion) {
            story.classList.add("cut-live");
            const stepEls = Array.from(story.querySelectorAll<HTMLElement>(".cut-step"));
            const bars = Array.from(story.querySelectorAll<HTMLElement>(".cut-bar"));
            ScrollTrigger.create({
              trigger: story.querySelector(".cut-pin"),
              pin: true,
              start: "top top",
              end: "+=230%",
              scrub: true,
              onUpdate(self) {
                const p = self.progress;
                const stage = p < 0.36 ? 0 : p < 0.7 ? 1 : 2;
                if (stage !== lastStage) {
                  stepEls.forEach((el, i) => el.classList.toggle("is-on", i === stage));
                  if (stage === 2) flashRuby(1.2);
                  else if (stage === 1) flashRuby(0.5);
                  lastStage = stage;
                }
                bars.forEach((b, i) => {
                  const local = Math.min(1, Math.max(0, (p - i / 3) * 3));
                  b.style.transform = `scaleX(${local})`;
                });
                // Gangue fermée à l'entrée, éclate pendant l'étape 2 ; poli complet à l'étape 3.
                // Étape 1 : gangue refermée (les éclats reviennent se souder) ; étape 2 : elle éclate.
                rubyTarget.crust = p < 0.38 ? 0 : Math.min(1, (p - 0.38) / 0.22);
                rubyTarget.polish = stage === 0 ? 0.1 : stage === 1 ? 0.35 + ((p - 0.36) / 0.34) * 0.3 : 1;
                rubyTarget.turn = p * 0.9;
              },
              onLeave() {
                rubyTarget.crust = 1;
                rubyTarget.polish = 1;
              },
              onLeaveBack() {
                rubyTarget.crust = 1;
                rubyTarget.polish = 1;
              },
            });
            stepEls[0]?.classList.add("is-on");
          }

          // 2) États par section
          const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-ruby-state]"));
          sections.forEach((el) => {
            const st = stateOf(el);
            ScrollTrigger.create({
              trigger: el,
              start: "top 55%",
              end: "bottom 45%",
              onToggle(self) {
                if (self.isActive) Object.assign(rubyTarget, st);
              },
            });
          });
          // Le pied de page : la pierre s'efface pour laisser lire les liens.
          const footer = document.querySelector<HTMLElement>("footer");
          if (footer)
            ScrollTrigger.create({
              trigger: footer,
              start: "top 70%",
              onEnter: () => (rubyTarget.opacity = 0),
              onLeaveBack: () => (rubyTarget.opacity = 1),
            });
          const hero = document.getElementById("hero");
          if (hero && window.scrollY < 10) Object.assign(rubyTarget, stateOf(hero));

          if (motion) {
            // 3) Ouverture en cercle des sections claires
            document.querySelectorAll<HTMLElement>("[data-reveal='circle']").forEach((el) => {
              gsap.fromTo(
                el,
                { clipPath: "circle(9% at 50% 0%)" },
                { clipPath: "circle(150% at 50% 0%)", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 10%", scrub: 0.4 } },
              );
            });

            // 4) Titres de section : montée ligne à ligne
            document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
              gsap.from(el.querySelectorAll(".line-mask > span"), {
                yPercent: 105,
                duration: 1.1,
                ease: "expo.out",
                stagger: 0.08,
                scrollTrigger: { trigger: el, start: "top 85%", once: true },
              });
            });

            // 5) Le hero s'éloigne : le texte glisse et s'efface, la pierre reste au premier plan
            if (hero) {
              gsap.to(hero.querySelector(".hero-copy"), {
                yPercent: -12,
                opacity: 0,
                ease: "none",
                scrollTrigger: { trigger: hero, start: "40% top", end: "bottom top", scrub: true },
              });
            }
          }

          ScrollTrigger.refresh();
          return () => {
            story?.classList.remove("cut-live");
          };
        },
      );
    })();

    return () => {
      cancelled = true;
      revert?.();
    };
  }, []);

  return null;
}
