import {
  BOSS_MEDALS,
  CHEST_RARITIES,
  ITEMS,
  type BossMedal,
  type Chest,
  type ChestRarity,
  type HeroId,
  type Inventory,
} from '@epicademie/shared';
import { ECONOMY } from './economy.ts';
import { medal } from './srs.ts';

/**
 * Coffres d'équipement (docs/SPEC.md §6.2 bis). Un coffre récompense une progression ; le serveur
 * la vérifie, puis applique ces conditions :
 * - notions (Entraînement, Épreuve ; défis : notion déjà acquise, docs/adr/0048) : un coffre par
 *   médaille nouvelle, médailles sautées comprises, une seule fois chacune ; son contenu dépend de
 *   la médaille (docs/adr/0044) ;
 * - boss : un coffre à la 1re victoire et à chaque médaille améliorée, de la rareté de la médaille
 *   (bronze → commun … diamant → légendaire), avec une chance de monter d'un cran.
 * Le coffre contient des objets tirés au hasard, des pièces et parfois des rubis. Jamais achetable.
 * Paramètres : `ECONOMY` (economy.ts).
 */

/** Pièces, objets et rubis selon la rareté. */
export const CHEST_CONTENT = ECONOMY.chest.content;

/** Rareté d'un coffre de boss : celle de la médaille, parfois un cran au-dessus. */
export function bossRarity(medal: BossMedal, random: number): ChestRarity {
  const base = BOSS_MEDALS.indexOf(medal);
  const up = random < ECONOMY.chest.bossUpgradeChance ? 1 : 0;
  return CHEST_RARITIES[Math.min(CHEST_RARITIES.length - 1, base + up)] ?? 'commun';
}

/** `count` objets tirés au hasard. */
export function drawItems(count: number, random: () => number): Partial<Inventory> {
  const items: Partial<Inventory> = {};
  for (let i = 0; i < count; i++) {
    const item = ITEMS[Math.floor(random() * ITEMS.length)] ?? 'indice';
    items[item] = (items[item] ?? 0) + 1;
  }
  return items;
}

/** Remplit un coffre de la rareté donnée. `random` renvoie un nombre dans [0, 1). */
export function fillChest(rarity: ChestRarity, random: () => number): Chest {
  const { items, coins, rubies } = CHEST_CONTENT[rarity];
  // Pas d'Acad-Héros dans ces coffres : seul le coffre de médaille Diamant peut en donner un.
  return { rarity, items: drawItems(items, random), coins, rubies, hero: null };
}

/** Médailles obtenues par une série notée `score` (voir `seriesScore`), de la moins à la plus belle. */
export function medalsUpTo(score: number): BossMedal[] {
  const reached = medal({ best: score });
  return BOSS_MEDALS.slice(0, BOSS_MEDALS.findIndex((m) => m === reached) + 1);
}

/**
 * Prochain coffre de médaille à gagner sur une notion dont la meilleure série est notée `best`,
 * ou null une fois le Diamant obtenu.
 */
export function nextMedalChest(best: number): { readonly medal: BossMedal; readonly rarity: ChestRarity } | null {
  const medal = BOSS_MEDALS[medalsUpTo(best).length];
  return medal ? { medal, rarity: ECONOMY.medalChest.content[medal].rarity } : null;
}

/**
 * Coffre d'une médaille de notion. `missingHeroes` : Acad-Héros jouables que le profil n'a pas
 * encore ; au Diamant, un tirage peut en donner un, sinon des pièces en plus.
 */
export function medalChest(earned: BossMedal, random: () => number, missingHeroes: readonly HeroId[] = []): Chest {
  const { rarity, items, coins } = ECONOMY.medalChest.content[earned];
  const chest = { rarity, medal: earned, items: drawItems(items, random), coins, rubies: 0, hero: null };
  if (earned !== 'diamant') return chest;
  const { chance, otherwiseCoins } = ECONOMY.medalChest.diamondHero;
  const found = random() < chance ? missingHeroes[Math.floor(random() * missingHeroes.length)] : undefined;
  if (found) return { ...chest, hero: { id: found, duplicate: false } };
  return { ...chest, coins: coins + otherwiseCoins };
}

/** Coffre de victoire contre un boss, selon la médaille. */
export function bossChest(medal: BossMedal, random: () => number): Chest {
  return fillChest(bossRarity(medal, random()), random);
}

/**
 * Défis (décision du 21/11/2026) : un coffre dès un score minimum, meilleur avec le score.
 * Contre-la-montre : 8 / 15 / 22 / 30 bonnes réponses ; Survie : 5 / 10 / 15 / 20.
 */
export const DEFI_CHEST_STEPS = {
  chrono: [8, 15, 22, 30],
  survie: [5, 10, 15, 20],
} as const satisfies Record<string, readonly [number, number, number, number]>;

export type DefiKind = keyof typeof DEFI_CHEST_STEPS;

/** Rareté du coffre d'un défi selon le nombre de bonnes réponses (null sous le minimum). */
export function defiRarity(kind: DefiKind, correct: number): ChestRarity | null {
  const reached = DEFI_CHEST_STEPS[kind].filter((step) => correct >= step).length;
  return reached === 0 ? null : (CHEST_RARITIES[reached - 1] ?? 'commun');
}

/** Coffre de fin de défi (null sous le score minimum). */
export function defiChest(kind: DefiKind, correct: number, random: () => number): Chest | null {
  const rarity = defiRarity(kind, correct);
  return rarity ? fillChest(rarity, random) : null;
}

/** Bonus d'XP de fin de défi : 2 par bonne réponse, au plus 60. */
export const defiBonusXp = (correct: number) => Math.min(60, 2 * correct);
