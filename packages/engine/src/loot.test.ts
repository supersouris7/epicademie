import { describe, expect, it } from 'vitest';
import {
  bossChest,
  bossRarity,
  defiBonusXp,
  defiChest,
  defiRarity,
  fillChest,
  medalChest,
  medalsUpTo,
  nextMedalChest,
} from './loot.ts';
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

  it('prochain coffre d’une notion : la médaille qui suit, aucun après le Diamant', () => {
    expect([0, 2, 3, 4, 5].map((best) => nextMedalChest(best)?.medal)).toEqual([
      'bronze',
      'bronze',
      'argent',
      'or',
      'diamant',
    ]);
    expect(nextMedalChest(4)?.rarity).toBe(medalChest('or', seq(0.99)).rarity);
    expect(nextMedalChest(6)).toBeNull();
  });

  it('barème : valeurs ¼, ½, ¾ et 1 (un objet = 20 pièces) ; 68 pièces et 1 objet en tout', () => {
    // Tirage 0,99 : pas de héros, les pièces de remplacement s’ajoutent au Diamant.
    const chests = medalsUpTo(6).map((m) => medalChest(m, seq(0.99)));
    expect(chests.map((c) => [c.medal, c.coins, Object.values(c.items).reduce((a, b) => a + b, 0)])).toEqual([
      ['bronze', 8, 0],
      ['argent', 16, 0],
      ['or', 4, 1],
      ['diamant', 40, 0],
    ]);
    // Hors pièces de remplacement du héros : chaque médaille vaut sa part du coffre de diamant.
    const values = Object.values(ECONOMY.medalChest.content).map((c) => c.coins + 20 * c.items);
    expect(values.map((v) => v / 32)).toEqual([0.25, 0.5, 0.75, 1]);
    expect(chests.reduce((s, c) => s + c.coins, 0)).toBe(68);
    expect(chests.every((c) => c.rubies === 0)).toBe(true);
  });

  it('Diamant : une chance sur 4 d’un Acad-Héros manquant, sinon des pièces en plus', () => {
    expect(medalChest('diamant', seq(0.1, 0), ['lina'])).toMatchObject({
      hero: { id: 'lina', duplicate: false },
      coins: 32,
    });
    expect(medalChest('diamant', seq(0.25), ['lina'])).toMatchObject({ hero: null, coins: 40 });
    // Aucun héros à trouver : les pièces.
    expect(medalChest('diamant', seq(0.1, 0))).toMatchObject({ hero: null, coins: 40 });
    expect(medalChest('or', seq(0, 0, 0), ['lina'])).toMatchObject({ hero: null, coins: 4 });
  });

  it('boss : la médaille fixe la rareté, parfois un cran au-dessus, jamais en dessous', () => {
    expect(bossRarity('bronze', 0.9)).toBe('commun');
    expect(bossRarity('argent', 0.9)).toBe('rare');
    expect(bossRarity('or', 0.9)).toBe('epique');
    expect(bossRarity('diamant', 0.9)).toBe('legendaire');
    expect(bossRarity('bronze', 0.1)).toBe('rare');
    expect(bossRarity('diamant', 0.1)).toBe('legendaire');
    expect(bossChest('or', seq(0.9, 0, 0.5, 0.99)).rarity).toBe('epique');
  });

  it('contenu : objets, pièces et rubis selon la rareté', () => {
    // Objets (2), puis héros (0,99 ≥ 25 % : aucun).
    expect(fillChest('epique', seq(0, 0.5, 0.99))).toEqual({
      rarity: 'epique',
      items: { bouclier: 1, soin: 1 },
      coins: 40,
      rubies: 1,
      hero: null,
    });
    expect(fillChest('commun', seq(0.1))).toEqual({ rarity: 'commun', items: {}, coins: 25, rubies: 0, hero: null });
    const legendary = fillChest('legendaire', seq(0, 0, 0, 0.99));
    expect(legendary).toMatchObject({ rarity: 'legendaire', coins: 80, rubies: 2 });
    expect(Object.values(legendary.items).reduce((a, b) => a + b, 0)).toBe(3);
  });

  it('plus d’Acad-Héros dans les coffres : ils se choisissent librement', () => {
    for (const rarity of ['commun', 'rare', 'epique', 'legendaire'] as const)
      expect(fillChest(rarity, seq(0.1, 0.5)).hero).toBeNull();
  });

  it('défis : coffre selon le score (Contre-la-montre 8/15/22/30, Survie 5/10/15/20) et bonus d’XP', () => {
    expect(defiRarity('chrono', 7)).toBeNull();
    expect(defiRarity('chrono', 8)).toBe('commun');
    expect(defiRarity('chrono', 15)).toBe('rare');
    expect(defiRarity('chrono', 29)).toBe('epique');
    expect(defiRarity('chrono', 40)).toBe('legendaire');
    expect(defiRarity('survie', 4)).toBeNull();
    expect(defiRarity('survie', 10)).toBe('rare');
    expect(defiChest('survie', 20, seq(0.5, 0.99))?.rarity).toBe('legendaire');
    expect(defiChest('chrono', 3, seq(0.5))).toBeNull();
    expect(defiBonusXp(10)).toBe(20);
    expect(defiBonusXp(100)).toBe(60);
  });
});
