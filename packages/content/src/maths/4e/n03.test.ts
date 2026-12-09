import { describe, expect, it } from 'vitest';
import { generate } from '../../catalog.ts';
import type { Level, Question } from '../../types.ts';
import { conservation, demiTour, translation } from './n03-transformations.ts';
import { reconnaitre, volumeCone, volumePyramide, volumesUsuels } from './n03-espace.ts';

/** Lot ma-4e-n03 : réponses recalculées à partir de l'énoncé, indépendamment des générateurs. */
const draws = (id: string, level: Level): Question[] =>
  Array.from({ length: 150 }, (_, i) => generate(id, level, i + 1));
const value = (q: Question): number => {
  if (q.answer.kind !== 'number') throw new Error(`Réponse inattendue : ${q.prompt}`);
  return q.answer.value.n / q.answer.value.d;
};
const signed = (text: string) => Number(text.replace('−', '-'));
const points = (text: string) =>
  [...text.matchAll(/\((−?\d+) ; (−?\d+)\)/g)].map((m) => ({ x: signed(m[1]!), y: signed(m[2]!) }));
const axis = (q: Question) => (q.prompt.includes('l’abscisse') ? 'x' : 'y');
const integers = (text: string) => [...text.matchAll(/\d+/g)].map((m) => Number(m[0]));

describe('lot ma-4e-n03 : notions à 5 niveaux', () => {
  it('sept notions, cinq niveaux, version 2, un sens chacune', () => {
    for (const s of [demiTour, translation, conservation, reconnaitre, volumePyramide, volumeCone, volumesUsuels]) {
      expect(s.levels).toBe(5);
      expect(s.version).toBe(2);
      expect(s.sens?.length).toBeGreaterThan(0);
    }
  });
});

describe('m4-demi-tour', () => {
  it('N3 : O est le milieu de [AA′]', () => {
    for (const q of draws('m4-demi-tour', 3)) {
      if (q.figure?.kind !== 'grid' || q.answer.kind !== 'point') throw new Error('format inattendu');
      const a = q.figure.points.find((p) => p.name === 'A')!;
      const o = q.figure.points.find((p) => p.name === 'O')!;
      expect(a.x + q.answer.x).toBe(2 * o.x);
      expect(a.y + q.answer.y).toBe(2 * o.y);
    }
  });

  it('N1 : la bonne lettre est le symétrique, les autres sont des symétriques axiaux', () => {
    for (const q of draws('m4-demi-tour', 1)) {
      if (q.figure?.kind !== 'grid' || q.answer.kind !== 'choice') throw new Error('format inattendu');
      const a = q.figure.points.find((p) => p.name === 'A')!;
      const o = q.figure.points.find((p) => p.name === 'O')!;
      const name = q.answer.options[q.answer.correct]!;
      const p = q.figure.points.find((m) => m.name === name)!;
      expect(a.x + p.x).toBe(2 * o.x);
      expect(a.y + p.y).toBe(2 * o.y);
    }
  });

  it('N2 : la proposition juste a pour milieu O', () => {
    for (const q of draws('m4-demi-tour', 2)) {
      if (q.answer.kind !== 'choice') throw new Error('format inattendu');
      const [a, o] = points(q.prompt);
      const [p] = points(q.answer.options[q.answer.correct]!);
      expect(a!.x + p!.x).toBe(2 * o!.x);
      expect(a!.y + p!.y).toBe(2 * o!.y);
    }
  });

  it('N4 : coordonnée de A′ ; N5 : coordonnée de O', () => {
    for (const q of draws('m4-demi-tour', 4)) {
      const [o, a] = points(q.prompt);
      const k = axis(q);
      expect(value(q)).toBe(2 * o![k] - a![k]);
    }
    for (const q of draws('m4-demi-tour', 5)) {
      const [a, img] = points(q.prompt);
      const k = axis(q);
      expect(value(q) * 2).toBe(a![k] + img![k]);
    }
  });
});

describe('m4-translation', () => {
  it('N3 : M′ = M + (B − A)', () => {
    for (const q of draws('m4-translation', 3)) {
      if (q.figure?.kind !== 'grid' || q.answer.kind !== 'point') throw new Error('format inattendu');
      const at = (n: string) => q.figure!.kind === 'grid' && q.figure.points.find((p) => p.name === n)!;
      const [a, b, m] = [at('A'), at('B'), at('M')] as { x: number; y: number }[];
      expect(q.answer.x).toBe(m!.x + b!.x - a!.x);
      expect(q.answer.y).toBe(m!.y + b!.y - a!.y);
    }
  });

  it('N2 : la proposition juste est M + (B − A)', () => {
    for (const q of draws('m4-translation', 2)) {
      if (q.answer.kind !== 'choice') throw new Error('format inattendu');
      const [a, b, m] = points(q.prompt);
      const [p] = points(q.answer.options[q.answer.correct]!);
      expect(p).toEqual({ x: m!.x + b!.x - a!.x, y: m!.y + b!.y - a!.y });
    }
  });

  it('N4 et N5 : coordonnée de l’image, une ou plusieurs fois', () => {
    for (const q of draws('m4-translation', 4)) {
      const [a, b, m] = points(q.prompt);
      const k = axis(q);
      expect(value(q)).toBe(m![k] + b![k] - a![k]);
    }
    for (const q of draws('m4-translation', 5)) {
      const [a, b, m] = points(q.prompt);
      const k = axis(q);
      const times = Number(/(\d) fois/.exec(q.prompt)![1]);
      expect(value(q)).toBe(m![k] + times * (b![k] - a![k]));
    }
  });
});

