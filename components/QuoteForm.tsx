"use client";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Paperclip, X } from "lucide-react";
import { products } from "@/lib/products";
import { DEFAULT_TEMPLATES } from "@/lib/portal/default-templates";
import { trackQuoteConversion } from "@/lib/ads";
import { DEMO_MODE, DEMO_NOTICE } from "@/lib/demo";

/**
 * Demande de devis v2 : trois étapes courtes au lieu d'un long formulaire.
 *  1. L'assurance (grandes cases à toucher)  2. Les coordonnées  3. Précisions et documents (facultatif).
 * Mêmes champs, mêmes contrôles et même API qu'avant (/api/quote) : rien ne change côté traitement.
 * Pré-remplissage : prop `defaultInsurance` (pages d'assurance) ou `?assurance=<slug>` dans l'adresse.
 */

// Vercel refuse toute requête > 4,5 Mo (erreur 413) : 4 Mo de pièces jointes au total.
const MAX_TOTAL_SIZE = 4 * 1024 * 1024;
const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "contact@rubyassur.fr";
const fmtMo = (bytes: number) => (bytes / (1024 * 1024)).toFixed(1).replace(".", ",");
const PHONE_RE = /^0[0-9]{9}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_EXT = ["pdf", "jpg", "jpeg", "png", "doc", "docx"];
const extOf = (name: string) => name.split(".").pop()?.toLowerCase() ?? "";

const groups = [
  { label: "Pour vous et vos proches", items: products.filter((p) => p.audience === "particulier") },
  { label: "Pour votre activité", items: products.filter((p) => p.audience === "pro") },
];

type Step = 1 | 2 | 3;
type Errors = Partial<Record<"firstName" | "lastName" | "phone" | "email", string>>;

