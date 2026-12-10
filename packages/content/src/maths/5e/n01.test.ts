import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { generate, getAnySkill } from '../../catalog.ts';
import { getSource } from '../../sources.ts';
import type { Level, Question } from '../../types.ts';
import { calcul } from './calcul.ts';
import { operations } from './operations.ts';

const SKILLS = [...calcul.skills, ...operations.skills];
const sample = (id: string, level: Level): Question[] =>
  Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));

/** Descente récursive : sommes de produits de nombres ou de parenthèses. */
function compute(source: string): number {
  const tokens = source.match(/\d+(?:\.\d+)?|[-+*/()]/g) ?? [];
  let at = 0;
  const factor = (): number => {
    const token = tokens[at++];
    if (token !== '(') return Number(token);
    const inner = sum();
    at++;
    return inner;
  };
  const product = (): number => {
    let value = factor();
    while (tokens[at] === '*' || tokens[at] === '/') value = tokens[at++] === '*' ? value * factor() : value / factor();
    return value;
  };
  const sum = (): number => {
    let value = product();
    while (tokens[at] === '+' || tokens[at] === '-')
      value = tokens[at++] === '+' ? value + product() : value - product();
    return value;
  };
  return sum();
}

/** Évalue un calcul écrit (énoncés « Calcule … ») : vérification indépendante du générateur. */
function evaluate(expr: string): number {
  const js = expr
    .replace(/\u202f/g, '')
    .replace(/,/g, '.')
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-');
  expect(js).toMatch(/^[\d.+\-*/() ]+$/);
  return compute(js.replace(/ /g, ''));
}
const value = (q: Question) => {
  if (q.answer.kind !== 'number') throw new Error('nombre attendu');
  return q.answer.value.n / q.answer.value.d;
};

describe('lot ma-5e-n01', () => {
  it('13 notions à 5 niveaux, sourcées, avec un sens et une version relevée', () => {
    expect(SKILLS).toHaveLength(13);
    for (const s of SKILLS) {
      expect(s.levels, s.id).toBe(5);
      expect(s.version, s.id).toBeGreaterThan(1);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      for (const id of s.lesson.sources ?? []) expect(getSource(id), s.id).toBeDefined();
      expect(getAnySkill(s.id)).toBe(s);
    }
  });

  it('au moins deux erreurs typiques par notion, réponse juste à tous les niveaux', () => {
    for (const s of SKILLS) {
      let most = 0;
      for (const level of [1, 2, 3, 4, 5] as const) {
        for (const q of sample(s.id, level)) {
          most = Math.max(most, q.traps.length);
          if (q.answer.kind === 'number') {
            expect(value(q), q.prompt).toBeGreaterThanOrEqual(0);
            expect(check(q, { kind: 'number', text: String(value(q)) }).correct, q.prompt).toBe(true);
          }
        }
      }
      expect(most, s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('les calculs écrits dans les énoncés donnent la réponse attendue', () => {
    let checked = 0;
    for (const s of SKILLS) {
      for (const level of [1, 2, 3, 4] as const) {
        for (const q of sample(s.id, level)) {
          const m = /^Calcule (?:astucieusement )?([\d,+\-×÷−() ]+?)(?: de tête)?\.$/.exec(q.prompt);
          if (!m) continue;
          checked++;
          expect(value(q), q.prompt).toBeCloseTo(evaluate(m[1]!), 8);
        }
      }
    }
    expect(checked).toBeGreaterThan(2000);
  });

  it('égalités à compléter : la réponse rend l’égalité vraie', () => {
    for (const id of ['m5-tables', 'm5-decomposer', 'm5-fois-10', 'm5-decimaux-add']) {
      for (const q of sample(id, 4).concat(sample(id, 3))) {
        const m = /^Complète : (.+) = (.+)$/.exec(q.prompt);
        if (!m) continue;
        const full = (side: string) => evaluate(side.replace('…', String(value(q))));
        expect(full(m[1]!), q.prompt).toBeCloseTo(full(m[2]!), 8);
      }
    }
  });

  it('décomposition : le couple cherché est unique', () => {
    for (const q of sample('m5-decomposer', 4)) {
      const [p, s] = /produit (\d+) et pour somme (\d+)/.exec(q.prompt)!.slice(1).map(Number);
      expect(value(q) * (s! - value(q))).toBe(p);
      expect(value(q)).toBeGreaterThan(s! / 2);
    }
  });

  it('programme de calcul : aucune seconde proposition équivalente, étapes distinctes', () => {
    for (const level of [1, 2, 4] as const) {
      for (const q of sample('m5-traduire', level)) {
        if (q.answer.kind === 'order') expect(new Set(q.answer.items).size, q.prompt).toBe(4);
        if (q.answer.kind !== 'choice') continue;
        const [x, first, second] = q.prompt.match(/\d+/g)!.map(Number);
        const good = q.answer.options[q.answer.correct]!;
        const swapped = good.startsWith('(') ? null : `${x} + ${first} × ${second}`;
        if (swapped && q.answer.options.includes(swapped)) expect(second, q.prompt).not.toBe(x);
      }
    }
  });

  it('chiffre manquant : le plus petit chiffre qui convient', () => {
    for (const q of sample('m5-divisibilite', 4)) {
      const [, h, u, d] = /que (\d)■(\d) soit divisible par (\d)/.exec(q.prompt)!;
      const smallest = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].find((x) => Number(`${h}${x}${u}`) % Number(d) === 0);
      expect(value(q), q.prompt).toBe(smallest);
    }
  });

  it('nombre de diviseurs et partage : calculs vérifiés', () => {
    for (const q of sample('m5-multiples', 4)) {
      const n = Number(/de (\d+)\./.exec(q.prompt)![1]);
      expect(value(q)).toBe(Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0).length);
    }
    for (const q of sample('m5-divisibilite', 5)) {
      const [, n, d] = /On a (\d+) .* entre (\d+) /.exec(q.prompt)!;
      expect((Number(n) + value(q)) % Number(d)).toBe(0);
      expect(value(q)).toBeLessThan(Number(d));
    }
  });
});
