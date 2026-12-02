import { describe, expect, it } from 'vitest';
import { AVAILABLE_HEROES, ITEM_PRICES, ITEMS, DIAMOND_PRICE, type MasteryReward } from '@epicademie/shared';
import { masteryChest } from './loot.ts';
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
      const chest = masteryChest('chapitre', reward.tier, random);
      o.chests++;
      o.coins += chest.coins;
      o.items += Object.values(chest.items).reduce((a, b) => a + b, 0);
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

describe('économie simulée sur une année scolaire', () => {
  const regular = population(REGULAR);
  const perSeries = (key: 'coins' | 'items', all = regular) => median(all.map((o) => o[key] / o.series));

  it.each([
    ['coins', false],
    ['coins', true],
    ['items', false],
    ['items', true],
  ] as const)('%s : à ±25 %% des règles précédentes (révisions à échéance : %s)', (key, revision) => {
    const before = population(REGULAR, (seed) => simulateBefore(REGULAR, seed, revision));
    const ratio = perSeries(key) / perSeries(key, before);
    expect(ratio).toBeGreaterThan(0.75);
    expect(ratio).toBeLessThan(1.25);
  });

  it('les objets se gagnent en jouant ; la boutique reste un complément', () => {
    // Un objet coûte l'équivalent de quelques séries seulement.
    expect(ITEM_PRICES.bouclier / perSeries('coins')).toBeLessThan(5);
    expect(DIAMOND_PRICE / perSeries('coins')).toBeGreaterThan(30);
  });

  it('pas de « farm » : rejouer sans fin un même chapitre plafonne à ses 4 coffres', () => {
    const farm = simulate({ accuracy: 1, seriesPerDay: 4 }, 1, SCHOOL_DAYS);
    expect(farm.chests).toBe(4);
    expect(farm.coins).toBeLessThanOrEqual(280);
    expect(farm.items).toBe(5);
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
