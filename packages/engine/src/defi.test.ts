import { describe, expect, it } from 'vitest';
import { DEFI_MIN_MEDALS, defiAccess, defiScore, isDefiCritical, pointsFor, varietyOf } from './defi.ts';

describe('score d’un défi', () => {
  const answer = (correct: boolean) => ({
    correct,
    level: 1 as const,
    answerKind: 'number',
    durationMs: 1000,
    referenceS: 5,
  });

  it('somme des points, la série repartant de zéro après une erreur', () => {
    const run = [true, true, true, false, true].map(answer);
    const point = (streak: number) =>
      pointsFor({ level: 1, answerKind: 'number', durationMs: 1000, referenceS: 5 }, streak, 10);
    expect(defiScore(run, 10)).toBe(point(1) + point(2) + point(3) + point(1));
    expect(defiScore([], 10)).toBe(0);
  });

  it('plus de notions en jeu, plus de points pour la même partie', () => {
    const run = [true, true, true, true].map(answer);
    expect(defiScore(run, 2)).toBeLessThan(defiScore(run, 6));
    expect(defiScore(run, 6)).toBeLessThan(defiScore(run, 10));
    expect(defiScore(run, 40)).toBe(defiScore(run, 10));
  });
});

describe('coefficient de variété', () => {
  it('min(1, 0,4 + 0,06 × notions) : environ ×0,5 avec 2 notions, ×1 dès 10', () => {
    expect(varietyOf(2)).toBeCloseTo(0.52);
    expect(varietyOf(5)).toBeCloseTo(0.7);
    expect(varietyOf(9)).toBeCloseTo(0.94);
    expect(varietyOf(10)).toBe(1);
    expect(varietyOf(100)).toBe(1);
  });

  it('points arrondis à l’entier, au moins 1', () => {
    // Niveau 1, choix, lent, sans série : 10 points de base.
    const slow = { level: 1 as const, answerKind: 'choice', durationMs: 60_000, referenceS: 5 };
    expect(pointsFor(slow, 1, 10)).toBe(10);
    expect(pointsFor(slow, 1, 2)).toBe(5);
    expect(pointsFor(slow, 1, 0)).toBe(4);
    expect(pointsFor(slow, 1, 7)).toBe(8);
  });
});

describe('déblocage des défis d’une matière', () => {
  const ids = Array.from({ length: 8 }, (_, i) => `n${i}`);
  const medals = (count: number, best = 5) => ids.slice(0, count).map((skillId) => ({ skillId, best }));

  it('4 notions médaillées : verrouillé, il en manque une', () => {
    expect(DEFI_MIN_MEDALS).toBe(5);
    expect(defiAccess(ids, medals(4))).toMatchObject({ medals: 4, missing: 1, unlocked: false });
  });

  it('5 notions médaillées : débloqué, le tirage se fait parmi elles', () => {
    expect(defiAccess(ids, medals(5))).toEqual({ skillIds: ids.slice(0, 5), medals: 5, missing: 0, unlocked: true });
  });

  it('le bronze compte, une notion sans médaille non', () => {
    expect(defiAccess(ids, medals(5, 3)).unlocked).toBe(true);
    expect(defiAccess(ids, medals(5, 2))).toMatchObject({ medals: 0, missing: 5, skillIds: [] });
  });

  it('une notion désactivée n’est ni comptée ni tirée', () => {
    const access = defiAccess(ids, medals(5), new Set(['n0']));
    expect(access).toMatchObject({ medals: 4, unlocked: false });
    expect(access.skillIds).not.toContain('n0');
  });

  it('seules les notions de la matière comptent, chacune une fois', () => {
    expect(defiAccess([...ids.slice(0, 4), 'n0'], medals(8)).medals).toBe(4);
  });
});

describe('coup critique d’un défi', () => {
  it('réservé aux réponses qui rapportent un bonus de rapidité', () => {
    // Référence 5 s : bonus maximal jusqu'à 2 s, nul à partir de 10 s.
    expect(isDefiCritical(1000, 5)).toBe(true);
    expect(isDefiCritical(9000, 5)).toBe(true);
    expect(isDefiCritical(10_000, 5)).toBe(false);
    expect(isDefiCritical(30_000, 5)).toBe(false);
  });
});
