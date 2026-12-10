import type { ChestRarity } from '@epicademie/shared';

/** Icônes des objets de combat. */
export const ITEM_ICONS = {
  bouclier: 'icons-items-bouclier',
  soin: 'icons-items-soin',
  indice: 'icons-items-indice',
} as const;

/** Couleur de chaque objet (boutique, équipement) : bouclier bleu, soin rouge, indice orange. */
export const ITEM_COLORS = {
  bouclier: 'var(--af-blue-500)',
  soin: 'var(--af-red-500)',
  indice: 'var(--af-orange-500)',
} as const;

/** Effet d'un objet en deux ou trois mots, sous l'objet équipé. */
export const ITEM_SHORT_USES = {
  bouclier: 'Bloque une attaque',
  soin: '+1 cœur',
  indice: 'Coup de pouce',
} as const;

/** Image d'un coffre selon sa rareté, fermé ou ouvert. */
export const chestIcon = (rarity: ChestRarity, open = false) => `rewards-chests-${rarity}${open ? '-ouvert' : ''}`;
/** Coffre simplifié (aplats), lisible en petit : mini-coffre de l'en-tête des missions. */
export const simpleChestIcon = (rarity: ChestRarity, open = false) =>
  `rewards-chests-simple-${rarity}${open ? '-ouvert' : ''}`;
