import { describe, expect, it } from 'vitest';
import {
  AVAILABLE_HEROES,
  CAMPUS_STEP_PRICES,
  ITEM_PRICES,
  ITEMS,
  DIAMOND_PRICE,
  type MasteryReward,
} from '@epicademie/shared';
import { CHEST_RARITIES } from '@epicademie/shared';
import { ECONOMY, type ChestDraw } from './economy.ts';
import { defiBonusXp, defiChestOfDay, masteryChests, type DefiChestDay } from './loot.ts';
import { missingRewards } from './mastery.ts';
import { SERIES_LENGTH, seriesScore } from './srs.ts';
import { coinsForXp, defiXpForAnswer, PERFECT_BONUS, trainingXp } from './xp.ts';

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
  const fire = ECONOMY.fireChest;

  const AFTER: Gain = [
    add(ZERO, add(expected(daily), hint), 120),
    // Feu de la semaine (docs/adr/0070) : une fois par semaine, coffre de flamme + 10 pièces + 1 objet.
    add(add(ZERO, add(expected(fire), hint), ECONOMY.fireSteps[2].coins), [ECONOMY.fireSteps[7].items, 0, 0]),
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
   * Campus (docs/adr/0066) : pièces gagnées par jour de jeu = coffre du jour, feu de la semaine
   * (coffre de flamme + étape à 10 pièces, une fois par semaine) et coffres de maîtrise de la
   * simulation (la médiane de l'année, ramenée au jour). Le duel n'est pas compté (il suppose un partenaire).
   */
  const coinsPerDay = (player: Player) =>
    expected(daily)[1] +
    (expected(ECONOMY.fireChest)[1] + ECONOMY.fireSteps[2].coins) / 7 +
    median(population(player).map((o) => o.coins)) / SCHOOL_DAYS;
  /** Un bâtiment : étape commune, puis deux étapes de voie (30 + 80 + 150). */
  const [FIRST, SECOND, THIRD] = CAMPUS_STEP_PRICES;
  const BUILDING = FIRST + SECOND + THIRD;
  /** v4 : une voie par bâtiment, la toute première étape du joueur étant offerte. */
  const ONE_LANE_EACH = 5 * BUILDING - FIRST;
  /** Toutes les variantes : l'autre voie de chaque bâtiment coûte 230, dont la moitié est rendue en recommençant. */
  const ALL_VARIANTS = ONE_LANE_EACH + 5 * (SECOND + THIRD - Math.floor((SECOND + THIRD) / 2));

  it('Campus : une étape commune à portée d’un jour de jeu, même pour un élève en difficulté', () => {
    const struggling = coinsPerDay({ accuracy: 0.35, seriesPerDay: 1 });
    expect(FIRST).toBeLessThanOrEqual(struggling);
    expect(FIRST / coinsPerDay(REGULAR)).toBeLessThanOrEqual(1);
  });

  it('Campus : une voie par bâtiment se finance en 90 jours de jeu, même pour un élève en difficulté', () => {
    const struggling = coinsPerDay({ accuracy: 0.35, seriesPerDay: 1 });
    expect(ONE_LANE_EACH).toBe(1270);
    expect(ONE_LANE_EACH / struggling).toBeLessThanOrEqual(90);
    // Jamais plus de la moitié des gains d'une année type ; toutes les variantes restent un objectif de longue haleine.
    expect(ONE_LANE_EACH / coinsPerDay(REGULAR)).toBeLessThan(SCHOOL_DAYS / 2);
    expect(ALL_VARIANTS).toBe(1845);
    expect(ALL_VARIANTS / coinsPerDay(REGULAR)).toBeLessThan(SCHOOL_DAYS / 2);
  });

  it('Campus : prix des étapes 1, 2 et 3', () => {
    expect([...CAMPUS_STEP_PRICES]).toEqual([30, 80, 150]);
    expect(BUILDING).toBe(260);
  });

  it.each([
    // Objets : le feu de la semaine (ADR 0070) donne un coffre de moins par semaine que la série de feu,
    // remplacé par 10 pièces et un objet bonus à 7 jours.
    ['objets', 0, 0.2],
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

/**
 * Rééquilibrage des défis (décision du 09/12/2026, ticket de pilotage 255) : XP plafonnée par
 * partie et combo d'XP à ×1,5, un seul coffre complet par notion et par jour. Durées supposées :
 * une question d'entraînement prend ~12 s (lecture, réponse, retour, variante après une erreur)
 * plus 10 s de bilan ; une question de défi ~6 s (flash de 350 ms), plus 10 s d'écrans
 * d'intro et de bilan.
 */
describe('rééquilibrage des défis (décision du 09/12/2026)', () => {
  const TRAIN_Q_S = 12;
  const TRAIN_SERIES_S = SERIES * TRAIN_Q_S + 10;
  const DEFI_Q_S = 6;
  const DEFI_SCREENS_S = 10;
  /** Durée de référence d'une question de défi (~5 s) : gain de temps = 0,5 × référence, borné [1,5 ; 10] s. */
  const REF_S = 5;
  const GAIN_S = Math.min(10, Math.max(1.5, 0.5 * REF_S));
  const WRONG_S = 5;
  const CHRONO_S = 60;
  const SURVIE_HEARTS = 3;

  /** XP par minute d'une série d'entraînement (barème `trainingXp`, variante et sans-faute compris). */
  function trainingXpMin(accuracy: number, random: () => number): number {
    let xp = 0;
    let first = 0;
    for (let q = 0; q < SERIES; q++) {
      if (random() < accuracy) {
        first++;
        xp += trainingXp({ correct: true, variant: false, attempt: 1 });
      } else {
        if (random() < Math.min(0.95, accuracy + 0.15)) xp += trainingXp({ correct: true, variant: false, attempt: 2 });
        if (random() < accuracy) xp += trainingXp({ correct: true, variant: true, attempt: 1 });
      }
    }
    if (first === SERIES) xp += PERFECT_BONUS;
    return (xp / TRAIN_SERIES_S) * 60;
  }

  /** Partie de défi simulée : XP totale (plafonnée à `ECONOMY.defiXpCap`, bonus compris) et durée en s. */
  function defiParty(kind: 'chrono' | 'survie', accuracy: number, random: () => number) {
    let elapsed = DEFI_SCREENS_S;
    let adjust = 0;
    let hearts = SURVIE_HEARTS;
    let streak = 0;
    let xp = 0;
    let correct = 0;
    let answered = 0;
    for (;;) {
      if (answered >= 200) break;
      if (kind === 'chrono' && CHRONO_S + adjust - (elapsed + DEFI_Q_S) <= 0) break;
      if (kind === 'survie' && hearts <= 0) break;
      elapsed += DEFI_Q_S;
      answered++;
      if (random() < accuracy) {
        correct++;
        streak++;
        if (kind === 'chrono') adjust += GAIN_S;
        xp += defiXpForAnswer({
          correct: true,
          variant: false,
          durationMs: DEFI_Q_S * 1000,
          targetSeconds: REF_S,
          streak,
        });
      } else {
        streak = 0;
        if (kind === 'chrono') adjust -= WRONG_S;
        else hearts--;
      }
    }
    return { xp: Math.min(ECONOMY.defiXpCap, xp + defiBonusXp(correct)), seconds: elapsed };
  }

  it.each([0.5, 0.75, 0.9] as const)('rapport XP/min Défi ≤ 2 × Entraînement (précision %s)', (accuracy) => {
    const run = (f: (random: () => number) => number) => median(Array.from({ length: 300 }, (_, i) => f(rng(i + 1))));
    const train = run((random) => trainingXpMin(accuracy, random));
    for (const kind of ['chrono', 'survie'] as const) {
      const defi = run((random) => {
        const p = defiParty(kind, accuracy, random);
        return (p.xp / p.seconds) * 60;
      });
      expect(defi / train).toBeLessThanOrEqual(2);
    }
  });

  it('XP d’une partie de défi plafonnée à ECONOMY.defiXpCap, même pour un joueur parfait', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const p = defiParty('chrono', 1, rng(seed));
      expect(p.xp).toBeLessThanOrEqual(ECONOMY.defiXpCap);
    }
    // Le plafond bite : sans lui, un joueur parfait dépasserait les 100 XP.
    expect(defiParty('chrono', 1, rng(1)).xp).toBe(ECONOMY.defiXpCap);
  });

  it('un seul coffre complet par notion et par jour : 5 parties la même notion le même jour = 1 coffre max', () => {
    const random = rng(7);
    let day: DefiChestDay = { openedToday: false, reviewDue: false };
    let chests = 0;
    for (let partie = 0; partie < 5; partie++) {
      const reward = defiChestOfDay('chrono', 30, random, day);
      if (reward.chest) {
        chests++;
        expect(reward.coins).toBe(0);
        day = { ...day, openedToday: true };
      } else {
        // Coffre du jour déjà ouvert : les pièces seules du coffre.
        expect(reward.coins).toBe(ECONOMY.chest.content.legendaire.coins);
      }
    }
    expect(chests).toBe(1);
  });
});
