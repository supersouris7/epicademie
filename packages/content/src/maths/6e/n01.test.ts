import { describe, expect, it } from 'vitest';
import { generate, getSkill } from '../../catalog.ts';
import { check } from '../../check.ts';
import { add, fmt, mul, parseDecimal, r, sub, toNumber, type Rational } from '../../rational.ts';
import type { Level, Question } from '../../types.ts';

/** Lot ma-6e-n01 : les réponses sont recalculées ici à partir de l’énoncé, sans le générateur. */
const NOTIONS = [
  'm6-rang',
  'm6-grands-nombres',
  'm6-ecritures-decimales',
  'm6-comparer-decimaux',
  'm6-arrondir',
  'm6-encadrer',
  'm6-add-decimaux',
  'm6-fois-10',
  'm6-produit-decimaux',
  'm6-ordre-grandeur',
  'm6-problemes-multiplication',
];

const LEVELS = [1, 2, 3, 4, 5] as const;
const questions = (id: string, level: Level) => Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));

const NUMBER = /\d+(?:\s\d{3})*(?:,\d+)?/g;
const parse = (text: string): Rational => parseDecimal(text)!;
const numbers = (text: string) => (text.match(NUMBER) ?? []).map(parse);

/** Valeur de la réponse attendue (saisie ou proposition). */
function expected(q: Question): Rational {
  const a = q.answer;
  if (a.kind === 'number') return a.value;
  if (a.kind === 'choice') return numbers(a.options[a.correct]!)[0]!;
  throw new Error(`réponse non numérique : ${q.skillId}`);
}

