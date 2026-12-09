"use client";
import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { DEMO_MODE } from "@/lib/demo";

const calLink = process.env.NEXT_PUBLIC_CAL_LINK;

export function BookingButton({ label = "Prendre RDV", className = "" }: { label?: string; className?: string }) {
  const [notice, setNotice] = useState(false);

  // PRÉVERSION : aucun rendez-vous réel ne peut être réservé depuis la démonstration.
  if (DEMO_MODE) {
    return (
      <span className="relative grid">
        <button type="button" onClick={() => setNotice((v) => !v)} aria-expanded={notice} className={`btn-outline ${className}`}>
          <CalendarDays className="h-4 w-4" aria-hidden="true" /> {label}
        </button>
        {notice && (
          <span role="status" className="absolute left-0 top-full z-20 mt-2 w-64 rounded-md bg-night px-4 py-3 text-[0.85rem] leading-5 text-white shadow-lift">
            Démonstration : l&apos;agenda de Julien n&apos;est pas relié à cette préversion.
          </span>
        )}
      </span>
    );
  }

  if (!calLink) {
    return (
      <button disabled className={`btn-outline cursor-not-allowed opacity-50 ${className}`} title="Prise de RDV bientôt disponible">
        {label} (bientôt)
      </button>
    );
  }
  return (
    <a href={calLink} target="_blank" rel="noopener noreferrer" className={`btn-outline ${className}`}>
      <CalendarDays className="h-4 w-4" aria-hidden="true" /> {label}
    </a>
  );
}
