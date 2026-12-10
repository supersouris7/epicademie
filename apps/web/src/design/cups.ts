import { BOSS_MEDALS, type BossMedal } from '@epicademie/shared';
import { versioned } from './assets.ts';

/** Une coupe par palier, dans l'ordre de la planche : `rewards/cups/<palier>.webp` (planche du client). */
export const CUP_IMAGES: readonly { readonly tier: BossMedal; readonly file: string }[] = BOSS_MEDALS.map((tier) => ({
  tier,
  file: `rewards/cups/${tier}.webp`,
}));

/** URL (versionnée pour le cache navigateur) de la coupe d'un palier. */
export const cupSrc = (tier: BossMedal): string => versioned(`/assets/rewards/cups/${tier}.webp`);
