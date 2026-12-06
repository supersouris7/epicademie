import { describe, expect, it } from 'vitest';
import {
  AVAILABLE_HEROES,
  CAMPUS_COSTS,
  ITEM_PRICES,
  ITEMS,
  DIAMOND_PRICE,
  type MasteryReward,
} from '@epicademie/shared';
import { CHEST_RARITIES } from '@epicademie/shared';
import { ECONOMY, type ChestDraw } from './economy.ts';
import { masteryChests } from './loot.ts';
import { missingRewards } from './mastery.ts';
import { SERIES_LENGTH, seriesScore } from './srs.ts';
import { coinsForXp, PERFECT_BONUS } from './xp.ts';

/**
 * Simulation de l'économie sur une année scolaire de joueurs fictifs (aucune donnée réelle).
 * Elle vérifie les ordres de grandeur, pas des valeurs exactes : pas d'inflation, des
 * récompenses régulières, aucun blocage, pas de
 * « payer pour gagner ».
 */

/** Générateur déterministe (mulberry32) : la simulation donne toujours le même résultat. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

interface Player {
  /** Chance de répondre juste à une question. */
  readonly accuracy: number;
  /** Séries d'entraînement par jour de jeu. */
  readonly seriesPerDay: number;
}

interface Outcome {
  coins: number;
  items: number;
  /** Séries jouées et coffres reçus. */
  series: number;
  chests: number;
}

const SCHOOL_DAYS = 150;
const SERIES = 4;
/**
 * Hypothèse d'apprentissage : une notion occupe en moyenne 6 séries (les 3 réussites espacées de la
 * répétition J0, J+2, J+7, les essais pas encore réussis et un rappel) avant la suivante.
 */
const SERIES_PER_NOTION = 6;

/** Réponses d'une série : trouvées du premier coup, ou rattrapées au 2e essai. */
function answers(accuracy: number, random: () => number) {
  let first = 0;
  let caught = 0;
  for (let q = 0; q < SERIES; q++) {
    if (random() < accuracy) first++;
    // Après une erreur, la correction aide : 2e essai un peu plus souvent juste.
    else if (random() < Math.min(0.95, accuracy + 0.15)) caught++;
  }
  return { first, caught };
}

/** Note d'une série : une question rattrapée est aidée. */
function playSeries(accuracy: number, random: () => number) {
  const { first, caught } = answers(accuracy, random);
  return seriesScore(first + caught, SERIES, first === SERIES, caught);
}

/** Notions d'un chapitre (moyenne du catalogue : 4). */
const NOTIONS = 4;

/** Une année de séries d'entraînement, notion après notion : seuls les coffres de chapitre paient. */
function simulate(player: Player, seed: number, perNotion = SERIES_PER_NOTION): Outcome {
  const random = rng(seed);
  const o: Outcome = { coins: 0, items: 0, series: 0, chests: 0 };
  const chapter = { id: 'c', skillIds: Array.from({ length: NOTIONS }, (_, i) => String(i)) };
  let bests: number[] = [];
  let owned: MasteryReward[] = [];
  for (let n = 0; n < SCHOOL_DAYS * player.seriesPerDay; n++) {
    if (n % (perNotion * NOTIONS) === 0) {
      bests = [];
      owned = [];
    }
    const notion = Math.floor(n / perNotion) % NOTIONS;
    bests[notion] = Math.max(bests[notion] ?? 0, playSeries(player.accuracy, random));
    const best = (id: string) => bests[Number(id)] ?? 0;
    const won = missingRewards({ chapters: [chapter], subjects: [], best, owned });
    for (const reward of won) {
      for (const chest of masteryChests('chapitre', reward.tier, random)) {
        o.chests++;
        o.coins += chest.coins;
        o.items += Object.values(chest.items).reduce((a, b) => a + b, 0);
      }
    }
    owned = [...owned, ...won];
    o.series++;
  }
  return o;
}

