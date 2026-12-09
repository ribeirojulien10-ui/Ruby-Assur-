/**
 * État partagé du rubis 3D. Les sections de la page écrivent la cible (souvent via GSAP),
 * la scène WebGL l'atteint en douceur à chaque image. Fonctionne même si la scène n'est pas
 * encore chargée (ou ne le sera jamais : mode image fixe).
 */
export type RubyTarget = {
  /** Position à l'écran, en fraction de la fenêtre : -1 (gauche/bas) à 1 (droite/haut). */
  x: number;
  y: number;
  /** 1 = la pierre occupe environ la moitié de la hauteur de l'écran. */
  scale: number;
  /** Rotation imposée par la page (tours), en plus de la rotation lente et du geste. */
  turn: number;
  /** Inclinaison de la table vers le spectateur (radians). */
  tilt: number;
  /** Gangue de pierre brute : 0 = fermée, 1 = entièrement éclatée. */
  crust: number;
  /** 0 = pierre mate, 1 = poli miroir et éclats de lumière. */
  polish: number;
  /** Opacité globale du canevas. */
  opacity: number;
};

export const rubyTarget: RubyTarget = { x: 0, y: 0.18, scale: 1, turn: 0, tilt: 0.55, crust: 1, polish: 1, opacity: 1 };

type Pulse = { flash: number };
export const rubyPulse: Pulse = { flash: 0 };

/** Petit éclat de lumière (toucher, changement de facette). */
export function flashRuby(strength = 1) {
  rubyPulse.flash = Math.max(rubyPulse.flash, strength);
}

/** Geste de l'utilisateur : vitesse de rotation ajoutée (tours par seconde). */
export const rubyGesture = { velocity: 0, pointerX: 0, pointerY: 0 };
