/**
 * Signature visuelle « Pétrole » : des lignes de niveau concentriques, comme une carte topographique
 * ou la trame de sécurité d'un document officiel. Elles disent « couches de protection » sans rien illustrer.
 * Calculées une fois au chargement du module (aucune dépendance, quelques kilo-octets de SVG).
 */
function ring(cx: number, cy: number, r: number, k: number) {
  const pts: string[] = [];
  const n = 72;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = 1 + 0.09 * Math.sin(a * 3 + k * 0.55) + 0.05 * Math.sin(a * 5 - k * 0.4) + 0.03 * Math.cos(a * 2 + k);
    pts.push(`${(cx + Math.cos(a) * r * w * 1.25).toFixed(1)},${(cy + Math.sin(a) * r * w).toFixed(1)}`);
  }
  return `M${pts.join("L")}Z`;
}

const PATHS = Array.from({ length: 16 }, (_, k) => ring(500, 500, 40 + k * 30, k));

export function Contours({ className = "", stroke = "#ADC4B8", opacity = 0.35 }: { className?: string; stroke?: string; opacity?: number }) {
  return (
    <svg viewBox="0 0 1000 1000" fill="none" aria-hidden="true" className={`pointer-events-none select-none ${className}`} style={{ opacity }}>
      {PATHS.map((d, i) => (
        <path key={i} d={d} stroke={stroke} strokeWidth={i % 4 === 3 ? 1.6 : 0.9} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
