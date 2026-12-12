import { describe, expect, it } from 'vitest';
import { generate, getAnySkill } from '../../catalog.ts';
import type { Level, Question } from '../../types.ts';
import { probabilites } from './probabilites.ts';
import { statistiques } from './statistiques.ts';
import { vecteurs } from './vecteurs.ts';

/**
 * Lot ma-3e-n04 : les 9 notions des chapitres m3-vecteurs, m3-statistiques et m3-probabilites
 * passent à 5 niveaux (identifiants conservés, version 2, sens et source du registre).
 */

const IDS = [
  'm3-vecteur-image',
  'm3-vecteurs-egaux',
  'm3-chasles',
  'm3-effectifs-cumules',
  'm3-quartiles',
  'm3-interpreter-stats',
  'm3-proba-reunion',
  'm3-independantes',
  'm3-stabilisation',
];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const draws = (id: string, level: Level): Question[] =>
  Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));
const value = (q: Question): number => {
  if (q.answer.kind === 'number') return q.answer.value.n / q.answer.value.d;
  if (q.answer.kind === 'fraction') return q.answer.value.n / q.answer.value.d;
  throw new Error(`Réponse inattendue : ${q.prompt}`);
};
const point = (q: Question) => {
  if (q.answer.kind !== 'point') throw new Error(`Point attendu : ${q.prompt}`);
  return q.answer;
};
const good = (q: Question): string => {
  if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
  return q.answer.options[q.answer.correct]!;
};
const ints = (text: string) =>
  [...text.replace(/\^\d+/g, '').replace(/−/g, '-').matchAll(/-?\d+/g)].map((m) => Number(m[0]));

