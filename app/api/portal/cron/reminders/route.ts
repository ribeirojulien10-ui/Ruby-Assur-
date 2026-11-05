import { timingSafeEqual } from "node:crypto";
import { defaultContext } from "@/lib/portal/context";
import { gate, json } from "@/lib/portal/http";
import { runReminders } from "@/lib/portal/reminders";

export const dynamic = "force-dynamic";

/** Appelée par le planificateur de Vercel (en-tête Authorization: Bearer CRON_SECRET) — jamais par un visiteur. */
export async function GET(req: Request) {
  const g = gate();
  if (g) return g;
  const secret = process.env.CRON_SECRET;
  const got = req.headers.get("authorization") ?? "";
  const expected = `Bearer ${secret ?? ""}`;
  const ok = !!secret && got.length === expected.length && timingSafeEqual(Buffer.from(got), Buffer.from(expected));
  if (!ok) return json({ error: "Non autorisé." }, 401);
  return json(await runReminders(await defaultContext()));
}
