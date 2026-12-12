import { describe, expect, it } from 'vitest';
import { generate, getAnySkill } from '../../catalog.ts';
import type { Block, Level, Question } from '../../types.ts';
import { algorithmique } from './algorithmique.ts';
import { fonctions } from './fonctions.ts';
import { proportionnalite } from './proportionnalite.ts';

/**
 * Lot ma-3e-n05 : les 11 notions des chapitres m3-fonctions, m3-proportionnalite et m3-algorithmique
 * passent à 5 niveaux (identifiants conservés, version 2, sens et source du registre).
 */

const IDS = [
  'm3-image-antecedent',
  'm3-lineaire',
  'm3-affine-graphique',
  'm3-affine',
  'm3-fonction-carre',
  'm3-evolution',
  'm3-partage-ratio',
  'm3-lineaire-proportionnalite',
  'm3-conditions-composees',
  'm3-boucle-conditionnelle',
  'm3-structurer',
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
/** Nombres d’un énoncé (décimaux à virgule compris), signe − typographique normalisé. */
const nums = (text: string): number[] =>
  [...text.replace(/−/g, '-').matchAll(/-?\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));
const prompt = (q: Question): string => q.prompt.replace(/−/g, '-');
const program = (q: Question): readonly Block[] => {
  if (q.figure?.kind !== 'blocks') throw new Error(`Programme attendu : ${q.prompt}`);
  return q.figure.program;
};
/** Coefficients a et b écrits par `lin` : « 2x − 3 », « −x + 1 »… */
const linCoefs = (expr: string): [number, number] => {
  const m = /^(-?)(\d*)x(?: ([+-]) (\d+))?$/.exec(expr)!;
  const a = (m[2] === '' ? 1 : Number(m[2])) * (m[1] === '-' ? -1 : 1);
  const b = m[4] === undefined ? 0 : Number(m[4]) * (m[3] === '-' ? -1 : 1);
  return [a, b];
};

describe('lot ma-3e-n05', () => {
  it('11 notions à 5 niveaux, sourcées, avec un sens et une version relevée', () => {
    const skills = [...fonctions.skills, ...proportionnalite.skills, ...algorithmique.skills].filter((s) =>
      IDS.includes(s.id),
    );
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

describe('fonctions : réponses recalculées', () => {
  it('image et antécédent : image (niveau 3), antécédent (niveau 4), séances (niveau 5)', () => {
    for (const q of draws('m3-image-antecedent', 3)) {
      const [a, b] = linCoefs(/f\(x\) = ([^.]+)\./.exec(prompt(q))![1]!);
      const x = nums(/l’image de (-?\d+)/.exec(prompt(q))![1]!)[0]!;
      expect(value(q), q.prompt).toBe(a * x + b);
    }
    for (const q of draws('m3-image-antecedent', 4)) {
      const [a, b] = linCoefs(/f\(x\) = ([^.]+)\./.exec(prompt(q))![1]!);
      const y = nums(/antécédent de (-?\d+)/.exec(prompt(q))![1]!)[0]!;
      expect(value(q) + 0, q.prompt).toBe((y - b) / a + 0);
    }
    for (const q of draws('m3-image-antecedent', 5)) {
      const [a, b, , , total] = nums(prompt(q));
      expect(value(q), q.prompt).toBe((total! - b!) / a!);
    }
  });

  it('linéaire : coefficient a (niveau 3), f(6) (niveau 4), distance (niveau 5)', () => {
    for (const q of draws('m3-lineaire', 3)) {
      const [x, y] = nums(prompt(q));
      expect(value(q), q.prompt).toBe(y! / x!);
    }
    for (const q of draws('m3-lineaire', 4)) {
      const [x0, y0] = nums(prompt(q));
      expect(value(q), q.prompt).toBe((y0! / x0!) * 6);
    }
    for (const q of draws('m3-lineaire', 5)) {
      const [d0, h0, h1] = nums(prompt(q));
      expect(value(q), q.prompt).toBe((d0! / h0!) * h1!);
    }
  });

  it('affine graphique : b (niveau 3), a (niveau 4), P(6) (niveau 5)', () => {
    for (const q of draws('m3-affine-graphique', 3)) {
      const pts = q.figure?.kind === 'chart' ? q.figure.points : [];
      expect(value(q), q.prompt).toBe(pts[0]!.y);
    }
    for (const q of draws('m3-affine-graphique', 4)) {
      const pts = q.figure?.kind === 'chart' ? q.figure.points : [];
      expect(value(q), q.prompt).toBe(pts[1]!.y - pts[0]!.y);
    }
    for (const q of draws('m3-affine-graphique', 5)) {
      const pts = q.figure?.kind === 'chart' ? q.figure.points : [];
      expect(value(q), q.prompt).toBe((pts[1]!.y - pts[0]!.y) * 6 + pts[0]!.y);
    }
  });

  it('affines : a (niveau 3), b (niveau 4), prix pour n séances (niveau 5)', () => {
    for (const q of draws('m3-affine', 3)) {
      const [x1, y1, x2, y2] = nums(prompt(q));
      expect(value(q), q.prompt).toBe((y2! - y1!) / (x2! - x1!));
    }
    for (const q of draws('m3-affine', 4)) {
      const [x1, y1, x2, y2] = nums(prompt(q));
      const a = (y2! - y1!) / (x2! - x1!);
      expect(value(q), q.prompt).toBe(y1! - a * x1!);
    }
    for (const q of draws('m3-affine', 5)) {
      const [p1, s1, p2, s2, s3] = nums(prompt(q));
      const a = (p2! - p1!) / (s2! - s1!);
      const b = p1! - a * s1!;
      expect(value(q), q.prompt).toBe(a * s3! + b);
    }
  });

  it('fonction carré : f(x) (niveaux 3 et 4), cases du damier (niveau 5), deux antécédents (niveau 2)', () => {
    for (const q of draws('m3-fonction-carre', 3)) {
      const x = nums(prompt(q)).at(-1)!;
      expect(value(q), q.prompt).toBe(x * x);
    }
    for (const q of draws('m3-fonction-carre', 4)) {
      const x = nums(prompt(q)).at(-1)!;
      expect(value(q), q.prompt).toBe(x * x);
    }
    for (const q of draws('m3-fonction-carre', 5)) {
      const n = nums(prompt(q)).at(-1)!;
      expect(value(q), q.prompt).toBe(n * n);
    }
    for (const q of draws('m3-fonction-carre', 2)) {
      const s2 = nums(prompt(q))[1]!;
      const s = Math.sqrt(s2);
      expect(good(q), q.prompt).toBe(`${s} et −${s}`);
    }
  });
});

describe('proportionnalité : réponses recalculées', () => {
  it('évolution : taux (niveaux 3 et 4), évolution totale (niveau 5)', () => {
    for (const level of [3, 4] as const) {
      for (const q of draws('m3-evolution', level)) {
        const [v0, v1] = nums(prompt(q));
        expect(value(q), q.prompt).toBe(Math.round(((v1! - v0!) / v0!) * 100));
      }
    }
    for (const q of draws('m3-evolution', 5)) {
      const [v0, t1, t2] = nums(prompt(q));
      const tot = Math.round(((1 + t1! / 100) * (1 + t2! / 100) - 1) * 100);
      expect(value(q), q.prompt).toBe(tot);
      expect(nums(prompt(q)).length).toBe(3);
      expect(v0).toBeGreaterThan(0);
    }
  });

  it('partage : part en g (niveau 3), part en € (niveau 4), plus grosse part (niveau 5)', () => {
    for (const level of [3, 4] as const) {
      for (const q of draws('m3-partage-ratio', level)) {
        const [total, p0, p1, p2, k] = nums(prompt(q));
        const parts = [p0!, p1!, p2!];
        expect(value(q), q.prompt).toBe((total! / (p0! + p1! + p2!)) * parts[k! - 1]!);
      }
    }
    for (const q of draws('m3-partage-ratio', 5)) {
      const total = nums(prompt(q))[0]!;
      expect(value(q), q.prompt).toBe((total / 10) * 5);
    }
  });

  it('proportionnalité et linéaire : f(8) depuis le tableau (niveau 3), f(7) depuis le graphique (niveau 4), échelle (niveau 5)', () => {
    for (const q of draws('m3-lineaire-proportionnalite', 3)) {
      if (q.figure?.kind !== 'table') throw new Error('Tableau attendu');
      const a = Number(q.figure.rows[1]![2]);
      expect(value(q), q.prompt).toBe(a * 8);
    }
    for (const q of draws('m3-lineaire-proportionnalite', 4)) {
      const [, y3] = nums(prompt(q));
      expect(value(q), q.prompt).toBe((y3! / 3) * 7);
    }
    for (const q of draws('m3-lineaire-proportionnalite', 5)) {
      const [cm, km, x2] = nums(prompt(q));
      expect(value(q), q.prompt).toBeCloseTo((km! / cm!) * x2!, 5);
    }
  });
});

describe('algorithmique : réponses recalculées', () => {
  it('conditions composées : « et » au bord (niveau 3), « ≥ et ≤ » (niveau 4), jeu (niveau 5)', () => {
    for (const level of [3, 4] as const) {
      for (const q of draws('m3-conditions-composees', level)) {
        const prog = program(q);
        const v = Number((prog[0] as { expr: string }).expr);
        const cond = (prog[1] as { cond: string }).cond;
        const ops = [...cond.matchAll(/x ([<>≥≤]=?) (-?\d+)/g)].map((m) => [m[1]!, Number(m[2]!)] as const);
        expect(ops.length, cond).toBe(2);
        const truth = ops.every(([op, n]) => (op === '>' ? v > n : op === '≥' ? v >= n : op === '<' ? v < n : v <= n));
        expect(value(q), q.prompt).toBe(truth ? 1 : 0);
      }
    }
    for (const q of draws('m3-conditions-composees', 5)) {
      const m = /score = (\d+), bouclier = (\d+)/.exec(prompt(q))!;
      const score = Number(m[1]!);
      const bouclier = Number(m[2]!);
      expect(value(q), q.prompt).toBe(score > 100 && bouclier > 50 ? 1 : 0);
    }
  });

  it('boucle « répéter jusqu’à » : n > limite (niveau 3), n ≥ limite (niveau 4), épargne (niveau 5)', () => {
    for (const level of [3, 4] as const) {
      for (const q of draws('m3-boucle-conditionnelle', level)) {
        const prog = program(q);
        const start = Number((prog[0] as { expr: string }).expr);
        const until = prog[1] as unknown as { cond: string; body: readonly { by: string }[] };
        const cond = until.cond;
        const step = Number(until.body[0]!.by);
        const [, op, limit] = /n ([<>≥≤]=?) (-?\d+)/.exec(cond)!;
        let v = start;
        while (!(op === '>' ? v > Number(limit) : v >= Number(limit))) v += step;
        expect(value(q), q.prompt).toBe(v);
      }
    }
    for (const q of draws('m3-boucle-conditionnelle', 5)) {
      const [per, goal] = nums(prompt(q));
      expect(value(q), q.prompt).toBe(Math.ceil(goal! / per!));
    }
  });

  it('structurer : b qui double (niveau 3), s qui cumule (niveau 4), robot (niveau 5)', () => {
    for (const q of draws('m3-structurer', 3)) {
      const prog = program(q);
      const a0 = Number((prog[0] as { expr: string }).expr);
      const times = (prog[2] as { times: number }).times;
      expect(value(q), q.prompt).toBe(a0 * (2 ** times - 1));
    }
    for (const q of draws('m3-structurer', 4)) {
      const prog = program(q);
      const n0 = Number((prog[0] as { expr: string }).expr);
      const times = (prog[2] as { times: number }).times;
      expect(value(q), q.prompt).toBe(n0 * times + (times * (times - 1)) / 2);
    }
    for (const q of draws('m3-structurer', 5)) {
      const m = /vitesse v de (\d+) m.*augmente de (\d+).*après (\d+) secondes/.exec(prompt(q))!;
      const v0 = Number(m[1]!);
      const dv = Number(m[2]!);
      const times = Number(m[3]!);
      expect(value(q), q.prompt).toBe(times * v0 + (dv * times * (times - 1)) / 2);
    }
  });
});
