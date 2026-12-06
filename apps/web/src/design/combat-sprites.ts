import type { BossExpression, HeroExpression } from './assets.ts';
import { versioned } from './assets.ts';
import { COMBAT_STRIPS, STAND_HEIGHT } from './combat-sprites.generated.ts';

/**
 * Sprites du mode Combat (bandes alignées par `assets:combat`) : une ligne d'images de même taille,
 * pieds sur la même ligne et corps sur le même axe, personnage tourné vers la DROITE.
 * Les personnages sans bande (autres boss, mobs) gardent leurs images fixes.
 */

export type CombatAnim = 'attente' | 'course' | 'attaque' | 'bouclier' | 'touche' | 'ko' | 'victoire' | 'gestes';

/** Hauteur d'un personnage debout dans une bande (sert d'échelle commune à toutes les animations). */
export { STAND_HEIGHT };

export interface CombatStrip {
  readonly src: string;
  readonly frames: number;
  /** Taille d'une image, en pixels de la bande. */
  readonly width: number;
  readonly height: number;
  /** Première image et nombre d'images à jouer (« touché » = début de la planche K.-O. s'il n'a pas la sienne). */
  readonly first: number;
  readonly count: number;
}

/** Nombre d'images du début de la planche K.-O. qui servent de « touché » quand il n'y a pas de planche dédiée. */
const HURT_FRAMES = 3;

/** Bande d'animation de ce personnage, ou null si elle n'est pas livrée. */
export function combatStrip(actor: string, anim: CombatAnim): CombatStrip | null {
  const own = COMBAT_STRIPS[`${actor}/${anim}`];
  const fromKo = anim === 'touche' && !own ? COMBAT_STRIPS[`${actor}/ko`] : undefined;
  const meta = own ?? fromKo;
  if (!meta) return null;
  const file = fromKo ? 'ko' : anim;
  return {
    src: versioned(`/assets/combat/${actor}/${file}.webp`),
    ...meta,
    first: 0,
    count: fromKo ? HURT_FRAMES : meta.frames,
  };
}

/** Un personnage a-t-il ses bandes de combat ? */
export const hasCombatSprites = (actor: string): boolean => `${actor}/attente` in COMBAT_STRIPS;

/** Poses fixes de la planche « gestes » (dialogues), dans l'ordre de la planche. */
export const GESTURES = {
  salut: 0,
  pouce: 1,
  pointe: 2,
  reflechit: 3,
  coffre: 4,
  bras: 5,
  haussement: 6,
  livre: 7,
} as const;
export type Gesture = keyof typeof GESTURES;

/** Geste du héros qui accompagne son expression. */
export const HERO_GESTURE: Record<HeroExpression, Gesture> = {
  joie: 'salut',
  rire: 'haussement',
  enthousiaste: 'salut',
  confiant: 'pouce',
  determine: 'bras',
  'clin-oeil': 'pouce',
  surprise: 'haussement',
  reflexion: 'reflechit',
  affection: 'salut',
  colere: 'pointe',
  triste: 'haussement',
  etourdi: 'haussement',
};

/** Geste du boss qui accompagne son expression. */
export const BOSS_GESTURE: Record<BossExpression, Gesture> = {
  menace: 'pointe',
  moqueur: 'bras',
  colere: 'pointe',
  surprise: 'haussement',
  perplexe: 'reflechit',
  rire: 'bras',
  'clin-oeil': 'pouce',
  amour: 'salut',
  triste: 'haussement',
  inquiet: 'haussement',
  furieux: 'pointe',
  concentre: 'reflechit',
  ko: 'haussement',
};

/** Têtes du Sorcier π pour les bulles (cadrage serré), par expression de boss. */
const BOSS_HEAD: Record<BossExpression, string> = {
  menace: 'moqueur',
  moqueur: 'moqueur',
  colere: 'colere',
  surprise: 'surprise',
  perplexe: 'perplexe',
  rire: 'rire',
  'clin-oeil': 'clin-oeil',
  amour: 'affection',
  triste: 'triste',
  inquiet: 'mefiant',
  furieux: 'furieux',
  concentre: 'perplexe',
  ko: 'etourdi',
};

/** Image de la tête du boss pour une bulle, null si ce boss n'a pas de bandes de combat. */
export const combatBossHead = (actor: string, expression: BossExpression): string | null =>
  hasCombatSprites(actor) ? versioned(`/assets/combat/${actor}/head-${BOSS_HEAD[expression]}.webp`) : null;

/** Tête d'un héros livrée avec ses bandes de combat (Pixel), null sinon. */
export const combatHeroHead = (hero: string, expression: HeroExpression): string | null =>
  hero === 'pixel' && hasCombatSprites(hero) ? versioned(`/assets/combat/${hero}/head-${expression}.webp`) : null;
