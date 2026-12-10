import Link from "next/link";
import { Contours } from "@/components/brand/Contours";
import { ArrowRight, Phone } from "lucide-react";
import { BookingButton } from "./BookingEmbed";

const phone = process.env.NEXT_PUBLIC_PHONE ?? "0671551931";
const fmtPhone = (p: string) => p.replace(/(\d{2})(?=\d)/g, "$1 ").trim();

/** Bandeau de fin de page : les trois façons réelles de contacter le cabinet, sur les lignes de niveau. */
export function CtaBand({
  title = "Parlons de votre assurance.",
  text = "Décrivez votre besoin en quelques minutes : devis gratuit et sans engagement, réponse sous 24 h.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="on-dark ruby-night grain relative isolate overflow-hidden text-white">
      <Contours className="absolute left-1/2 top-1/2 w-[160%] -translate-x-1/2 -translate-y-1/2 lg:w-[80%]" opacity={0.2} />
      <div className="relative mx-auto flex w-full max-w-page flex-col items-center px-gutter py-section text-center">
        <p className="eyebrow">Gratuit · sans engagement</p>
        <h2 className="mt-5 max-w-[14ch] text-display-xl text-white">{title}</h2>
        <p className="mt-5 max-w-lg text-lead text-white/75">{text}</p>
        <div className="mt-9 grid w-full max-w-sm gap-3 sm:flex sm:max-w-none sm:justify-center">
          <Link href="/contact" className="btn-primary">
            Demander un devis <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <a href={`tel:${phone}`} className="btn-outline">
            <Phone className="h-4 w-4" aria-hidden="true" /> {fmtPhone(phone)}
          </a>
          <BookingButton label="Prendre RDV" />
        </div>
      </div>
    </section>
  );
}
