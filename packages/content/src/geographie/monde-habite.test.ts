import { describe, expect, it } from 'vitest';
import { createRng } from '../rng.ts';
import { getSource } from '../sources.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { validateVariants } from '../validate.ts';
import { NOTIONS, SKILLS } from './monde-habite.ts';
import { PROGRAMME } from './kit.ts';

describe('géographie 6e — Le monde habité', () => {
  it('compte les quatre notions du lot, à 5 niveaux', () => {
    expect(NOTIONS.map((n) => n.id)).toEqual([
      'g6-repartition-population',
      'g6-foyers-peuplement',
      'g6-densite',
      'g6-vocabulaire-monde-habite',
    ]);
    for (const s of SKILLS) expect(s.levels).toBe(5);
  });

  it('génère des questions valides à chaque niveau, sources et glossaire complets', () => {
    for (const skill of SKILLS) {
      const levels = [1, 2, 3, 4, 5] as const;
      const questions = levels.flatMap((level) =>
        Array.from({ length: 40 }, (_, seed) => ({
          traps: [],
          targetSeconds: 20,
          ...skill.generate(createRng(seed), level),
          skillId: skill.id,
          level,
          seed,
        })),
      );
      expect(validateVariants(questions), skill.id).toEqual([]);
      expect(sourceIssues(skill), skill.id).toEqual([]);
      expect(glossaryIssues({ skill, chapter: { subject: 'geographie' } }), skill.id).toEqual([]);
      expect(skill.generate(createRng(1), 5).figure?.kind).toBe('document');
    }
  });

  it('pose des questions de carte sur les foyers de peuplement, sans en faire la seule forme', () => {
    const foyers = SKILLS.find((s) => s.id === 'g6-foyers-peuplement');
    const kinds = Array.from({ length: 40 }, (_, seed) => foyers?.generate(createRng(seed), 3).figure?.kind);
    expect(kinds).toContain('map');
    expect(kinds).toContain(undefined);
  });

  it('cite une source du registre et une citation non vide pour chaque fait', () => {
    for (const n of NOTIONS) {
      const all = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs)];
      for (const f of all) {
        expect(getSource(f.src ?? PROGRAMME), n.id).toBeDefined();
        expect(f.quote.trim().length, n.id).toBeGreaterThan(20);
        expect(f.explain.trim().length, n.id).toBeGreaterThan(0);
      }
    }
  });

  it('prévoit des erreurs typiques expliquées et assez de matière par niveau', () => {
    for (const n of NOTIONS) {
      expect(n.faits.length, n.id).toBeGreaterThanOrEqual(4);
      expect(n.paires3.length, n.id).toBe(3);
      expect(n.paires5.length, n.id).toBe(5);
      expect(n.libres.length, n.id).toBeGreaterThanOrEqual(3);
      expect(n.docs.length, n.id).toBeGreaterThanOrEqual(3);
      for (const f of n.faits) expect(f.wrong.length, n.id).toBeGreaterThanOrEqual(3);
      for (const l of n.libres) expect(l.traps.length, n.id).toBeGreaterThanOrEqual(2);
      for (const d of n.docs) for (const q of d.qs) expect(q.wrong.length, n.id).toBeGreaterThanOrEqual(2);
    }
  });

  it('explique chaque question en 3 bulles guidées et donne un sens sourcé à chaque notion', () => {
    for (const n of NOTIONS) {
      const all = [...n.faits, ...n.libres, ...n.docs.flatMap((d) => d.qs)];
      for (const f of all) expect(f.bulles, `${n.id} : ${f.q}`).toHaveLength(2);
      expect(n.guide, n.id).toBe(true);
      expect(n.sens?.length, n.id).toBeGreaterThan(0);
      for (const s of n.sens ?? []) {
        expect(s.text.length, n.id).toBeLessThanOrEqual(120);
        expect(getSource(s.source), n.id).toBeDefined();
        expect(s.citation.trim().length, n.id).toBeGreaterThan(20);
      }
    }
  });
});
