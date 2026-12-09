"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { flashRuby, rubyTarget } from "@/lib/ruby3d/store";

type Item = { slug: string; name: string; tagline: string };

/**
 * « Que voulez-vous protéger ? » — chaque assurance est une facette de la pierre.
 * Au défilement, la ligne au centre de l'écran s'allume, révèle sa phrase, et le rubis 3D tourne
 * d'une facette. Onglets accessibles (flèches gauche/droite). Chaque ligne mène à sa page.
 */
export function FacetIndex({ particuliers, pros }: { particuliers: Item[]; pros: Item[] }) {
  const tabs = [
    { key: "part", label: "Particuliers", list: particuliers, all: { href: "/particuliers", label: "Toutes les assurances particuliers" } },
    { key: "pro", label: "Professionnels", list: pros, all: { href: "/professionnels", label: "Toutes les assurances professionnelles" } },
  ];
  const [tabIndex, setTabIndex] = useState(0);
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const tab = tabs[tabIndex];

  // Ligne active = celle qui traverse le milieu de l'écran.
  useEffect(() => {
    const rows = rowRefs.current.filter(Boolean) as HTMLLIElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i));
        });
      },
      { rootMargin: "-46% 0px -46% 0px" },
    );
    rows.forEach((r) => io.observe(r));
    return () => io.disconnect();
  }, [tabIndex]);

  // La pierre tourne d'une facette (un huitième de tour) à chaque ligne.
  useEffect(() => {
    rubyTarget.turn = active / 8 + tabIndex * 0.5;
    flashRuby(0.45);
  }, [active, tabIndex]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (tabIndex + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    setTabIndex(next);
    setActive(0);
    tabRefs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Choisir un public" className="relative inline-grid grid-cols-2 rounded-full border border-white/15 bg-white/[0.04] p-1 backdrop-blur-md" onKeyDown={onKey}>
        <span
          aria-hidden="true"
          className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-paper transition-transform duration-500 ease-out"
          style={{ transform: `translateX(${tabIndex * 100}%)` }}
        />
        {tabs.map((t, i) => (
          <button
            key={t.key}
            ref={(n) => {
              tabRefs.current[i] = n;
            }}
            role="tab"
            id={`tab-${t.key}`}
            aria-selected={tabIndex === i}
            aria-controls={`panel-${t.key}`}
            tabIndex={tabIndex === i ? 0 : -1}
            onClick={() => {
              setTabIndex(i);
              setActive(0);
            }}
            className={`relative z-10 min-h-[2.75rem] rounded-full px-5 text-[0.95rem] font-semibold transition-colors duration-300 sm:px-7 ${tabIndex === i ? "text-night" : "text-white/70 hover:text-white"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div key={tab.key} role="tabpanel" id={`panel-${tab.key}`} aria-labelledby={`tab-${tab.key}`} className="mt-8 animate-fade-up">
        <ol className="border-t border-white/12">
          {tab.list.map((p, i) => {
            const on = active === i;
            return (
              <li
                key={p.slug}
                ref={(n) => {
                  rowRefs.current[i] = n;
                }}
                data-i={i}
                className="border-b border-white/12"
              >
                <Link
                  href={`/${p.slug}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group grid grid-cols-[2.2rem_1fr_auto] items-start gap-x-3 py-5 sm:grid-cols-[3rem_1fr_auto] sm:py-7"
                >
                  <span className={`mono pt-[0.55em] text-[0.75rem] transition-colors duration-500 ${on ? "text-ruby-light" : "text-white/35"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="min-w-0">
                    <span
                      className={`display block text-[clamp(1.9rem,1.2rem+3.2vw,4.25rem)] leading-[0.95] transition-[color,transform] duration-500 ease-out ${
                        on ? "translate-x-1 text-white" : "text-white/30"
                      }`}
                    >
                      {p.name}
                    </span>
                    <span
                      className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                    >
                      <span className="overflow-hidden">
                        <span className="block pt-3 text-[1rem] leading-relaxed text-white/70">{p.tagline}</span>
                      </span>
                    </span>
                  </span>
                  <span
                    className={`mt-1 grid h-11 w-11 place-items-center rounded-full border transition-[background-color,border-color,color,transform] duration-500 ease-out ${
                      on ? "border-ruby bg-ruby text-white" : "border-white/15 text-white/50"
                    }`}
                  >
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link href={tab.all.href} className="link-arrow">
            {tab.all.label} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <p className="text-[0.98rem] text-white/60">
            Votre cas n&apos;est pas dans la liste ?{" "}
            <Link href="/contact" className="font-semibold text-white underline decoration-ruby decoration-2 underline-offset-4">
              Décrivez-le-nous
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
