import { BOSS_MEDALS, type BossMedal } from '@epicademie/shared';
import { versioned } from './assets.ts';

/**
 * Contours d'avatar (planche du client) : « base » sans titre de classe, sinon le palier du
 * meilleur titre de classe gagné. Découpés par `scripts/assets/frames.ts`.
 */
export const FRAMES = ['base', ...BOSS_MEDALS] as const;
export type Frame = (typeof FRAMES)[number];

/**
 * Cadre commun des cinq contours (px) : l'emplacement rond de l'avatar est au centre et a partout
 * le même diamètre.
 */
export const FRAME_BOX = { width: 420, height: 350, slot: 190 } as const;

export const frameFile = (frame: Frame) => `rewards/frames/${frame}.webp`;

/** URL (versionnée pour le cache navigateur) d'un contour ; sans titre de classe : celui de base. */
export const frameSrc = (tier: BossMedal | null | undefined): string =>
  versioned(`/assets/${frameFile(tier ?? 'base')}`);
