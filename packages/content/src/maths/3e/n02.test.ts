import { describe, expect, it } from 'vitest';
import { generate, getAnySkill } from '../../catalog.ts';
import type { Level, Question } from '../../types.ts';
import { litteral } from './litteral.ts';
import { racines } from './racines.ts';

/**
 * Lot ma-3e-n02 : les 7 notions des chapitres m3-racines et m3-litteral passent à 5 niveaux
 * (identifiants conservés, version 2, sens et source du registre).
 */

const IDS = [
  'm3-equation-carre',
  'm3-problemes-racine',
  'm3-double-distributivite',
  'm3-identites',
  'm3-produit-nul',
  'm3-inequation',
  'm3-oppose-expression',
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
  return q.answer.options[q.answer.correct]!;
};
const MINUS = '−';
const ints = (text: string) =>
  [...text.replace(/\^\d+/g, '').replace(/−/g, '-').matchAll(/-?\d+/g)].map((m) => Number(m[0]));
/** Solutions x des facteurs (x − a)(x + b)… de l’énoncé. */
const facteurs = (q: Question): number[] =>
  [...q.prompt.replace(/−/g, '-').matchAll(/\(x ([+-]) (\d+)\)/g)].map((m) => (m[1] === '-' ? 1 : -1) * Number(m[2]));
/** Valeurs de a et b dans (x ± a)(x ± b) : le signe affiché est l’opérateur. */
const coefs = (q: Question): number[] =>
  [...q.prompt.replace(/−/g, '-').matchAll(/\(x ([+-]) (\d+)\)/g)].map((m) => (m[1] === '-' ? -1 : 1) * Number(m[2]));

describe('lot ma-3e-n02', () => {
  it('7 notions à 5 niveaux, sourcées, avec un sens et une version relevée', () => {
    const skills = [...racines.skills, ...litteral.skills].filter((s) => IDS.includes(s.id));
    expect(skills.map((s) => s.id).sort()).toEqual([...IDS].sort());
    for (const s of skills) {
      expect(s.levels, s.id).toBe(5);
      expect(s.version, s.id).toBe(2);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(getAnySkill(s.id)?.lesson.sources, s.id).toContain('maths-cycle4-2026');
    }
  });

  it('les niveaux 1 à 5 donnent des énoncés différents', () => {
    for (const id of IDS) {
      const sets = LEVELS.map(
        (l) =>
          new Set(
            draws(id, l).map((q) =>
              JSON.stringify([q.prompt, q.answer.kind === 'choice' ? q.answer.options.length : q.answer.kind]).replace(
                /\d+/g,
                '#',
              ),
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

describe('racines : réponses recalculées', () => {
  it('x² = a : nombre de solutions (niveau 3) et solution négative (niveau 4)', () => {
    for (const q of draws('m3-equation-carre', 3)) {
      const a = ints(q.prompt)[0]!;
      expect(value(q), q.prompt).toBe(a > 0 ? 2 : a === 0 ? 1 : 0);
    }
    for (const q of draws('m3-equation-carre', 4)) {
      const a = ints(q.prompt)[0]!;
      expect(value(q), q.prompt).toBe(-Math.sqrt(a));
    }
  });

  it('(x + b)² = c : les deux solutions (niveau 5)', () => {
    for (const q of draws('m3-equation-carre', 5)) {
      const [b, c] = ints(q.prompt);
      const s = Math.sqrt(c!);
      const sol1 = s - b!;
      const label1 = sol1 < 0 ? `${MINUS}${Math.abs(sol1)}` : String(sol1);
      expect(good(q), q.prompt).toBe(`${label1} et ${MINUS}${s + b!}`);
    }
  });

  it('problèmes : côté = √aire arrondi (niveau 3), prix du bord (niveau 5)', () => {
    for (const q of draws('m3-problemes-racine', 3)) {
      const a = ints(q.prompt)[0]!;
      expect(value(q), q.prompt).toBeCloseTo(Math.round(Math.sqrt(a) * 10) / 10, 5);
    }
    for (const q of draws('m3-problemes-racine', 5)) {
      const [area, price] = ints(q.prompt);
      expect(value(q), q.prompt).toBe(4 * Math.sqrt(area!) * price!);
    }
  });
});

describe('calcul littéral : réponses recalculées', () => {
  it('double distributivité : coefficient de x (niveau 3), aire (niveau 5)', () => {
    for (const q of draws('m3-double-distributivite', 3)) {
      const [a, b] = coefs(q);
      expect(value(q), q.prompt).toBe(a! + b!);
    }
    for (const q of draws('m3-double-distributivite', 5)) {
      const [b, d, x] = ints(q.prompt);
      expect(value(q), q.prompt).toBe((x! + b!) * (x! + d!));
    }
  });

  it('identités remarquables : coefficient de x de (ax − b)² (niveau 4)', () => {
    for (const q of draws('m3-identites', 4)) {
      const [a, b] = ints(q.prompt);
      expect(value(q), q.prompt).toBe(-2 * a! * b!);
    }
  });

  it('produit nul : plus petite (niveau 3) et plus grande (niveau 4) solutions', () => {
    for (const q of draws('m3-produit-nul', 3)) {
      const sols = facteurs(q);
      expect(value(q), q.prompt).toBe(Math.min(...sols));
    }
    for (const q of draws('m3-produit-nul', 4)) {
      const sols = facteurs(q);
      expect(sols).toHaveLength(3);
      expect(value(q), q.prompt).toBe(Math.max(...sols));
    }
  });

  it('inéquation ax ≥ b : plus petite valeur entière (niveaux 3 et 5)', () => {
    for (const q of draws('m3-inequation', 3)) {
      const [a, b] = ints(q.prompt);
      expect(value(q), q.prompt).toBe(b! / a!);
    }
    for (const q of draws('m3-inequation', 5)) {
      const [b, a] = ints(q.prompt);
      expect(value(q), q.prompt).toBe(Math.ceil(b! / a!));
    }
  });

  it('opposé : coefficient de x (niveau 3), équation c − (ax − b) = d (niveau 5)', () => {
    for (const q of draws('m3-oppose-expression', 3)) {
      const m = /\((-?\d*)x ([+-]) (\d+)\)/.exec(q.prompt.replace(/−/g, '-'))!;
      const b = Number(m[3]) * (m[2] === '-' ? -1 : 1);
      expect(value(q), q.prompt).toBe(-b);
    }
    for (const q of draws('m3-oppose-expression', 5)) {
      const [c, a, b, d] = ints(q.prompt);
      expect(value(q), q.prompt).toBe((c! + b! - d!) / a!);
    }
  });
});
