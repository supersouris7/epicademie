import { describe, expect, it } from 'vitest';
import { createRng } from '../../rng.ts';
import type { Level, QuestionDraft, Skill } from '../../types.ts';
import { DONNEES_AUDIT as D } from './auditDonnees.ts';
import { GEOMETRIE_AUDIT as G } from './auditGeometrie.ts';
import { NOMBRES_AUDIT as N } from './auditNombres.ts';

const SKILLS = [...Object.values(N), ...Object.values(G), ...Object.values(D)];

/** 60 questions d'un niveau. */
const draws = (skill: Skill, level: Level) =>
  Array.from({ length: 60 }, (_, seed) => skill.generate(createRng(seed + 1), level));

/** Nombres écrits dans l'énoncé, dans l'ordre (virgule décimale). */
const numbers = (text: string) =>
  [...text.replace(/(?<=\d)\s(?=\d{3})/g, '').matchAll(/\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));

function value(q: QuestionDraft): number {
  if (q.answer.kind !== 'number') throw new Error(`Réponse non numérique : ${q.prompt}`);
  return q.answer.value.n / q.answer.value.d;
}

function cells(q: QuestionDraft): number[][] {
  if (q.figure?.kind !== 'table') throw new Error('Tableau attendu');
  return q.figure.rows.map((row) => row.map(Number));
}

/** Vérifie la réponse de chaque tirage par un calcul refait à partir de l'énoncé seul. */
function check(skill: Skill, level: Level, expected: (q: QuestionDraft, n: number[]) => number) {
  for (const q of draws(skill, level)) expect(value(q), q.prompt).toBeCloseTo(expected(q, numbers(q.prompt)), 6);
}

describe('ma-5e-audit', () => {
  it('ajoute 14 notions à 5 niveaux avec source et sens', () => {
    expect(SKILLS).toHaveLength(14);
    for (const s of SKILLS) {
      expect(s.levels).toBe(5);
      expect(s.lesson.sources).toEqual(['maths-cycle4-2026']);
      expect(s.sens).toHaveLength(1);
    }
  });

  it('calcule juste les problèmes et les équations', () => {
    check(N.problemes, 3, (_, [n = 0, p = 0]) => n * p);
    check(N.problemes, 4, (_, [n = 0, p = 0, bill = 0]) => bill - n * p);
    check(N.problemes, 5, (_, [people = 1, bus = 0, ticket = 0]) => bus / people + ticket);
    for (const level of [3, 4] as const)
      check(N.modeliser, level, (q, [a = 1, b = 0]) => (q.prompt.includes('au même prix') ? b / a : b - a));
    check(N.modeliser, 5, (q, [p = 0]) => {
      const sides = ['triangle', 'carré', 'pentagone', 'hexagone'].findIndex((w) => q.prompt.includes(w)) + 3;
      return p / sides;
    });
    check(N.demontrer, 3, (_, [, c = 0]) => c);
  });

  it('ne présente comme contre-exemple « plus grand » qu’un vrai contre-exemple', () => {
    for (const q of draws(N.contreExemple, 3).filter((x) => x.prompt.includes('Le double'))) {
      expect(value(q)).toBe(0);
      expect(q.traps?.some((t) => t.why.includes('il en existe un plus petit'))).toBe(false);
    }
  });

  it('calcule juste la géométrie', () => {
    check(G.empilements, 3, (q) =>
      cells(q)
        .flat()
        .reduce((a, b) => a + b, 0),
    );
    check(G.empilements, 5, (q) => {
      const h = cells(q).flat();
      return h.reduce((rest, x) => rest + Math.max(...h) - x, 0);
    });
    check(G.patrons, 3, (q) => {
      if (q.figure?.kind !== 'solid') throw new Error('Solide attendu');
      return 2 * 3.14 * (numbers(q.figure.labels[0] ?? '')[0] ?? 0);
    });
    check(G.patrons, 4, (_, [a = 0, b = 0, c = 0]) => a + b + c);
    check(G.patrons, 5, (_, [len = 0]) => len / 6.28);
    check(G.bissectrice, 3, (_, [total = 0]) => total / 2);
    check(G.bissectrice, 4, (_, [half = 0]) => 180 - 2 * half);
  });

  it('calcule juste les données, fonctions et programmes', () => {
    check(D.representer, 3, (_, [, step = 1, n = 0]) => n / step);
    check(D.representer, 4, (_, [total = 1, part = 0]) => (part * 360) / total);
    check(D.representer, 5, (_, [total = 0, angle = 0]) => (angle * total) / 360);
    check(D.tableauPoints, 3, (q, [k = 0, add = 0]) => k * (cells(q)[0]?.at(-1) ?? 0) + add);
    check(D.parametres, 4, (q, [target = 0]) => {
      const [set, loop] = q.figure?.kind === 'blocks' ? q.figure.program : [];
      if (set?.op !== 'set' || loop?.op !== 'repeat' || loop.body[0]?.op !== 'change') throw new Error('Boucle');
      return (target - Number(set.expr)) / Number(loop.body[0].by);
    });
    check(D.parametres, 5, (q, [input = 0, target = 0, by = 0]) => {
      const loop = q.figure?.kind === 'blocks' ? q.figure.program[2] : undefined;
      if (loop?.op !== 'repeat') throw new Error('Boucle');
      const step = (target - input) / loop.times;
      expect(step).not.toBe(by);
      return step;
    });
  });

  it('désigne le sommet codé, qui n’est pas toujours la première lettre', () => {
    const answers: string[] = [];
    for (const q of draws(G.trianglesCodes, 3)) {
      if (q.figure?.kind !== 'polygon' || q.answer.kind !== 'text') throw new Error('Figure attendue');
      const { vertices, rightAngles = [], ticks = [] } = q.figure;
      // Sommet i : angle droit, sinon commun aux côtés i (i → i+1) et i−1.
      const apex = rightAngles[0] ?? [0, 1, 2].find((i) => ticks[i] && ticks[(i + 2) % 3]) ?? -1;
      expect(q.answer.accepted).toEqual([vertices[apex]?.name]);
      answers.push(...q.answer.accepted);
    }
    expect(answers.some((a) => !['A', 'D', 'K', 'R'].includes(a))).toBe(true);
  });

  it('nomme les deux morceaux d’un polygone coupé', () => {
    const names = ['', '', '', 'triangle', 'quadrilatère', 'pentagone', 'hexagone'];
    for (const q of draws(G.polygones, 5)) {
      if (q.figure?.kind !== 'polygon' || q.answer.kind !== 'choice') throw new Error('Figure attendue');
      const { vertices, extra = [] } = q.figure;
      const j = vertices.findIndex((v) => v.x === extra[0]?.to.x && v.y === extra[0].to.y);
      const good = q.answer.options[q.answer.correct] ?? '';
      for (const sides of [j + 1, vertices.length - j + 1]) expect(good).toContain(names[sides]);
      expect(q.answer.options.length).toBeGreaterThanOrEqual(3);
    }
  });
});
