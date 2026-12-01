"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { AVENT_DAYS } from "@/lib/avent-data";
import { AVENT_END, dayLabel, publishAt, trackedPath } from "@/lib/avent";

const KEY = "ruby-avent-2026-vu";

/**
 * Petite « newsletter du jour » à l'arrivée sur le site (calendrier de l'Avent 2026).
 * Affiche la dernière case publiée, une seule fois par case et par visiteur. Aucun cookie : stockage local seulement.
 */
export function AdventNewsletter() {
  const pathname = usePathname();
  const [day, setDay] = useState<(typeof AVENT_DAYS)[number] | null>(null);

  useEffect(() => {
    if (pathname.startsWith("/avent") || pathname.startsWith("/contact")) return;
    const now = Date.now();
    if (now > AVENT_END) return;
    const published = AVENT_DAYS.filter((d) => publishAt(d.n) <= now);
    const latest = published[published.length - 1];
    if (!latest) return;
    let seen = 0;
    try {
      seen = Number(window.localStorage.getItem(KEY) ?? 0);
    } catch {
      /* stockage indisponible : on affiche quand même */
    }
    if (seen >= latest.n) return;
    const t = window.setTimeout(() => setDay(latest), 2500);
    return () => window.clearTimeout(t);
  }, [pathname]);

  if (!day) return null;

  const close = () => {
    try {
      window.localStorage.setItem(KEY, String(day.n));
    } catch {
      /* ignoré */
    }
    setDay(null);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-night/50 p-3 sm:items-center sm:p-6" role="presentation">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="avent-title"
        className="relative flex max-h-[92vh] w-full max-w-xl animate-fade-up flex-col overflow-hidden rounded-xl bg-paper shadow-elevated"
      >
        <button
          type="button"
          onClick={close}
          aria-label="Fermer la newsletter du jour"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-night/80 text-white transition hover:bg-night"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
        <div className="overflow-y-auto">
          <Image src={day.image} alt={`Visuel de la case ${day.n} du calendrier de l'Avent`} width={720} height={900} className="h-auto w-full" priority />
          <div className="p-5 sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-champagne-ink">
              Newsletter du jour · {dayLabel(day.n)}
            </p>
            <h2 id="avent-title" className="mt-2 font-display text-2xl text-night">
              {day.title} <span aria-hidden="true">{day.emoji}</span>
            </h2>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">{day.paras[0]}</p>
            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <Link href={`/avent/${day.n}`} onClick={close} className="btn-gold flex-1 justify-center">
                Lire la case du jour <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href={trackedPath(day)} onClick={close} className="btn-outline flex-1 justify-center">
                {day.path === "/" ? "Découvrir le cabinet" : "Voir la page liée"}
              </Link>
            </div>
            <p className="mt-4 text-xs text-ink-muted">
              Ruby Assur', courtier en assurances · ORIAS 24007878 ·{" "}
              <Link href="/avent" onClick={close} className="underline">
                toutes les cases
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
