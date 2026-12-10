import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { generate } from '../../catalog.ts';
import { sensIssues } from '../../sens.ts';
import { validateVariants } from '../../validate.ts';
import type { Level } from '../../types.ts';
import { FAITS_MOUVEMENT_SIGNAUX } from './donnees-mouvement-signaux.ts';
import { ST_CHAPTERS } from './index.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const chapitre = ST_CHAPTERS.find((c) => c.id === 'pcm1-mouvement-signaux');
const notions = chapitre?.skills ?? [];
const IDS = ['pcm1-mesurer-deplacement', 'pcm1-materiaux-lumiere', 'pcm1-ombres', 'pcm1-phases-lune'] as const;

describe('lot « Mouvements, lumière et ombres » (CM1, st-cm1-07)', () => {
  it('un chapitre CM1 de physique-chimie avec les quatre notions du lot, à 5 niveaux, sourcées et avec un sens', () => {
    expect(chapitre?.grade).toBe('cm1');
    expect(chapitre?.domain).toBe('physique-chimie');
    expect(notions.map((s) => s.id)).toEqual([...IDS]);
    for (const s of notions) {
      expect(s.levels, s.id).toBe(5);
      expect(s.lesson.source, s.id).toContain('«');
      for (const id of s.lesson.sources ?? [])
        expect(
          FAITS_MOUVEMENT_SIGNAUX.some((f) => f.source === id),
          `${s.id} ${id}`,
        ).toBe(true);
      expect(sensIssues(s), s.id).toEqual([]);
      expect(s.sens?.length, s.id).toBeGreaterThanOrEqual(1);
    }
  });

  it('500 graines par niveau : questions valides, niveaux distincts, au moins deux pièges par notion', () => {
    for (const s of notions) {
      const parNiveau = LEVELS.map((l) => Array.from({ length: 500 }, (_, seed) => generate(s.id, l, seed)));
      for (const qs of parNiveau) expect(validateVariants(qs), s.id).toEqual([]);
      expect(new Set(parNiveau.map((qs) => qs.map((q) => q.prompt).join('|'))).size, s.id).toBe(5);
      expect(Math.max(...parNiveau.flat().map((q) => q.traps.length)), s.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('mesures : les réponses numériques sont des entiers positifs dans la bonne unité', () => {
    for (let seed = 0; seed < 300; seed++) {
      for (const level of [2, 3, 4, 5] as const) {
        const q = generate('pcm1-mesurer-deplacement', level, seed);
        if (q.answer.kind !== 'number') continue;
        expect(q.answer.value.d, q.prompt).toBe(1);
        expect(q.answer.value.n, q.prompt).toBeGreaterThan(0);
        expect(['m', 'cm', 'mm', 'min', 's'], q.prompt).toContain(q.answer.unit);
      }
    }
  });

  it('l’ordre des phases de la Lune a une seule solution', () => {
    for (let seed = 0; seed < 200; seed++) {
      const q = generate('pcm1-phases-lune', 3, seed);
      if (q.answer.kind !== 'order') continue;
      expect(new Set(q.answer.items.map((x) => x.toLowerCase())).size).toBe(4);
      const [c0, , c2] = q.answer.correct;
      expect([...q.answer.correct].sort((a, b) => a - b)).toEqual([0, 1, 2, 3]);
      expect(q.answer.items[c0!]).toBe('nouvelle lune');
      expect(q.answer.items[c2!]).toBe('pleine lune');
    }
  });

  it('les variantes d’écriture des saisies sont acceptées (casse, apostrophes, article)', () => {
    const tous = ([4, 5] as const).flatMap((l) =>
      Array.from({ length: 300 }, (_, seed) => generate('pcm1-ombres', l, seed)),
    );
    const portee = tous.find((q) => q.answer.kind === 'text' && q.answer.accepted.includes('ombre portée'));
    expect(portee).toBeDefined();
    for (const texte of ['OMBRE PORTÉE', 'Ombre portée', 'l’ombre portée', 'une ombre portée'])
      expect(check(portee!, { kind: 'text', text: texte }).correct, texte).toBe(true);
    const phases = ([5] as const).flatMap((l) =>
      Array.from({ length: 300 }, (_, seed) => generate('pcm1-phases-lune', l, seed)),
    );
    const pleine = phases.find((q) => q.answer.kind === 'text' && q.answer.accepted.includes('pleine lune'));
    expect(pleine).toBeDefined();
    for (const texte of ['PLEINE LUNE', 'Pleine Lune', 'la pleine lune', 'une pleine Lune'])
      expect(check(pleine!, { kind: 'text', text: texte }).correct, texte).toBe(true);
  });

  it('matériaux : chaque question de classement a exactement une bonne sorte parmi les trois', () => {
    for (let seed = 0; seed < 300; seed++) {
      const q = generate('pcm1-materiaux-lumiere', 1, seed);
      if (q.answer.kind !== 'choice') continue;
      const options = q.answer.options.map((x) => x.toLowerCase());
      for (const sorte of ['transparent', 'translucide', 'opaque'])
        expect(options.filter((x) => x.includes(sorte)).length, q.prompt).toBe(1);
      expect(['transparent', 'translucide', 'opaque']).toContain(options[q.answer.correct]);
    }
  });
});
