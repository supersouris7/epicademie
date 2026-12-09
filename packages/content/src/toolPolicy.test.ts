import { describe, expect, it } from 'vitest';
import { CHAPTERS } from './catalog.ts';
import { calculatorAllowed, toolPolicyOf } from './toolPolicy.ts';

const numeric = CHAPTERS.filter((c) => c.subject === 'maths' || c.subject === 'sciences');
const skillsOf = (c: (typeof CHAPTERS)[number]) => [...c.skills, ...(c.boss?.problems ?? []), ...(c.boss?.traps ?? [])];

describe('politique d’outils de chaque notion (maths, physique-chimie)', () => {
  it('toute notion, boss compris, a une politique explicite', () => {
    const missing = numeric.flatMap(skillsOf).filter((s) => toolPolicyOf(s.id) === undefined);
    expect(missing.map((s) => s.id)).toEqual([]);
  });

  it('calculatrice interdite quand l’objectif est de calculer (notions « mental »), sauf notion de principe par niveau', () => {
    for (const s of numeric.flatMap(skillsOf).filter((x) => x.mental)) {
      const policy = toolPolicyOf(s.id);
      expect(policy === 'calculatrice', s.id).toBe(false);
      if (policy === 'poser') continue;
      for (const level of [1, 2] as const)
        expect(calculatorAllowed(policy, level), `${s.id} niveau ${level}`).toBe(false);
    }
  });

  it('poser n’est jamais accompagné de la calculatrice', () => {
    for (const level of [1, 2, 3, 4, 5] as const) expect(calculatorAllowed('poser', level)).toBe(false);
  });

  it('poser : seulement les techniques opératoires (liste fermée)', () => {
    const posed = numeric
      .flatMap(skillsOf)
      .filter((s) => toolPolicyOf(s.id) === 'poser')
      .map((s) => s.id);
    expect(posed.sort()).toEqual(
      [
        'm6-add-decimaux',
        'm6-division-decimale',
        'm6-division-euclidienne',
        'mcm1-addition-posee',
        'mcm1-division',
        'mcm1-multiplication-posee',
        'mcm2-addition-posee',
        'mcm2-division',
        'mcm2-multiplication-posee',
      ].sort(),
    );
  });

  it('notions de principe : calculatrice à partir du niveau 3 seulement', () => {
    for (const id of ['m5-puissances-notation', 'm5-puissances-expressions']) {
      const policy = toolPolicyOf(id);
      expect([1, 2].map((l) => calculatorAllowed(policy, l as 1 | 2))).toEqual([false, false]);
      expect(calculatorAllowed(policy, 3)).toBe(true);
    }
  });
});
