import { Gem } from "./Gem";

/**
 * Logotype provisoire v3 : un rubis taillé + le mot-symbole « Ruby Assur' ».
 * Le nom et sa graphie ne changent pas ; le signe reste à valider avec Julien (ou à remplacer par son logo officiel).
 */
export function Logo({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  const dark = tone === "dark";
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Gem className="h-[1.15rem] w-[1.25rem] shrink-0 drop-shadow-[0_2px_6px_rgba(200,20,60,0.45)]" />
      <span
        className={`display whitespace-nowrap text-[1.38rem] font-semibold leading-none tracking-[-0.03em] max-[359px]:text-[1.2rem] ${dark ? "text-night" : "text-white"}`}
      >
        Ruby Assur&apos;
      </span>
    </span>
  );
}
