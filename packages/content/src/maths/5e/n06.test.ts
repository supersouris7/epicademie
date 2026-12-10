import { describe, expect, it } from 'vitest';
import { generate } from '../../catalog.ts';
import type { Figure, Level, Question } from '../../types.ts';
import { angles } from './angles.ts';
import { parallelogrammes } from './parallelogrammes.ts';
import { triangles } from './triangles.ts';

/* Chaque réponse est refaite à partir de l'énoncé et de la figure, sans le générateur. */

const SKILLS = [...angles.skills, ...triangles.skills, ...parallelogrammes.skills];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const sample = (id: string, level: Level): Question[] =>
  Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));

/** Valeur d'une écriture française : « 12,5 cm^2 » → 12.5. */
const read = (text: string) =>
  Number(
    text
      .replace(/\s/g, '')
      .replace(',', '.')
      .replace(/[^\d.-]+.*$/, ''),
  );
const nums = (text: string) =>
  [...text.replace(/\^\d/g, '').matchAll(/\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));
const value = (q: Question): number => {
  if (q.answer.kind === 'number') return q.answer.value.n / q.answer.value.d;
  if (q.answer.kind === 'choice') return read(q.answer.options[q.answer.correct] ?? '');
  throw new Error(`Réponse inattendue : ${q.prompt}`);
};
const polygon = (q: Question) => {
  if (q.figure?.kind !== 'polygon') throw new Error('Polygone attendu');
  return q.figure;
};
/** Aire d'un polygone (formule des lacets). */
function shoelace(figure: Extract<Figure, { kind: 'polygon' }>): number {
  const v = figure.vertices;
  const twice = v.reduce((sum, p, i) => {
    const n = v[(i + 1) % v.length]!;
    return sum + p.x * n.y - n.x * p.y;
  }, 0);
  return Math.abs(twice) / 2;
}
const parallels = (q: Question) => {
  if (q.figure?.kind !== 'parallels') throw new Error('Parallèles attendues');
  return q.figure;
};
/** Mesure de l'angle à la position p, lue sur le tracé : largeur de son secteur (voir Parallels.tsx). */
const widthAt = (theta: number, p: number) => [theta, 180 - theta, theta, 180 - theta][p % 4]!;

describe('lot ma-5e-n06 : forme commune', () => {
  it('8 notions à 5 niveaux, sourcées, avec un sens et une version relevée', () => {
    expect(SKILLS).toHaveLength(8);
    for (const s of SKILLS) {
      expect(s.levels, s.id).toBe(5);
      expect(s.version, s.id).toBeGreaterThan(1);
      expect(s.lesson.sources, s.id).toContain('maths-cycle4-2026');
      expect(s.sens?.length, s.id).toBeGreaterThan(0);
    }
  });

  it('3 ou 4 bulles, la dernière en gras ; chaque niveau a son énoncé', () => {
    for (const s of SKILLS) {
      for (const level of LEVELS) {
        for (const q of sample(s.id, level)) {
          expect(q.steps.length, s.id).toBeGreaterThanOrEqual(3);
          expect(q.steps.length, s.id).toBeLessThanOrEqual(4);
          expect(q.steps.at(-1), s.id).toContain('**');
        }
      }
    }
  });
});

describe('angles : réponses refaites', () => {
  it('vocabulaire : niveaux 3 à 5', () => {
    for (const q of sample('m5-angles-vocab', 3)) {
      const [a] = nums(q.prompt);
      const same = q.prompt.includes('opposés par le sommet');
      const right = q.prompt.includes('angle droit');
      expect(value(q), q.prompt).toBe(same ? a! : right ? 90 - a! : 180 - a!);
    }
    for (const q of sample('m5-angles-vocab', 4)) {
      if (q.answer.kind !== 'number') continue;
      expect(value(q), q.prompt).toBe(180 - nums(q.prompt)[0]!);
    }
    for (const q of sample('m5-angles-vocab', 5)) {
      const [a] = nums(q.prompt);
      const obtus = 180 - a!;
      expect(value(q), q.prompt).toBe(q.prompt.includes('somme') ? 2 * obtus : obtus - a!);
    }
  });

  it('parallèles : angles lus sur le tracé (niveaux 3 et 4)', () => {
    for (const level of [3, 4] as const) {
      for (const q of sample('m5-angles-paralleles', level)) {
        const f = parallels(q);
        const [a, b] = f.marks;
        const given = widthAt(f.angle, a!.at);
        expect(a!.label, q.prompt).toBe(`${given}°`);
        const asked = widthAt(f.angle, b!.at);
        expect(value(q), q.prompt).toBe(asked);
      }
    }
  });

  it('parallèles : la réciproque compare bien les deux mesures (niveau 5)', () => {
    for (const q of sample('m5-angles-paralleles', 5)) {
      const [x, y] = nums(q.prompt.slice(q.prompt.indexOf('mesure deux')));
      if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
      expect(q.answer.options[q.answer.correct]?.startsWith(x === y ? 'Oui' : 'Non'), q.prompt).toBe(true);
    }
  });
});