/**
 * Référence : les règles précédentes (docs/adr/0042) sur le même parcours. Pièces = XP / 10 (moitié
 * de l'XP au rejeu d'une notion acquise hors révision) et un coffre au tirage quand une série
 * entièrement juste apporte l'Or ou le Diamant. `revision` : les séries d'une notion acquise
 * tombent-elles à échéance (XP entière) ? Les deux cas extrêmes sont vérifiés.
 */
const BEFORE = [
  { upTo: 0.55, coins: 25, items: 0 },
  { upTo: 0.85, coins: 15, items: 1 },
  { upTo: 0.97, coins: 40, items: 2 },
  { upTo: 1, coins: 80, items: 3 },
];

function simulateBefore(player: Player, seed: number, revision: boolean): Outcome {
  const random = rng(seed);
  const o: Outcome = { coins: 0, items: 0, series: 0, chests: 0 };
  let best = 0;
  for (let n = 0; n < SCHOOL_DAYS * player.seriesPerDay; n++) {
    if (n % SERIES_PER_NOTION === 0) best = 0;
    const { first, caught } = answers(player.accuracy, random);
    const solved = first + caught;
    const perfect = first === SERIES;
    // Le rattrapage n'était pas une aide : toute série entièrement juste donnait l'Or.
    const score = seriesScore(solved, SERIES, perfect);
    // Une réponse juste valait 15 XP (vitesse comprise), le sans-faute 20 de plus.
    const xp = 15 * first + (perfect ? PERFECT_BONUS : 0);
    const improved = score > Math.max(best, 2);
    o.coins += coinsForXp(Math.round(best >= SERIES_LENGTH && !improved && !revision ? xp / 2 : xp));
    if (solved === SERIES && improved) {
      const roll = perfect ? random() * 0.7 + 0.3 : random();
      const chest = BEFORE.find((c) => roll < c.upTo);
      o.chests++;
      o.coins += chest?.coins ?? 0;
      o.items += chest?.items ?? 0;
    }
    best = Math.max(best, score);
    o.series++;
  }
  return o;
}

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;
const population = (player: Player, run = (seed: number) => simulate(player, seed)) =>
  Array.from({ length: 300 }, (_, i) => run(i + 1));

const REGULAR: Player = { accuracy: 0.75, seriesPerDay: 2 };

/**
 * Gains attendus de toutes les sources de coffres sur une année type (hypothèses ci-dessous), calculés
 * exactement (sans tirage), comparés à ceux de l'ancien barème (docs/adr/0057) : pièces, objets et
 * diamant à ±10 % près (±20 % pour les diamants, peu nombreux : 66 par an dans l'ancien barème).
 */
