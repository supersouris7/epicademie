import { BOSS_MEDALS, type BossMedal, type SubjectId } from '@epicademie/shared';
import { versioned } from './assets.ts';

/**
 * Titres en ceinture (docs/adr/0070) : la ceinture du titre de classe porté, avec l'insigne du
 * titre de matière dans son emplacement rond. Images découpées par `scripts/assets/titles.ts`
 * à partir des planches du client (fond sombre gardé, aucun détourage).
 */

/** Cinq ceintures : « base » sans titre de classe, puis un palier par titre de classe. */
export const BELTS = ['base', ...BOSS_MEDALS] as const;
export type Belt = (typeof BELTS)[number];

/**
 * Cadre commun des cinq ceintures (px) : l'emplacement rond est au centre et a partout le même
 * diamètre.
 */
export const BELT_BOX = { width: 700, height: 440, slot: 190 } as const;

export const beltFile = (belt: Belt) => `rewards/titles/ceinture-${belt}.webp`;

/** URL (versionnée pour le cache navigateur) d'une ceinture. */
export const beltSrc = (belt: Belt): string => versioned(`/assets/${beltFile(belt)}`);

/** Emblème d'un titre de classe (sifflet, coupe, livre et toque, couronne), un par palier. */
export const emblemFile = (tier: BossMedal) => `rewards/titles/embleme-${tier}.webp`;
export const emblemSrc = (tier: BossMedal): string => versioned(`/assets/${emblemFile(tier)}`);

/**
 * Ligne de chaque matière dans la planche des insignes (ordre de lecture : maths, français,
 * anglais, espagnol, sciences, histoire, géographie). Matière absente : insigne générique (toque).
 */
export const INSIGNIA_ROW: Readonly<Partial<Record<SubjectId, number>>> = {
  maths: 0,
  francais: 1,
  anglais: 2,
  espagnol: 3,
  sciences: 4,
  histoire: 5,
  geographie: 6,
};

/** Côté du carré commun des insignes (px). */
export const INSIGNIA_BOX = 240;

/** Matière ayant un insigne dans la planche ; sinon insigne générique (toque). */
export const hasInsignia = (subject: SubjectId): boolean => INSIGNIA_ROW[subject] !== undefined;

export const insigniaFile = (subject: SubjectId, tier: BossMedal): string =>
  `rewards/titles/insigne-${hasInsignia(subject) ? subject : 'generic'}-${tier}.webp`;

/** URL (versionnée) de l'insigne d'un titre de matière, ex. `insigne-maths-or.webp`. */
export const insigniaSrc = (subject: SubjectId, tier: BossMedal): string =>
  versioned(`/assets/${insigniaFile(subject, tier)}`);

/** Matière d'une cible de titre de matière (`maths:5e` → `maths`). */
export const insigniaSubject = (target: string): SubjectId => target.split(':')[0] as SubjectId;
