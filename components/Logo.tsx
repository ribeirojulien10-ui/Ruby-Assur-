import { Gem } from "./Gem";

/** Logotype v2 (proposition) : la clé de voûte en rubis + mot-symbole. À valider avec Julien. */
export function Logo({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const dark = tone === "dark";
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <span aria-hidden="true" className={`relative grid h-9 w-9 shrink-0 place-items-center rounded-full ${dark ? "bg-night" : "bg-white/10 ring-1 ring-white/20"}`}>
        <svg viewBox="0 0 36 36" className="absolute inset-0 h-full w-full" fill="none">
          <path d="M8 29V18a10 10 0 0 1 20 0v11" stroke={dark ? "#C8A96E" : "#E4D2AA"} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
        <Gem className="relative -mt-[0.95rem] h-[0.72rem] w-[0.76rem]" />
      </span>
      <span className={`display whitespace-nowrap text-[1.42rem] max-[359px]:text-[1.2rem] leading-none tracking-[-0.01em] ${dark ? "text-night" : "text-white"}`}>
        Ruby Assur&apos;
      </span>
    </span>
  );
}