describe('gains attendus des coffres : l’échelle unique garde l’économie', () => {
  type Gain = readonly [items: number, coins: number, diamonds: number];
  const add = (a: Gain, b: Gain, k = 1): Gain => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
  const ZERO: Gain = [0, 0, 0];
  const content = (i: number): Gain => {
    const c = ECONOMY.chest.content[CHEST_RARITIES[i] ?? 'commun'];
    return [c.items, c.coins, c.diamonds];
  };
  /** Contenu moyen d'un coffre selon son plancher (indice 0 à 3) et ses chances de monter. */
  const expected = ({ floor, rise }: ChestDraw): Gain => {
    let reach = 1;
    let total = ZERO;
    for (let at = CHEST_RARITIES.indexOf(floor); at < 4; at++) {
      const up = at === 3 ? 0 : (rise[Math.min(at - CHEST_RARITIES.indexOf(floor), rise.length - 1)] ?? 0);
      total = add(total, content(at), reach * (1 - up));
      reach *= up;
    }
    return total;
  };
  const draw = (floor: number, rise: readonly number[]): ChestDraw => ({
    floor: CHEST_RARITIES[floor] ?? 'commun',
    rise,
  });
  const hint: Gain = [1, 0, 0];

  // Année type : nombre de coffres par source (hypothèses d'équilibrage, aucune donnée réelle).
  const BOSS = [6, 4, 2, 0];
  const DEFI = [8, 6, 4, 2];
  const CHAPITRES = [30, 24, 15, 6];
  const MATIERES = [5, 4, 2, 1];
  const CLASSES = [1, 1, 0.5, 0];
  const byTier = (counts: number[], gain: (tier: number) => Gain) =>
    counts.reduce<Gain>((sum, n, tier) => add(sum, gain(tier), n), ZERO);
  const mastery = (kind: 'chapitre' | 'matiere' | 'classe', counts: number[]) =>
    byTier(counts, (tier) =>
      add(ZERO, expected(draw(tier, ECONOMY.masteryChest.rise[kind])), ECONOMY.masteryChest.chests[kind]),
    );
  const daily = ECONOMY.dailyChest;
  const streak = ECONOMY.streakChests;

  const AFTER: Gain = [
    add(ZERO, add(expected(daily), hint), 120),
    add(add(ZERO, add(expected(streak[4]), hint), 20), add(expected(streak[7]), hint), 10),
    add(ZERO, expected(ECONOMY.duel.dailyChest), 30),
    add(add(ZERO, expected(ECONOMY.evaluation.chest), 3), expected(ECONOMY.evaluation.chestPersevering), 3),
    byTier(BOSS, (tier) => expected(draw(tier, ECONOMY.chest.bossRise))),
    byTier(DEFI, (tier) => content(tier)),
    mastery('chapitre', CHAPITRES),
    mastery('matiere', MATIERES),
    mastery('classe', CLASSES),
  ].reduce<Gain>((sum, g) => add(sum, g), ZERO);

  /** Ancien barème sur la même année : coffre du jour 2 objets / 20 pièces, etc. (docs/adr/0049, 0050, 0054). */
  const BEFORE: Gain = [469, 13_030, 66];

  /**
   * Campus (docs/adr/0063) : pièces gagnées par jour de jeu = coffre du jour, coffres de la série de feu (4e et 7e
   * jour d'un cycle) et coffres de maîtrise de la simulation (la médiane de l'année, ramenée au jour). Le duel n'est pas
   * compté (il suppose un partenaire).
   */
  const coinsPerDay = (player: Player) =>
    expected(daily)[1] +
    (expected(streak[4])[1] + expected(streak[7])[1]) / 7 +
    median(population(player).map((o) => o.coins)) / SCHOOL_DAYS;
  /** Un quartier complet : 3 bâtiments et leurs 6 améliorations (le Jardin de l'Écologie est gratuit), plus le monument. */
  const BUILD = CAMPUS_COSTS.first + CAMPUS_COSTS.second + CAMPUS_COSTS.third;
  const UPGRADES = 3 * (CAMPUS_COSTS.upgrade[0] + CAMPUS_COSTS.upgrade[1]);
  const QUARTER = BUILD + UPGRADES;
  /** v3a : Écologie (Jardin gratuit), Technologie, Informatique et Maths appliquées, tous les bâtiments au niveau 3 (monuments à part). */
  const V3A = 4 * QUARTER - CAMPUS_COSTS.first;

  it('Campus : le 1er bâtiment de chaque quartier à portée d’un jour de jeu, même pour un élève en difficulté', () => {
    const struggling = coinsPerDay({ accuracy: 0.35, seriesPerDay: 1 });
    expect(CAMPUS_COSTS.first).toBeLessThanOrEqual(struggling);
    expect(CAMPUS_COSTS.first / coinsPerDay(REGULAR)).toBeLessThanOrEqual(1);
  });

  it('Campus : les 12 bâtiments de la v3a au niveau 3 se financent en 90 jours de jeu, même pour un élève en difficulté', () => {
    const struggling = coinsPerDay({ accuracy: 0.35, seriesPerDay: 1 });
    expect(V3A / struggling).toBeLessThanOrEqual(90);
    // Un quartier complet : ≈ 1 060 pièces, plus 200 pour son monument ; jamais plus de la moitié des gains d'une année type.
    expect(QUARTER).toBe(1060);
    expect(V3A / coinsPerDay(REGULAR)).toBeLessThan(SCHOOL_DAYS / 2);
  });

  it('Campus : prix du premier bâtiment, des suivants, des améliorations et du monument', () => {
    expect([CAMPUS_COSTS.first, CAMPUS_COSTS.second, CAMPUS_COSTS.third]).toEqual([40, 120, 180]);
    expect(CAMPUS_COSTS.upgrade).toEqual([90, 150]);
    expect(CAMPUS_COSTS.monument).toBe(200);
  });

  it.each([
    ['objets', 0, 0.1],
    ['pièces', 1, 0.1],
    ['diamants', 2, 0.2],
  ] as const)('%s : proches de l’ancien barème', (_name, key, margin) => {
    const ratio = AFTER[key] / BEFORE[key];
    expect(ratio).toBeGreaterThan(1 - margin);
    expect(ratio).toBeLessThan(1 + margin);
  });
});

