import { describe, expect, it } from 'vitest';
import {
  answerBattle,
  applyItem,
  battleXp,
  createBattle,
  strikeFor,
  type BattleDice,
  type BattleState,
} from './battle.ts';

/** Barème du combat : dégâts, critiques, combo, et équilibre de l'XP (docs/adr/0046). */

const pools = { mobs: ['a', 'b', 'c'], problems: ['p1', 'p2'], traps: ['t1'] };

/** Générateur pseudo-aléatoire reproductible (mulberry32). */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function dice(): BattleDice {
  let n = 0;
  return { random: () => 0, seed: () => ++n };
}

describe('coup', () => {
  it('10 avec aide, 15 en critique, +5 à partir de la 3e bonne réponse d’affilée', () => {
    expect(strikeFor(0, 'item')).toEqual({ damage: 10, critical: false, combo: 1 });
    expect(strikeFor(0, 'none')).toEqual({ damage: 15, critical: true, combo: 1 });
    expect(strikeFor(1, 'none')).toEqual({ damage: 15, critical: true, combo: 2 });
    expect(strikeFor(2, 'none')).toEqual({ damage: 20, critical: true, combo: 3 });
    expect(strikeFor(6, 'item')).toEqual({ damage: 15, critical: false, combo: 7 });
    // Indice gratuit : −30 % d'XP (10 → 7).
    expect(strikeFor(0, 'free')).toEqual({ damage: 7, critical: false, combo: 1 });
  });

  it('critique impossible après un Indice (même renforcé) ; le combo est conservé', () => {
    const d = dice();
    let s = createBattle(pools, d, [], ['indice', 'indice', 'indice']);
    s = answerBattle(s, pools, true, d).state;
    const once = answerBattle(applyItem(s, 'indice'), pools, true, d);
    expect(once.strike).toEqual({ damage: 10, critical: false, combo: 2 });
    const twice = answerBattle(applyItem(applyItem(s, 'indice'), 'indice'), pools, true, d);
    expect(twice.strike?.critical).toBe(false);
    // Question suivante, sans Indice : critique de nouveau.
    expect(answerBattle(once.state, pools, true, d).strike).toEqual({ damage: 20, critical: true, combo: 3 });
    expect(once.state.criticals).toBe(1);
  });

  it('Bouclier et Soin ne sont pas une aide : le coup reste critique', () => {
    const d = dice();
    const s = createBattle(pools, d, [], ['bouclier']);
    expect(answerBattle(applyItem(s, 'bouclier'), pools, true, d).strike?.critical).toBe(true);
  });

  it('une erreur, même arrêtée par le bouclier, éteint la flamme ; le bilan garde le maximum', () => {
    const d = dice();
    let s = createBattle(pools, d, [], ['bouclier']);
    for (let i = 0; i < 3; i++) s = answerBattle(s, pools, true, d).state;
    const miss = answerBattle(applyItem(s, 'bouclier'), pools, false, d);
    expect(miss).toMatchObject({ outcome: 'blocked', strike: null });
    expect(miss.state).toMatchObject({ combo: 0, maxCombo: 3, damage: 50, criticals: 3 });
  });
});

describe('équilibre de l’XP (simulation)', () => {
  /** Ancien barème : 10 par bonne réponse, +50 à la victoire. */
  const formerXp = (s: BattleState) => s.correct * 10 + (s.status === 'won' ? 50 : 0);

  /** Un combat : `success` de réussite par question, `hint` de chances d'utiliser un Indice équipé. */
  function fight(random: () => number, success: number, hint: number, equipped: Parameters<typeof createBattle>[3]) {
    const d = dice();
    let s = createBattle(pools, d, [], equipped);
    while (s.status === 'fighting') {
      if (s.equipped.includes('indice') && random() < hint) s = applyItem(s, 'indice');
      if (s.equipped.includes('bouclier') && !s.shield) s = applyItem(s, 'bouclier');
      s = answerBattle(s, pools, random() < success, d).state;
    }
    return s;
  }

  // Élève de référence : 75 % de réussite et plus (en dessous, les défaites rapportent plus qu'avant).
  it.each([
    [0.75, 0],
    [0.75, 0.3],
    [0.85, 0],
    [0.95, 0],
    [1, 0.5],
  ])('réussite %s, indices %s : XP moyenne d’un combat de boss à ±15 pour cent de l’ancienne', (success, hint) => {
    const random = seeded(152);
    let now = 0;
    let before = 0;
    for (let i = 0; i < 4000; i++) {
      const s = fight(random, success, hint, ['indice', 'indice', 'indice']);
      now += battleXp(s);
      before += formerXp(s);
    }
    expect(now / before).toBeGreaterThan(0.85);
    expect(now / before).toBeLessThan(1.15);
  });

  it('toute victoire sans Indice reste à ±15 % des 120 XP d’avant', () => {
    const random = seeded(7);
    const won: number[] = [];
    for (let i = 0; i < 4000; i++) {
      const s = fight(random, 0.75, 0, i % 2 ? ['bouclier'] : []);
      if (s.status === 'won') won.push(battleXp(s));
    }
    expect(Math.min(...won)).toBeGreaterThanOrEqual(120 * 0.85);
    expect(Math.max(...won)).toBeLessThanOrEqual(120 * 1.15);
  });
});
