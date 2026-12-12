import { describe, expect, it } from 'vitest';
import { generate, getAnySkill } from '../../catalog.ts';
import type { Level, Question } from '../../types.ts';
import { espace } from './espace.ts';
import { thales } from './thales.ts';
import { trigonometrie } from './trigonometrie.ts';

/**
 * Lot ma-3e-n03 : les 9 notions des chapitres m3-thales, m3-trigonometrie et m3-espace passent
 * à 5 niveaux (identifiants conservés, version 2, sens et source du registre).
 */

const IDS = [
  'm3-thales-longueur',
  'm3-thales-papillon',
  'm3-thales-reciproque',
  'm3-trigo-choisir',
  'm3-trigo-longueur',
  'm3-trigo-angle',
  'm3-sphere',
  'm3-volume-boule',
  'm3-sections',
];
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const draws = (id: string, level: Level): Question[] =>
  Array.from({ length: 200 }, (_, seed) => generate(id, level, seed));
const value = (q: Question): number => {
  if (q.answer.kind === 'number') return q.answer.value.n / q.answer.value.d;
  throw new Error(`Réponse numérique attendue : ${q.prompt}`);
};
const good = (q: Question): string => {
  if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
  return q.answer.options[q.answer.correct]!;
};
/** Nombres (entiers ou décimaux français) d’un énoncé, dans l’ordre. */
const nums = (text: string): number[] =>
  [...text.replace(/−/g, '-').matchAll(/\d+(?:[.,]\d+)?/g)].map((m) => Number(m[0].replace(',', '.')));
const DEG = Math.PI / 180;

describe('lot ma-3e-n03', () => {
  it('9 notions à 5 niveaux, sourcées, avec un sens et une version relevée', () => {
    const skills = [...thales.skills, ...trigonometrie.skills, ...espace.skills].filter((s) => IDS.includes(s.id));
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
      const sets = LEVELS.map((l) => new Set(draws(id, l).map((q) => q.prompt)));
      for (const l of LEVELS.slice(1)) expect(sets[l - 1]!.size, `${id} ${l}`).toBeGreaterThanOrEqual(6);
      for (let l = 1; l < LEVELS.length; l++) expect(sets[l], `${id} niveau ${l + 1}`).not.toEqual(sets[l - 1]);
    }
  });

  it('au moins deux erreurs typiques expliquées par notion', () => {
    for (const id of IDS) {
      const whys = new Set(LEVELS.flatMap((l) => draws(id, l).flatMap((q) => q.traps.map((t) => t.why))));
      expect(whys.size, id).toBeGreaterThanOrEqual(2);
    }
  });
});

describe('thalès : réponses recalculées', () => {
  it('longueur : égalité (1), MN choisi (2), MN (3), BC (4), NC en contexte (5)', () => {
    for (const q of draws('m3-thales-longueur', 1)) expect(good(q), q.prompt).toBe('{AM/AB} = {MN/BC}');
    for (const q of draws('m3-thales-longueur', 2)) {
      const [am, ab, bc] = nums(q.prompt);
      expect(Number(good(q).replace(' cm', '')), q.prompt).toBe((bc! * am!) / ab!);
    }
    for (const level of [3, 5] as const) {
      for (const q of draws('m3-thales-longueur', level)) {
        const n = nums(q.prompt);
        if (level === 3) {
          const [am, ab, bc] = n;
          expect(value(q), q.prompt).toBe((bc! * am!) / ab!);
        } else {
          const [am, mb, an] = n;
          expect(value(q), q.prompt).toBe((an! * mb!) / am!);
        }
      }
    }
    for (const q of draws('m3-thales-longueur', 4)) {
      const [am, ab, mn] = nums(q.prompt);
      expect(value(q), q.prompt).toBe((mn! * ab!) / am!);
    }
  });

  it('papillon : égalité (1), NP choisi (2), NP (3), AB (4), largeur du bassin (5)', () => {
    for (const q of draws('m3-thales-papillon', 1)) expect(good(q), q.prompt).toBe('{MA/MN} = {AB/NP}');
    for (const level of [2, 3, 5] as const) {
      for (const q of draws('m3-thales-papillon', level)) {
        const [ma, mn, ab] = nums(q.prompt);
        const np = (ab! * mn!) / ma!;
        if (level === 2) expect(Number(good(q).replace(' cm', '')), q.prompt).toBe(np);
        else expect(value(q), q.prompt).toBe(np);
      }
    }
    for (const q of draws('m3-thales-papillon', 4)) {
      const [ma, mn, np] = nums(q.prompt);
      expect(value(q), q.prompt).toBe((np! * ma!) / mn!);
    }
  });

  it('réciproque : parallèles ou non (niveaux 1 à 5)', () => {
    for (const level of LEVELS) {
      for (const q of draws('m3-thales-reciproque', level)) {
        const n = nums(q.prompt);
        const [a, b, c, d] = level === 4 ? [n[0]!, n[0]! + n[1]!, n[2]!, n[3]!] : n;
        const parallel = Math.abs(a! * d! - b! * c!) < 1e-9;
        expect(good(q), q.prompt).toBe(parallel ? 'Oui' : 'Non');
      }
    }
  });
});

