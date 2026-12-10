import { describe, expect, it } from 'vitest';
import { generate } from '../../catalog.ts';
import { glossaryIssues, sourceIssues } from '../../couverture.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import { FAITS_NUTRITION } from './donnees-nutrition.ts';
import { SVT_CHAPTERS } from './index.ts';

const chapitre = SVT_CHAPTERS.find((c) => c.id === 'v5-nutrition')!;

describe('sciences 5e, SVT : nutrition des êtres vivants', () => {
  it('chaque fait a un identifiant unique, une source du registre et une citation non vide', () => {
    expect(new Set(FAITS_NUTRITION.map((f) => f.id)).size).toBe(FAITS_NUTRITION.length);
    for (const f of FAITS_NUTRITION) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(5);
    }
  });

  it('le chapitre porte les quatre notions du lot, à 5 niveaux, sourcées et avec les termes définis', () => {
    expect(chapitre.grade).toBe('5e');
    expect(chapitre.domain).toBe('svt');
    expect(chapitre.skills.map((s) => s.id)).toEqual([
      'v5-besoins-vegetaux',
      'v5-respiration-etres-vivants',
      'v5-ecosystemes',
      'v5-biodiversite',
    ]);
    for (const skill of chapitre.skills) {
      expect(skill.levels, skill.id).toBe(5);
      expect(sourceIssues(skill), skill.id).toEqual([]);
      expect(glossaryIssues({ skill, chapter: chapitre }), skill.id).toEqual([]);
      for (const id of skill.lesson.sources ?? [])
        expect(
          FAITS_NUTRITION.some((f) => f.source === id),
          `${skill.id} ${id}`,
        ).toBe(true);
    }
  });

  it('chaque notion a au moins deux erreurs expliquées et le niveau 5 porte un document', () => {
    for (const skill of chapitre.skills)
      for (let seed = 1; seed <= 20; seed++) {
        expect(generate(skill.id, 1, seed).traps.length, skill.id).toBeGreaterThanOrEqual(2);
        expect(generate(skill.id, 5, seed).figure?.kind, skill.id).toBe('document');
      }
  });
});

describe('sciences 5e, SVT : repasse de la nutrition des êtres vivants', () => {
  it('le détecteur de lisibilité ne relève rien', () => {
    for (const skill of chapitre.skills) expect(analyzeSkill(skill, chapitre).counts, skill.id).toEqual({});
  });

  it('chaque explication finit par la réponse en gras', () => {
    for (const skill of chapitre.skills)
      for (const level of [1, 2, 3, 4, 5] as const)
        for (let seed = 1; seed <= 30; seed++)
          expect(generate(skill.id, level, seed).steps.at(-1), skill.id).toMatch(/\*\*.+\*\*/);
  });

  it('chaque notion a un sens, appuyé sur un fait cité', () => {
    for (const skill of chapitre.skills) {
      expect(sensIssues(skill), skill.id).toEqual([]);
      expect(skill.sens?.length, skill.id).toBeGreaterThan(0);
      for (const s of skill.sens ?? [])
        expect(
          FAITS_NUTRITION.some((f) => f.source === s.source && f.citation === s.citation),
          skill.id,
        ).toBe(true);
    }
  });
});
