import { describe, expect, it } from 'vitest';
import { generate } from '../../catalog.ts';
import { check } from '../../check.ts';
import { glossaryIssues, sourceIssues } from '../../couverture.ts';
import { analyzeSkill } from '../../lisibilite.ts';
import { sensIssues } from '../../sens.ts';
import { getSource } from '../../sources.ts';
import { FAITS_REPRODUCTION } from './donnees-reproduction.ts';
import { SVT_CHAPTERS } from './index.ts';

const chapitre = SVT_CHAPTERS.find((c) => c.id === 'v4-reproduction');

describe('sciences 4e, SVT : la reproduction et la sexualité', () => {
  it('chaque fait a un identifiant unique, une source du registre et une citation non vide', () => {
    expect(new Set(FAITS_REPRODUCTION.map((f) => f.id)).size).toBe(FAITS_REPRODUCTION.length);
    for (const f of FAITS_REPRODUCTION) {
      expect(getSource(f.source), f.id).toBeDefined();
      expect(f.citation.trim().length, f.id).toBeGreaterThan(5);
    }
  });

  it('le chapitre porte les quatre notions du lot, à 5 niveaux, sourcées et avec les termes définis', () => {
    if (!chapitre) throw new Error('chapitre v4-reproduction absent');
    expect(chapitre.grade).toBe('4e');
    expect(chapitre.domain).toBe('svt');
    expect(chapitre.skills.map((s) => s.id)).toEqual([
      'v4-reproduction-sexuee-asexuee',
      'v4-puberte',
      'v4-reproduction-humaine',
      'v4-maitrise-reproduction',
    ]);
    for (const skill of chapitre.skills) {
      expect(skill.levels, skill.id).toBe(5);
      expect(skill.lesson.sources, skill.id).toContain('cycle4-2020');
      expect(sourceIssues(skill), skill.id).toEqual([]);
      expect(glossaryIssues({ skill, chapter: chapitre }), skill.id).toEqual([]);
      for (const id of skill.lesson.sources ?? [])
        expect(
          FAITS_REPRODUCTION.some((f) => f.source === id),
          `${skill.id} ${id}`,
        ).toBe(true);
    }
  });

  it('chaque notion a au moins deux erreurs expliquées et le niveau 5 porte un document', () => {
    for (const skill of chapitre?.skills ?? [])
      for (let seed = 1; seed <= 20; seed++) {
        expect(generate(skill.id, 1, seed).traps.length, skill.id).toBeGreaterThanOrEqual(2);
        expect(generate(skill.id, 5, seed).figure?.kind, skill.id).toBe('document');
      }
  });

  it('accepte les variantes correctes des réponses écrites', () => {
    const attendus: Readonly<Record<string, readonly [string, string]>> = {
      'v4-reproduction-sexuee-asexuee': ['la dissemination', 'dissémination'],
      'v4-puberte': ['la testosterone', 'testostérone'],
      'v4-reproduction-humaine': ['le foetus', 'fœtus'],
      'v4-maitrise-reproduction': ['le depistage', 'dépistage'],
    };
    for (const [id, textes] of Object.entries(attendus)) {
      let vus = 0;
      for (let seed = 1; seed <= 200; seed++) {
        const q = generate(id, 4, seed);
        if (q.answer.kind !== 'text' || !q.answer.accepted.includes(textes[1])) continue;
        vus++;
        for (const text of textes) expect(check(q, { kind: 'text', text }).correct, `${id} ${text}`).toBe(true);
      }
      expect(vus, id).toBeGreaterThan(0);
    }
  });
});

describe('sciences 4e, SVT : repasse de la reproduction', () => {
  const skills = chapitre?.skills ?? [];

  it('chaque notion donne son sens, avec la citation d’un fait relevé', () => {
    for (const skill of skills) {
      expect(skill.sens?.length, skill.id).toBe(1);
      expect(sensIssues(skill), skill.id).toEqual([]);
      for (const s of skill.sens ?? [])
        expect(
          FAITS_REPRODUCTION.some((f) => f.source === s.source && f.citation === s.citation),
          s.text,
        ).toBe(true);
    }
  });

  it('ne déclenche plus aucun indice du détecteur', () => {
    if (!chapitre) throw new Error('chapitre v4-reproduction absent');
    for (const skill of skills) expect(analyzeSkill(skill, chapitre).counts, skill.id).toEqual({});
  });

  it('calcule juste la durée du cycle du calendrier inventé', () => {
    let vus = 0;
    for (let seed = 1; seed <= 100; seed++) {
      const q = generate('v4-puberte', 5, seed);
      if (!q.prompt.startsWith('Combien de jours') || q.answer.kind !== 'choice') continue;
      const lignes = q.figure?.kind === 'document' ? q.figure.lines.join(' ') : '';
      const suivantes = Number(/Jour (\d+) : début des règles suivantes/.exec(lignes)?.[1]);
      vus++;
      expect(q.answer.options[q.answer.correct]).toBe(`${suivantes - 1} jours`);
    }
    expect(vus).toBeGreaterThan(0);
  });

  it('accepte « gamète mâle » quand on attend le spermatozoïde', () => {
    let vus = 0;
    for (let seed = 1; seed <= 200; seed++) {
      const q = generate('v4-reproduction-humaine', 3, seed);
      if (q.answer.kind !== 'text' || q.answer.accepted[0] !== 'spermatozoïde') continue;
      vus++;
      expect(check(q, { kind: 'text', text: 'le gamète mâle' }).correct).toBe(true);
    }
    expect(vus).toBeGreaterThan(0);
  });
});