describe('trigonométrie : réponses recalculées', () => {
  it('choisir : rapport attendu (niveaux 1, 2, 5), associations (3), Pythagore (4)', () => {
    for (const q of draws('m3-trigo-choisir', 1)) {
      const known = q.prompt.includes('adjacent et l’hypoténuse')
        ? 'Le cosinus'
        : q.prompt.includes('opposé et l’hypoténuse')
          ? 'Le sinus'
          : 'La tangente';
      expect(good(q), q.prompt).toBe(known);
    }
    for (const q of draws('m3-trigo-choisir', 2)) {
      const expected = q.prompt.includes('hauteur atteinte')
        ? 'Le sinus'
        : q.prompt.includes('hauteur cherchée')
          ? 'La tangente'
          : 'Le cosinus';
      expect(good(q), q.prompt).toBe(expected);
    }
    for (const q of draws('m3-trigo-choisir', 3)) {
      if (q.answer.kind !== 'match') throw new Error('association attendue');
      q.answer.left.forEach((l, i) => {
        const expected = l.includes('opposé') ? (l.includes('adjacent') ? 'La tangente' : 'Le sinus') : 'Le cosinus';
        expect(q.answer.kind === 'match' && q.answer.right[q.answer.pairs[i]!], q.prompt).toBe(expected);
      });
    }
    for (const q of draws('m3-trigo-choisir', 4)) expect(good(q), q.prompt).toBe('Le théorème de Pythagore');
    for (const q of draws('m3-trigo-choisir', 5)) {
      expect(good(q), q.prompt).toBe(q.prompt.includes('calculer AB') ? 'Le cosinus' : 'Le sinus');
    }
  });

  it('longueur : AB (1), AC (2), côté avec l’hypoténuse (3), tangente (4), cerf-volant (5)', () => {
    for (const level of [1, 2] as const) {
      for (const q of draws('m3-trigo-longueur', level)) {
        const bc = nums(q.prompt)[0]!;
        expect(Number(good(q).replace(' cm', '')), q.prompt).toBe(bc / 2);
      }
    }
    for (const q of draws('m3-trigo-longueur', 3)) {
      const [bc, angle] = nums(q.prompt);
      const fn = q.prompt.includes('Calcule AB') ? Math.cos : Math.sin;
      expect(value(q), q.prompt).toBeCloseTo(Math.round(bc! * fn(angle! * DEG) * 10) / 10, 5);
    }
    for (const q of draws('m3-trigo-longueur', 4)) {
      const [ab, angle] = nums(q.prompt);
      expect(value(q), q.prompt).toBeCloseTo(Math.round(ab! * Math.tan(angle! * DEG) * 10) / 10, 5);
    }
    for (const q of draws('m3-trigo-longueur', 5)) {
      const [l, a] = nums(q.prompt);
      expect(value(q), q.prompt).toBeCloseTo(Math.round(l! * Math.sin(a! * DEG) * 10) / 10, 5);
    }
  });

  it('angle : valeurs remarquables (1, 2), arccos (3), arctan (4), rampe (5)', () => {
    for (const level of [1, 2] as const) {
      for (const q of draws('m3-trigo-angle', level)) {
        const m = /(cos|sin|tan)\([A-C]\) = ([\d,]+)/.exec(q.prompt)!;
        const angle = m[1] === 'cos' ? 60 : m[1] === 'sin' ? 30 : 45;
        expect(good(q), q.prompt).toBe(`${angle}°`);
      }
    }
    for (const q of draws('m3-trigo-angle', 3)) {
      const [ab, bc] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(Math.round((Math.acos(ab! / bc!) / DEG) * 1) / 1);
    }
    for (const q of draws('m3-trigo-angle', 4)) {
      const [ab, ac] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(Math.round(Math.atan(ac! / ab!) / DEG));
    }
    for (const q of draws('m3-trigo-angle', 5)) {
      const [h, d] = nums(q.prompt);
      expect(value(q), q.prompt).toBe(Math.round(Math.atan(h! / d!) / DEG));
    }
  });
});

