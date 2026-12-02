import { describe, expect, it } from 'vitest';
import {
  bossChest,
  bossRarity,
  defiBonusXp,
  defiChest,
  defiRarity,
  fillChest,
  masteryChest,
  medalsUpTo,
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

  it('chapitre : un coffre par palier, rareté croissante ; la matière donne un grand coffre plus riche', () => {
    const tiers = ['bronze', 'argent', 'or', 'diamant'] as const;
    // Tirage 0,99 : pas de héros, les pièces de remplacement s’ajoutent au Diamant.
    const chapter = tiers.map((t) => masteryChest('chapitre', t, seq(0.99)));
    const subject = tiers.map((t) => masteryChest('matiere', t, seq(0.99)));
    expect(chapter.map((c) => c.rarity)).toEqual(['commun', 'rare', 'epique', 'legendaire']);
    expect(chapter.every((c) => c.grand === false)).toBe(true);
    for (const [i, grand] of subject.entries()) {
      expect(grand).toMatchObject({ grand: true, medal: tiers[i] });
      expect(grand.coins).toBeGreaterThan(chapter[i]!.coins);
      expect(grand.diamonds).toBeGreaterThan(chapter[i]!.diamonds);
    }
  });

  it('Diamant : une chance sur 4 d’un Acad-Héros manquant, sinon des pièces en plus', () => {
    const base = ECONOMY.masteryChest.chapitre.diamant.coins;
    expect(masteryChest('chapitre', 'diamant', seq(0.1, 0.1, 0.1, 0), ['lina'])).toMatchObject({
      hero: { id: 'lina', duplicate: false },
      coins: base,
    });
    expect(masteryChest('chapitre', 'diamant', seq(0.99), ['lina'])).toMatchObject({ hero: null, coins: base + 10 });
    // Aucun héros à trouver : les pièces.
    expect(masteryChest('chapitre', 'diamant', seq(0.1))).toMatchObject({ hero: null, coins: base + 10 });
    expect(masteryChest('chapitre', 'or', seq(0), ['lina'])).toMatchObject({ hero: null });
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

  it('contenu : objets, pièces et diamant selon la rareté', () => {
    // Objets (2), puis héros (0,99 ≥ 25 % : aucun).
    expect(fillChest('epique', seq(0, 0.5, 0.99))).toEqual({
      rarity: 'epique',
      items: { bouclier: 1, soin: 1 },
      coins: 40,
      diamonds: 1,
      hero: null,
    });
    expect(fillChest('commun', seq(0.1))).toEqual({ rarity: 'commun', items: {}, coins: 25, diamonds: 0, hero: null });
    const legendary = fillChest('legendaire', seq(0, 0, 0, 0.99));
    expect(legendary).toMatchObject({ rarity: 'legendaire', coins: 80, diamonds: 2 });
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

it('méga coffre de classe : à chaque palier, plus riche que le grand coffre d’une matière', () => {
  const beauty = ['commun', 'rare', 'epique', 'legendaire'];
  for (const tier of ['bronze', 'argent', 'or', 'diamant'] as const) {
    const subject = ECONOMY.masteryChest.matiere[tier];
    const grade = ECONOMY.masteryChest.classe[tier];
    expect(grade.coins).toBeGreaterThan(subject.coins);
    expect(grade.diamonds).toBeGreaterThan(subject.diamonds);
    expect(grade.items).toBeGreaterThan(subject.items);
    expect(beauty.indexOf(grade.rarity)).toBeGreaterThanOrEqual(beauty.indexOf(subject.rarity));
    expect(masteryChest('classe', tier, () => 0.99)).toMatchObject({ grand: true, mega: true, medal: tier });
  }
});
