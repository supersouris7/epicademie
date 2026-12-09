import { describe, expect, it } from 'vitest';
import { generate, getAnySkill } from '../../catalog.ts';
import type { Block, Level, Question } from '../../types.ts';
import { algorithmique } from './algorithmique.ts';
import { fonctions } from './fonctions.ts';

const SKILLS = [...fonctions.skills, ...algorithmique.skills];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const draws = (id: string, level: Level): Question[] =>
  Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));

const value = (q: Question): number => {
  if (q.answer.kind === 'number') return q.answer.value.n / q.answer.value.d;
  if (q.answer.kind === 'choice') return Number(q.answer.options[q.answer.correct]!.replace(/[^\d-]/g, ''));
  throw new Error(`Réponse inattendue : ${q.prompt}`);
};
const integers = (text: string) => [...text.matchAll(/\d+/g)].map((m) => Number(m[0]));

/** Calcul d'une somme de produits avec parenthèses (descente récursive). */
function compute(source: string): number {
  const tokens = source.match(/\d+|[-+*()]/g) ?? [];
  let at = 0;
  const factor = (): number => {
    const token = tokens[at++];
    if (token === '-') return -factor();
    if (token !== '(') return Number(token);
    const inner = sum();
    at++;
    return inner;
  };
  const product = (): number => {
    let v = factor();
    while (tokens[at] === '*') {
      at++;
      v *= factor();
    }
    return v;
  };
  const sum = (): number => {
    let v = product();
    while (tokens[at] === '+' || tokens[at] === '-') v = tokens[at++] === '+' ? v + product() : v - product();
    return v;
  };
  return sum();
}

/** Exécute un programme par blocs : le lutin dit la valeur d'une expression de sommes et de produits. */
function run(program: readonly Block[]): number {
  const vars = new Map<string, number>();
  let answer = 0;
  let said = NaN;
  const evaluate = (expr: string): number => {
    let js = expr
      .replace(/réponse/g, String(answer))
      .replace(/×/g, '*')
      .replace(/−/g, '-');
    for (const [name, v] of vars) js = js.replace(new RegExp(`(?<![\\p{L}])${name}(?![\\p{L}])`, 'gu'), `(${v})`);
    expect(js).toMatch(/^[\d\s+\-*()]+$/);
    return compute(js);
  };
  const exec = (blocks: readonly Block[]) => {
    for (const b of blocks) {
      if (b.op === 'ask') answer = b.answer;
      else if (b.op === 'set') vars.set(b.variable, evaluate(b.expr));
      else if (b.op === 'change') vars.set(b.variable, (vars.get(b.variable) ?? 0) + evaluate(b.by));
      else if (b.op === 'say') said = evaluate(b.expr);
      else if (b.op === 'repeat') for (let i = 0; i < b.times; i++) exec(b.body);
      else throw new Error('Bloc inattendu');
    }
  };
  exec(program);
  return said;
}

describe('lot ma-5e-n08', () => {
  it('4 notions à 5 niveaux, sourcées, avec un sens et une version relevée', () => {
    expect(SKILLS.map((s) => s.id)).toEqual([
      'm5-fonctions-formule',
      'm5-fonctions-graphique',
      'm5-blocs-valeur',
      'm5-blocs-boucle',
    ]);
    for (const s of SKILLS) {
      expect(s.levels, s.id).toBe(5);
      expect(s.version, s.id).toBe(2);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      expect(getAnySkill(s.id)?.lesson.sources, s.id).toContain('maths-cycle4-2026');
    }
  });

  it('les niveaux 1 à 5 donnent des énoncés différents', () => {
    for (const s of SKILLS) {
      const sets = LEVELS.map(
        (l) =>
          new Set(
            draws(s.id, l).map((q) =>
              JSON.stringify([
                q.prompt,
                q.figure,
                q.answer.kind === 'choice' ? q.answer.options.length : q.answer.kind,
              ]).replace(/\d+/g, '#'),
            ),
          ),
      );
      for (const l of LEVELS.slice(1)) expect(sets[l - 1], `${s.id} ${l}`).not.toEqual(sets[l - 2]);
    }
  });
});

describe('fonctions 5e : réponses recalculées', () => {
  it('formule : la valeur est refaite à partir de la formule écrite', () => {
    for (const level of [2, 3, 5] as const) {
      for (const q of draws('m5-fonctions-formule', level)) {
        if (level === 5) {
          const [a, b, c, n] = integers(q.prompt.slice(q.prompt.indexOf('offre A'))) as [
            number,
            number,
            number,
            number,
          ];
          // « offre A, P = a × n + b ; offre B, P = c × n » : les entiers lus sont a, b, c puis n
          expect(Math.abs(a * n + b - c * n), q.prompt).toBe(value(q));
        } else if (level === 2) {
          const [a, b, n] = integers(q.prompt.slice(q.prompt.indexOf('P ='))) as [number, number, number];
          expect(a * n + b, q.prompt).toBe(value(q));
        } else {
          const formula = /([A-Za-z]) = ([^.]*?)\. Calcule la valeur pour ([A-Za-z]) = (\d+)/.exec(q.prompt)!;
          const x = Number(formula[4]);
          const rhs = formula[2]!
            .replace(/(\w)\^2/g, '$1*$1')
            .replace(/×/g, '*')
            .replace(new RegExp(formula[3]!, 'g'), String(x));
          expect(compute(rhs), q.prompt).toBe(value(q));
        }
      }
    }
  });

  it('formule niveau 4 : prix = quantité × prix unitaire + montant fixe', () => {
    for (const q of draws('m5-fonctions-formule', 4)) {
      const [a, b, n] = integers(q.prompt) as [number, number, number];
      expect(a * n + b, q.prompt).toBe(value(q));
    }
  });

  it('graphique : lecture sur la figure', () => {
    for (const level of LEVELS) {
      for (const q of draws('m5-fonctions-graphique', level)) {
        if (q.figure?.kind !== 'chart') throw new Error('Graphique attendu');
        const { points } = q.figure;
        const ys = points.map((p) => p.y);
        const [first] = integers(q.prompt);
        if (level === 1 || level === 3) expect(points.find((p) => p.x === first)!.y, q.prompt).toBe(value(q));
        else if (level === 2) {
          const [, y] = [0, integers(q.prompt.replace(/Choisis.*/, ''))[0]!];
          expect(points.find((p) => p.x === value(q))!.y, q.prompt).toBe(y);
        } else if (level === 4) {
          const wanted = /(plus (élevée|haut)|plus de visiteurs|le plus élevé)/.test(q.prompt);
          const best = wanted ? Math.max(...ys) : Math.min(...ys);
          expect(points.find((p) => p.y === best)!.x, q.prompt).toBe(value(q));
        } else expect(Math.max(...ys) - Math.min(...ys), q.prompt).toBe(value(q));
      }
    }
  });
});

describe('programmation 5e : programmes exécutés', () => {
  it.each(['m5-blocs-valeur', 'm5-blocs-boucle'])('%s : le lutin dit la réponse attendue', (id) => {
    for (const level of LEVELS) {
      for (const q of draws(id, level)) {
        if (q.figure?.kind !== 'blocks') throw new Error('Programme attendu');
        expect(run(q.figure.program), q.prompt).toBe(value(q));
      }
    }
  });
});
