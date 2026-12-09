"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowRight } from "lucide-react";

type Item = { slug: string; name: string; tagline: string };

/**
 * « Que voulez-vous protéger ? » : un index éditorial des assurances, en deux publics.
 * Le visiteur choisit son public (onglets accessibles au clavier : flèches gauche/droite), puis une ligne = une assurance.
 * Chaque ligne mène à la page de l'assurance (garanties, pièces à préparer, devis pré-rempli).
 */
export function ProductIndex({ particuliers, pros }: { particuliers: Item[]; pros: Item[] }) {
  const tabs = [
    { key: "part", label: "Particuliers", title: "Pour vous et vos proches", list: particuliers, all: { href: "/particuliers", label: "Toutes les assurances particuliers" } },
    { key: "pro", label: "Professionnels", title: "Pour votre activité", list: pros, all: { href: "/professionnels", label: "Toutes les assurances professionnelles" } },
  ];
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = tabs[active];

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (active + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    setActive(next);
    refs.current[next]?.focus();
  };

  return (
    <div>
      <div role="tablist" aria-label="Choisir un public" className="relative inline-grid grid-cols-2 rounded-full bg-white p-1 shadow-card" onKeyDown={onKey}>
        <span
          aria-hidden="true"
          className="absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-night transition-transform duration-300 ease-out"
          style={{ transform: `translateX(${active * 100}%)` }}
        />
        {tabs.map((t, i) => (
          <button
            key={t.key}
            ref={(n) => {
              refs.current[i] = n;
            }}
            role="tab"
            id={`tab-${t.key}`}
            aria-selected={active === i}
            aria-controls={`panel-${t.key}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            className={`relative z-10 min-h-[2.75rem] rounded-full px-5 text-[0.98rem] font-semibold transition-colors duration-300 sm:px-7 ${active === i ? "text-white" : "text-ink-soft hover:text-night"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div key={tab.key} role="tabpanel" id={`panel-${tab.key}`} aria-labelledby={`tab-${tab.key}`} className="mt-10 animate-fade-up">
        <h3 className="sr-only">{tab.title}</h3>
        <ul className="border-t border-night/15">
          {tab.list.map((p) => (
            <li key={p.slug} className="group relative border-b border-night/15">
              <Link href={`/${p.slug}`} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 py-4 pr-1 sm:py-6 lg:grid-cols-[minmax(0,26rem)_1fr_auto] lg:gap-10">
                <span className="display text-[1.45rem] leading-tight text-night transition-colors duration-200 group-hover:text-ruby-ink sm:text-[2rem]">{p.name}</span>
                <span className="col-span-2 row-start-2 text-[0.98rem] leading-6 text-ink-muted lg:col-span-1 lg:row-start-auto">{p.tagline}</span>
                <span className="col-start-2 row-start-1 grid h-11 w-11 place-items-center rounded-full border border-night/15 text-night transition-[background-color,border-color,color,transform] duration-300 ease-out group-hover:border-ruby group-hover:bg-ruby group-hover:text-white lg:col-start-auto lg:row-start-auto">
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link href={tab.all.href} className="link-arrow">
            {tab.all.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <p className="text-[0.98rem] text-ink-muted">
            Votre cas n&apos;est pas dans la liste ?{" "}
            <Link href="/contact" className="font-semibold text-night underline decoration-ruby decoration-2 underline-offset-4">
              Décrivez-le-nous
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
