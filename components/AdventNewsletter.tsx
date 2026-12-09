"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { AVENT_DAYS } from "@/lib/avent-data";
import { AVENT_END, dayLabel, publishAt } from "@/lib/avent";

const KEY = "ruby-avent-2026-vu";

/**
 * « Newsletter du jour » du calendrier de l'Avent 2026 — v2 : un bandeau fin en haut de page, plus de modale.
 * Même logique qu'avant (dernière case publiée, masquée une fois lue ou fermée), mais elle ne bloque plus
 * la lecture et ne se superpose à rien. Aucun cookie : stockage local seulement.
 */
export function AdventNewsletter() {
  const pathname = usePathname();
  const [day, setDay] = useState<(typeof AVENT_DAYS)[number] | null>(null);

  useEffect(() => {
    setDay(null);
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
    setDay(latest);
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
    <aside aria-label="Calendrier de l'Avent" className="relative z-[51] bg-ruby-deep text-white animate-fade">
      <div className="mx-auto flex min-h-[2.75rem] w-full max-w-page items-center gap-3 px-gutter py-1.5 text-[0.88rem]">
        <Link href={`/avent/${day.n}`} onClick={close} className="group flex min-h-[2.5rem] min-w-0 flex-1 items-center gap-2">
          <span className="shrink-0 rounded-full bg-white/15 px-2.5 py-0.5 font-semibold tabular-nums">Avent : {dayLabel(day.n)}</span>
          <span className="truncate text-white/90">{day.title}</span>
          <ArrowRight className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
        </Link>
        <button type="button" onClick={close} aria-label="Masquer la case du jour" className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full hover:bg-white/10">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
