import type { BossMedal } from '@epicademie/shared';
import { BOSS_MEDALS, SUBJECT_IDS } from '@epicademie/shared';
import { versioned } from './assets.ts';

/**
 * Images des titres (planches du client, 01/12) : ceinture du titre de classe, emblème de ce titre
 * et insigne d'un titre de matière. Découpées par `scripts/assets/titles.ts`.
 */

/** Ceinture : « base » sans titre de classe, sinon son palier. */
export const BELTS = ['base', ...BOSS_MEDALS] as const;
export type Belt = (typeof BELTS)[number];

/**
 * Cadre commun des cinq ceintures (px) : l'emplacement rond est au centre et a partout le même
 * diamètre, l'insigne se pose donc au même endroit sur chacune.
 */
export const BELT_FRAME = { width: 660, height: 360, slot: 190 } as const;

/** Matières qui ont leur insigne sur la planche (les autres : toque générique). */
export const INSIGNIA_SUBJECTS: readonly string[] = SUBJECT_IDS;

const beltFile = (belt: Belt) => `rewards/titles/ceinture-${belt}.webp`;
const emblemFile = (tier: BossMedal) => `rewards/titles/classe-${tier}.webp`;
const insigniaFile = (subject: string, tier: BossMedal) => `rewards/titles/matiere-${subject}-${tier}.webp`;

/** Tous les fichiers attendus, relatifs à public/assets. */
export const TITLE_IMAGES: readonly string[] = [
  ...BELTS.map(beltFile),
  ...BOSS_MEDALS.map(emblemFile),
  ...INSIGNIA_SUBJECTS.flatMap((subject) => BOSS_MEDALS.map((tier) => insigniaFile(subject, tier))),
];

const url = (file: string) => versioned(`/assets/${file}`);

export const beltSrc = (belt: Belt) => url(beltFile(belt));
export const classEmblemSrc = (tier: BossMedal) => url(emblemFile(tier));
/** Insigne d'une matière à un palier ; null si la planche n'en a pas. */
export const insigniaSrc = (subject: string, tier: BossMedal): string | null =>
  INSIGNIA_SUBJECTS.includes(subject) ? url(insigniaFile(subject, tier)) : null;
