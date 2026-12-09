import Link from "next/link";
import { RubyStill } from "@/components/ruby/RubyStill";
import { ArrowRight, Phone } from "lucide-react";
import { BookingButton } from "./BookingEmbed";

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
    <section className="on-dark ruby-night grain relative isolate overflow-hidden text-white">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-6 flex justify-center">
        <RubyStill variant="cut" stillOnly={false} className="w-[min(58vw,15rem)]" />
      </div>
      <div className="relative mx-auto flex w-full max-w-page flex-col items-center px-gutter pb-section pt-[13.5rem] text-center sm:pt-60">
        <h2 className="display display-tight max-w-[14ch] text-display-xl text-white">{title}</h2>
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