describe('lot ma-6e-n01', () => {
  it.each(NOTIONS)('%s : 5 niveaux, version 2, source du programme, sens', (id) => {
    const s = getSkill(id)!;
    expect([s.levels, s.version, s.lesson.sources]).toEqual([5, 2, ['maths-cycle3-2025']]);
    expect(s.sens?.length).toBeGreaterThan(0);
  });

  it.each(NOTIONS)('%s : QCM à 3 puis 4 propositions au plus, réponse acceptée, deux pièges', (id) => {
    let withTwoTraps = 0;
    for (const level of LEVELS) {
      for (const q of questions(id, level)) {
        const a = q.answer;
        if (level === 1 && a.kind === 'choice') expect(a.options.length, q.prompt).toBe(3);
        if (level === 2 && a.kind === 'choice' && id !== 'm6-comparer-decimaux') {
          expect(a.options.length, q.prompt).toBe(4);
        }
        if (a.kind === 'number') expect(check(q, { kind: 'number', text: fmt(a.value) }).correct).toBe(true);
        if (q.traps.length >= 2) withTwoTraps++;
      }
    }
    expect(withTwoTraps).toBeGreaterThan(0);
  });

  it('opérations : le résultat est celui de l’énoncé', () => {
    const OPERATION = /(\d[\d,\s]*?) ([+−×÷]) (\d[\d,\s]*\d|\d)/;
    const apply = { '+': add, '−': sub, '×': mul, '÷': (a: Rational, b: Rational) => r(a.n * b.d, a.d * b.n) };
    let seen = 0;
    for (const [id, levels] of [
      ['m6-add-decimaux', [1, 2, 3, 4]],
      ['m6-fois-10', [1, 2, 3, 4]],
      ['m6-produit-decimaux', [3, 4]],
    ] as const) {
      for (const level of levels) {
        for (const q of questions(id, level)) {
          if (q.prompt.startsWith('Complète')) {
            const [part, total] = numbers(q.prompt);
            expect(expected(q), q.prompt).toEqual(sub(total!, part!));
          } else {
            const [, a, op, b] = OPERATION.exec(q.prompt)!;
            expect(expected(q), q.prompt).toEqual(apply[op as keyof typeof apply](parse(a!), parse(b!)));
          }
          seen++;
        }
      }
    }
    expect(seen).toBeGreaterThan(1000);
  });

  it('produits : propriété donnée (niveaux 1-2) et trois facteurs (niveau 5)', () => {
    for (const level of [1, 2] as const) {
      for (const q of questions('m6-produit-decimaux', level)) {
        const [p, k, pk, a, b] = numbers(q.prompt);
        expect(mul(p!, k!)).toEqual(pk);
        expect(expected(q), q.prompt).toEqual(mul(a!, b!));
      }
    }
    for (const q of questions('m6-produit-decimaux', 5)) {
      const [a, b, c] = numbers(q.prompt);
      expect(expected(q), q.prompt).toEqual(mul(mul(a!, b!), c!));
    }
  });

  it('arrondis : valeur la plus proche à la place demandée', () => {
    const round = (x: Rational, scale: number) => r(Math.floor((2 * x.n * scale + x.d) / (2 * x.d)), scale);
    const scaleOf = (p: string) => (p.includes('centième') ? 100 : p.includes('dixième') ? 10 : 1);
    for (const level of [1, 2, 3, 4] as const) {
      for (const q of questions('m6-arrondir', level)) {
        expect(expected(q), q.prompt).toEqual(round(numbers(q.prompt)[0]!, scaleOf(q.prompt)));
      }
    }
    for (const q of questions('m6-arrondir', 5)) {
      const shown = numbers(q.prompt)[0]!;
      const a = q.answer;
      if (a.kind !== 'choice') throw new Error('QCM attendu');
      const fitting = a.options.filter((o) => toNumber(round(numbers(o)[0]!, 10)) === toNumber(shown));
      expect(fitting, q.prompt).toEqual([a.options[a.correct]]);
    }
  });

  it('ordres : les éléments sont rangés selon leur valeur et la consigne', () => {
    const value = (item: string): number => {
      const n = numbers(item.split(' : ').at(-1)!).map(toNumber);
      if (item.includes('milliard')) return n[0]! * 1e9;
      if (item.includes('milliers')) return n[0]! * 1e3;
      if (item.includes('million')) return n[0]! * 1e6 + (n[1] ?? 0) * 1e3;
      return n[0]!;
    };
    for (const [id, level] of [
      ['m6-grands-nombres', 5],
      ['m6-comparer-decimaux', 3],
      ['m6-comparer-decimaux', 4],
      ['m6-comparer-decimaux', 5],
    ] as const) {
      for (const q of questions(id, level)) {
        const a = q.answer;
        if (a.kind !== 'order') throw new Error('remise en ordre attendue');
        const values = a.correct.map((i) => value(a.items[i]!));
        const down = q.prompt.includes('décroissant') || /saut|lancer/.test(q.prompt);
        expect(values, q.prompt).toEqual([...values].sort((x, y) => (down ? y - x : x - y)));
        expect(new Set(values).size).toBe(values.length);
      }
    }
  });

  it('comparaisons : le signe est juste', () => {
    for (const level of [1, 2] as const) {
      for (const q of questions('m6-comparer-decimaux', level)) {
        const [a, b] = numbers(q.prompt).map(toNumber);
        const a5 = q.answer;
        if (a5.kind !== 'choice') throw new Error('QCM attendu');
        expect(a5.options[a5.correct]).toBe(a! < b! ? '<' : a! > b! ? '>' : '=');
      }
    }
  });

  it('droite graduée et intercalation', () => {
    for (const level of [2, 3, 5] as const) {
      for (const q of questions('m6-encadrer', level)) {
        if (q.figure?.kind !== 'numberLine') throw new Error('droite attendue');
        expect(toNumber(expected(q))).toBeCloseTo(q.figure.points[0]!.at, 9);
      }
    }
    for (const q of questions('m6-encadrer', 4)) {
      const [a, b] = numbers(q.prompt).map(toNumber);
      const x = q.answer;
      if (x.kind !== 'choice') throw new Error('QCM attendu');
      const inside = x.options.filter((o) => toNumber(parse(o)) > a! && toNumber(parse(o)) < b!);
      expect(inside, q.prompt).toEqual([x.options[x.correct]]);
    }
  });

  it('ordre de grandeur et problèmes : calculs refaits', () => {
    for (const q of questions('m6-ordre-grandeur', 4)) {
      const [a, b] = numbers(q.prompt);
      expect(expected(q), q.prompt).toEqual(mul(a!, b!));
    }
    for (const level of [2, 3, 4] as const) {
      for (const q of questions('m6-problemes-multiplication', level)) {
        const [price, qty] = numbers(q.prompt);
        expect(expected(q), q.prompt).toEqual(mul(price!, qty!));
      }
    }
    for (const q of questions('m6-problemes-multiplication', 5)) {
      const [long, wide, price] = numbers(q.prompt.replace('m^2', 'm'));
      expect(expected(q), q.prompt).toEqual(mul(mul(long!, wide!), price!));
    }
  });
});
