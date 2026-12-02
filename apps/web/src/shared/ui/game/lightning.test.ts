import { describe, expect, it } from 'vitest';
import { boltPolygon, forksOf, impactStrength, makeBolt, nextGap, portion, random, strikePhase } from './lightning.ts';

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
      expect(main.length).toBeGreaterThan(3);
      expect(branches).toHaveLength(2);
    }
  });

  it('le tracé se dessine en ~100 ms puis s’efface', () => {
    expect(strikePhase(0).drawn).toBe(0);
    expect(strikePhase(0.05).drawn).toBeCloseTo(0.5);
    expect(strikePhase(0.1)).toEqual({ drawn: 1, alpha: 1 });
    expect(strikePhase(0.5).alpha).toBe(0);
    const { main } = makeBolt(1, 400, 800, target);
    expect(new Set(portion(main, 0).map((p) => `${p.x},${p.y}`)).size).toBe(1);
    expect(portion(main, 1)).toEqual(main);
    expect(portion(main, 0.5).length).toBeLessThan(main.length);
  });

  it('double flash : l’éclair s’éteint 60 ms puis réapparaît une fois', () => {
    expect(strikePhase(0.2).alpha).toBe(1);
    expect(strikePhase(0.25).alpha).toBe(0);
    expect(strikePhase(0.3).alpha).toBe(1);
    expect(impactStrength(0.05)).toBe(0);
    expect(impactStrength(0.1)).toBe(1);
    expect(impactStrength(0.29)).toBeGreaterThan(0.5);
  });

  it('le tracé plein est épais à l’origine et finit en pointe', () => {
    const points = [
      { x: 0, y: 0 },
      { x: 40, y: 100 },
      { x: 0, y: 200 },
      { x: 30, y: 300 },
    ];
    const poly = boltPolygon(points, 40, 300);
    expect(poly).toHaveLength(8);
    const [l0, l3, r3, r0] = [poly[0], poly[3], poly[4], poly[7]];
    const gap = (a?: { x: number; y: number }, b?: { x: number; y: number }) =>
      Math.hypot((a?.x ?? 0) - (b?.x ?? 0), (a?.y ?? 0) - (b?.y ?? 0));
    expect(gap(l0, r0)).toBeGreaterThan(30);
    expect(gap(l3, r3)).toBeLessThan(0.001);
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
