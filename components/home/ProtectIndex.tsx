"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { productPhoto } from "@/lib/photos";

type Item = { slug: string; name: string; tagline: string };

/**
 * Index des assurances : un sélecteur Particuliers / Professionnels (curseur sur ressort),
 * une liste éditoriale et, sur grand écran, une photographie qui change en fondu selon la ligne survolée.
 */
export function ProtectIndex({ particuliers, pros }: { particuliers: Item[]; pros: Item[] }) {
  const [aud, setAud] = useState<0 | 1>(0);
  const [hover, setHover] = useState<string | null>(null);
  const list = aud === 0 ? particuliers : pros;
  const current = list.find((p) => p.slug === hover && productPhoto[p.slug]) ?? list.find((p) => productPhoto[p.slug]) ?? list[0];
  const shown = productPhoto[current.slug];
  const keys = Array.from(new Set(Object.values(productPhoto).filter(Boolean))) as string[];

  return (
    <div>
      <div role="group" aria-label="Vous êtes" className="relative inline-grid grid-cols-2 rounded-2xl bg-stone p-1 ring-1 ring-line">
        <span
          aria-hidden="true"
          className="absolute bottom-1 left-1 top-1 w-[calc(50%-0.25rem)] rounded-xl bg-white shadow-[0_1px_2px_rgb(20_61_74/.08),0_8px_18px_-8px_rgb(20_61_74/.3)] transition-transform duration-500 [transition-timing-function:cubic-bezier(.34,1.35,.5,1)]"
          style={{ transform: `translateX(${aud * 100}%)` }}
        />
        {["Particuliers", "Professionnels"].map((l, i) => (
          <button
            key={l}
            type="button"
            aria-pressed={aud === i}
            onClick={() => { setAud(i as 0 | 1); setHover(null); }}
            className={`relative min-h-[2.75rem] px-5 text-[0.95rem] font-semibold transition-colors ${aud === i ? "text-night" : "text-ink-muted hover:text-night"}`}
          >
            {l}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
        {/* Photographie (grand écran) */}
        <div aria-hidden="true" className="relative hidden aspect-[4/5] overflow-hidden rounded-[2rem] bg-night shadow-[0_40px_80px_-40px_rgb(10_34_42/.6)] lg:sticky lg:top-28 lg:block">
          {keys.map((k) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={k}
              src={`/images/photos/${k}.webp`}
              alt=""
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover [filter:saturate(.8)] transition-[opacity,transform] duration-[900ms] ease-out ${shown === k ? "scale-100 opacity-100" : "scale-[1.04] opacity-0"}`}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-night-950/75 via-transparent to-transparent" />
          <p className="absolute inset-x-7 bottom-6 font-display text-[1.9rem] leading-tight tracking-[-0.02em] text-white">{current.name}</p>
        </div>

        <ul key={aud} className="border-t border-line">
          {list.map((p, i) => {
            const k = productPhoto[p.slug];
            return (
              <li key={p.slug} className="animate-fade-up" style={{ animationDelay: `${i * 45}ms` }}>
                <Link
                  href={`/${p.slug}`}
                  onPointerEnter={() => setHover(p.slug)}
                  onFocus={() => setHover(p.slug)}
                  className="group grid grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-4 border-b border-line py-4 transition-colors sm:py-5"
                >
                  <span className="grid h-[3.25rem] w-[3.25rem] place-items-center overflow-hidden rounded-[0.9rem] bg-sage-soft text-night">
                    {k ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={`/images/photos/${k}-640.webp`} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
                    ) : (
                      <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[1.05rem] font-semibold tracking-[-0.01em] text-ink sm:text-[1.12rem]">{p.name}</span>
                    <span className="mt-0.5 block text-[0.92rem] leading-snug text-ink-muted">{p.tagline}</span>
                  </span>
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-line text-night transition duration-300 group-hover:translate-x-0.5 group-hover:border-night group-hover:bg-night group-hover:text-white">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
