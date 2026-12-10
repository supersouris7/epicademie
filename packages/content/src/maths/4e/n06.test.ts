import { describe, expect, it } from 'vitest';
import { generate, getAnySkill } from '../../catalog.ts';
import type { Level, Question } from '../../types.ts';
import { algorithmique } from './algorithmique.ts';
import { fonctions } from './fonctions.ts';
import { proportionnalite } from './proportionnalite.ts';

const IDS = [
  'm4-quatrieme-proportionnelle',
  'm4-coefficient-multiplicateur',
  'm4-partage-proportionnel',
  'm4-grandeurs-quotients',
  'm4-programme-calcul',
  'm4-remonter-programme',
  'm4-formule',
  'm4-lire-graphique',
  'm4-conditionnelle',
  'm4-variable',
  'm4-modifier-programme',
];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const draws = (id: string, level: Level): Question[] =>
  Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));
const value = (q: Question): number => {
  if (q.answer.kind !== 'number') throw new Error(`Réponse numérique attendue : ${q.prompt}`);
  return q.answer.value.n / q.answer.value.d;
};
const good = (q: Question): string => {
  if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
  return q.answer.options[q.answer.correct]!;
};
/** Nombres d’un énoncé (« −3 », « 7,50 » → -3, 7.5). */
const nums = (text: string): number[] =>
  [
    ...text
      .replace(/−/g, '-')
      .replace(/,/g, '.')
      .matchAll(/-?\d+(?:\.\d+)?/g),
  ].map((m) => Number(m[0]));

