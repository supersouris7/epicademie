import { describe, expect, it } from 'vitest';
import { check } from '../../check.ts';
import { generate } from '../../catalog.ts';
import { sensIssues } from '../../sens.ts';
import { validateVariants } from '../../validate.ts';
import type { Level } from '../../types.ts';
import { FAITS_SYSTEME_SOLAIRE } from './donnees-systeme-solaire.ts';
import { ST_CHAPTERS } from './index.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const chapitre = ST_CHAPTERS.find((c) => c.id === 'vcm1-systeme-solaire');
const notions = chapitre?.skills ?? [];
const IDS = ['vcm1-systeme-solaire', 'vcm1-jour-nuit', 'vcm1-saisons', 'vcm1-lune'] as const;

describe('lot « La Terre dans le système solaire » (CM1, st-cm1-05)', () => {
  it('un chapitre CM1 avec les quatre notions du lot, à 5 niveaux, sourcées et avec un sens', () => {
    expect(chapitre?.grade).toBe('cm1');
    expect(chapitre?.domain).toBe('svt');
    expect(notions.map((s) => s.id)).toEqual([...IDS]);
    for (const s of notions) {
      expect(s.levels, s.id).toBe(5);
      expect(s.lesson.source, s.id).toContain('«');
      for (const id of s.lesson.sources ?? [])
        expect(
          FAITS_SYSTEME_SOLAIRE.some((f) => f.source === id),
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

  it('l’ordre des phases de la Lune a une seule solution', () => {
    for (let seed = 0; seed < 200; seed++) {
      const q = generate('vcm1-lune', 3, seed);
      if (q.answer.kind !== 'order') continue;
      expect(new Set(q.answer.items.map((x) => x.toLowerCase())).size).toBe(4);
      const [c0, , c2] = q.answer.correct;
      expect([...q.answer.correct].sort((a, b) => a - b)).toEqual([0, 1, 2, 3]);
      expect(q.answer.items[c0!]).toBe('nouvelle lune');
      expect(q.answer.items[c2!]).toBe('pleine lune');
    }
  });

  it('les variantes d’écriture des saisies sont acceptées (casse, accents, apostrophes)', () => {
    const tous = ([4, 5] as const).flatMap((l) =>
      Array.from({ length: 300 }, (_, seed) => generate('vcm1-lune', l, seed)),
    );
    const pleine = tous.find((q) => q.answer.kind === 'text' && q.answer.accepted.includes('pleine lune'));
    expect(pleine).toBeDefined();
    for (const texte of ['PLEINE LUNE', 'Pleine Lune', 'la pleine lune', 'la pleine Lune'])
      expect(check(pleine!, { kind: 'text', text: texte }).correct, texte).toBe(true);
    const ete = Array.from({ length: 300 }, (_, seed) => generate('vcm1-saisons', 4, seed)).find(
      (q) => q.answer.kind === 'text' && q.answer.accepted.includes('été'),
    );
    expect(ete).toBeDefined();
    for (const texte of ['Été', 'ETE', 'en été', 'l’été'])
      expect(check(ete!, { kind: 'text', text: texte }).correct, texte).toBe(true);
  });

  it('texte à trous du système solaire : trois trous, options distinctes, une seule combinaison juste', () => {
    for (let seed = 0; seed < 200; seed++) {
      const q = generate('vcm1-systeme-solaire', 3, seed);
      if (q.answer.kind !== 'cloze') continue;
      expect(q.answer.blanks).toHaveLength(3);
      for (const b of q.answer.blanks) {
        expect(b.mode).toBe('list');
        if (b.mode === 'list') expect(new Set(b.options).size).toBe(3);
      }
      const reponse = q.answer.blanks.map((b) => (b.mode === 'list' ? b.options[b.correct] : ''));
      expect(reponse).toEqual(['étoile', 'planète', 'satellite']);
    }
  });
});
