import {
  BOSS_MEDALS,
  CHEST_RARITIES,
  ITEMS,
  chestOfMatter,
  type BossMedal,
  type Chest,
  type ChestRarity,
  type HeroId,
  type Inventory,
  type MasteryKind,
} from '@epicademie/shared';
import { ECONOMY, type ChestDraw } from './economy.ts';
import { medal } from './srs.ts';

/**
 * Coffres d'équipement (docs/SPEC.md §6.2 bis). Un coffre récompense une progression ; le serveur
 * la vérifie, puis applique ces conditions :
 * - chapitre, matière et classe : des coffres par palier (1, 2 et 3), une seule fois chacun (`mastery.ts`,
 *   docs/adr/0050 et 0057) ; une série seule ne rapporte que de l'XP ;
 * - boss : un coffre à la 1re victoire et à chaque médaille améliorée, de la matière de la médaille,
 *   avec une chance de monter d'un cran.
 * Le coffre contient des objets tirés au hasard, des pièces et parfois des diamant. Jamais achetable.
 * Paramètres : `ECONOMY` (economy.ts).
 */

/** Pièces, objets et diamant selon la matière. */
export const CHEST_CONTENT = ECONOMY.chest.content;

/**
 * Matière finale d'un coffre : celle de départ, plus un cran à chaque tirage gagné (`rise[k]` : chance du
 * cran k + 1, la dernière valeur se répète), sans jamais descendre ni dépasser le diamant.
 */
export function risenRarity({ floor, rise }: ChestDraw, random: () => number): ChestRarity {
  let at = CHEST_RARITIES.indexOf(floor);
  for (let step = 0; at < CHEST_RARITIES.length - 1; step++) {
    const chance = rise[Math.min(step, rise.length - 1)] ?? 0;
    if (!(random() < chance)) break;
    at++;
  }
  return CHEST_RARITIES[at] ?? floor;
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

/**
 * Tire et remplit un coffre : la montée est tirée ici (côté serveur), le contenu est celui de la matière
 * finale. `random` renvoie un nombre dans [0, 1).
 */
export function fillChest(draw: ChestDraw, random: () => number): Chest {
  const rarity = risenRarity(draw, random);
  const { items, coins, diamonds } = CHEST_CONTENT[rarity];
  // Pas d'Acad-Héros dans ces coffres : seuls les coffres de maîtrise au diamant peuvent en donner un.
  return { rarity, startRarity: draw.floor, items: drawItems(items, random), coins, diamonds, hero: null };
}

/** Médailles obtenues par une série notée `score` (voir `seriesScore`), de la moins à la plus belle. */
export function medalsUpTo(score: number): BossMedal[] {
  const reached = medal({ best: score });
  return BOSS_MEDALS.slice(0, BOSS_MEDALS.findIndex((m) => m === reached) + 1);
}

/**
 * Coffres d'un palier de chapitre (1), de matière (2) ou de classe (3), dans l'ordre d'ouverture. Chacun part
 * de la matière du palier et peut monter. `missingHeroes` : Acad-Héros jouables que le profil n'a pas
 * encore ; un coffre qui finit en diamant peut en donner un (jamais deux fois le même), sinon des pièces
 * en plus.
 */
export function masteryChests(
  kind: MasteryKind,
  tier: BossMedal,
  random: () => number,
  missingHeroes: readonly HeroId[] = [],
): Chest[] {
  const { chests, rise, diamondHero } = ECONOMY.masteryChest;
  const draw: ChestDraw = { floor: chestOfMatter(tier), rise: rise[kind] };
  const left = [...missingHeroes];
  return Array.from({ length: chests[kind] }, () => {
    const chest = fillChest(draw, random);
    if (chest.rarity !== 'legendaire') return chest;
    const found = random() < diamondHero.chance ? left.splice(Math.floor(random() * left.length), 1)[0] : undefined;
    if (found) return { ...chest, hero: { id: found, duplicate: false } };
    return { ...chest, coins: chest.coins + diamondHero.otherwiseCoins };
  });
}

/** Coffre de victoire contre un boss : la matière de la médaille, parfois un cran au-dessus. */
export function bossChest(medal: BossMedal, random: () => number): Chest {
  return fillChest({ floor: chestOfMatter(medal), rise: ECONOMY.chest.bossRise }, random);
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

/** État du coffre de défi du jour pour une notion (décision du 09/12/2026, docs/adr/0019). */
export interface DefiChestDay {
  /** Un coffre complet a déjà été ouvert aujourd'hui sur cette notion. */
  readonly openedToday: boolean;
  /** La partie joue au moins une notion à revoir aujourd'hui. */
  readonly reviewDue: boolean;
}

/** Récompense de coffre d'un défi : un coffre complet, ou ses pièces seules. */
export interface DefiChestReward {
  /** Coffre complet (null : pièces seules, ou score sous le minimum). */
  readonly chest: Chest | null;
  /** Pièces seules quand le coffre du jour est déjà ouvert (0 sinon). */
  readonly coins: number;
}

/**
 * Coffre d'un défi aujourd'hui : un seul coffre complet par notion et par jour — le premier, monté
 * de `ECONOMY.defiDailyChest.reviewRise` crans s'il joue une notion à revoir ; les suivants ne
 * donnent que les pièces du coffre (`CHEST_CONTENT`). Null sous le score minimum (`defiRarity`).
 */
export function defiChestOfDay(
  kind: DefiKind,
  correct: number,
  random: () => number,
  day: DefiChestDay,
): DefiChestReward {
  const rarity = defiRarity(kind, correct);
  if (!rarity) return { chest: null, coins: 0 };
  if (day.openedToday) return { chest: null, coins: CHEST_CONTENT[rarity].coins };
  const at = CHEST_RARITIES.indexOf(rarity);
  const floor = day.reviewDue
    ? (CHEST_RARITIES[Math.min(at + ECONOMY.defiDailyChest.reviewRise, CHEST_RARITIES.length - 1)] ?? rarity)
    : rarity;
  return { chest: fillChest({ floor, rise: [] }, random), coins: 0 };
}

/** Bonus d'XP de fin de défi : 2 par bonne réponse, au plus 60. */
export const defiBonusXp = (correct: number) => Math.min(60, 2 * correct);
