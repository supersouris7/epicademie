import { describe, expect, it } from 'vitest';
import { createRng } from '../../rng.ts';
import type { Level, QuestionDraft } from '../../types.ts';
import { relatifs } from './relatifs.ts';

/* Chaque réponse est refaite à partir de l'énoncé, de la figure ou des étapes, sans le générateur. */

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const skill = (id: string) => relatifs.skills.find((s) => s.id === `m5-relatifs-${id}`)!;
const draws = (id: string, level: Level) =>
  Array.from({ length: 200 }, (_, seed) => skill(id).generate(createRng(seed + 1), level));

const read = (text: string) => Number(text.replace(/−/g, '-').replace(',', '.').replace(/[()+]/g, ''));
const numbers = (text: string) => [...text.matchAll(/−?\d+(?:,\d+)?/g)].map((m) => read(m[0]));
/** Valeur d'une somme écrite : « (−3) − (+2) + 5 ». */
function evaluate(expression: string): number {
  const text = expression.replace(/−/g, '-').replace(/,/g, '.').replace(/\s/g, '');
  const terms = [...text.matchAll(/([+-]?)(?:\(([+-]?[\d.]+)\)|([\d.]+))/g)];
  return terms.reduce((s, [, sign, inner, plain]) => s + (sign === '-' ? -1 : 1) * Number(inner ?? plain), 0);
}
const answer = (q: QuestionDraft): number => {
  if (q.answer.kind === 'number') return q.answer.value.n / q.answer.value.d;
  if (q.answer.kind === 'choice') return read(q.answer.options[q.answer.correct]!);
  throw new Error(`Réponse inattendue : ${q.prompt}`);
};
const close = (q: QuestionDraft, expected: number) => expect(answer(q), q.prompt).toBeCloseTo(expected, 6);
const chosen = (q: QuestionDraft) => {
  if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
  return q.answer.options[q.answer.correct]!;
};
const ordered = (q: QuestionDraft) => {
  if (q.answer.kind !== 'order') throw new Error('Ordre attendu');
  const { items, correct } = q.answer;
  return correct.map((i) => items[i]!);
};
const row = (q: QuestionDraft, i: number) => {
  if (q.figure?.kind !== 'table') throw new Error('Tableau attendu');
  return q.figure.rows[i]!.slice(1);
};

describe('relatifs 5e : forme commune', () => {
  it('5 niveaux, sources, sens ; 3 ou 4 étapes, la dernière avec la réponse en gras', () => {
    for (const s of relatifs.skills) {
      expect(s.levels).toBe(5);
      expect(s.lesson.sources).toContain('maths-cycle4-2026');
      expect(s.sens?.length).toBeGreaterThan(0);
      for (const level of LEVELS) {
        for (let seed = 1; seed <= 50; seed++) {
          const q = s.generate(createRng(seed), level);
          expect(q.steps.length, s.id).toBeGreaterThanOrEqual(3);
          expect(q.steps.length, s.id).toBeLessThanOrEqual(4);
          expect(q.steps.at(-1), s.id).toContain('**');
        }
      }
    }
  });
});

