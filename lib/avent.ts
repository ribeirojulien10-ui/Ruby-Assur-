import { AVENT_DAYS, type AventDay } from "./avent-data";

export type { AventDay };

/**
 * Calendrier de l'Avent 2026 : la case N est publiée sur le site le N décembre à minuit (heure de Paris).
 * En décembre, Paris est à UTC+1 : minuit Paris = 23 h UTC la veille. (Facebook reste à 19 h, 12 h le 25.)
 */
export function publishAt(n: number): number {
  return Date.UTC(2026, 11, n - 1, 23, 0, 0);
}

/** La carte « newsletter » reste proposée jusqu'au 3 janvier 2027 inclus. */
export const AVENT_END = Date.UTC(2027, 0, 3, 23, 0, 0);

export function publishedDays(now: number = Date.now()): AventDay[] {
  return AVENT_DAYS.filter((d) => publishAt(d.n) <= now);
}

export function latestDay(now: number = Date.now()): AventDay | null {
  const p = publishedDays(now);
  return p.length ? p[p.length - 1] : null;
}

export function getDay(n: number): AventDay | undefined {
  return AVENT_DAYS.find((d) => d.n === n);
}

export function dayLabel(n: number): string {
  return n === 25 ? "25 décembre" : n === 1 ? "1er décembre" : `${n} décembre`;
}

/** Lien vers la page du site liée à la case, avec repère de mesure « newsletter du site ». */
export function trackedPath(d: AventDay): string {
  const sep = d.path.includes("?") ? "&" : "?";
  return `${d.path}${sep}utm_source=site&utm_medium=newsletter&utm_campaign=avent2026&utm_content=case${String(d.n).padStart(2, "0")}`;
}
