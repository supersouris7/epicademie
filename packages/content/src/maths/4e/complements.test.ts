import { describe, expect, it } from 'vitest';
import { generate } from '../../catalog.ts';
import type { Level, Question } from '../../types.ts';

/** Lot ma-4e-audit : contrôles des tableaux, figures et QCM signalés en relecture. */
const questions = (id: string, level: Level) => Array.from({ length: 200 }, (_, i) => generate(id, level, i + 1));
const options = (q: Question) => (q.answer.kind === 'choice' ? q.answer.options : []);
const good = (q: Question) => (q.answer.kind === 'choice' ? q.answer.options[q.answer.correct] : undefined);
const numbers = (text: string) => (text.match(/\d+/g) ?? []).map(Number);

describe('m4-equation-tableur', () => {
  it('N3 : colonnes consécutives et solution présente dans le tableau', () => {
    for (const q of questions('m4-equation-tableur', 3)) {
      if (q.figure?.kind !== 'table' || q.answer.kind !== 'number') throw new Error('format inattendu');
      const [xs, left, right] = q.figure.rows.map((row) => row.slice(1).map((cell) => Number(cell)));
      xs!.forEach((x, i) => expect(x).toBe(xs![0]! + i));
      const column = xs!.indexOf(q.answer.value.n / q.answer.value.d);
      expect(column).toBeGreaterThanOrEqual(0);
      expect(left![column]).toBe(right![column]);
    }
  });
});

describe('m4-representations-solides', () => {
  it('N1 : le pavé droit n’est jamais proposé comme faux pour un cube', () => {
    for (const q of questions('m4-representations-solides', 1))
      if (good(q) === 'un cube') expect(options(q)).not.toContain('un pavé droit');
  });

  it('N2 : le piège « 2 × n » nomme les sommets du prisme et les arêtes de la pyramide', () => {
    for (const q of questions('m4-representations-solides', 2)) {
      const text = q.traps.map((t) => t.why).join(' ');
      if (!text.includes('C’est son nombre')) continue;
      expect(text).toContain(q.prompt.includes('prisme') ? 'nombre de sommets' : 'nombre d’arêtes');
    }
  });

  it('N3 : pas de « une seule base » pour une pyramide', () => {
    for (const q of questions('m4-representations-solides', 3))
      if (q.prompt.includes('pyramide')) expect(q.traps.map((t) => t.why).join(' ')).not.toContain('une seule base');
  });

  it('N5 : la pyramide se ferme (hauteur des triangles > moitié du côté)', () => {
    for (const q of questions('m4-representations-solides', 5)) {
      const [side, , , height] = numbers(q.prompt);
      expect(height).toBeGreaterThan(side! / 2);
    }
  });
});

describe('m4-ratio', () => {
  it('N4 : la bonne réponse change de place et les deux mélanges diffèrent', () => {
    const places = new Set<number>();
    for (const q of questions('m4-ratio', 4)) {
      if (q.answer.kind !== 'choice') throw new Error('format inattendu');
      places.add(q.answer.correct);
      const [, a1, b1, , a2, b2] = numbers(q.prompt);
      expect([a1, b1]).not.toEqual([a2, b2]);
      const gap = a2! * b1! - a1! * b2!;
      expect(good(q)).toBe(gap > 0 ? 'Le mélange 2' : gap < 0 ? 'Le mélange 1' : 'Autant dans les deux');
    }
    expect(places.size).toBe(3);
  });

  it('N5 : mélanges neutres, sans fausse recette', () => {
    for (const q of questions('m4-ratio', 5))
      expect(q.prompt).toMatch(/^On prépare (une peinture|un sachet de perles|un terreau) :/);
  });
});
