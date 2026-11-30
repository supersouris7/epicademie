import { describe, expect, it } from 'vitest';
import { AVAILABLE_HEROES, ITEM_PRICES, ITEMS, RUBY_PRICE } from '@epicademie/shared';
import { medalChest, medalsUpTo } from './loot.ts';
import { seriesScore } from './srs.ts';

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

/** Une série : questions trouvées du premier coup, ou rattrapées au 2e essai (aidées). */
function playSeries(accuracy: number, random: () => number) {
  let first = 0;
  let caught = 0;
  for (let q = 0; q < SERIES; q++) {
    if (random() < accuracy) first++;
    // Après une erreur, la correction aide : 2e essai un peu plus souvent juste.
    else if (random() < Math.min(0.95, accuracy + 0.15)) caught++;
  }
  return seriesScore(first + caught, SERIES, first === SERIES, caught);
}

/** Une année de séries d'entraînement, notion après notion : seuls les coffres paient. */
function simulate(player: Player, seed: number, perNotion = SERIES_PER_NOTION): Outcome {
  const random = rng(seed);
  const o: Outcome = { coins: 0, items: 0, series: 0, chests: 0 };
  let rewarded = 0;
  for (let n = 0; n < SCHOOL_DAYS * player.seriesPerDay; n++) {
    if (n % perNotion === 0) rewarded = 0;
    const earned = medalsUpTo(playSeries(player.accuracy, random));
    for (const medal of earned.slice(rewarded)) {
      const chest = medalChest(medal, random);
      o.chests++;
      o.coins += chest.coins;
      o.items += Object.values(chest.items).reduce((a, b) => a + b, 0);
    }
    rewarded = Math.max(rewarded, earned.length);
    o.series++;
  }
  return o;
}

const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)] ?? 0;
const population = (player: Player, n = 300) => Array.from({ length: n }, (_, i) => simulate(player, i + 1));

/**
 * Référence : gains moyens par série de la simulation précédente (docs/adr/0019 : pièces = XP / 10 et
 * un coffre au hasard par série entièrement juste), joueur régulier. À durée de série égale, un
 * gain par série vaut un gain par heure d'apprentissage.
 */
const REFERENCE = { coins: 27.9, items: 0.65 };

describe('économie simulée sur une année scolaire', () => {
  const regular = population({ accuracy: 0.75, seriesPerDay: 2 });
  const perSeries = (key: 'coins' | 'items', all = regular) => median(all.map((o) => o[key] / o.series));

  it.each(['coins', 'items'] as const)('%s par heure d’apprentissage : à ±25 %% de la référence', (key) => {
    const ratio = perSeries(key) / REFERENCE[key];
    expect(ratio).toBeGreaterThan(0.75);
    expect(ratio).toBeLessThan(1.25);
  });

  it('les objets se gagnent en jouant ; la boutique reste un complément', () => {
    // Un objet coûte l'équivalent de quelques séries seulement.
    expect(ITEM_PRICES.bouclier / perSeries('coins')).toBeLessThan(5);
    expect(RUBY_PRICE / perSeries('coins')).toBeGreaterThan(30);
  });

  it('pas de « farm » : rejouer sans fin une même notion plafonne à ses 4 coffres', () => {
    const farm = simulate({ accuracy: 1, seriesPerDay: 4 }, 1, Number.POSITIVE_INFINITY);
    expect(farm.chests).toBe(4);
    expect(farm.coins).toBeLessThanOrEqual(170);
    expect(farm.items).toBe(5);
  });

  it('aucun blocage : un élève en difficulté gagne aussi des coffres et des pièces', () => {
    const struggling = population({ accuracy: 0.35, seriesPerDay: 1 });
    expect(median(struggling.map((o) => o.coins))).toBeGreaterThan(200);
    expect(median(struggling.map((o) => o.chests))).toBeGreaterThan(20);
  });

  it('jouer mieux rapporte plus, mais sans écart démesuré par série', () => {
    const intense = population({ accuracy: 0.9, seriesPerDay: 4 });
    expect(perSeries('coins', intense) / perSeries('coins')).toBeLessThan(2);
  });

  it('pas de « payer pour gagner » : les héros ne s’achètent pas (ils se choisissent librement)', () => {
    expect((ITEMS as readonly string[]).some((i) => (AVAILABLE_HEROES as readonly string[]).includes(i))).toBe(false);
  });
});
