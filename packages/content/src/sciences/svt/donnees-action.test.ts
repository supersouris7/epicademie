import { describe, expect, it } from 'vitest';
import { generate } from '../../catalog.ts';
import { check } from '../../check.ts';
import { glossaryIssues, sourceIssues } from '../../couverture.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import type { Level } from '../../types.ts';
import { guide } from './action-kit.ts';
import { FAITS_ACTION } from './donnees-action.ts';
import { SVT_CHAPTERS } from './index.ts';

const chapitre = SVT_CHAPTERS.find((c) => c.id === 'v4-action-humaine');
const NIVEAUX: readonly Level[] = [1, 2, 3, 4, 5];
const GRAINES = Array.from({ length: 60 }, (_, i) => i + 1);

describe('sciences 4e, SVT : écosystèmes et action humaine', () => {
  it('chaque fait a un identifiant unique, une source du registre et une citation non vide', () => {
    expect(new Set(FAITS_ACTION.map((f) => f.id)).size).toBe(FAITS_ACTION.length);
    for (const f of FAITS_ACTION) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(5);
    }
  });

  it('chaque phrase « sens » reprend un fait du chapitre ou un passage de sa source', () => {
    for (const skill of chapitre?.skills ?? []) {
      expect(skill.sens?.length, skill.id).toBeGreaterThanOrEqual(2);
      expect(sensIssues(skill), skill.id).toEqual([]);
    }
  });

  it('le chapitre porte les quatre notions du lot, à 5 niveaux, sourcées et avec les termes définis', () => {
    if (!chapitre) throw new Error('chapitre v4-action-humaine absent');
    expect(chapitre.grade).toBe('4e');
    expect(chapitre.domain).toBe('svt');
    expect(chapitre.skills.map((s) => s.id)).toEqual([
      'v4-ressources',
      'v4-pollutions',
      'v4-agriculture',
      'v4-preserver',
    ]);
    for (const skill of chapitre.skills) {
      expect(skill.levels, skill.id).toBe(5);
      expect(sourceIssues(skill), skill.id).toEqual([]);
      expect(glossaryIssues({ skill, chapter: chapitre }), skill.id).toEqual([]);
      for (const id of skill.lesson.sources ?? [])
        expect(
          FAITS_ACTION.some((f) => f.source === id),
          `${skill.id} ${id}`,
        ).toBe(true);
    }
  });

  it('le détecteur de lisibilité ne signale rien (explications seul, variantes, consignes)', () => {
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

  it('les calculs de niveau 5 sont justes : la réponse est la différence des deux relevés', () => {
    let vus = 0;
    for (const skill of chapitre?.skills ?? [])
      for (const seed of GRAINES) {
        const q = generate(skill.id, 5, seed);
        if (q.answer.kind !== 'number' || q.figure?.kind !== 'document') continue;
        const releves = q.figure.lines
          .join(' ')
          .replace(/(?:Année|A)\s\d+|\d+ heures/g, '')
          .match(/\d+/g)
          ?.map(Number);
        expect(releves, q.prompt).toHaveLength(2);
        const [a = 0, b = 0] = releves ?? [];
        expect(check(q, { kind: 'number', text: String(Math.abs(a - b)) }).correct, q.prompt).toBe(true);
        expect(check(q, { kind: 'number', text: String(a + b) }).correct, q.prompt).toBe(false);
        vus++;
      }
    // Un seul calcul reste au niveau 5 (la nappe) : les soustractions sans interprétation ont été retirées.
    expect(vus).toBeGreaterThan(5);
  });

  it('chaque niveau propose plusieurs situations différentes', () => {
    for (const skill of chapitre?.skills ?? [])
      for (const level of NIVEAUX) {
        const enonces = new Set(
          GRAINES.map((seed) => {
            const q = generate(skill.id, level, seed);
            return q.prompt.replace(/ : .*$/, '').replace(/\d+/g, '#');
          }),
        );
        expect(enonces.size, `${skill.id} niveau ${level}`).toBeGreaterThanOrEqual(3);
      }
  });

  it('l’explication guidée tient en trois bulles et se termine par la réponse à retenir', () => {
    const q = guide(
      () => ({
        prompt: 'Choisis.',
        answer: { kind: 'text', accepted: ['a'] },
        traps: [],
        hint: 'Indice.',
        steps: ['Retiens ceci.', 'Réponse : **a**.'],
        targetSeconds: 30,
      }),
      'Regarde ici.',
    )({} as never);
    expect(q.steps).toEqual(['Regarde ici.', 'Retiens ceci.', 'Retiens : **a**.']);
  });
});
