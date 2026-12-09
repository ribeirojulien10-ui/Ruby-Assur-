/**
 * Image fixe du rubis, rendue à partir de la même scène 3D (même pierre, même lumière).
 * Sert d'affiche avant le chargement de la 3D, de version légère, et d'illustration sur les autres pages.
 */
export function RubyStill({
  variant = "cut",
  className = "",
  priority = false,
  stillOnly = true,
  sizes = "(min-width: 1024px) 34rem, 70vw",
}: {
  variant?: "cut" | "raw" | "side";
  className?: string;
  priority?: boolean;
  /** Masquer l'image quand la 3D tourne sur la page (accueil). */
  stillOnly?: boolean;
  /** Largeur affichée, pour choisir le bon fichier (400 ou 800 px). */
  sizes?: string;
}) {
  const name = { cut: "rubis-taille", raw: "rubis-brut", side: "rubis-profil" }[variant];
  const src = `/images/${name}.webp`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      srcSet={`/images/${name}-400.webp 400w, ${src} 800w`}
      sizes={sizes}
      alt=""
      aria-hidden="true"
      width={800}
      height={800}
      decoding={priority ? "sync" : "async"}
      fetchPriority={priority ? "high" : "auto"}
      loading={priority ? "eager" : "lazy"}
      className={`${stillOnly ? "ruby-still" : ""} aspect-square select-none object-contain ${className}`}
    />
  );
}
