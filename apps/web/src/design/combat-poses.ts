import type { BossExpression, HeroExpression } from './assets.ts';
import { versioned } from './assets.ts';
import { COMBAT_POSES, STAND_HEIGHT } from './combat-poses.generated.ts';

/**
 * Poses de combat : une image fixe par pose et par personnage (`assets:poses`), toutes dans le même cadre (même
 * échelle, pieds au bas, corps sur l'axe), personnage tourné vers la DROITE. Le mouvement est animé en code
 * (`PoseFigure`). Les personnages sans poses (mobs, autres boss) gardent leurs images fixes habituelles.
 */

export type CombatPose = 'attente' | 'course' | 'attaque' | 'touche' | 'bouclier' | 'victoire' | 'ko';

/** Gestes de dialogue (poses fixes), dans l'ordre de la planche d'origine. */
export const GESTURES = [
  'salut',
  'pouce',
  'pointe',
  'reflechit',
  'coffre',
  'bras',
  'haussement',
  'livre',
  'explique',
] as const;
export type Gesture = (typeof GESTURES)[number];

export interface PoseImage {
  readonly src: string;
  /** Nom de la pose réellement affichée (la garde si la pose demandée n'est pas livrée). */
  readonly name: string;
  /** Taille du cadre commun des poses de ce personnage, en pixels. */
  readonly width: number;
  readonly height: number;
  /** Largeur du corps debout : la partie visible du personnage (le cadre a des marges transparentes pour les attaques). */
  readonly body: number;
}

/** Hauteur d'un personnage debout dans son cadre : sert d'échelle pour l'afficher à la taille voulue. */
export { STAND_HEIGHT };

/** Un personnage a-t-il ses poses de combat ? */
export const hasCombatPoses = (actor: string): boolean => COMBAT_POSES[actor]?.names.includes('pose-attente') === true;

/** Image d'une pose (ou d'un geste), ou null si elle n'est pas livrée (repli sur l'attente, puis sur rien). */
export function poseImage(actor: string, pose: CombatPose | `geste-${Gesture}`): PoseImage | null {
  const meta = COMBAT_POSES[actor];
  if (!meta) return null;
  const wanted = `${pose.startsWith('geste-') ? '' : 'pose-'}${pose}`;
  const name = meta.names.includes(wanted) ? wanted : 'pose-attente';
  if (!meta.names.includes(name)) return null;
  return {
    src: versioned(`/assets/combat/${actor}/${name}.webp`),
    name: name.replace(/^pose-/, ''),
    width: meta.width,
    height: meta.height,
    body: meta.body,
  };
}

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

/** Visage d'un personnage livré avec ses poses de combat (planche `visages.png`), null sinon. */
export const combatHead = (actor: string, expression: HeroExpression): string | null =>
  COMBAT_POSES[actor]?.heads.includes(`head-${expression}`) === true
    ? versioned(`/assets/combat/${actor}/head-${expression}.webp`)
    : null;
