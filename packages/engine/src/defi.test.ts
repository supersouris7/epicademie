import { describe, expect, it } from 'vitest';
import { defiScore, pointsFor } from './defi.ts';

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
    const point = (streak: number) => pointsFor(1, 'number', 1000, streak, 5);
    expect(defiScore(run)).toBe(point(1) + point(2) + point(3) + point(1));
    expect(defiScore([])).toBe(0);
  });
});
