import { describe, expect, it } from 'vitest';
import { generate, getAnySkill } from '../../catalog.ts';
import type { Level, Question } from '../../types.ts';
import { arithmetique } from './arithmetique.ts';
import { puissances } from './puissances.ts';

const IDS = [
  'm3-decomposition',
  'm3-premier',
  'm3-irreductible',
  'm3-exposant-negatif',
  'm3-quotient-puissances',
  'm3-notation-scientifique',
  'm3-problemes-scientifique',
];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const draws = (id: string, level: Level): Question[] =>
  Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));
/** Nombres d’un énoncé (« −3 », « 7,50 » → -3, 7.5). */
const nums = (text: string): number[] =>
  [
    ...text
      .replace(/−/g, '-')
      .replace(/,/g, '.')
      .matchAll(/-?\d+(?:\.\d+)?/g),
  ].map((m) => Number(m[0]));
const value = (q: Question): number => {
  const a = q.answer;
  if (a.kind === 'number' || a.kind === 'fraction') return a.value.n / a.value.d;
  throw new Error(`Réponse numérique attendue : ${q.prompt}`);
};
const good = (q: Question): string => {
  if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
  return q.answer.options[q.answer.correct]!;
};
const isPrime = (n: number): boolean => {
  if (n < 2) return false;
  for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
  return true;
};
const digitSum = (n: number): number =>
  String(n)
    .split('')
    .reduce((a, c) => a + Number(c), 0);
/** Décomposition en facteurs premiers (copie de test de celle du générateur). */
const factorize = (n: number): [number, number][] => {
  const out: [number, number][] = [];
  let m = n;
  for (const p of [2, 3, 5, 7, 11, 13, 17, 19, 23]) {
    let e = 0;
    while (m % p === 0) {
      m /= p;
      e++;
    }
    if (e) out.push([p, e]);
  }
  if (m > 1) out.push([m, 1]);
  return out;
};
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

