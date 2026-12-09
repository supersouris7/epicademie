import { describe, expect, it } from 'vitest';
import { generate, getAnySkill } from '../../catalog.ts';
import type { Level, Question } from '../../types.ts';
import { probabilites } from './probabilites.ts';
import { statistiques } from './statistiques.ts';

const IDS = [
  'm4-moyenne-ponderee',
  'm4-mediane',
  'm4-etendue',
  'm4-valeur-extreme',
  'm4-proba-contraire',
  'm4-deux-epreuves',
  'm4-reunion-intersection',
];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const draws = (id: string, level: Level): Question[] =>
  Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));
const value = (q: Question): number => {
  if (q.answer.kind === 'number') return q.answer.value.n / q.answer.value.d;
  throw new Error(`Réponse inattendue : ${q.prompt}`);
};
const good = (q: Question): string => {
  if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
  return String(q.answer.options[q.answer.correct]);
};
/** Nombres d’un énoncé, après le dernier « : » (contexte exclu). */
const ints = (text: string) =>
  [...(text.split(':').pop() ?? '').replace(/−/g, '-').matchAll(/-?\d+(?:[.,]\d+)?/g)].map((m) =>
    Number(m[0].replace(',', '.')),
  );
const medOf = (v: number[]) => {
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? (s[m] ?? 0) : ((s[m - 1] ?? 0) + (s[m] ?? 0)) / 2;
};

