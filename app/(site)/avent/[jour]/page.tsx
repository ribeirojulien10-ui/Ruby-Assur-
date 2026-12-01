import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdventShare } from "@/components/AdventShare";
import { CtaBand } from "@/components/CtaBand";
import { dayLabel, getDay, publishAt, trackedPath } from "@/lib/avent";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ jour: string }> };

function resolve(jour: string) {
  const n = Number(jour);
  if (!Number.isInteger(n)) return undefined;
  const d = getDay(n);
  return d && publishAt(d.n) <= Date.now() ? d : undefined;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = resolve((await params).jour);
  if (!d) return { title: "Calendrier de l'Avent 2026" };
  return {
    title: `${d.title} · case ${d.n} du calendrier de l'Avent`,
    description: d.paras[0].slice(0, 155),
    alternates: { canonical: `/avent/${d.n}` },
    openGraph: { images: [{ url: d.image, width: 720, height: 900 }] },
  };
}

export default async function AventDayPage({ params }: Props) {
  const d = resolve((await params).jour);
  if (!d) notFound();
  const url = `https://rubyassur.fr/avent/${d.n}`;
  return (
    <>
      <article className="mx-auto w-full max-w-page px-gutter py-section">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-champagne-ink">
          Calendrier de l'Avent · case {d.n} · {dayLabel(d.n)}
        </p>
        <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,26rem)_1fr] lg:items-start">
          <Image src={d.image} alt={`Visuel de la case ${d.n}`} width={720} height={900} className="h-auto w-full rounded-lg shadow-lift" priority />
          <div>
            <h1 className="text-display-md text-night">
              {d.title} <span aria-hidden="true">{d.emoji}</span>
            </h1>
            <div className="mt-5 space-y-4 text-lead text-ink-soft">
              {d.paras.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            {d.question && (
              <p className="mt-6 rounded-lg bg-ivory p-4 text-ink">
                <span aria-hidden="true">💬 </span>
                {d.question}{" "}
                <Link href="/contact" className="font-semibold underline">
                  Répondez-nous ici
                </Link>
                .
              </p>
            )}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link href={trackedPath(d)} className="btn-gold justify-center">
                {d.path === "/" ? "Découvrir le cabinet" : "Voir la page liée"}
              </Link>
              <Link href="/avent" className="btn-outline justify-center">
                Toutes les cases
              </Link>
            </div>
            <div className="mt-8">
              <p className="mb-3 text-sm font-semibold text-night">
                <span aria-hidden="true">🔁 </span>
                {d.share}
              </p>
              <AdventShare url={url} text={`${d.title} · Calendrier de l'Avent Ruby Assur'`} />
            </div>
          </div>
        </div>
      </article>
      <CtaBand />
    </>
  );
}
