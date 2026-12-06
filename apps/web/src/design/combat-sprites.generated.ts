// Fichier généré par scripts/assets/combat-sprites.ts (pnpm --filter @epicademie/web assets:combat) : ne pas modifier.

/** Hauteur, en pixels de la bande, d'un personnage debout : sert d'échelle commune à toutes les animations. */
export const STAND_HEIGHT = 360;

/** Bandes d'animation de combat (une ligne, images de même taille, pieds au bas du cadre, corps sur l'axe central). */
export const COMBAT_STRIPS: Readonly<Record<string, { frames: number; width: number; height: number }>> = {
  'alex/attente': { frames: 8, width: 209, height: 374 },
  'alex/course': { frames: 8, width: 209, height: 366 },
  'alex/attaque': { frames: 8, width: 386, height: 384 },
  'alex/bouclier': { frames: 8, width: 245, height: 297 },
  'alex/ko': { frames: 8, width: 227, height: 316 },
  'alex/victoire': { frames: 8, width: 207, height: 358 },
  'alex/gestes': { frames: 8, width: 228, height: 396 },
  'lina/attente': { frames: 8, width: 205, height: 374 },
  'lina/course': { frames: 8, width: 207, height: 337 },
  'lina/attaque': { frames: 8, width: 320, height: 275 },
  'lina/bouclier': { frames: 8, width: 234, height: 290 },
  'lina/touche': { frames: 8, width: 234, height: 336 },
  'lina/ko': { frames: 8, width: 220, height: 318 },
  'lina/victoire': { frames: 8, width: 216, height: 364 },
  'lina/gestes': { frames: 8, width: 224, height: 383 },
  'pixel/attente': { frames: 8, width: 231, height: 372 },
  'pixel/course': { frames: 8, width: 245, height: 346 },
  'pixel/attaque': { frames: 8, width: 292, height: 332 },
  'pixel/bouclier': { frames: 8, width: 258, height: 301 },
  'pixel/touche': { frames: 8, width: 275, height: 311 },
  'pixel/ko': { frames: 8, width: 232, height: 309 },
  'pixel/victoire': { frames: 8, width: 226, height: 332 },
  'pixel/gestes': { frames: 8, width: 248, height: 338 },
  'sorcier-pi/attente': { frames: 8, width: 249, height: 375 },
  'sorcier-pi/course': { frames: 8, width: 249, height: 366 },
  'sorcier-pi/attaque': { frames: 8, width: 367, height: 329 },
  'sorcier-pi/bouclier': { frames: 8, width: 277, height: 326 },
  'sorcier-pi/ko': { frames: 8, width: 255, height: 335 },
  'sorcier-pi/victoire': { frames: 8, width: 261, height: 376 },
  'sorcier-pi/gestes': { frames: 8, width: 281, height: 366 },
};