describe('lot ma-3e-n01', () => {
  const skills = [...arithmetique.skills, ...puissances.skills].filter((s) => IDS.includes(s.id));

  it('7 notions à 5 niveaux, sourcées, avec un sens et une version relevée', () => {
    expect(skills.map((s) => s.id).sort()).toEqual([...IDS].sort());
    for (const s of skills) {
      expect(s.levels, s.id).toBe(5);
      expect(s.version, s.id).toBe(2);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(getAnySkill(s.id)?.lesson.sources, s.id).toContain('maths-cycle4-2026');
      expect(getAnySkill(s.id)?.lesson.sources, s.id).toContain('cycle4-2020');
    }
  });

  it('les niveaux 1 à 5 donnent des questions différentes', () => {
    for (const id of IDS) {
      const sets = LEVELS.map(
        (l) => new Set(draws(id, l).map((q) => JSON.stringify([q.prompt, q.answer, q.figure ?? null]))),
      );
      for (const l of LEVELS.slice(1)) expect(sets[l - 1], `${id} niveau ${l}`).not.toEqual(sets[l - 2]);
    }
  });

  it('au moins deux erreurs typiques expliquées par notion', () => {
    for (const id of IDS) {
      const whys = new Set(LEVELS.flatMap((l) => draws(id, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(whys.size, id).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('ma-3e-n01 : réponses recalculées depuis l’énoncé', () => {
  it('décomposition : niveaux 1-3 produit de facteurs, 4 avec exposant, 5 plus petit k pour un carré parfait', () => {
    for (const level of [1, 2, 3, 4] as const) {
      for (const q of draws('m3-decomposition', level)) {
        const [n] = nums(q.prompt);
        const text = factorize(n!)
          .map(([p, e]) => (e > 1 ? `${p}^${e}` : String(p)))
          .join(' × ');
        expect(good(q), q.prompt).toBe(text);
      }
    }
    for (const q of draws('m3-decomposition', 5)) {
      const [n] = nums(q.prompt);
      const k = factorize(n!)
        .filter(([, e]) => e % 2 === 1)
        .map(([p]) => p)
        .reduce((a, b) => a * b, 1);
      expect(value(q), q.prompt).toBe(k);
    }
  });

  it('premier : niveaux 1-3 oui/non selon la primalité, 4 somme des chiffres, 5 plus petit premier au-delà d’une borne', () => {
    for (const level of [1, 2, 3] as const) {
      for (const q of draws('m3-premier', level)) {
        const [n] = nums(q.prompt);
        expect(good(q), q.prompt).toBe(isPrime(n!) ? 'Oui' : 'Non');
      }
    }
    for (const q of draws('m3-premier', 4)) {
      const [sum] = nums(q.prompt);
      if (q.answer.kind !== 'text') throw new Error('texte attendu');
      expect(q.answer.accepted.length, q.prompt).toBeGreaterThan(0);
      for (const a of q.answer.accepted) {
        const n = Number(a);
        expect(isPrime(n), `${a} dans ${q.prompt}`).toBe(true);
        expect(digitSum(n), `${a} dans ${q.prompt}`).toBe(sum);
      }
    }
    for (const q of draws('m3-premier', 5)) {
      const [borne] = nums(q.prompt);
      const p = value(q);
      expect(isPrime(p), q.prompt).toBe(true);
      expect(p, q.prompt).toBeGreaterThan(borne!);
      for (let n = borne! + 1; n < p; n++) expect(isPrime(n), q.prompt).toBe(false);
    }
  });

  it('irréductible : fraction réduite égale à la fraction de l’énoncé', () => {
    for (const level of LEVELS) {
      for (const q of draws('m3-irreductible', level)) {
        const all = nums(q.prompt);
        const [x, y] = level === 5 ? [all[1]!, all[0]!] : [all[0]!, all[1]!];
        const g = gcd(x, y);
        expect(value(q), q.prompt).toBeCloseTo(x / y, 9);
        expect(value(q), q.prompt).toBeCloseTo(x / g / (y / g), 9);
      }
    }
  });

  it('exposant négatif : 1/a^e (niveaux 2-3), −1/a^3 (4), a/10^n en décimal (1 et 5)', () => {
    for (const q of draws('m3-exposant-negatif', 1)) {
      const [, n] = nums(q.prompt);
      expect(value(q), q.prompt).toBeCloseTo(1 / 10 ** Math.abs(n!), 12);
    }
    for (const level of [2, 3] as const) {
      for (const q of draws('m3-exposant-negatif', level)) {
        const [a, e] = nums(q.prompt);
        expect(value(q), q.prompt).toBeCloseTo(1 / a! ** Math.abs(e!), 12);
      }
    }
    for (const q of draws('m3-exposant-negatif', 4)) {
      const [a] = nums(q.prompt);
      expect(value(q), q.prompt).toBeCloseTo(-1 / Math.abs(a!) ** 3, 12);
    }
    for (const q of draws('m3-exposant-negatif', 5)) {
      const [a, , n] = nums(q.prompt);
      expect(value(q), q.prompt).toBeCloseTo(a! / 10 ** Math.abs(n!), 12);
    }
  });

  it('quotient de puissances : m+n (1, 3), m−n (2, 4), 2^(s+p) bactéries (5)', () => {
    for (const q of draws('m3-quotient-puissances', 1)) {
      const [, m, , n] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(m! + n!);
    }
    for (const q of draws('m3-quotient-puissances', 2)) {
      const [, m, , n] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(m! - n!);
    }
    for (const q of draws('m3-quotient-puissances', 3)) {
      const [, m, , n] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(m! + n!);
    }
    for (const q of draws('m3-quotient-puissances', 4)) {
      const [, m, , n] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(m! - n!);
    }
    for (const q of draws('m3-quotient-puissances', 5)) {
      const all = nums(q.prompt);
      const s = all[all.length - 3]!;
      const p = all[all.length - 2]!;
      expect(value(q), q.prompt).toBe(2 ** (s + p));
    }
  });

  it('notation scientifique : mantisse × 10^exposant = valeur (1-4), conversion km→m (5)', () => {
    for (const level of [1, 2, 3] as const) {
      for (const q of draws('m3-notation-scientifique', level)) {
        const [avant, apres] = q.prompt.split(' : ');
        const val = Number(
          avant!.replace('Écris ', '').replace(' en notation scientifique', '').replace(/\s/g, '').replace(',', '.'),
        );
        const [mantisse] = nums(apres!);
        expect(mantisse! * 10 ** value(q), q.prompt).toBeCloseTo(val, 6);
      }
    }
    for (const q of draws('m3-notation-scientifique', 4)) {
      const val = Number(/de ([\d\s,\u202f]+)\./.exec(q.prompt)![1]!.replace(/\s/g, '').replace(',', '.'));
      const [mantisse, , e] = nums(good(q));
      expect(mantisse! * 10 ** e!, q.prompt).toBeCloseTo(val, 6);
      expect(mantisse, q.prompt).toBeGreaterThanOrEqual(1);
      expect(mantisse, q.prompt).toBeLessThan(10);
    }
    for (const q of draws('m3-notation-scientifique', 5)) {
      const [a, , e] = nums(q.prompt);
      expect(a, q.prompt).toBeGreaterThan(0);
      expect(value(q), q.prompt).toBe(e! + 3);
    }
  });

  it('problèmes en notation scientifique : exposant m±n, réajustement (3), volume de gouttes (4), chaîne de bactéries (5)', () => {
    for (const q of draws('m3-problemes-scientifique', 1)) {
      const [, , m, , , n] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(m! + n!);
    }
    for (const q of draws('m3-problemes-scientifique', 2)) {
      const [, , m, , , n] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(m! - n!);
    }
    for (const q of draws('m3-problemes-scientifique', 3)) {
      const [, , m, , , n] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(m! + n! + 1);
    }
    for (const q of draws('m3-problemes-scientifique', 4)) {
      const [a, , , b] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(a! * b! * 10);
    }
    for (const q of draws('m3-problemes-scientifique', 5)) {
      const [, , , n] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(Math.log10(n!) - 6);
    }
  });
});
