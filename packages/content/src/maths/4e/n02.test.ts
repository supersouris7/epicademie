import { describe, expect, it } from 'vitest';
import { generate, getAnySkill } from '../../catalog.ts';
import type { Level, Question } from '../../types.ts';
import { litteral } from './litteral.ts';
import { puissances } from './puissances.ts';
import { racines } from './racines.ts';

const IDS = [
  'm4-puissance-definition',
  'm4-produit-puissances',
  'm4-puissances-10',
  'm4-racine-carree',
  'm4-encadrer-racine',
  'm4-developper',
  'm4-factoriser',
  'm4-reduire',
  'm4-equation',
  'm4-mise-en-equation',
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
const ints = (text: string) => [...text.replace(/−/g, '-').matchAll(/-?\d+/g)].map((m) => Number(m[0]));

describe('lot ma-4e-n02', () => {
  it('10 notions à 5 niveaux, sourcées, avec un sens et une version relevée', () => {
    const skills = [...puissances.skills, ...racines.skills, ...litteral.skills].filter((s) => IDS.includes(s.id));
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

describe('puissances : réponses recalculées', () => {
  it('définition : valeur de a^n et de (−a)^n', () => {
    for (const level of [2, 3, 4] as const) {
      for (const q of draws('m4-puissance-definition', level)) {
        const [a, n] = ints(q.prompt.replace(/^.*?(?=\(?[−-]?\d+\)?\^)/, '')) as [number, number];
        const expected = a ** n;
        if (level === 2) expect(good(q).replace(/\s/g, ''), q.prompt).toBe(String(expected));
        else expect(value(q), q.prompt).toBe(expected);
      }
    }
  });

  it('produit : l’exposant est la somme, la base commune est le produit', () => {
    for (const q of draws('m4-produit-puissances', 3)) {
      const [m, n] = [...q.prompt.matchAll(/\^(\d)/g)].map((x) => Number(x[1]));
      expect(value(q), q.prompt).toBe(m! + n!);
    }
    for (const q of draws('m4-produit-puissances', 5)) {
      const [m, n] = [...q.prompt.matchAll(/\^(\d)/g)].map((x) => Number(x[1])) as [number, number];
      const base = q.prompt.includes('10^') ? 10 : 2;
      expect(value(q), q.prompt).toBe(base ** (m + n));
    }
  });

  it('puissances de 10 : octets et millions d’octets', () => {
    for (const q of draws('m4-puissances-10', 5)) {
      const [, x, e] = /(\d+\.\d+) × 10\^(\d)/.exec(q.prompt.replace(',', '.')) as RegExpMatchArray;
      expect(value(q), q.prompt).toBeCloseTo(Number(x) * 10 ** (Number(e) - 6), 6);
    }
    for (const q of draws('m4-puissances-10', 4)) {
      const [, big, x] = /Complète:([\d.]+)=([\d.]+)×/.exec(
        q.prompt.replace(/\s/g, '').replace(/,/g, '.'),
      ) as RegExpMatchArray;
      expect(Number(big) / Number(x), q.prompt).toBeCloseTo(10 ** value(q), 3);
    }
  });
});

describe('racines : réponses recalculées', () => {
  it('encadrement : les carrés encadrent bien le nombre', () => {
    for (const q of draws('m4-encadrer-racine', 3)) {
      const n = ints(q.prompt)[0]!;
      const lo = Math.floor(Math.sqrt(n));
      expect(Math.sqrt(n)).not.toBe(lo);
      expect(value(q), q.prompt).toBe(q.prompt.includes('petit') ? lo : lo + 1);
    }
    for (const q of draws('m4-encadrer-racine', 5)) {
      const n = ints(q.prompt)[0]!;
      expect(value(q), q.prompt).toBe(n - Math.floor(Math.sqrt(n)) ** 2);
    }
  });

  it('racine carrée niveau 5 : prix de l’entourage d’un carré', () => {
    for (const q of draws('m4-racine-carree', 5)) {
      const [area, price] = ints(q.prompt.replace(/m\^2/, 'm')) as [number, number];
      expect(value(q), q.prompt).toBe(4 * Math.sqrt(area) * price);
    }
  });
});

describe('calcul littéral : réponses recalculées', () => {
  it('équations ax + b = c (niveaux 3 et 4) : la solution vérifie l’égalité', () => {
    for (const q of draws('m4-equation', 3)) {
      const [a, b, c] = ints(q.prompt) as [number, number, number];
      expect(a * value(q) + b, q.prompt).toBe(c);
    }
    for (const q of draws('m4-equation', 4)) {
      const text = q.prompt
        .replace(/^Résous /, '')
        .replace(/x\s*−\s*/, 'x + -')
        .replace(/−/g, '-');
      const [a, b, c] = ints(text.replace(/^-x/, '-1x').replace(/^x/, '1x')) as [number, number, number];
      expect(a * value(q) + b, q.prompt).toBe(c);
    }
  });

  it('équation niveau 5 : k(x + b) = c', () => {
    for (const q of draws('m4-equation', 5)) {
      const m = /(\d+)\(x \+ (\d+)\) = (\d+)/.exec(q.prompt)!;
      expect(Number(m[1]) * (value(q) + Number(m[2])), q.prompt).toBe(Number(m[3]));
    }
  });

  it('mise en équation : forfait et âges', () => {
    for (const q of draws('m4-mise-en-equation', 3)) {
      const [fixed, per, total] = ints(q.prompt) as [number, number, number];
      expect(fixed + per * value(q), q.prompt).toBe(total);
    }
    for (const q of draws('m4-mise-en-equation', 5)) {
      const [age, aunt] = ints(q.prompt) as [number, number];
      const k = q.prompt.includes('double') ? 2 : 3;
      expect(aunt + value(q), q.prompt).toBe(k * (age + value(q)));
    }
  });

  it('développer et factoriser : le nombre demandé est le produit des deux nombres', () => {
    for (const q of draws('m4-developper', 3)) {
      const [k, b] = ints(q.prompt) as [number, number];
      expect(value(q), q.prompt).toBe(k * b);
    }
    for (const q of draws('m4-factoriser', 3)) {
      const m = /(\d+)x ([+-]) (\d+) = (\d+)\(/.exec(q.prompt.replace(/−/g, '-'))!;
      const k = Number(m[4]);
      expect(value(q) * k, q.prompt).toBe(Number(m[3]));
    }
  });

  it('réduire : coefficient et nombre seul', () => {
    for (const q of draws('m4-reduire', 4)) {
      const t = q.prompt.replace(/−/g, '-');
      const [a, b] = [...t.matchAll(/\(?(-?\d+)x\)?/g)].map((m) => Number(m[1])) as [number, number];
      expect(value(q), q.prompt).toBe(a * b);
    }
  });
});