describe('espace : réponses recalculées', () => {
  it('sphère : définition (1), rayon du grand cercle (2, 4), rayon (3), équateur (5)', () => {
    for (const q of draws('m3-sphere', 1)) expect(good(q), q.prompt).toBe('Une sphère');
    for (const level of [2, 4] as const) {
      for (const q of draws('m3-sphere', level)) {
        const rad = nums(q.prompt)[0]!;
        expect(good(q), q.prompt).toBe(level === 2 ? `${rad} cm` : `Un disque de rayon ${rad} cm`);
      }
    }
    for (const q of draws('m3-sphere', 3)) {
      const d = nums(q.prompt)[0]!;
      expect(value(q), q.prompt).toBe(d / 2);
    }
    for (const q of draws('m3-sphere', 5)) {
      const rad = nums(q.prompt)[0]!;
      expect(value(q), q.prompt).toBe(rad);
    }
  });

  it('volume : formule (1), volume choisi (2), volume (3, 4), diamètre (5)', () => {
    for (const q of draws('m3-volume-boule', 1)) expect(good(q), q.prompt).toBe('{4/3} × π × r^3');
    for (const q of draws('m3-volume-boule', 2)) {
      const rad = nums(q.prompt)[0]!;
      expect(nums(good(q))[0], q.prompt).toBe(Math.round((4 / 3) * Math.PI * rad ** 3));
    }
    for (const level of [3, 5] as const) {
      for (const q of draws('m3-volume-boule', level)) {
        const rad = level === 5 ? nums(q.prompt)[0]! / 2 : nums(q.prompt)[0]!;
        expect(value(q), q.prompt).toBe(Math.round((4 / 3) * Math.PI * rad ** 3));
      }
    }
    for (const q of draws('m3-volume-boule', 4)) {
      const m = /rayon de ([\d,]+) cm/.exec(q.prompt)!;
      const rad = Number(m[1]!.replace(',', '.'));
      expect(value(q), q.prompt).toBeCloseTo(Math.round((4 / 3) * Math.PI * rad ** 3 * 10) / 10, 5);
    }
  });

  it('sections : formes (1, 2, 3), associations (4), aire du disque (5)', () => {
    for (const q of draws('m3-sections', 1)) expect(good(q), q.prompt).toBe('Un rectangle');
    for (const level of [2, 3] as const)
      for (const q of draws('m3-sections', level)) expect(good(q), q.prompt).toBe('Un disque');
    for (const q of draws('m3-sections', 4)) {
      if (q.answer.kind !== 'match') throw new Error('association attendue');
      q.answer.left.forEach((l, i) => {
        const expected = l.includes('cube') ? 'carré' : l.includes('pavé') ? 'rectangle' : 'disque';
        const right = q.answer.kind === 'match' ? q.answer.right[q.answer.pairs[i]!]! : '';
        expect(right.toLowerCase(), q.prompt).toContain(expected);
      });
    }
    for (const q of draws('m3-sections', 5)) {
      const rad = nums(q.prompt)[0]!;
      expect(value(q), q.prompt).toBe(Math.round(Math.PI * rad * rad));
    }
  });
});
