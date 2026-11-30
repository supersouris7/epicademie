import type { BossMedal } from '@epicademie/shared';

/** Nom d'un coffre de médaille, le même sur le chemin de notions et à son ouverture. */
export const MEDAL_CHESTS: Record<BossMedal, string> = {
  bronze: 'Coffre de bronze',
  argent: 'Coffre d’argent',
  or: 'Coffre d’or',
  diamant: 'Coffre de diamant',
};
