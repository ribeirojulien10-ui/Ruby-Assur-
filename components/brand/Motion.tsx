"use client";

import { useEffect } from "react";

/**
 * Mouvement discret de la direction « Pétrole », sans bibliothèque :
 * - [data-rv] et [data-curtain] reçoivent la classe .in en entrant dans l'écran (CSS dans globals.css) ;
 * - [data-parallax="0.12"] glisse légèrement au défilement ;
 * - [data-progress] reçoit --p (0 → 1) selon sa traversée de l'écran.
 * Tout reste visible et immobile si l'utilisateur demande moins d'animations.
 */
export function Motion() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targets = document.querySelectorAll<HTMLElement>("[data-rv], [data-curtain]");
    if (reduce || !("IntersectionObserver" in window)) {
      targets.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      }),
      { rootMargin: "0px 0px -12% 0px" },
    );
    targets.forEach((el) => io.observe(el));

    const par = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    const prog = Array.from(document.querySelectorAll<HTMLElement>("[data-progress]"));
    let raf = 0;
    const tick = () => {
      raf = 0;
      const vh = innerHeight;
      for (const el of par) {
        const r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) continue;
        const f = parseFloat(el.dataset.parallax || "0.1");
        el.style.transform = `translate3d(0, ${((r.top + r.height / 2 - vh / 2) * -f).toFixed(1)}px, 0)`;
      }
      for (const el of prog) {
        const r = el.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, (vh * 0.6 - r.top) / r.height));
        el.style.setProperty("--p", p.toFixed(3));
      }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      io.disconnect();
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);
  return null;
}