describe('m4-conservation', () => {
  it('N3 : la mesure de l’image est celle de la figure', () => {
    for (const q of draws('m4-conservation', 3)) expect(value(q)).toBe(integers(q.prompt)[0]);
  });

  it('N4 : périmètre, troisième angle ou aire recalculés', () => {
    for (const q of draws('m4-conservation', 4)) {
      const n = integers(q.prompt);
      if (q.prompt.includes('périmètre')) expect(value(q)).toBe(n[0]! + n[1]! + n[2]!);
      else if (q.prompt.includes('angle en C′')) expect(value(q)).toBe(180 - n[0]! - n[1]!);
      else expect(value(q)).toBe(n[0]! * n[1]!);
    }
  });

  it('N5 : ruban, aire ou périmètre du carreau final', () => {
    for (const q of draws('m4-conservation', 5)) {
      const n = integers(q.prompt);
      if (q.prompt.includes('ruban')) expect(value(q)).toBe(n[0]! * (n[1]! + n[2]! + n[3]!));
      else if (q.prompt.includes('l’aire')) expect(value(q)).toBe(n[0]! * n[1]!);
      else expect(value(q)).toBe(2 * (n[0]! + n[1]!));
    }
  });
});

describe('m4-pyramide-cone', () => {
  it('N3 : dénombrements d’une pyramide', () => {
    for (const q of draws('m4-pyramide-cone', 3)) {
      const n = integers(q.prompt)[0]!;
      const expected = q.prompt.includes('faces latérales')
        ? n
        : q.prompt.includes('faces en tout') || q.prompt.includes('sommets')
          ? n + 1
          : 2 * n;
      expect(value(q)).toBe(expected);
    }
  });

  it('N4 : nombre de côtés de la base retrouvé', () => {
    for (const q of draws('m4-pyramide-cone', 4)) {
      const x = integers(q.prompt)[0]!;
      expect(value(q)).toBe(q.prompt.includes('arêtes') ? x / 2 : x - 1);
    }
  });

  it('N5 : longueur totale des baguettes', () => {
    for (const q of draws('m4-pyramide-cone', 5)) {
      const [n, b, l] = integers(q.prompt) as [number, number, number];
      expect(value(q)).toBe(n * (b + l));
    }
  });
});

describe('volumes', () => {
  it('pyramide : N3 base carrée, N4 base triangulaire, N5 hauteur retrouvée', () => {
    for (const q of draws('m4-volume-pyramide', 3)) {
      const [c, h] = integers(q.prompt) as [number, number];
      expect(value(q)).toBe((c * c * h) / 3);
    }
    for (const q of draws('m4-volume-pyramide', 4)) {
      const [a, b, h] = integers(q.prompt) as [number, number, number];
      expect(value(q)).toBe((a * b * h) / 6);
      expect(Number.isInteger(value(q))).toBe(true);
    }
    for (const q of draws('m4-volume-pyramide', 5)) {
      const [c, v] = integers(q.prompt) as [number, number];
      expect((c * c * value(q)) / 3).toBe(v);
    }
  });

  it('cône : N3 rayon, N4 diamètre, N5 cylindre creusé (arrondis à l’unité)', () => {
    for (const q of draws('m4-volume-cone', 3)) {
      const [r, h] = integers(q.prompt) as [number, number];
      expect(Math.abs(value(q) - (Math.PI * r * r * h) / 3)).toBeLessThanOrEqual(0.5);
    }
    for (const q of draws('m4-volume-cone', 4)) {
      const [d, h] = integers(q.prompt) as [number, number];
      expect(Math.abs(value(q) - (Math.PI * (d / 2) ** 2 * h) / 3)).toBeLessThanOrEqual(0.5);
    }
    for (const q of draws('m4-volume-cone', 5)) {
      const [r, h] = integers(q.prompt) as [number, number];
      expect(Math.abs(value(q) - (2 * Math.PI * r * r * h) / 3)).toBeLessThanOrEqual(0.5);
    }
  });

  it('prisme et cylindre : N4 litres du pavé ou du cube, N5 bouteilles pleines', () => {
    for (const q of draws('m4-volumes-usuels', 4)) {
      const n = integers(q.prompt);
      const volume = q.prompt.includes('cube') ? n[0]! ** 3 : n[0]! * n[1]! * n[2]!;
      expect(value(q) * 1000).toBe(volume);
    }
    for (const q of draws('m4-volumes-usuels', 5)) {
      const [r, h] = integers(q.prompt) as [number, number];
      expect(value(q)).toBe(Math.floor((Math.PI * r * r * h) / 1.5));
    }
  });
});