describe('lot ma-3e-n04', () => {
  it('9 notions à 5 niveaux, sourcées, avec un sens et une version relevée', () => {
    const skills = [...vecteurs.skills, ...statistiques.skills, ...probabilites.skills].filter((s) =>
      IDS.includes(s.id),
    );
    expect(skills.map((s) => s.id).sort()).toEqual([...IDS].sort());
    for (const s of skills) {
      expect(s.levels, s.id).toBe(5);
      expect(s.version, s.id).toBe(2);
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
      for (const sens of s.sens ?? []) {
        expect(sens.text.length, `${s.id} sens`).toBeLessThanOrEqual(120);
        expect(sens.citation.trim().length, `${s.id} sens`).toBeGreaterThan(0);
      }
      expect(getAnySkill(s.id)?.lesson.sources, s.id).toContain('cycle4-2020');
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

describe('vecteurs : réponses recalculées', () => {
  it('image de M (niveaux 1 à 5) : coordonnées de M + déplacement du vecteur', () => {
    for (const level of LEVELS) {
      for (const q of draws('m3-vecteur-image', level)) {
        const p = point(q);
        const fig = q.figure?.kind === 'grid' ? q.figure : undefined;
        expect(fig, q.prompt).toBeTruthy();
        const m = fig!.points[0]!;
        const texte = q.prompt.replace(/−/g, '-');
        const coords = /u (?:a pour coordonnées|=) \((-?\d+) ; (-?\d+)\)/.exec(texte);
        let dx: number;
        let dy: number;
        if (coords) {
          dx = Number(coords[1]);
          dy = Number(coords[2]);
        } else {
          const h = /de (\d+) carreaux? vers la (droite|gauche)/.exec(texte);
          const v = /de (\d+) carreaux? vers le (haut|bas)/.exec(texte);
          dx = h ? Number(h[1]) * (h[2] === 'gauche' ? -1 : 1) : 0;
          dy = v ? Number(v[1]) * (v[2] === 'bas' ? -1 : 1) : 0;
        }
        expect(p.x, q.prompt).toBe(m.x + dx);
        expect(p.y, q.prompt).toBe(m.y + dy);
      }
    }
  });

  it('chasles (niveaux 1 à 4) : la bonne proposition va du départ à l’arrivée', () => {
    for (const level of [1, 2, 3, 4] as const) {
      for (const q of draws('m3-chasles', level)) {
        const g = good(q);
        const vecs = [...q.prompt.matchAll(/→(\w)(\w)/g)].map((m) => [m[1], m[2]]);
        expect(vecs.length, q.prompt).toBeGreaterThanOrEqual(2);
        const depart = vecs[0]![0];
        const arrivee = vecs[vecs.length - 1]![1];
        expect(g, q.prompt).toBe(`→${depart}${arrivee}`);
      }
    }
  });

  it('chasles (niveau 5) : somme des coordonnées', () => {
    for (const q of draws('m3-chasles', 5)) {
      const [x1, y1, x2, y2] = ints(q.prompt);
      const sx = x1! + x2!;
      const sy = y1! + y2!;
      const label = (v: number) => (v < 0 ? `−${Math.abs(v)}` : String(v));
      expect(good(q), q.prompt).toBe(`(${label(sx)} ; ${label(sy)})`);
    }
  });
});

describe('statistiques : réponses recalculées', () => {
  it('effectifs cumulés (niveaux 2 à 4) : somme des effectifs jusqu’à la valeur', () => {
    for (const level of [2, 3, 4] as const) {
      for (const q of draws('m3-effectifs-cumules', level)) {
        const v = value(q);
        const fig = q.figure;
        const cols =
          fig?.kind === 'table'
            ? fig.rows[0]!.slice(1).map((label, i) => [Number(label), Number(fig.rows[1]![i + 1])] as const)
            : fig?.kind === 'bars'
              ? fig.bars.map((b) => [Number(b.label), b.value] as const)
              : null;
        expect(cols, q.prompt).toBeTruthy();
        const k = ints(q.prompt).at(-1)!;
        const jusqua = cols!.filter(([val]) => val <= k);
        expect(jusqua.length, q.prompt).toBeGreaterThan(0);
        expect(v, q.prompt).toBe(jusqua.reduce((a, [, eff]) => a + eff, 0));
      }
    }
  });

  it('effectifs cumulés (niveau 5) : différence de deux cumulés', () => {
    for (const q of draws('m3-effectifs-cumules', 5)) {
      const [, c1, , c2] = ints(q.prompt);
      expect(value(q), q.prompt).toBe(c2! - c1!);
    }
  });

  it('quartiles (niveaux 3 et 4) : valeur à la position arrondie au-dessus', () => {
    for (const level of [3, 4] as const) {
      for (const q of draws('m3-quartiles', level)) {
        const nums = ints(q.prompt);
        const n = nums[0]!;
        const vals = nums.slice(1);
        const which = q.prompt.includes('premier quartile') ? 'Q1' : 'Q3';
        const pos = Math.ceil((which === 'Q1' ? n : 3 * n) / 4);
        expect(vals).toHaveLength(n);
        expect(value(q), q.prompt).toBe(vals[pos - 1]!);
      }
    }
  });

  it('quartiles (niveau 5) : Q1 du tableau déplié', () => {
    for (const q of draws('m3-quartiles', 5)) {
      const fig = q.figure;
      expect(fig?.kind, q.prompt).toBe('table');
      if (fig?.kind !== 'table') continue;
      const notes = fig.rows[0]!.slice(1).map(Number);
      const eff = fig.rows[1]!.slice(1).map(Number);
      const n = eff.reduce((a, b) => a + b, 0);
      const vals = notes.flatMap((note, i) => Array.from({ length: eff[i]! }, () => note));
      const pos = Math.ceil(n / 4);
      expect(value(q), q.prompt).toBe(vals[pos - 1]!);
    }
  });

  it('boîte à moustaches (niveau 5) : écart interquartile Q3 − Q1', () => {
    for (const q of draws('m3-interpreter-stats', 5)) {
      const nums = ints(q.prompt.replace(/Q\d/g, ''));
      const [min, q1, , q3] = nums;
      expect(value(q), q.prompt).toBe(q3! - q1!);
      expect(min).toBeLessThan(q1!);
    }
  });
});

describe('probabilités : réponses recalculées', () => {
  /** Nombres de l'énoncé, décimales « 0,2 » comprises ; « {a/b} » → a ÷ b. */
  const decimaux = (text: string) =>
    [
      ...text
        .replace(/−/g, '-')
        .replace(/\{(\d+)\/(\d+)\}/g, (_, n: string, d: string) => String(Number(n) / Number(d)).replace('.', ','))
        .matchAll(/-?\d+(?:,\d+)?/g),
    ].map((m) => Number(m[0].replace(',', '.')));

  it('P(A ou B) (niveaux 2, 3 et 5) : formule de la réunion', () => {
    for (const level of [2, 3, 5] as const) {
      for (const q of draws('m3-proba-reunion', level)) {
        const nums = decimaux(q.prompt);
        if (level === 2) expect(value(q), q.prompt).toBeCloseTo(nums[0]! + nums[1]!, 10);
        else if (level === 3) expect(value(q), q.prompt).toBeCloseTo(nums[0]! + nums[1]! - nums[2]!, 10);
        else expect(value(q), q.prompt).toBeCloseTo(nums[1]! + nums[2]! - nums[0]!, 10);
      }
    }
  });

  it('P(A ou B) (niveau 4) : (foot + basket − les deux) ÷ effectif', () => {
    for (const q of draws('m3-proba-reunion', 4)) {
      const [n, f, b, both] = ints(q.prompt);
      expect(value(q), q.prompt).toBeCloseTo((f! + b! - both!) / n!, 10);
    }
  });

  it('indépendantes (niveau 4) : (rouges/total)² avec remise', () => {
    for (const q of draws('m3-independantes', 4)) {
      const [rouges, bleues] = ints(q.prompt);
      const total = rouges! + bleues!;
      expect(value(q), q.prompt).toBeCloseTo((rouges! / total) ** 2, 10);
    }
  });

  it('indépendantes (niveau 5) : p² pour deux succès', () => {
    for (const q of draws('m3-independantes', 5)) {
      const [a, b] = ints(q.prompt);
      expect(value(q), q.prompt).toBeCloseTo((a! / b!) ** 2, 10);
    }
  });

  it('stabilisation (niveaux 2, 3 et 5) : la fréquence observée k ÷ n', () => {
    const motifs: Record<number, RegExp> = {
      2: /lancé (\d+) fois : le \d+ sort (\d+) fois/,
      3: /lancée (\d+) fois tombe (\d+) fois/,
      5: /Sur (\d+) naissances, (\d+) sont/,
    };
    for (const level of [2, 3, 5] as const) {
      for (const q of draws('m3-stabilisation', level)) {
        const m = motifs[level]!.exec(q.prompt)!;
        expect(m, q.prompt).toBeTruthy();
        expect(value(q), q.prompt).toBeCloseTo(Number(m[2]) / Number(m[1]), 10);
      }
    }
  });
});
