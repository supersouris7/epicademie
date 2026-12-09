import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { dec, eq, parseDecimal, type Rational } from '../../rational.ts';
import type { Level, Question } from '../../types.ts';

const VERSIONS: Readonly<Record<string, number>> = {
  'mcm1-unites-numeration': 1,
  'mcm1-encadrer-fraction': 2,
  'mcm1-fraction-droite': 2,
  'mcm1-fois-dizaines': 1,
  'mcm1-decimal-fois-10': 2,
  'mcm1-distributivite': 2,
  'mcm1-multiplier-decimal': 3,
};
const IDS = Object.keys(VERSIONS);
const SEEDS = 200;
const tirages = (id: string, level: Level): Question[] =>
  Array.from({ length: SEEDS }, (_, i) => generate(id, level, i + 1));
const nombre = (text: string): Rational => parseDecimal(text)!;
const bonne = (q: Question) => {
  if (q.answer.kind === 'choice') return q.answer.options[q.answer.correct]!;
  throw new Error('choix attendu');
};

describe('repasse maths CM1, notions de l’audit', () => {
  it.each(IDS)('%s : le détecteur ne signale plus rien, le sens est écrit', (id) => {
    const skill = getSkill(id)!;
    const report = analyzeSkill(skill, { id: 'c', subject: 'maths', grade: 'cm1' });
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
    expect(skill.sens?.length).toBeGreaterThan(0);
    expect(skill.version ?? 1).toBe(VERSIONS[id]);
  });

  it.each(IDS)('%s : la dernière bulle donne la réponse en gras', (id) => {
    for (const level of [1, 2, 3, 4, 5] as const) {
      for (const q of tirages(id, level)) expect(q.steps.at(-1)).toMatch(/\*\*[^*]+\*\*/);
    }
  });

  it('propositions décimales au centième au plus', () => {
    for (const id of ['mcm1-decimal-fois-10', 'mcm1-multiplier-decimal']) {
      for (const level of [1, 2] as const) {
        for (const q of tirages(id, level)) {
          if (q.answer.kind !== 'choice') throw new Error('choix attendu');
          expect(q.answer.options).toHaveLength(level + 2);
          for (const o of q.answer.options) expect(o).toMatch(/^[\d\s]+(,\d{1,2})?$/u);
        }
      }
    }
  });

  it('décimal × entier : réponses recalculées depuis l’énoncé', () => {
    for (const level of [1, 2, 3, 4] as const) {
      for (const q of tirages('mcm1-multiplier-decimal', level)) {
        const [, x, k] = /([\d,]+) × (\d)/.exec(q.prompt)!;
        const centiemes = Math.round(Number(x!.replace(',', '.')) * 100) * Number(k);
        const value = q.answer.kind === 'number' ? q.answer.value : nombre(bonne(q));
        expect(eq(value, dec(centiemes, 2))).toBe(true);
      }
    }
  });

  it('niveau 5 : la monnaie rendue est toujours positive', () => {
    for (const q of tirages('mcm1-multiplier-decimal', 5)) {
      expect(q.answer.kind === 'number' && q.answer.value.n > 0).toBe(true);
    }
  });

  it('encadrer, niveau 5 : une quantité réaliste et le bon nombre de bouteilles', () => {
    for (const q of tirages('mcm1-encadrer-fraction', 5)) {
      const [, n, d] = /\{(\d+)\/(\d+)\} L/.exec(q.prompt)!;
      expect(Number(n) / Number(d)).toBeLessThan(4);
      expect(q.answer.kind === 'number' && q.answer.value.n).toBe(Math.ceil(Number(n) / Number(d)));
    }
  });

  it('distributivité, niveau 2 : aucun piège n’a la valeur du produit', () => {
    for (const q of tirages('mcm1-distributivite', 2)) {
      if (q.answer.kind !== 'choice') throw new Error('choix attendu');
      const [, a, b] = /calculer (\d+) × (\d+)/.exec(q.prompt)!;
      const valeur = (ecriture: string) =>
        ecriture.split(' + ').reduce((s, t) => s + t.split(' × ').reduce((p, f) => p * Number(f), 1), 0);
      const justes = q.answer.options.filter((o) => valeur(o) === Number(a) * Number(b));
      expect(justes).toEqual([bonne(q)]);
    }
  });

  it('unités de numération : l’indice du niveau 1 ne souffle pas la réponse', () => {
    for (const q of tirages('mcm1-unites-numeration', 1)) expect(q.hint).not.toContain('10');
  });
});
