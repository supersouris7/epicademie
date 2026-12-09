import { describe, expect, it } from 'vitest';
import {
  AUTONOMOUS_BONUS_XP,
  FREE_HINTS_PER_BATTLE,
  HINTS_PER_QUESTION,
  HINTS_PER_SERIES,
  MAX_AIDED_QUESTIONS,
  seriesChestEligible,
} from './help.ts';

describe('règle d’aide unique (ADR 0070)', () => {
  it('quota : 3 indices par série, 1 par question ; 3 gratuits par combat', () => {
    expect(HINTS_PER_SERIES).toBe(3);
    expect(HINTS_PER_QUESTION).toBe(1);
    expect(FREE_HINTS_PER_BATTLE).toBe(3);
    expect(AUTONOMOUS_BONUS_XP).toBe(5);
  });

  it('coffre d’une série : au plus 1 question aidée, aucune trouvée au 2e essai', () => {
    expect(seriesChestEligible(0, 0)).toBe(true);
    expect(seriesChestEligible(MAX_AIDED_QUESTIONS, 0)).toBe(true);
    // ≥ 2 indices : pas de coffre.
    expect(seriesChestEligible(2, 0)).toBe(false);
    expect(seriesChestEligible(0, 1)).toBe(false);
    expect(seriesChestEligible(1, 1)).toBe(false);
  });
});