describe('lot ma-4e-n05', () => {
  it('7 notions à 5 niveaux, sourcées, avec un sens et une version relevée', () => {
    const skills = [...statistiques.skills, ...probabilites.skills].filter((s) => IDS.includes(s.id));
    expect(skills.map((s) => s.id).sort()).toEqual([...IDS].sort());
    for (const s of skills) {
      expect(s.levels, s.id).toBe(5);
      expect(s.version, s.id).toBe(2);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(getAnySkill(s.id)?.lesson.sources, s.id).toContain('maths-cycle4-2026');
    }
  });

  it('les niveaux 1 à 5 donnent des questions différentes', () => {
    for (const id of IDS) {
      const sets = LEVELS.map(
        (l) =>
          new Set(
            draws(id, l).map((q) =>
              JSON.stringify([
                q.prompt,
                q.figure,
                q.answer.kind === 'choice' ? q.answer.options.length : q.answer.kind,
              ]).replace(/\d+/g, '#'),
            ),
          ),
      );
      for (const l of LEVELS.slice(1)) expect(sets[l - 1], `${id} ${l}`).not.toEqual(sets[l - 2]);
    }
  });

  it('au moins deux erreurs typiques expliquées par notion', () => {
    for (const id of IDS) {
      const whys = new Set(LEVELS.flatMap((l) => draws(id, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(whys.size, id).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('statistiques : réponses recalculées', () => {
  it('moyenne pondérée, niveaux 1 à 5', () => {
    for (const level of LEVELS) {
      for (const q of draws('m4-moyenne-ponderee', level)) {
        const vals: number[] =
          q.figure?.kind === 'table'
            ? (q.figure.rows[0] ?? []).slice(1).map(Number)
            : q.figure?.kind === 'bars'
              ? q.figure.bars.map((b) => Number(b.label))
              : ints(q.prompt);
        const eff: number[] =
          q.figure?.kind === 'table'
            ? (q.figure.rows[1] ?? []).slice(1).map(Number)
            : q.figure?.kind === 'bars'
              ? q.figure.bars.map((b) => b.value)
              : Array.from({ length: vals.length }, () => 1);
        const total = eff.reduce((a, b) => a + b, 0);
        const mean = vals.reduce((s, v, i) => s + v * (eff[i] ?? 0), 0) / total;
        if (q.answer.kind === 'choice')
          expect(Number(good(q).replace(',', '.').replace(' m', '')), q.prompt).toBeCloseTo(mean, 9);
        else expect(value(q), q.prompt).toBeCloseTo(mean, 9);
      }
    }
  });

  it('médiane, niveaux 1 à 5', () => {
    for (const level of LEVELS) {
      for (const q of draws('m4-mediane', level)) {
        expect(value(q), q.prompt).toBeCloseTo(medOf(ints(q.prompt)), 9);
      }
    }
  });

  it('étendue, niveaux 1 à 5', () => {
    for (const level of LEVELS) {
      for (const q of draws('m4-etendue', level)) {
        const v = q.figure?.kind === 'table' ? (q.figure.rows[0] ?? []).slice(1).map(Number) : ints(q.prompt);
        const etendue = Math.max(...v) - Math.min(...v);
        if (q.answer.kind === 'choice') expect(Number(good(q).replace(' m', '')), q.prompt).toBe(etendue);
        else expect(value(q), q.prompt).toBe(etendue);
      }
    }
  });
});

describe('probabilités : réponses recalculées', () => {
  it('évènement contraire, niveaux 2 à 5', () => {
    for (const q of draws('m4-proba-contraire', 2)) {
      const p = ints(q.prompt)[0] ?? 0;
      expect(value(q), q.prompt).toBeCloseTo(1 - p, 9);
    }
    for (const q of draws('m4-proba-contraire', 3)) {
      const m = /\{(\d+)\/(\d+)\}/.exec(q.prompt);
      const n = Number(m?.[1]);
      const d = Number(m?.[2]);
      if (q.answer.kind === 'fraction') expect(q.answer.value.n / q.answer.value.d, q.prompt).toBeCloseTo(1 - n / d, 9);
    }
    for (const q of draws('m4-proba-contraire', 4)) {
      const n = ints(q.prompt)[1] ?? 0;
      expect(value(q), q.prompt).toBe(100 - n);
    }
    for (const q of draws('m4-proba-contraire', 5)) {
      const v = ints(q.prompt);
      const total = v[0] ?? 0;
      const n = v[1] ?? 0;
      if (q.answer.kind === 'fraction')
        expect(q.answer.value.n / q.answer.value.d, q.prompt).toBeCloseTo(1 - n / total, 9);
    }
  });

  it('deux épreuves, niveaux 1 à 5', () => {
    for (const q of draws('m4-deux-epreuves', 1)) {
      if (q.answer.kind === 'fraction') expect(q.answer.value.n / q.answer.value.d, q.prompt).toBeCloseTo(1 / 4, 9);
    }
    for (const q of draws('m4-deux-epreuves', 2)) {
      if (q.answer.kind === 'fraction') expect(q.answer.value.n / q.answer.value.d, q.prompt).toBeGreaterThan(0);
    }
    for (const q of draws('m4-deux-epreuves', 3)) {
      const sum = ints(q.prompt).pop() ?? 0;
      const ways = 6 - Math.abs(7 - sum);
      if (q.answer.kind === 'fraction') expect(q.answer.value.n / q.answer.value.d, q.prompt).toBeCloseTo(ways / 36, 9);
    }
    for (const q of draws('m4-deux-epreuves', 4)) {
      if (q.answer.kind === 'fraction') expect(q.answer.value.n / q.answer.value.d, q.prompt).toBeCloseTo(1 / 12, 9);
    }
    for (const q of draws('m4-deux-epreuves', 5)) {
      if (q.answer.kind !== 'fraction') continue;
      const ways = q.prompt.includes('au moins')
        ? 11
        : q.prompt.includes('double')
          ? 6
          : q.prompt.includes('deux 6')
            ? 1
            : 18;
      expect(q.answer.value.n / q.answer.value.d, q.prompt).toBeCloseTo(ways / 36, 9);
    }
  });

  it('réunion, intersection, impossible : niveaux 2 et 3 recalculés', () => {
    const faces = [1, 2, 3, 4, 5, 6];
    const setOf = (desc: string): number[] =>
      faces.filter((f) => {
        switch (desc) {
          case 'pair':
            return f % 2 === 0;
          case 'impair':
            return f % 2 === 1;
          case 'supérieur à 3':
            return f > 3;
          case 'supérieur à 4':
            return f > 4;
          case 'inférieur à 3':
            return f < 3;
          case 'inférieur ou égal à 3':
            return f <= 3;
          case 'multiple de 3':
            return f % 3 === 0;
          case 'multiple de 4':
            return f % 4 === 0;
          default:
            throw new Error(`description inconnue : ${desc}`);
        }
      });
    for (const level of [2, 3] as const) {
      for (const q of draws('m4-reunion-intersection', level)) {
        const m = /A : « (.+) », B : « (.+) »/.exec(q.prompt);
        const a = setOf(m?.[1] ?? '');
        const b = setOf(m?.[2] ?? '');
        const attendu = q.prompt.includes('∪') ? new Set([...a, ...b]).size : a.filter((x) => b.includes(x)).length;
        expect(value(q), q.prompt).toBe(attendu);
      }
    }
  });

  it('réunion, intersection, impossible : niveau 5 recalculé', () => {
    for (const q of draws('m4-reunion-intersection', 5)) {
      const [total = 0, foot = 0, basket = 0, lesDeux = 0] = ints(q.prompt);
      expect(total, q.prompt).toBeGreaterThanOrEqual(foot + basket - lesDeux);
      expect(value(q), q.prompt).toBe(foot + basket - lesDeux);
    }
  });
});
