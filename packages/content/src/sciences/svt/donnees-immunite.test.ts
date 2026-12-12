import { describe, expect, it } from 'vitest';
import { generate } from '../../catalog.ts';
import { glossaryIssues, sourceIssues } from '../../couverture.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import type { Level } from '../../types.ts';
import { FAITS_IMMUNITE } from './donnees-immunite.ts';
import { SVT_CHAPTERS } from './index.ts';

const chapitre = SVT_CHAPTERS.find((c) => c.id === 'v3-immunite');
const NIVEAUX: readonly Level[] = [1, 2, 3, 4, 5];
const GRAINES = Array.from({ length: 60 }, (_, i) => i + 1);

describe('sciences 3e, SVT : immunité', () => {
  it('chaque fait a un identifiant unique, une source du registre et une citation non vide', () => {
    expect(new Set(FAITS_IMMUNITE.map((f) => f.id)).size).toBe(FAITS_IMMUNITE.length);
    for (const f of FAITS_IMMUNITE) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(5);
    }
  });

  it('chaque notion a au moins deux phrases « sens » sourcées, de moins de 120 caractères', () => {
    for (const skill of chapitre?.skills ?? []) {
      expect(skill.sens?.length, skill.id).toBeGreaterThanOrEqual(2);
      expect(sensIssues(skill), skill.id).toEqual([]);
      for (const s of skill.sens ?? [])
        expect(
          FAITS_IMMUNITE.some((f) => f.source === s.source && f.citation === s.citation),
          `${skill.id} : ${s.text}`,
        ).toBe(true);
    }
  });

  it('le chapitre porte les quatre notions du lot, à 5 niveaux, sourcées et avec les termes définis', () => {
    if (!chapitre) throw new Error('chapitre v3-immunite absent');
    expect(chapitre.grade).toBe('3e');
    expect(chapitre.domain).toBe('svt');
    expect(chapitre.skills.map((s) => s.id)).toEqual([
      'v3-micro-organismes',
      'v3-defenses',
      'v3-vaccination',
      'v3-antibiotiques',
    ]);
    for (const skill of chapitre.skills) {
      expect(skill.levels, skill.id).toBe(5);
      expect(sourceIssues(skill), skill.id).toEqual([]);
      expect(glossaryIssues({ skill, chapter: chapitre }), skill.id).toEqual([]);
      for (const id of skill.lesson.sources ?? [])
        expect(
          FAITS_IMMUNITE.some((f) => f.source === id),
          `${skill.id} ${id}`,
        ).toBe(true);
    }
  });

  it('le détecteur de lisibilité ne signale rien (explications, variantes, consignes, mots définis)', () => {
    if (!chapitre) throw new Error('chapitre absent');
    for (const skill of chapitre.skills) expect(analyzeSkill(skill, chapitre).counts, skill.id).toEqual({});
  });

  it('niveau 1 : 3 propositions ; niveau 4 : sans proposition à choisir ; niveau 5 : un document', () => {
    for (const skill of chapitre?.skills ?? [])
      for (const seed of GRAINES) {
        const un = generate(skill.id, 1, seed);
        expect(un.answer.kind === 'choice' && un.answer.options.length, skill.id).toBe(3);
        expect(un.traps.length, skill.id).toBe(2);
        expect(generate(skill.id, 4, seed).answer.kind, skill.id).not.toBe('choice');
        expect(generate(skill.id, 5, seed).figure?.kind, skill.id).toBe('document');
      }
  });

  it('chaque niveau propose plusieurs situations différentes', () => {
    for (const skill of chapitre?.skills ?? [])
      for (const level of NIVEAUX) {
        const enonces = new Set(GRAINES.map((seed) => generate(skill.id, level, seed).prompt.replace(/\d+/g, '#')));
        expect(enonces.size, `${skill.id} niveau ${level}`).toBeGreaterThanOrEqual(3);
      }
  });
});
