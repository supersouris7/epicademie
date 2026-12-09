import { describe, expect, it } from 'vitest';
import { createRng } from '../../rng.ts';
import type { Level, QuestionDraft } from '../../types.ts';
import { fractions } from './fractions.ts';

/* Chaque réponse est refaite à partir de l'énoncé et de la figure, sans le générateur. */

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const skill = (id: string) => fractions.skills.find((s) => s.id === `m5-fractions-${id}`)!;
const draws = (id: string, level: Level) =>
  Array.from({ length: 200 }, (_, seed) => skill(id).generate(createRng(seed + 1), level));

/** Valeur d'une écriture : « {3/4} », « 0,75 », « 75 % », « 1 + {1/5} ». */
function read(text: string): number {
  return text.split(' + ').reduce((sum, term) => {
    const f = /\{(\d+)\/(\d+)\}/.exec(term);
    if (f) return sum + Number(f[1]) / Number(f[2]);
    const n = Number(term.replace(/[\s%]/g, '').replace(',', '.'));
    return sum + (term.includes('%') ? n / 100 : n);
  }, 0);
}
const fracs = (text: string) =>
  [...text.matchAll(/\{(\d+)\/(\d+)\}/g)].map((m) => [Number(m[1]), Number(m[2])] as const);
const values = (text: string) => fracs(text).map(([n, d]) => n / d);
/** Entiers hors des fractions. */
const integers = (text: string) => (text.replace(/\{[^}]*\}/g, '').match(/\d+/g) ?? []).map(Number);

function answer(q: QuestionDraft): number {
  if (q.answer.kind === 'number' || q.answer.kind === 'fraction') return q.answer.value.n / q.answer.value.d;
  if (q.answer.kind === 'choice') return read(q.answer.options[q.answer.correct]!);
  throw new Error(`Réponse inattendue : ${q.prompt}`);
}
const close = (q: QuestionDraft, expected: number) => expect(answer(q), q.prompt).toBeCloseTo(expected, 8);
const ordered = (q: QuestionDraft) => {
  if (q.answer.kind !== 'order') throw new Error('Ordre attendu');
  const { items, correct } = q.answer;
  return correct.map((i) => items[i]!);
};
const increasing = (list: readonly number[]) => list.every((v, i) => i === 0 || v > list[i - 1]!);
const line = (q: QuestionDraft) => {
  if (q.figure?.kind !== 'numberLine') throw new Error('Droite attendue');
  return q.figure;
};

describe('fractions 5e : forme commune', () => {
  it('5 niveaux, sources, sens ; 3 ou 4 étapes ; QCM sans deux valeurs égales', () => {
    expect(fractions.skills).toHaveLength(10);
    for (const s of fractions.skills) {
      expect(s.levels).toBe(5);
      expect(s.lesson.sources).toContain('maths-cycle4-2026');
      expect(s.sens?.length).toBeGreaterThan(0);
      for (const level of LEVELS) {
        for (const q of draws(s.id.replace('m5-fractions-', ''), level)) {
          expect(q.steps.length, s.id).toBeGreaterThanOrEqual(3);
          expect(q.steps.length, s.id).toBeLessThanOrEqual(4);
          expect(q.steps.at(-1), s.id).toContain('**');
          if (q.answer.kind === 'choice' && !/^[<>=A-De]/.test(q.answer.options[0]!)) {
            const v = q.answer.options.map((o) => read(o).toFixed(9));
            expect(new Set(v).size, `${s.id} ${q.prompt}`).toBe(v.length);
          }
        }
      }
    }
  });
});

