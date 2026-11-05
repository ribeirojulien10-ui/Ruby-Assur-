import { createHmac } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

// TOTP (RFC 6238) pour les tests : 30 s, 6 chiffres, HMAC-SHA1.
const b32 = (s: string) => {
  const a = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = "";
  for (const c of s.replace(/=+$/, "")) bits += a.indexOf(c).toString(2).padStart(5, "0");
  return Buffer.from(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
};
const totp = (secret: string) => {
  const c = Buffer.alloc(8);
  c.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const h = createHmac("sha1", b32(secret)).update(c).digest();
  const o = h[h.length - 1] & 15;
  return String(((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000)).padStart(6, "0");
};

describe("Double authentification (TOTP)", () => {
  it("après activation, la connexion par mot de passe seul ne suffit plus ; le code ouvre la session", async () => {
    process.env.PORTAL_DATA_DIR = fs.mkdtempSync(path.join(os.tmpdir(), "ruby-2fa-"));
    process.env.BETTER_AUTH_SECRET = "test-secret-test-secret-test-secret-32chars!!";
    delete process.env.DATABASE_URL;
    const { buildAuth } = await import("@/lib/auth");
    const { getMigrations } = await import("better-auth/db/migration");
    const auth = buildAuth({ allowSignUp: true });
    await (await getMigrations(auth.options)).runMigrations();

    const email = "julien@example.invalid";
    const password = "Mot-de-passe-fictif-12!";
    await auth.api.signUpEmail({ body: { email, password, name: "Julien Test" } });

    // connexion initiale (2FA pas encore active) : session normale
    const first = await auth.api.signInEmail({ body: { email, password }, asResponse: true });
    const cookie = (first.headers.getSetCookie() ?? []).map((c) => c.split(";")[0]).join("; ");
    expect(cookie).toContain("session_token");

    // activation : secret + codes de secours, puis premier code valide
    const enabled = (await auth.api.enableTwoFactor({ body: { password }, headers: new Headers({ cookie }) })) as { totpURI: string; backupCodes: string[] };
    expect(enabled.backupCodes.length).toBeGreaterThanOrEqual(8);
    const secret = new URL(enabled.totpURI).searchParams.get("secret")!;
    await auth.api.verifyTOTP({ body: { code: totp(secret) }, headers: new Headers({ cookie }) });

    // nouvelle connexion : le mot de passe seul ne donne plus de session
    const second = await auth.api.signInEmail({ body: { email, password }, asResponse: true });
    const body = (await second.json()) as { twoFactorRedirect?: boolean };
    expect(body.twoFactorRedirect).toBe(true);
    const cookies2 = second.headers.getSetCookie() ?? [];
    // aucun cookie de session VALIDE (un cookie de session vidé / expiré est accepté)
    expect(cookies2.filter((c) => /session_token=[^;]+/.test(c) && !/Max-Age=0/i.test(c))).toEqual([]);
    expect(cookies2.join(";")).toContain("two_factor");
    const pending = cookies2.map((c) => c.split(";")[0]).join("; ");

    // un mauvais code est refusé, le bon ouvre la session
    await expect(auth.api.verifyTOTP({ body: { code: "000000" }, headers: new Headers({ cookie: pending }) })).rejects.toBeTruthy();
    const ok = await auth.api.verifyTOTP({ body: { code: totp(secret) }, headers: new Headers({ cookie: pending }), asResponse: true });
    expect(ok.status).toBe(200);
    expect((ok.headers.getSetCookie() ?? []).join(";")).toContain("session_token");
  });
});
