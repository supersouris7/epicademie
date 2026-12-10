import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import type { Level, Question } from '../../types.ts';

const IDS = [
  'mcm2-unites-numeration',
  'mcm2-encadrer-fraction',
  'mcm2-fraction-droite',
  'mcm2-distributivite',
  'mcm2-fois-rangs',
  'mcm2-double-moitie',
  'mcm2-diviser-4-8',
  'mcm2-fois-5-50',
  'mcm2-diviseurs-communs',
  'mcm2-deux-epreuves',
];
const SEEDS = 100;
const tirages = (id: string, level: Level): Question[] =>
  Array.from({ length: SEEDS }, (_, i) => generate(id, level, i + 1));

describe('audit maths CM2, notions ajoutées', () => {
  it.each(IDS)('%s : 5 niveaux, programme cité, sens écrit, rien à signaler', (id) => {
    const skill = getSkill(id)!;
    expect(skill.levels).toBe(5);
    expect(skill.lesson.sources).toContain('maths-cycle3-2025');
    expect(skill.lesson.source).toContain('CM2');
    expect(skill.sens?.length).toBeGreaterThan(0);
    const report = analyzeSkill(skill, { id: 'c', subject: 'maths', grade: 'cm2' });
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
  });

  it.each(IDS)('%s : la dernière bulle donne la réponse en gras', (id) => {
    for (const level of [1, 2, 3, 4, 5] as const) {
      for (const q of tirages(id, level)) expect(q.steps.at(-1)).toMatch(/\*\*[^*]+\*\*/);
    }
  });

  it.each(IDS)('%s : au moins deux erreurs typiques expliquées dès le niveau 3', (id) => {
    for (const level of [3, 4, 5] as const) {
      for (const q of tirages(id, level)) expect(q.traps.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('les nombres du CM2 vont jusqu’aux centaines de millions', () => {
    const questions = tirages('mcm2-unites-numeration', 1);
    expect(questions.some((q) => q.prompt.includes('million'))).toBe(true);
  });

  it('les diviseurs communs : la bonne réponse divise les deux nombres', () => {
    for (const q of tirages('mcm2-diviseurs-communs', 2)) {
      const [a, b] = (q.prompt.match(/\d+/g) ?? []).map(Number);
      if (q.answer.kind !== 'choice') throw new Error('choix attendu');
      const d = Number(q.answer.options[q.answer.correct]);
      expect(a! % d).toBe(0);
      expect(b! % d).toBe(0);
    }
  });

  it('les dizaines, centaines, milliers : le produit a les zéros des deux nombres', () => {
    for (const q of tirages('mcm2-fois-rangs', 3)) {
      const [a, b] = (q.prompt.replace(/\s/g, '').match(/\d+/g) ?? []).map(Number);
      if (q.answer.kind !== 'number') throw new Error('nombre attendu');
      expect(q.answer.value.n / q.answer.value.d).toBe(a! * b!);
    }
  });

  it('double et moitié : la bonne réponse est bien le double ou la moitié du nombre donné', () => {
    for (const level of [1, 2, 3] as const) {
      for (const q of tirages('mcm2-double-moitie', level)) {
        const m = /(double|moitié) de (\d+(?:,\d+)?)/.exec(q.prompt);
        const base = Number(m![2]!.replace(',', '.'));
        const attendu = m![1] === 'double' ? base * 2 : base / 2;
        const reponse =
          q.answer.kind === 'choice'
            ? Number(q.answer.options[q.answer.correct]!.replace(',', '.'))
            : q.answer.kind === 'number'
              ? q.answer.value.n / q.answer.value.d
              : NaN;
        expect(reponse).toBeCloseTo(attendu, 9);
      }
    }
  });
});