describe('relatifs 5e : réponses recalculées', () => {
  it('opposé et valeur absolue', () => {
    for (const q of draws('vocab', 1)) close(q, -numbers(q.prompt)[0]!);
    for (const q of draws('vocab', 2)) {
      const x = numbers(q.prompt)[0]!;
      const phrase = chosen(q);
      if (phrase.startsWith('Son opposé')) expect(numbers(phrase)[0]).toBe(-x);
      else if (phrase.startsWith('Sa valeur')) expect(numbers(phrase)[0]).toBe(Math.abs(x));
      else expect(phrase).toContain(x < 0 ? 'négatif' : 'positif');
    }
    for (const q of draws('vocab', 3)) {
      const x = numbers(q.prompt)[0]!;
      close(q, q.prompt.includes('opposé') ? -x : Math.abs(x));
    }
    for (const q of draws('vocab', 4)) {
      const x = numbers(q.prompt)[0]!;
      if (q.prompt.includes('opposé de l’opposé')) close(q, x);
      else if (q.prompt.includes('opposé de la valeur')) close(q, -Math.abs(x));
      else close(q, q.prompt.includes('négatif') ? -x : x);
    }
    for (const q of draws('vocab', 5)) {
      const n = numbers(q.prompt);
      if (q.prompt.includes('altitude')) close(q, -n[1]!);
      else {
        const sizes = n.map(Math.abs);
        const size = q.prompt.includes('plus grande') ? Math.max(...sizes) : Math.min(...sizes);
        expect(sizes.filter((s) => s === size)).toHaveLength(1);
        close(q, n[sizes.indexOf(size)]!);
      }
    }
  });

  it('droite graduée : abscisses lues sur la figure', () => {
    for (const level of LEVELS) {
      for (const q of draws('droite', level)) {
        if (q.figure?.kind !== 'numberLine') throw new Error('Droite attendue');
        const { points, min, max } = q.figure;
        for (const p of points) expect(p.at > min && p.at < max).toBe(true);
        const a = points[0]!.at;
        if (level === 2) {
          expect(points.find((p) => p.name === chosen(q))!.at).toBeCloseTo(numbers(q.prompt)[0]!);
        } else if (q.prompt.includes('opposée')) close(q, -a);
        else if (q.prompt.includes('distance')) close(q, Math.abs(a));
        else if (q.prompt.includes('froide')) close(q, Math.min(a, points[1]!.at));
        else close(q, a);
      }
    }
  });

  it('comparer et ranger', () => {
    for (const q of draws('comparer', 1)) {
      const [a, b] = numbers(q.prompt) as [number, number];
      expect(chosen(q)).toBe(a < b ? '<' : '>');
    }
    for (const q of draws('comparer', 2)) {
      if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
      const values = q.answer.options.map(read);
      close(q, q.prompt.includes('petit') ? Math.min(...values) : Math.max(...values));
    }
    for (const level of [3, 4] as const) {
      for (const q of draws('comparer', level)) {
        const values = ordered(q).map(read);
        expect(values).toEqual(values.toSorted((a, b) => (level === 3 ? a - b : b - a)));
        expect(new Set(values).size).toBe(level === 3 ? 4 : 5);
      }
    }
    for (const q of draws('comparer', 5)) {
      const places = row(q, 0);
      const temps = row(q, 1).map(read);
      const values = ordered(q).map((place) => temps[places.indexOf(place)]!);
      expect(values).toEqual(values.toSorted((a, b) => (q.prompt.includes('froid au') ? a - b : b - a)));
    }
  });

  it('additions', () => {
    for (const level of [1, 2, 3, 4] as const) {
      for (const q of draws('addition', level)) {
        if (q.prompt.includes('écriture')) {
          const [added, base] = numbers(q.prompt) as [number, number];
          expect(chosen(q)).toContain('+ (−');
          expect(evaluate(chosen(q))).toBe(base + added);
        } else close(q, evaluate(q.prompt.slice(q.prompt.indexOf('('), -1)));
      }
    }
    for (const q of draws('addition', 5)) {
      const moves = [...q.prompt.matchAll(/(baisse|descend|monte) de (\d+(?:,\d+)?)/g)];
      expect(moves).toHaveLength(2);
      close(
        q,
        moves.reduce((s, m) => s + (m[1] === 'monte' ? 1 : -1) * read(m[2]!), 0),
      );
    }
  });

  it('soustractions', () => {
    for (const q of draws('soustraction', 1)) {
      expect(evaluate(chosen(q))).toBeCloseTo(evaluate(q.prompt.slice(q.prompt.indexOf('('), -1)));
      expect(chosen(q)).toContain(') + (');
    }
    for (const level of [2, 3] as const) {
      for (const q of draws('soustraction', level)) close(q, evaluate(q.prompt.slice(q.prompt.indexOf('('), -1)));
    }
    for (const q of draws('soustraction', 4)) {
      const [a, c] = numbers(q.prompt) as [number, number];
      close(q, c - a);
    }
    for (const q of draws('soustraction', 5)) {
      const [start, end] = numbers(q.prompt) as [number, number];
      close(q, end - start);
    }
  });

  it('enchaînements', () => {
    for (const level of [1, 2, 3, 4] as const) {
      for (const q of draws('sommes', level)) {
        close(q, evaluate(q.prompt.replace(/^\D*?(?=[−(\d])/, '').replace(/\.$/, '')));
      }
    }
    for (const q of draws('sommes', 5)) {
      const start = numbers(q.prompt)[0]!;
      const moves = [...q.prompt.matchAll(/(monte de|descend de|baisse de|gagne|perd) (\d+)/g)];
      expect(moves).toHaveLength(3);
      close(
        q,
        moves.reduce((s, m) => s + (/monte|gagne/.test(m[1]!) ? 1 : -1) * Number(m[2]), start),
      );
    }
  });

  it('problèmes', () => {
    for (const level of [1, 2] as const) {
      for (const q of draws('problemes', level)) {
        const [a, b] = numbers(q.prompt) as [number, number];
        const expected = q.prompt.includes('écart') ? b - a : q.prompt.includes('monte') ? a + b : a - b;
        expect(evaluate(chosen(q)), q.prompt).toBe(expected);
      }
    }
    for (const q of draws('problemes', 3)) {
      const [start, move] = numbers(q.prompt) as [number, number];
      close(q, /baisse|descend|perd/.test(q.prompt) ? start - move : start + move);
    }
    for (const q of draws('problemes', 4)) {
      const [a, b] = numbers(q.prompt) as [number, number];
      if (q.prompt.startsWith('Deux relevés')) close(q, b - a);
      else close(q, q.prompt.includes('hausse') ? b - a : b + a);
    }
    for (const q of draws('problemes', 5)) {
      if (q.figure) {
        const temps = row(q, 1).map(read);
        close(q, Math.max(...temps) - Math.min(...temps));
      } else {
        const [start, gain, spent, goal] = numbers(q.prompt) as [number, number, number, number];
        close(q, goal - (start + gain - spent));
        expect(answer(q)).toBeGreaterThan(0);
      }
    }
  });
});
