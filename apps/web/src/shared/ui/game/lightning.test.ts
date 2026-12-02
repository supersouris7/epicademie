import { describe, expect, it } from 'vitest';
import { forksOf, makeBolt, nextGap, portion, random, strikePhase } from './lightning.ts';

const target = { x: 200, y: 300 };

describe('lightning', () => {
  it('un tracé est stable pour une graine, différent d’une graine à l’autre', () => {
    expect(makeBolt(5, 400, 800, target)).toEqual(makeBolt(5, 400, 800, target));
    expect(makeBolt(5, 400, 800, target)).not.toEqual(makeBolt(6, 400, 800, target));
  });

  it('part d’un bord de l’écran, finit sur le coffre, avec des ramifications', () => {
    for (let seed = 0; seed < 30; seed++) {
      const { main, branches } = makeBolt(seed, 400, 800, target, 2);
      const first = main[0];
      expect(first && (first.y < 0 || first.x < 0 || first.x > 400)).toBe(true);
      expect(main.at(-1)).toEqual(target);
      expect(main.length).toBeGreaterThan(6);
      expect(branches).toHaveLength(2);
    }
  });

  it('le tracé se dessine en ~100 ms puis s’efface', () => {
    expect(strikePhase(0).drawn).toBe(0);
    expect(strikePhase(0.05).drawn).toBeCloseTo(0.5);
    expect(strikePhase(0.1)).toEqual({ drawn: 1, alpha: 1 });
    expect(strikePhase(0.45).alpha).toBe(0);
    const { main } = makeBolt(1, 400, 800, target);
    expect(new Set(portion(main, 0).map((p) => `${p.x},${p.y}`)).size).toBe(1);
    expect(portion(main, 1)).toEqual(main);
    expect(portion(main, 0.5).length).toBeLessThan(main.length);
  });

  it('1 à 2 frappes par seconde, plus vite et plus ramifiées pour les raretés hautes', () => {
    const rnd = random(3);
    for (const rarity of ['commun', 'rare', 'epique', 'legendaire'] as const) {
      for (let i = 0; i < 50; i++) {
        const gap = nextGap(rarity, rnd);
        expect(gap).toBeGreaterThanOrEqual(0.4);
        expect(gap).toBeLessThanOrEqual(1.4);
      }
    }
    expect(forksOf('legendaire')).toBeGreaterThan(forksOf('commun'));
  });
});
