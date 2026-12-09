"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, MessageCircle, Phone, X } from "lucide-react";
import { chatReplies, chatSuggestions, type ChatSuggestion } from "@/lib/site";

const phone = process.env.NEXT_PUBLIC_PHONE ?? "0671551931";
const wa = process.env.NEXT_PUBLIC_WHATSAPP ?? "33671551931";

/**
 * Barre de contact unique (remplace le bouton WhatsApp ET la bulle d'assistant, qui se superposaient).
 *  - Mobile : barre basse « Appeler · Une question ? · Devis », qui n'apparaît qu'après le premier écran.
 *  - Ordinateur : une seule pastille « Une question ? ».
 *  - « Une question ? » ouvre un panneau : réponses rapides (locales, sans IA ni appel externe) + WhatsApp + téléphone.
 *  - Elle s'efface pendant le bandeau cookies et le menu mobile (voir globals.css).
 */
export function ContactDock() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState<ChatSuggestion | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setAnswer(null);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    panel.current?.querySelector<HTMLElement>("button, a")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const onQuote = pathname.startsWith("/contact");
  const shown = visible || open;

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-[55] bg-night/40 animate-fade lg:bg-transparent" onClick={() => setOpen(false)} aria-hidden="true" />
      )}

      {open && (
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby="dock-title"
          className="fixed inset-x-0 bottom-0 z-[56] max-h-[85svh] overflow-y-auto rounded-t-xl bg-paper shadow-lift animate-sheet-in lg:inset-x-auto lg:bottom-24 lg:right-6 lg:w-[24rem] lg:origin-bottom-right lg:rounded-xl lg:animate-menu-in"
        >
          <div className="sticky top-0 flex items-center justify-between border-b border-line bg-paper px-5 py-4">
            <div>
              <p id="dock-title" className="display text-[1.35rem] leading-tight text-night">
                Une question ?
              </p>
              <p className="text-[0.85rem] text-ink-muted">Réponses indicatives, sans valeur contractuelle.</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Fermer" className="grid h-11 w-11 place-items-center rounded-full text-night hover:bg-night/5">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div className="px-5 py-4" aria-live="polite">
            {answer ? (
              <div className="animate-fade-up">
                <p className="text-[0.92rem] font-semibold text-night">{answer}</p>
                <p className="mt-2 text-[0.98rem] leading-7 text-ink-soft">{chatReplies[answer]}</p>
                <button type="button" onClick={() => setAnswer(null)} className="link-arrow mt-2 text-[0.92rem] text-ruby-ink">
                  Autre question
                </button>
              </div>
            ) : (
              <ul className="grid gap-2">
                {chatSuggestions.map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => setAnswer(s)}
                      className="flex min-h-[3rem] w-full items-center justify-between gap-3 rounded-md border border-line bg-white px-4 text-left text-[0.95rem] font-medium text-night transition-colors hover:border-night active:scale-[0.99]"
                    >
                      {s}
                      <ArrowRight className="h-4 w-4 shrink-0 text-ruby" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-line px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="btn-outline btn-sm">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.533 5.862L.057 23.57a.75.75 0 0 0 .914.914l5.657-1.476A11.95 11.95 0 0 0 12 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.75 9.75 0 0 1-4.98-1.366l-.36-.214-3.733.974.993-3.63-.234-.374A9.75 9.75 0 1 1 12 21.75z" />
              </svg>
              WhatsApp
            </a>
            <a href={`tel:${phone}`} className="btn-outline btn-sm">
              <Phone className="h-4 w-4" aria-hidden="true" /> Appeler
            </a>
            {!onQuote && (
              <Link href="/contact" className="btn-primary btn-sm col-span-2">
                Demander un devis gratuit
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Mobile : barre basse */}
      <div
        className={`dock fixed inset-x-0 bottom-0 z-50 border-t border-line bg-paper/95 px-3 pt-2.5 backdrop-blur-md transition-[opacity,transform] duration-300 ease-out pb-[max(0.625rem,env(safe-area-inset-bottom))] lg:hidden ${
          shown && !open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"
        }`}
      >
        <div className={`mx-auto grid max-w-md gap-2 ${onQuote ? "grid-cols-2" : "grid-cols-[auto_auto_1fr]"}`}>
          <a href={`tel:${phone}`} className="btn-outline btn-sm !px-4" aria-label="Appeler Ruby Assur'">
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span className={onQuote ? "" : "sr-only xs:not-sr-only"}>Appeler</span>
          </a>
          <button ref={trigger} type="button" onClick={() => setOpen(true)} aria-haspopup="dialog" className="btn-outline btn-sm whitespace-nowrap !px-4 max-[359px]:!px-3">
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Question
          </button>
          {!onQuote && (
            <Link href="/contact" className="btn-primary btn-sm whitespace-nowrap max-[359px]:!px-3">
              Devis gratuit
            </Link>
          )}
        </div>
      </div>

      {/* Ordinateur : une seule pastille */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`dock btn-night fixed bottom-6 right-6 z-50 hidden shadow-lift lg:inline-flex ${shown ? "opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}
      >
        {open ? <X className="h-4 w-4" aria-hidden="true" /> : <MessageCircle className="h-4 w-4" aria-hidden="true" />}
        {open ? "Fermer" : "Une question ?"}
      </button>
    </>
  );
}
