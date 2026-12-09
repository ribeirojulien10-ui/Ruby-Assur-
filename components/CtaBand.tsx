import Link from "next/link";
import { ArrowRight, Phone } from "lucide-react";
import { BookingButton } from "./BookingEmbed";
import { Gem } from "./Gem";

const phone = process.env.NEXT_PUBLIC_PHONE ?? "0671551931";
const fmtPhone = (p: string) => p.replace(/(\d{2})(?=\d)/g, "$1 ").trim();

/** Bandeau de fin de page : les trois façons réelles de contacter le cabinet, sous une arche. */
export function CtaBand({
  title = "Parlons de votre assurance.",
  text = "Décrivez votre besoin en quelques minutes : devis gratuit et sans engagement, réponse sous 24 h.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="on-dark vault-sky relative isolate overflow-hidden text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 top-10 mx-auto w-[min(92%,44rem)] rounded-t-[999px] border border-b-0 border-brass/30">
        <Gem className="absolute left-1/2 top-0 h-9 w-9 -translate-x-1/2 -translate-y-1/2" />
      </div>
      <div className="relative mx-auto flex w-full max-w-page flex-col items-center px-gutter pb-section pt-32 text-center sm:pt-40">
        <h2 className="display max-w-[16ch] text-display-lg text-white">{title}</h2>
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
