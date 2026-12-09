import type { Metadata } from "next";
import { QuoteForm } from "@/components/QuoteForm";
import { BookingButton } from "@/components/BookingEmbed";
import { Gem } from "@/components/Gem";
import { Clock, Mail, Phone } from "lucide-react";

export const metadata: Metadata = {
  title: "Contact — Demande de devis gratuit",
  description: "Contactez Ruby Assur' pour une demande de devis gratuit en assurance auto, habitation, mutuelle, RC Pro et plus. Réponse sous 24h.",
  alternates: { canonical: "/contact" },
};

const phone = process.env.NEXT_PUBLIC_PHONE ?? "0671551931";
const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contact@rubyassur.fr";

const fmtPhone = (p: string) => p.replace(/(\d{2})(?=\d)/g, "$1 ").trim();

function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-4 border-t border-night/10 py-4 first:border-t-0 first:pt-0">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-night text-brass-light" aria-hidden="true">{icon}</span>
      <div className="min-w-0">
        <p className="text-[0.88rem] text-ink-muted">{label}</p>
        <div className="mt-0.5 text-[1.05rem] font-semibold text-night">{children}</div>
      </div>
    </div>
  );
}

/** Contact v2 : le formulaire passe en premier sur mobile (c'est l'action de la page), les coordonnées ensuite. */
export default function ContactPage() {
  return (
    <>
      <section className="on-dark vault-sky relative overflow-hidden text-white">
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-px right-[-14rem] top-10 hidden w-[34rem] rounded-t-[999px] border border-b-0 border-brass/25 md:block">
          <Gem className="absolute left-1/2 top-0 h-9 w-9 -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="relative mx-auto w-full max-w-page px-gutter pb-28 pt-10 sm:pb-32 lg:pt-16">
          <p className="eyebrow">Contact</p>
          <h1 className="display mt-4 max-w-3xl text-display-lg text-white">Votre devis gratuit, en trois étapes.</h1>
          <p className="mt-5 max-w-xl text-lead text-white/75">Décrivez votre besoin : Ruby Assur&apos; compare les offres et vous recontacte rapidement. Gratuit, sans engagement.</p>
        </div>
      </section>

      <section className="bg-paper pb-section">
        <div className="mx-auto grid w-full max-w-page gap-10 px-gutter lg:grid-cols-12 lg:items-start lg:gap-12">
          <div className="relative -mt-20 rounded-lg bg-white p-5 shadow-lift sm:-mt-24 sm:p-8 lg:col-span-7">
            <QuoteForm />
          </div>

          <aside aria-label="Coordonnées" className="lg:col-span-5 lg:pt-12">
            <h2 className="display text-display-sm text-night">Vous préférez parler à quelqu&apos;un ?</h2>
            <div className="mt-6">
              <Row icon={<Phone className="h-5 w-5" />} label="Téléphone">
                <a href={`tel:${phone}`} className="transition-colors hover:text-ruby-ink">{fmtPhone(phone)}</a>
              </Row>
              <Row icon={<Mail className="h-5 w-5" />} label="E-mail">
                <a href={`mailto:${email}`} className="break-all transition-colors hover:text-ruby-ink">{email}</a>
              </Row>
              <Row icon={<Clock className="h-5 w-5" />} label="Délai de réponse">Sous 24 h en jours ouvrés</Row>
            </div>

            <div className="mt-6 rounded-md bg-stone p-5">
              <p className="font-semibold text-night">Prendre rendez-vous</p>
              <p className="text-[0.92rem] text-ink-muted">Choisissez un créneau directement.</p>
              <BookingButton label="Choisir un créneau" className="mt-4 w-full" />
            </div>

            <p className="mt-6 text-[0.9rem] leading-6 text-ink-muted">
              <span className="font-semibold text-night">ORIAS 24007878</span>, SIREN 933 756 074, SASU Ruby Assur&apos;
            </p>
          </aside>
        </div>
      </section>
    </>
  );
}
