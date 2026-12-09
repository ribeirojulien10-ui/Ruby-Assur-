/**
 * PRÉVERSION « direction artistique v2 » — MODE DÉMONSTRATION VERROUILLÉ.
 *
 * Cette branche (preview/direction-artistique-v2) est une proposition indépendante de la production.
 * Tant que DEMO_MODE vaut true, AUCUNE donnée ne quitte le site :
 *  - /api/quote répond sans appeler Resend (aucun e-mail envoyé à Ruby Assur') ;
 *  - le formulaire de devis n'appelle même pas l'API et affiche une confirmation « démonstration » ;
 *  - la prise de rendez-vous Cal.com est remplacée par un message ;
 *  - la balise Google Ads n'est jamais chargée, Vercel Analytics est désactivé ;
 *  - les pages portent une balise noindex.
 *
 * La valeur est écrite en dur (et non lue dans une variable d'environnement) pour que la protection
 * ne dépende d'aucun réglage Vercel. À passer à false uniquement lors d'une mise en production validée.
 */
export const DEMO_MODE = true as boolean;

export const DEMO_NOTICE = "Préversion de démonstration : aucune demande n'est transmise à Ruby Assur'.";
