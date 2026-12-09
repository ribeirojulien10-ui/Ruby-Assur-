/**
 * Petit rubis vectoriel vu de face (taille brillant : table, couronne, pavillon), pour les usages
 * où la 3D n'a pas sa place (logo, boutons, puces). Aplats de la palette v3, quelques centaines d'octets.
 */
export function Gem({ className = "", title }: { className?: string; glint?: boolean; title?: string }) {
  return (
    <svg viewBox="0 0 100 92" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <path d="M22 4H78L98 30H2Z" fill="#E0284F" />
      <path d="M36 4H64L72 30H28Z" fill="#FF6B86" />
      <path d="M36 4L28 30H2L22 4Z" fill="#C8143C" />
      <path d="M64 4L72 30H98L78 4Z" fill="#A10F30" />
      <path d="M2 30H98L50 90Z" fill="#86091F" />
      <path d="M28 30H72L50 90Z" fill="#C8143C" />
      <path d="M28 30L50 90L2 30Z" fill="#6B0719" />
      <path d="M40 8H58L62 22H36Z" fill="#FFD1DA" opacity="0.55" />
    </svg>
  );
}
