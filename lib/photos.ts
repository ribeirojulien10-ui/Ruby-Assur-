/**
 * Photographies d'illustration (Unsplash, licence libre), optimisées dans /public/images/photos.
 * À remplacer par des photos réelles (Julien, clients, rendez-vous) dès qu'elles existent.
 * Chaque fichier existe en pleine taille et en 640 px.
 */
export type PhotoKey = "hero" | "auto" | "habitation" | "chantier" | "reunion" | "signature" | "ville";

export const photo = (k: PhotoKey) => ({
  src: `/images/photos/${k}.webp`,
  srcSet: `/images/photos/${k}-640.webp 640w, /images/photos/${k}.webp 1400w`,
});

/** Photo associée à chaque assurance (aucune pour les animaux : le motif des lignes de niveau prend le relais). */
export const productPhoto: Record<string, PhotoKey | undefined> = {
  "assurance-auto-moto": "auto",
  "negoce-automobile": "auto",
  "assurance-habitation": "habitation",
  "mutuelle-sante": "hero",
  "assurance-emprunteur": "signature",
  "multirisque-pro": "reunion",
  "rc-pro": "reunion",
  "sante-prevoyance-pro": "reunion",
  "autres-risques-pro": "ville",
  "assurance-decennale": "chantier",
};
