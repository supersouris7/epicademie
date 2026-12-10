import { describe, expect, it } from 'vitest';
import { comparable, evolution } from './evaluationNotes.ts';

const uid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

const item = (n: number, mastery: number | null, referentialGrade = 'cm2', referentialVersion = 2) => ({
  id: uid(n),
  kind: 'origines' as const,
  subject: 'maths' as const,
  referentialGrade,
  referentialVersion,
  schoolYear: 2026,
  finishedAt: '2026-11-20T10:00:00.000Z',
  partial: false,
  mastery,
  coverage: null,
  studied: null,
  evaluatedCount: 0,
  masteredCount: 0,
});

describe('évolution des notes (Espace parent)', () => {
  it('compare la dernière note à la précédente notée du même référentiel', () => {
    expect(evolution([item(2, 75), item(1, 60)])).toEqual({ text: '12/20 → 15/20 (+3)', delta: 3 });
    expect(evolution([item(3, 50), item(2, null), item(1, 60)])?.text).toBe('12/20 → 10/20 (−2)');
    expect(evolution([item(1, 60)])).toBeNull();
  });

  it('ne compare jamais deux référentiels différents (classe ou version)', () => {
    // Même matière, mais réf. 5e ≠ réf. CM2 : aucune comparaison trompeuse.
    expect(evolution([item(2, 75, '5e', 1), item(1, 60, 'cm2', 2)])).toBeNull();
    // Même classe, version du référentiel montée : plus comparable non plus.
    expect(evolution([item(2, 75, 'cm2', 3), item(1, 60, 'cm2', 2)])).toBeNull();
    // La précédente comparable peut être plus ancienne qu'une épreuve intermédiaire non comparable.
    expect(evolution([item(2, 75, 'cm2', 2), item(4, 80, '5e', 1), item(1, 60, 'cm2', 2)])?.text).toBe(
      '12/20 → 15/20 (+3)',
    );
    // Mais si la dernière épreuve est sur un autre référentiel, aucune comparaison.
    expect(evolution([item(3, 80, '5e', 1), item(2, 75, 'cm2', 2)])).toBeNull();
    expect(comparable(item(1, 60), item(2, 70))).toBe(true);
    expect(comparable(item(1, 60), item(2, 70, '5e', 2))).toBe(false);
  });
});
