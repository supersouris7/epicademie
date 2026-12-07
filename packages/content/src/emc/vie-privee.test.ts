import { describe, expect, it } from 'vitest';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import { VIE_PRIVEE_SKILLS } from './vie-privee.ts';

const CHAPTER = { id: 'em6-vie-privee', subject: 'histoire', grade: '6e' } as const;

describe('emc 6e — Vie privée et vie publique (repasse)', () => {
  it('garde les quatre notions et leurs identifiants, en 5 niveaux, version 2', () => {
    expect(VIE_PRIVEE_SKILLS.map((s) => [s.id, s.levels, s.version])).toEqual([
      ['em6-vie-privee-en-ligne', 5, 2],
      ['em6-droit-intimite', 5, 2],
      ['em6-donnees-personnelles', 5, 2],
      ['em6-harcelement', 5, 2],
    ]);
  });

  it.each(VIE_PRIVEE_SKILLS)('$id : plus aucun signalement du détecteur', (skill) => {
    const report = analyzeSkill(skill, CHAPTER);
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
  });

  it.each(VIE_PRIVEE_SKILLS)('$id : un sens conforme et des sources du registre', (skill) => {
    expect(skill.sens?.length).toBe(1);
    expect(sensIssues(skill)).toEqual([]);
    for (const id of skill.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
  });
});