export function QuoteForm({ defaultInsurance = "" }: { defaultInsurance?: string }) {
  const [step, setStep] = useState<Step>(defaultInsurance ? 2 : 1);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ firstName: "", lastName: "", phone: "", email: "", insurance: defaultInsurance, message: "" });
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [fileError, setFileError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  // Le focus ne suit le changement d'étape que lorsqu'il vient d'une action du visiteur (jamais au chargement).
  const userMoved = useRef(false);

  // Pré-remplissage depuis l'adresse (?assurance=assurance-auto-moto) : arrive directement à l'étape 2.
  useEffect(() => {
    if (defaultInsurance) return;
    const slug = new URLSearchParams(window.location.search).get("assurance");
    if (slug && products.some((p) => p.slug === slug)) {
      setForm((f) => ({ ...f, insurance: slug }));
      setStep(2);
    }
  }, [defaultInsurance]);

  // Le titre de l'étape reçoit le focus à chaque changement (lecteurs d'écran, clavier).
  useEffect(() => {
    if (!userMoved.current) return;
    headingRef.current?.focus({ preventScroll: true });
    headingRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [step, submitted]);

  const go = (s: Step) => {
    userMoved.current = true;
    setStep(s);
  };

  const product = products.find((p) => p.slug === form.insurance);
  const fileNames = DEFAULT_TEMPLATES.find((t) => t.insuranceSlug === form.insurance)?.items.map((i) => i.label) ?? [];
  const docsHint = fileNames.length
    ? `Par exemple : ${fileNames.slice(0, 3).map((d) => (/^[A-Z]{2,}/.test(d) ? d : d.charAt(0).toLowerCase() + d.slice(1))).join(", ")}`
    : "Tout document utile à votre demande";

  function set<K extends keyof typeof form>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function chooseInsurance(slug: string) {
    set("insurance", slug);
    go(2);
  }

  function validateContact(): boolean {
    const e: Errors = {};
    if (!form.firstName.trim()) e.firstName = "Indiquez votre prénom.";
    if (!form.lastName.trim()) e.lastName = "Indiquez votre nom.";
    if (!PHONE_RE.test(form.phone.replace(/[\s.\-]/g, ""))) e.phone = "10 chiffres commençant par 0, par exemple 06 12 34 56 78.";
    if (!EMAIL_RE.test(form.email.trim())) e.email = "Une adresse complète, par exemple prenom@exemple.fr.";
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) document.getElementById(`q-${first}`)?.focus();
    return !first;
  }

  function addFiles(incoming: FileList | null) {
    if (!incoming) return;
    const next = [...files];
    let total = next.reduce((n, f) => n + f.size, 0);
    const tooBig: string[] = [];
    const wrongType: string[] = [];
    Array.from(incoming).forEach((f) => {
      if (!ALLOWED_EXT.includes(extOf(f.name))) {
        wrongType.push(f.name);
        return;
      }
      if (next.find((x) => x.name === f.name)) return;
      if (total + f.size > MAX_TOTAL_SIZE) {
        tooBig.push(f.name);
        return;
      }
      next.push(f);
      total += f.size;
    });
    setFiles(next);
    const errs: string[] = [];
    if (tooBig.length > 0) errs.push(`Taille totale limitée à 4 Mo (${tooBig.join(", ")} non ajouté). Pour des fichiers plus volumineux, envoyez-les par e-mail à ${CONTACT_EMAIL}.`);
    if (wrongType.length > 0) errs.push(`Format non accepté (PDF, JPG, PNG, DOC, DOCX) : ${wrongType.join(", ")}`);
    setFileError(errs.join(" "));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (step === 1) return;
    if (step === 2) {
      if (validateContact()) go(3);
      return;
    }
    if (!validateContact()) {
      go(2);
      return;
    }
    setSubmitError("");
    setLoading(true);
    try {
      // PRÉVERSION : la demande ne quitte jamais le navigateur (l'API est elle aussi verrouillée).
      if (DEMO_MODE) {
        await new Promise((r) => setTimeout(r, 700));
        userMoved.current = true;
        setSubmitted(true);
        return;
      }
      const fd = new FormData();
      Object.entries({ ...form, phone: form.phone.replace(/[\s.\-]/g, "") }).forEach(([k, v]) => fd.append(k, v));
      files.forEach((f) => fd.append("files", f));
      const honeypot = e.currentTarget.elements.namedItem("website") as HTMLInputElement | null;
      fd.append("website", honeypot?.value ?? "");
      const res = await fetch("/api/quote", { method: "POST", body: fd });
      if (res.status === 413) {
        setSubmitError(`Vos pièces jointes sont trop volumineuses (4 Mo maximum au total). Réduisez-les ou envoyez-les par e-mail à ${CONTACT_EMAIL}.`);
      } else if (res.ok) {
        userMoved.current = true;
        setSubmitted(true);
        trackQuoteConversion(); // uniquement si le serveur a confirmé l'envoi du devis
      } else {
        setSubmitError("Une erreur est survenue. Réessayez ou appelez le 06 71 55 19 31.");
      }
    } catch {
      setSubmitError("Une erreur est survenue. Réessayez ou appelez le 06 71 55 19 31.");
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <div className="on-dark animate-fade-up rounded-lg bg-night p-8 text-white sm:p-10" role="status">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-ruby" aria-hidden="true">
          <Check className="h-6 w-6" strokeWidth={2.5} />
        </span>
        <h2 ref={headingRef} tabIndex={-1} className="display mt-6 text-display-sm text-white [&:focus-visible]:outline-none">
          {DEMO_MODE ? "Demande prête, rien n'a été envoyé." : "Demande envoyée."}
        </h2>
        <p className="mt-3 max-w-md text-[1rem] leading-7 text-white/75">
          {DEMO_MODE ? DEMO_NOTICE : "Ruby Assur' vous recontacte rapidement."}
        </p>
        {DEMO_MODE && (
          <button
            type="button"
            className="btn-outline btn-sm mt-6"
            onClick={() => {
              setSubmitted(false);
              go(1);
              setFiles([]);
              setForm({ firstName: "", lastName: "", phone: "", email: "", insurance: "", message: "" });
            }}
          >
            Refaire le parcours
          </button>
        )}
      </div>
    );
  }

  const stepTitles: Record<Step, string> = {
    1: "Que souhaitez-vous assurer ?",
    2: "Comment vous joindre ?",
    3: "Un détail à ajouter ?",
  };

  const label = "mb-1.5 block text-[0.92rem] font-semibold text-night";
  const err = "mt-1.5 text-[0.85rem] text-danger";

  return (
    <form onSubmit={handleSubmit} noValidate className="relative">
      {/* Honeypot anti-spam : invisible pour les humains */}
      <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
        <label>
          Ne pas remplir
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      {/* Progression */}
      <div className="flex items-center justify-between gap-4">
        <p className="text-[0.88rem] font-medium text-ink-muted">Étape {step} sur 3</p>
        {step > 1 && (
          <button type="button" onClick={() => go((step - 1) as Step)} className="inline-flex min-h-[2.75rem] items-center gap-1.5 text-[0.9rem] font-semibold text-night">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Retour
          </button>
        )}
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((n) => (
          <span key={n} className="h-1 overflow-hidden rounded-full bg-line">
            <span className={`block h-full origin-left rounded-full bg-ruby transition-transform duration-500 ease-out ${n <= step ? "scale-x-100" : "scale-x-0"}`} />
          </span>
        ))}
      </div>

      <h2 ref={headingRef} tabIndex={-1} className="display mt-7 scroll-mt-28 text-display-sm text-night [&:focus-visible]:outline-none">
        {stepTitles[step]}
      </h2>

      {/* ── Étape 1 : l'assurance ── */}
      {step === 1 && (
        <div key="s1" className="mt-6 animate-fade-up space-y-7">
          {groups.map((g) => (
            <fieldset key={g.label}>
              <legend className="text-[0.92rem] font-semibold text-ink-muted">{g.label}</legend>
              <div className="mt-3 grid grid-cols-1 gap-2 xs:grid-cols-2">
                {g.items.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => chooseInsurance(p.slug)}
                    aria-pressed={form.insurance === p.slug}
                    className={`group flex min-h-[3.5rem] items-center justify-between gap-3 rounded-md border px-4 py-3 text-left text-[0.98rem] font-semibold transition-[border-color,background-color,transform] duration-200 ease-out active:scale-[0.98] ${
                      form.insurance === p.slug ? "border-ruby bg-ruby/5 text-night" : "border-line bg-white text-night hover:border-night"
                    }`}
                  >
                    {p.name}
                    <ArrowRight className="h-4 w-4 shrink-0 text-ruby transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
        </div>
      )}

      {/* ── Étape 2 : coordonnées ── */}
      {step === 2 && (
        <div key="s2" className="mt-6 animate-fade-up space-y-4">
          {product && (
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-stone px-4 py-3 text-[0.95rem] text-ink-soft">
              <span>
                Assurance : <strong className="font-semibold text-night">{product.name}</strong>
              </span>
              <button type="button" onClick={() => go(1)} className="min-h-[2.75rem] font-semibold text-ruby-ink underline underline-offset-4">
                Modifier
              </button>
            </p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="q-firstName" className={label}>Prénom</label>
              <input id="q-firstName" required autoComplete="given-name" value={form.firstName} onChange={(e) => set("firstName", e.target.value)} aria-invalid={!!errors.firstName} aria-describedby={errors.firstName ? "q-firstName-e" : undefined} className="field" />
              {errors.firstName && <p id="q-firstName-e" className={err}>{errors.firstName}</p>}
            </div>
            <div>
              <label htmlFor="q-lastName" className={label}>Nom</label>
              <input id="q-lastName" required autoComplete="family-name" value={form.lastName} onChange={(e) => set("lastName", e.target.value)} aria-invalid={!!errors.lastName} aria-describedby={errors.lastName ? "q-lastName-e" : undefined} className="field" />
              {errors.lastName && <p id="q-lastName-e" className={err}>{errors.lastName}</p>}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="q-phone" className={label}>Téléphone</label>
              <input id="q-phone" required type="tel" inputMode="tel" autoComplete="tel" value={form.phone} onChange={(e) => set("phone", e.target.value)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "q-phone-e" : undefined} className="field" />
              {errors.phone && <p id="q-phone-e" className={err}>{errors.phone}</p>}
            </div>
            <div>
              <label htmlFor="q-email" className={label}>E-mail</label>
              <input id="q-email" required type="email" inputMode="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? "q-email-e" : undefined} className="field" />
              {errors.email && <p id="q-email-e" className={err}>{errors.email}</p>}
            </div>
          </div>
          <button type="submit" className="btn-primary mt-2 w-full sm:w-auto">
            Continuer <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* ── Étape 3 : précisions et documents ── */}
      {step === 3 && (
        <div key="s3" className="mt-6 animate-fade-up space-y-5">
          <div>
            <label htmlFor="q-message" className={label}>
              Votre message <span className="font-normal text-ink-muted">(facultatif)</span>
            </label>
            <textarea id="q-message" rows={4} value={form.message} onChange={(e) => set("message", e.target.value)} className="field" placeholder="Votre situation, votre contrat actuel, vos questions…" />
          </div>

          <div>
            <p className={label}>
              Documents <span className="font-normal text-ink-muted">(facultatif)</span>
            </p>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex min-h-[3.5rem] w-full items-center gap-3 rounded-md border border-dashed border-night/30 bg-white px-4 py-3 text-left text-[0.95rem] text-ink-soft transition-colors hover:border-night hover:text-night"
            >
              <Paperclip className="h-4 w-4 shrink-0 text-ruby" aria-hidden="true" />
              <span>
                <span className="block font-semibold text-night">Joindre des documents</span>
                <span className="block text-[0.85rem] text-ink-muted">{docsHint}</span>
              </span>
            </button>
            <input ref={fileRef} type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" className="hidden" onChange={(e) => addFiles(e.target.files)} />
            {files.length > 0 && (
              <ul className="mt-2 space-y-1">
                {files.map((f) => (
                  <li key={f.name} className="flex items-center justify-between rounded-md bg-stone px-3 text-[0.88rem] text-ink-soft">
                    <span className="truncate py-2">{f.name}</span>
                    <button type="button" onClick={() => setFiles(files.filter((x) => x.name !== f.name))} aria-label={`Retirer ${f.name}`} className="grid h-11 w-11 shrink-0 place-items-center text-ink-muted hover:text-danger">
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {fileError && <p role="alert" className={err}>{fileError}</p>}
            <p className="mt-1.5 text-[0.82rem] text-ink-muted">
              PDF, JPG, PNG, DOC, DOCX : {fmtMo(files.reduce((n, f) => n + f.size, 0))} sur 4 Mo au total. Au-delà, envoyez vos documents par e-mail.
            </p>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? "Envoi…" : "Envoyer ma demande"}
          </button>
          {submitError && <p role="alert" className="text-center text-[0.9rem] text-danger">{submitError}</p>}
        </div>
      )}

      <p className="mt-6 text-[0.85rem] text-ink-muted">Gratuit, sans engagement. Réponse sous 24 h.</p>
      {DEMO_MODE && <p className="mt-1 text-[0.8rem] text-ink-faint">{DEMO_NOTICE}</p>}
    </form>
  );
}