describe('économie simulée sur une année scolaire', () => {
  const regular = population(REGULAR);
  const perSeries = (key: 'coins' | 'items', all = regular) => median(all.map((o) => o[key] / o.series));

  it.each([
    ['coins', false],
    ['coins', true],
    ['items', false],
    ['items', true],
  ] as const)('%s : à ±25 %% (objets : ±40 %%) des règles précédentes (révisions à échéance : %s)', (key, revision) => {
    const before = population(REGULAR, (seed) => simulateBefore(REGULAR, seed, revision));
    const ratio = perSeries(key) / perSeries(key, before);
    // Les coffres de chapitre seuls : les objets sont un peu plus nombreux qu'avant (ADR 0057), compensés
    // par les autres sources (voir « gains attendus » ci-dessus, toutes sources, à ±10 %).
    const margin = key === 'items' ? 0.4 : 0.25;
    expect(ratio).toBeGreaterThan(1 - margin);
    expect(ratio).toBeLessThan(1 + margin);
  });

  it('les objets se gagnent en jouant ; la boutique reste un complément', () => {
    // Un objet coûte l'équivalent de quelques séries seulement.
    expect(ITEM_PRICES.bouclier / perSeries('coins')).toBeLessThan(5);
    expect(DIAMOND_PRICE / perSeries('coins')).toBeGreaterThan(30);
  });

  it('pas de « farm » : rejouer sans fin un même chapitre plafonne à ses 4 coffres', () => {
    const farm = simulate({ accuracy: 1, seriesPerDay: 4 }, 1, SCHOOL_DAYS);
    expect(farm.chests).toBe(4);
    // Au plus : quatre coffres de diamant, plus les pièces de remplacement.
    expect(farm.coins).toBeLessThanOrEqual(4 * (ECONOMY.chest.content.legendaire.coins + 10));
    expect(farm.items).toBeLessThanOrEqual(4 * ECONOMY.chest.content.legendaire.items);
  });

  it('aucun blocage : un élève en difficulté gagne aussi des coffres et des pièces', () => {
    const struggling = population({ accuracy: 0.35, seriesPerDay: 1 });
    expect(median(struggling.map((o) => o.coins))).toBeGreaterThan(200);
    expect(median(struggling.map((o) => o.chests))).toBeGreaterThan(3);
  });

  it('jouer mieux rapporte plus, mais sans écart démesuré par série', () => {
    const intense = population({ accuracy: 0.9, seriesPerDay: 4 });
    expect(perSeries('coins', intense) / perSeries('coins')).toBeLessThan(2);
  });

  it('pas de « payer pour gagner » : les héros ne s’achètent pas (ils se choisissent librement)', () => {
    expect((ITEMS as readonly string[]).some((i) => (AVAILABLE_HEROES as readonly string[]).includes(i))).toBe(false);
  });
});
