import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { AVENT_DAYS } from "@/lib/avent-data";
import { dayLabel, publishAt } from "@/lib/avent";

// La liste dépend de l'heure : une case apparaît à sa date de publication.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Calendrier de l'Avent 2026",
  description: "Une case par jour jusqu'à Noël : bons à savoir sur l'assurance, coulisses du cabinet et situations concrètes, par Ruby Assur', courtier en assurances.",
  alternates: { canonical: "/avent" },
};

export default function AventPage() {
  const now = Date.now();
  const published = AVENT_DAYS.filter((d) => publishAt(d.n) <= now).reverse();
  const next = AVENT_DAYS.find((d) => publishAt(d.n) > now);
  return (
    <>
      <section className="bg-ivory">
        <div className="mx-auto w-full max-w-page px-gutter py-section">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-champagne-ink">Décembre 2026</p>
          <h1 className="mt-3 text-display-lg text-night">
            Le calendrier de l'Avent <em className="text-champagne-deep">Ruby Assur'</em>
          </h1>
          <p className="mt-4 max-w-prose text-lead text-ink-soft">
            Une case par jour jusqu'à Noël : un bon à savoir, un coup d'œil dans les coulisses du cabinet ou une situation concrète. Sans jargon.
          </p>
          {next && (
            <p className="mt-4 text-sm text-ink-muted">
              Prochaine case : {dayLabel(next.n)} à minuit.
            </p>
          )}
        </div>
      </section>
      <section>
        <div className="mx-auto w-full max-w-page px-gutter py-section">
          {published.length === 0 ? (
            <p className="text-lead text-ink-soft">La première case ouvre le 1er décembre à minuit.</p>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {published.map((d) => (
                <li key={d.n}>
                  <Link href={`/avent/${d.n}`} className="group block overflow-hidden rounded-lg bg-white shadow-card transition hover:shadow-lift">
                    <Image src={d.image} alt="" width={720} height={900} className="h-auto w-full" />
                    <div className="p-4">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-champagne-ink">{dayLabel(d.n)}</p>
                      <p className="mt-1 font-display text-lg text-night group-hover:underline">{d.title}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
