import { CHEST_MATTER, type BossMedal, type ChestMatter, type ChestRarity } from '@epicademie/shared';

/** Nom d'un coffre de matière, le même partout (chemins, barre de série, ouverture) : docs/adr/0057. */
export const MEDAL_CHESTS: Record<BossMedal, string> = {
  bronze: 'Coffre de bronze',
  argent: 'Coffre d’argent',
  or: 'Coffre d’or',
  diamant: 'Coffre de diamant',
};

/** « de bronze », « d’argent », « d’or », « de diamant ». */
const OF_MATTER: Record<ChestMatter, string> = {
  bronze: 'de bronze',
  argent: 'd’argent',
  or: 'd’or',
  diamant: 'de diamant',
};

/** Nom du coffre de la matière donnée, au singulier ou au pluriel (« 2 coffres d’argent »). */
export const chestsName = (matter: ChestMatter, count = 1): string =>
  count > 1 ? `${count} coffres ${OF_MATTER[matter]}` : MEDAL_CHESTS[matter];

/** Nom du coffre d'une rareté du code : sa matière. */
export const rarityChestName = (rarity: ChestRarity): string => MEDAL_CHESTS[CHEST_MATTER[rarity]];

/** « Il devient un coffre d’OR ! » : la matière en majuscules, comme à l'écran d'ouverture. */
export const becomesName = (rarity: ChestRarity): string => {
  const matter = CHEST_MATTER[rarity];
  const [article, ...rest] = OF_MATTER[matter].split(/(?<=[ ’])/);
  return `${article}${rest.join('').toUpperCase()}`;
};
