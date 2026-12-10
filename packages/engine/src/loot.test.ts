import { describe, expect, it } from 'vitest';
import {
  bossChest,
  defiBonusXp,
  defiChestOfDay,
  defiRarity,
  fillChest,
  masteryChests,
  medalsUpTo,
  risenRarity,
} from './loot.ts';
import { CHEST_RARITIES, chestOfMatter } from '@epicademie/shared';
import { ECONOMY } from './economy.ts';

const seq = (...values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length] ?? 0;
};

describe('coffres d’équipement', () => {
  it('entraînement : les médailles d’une série, sautées comprises, de la moins à la plus belle', () => {
    expect(medalsUpTo(2)).toEqual([]);
    expect(medalsUpTo(3)).toEqual(['bronze']);
    expect(medalsUpTo(5)).toEqual(['bronze', 'argent', 'or']);
    expect(medalsUpTo(6)).toEqual(['bronze', 'argent', 'or', 'diamant']);
  });

  it('taille = nombre de coffres : 1 par chapitre, 2 par matière, 3 par classe', () => {
    for (const [kind, n] of [
      ['chapitre', 1],
      ['matiere', 2],
      ['classe', 3],
    ] as const)
      expect(masteryChests(kind, 'argent', seq(0.99))).toHaveLength(n);
  });

  it('la matière affichée sur la carte (chestOfMatter du palier) est exactement le plancher des coffres reçus', () => {
    for (const tier of ['bronze', 'argent', 'or', 'diamant'] as const)
      for (const kind of ['chapitre', 'matiere', 'classe'] as const)
        for (const chest of masteryChests(kind, tier, seq(0.5))) expect(chest.startRarity).toBe(chestOfMatter(tier));
  });

  it('palier : la matière du palier est le plancher, jamais descendu', () => {
    const tiers = ['bronze', 'argent', 'or', 'diamant'] as const;
    for (const kind of ['chapitre', 'matiere', 'classe'] as const) {
      // Aucune montée, puis montée à chaque tirage : la matière finale n'est jamais sous le palier.
      for (const roll of [0.99, 0]) {
        const floors = tiers.map((t) => masteryChests(kind, t, seq(roll)).map((c) => c.startRarity));
        expect(floors.map((f) => f[0])).toEqual(['commun', 'rare', 'epique', 'legendaire']);
        for (const [i, chests] of tiers.map((t) => masteryChests(kind, t, seq(roll))).entries())
          for (const c of chests) expect(CHEST_RARITIES.indexOf(c.rarity)).toBeGreaterThanOrEqual(i);
      }
    }
    expect(masteryChests('chapitre', 'bronze', seq(0.99))[0]).toMatchObject({
      rarity: 'commun',
      startRarity: 'commun',
    });
  });

  it('montée : un cran par tirage gagné, chaque coffre tire la sienne, le contenu est celui de la matière finale', () => {
    // Chapitre au bronze, tirage 0,1 < 25 % : monte d'un cran, puis encore (chance répétée), jusqu'au diamant.
    expect(masteryChests('chapitre', 'bronze', seq(0.1, 0.1, 0.1, 0.99))[0]).toMatchObject({
      startRarity: 'commun',
      rarity: 'legendaire',
    });
    // Matière : 35 % ; le 1er coffre monte (0,3), le 2e non (0,5).
    const [first, second] = masteryChests('matiere', 'bronze', seq(0.3, 0.5, 0.5, 0.5));
    expect(first).toMatchObject({ startRarity: 'commun', rarity: 'rare', coins: ECONOMY.chest.content.rare.coins });
    expect(second).toMatchObject({
      startRarity: 'commun',
      rarity: 'commun',
      coins: ECONOMY.chest.content.commun.coins,
    });
  });

  it('risenRarity : chances successives, dernière valeur répétée, plafonné au diamant', () => {
    const daily = { floor: 'commun', rise: [0.35, 0.2, 0.08] } as const;
    expect(risenRarity(daily, () => 0.5)).toBe('commun');
    expect(risenRarity(daily, seq(0.3, 0.5))).toBe('rare');
    expect(risenRarity(daily, seq(0.3, 0.1, 0.5))).toBe('epique');
    expect(risenRarity(daily, () => 0)).toBe('legendaire');
    expect(risenRarity({ floor: 'legendaire', rise: [0.9] }, () => 0)).toBe('legendaire');
    expect(risenRarity({ floor: 'epique', rise: [] }, () => 0)).toBe('epique');
  });

  it('diamant : une chance sur 4 d’un Acad-Héros manquant, sinon des pièces en plus', () => {
    const base = ECONOMY.chest.content.legendaire.coins;
    expect(masteryChests('chapitre', 'diamant', seq(0.1, 0.1, 0.1, 0), ['lina'])[0]).toMatchObject({
      hero: { id: 'lina', duplicate: false },
      coins: base,
    });
    expect(masteryChests('chapitre', 'diamant', seq(0.99), ['lina'])[0]).toMatchObject({
      hero: null,
      coins: base + 10,
    });
    // Aucun héros à trouver : les pièces.
    expect(masteryChests('chapitre', 'diamant', seq(0.1))[0]).toMatchObject({ hero: null, coins: base + 10 });
    expect(masteryChests('chapitre', 'or', seq(0.99), ['lina'])[0]).toMatchObject({ hero: null });
    // Deux coffres de diamant : jamais deux fois le même héros.
    const both = masteryChests('matiere', 'diamant', seq(0.1, 0.1, 0.1, 0.1), ['lina']);
    expect(both.map((c) => c.hero?.id ?? null)).toEqual(['lina', null]);
  });

  it('boss : la médaille fixe la matière de départ, parfois un cran au-dessus, jamais en dessous', () => {
    expect(bossChest('bronze', seq(0.9, 0.5))).toMatchObject({ startRarity: 'commun', rarity: 'commun' });
    expect(bossChest('argent', seq(0.9, 0.5))).toMatchObject({ rarity: 'rare' });
    expect(bossChest('or', seq(0.9, 0.5))).toMatchObject({ rarity: 'epique' });
    expect(bossChest('diamant', seq(0.9, 0.5))).toMatchObject({ rarity: 'legendaire' });
    expect(bossChest('bronze', seq(0.1, 0.9, 0.5))).toMatchObject({ startRarity: 'commun', rarity: 'rare' });
    expect(bossChest('diamant', seq(0.1, 0.5))).toMatchObject({ rarity: 'legendaire' });
  });

  it('contenu : objets, pièces et diamant selon la matière finale', () => {
    // Plancher or, aucune montée (0,99), puis 2 objets.
    expect(fillChest({ floor: 'epique', rise: [0.2] }, seq(0.99, 0.5))).toEqual({
      rarity: 'epique',
      startRarity: 'epique',
      items: { soin: 1 },
      coins: 65,
      diamonds: 1,
      hero: null,
    });
    expect(fillChest({ floor: 'commun', rise: [] }, seq(0.1))).toEqual({
      rarity: 'commun',
      startRarity: 'commun',
      items: {},
      coins: 20,
      diamonds: 0,
      hero: null,
    });
    const diamond = fillChest({ floor: 'legendaire', rise: [] }, seq(0, 0, 0, 0.99));
    expect(diamond).toMatchObject({ rarity: 'legendaire', coins: 120, diamonds: 1 });
    expect(Object.values(diamond.items).reduce((a, b) => a + b, 0)).toBe(5);
  });

  it('contenu croissant avec la matière', () => {
    const c = CHEST_RARITIES.map((r) => ECONOMY.chest.content[r]);
    for (const key of ['items', 'coins', 'diamonds'] as const)
      for (let i = 1; i < c.length; i++) expect(c[i]![key]).toBeGreaterThanOrEqual(c[i - 1]![key]);
  });

  it('plus d’Acad-Héros dans les coffres : ils se choisissent librement', () => {
    for (const floor of ['commun', 'rare', 'epique', 'legendaire'] as const)
      expect(fillChest({ floor, rise: [0.5] }, seq(0.1, 0.5)).hero).toBeNull();
  });

  it('défis : coffre selon le score (Contre-la-montre 8/15/22/30, Survie 5/10/15/20) et bonus d’XP', () => {
    expect(defiRarity('chrono', 7)).toBeNull();
    expect(defiRarity('chrono', 8)).toBe('commun');
    expect(defiRarity('chrono', 15)).toBe('rare');
    expect(defiRarity('chrono', 29)).toBe('epique');
    expect(defiRarity('chrono', 40)).toBe('legendaire');
    expect(defiRarity('survie', 4)).toBeNull();
    expect(defiRarity('survie', 10)).toBe('rare');
    const day = { openedToday: false, reviewDue: false };
    expect(defiChestOfDay('survie', 20, seq(0.5, 0.99), day).chest?.rarity).toBe('legendaire');
    // Pas de montée pour les défis : la matière suit le score.
    expect(defiChestOfDay('survie', 5, seq(0), day).chest).toMatchObject({
      rarity: 'commun',
      startRarity: 'commun',
    });
    expect(defiChestOfDay('chrono', 3, seq(0.5), day)).toEqual({ chest: null, coins: 0 });
    expect(defiBonusXp(10)).toBe(20);
    expect(defiBonusXp(100)).toBe(60);
  });

  it('défis : un seul coffre complet par notion et par jour, ensuite les pièces seules', () => {
    const day = { openedToday: false, reviewDue: false };
    let chests = 0;
    for (let partie = 0; partie < 5; partie++) {
      const reward = defiChestOfDay('chrono', 30, seq(0.5), day);
      if (reward.chest) {
        chests++;
        expect(reward.coins).toBe(0);
        day.openedToday = true;
      } else {
        // Coffre du jour déjà ouvert : les pièces seules du coffre, sans objet ni diamant.
        expect(reward.coins).toBe(ECONOMY.chest.content.legendaire.coins);
      }
    }
    expect(chests).toBe(1);
  });

  it('défis : le premier coffre du jour sur une notion à revoir monte d’un cran', () => {
    expect(defiChestOfDay('survie', 5, seq(0), { openedToday: false, reviewDue: true }).chest).toMatchObject({
      rarity: 'rare',
      startRarity: 'rare',
    });
    // Déjà légendaire : pas au-delà.
    expect(defiChestOfDay('survie', 20, seq(0), { openedToday: false, reviewDue: true }).chest?.rarity).toBe(
      'legendaire',
    );
    // Sans notion à revoir : la matière suit le score.
    expect(defiChestOfDay('survie', 5, seq(0), { openedToday: false, reviewDue: false }).chest?.rarity).toBe('commun');
  });
});