describe('fractions 5e : réponses recalculées', () => {
  it('écriture décimale', () => {
    for (const level of [1, 3, 4] as const) {
      for (const q of draws('decimales', level)) {
        if (q.prompt.startsWith('Complète')) close(q, read(q.prompt.split(' ')[2]!) * 100);
        else
          close(q, read(q.prompt.replace(/^(Choisis l’écriture décimale de|Écris) /, '').replace(/( sous.*|\.)$/, '')));
      }
    }
    for (const q of draws('decimales', 2)) close(q, read(q.prompt.slice('Choisis la fraction égale à '.length, -1)));
    for (const q of draws('decimales', 5)) expect(increasing(ordered(q).map(read)), q.prompt).toBe(true);
  });

  it('quotient : l’égalité obtenue est vraie', () => {
    for (const level of LEVELS) {
      for (const q of draws('quotient', level)) {
        const x = answer(q);
        const p = q.prompt;
        if (p.startsWith('Choisis le résultat')) close(q, integers(p)[0]! * values(p)[0]!);
        else if (p.includes('{…/')) {
          const [a, d, b] = integers(p.replace(/[{}]/g, ' ')) as [number, number, number];
          expect((a * x) / d).toBeCloseTo(b);
        } else if (p.includes('/…}')) {
          const [a, n, b] = integers(p.replace(/[{}]/g, ' ')) as [number, number, number];
          expect((a * n) / x).toBeCloseTo(b);
        } else if (p.startsWith('Complète : …')) expect(x * values(p)[0]!).toBeCloseTo(integers(p)[0]!);
        else if (level === 5) {
          const [total, parts] = integers(p) as [number, number];
          close(q, total / parts);
        } else {
          const [a, b] = integers(p) as [number, number];
          close(q, b / a);
        }
      }
    }
  });

  it('droite graduée : lecture sur la figure', () => {
    for (const level of LEVELS) {
      for (const q of draws('droite', level)) {
        const { points } = line(q);
        if (level === 2) {
          if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
          const name = q.answer.options[q.answer.correct];
          expect(points.find((p) => p.name === name)!.at).toBeCloseTo(values(q.prompt)[0]!);
        } else close(q, level === 5 ? points[1]!.at - points[0]!.at : points[0]!.at);
      }
    }
  });

  it('fractions égales', () => {
    for (const level of [1, 2] as const) for (const q of draws('egales', level)) close(q, values(q.prompt)[0]!);
    for (const level of [3, 4] as const) {
      for (const q of draws('egales', level)) {
        const [left, right] = q.prompt.slice('Complète : '.length).split(' = ') as [string, string];
        const filled = right.replace('…', String(answer(q)));
        expect(read(filled), q.prompt).toBeCloseTo(read(left));
      }
    }
    for (const q of draws('egales', 5)) close(q, values(q.prompt)[0]! * integers(q.prompt)[0]!);
  });

  it('comparer', () => {
    for (const q of draws('comparer', 1)) {
      const [a, b] = values(q.prompt) as [number, number];
      if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
      expect(q.answer.options[q.answer.correct]).toBe(a < b ? '<' : '>');
    }
    for (const q of draws('comparer', 2)) {
      if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
      const v = q.answer.options.map(read);
      close(q, q.prompt.includes('grande') ? Math.max(...v) : Math.min(...v));
    }
    for (const level of [3, 4] as const) {
      for (const q of draws('comparer', level)) expect(increasing(ordered(q).map(read))).toBe(true);
    }
    for (const q of draws('comparer', 5)) {
      if (q.figure?.kind !== 'table') throw new Error('Tableau attendu');
      const [names, parts] = q.figure.rows as [string[], string[]];
      expect(increasing(ordered(q).map((n) => read(parts[names.indexOf(n)]!)))).toBe(true);
    }
  });

  it('partie entière', () => {
    for (const q of draws('entier', 1)) close(q, values(q.prompt)[0]!);
    for (const q of draws('entier', 2)) {
      if (q.answer.kind !== 'choice') throw new Error('Choix attendu');
      const [a, b] = integers(q.answer.options[q.answer.correct]!) as [number, number];
      const v = values(q.prompt)[0]!;
      expect(a < v && v < b).toBe(true);
    }
    for (const level of [3, 4] as const) {
      for (const q of draws('entier', level)) {
        const [n, d] = fracs(q.prompt)[0]!;
        if (q.answer.kind === 'cloze') {
          const [whole, rest] = q.answer.blanks.map((b) => Number(b.mode === 'text' ? b.accepted[0] : NaN));
          expect(whole! * d + rest!).toBe(n);
          expect(rest).toBeLessThan(d);
        } else if (q.answer.kind === 'fraction') close(q, n / d - integers(q.prompt).at(-1)!);
        else close(q, Math.floor(n / d));
      }
    }
    for (const q of draws('entier', 5)) {
      const v = values(q.prompt)[0]!;
      close(q, q.prompt.includes('minimum') ? Math.ceil(v) : Math.floor(v));
    }
  });

  it.each([
    ['addition', 1],
    ['soustraction', -1],
  ] as const)('%s', (id, sign) => {
    for (const level of LEVELS) {
      for (const q of draws(id, level)) {
        const terms =
          level === 5
            ? values(q.prompt)
            : q.prompt
                .replace(/^\D*?(?=[{\d])/, '')
                .replace(/\.$/, '')
                .split(sign > 0 ? ' + ' : ' − ')
                .map(read);
        expect(terms).toHaveLength(2);
        close(q, terms[0]! + sign * terms[1]!);
        expect(answer(q)).toBeGreaterThan(0);
      }
    }
  });

  it('fraction d’un nombre', () => {
    for (const level of LEVELS) {
      for (const q of draws('dun-nombre', level)) {
        const part = values(q.prompt)[0]! * integers(q.prompt)[0]!;
        close(q, level === 5 ? integers(q.prompt)[0]! - part : part);
      }
    }
  });

  it('problèmes', () => {
    for (const level of LEVELS) {
      for (const q of draws('problemes', level)) {
        const [a, b] = values(q.prompt) as [number, number];
        const used = a + b;
        if (level === 5) close(q, Math.round(integers(q.prompt)[0]! * (1 - used)));
        else close(q, level === 1 ? used : 1 - used);
        expect(answer(q)).toBeGreaterThan(0);
      }
    }
  });
});
