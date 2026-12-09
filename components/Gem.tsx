import { useId } from "react";

/**
 * La clé de voûte : un rubis taillé en forme de claveau (plus large en haut qu'en bas).
 * Dessin vectoriel original, facettes en aplats : net à toutes les tailles, quelques centaines d'octets.
 */
export function Gem({ className = "", glint = false, title }: { className?: string; glint?: boolean; title?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 100 96" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <linearGradient id={`t${id}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#D8435E" />
          <stop offset="1" stopColor="#9C1A31" />
        </linearGradient>
        <clipPath id={`c${id}`}>
          <path d="M6 4H94L76 92H24Z" />
        </clipPath>
      </defs>
      <path d="M6 4H94L70 18H30Z" fill="#E0566F" />
      <path d="M6 4L30 18L38 62L24 92Z" fill="#A11D33" />
      <path d="M94 4L76 92L62 62L70 18Z" fill="#7D1426" />
      <path d="M24 92L38 62H62L76 92Z" fill="#5E0E1C" />
      <path d="M30 18H70L62 62H38Z" fill={`url(#t${id})`} />
      <path d="M33 21H50L44 40Z" fill="#F2B8C1" opacity="0.55" />
      {glint && (
        <g clipPath={`url(#c${id})`}>
          <rect className="gem-glint" x="0" y="-10" width="22" height="120" fill="#fff" opacity="0.35" />
        </g>
      )}
    </svg>
  );
}