describe('triangles : réponses refaites', () => {
  it('somme des angles : niveaux 1 et 3 depuis les étiquettes de la figure', () => {
    for (const level of [1, 3] as const) {
      for (const q of sample('m5-triangle-angles', level)) {
        const labels = polygon(q).angleLabels ?? [];
        const known = labels.filter((l) => l && l !== '?').map((l) => Number.parseInt(l!, 10));
        expect(known).toHaveLength(2);
        expect(value(q), q.prompt).toBe(180 - known[0]! - known[1]!);
      }
    }
  });

  it('somme des angles : triangle rectangle (niveau 2)', () => {
    for (const q of sample('m5-triangle-angles', 2)) expect(value(q), q.prompt).toBe(90 - nums(q.prompt)[0]!);
  });

  it('somme des angles : cas particuliers et angle extérieur (niveaux 4 et 5)', () => {
    for (const q of sample('m5-triangle-angles', 4)) {
      const p = q.prompt;
      const [m] = nums(p);
      if (p.includes('équilatéral')) expect(value(q), p).toBe(60);
      else if (p.includes('rectangle et isocèle')) expect(value(q), p).toBe(45);
      else if (p.includes('angle en A mesure')) expect(value(q), p).toBe((180 - m!) / 2);
      else if (p.includes('Calcule la mesure de l’angle en A')) expect(value(q), p).toBe(180 - 2 * m!);
      else expect(value(q), p).toBe(m);
    }
    for (const q of sample('m5-triangle-angles', 5)) {
      const p = q.prompt;
      const n = nums(p);
      if (p.includes('isocèle')) expect(value(q), p).toBe(180 - (180 - n[0]!) / 2);
      else expect(value(q), p).toBe(n[0]! + n[1]!);
    }
  });

  it('aire d’un triangle : lacets sur la figure (niveaux 1 à 4)', () => {
    for (const level of [1, 2, 3, 4] as const) {
      for (const q of sample('m5-triangle-aire', level))
        expect(value(q), q.prompt).toBeCloseTo(shoelace(polygon(q)), 9);
    }
  });

  it('aire d’un triangle : problèmes (niveau 5)', () => {
    for (const q of sample('m5-triangle-aire', 5)) {
      const p = q.prompt;
      const n = nums(p);
      if (p.includes('Calcule sa hauteur')) expect(value(q), p).toBe((2 * n[0]!) / n[1]!);
      else if (p.includes('cm et une hauteur')) expect(value(q), p).toBeCloseTo(((n[0]! / 100) * n[1]!) / 2, 9);
      else expect(value(q), p).toBeCloseTo((n[0]! * n[1]!) / 2, 9);
    }
  });

  it('droites remarquables : propriétés chiffrées (niveaux 3 à 5)', () => {
    for (const q of sample('m5-droites-remarquables', 3)) {
      if (q.answer.kind !== 'number') continue;
      const [n] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(q.prompt.includes('ABM') ? 2 * n! : n);
    }
    for (const q of sample('m5-droites-remarquables', 4)) {
      if (q.answer.kind !== 'number') continue;
      const p = q.prompt;
      const n = nums(p).at(-1)!;
      if (p.includes('AMB')) expect(value(q), p).toBe(90);
      else if (p.includes('Calcule BC')) expect(value(q), p).toBe(2 * n);
      else expect(value(q), p).toBe(n / 2);
    }
    for (const q of sample('m5-droites-remarquables', 5)) {
      if (q.answer.kind !== 'number') continue;
      const n = nums(q.prompt);
      expect(value(q), q.prompt).toBe((n[0]! * n[1]!) / 4);
    }
  });
});

describe('parallélogrammes : réponses refaites', () => {
  it('propriétés chiffrées (niveaux 3 et 5)', () => {
    for (const q of sample('m5-para-proprietes', 3)) {
      const p = q.prompt;
      const n = nums(p).at(-1)!;
      expect(value(q), p).toBe(p.includes('AC =') ? n / 2 : p.includes('BO =') ? 2 * n : n);
    }
    for (const q of sample('m5-para-proprietes', 5)) {
      const p = q.prompt;
      const n = nums(p);
      if (p.includes('périmètre') && p.includes('AB =')) expect(value(q), p).toBe(2 * (n[0]! + n[1]!));
      else if (p.includes('losange')) expect(value(q), p).toBe(4 * n[0]!);
      else expect(value(q), p).toBe(2 * n[0]!);
    }
  });

  it('aire : lacets sur la figure (niveaux 1 à 4)', () => {
    for (const level of [1, 2, 3, 4] as const) {
      for (const q of sample('m5-para-aire', level)) expect(value(q), q.prompt).toBeCloseTo(shoelace(polygon(q)), 9);
    }
  });

  it('aire : problèmes (niveau 5)', () => {
    for (const q of sample('m5-para-aire', 5)) {
      const p = q.prompt;
      const n = nums(p);
      if (p.includes('Calcule sa hauteur')) expect(value(q), p).toBe(n[0]! / n[1]!);
      else if (p.includes('panneau')) expect(value(q), p).toBe(n[0]! * n[1]! + n[2]! * n[3]!);
      else expect(value(q), p).toBeCloseTo((n[0]! / 100) * n[1]!, 9);
    }
  });

  it('conversions : puissances de dix depuis l’énoncé (niveaux 1 à 4)', () => {
    const rank = ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'];
    for (const level of [1, 2, 3, 4] as const) {
      for (const q of sample('m5-conversions-longueur-aire', level)) {
        const m = /([\d,]+) (\w+)(\^2)? = … (\w+)/.exec(q.prompt);
        expect(m, q.prompt).not.toBeNull();
        const steps = rank.indexOf(m![4]!) - rank.indexOf(m![2]!);
        const expected = Number(m![1]!.replace(',', '.')) * (m![3] ? 100 : 10) ** steps;
        expect(value(q), q.prompt).toBeCloseTo(expected, 9);
      }
    }
  });

  it('conversions : problèmes d’aire (niveau 5)', () => {
    for (const q of sample('m5-conversions-longueur-aire', 5)) {
      const n = nums(q.prompt);
      if (q.prompt.includes('dm^2')) expect(value(q), q.prompt).toBeCloseTo(n[0]! * n[1]! * 100, 6);
      else expect(value(q), q.prompt).toBeCloseTo(n[0]! * (n[1]! / 100), 9);
    }
  });
});