describe('lot ma-4e-n06', () => {
  const skills = [...proportionnalite.skills, ...fonctions.skills, ...algorithmique.skills].filter((s) =>
    IDS.includes(s.id),
  );

  it('11 notions à 5 niveaux, sourcées, avec un sens et une version relevée', () => {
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

describe('ma-4e-n06 : réponses recalculées depuis l’énoncé', () => {
  it('quatrième proportionnelle : prix = prix connu × nouvelle quantité ÷ ancienne quantité', () => {
    for (const level of [1, 2, 3, 5] as const) {
      for (const q of draws('m4-quatrieme-proportionnelle', level)) {
        const [a, ya, b] = nums(q.prompt) as [number, number, number];
        expect(value(q), q.prompt).toBeCloseTo((ya * b) / a, 9);
      }
    }
    for (const q of draws('m4-quatrieme-proportionnelle', 4)) {
      const [u, g] = nums(q.prompt) as [number, number];
      expect(value(q), q.prompt).toBeCloseTo((u * g) / 1000, 9);
    }
  });

  it('coefficient multiplicateur : niveaux 1 à 5', () => {
    for (const q of draws('m4-coefficient-multiplicateur', 1)) {
      const [t] = nums(q.prompt) as [number];
      const up = q.prompt.includes('Augmenter');
      expect(value(q), q.prompt).toBeCloseTo((100 + (up ? t : -t)) / 100, 9);
    }
    for (const level of [2, 3] as const) {
      for (const q of draws('m4-coefficient-multiplicateur', level)) {
        const [price, t] = nums(q.prompt) as [number, number];
        const up = q.prompt.includes('augmente');
        expect(value(q), q.prompt).toBeCloseTo((price * (100 + (up ? t : -t))) / 100, 9);
      }
    }
    for (const q of draws('m4-coefficient-multiplicateur', 4)) {
      const [p1, p2] = nums(q.prompt) as [number, number];
      expect(value(q), q.prompt).toBeCloseTo((Math.abs(p2 - p1) * 100) / p1, 9);
    }
    for (const q of draws('m4-coefficient-multiplicateur', 5)) {
      const [t, f] = nums(q.prompt) as [number, number];
      expect(value(q), q.prompt).toBeCloseTo((f * 100) / (100 - t), 9);
    }
  });

  it('partage proportionnel : part = total × q ÷ (p + q)', () => {
    for (const level of [1, 2] as const) {
      for (const q of draws('m4-partage-proportionnel', level)) {
        const [total, p, qq] = nums(q.prompt) as [number, number, number];
        expect(value(q), q.prompt).toBeCloseTo((total * qq) / (p + qq), 9);
      }
    }
    for (const q of draws('m4-partage-proportionnel', 3)) {
      const [total, p, qq, s] = nums(q.prompt) as [number, number, number, number];
      expect(value(q), q.prompt).toBeCloseTo((total * qq) / (p + qq + s), 9);
    }
    for (const q of draws('m4-partage-proportionnel', 4)) {
      const [total, p, qq] = nums(q.prompt) as [number, number, number];
      expect(value(q), q.prompt).toBeCloseTo((total * (qq - p)) / (p + qq), 9);
    }
    for (const q of draws('m4-partage-proportionnel', 5)) {
      const [h1, h2, total] = nums(q.prompt) as [number, number, number];
      expect(value(q), q.prompt).toBeCloseTo((total * h2) / (h1 + h2), 9);
    }
  });

  it('vitesse moyenne : v = d ÷ h (niveaux 1-2), d = v × h (3), h = d ÷ v (4), m/min (5)', () => {
    for (const level of [1, 2] as const) {
      for (const q of draws('m4-grandeurs-quotients', level)) {
        const [d, h] = nums(q.prompt) as [number, number];
        expect(value(q), q.prompt).toBeCloseTo(d / h, 9);
      }
    }
    for (const q of draws('m4-grandeurs-quotients', 3)) {
      const [v, h] = nums(q.prompt) as [number, number];
      expect(value(q), q.prompt).toBeCloseTo(v * h, 9);
    }
    for (const q of draws('m4-grandeurs-quotients', 4)) {
      const [d, v] = nums(q.prompt) as [number, number];
      expect(value(q), q.prompt).toBeCloseTo(d / v, 9);
    }
    for (const q of draws('m4-grandeurs-quotients', 5)) {
      const [d, t] = nums(q.prompt) as [number, number];
      expect(value(q), q.prompt).toBeCloseTo(d / t, 9);
    }
  });

  it('programme de calcul : (x + b) × a (niveaux 1-2), x × a + b − c (4)', () => {
    for (const level of [1, 2] as const) {
      for (const q of draws('m4-programme-calcul', level)) {
        const [b, a, x] = nums(q.prompt) as [number, number, number];
        expect(value(q), q.prompt).toBe((x + b) * a);
      }
    }
    for (const q of draws('m4-programme-calcul', 4)) {
      const [a, b, c, x] = nums(q.prompt) as [number, number, number, number];
      expect(value(q), q.prompt).toBe(x * a + b - c);
    }
    for (const q of draws('m4-programme-calcul', 5)) {
      expect(good(q)).toMatch(/^\d+x \+ \d+$/);
    }
  });

  it('remonter un programme : x = (res − b) ÷ a (niveau 1)', () => {
    for (const q of draws('m4-remonter-programme', 1)) {
      const [a, b, res] = nums(q.prompt) as [number, number, number];
      expect(value(q), q.prompt).toBe((res - b) / a);
    }
    for (const q of draws('m4-remonter-programme', 2)) {
      const [b, a, res] = nums(q.prompt) as [number, number, number];
      expect(value(q), q.prompt).toBe(res / a - b);
    }
  });

  it('formule : P = per × n + fixed (niveau 1)', () => {
    for (const q of draws('m4-formule', 1)) {
      const [fixed, per, , , n] = nums(q.prompt) as [number, number, number, number, number];
      expect(value(q), q.prompt).toBe(per * n + fixed);
    }
  });

  it('lire un graphique : prix = a × x + b lu sur la figure (niveaux 1-2)', () => {
    for (const level of [1, 2] as const) {
      for (const q of draws('m4-lire-graphique', level)) {
        if (q.figure?.kind !== 'chart') throw new Error('Graphique attendu');
        const [x] = nums(q.prompt) as [number];
        const pt = q.figure.points.find((p) => p.x === x);
        expect(pt, q.prompt).toBeDefined();
        expect(value(q), q.prompt).toBe(pt!.y);
      }
    }
  });

  it('modifier un programme : répétitions = target ÷ step (niveau 1)', () => {
    for (const q of draws('m4-modifier-programme', 1)) {
      const all = nums(q.prompt);
      const step = all[all.length - 2]!;
      const target = all[all.length - 1]!;
      expect(value(q), q.prompt).toBe(target / step);
    }
  });
});
