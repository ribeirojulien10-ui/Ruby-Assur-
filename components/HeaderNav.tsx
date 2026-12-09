"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, Menu, Phone, X } from "lucide-react";
import { Logo } from "./Logo";

export interface NavMenu {
  key: string;
  label: string;
  href: string;
  allLabel: string;
  items: { href: string; label: string; hint: string }[];
}

const links = [
  { href: "/a-propos", label: "À propos" },
  { href: "/contact", label: "Contact" },
];

const fmtPhone = (p: string) => p.replace(/(\d{2})(?=\d)/g, "$1 ").trim();

export function HeaderNav({ menus, phone }: { menus: NavMenu[]; phone: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const root = useRef<HTMLElement>(null);

  // v3 : en-tête grenat sur tout le site ; transparent au-dessus du rubis de l'accueil tant qu'on n'a pas défilé.
  // Il repasse en clair uniquement quand le menu mobile (clair) est ouvert.
  const overDark = !mobile;
  const glass = pathname === "/" && !scrolled ? "border-transparent bg-transparent" : "border-white/10 bg-night-950/85 backdrop-blur-xl";

  useEffect(() => {
    setOpen(null);
    setMobile(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setMobile(false);
      }
    };
    const onClick = (e: MouseEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, []);

  // Verrouille le défilement derrière le menu mobile, et retire la barre de contact pendant ce temps.
  useEffect(() => {
    document.body.style.overflow = mobile ? "hidden" : "";
    if (mobile) document.documentElement.dataset.menuOpen = "true";
    else delete document.documentElement.dataset.menuOpen;
    return () => {
      document.body.style.overflow = "";
      delete document.documentElement.dataset.menuOpen;
    };
  }, [mobile]);

  const hoverOpen = (key: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(key);
  };
  const hoverClose = () => {
    closeTimer.current = setTimeout(() => setOpen(null), 160);
  };

  const active = (href: string) => pathname === href || pathname.startsWith(href + "/");
  const linkTone = overDark ? "text-white/80 hover:text-white hover:bg-white/10" : "text-ink-soft hover:text-night hover:bg-night/5";

  return (
    <>
      <header
        ref={root}
        className={`${overDark ? `on-dark ${glass}` : "border-line bg-paper"} sticky top-0 z-50 border-b transition-[background-color,border-color] duration-300`}
      >
        <div className="mx-auto flex h-[var(--header-h)] w-full max-w-page items-center justify-between gap-4 px-gutter">
          <Link href="/" aria-label="Ruby Assur' — Accueil" className="shrink-0 rounded-md">
            <Logo tone={overDark ? "light" : "dark"} />
          </Link>

          {/* Navigation ordinateur */}
          <nav aria-label="Navigation principale" className="hidden items-center gap-1 lg:flex">
            {menus.map((m) => (
              <div key={m.key} className="relative" onMouseEnter={() => hoverOpen(m.key)} onMouseLeave={hoverClose}>
                <button
                  type="button"
                  aria-expanded={open === m.key}
                  aria-haspopup="true"
                  aria-controls={`menu-${m.key}`}
                  onClick={() => setOpen(open === m.key ? null : m.key)}
                  className={`flex min-h-[2.75rem] items-center gap-1.5 rounded-full px-4 text-[0.98rem] font-medium transition-colors ${linkTone} ${active(m.href) ? (overDark ? "!text-white" : "!text-night") : ""}`}
                >
                  {m.label}
                  <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${open === m.key ? "rotate-180" : ""}`} aria-hidden="true" />
                </button>
                {open === m.key && (
                  <div id={`menu-${m.key}`} className="absolute left-1/2 top-full z-50 w-[38rem] -translate-x-1/2 origin-top pt-3 animate-menu-in">
                    <div className="overflow-hidden rounded-lg bg-white shadow-lift ring-1 ring-night/10">
                      <ul className="grid grid-cols-2 gap-px bg-line">
                        {m.items.map((it) => (
                          <li key={it.href} className="bg-white">
                            <Link href={it.href} className="group block h-full p-4 transition-colors hover:bg-stone-soft" onClick={() => setOpen(null)}>
                              <span className="flex items-center justify-between text-[0.98rem] font-semibold text-night">
                                {it.label}
                                <ArrowRight className="h-4 w-4 -translate-x-1 text-ruby opacity-0 transition duration-200 group-hover:translate-x-0 group-hover:opacity-100" aria-hidden="true" />
                              </span>
                              <span className="mt-1 line-clamp-2 block text-[0.84rem] leading-5 text-ink-muted">{it.hint}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <Link href={m.href} className="flex items-center justify-between bg-stone px-4 py-3.5 text-sm font-semibold text-night transition-colors hover:bg-stone-deep" onClick={() => setOpen(null)}>
                        {m.allLabel}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            ))}
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active(l.href) ? "page" : undefined}
                className={`flex min-h-[2.75rem] items-center rounded-full px-4 text-[0.98rem] font-medium transition-colors ${linkTone} ${active(l.href) ? (overDark ? "!text-white" : "!text-night") : ""}`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="hidden items-center gap-4 lg:flex">
            <a href={`tel:${phone}`} className={`flex min-h-[2.75rem] items-center gap-2 text-[0.98rem] font-semibold ${overDark ? "text-white" : "text-night"}`}>
              <Phone className={`h-4 w-4 ${overDark ? "text-ruby-glow" : "text-ruby"}`} aria-hidden="true" />
              {fmtPhone(phone)}
            </a>
            <Link href="/contact" className="btn-primary btn-sm">
              Demander un devis
            </Link>
          </div>

          {/* Mobile : le devis reste à un geste, le menu à côté */}
          <div className="flex items-center gap-2 lg:hidden">
            {!mobile && (
              <Link href="/contact" className="btn-primary btn-sm whitespace-nowrap !px-4 max-[359px]:!px-3 max-[359px]:text-[0.82rem]">
                Devis gratuit
              </Link>
            )}
            <button
              type="button"
              className={`grid h-11 w-11 place-items-center rounded-full transition-colors ${overDark ? "text-white hover:bg-white/10" : "text-night hover:bg-night/5"}`}
              aria-label={mobile ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={mobile}
              aria-controls="menu-mobile"
              onClick={() => setMobile(!mobile)}
            >
              {mobile ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* Tiroir mobile : une vraie page de navigation. Rendu HORS de l'en-tête (backdrop-filter piégerait le fixed). */}
      {mobile && (
        <div id="menu-mobile" className="fixed inset-x-0 bottom-0 top-[var(--header-h)] z-[60] flex animate-fade flex-col overflow-y-auto bg-paper lg:hidden">
          <nav aria-label="Navigation mobile" className="flex-1 px-gutter pb-6 pt-2">
            {menus.map((m) => (
              <details key={m.key} className="group border-b border-line" open={active(m.href)}>
                <summary className="flex min-h-[4.25rem] cursor-pointer list-none items-center justify-between">
                  <span className="display text-[1.85rem] text-night">{m.label}</span>
                  <ChevronDown className="h-5 w-5 text-ruby transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="pb-4">
                  {m.items.map((it) => (
                    <li key={it.href}>
                      <Link href={it.href} className="flex min-h-[3rem] items-center justify-between text-[1.05rem] text-ink-soft active:text-night">
                        {it.label}
                        <ArrowRight className="h-4 w-4 text-ruby" aria-hidden="true" />
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link href={m.href} className="link-arrow text-[0.95rem]">
                      {m.allLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </li>
                </ul>
              </details>
            ))}
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="display flex min-h-[4.25rem] items-center border-b border-line text-[1.85rem] text-night">
                {l.label}
              </Link>
            ))}
          </nav>
          <div className="sticky bottom-0 grid grid-cols-2 gap-3 border-t border-line bg-paper px-gutter py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <a href={`tel:${phone}`} className="btn-outline w-full">
              <Phone className="h-4 w-4" aria-hidden="true" /> Appeler
            </a>
            <Link href="/contact" className="btn-primary w-full">
              Devis gratuit
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
