import { iso, type PortalContext } from "./context";
import { all, get, run } from "./db";
import { newId } from "./ids";
import { resendSender, type Sender } from "./notify";
import { DEFAULT_REMINDER_CONFIG, selectDueReminders, type Candidate } from "./reminder-policy";
import { deriveStatus, firstName, linkStateOf, computeProgress, answersOf } from "./rules";
import { decryptToken } from "./secret";
import type { ItemRow, RequestRow } from "./types";

/**
 * Relances AUTOMATIQUES au client (24 h puis 48 h après sa dernière action, 2 maximum).
 * DÉSACTIVÉES par défaut : rien ne part tant que PORTAL_REMINDERS_ENABLED n'est pas « true ».
 * Envoi uniquement en journée (9 h–19 h, heure de Paris, du lundi au vendredi).
 * Le message ne contient aucune donnée sensible : le prénom et le lien personnel du client.
 */
export function inSendingWindow(now: Date): boolean {
  const parts = new Intl.DateTimeFormat("fr-FR", { timeZone: "Europe/Paris", hour: "numeric", weekday: "short", hourCycle: "h23" }).formatToParts(now);
  const hour = Number(parts.find((p) => p.type === "hour")?.value);
  const wd = parts.find((p) => p.type === "weekday")?.value ?? "";
  return hour >= 9 && hour < 19 && !/^(sam|dim)/i.test(wd);
}

export async function runReminders(ctx: PortalContext, send: Sender = resendSender): Promise<{ sent: number; skipped?: string }> {
  const cfg = { ...DEFAULT_REMINDER_CONFIG, enabled: process.env.PORTAL_REMINDERS_ENABLED === "true" };
  if (!cfg.enabled) return { sent: 0, skipped: "désactivé" };
  if (!inSendingWindow(ctx.now())) return { sent: 0, skipped: "hors plage horaire" };

  const rows = await all<RequestRow & { email: string | null; full_name: string; auto_reminders: number }>(
    ctx.db,
    "SELECT r.*, c.email, c.full_name FROM requests r JOIN clients c ON c.id = r.client_id WHERE r.closed_at IS NULL AND r.is_demo = 0",
  );
  const candidates: Candidate[] = [];
  const byId = new Map<string, (typeof rows)[number]>();
  for (const r of rows) {
    if (!r.email) continue;
    const items = await all<ItemRow>(ctx.db, "SELECT * FROM request_items WHERE request_id = ?", r.id);
    const p = computeProgress(items, answersOf(r));
    const past = await all<{ created_at: string }>(ctx.db, "SELECT created_at FROM reminders WHERE request_id = ? AND channel = 'auto_email' ORDER BY created_at", r.id);
    candidates.push({
      id: r.id,
      status: deriveStatus(r, items),
      linkState: linkStateOf(r, ctx.now()),
      autoRemindersAllowed: r.auto_reminders !== 0,
      hasMissingOrToReplace: true,
      lastClientActivityAt: r.last_activity_at,
      remindersSent: past.length,
      lastReminderAt: past.length ? past[past.length - 1].created_at : null,
    });
    byId.set(r.id, r);
    void p;
  }
  let sent = 0;
  for (const id of selectDueReminders(candidates, cfg, ctx.now())) {
    const r = byId.get(id)!;
    const token = r.token_enc ? decryptToken(r.token_enc) : null;
    if (!token || !r.email) continue;
    try {
      await send({
        to: r.email,
        subject: "Votre dossier Ruby Assur' : il manque encore quelques éléments",
        text:
          `Bonjour ${firstName(r.full_name)},\n\n` +
          `Pour avancer sur votre dossier, il manque encore quelques éléments. Vous pouvez les compléter en quelques minutes ici :\n` +
          `${ctx.baseUrl.replace(/\/$/, "")}/documents/${token}\n\n` +
          `Si vous avez déjà tout envoyé ou ne souhaitez plus donner suite, répondez simplement à ce message.\n\n` +
          `Julien — Ruby Assur'\n`,
      });
      await run(ctx.db, "INSERT INTO reminders(id, request_id, channel, missing_count, created_at) VALUES (?,?,?,?,?)", newId(), id, "auto_email", 0, iso(ctx));
      sent++;
    } catch {
      /* échec d'envoi : on réessaiera au prochain passage, sans bloquer les autres dossiers */
    }
  }
  void get;
  return { sent };
}
