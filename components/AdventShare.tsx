"use client";

import { useState } from "react";
import { Facebook, Link2, MessageCircle } from "lucide-react";

/** Boutons de partage de la case : Facebook, WhatsApp, copie du lien. */
export function AdventShare({ url, text }: { url: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const enc = encodeURIComponent;
  const btn =
    "inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold text-night transition hover:border-champagne-deep hover:text-champagne-ink";
  return (
    <div className="flex flex-wrap gap-2">
      <a className={btn} href={`https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`} target="_blank" rel="noopener noreferrer">
        <Facebook className="h-4 w-4" aria-hidden="true" /> Facebook
      </a>
      <a className={btn} href={`https://wa.me/?text=${enc(`${text} ${url}`)}`} target="_blank" rel="noopener noreferrer">
        <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp
      </a>
      <button
        type="button"
        className={btn}
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            /* presse-papiers indisponible : rien à faire */
          }
        }}
      >
        <Link2 className="h-4 w-4" aria-hidden="true" /> {copied ? "Lien copié" : "Copier le lien"}
      </button>
    </div>
  );
}
