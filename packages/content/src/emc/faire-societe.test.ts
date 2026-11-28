import { describe, expect, it } from 'vitest';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { FAIRE_SOCIETE_SKILLS } from './faire-societe.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const CHAPTER = { id: 'emcm1-faire-societe', subject: 'histoire', grade: 'cm1' } as const;

const questions = (id: string, level: Level, count = 100): Question[] => {
  const s = FAIRE_SOCIETE_SKILLS.find((x) => x.id === id)!;
  return Array.from({ length: count }, (_, seed) => ({
    traps: [],
    targetSeconds: 30,
    ...s.generate(createRng(seed), level),
    skillId: id,
    level,
    seed,
  }));
};

describe('emc cm1 — Faire société', () => {
  it('garde les quatre notions et leurs identifiants, en 5 niveaux, version 2', () => {
    expect(FAIRE_SOCIETE_SKILLS.map((s) => [s.id, s.levels, s.version])).toEqual([
      ['emcm1-regles-lois', 5, 2],
      ['emcm1-respect-autrui', 5, 2],
      ['emcm1-egalite-dignite', 5, 2],
      ['emcm1-fraternite-empathie', 5, 2],
    ]);
  });

  it.each(FAIRE_SOCIETE_SKILLS)('$id : plus aucun signalement du détecteur', (skill) => {
    const report = analyzeSkill(skill, CHAPTER);
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
  });

  it.each(FAIRE_SOCIETE_SKILLS)('$id : un sens conforme et des sources du registre', (skill) => {
    expect(skill.sens?.length).toBe(1);
    expect(sensIssues(skill)).toEqual([]);
    for (const id of skill.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
  });

  it.each(FAIRE_SOCIETE_SKILLS)('$id : questions valides, avec erreurs typiques expliquées', (skill) => {
    for (const level of LEVELS) {
      const qs = questions(skill.id, level);
      expect(validateVariants(qs), `niveau ${level}`).toEqual([]);
      for (const q of qs) {
        if (q.answer.kind === 'choice' || q.answer.kind === 'text') {
          expect(q.traps.length, q.prompt).toBeGreaterThanOrEqual(2);
        }
      }
    }
  });

  it.each(FAIRE_SOCIETE_SKILLS)('$id : trois bulles, la dernière donne la réponse en gras', (skill) => {
    for (const q of LEVELS.flatMap((level) => questions(skill.id, level))) {
      expect(q.steps, q.prompt).toHaveLength(3);
      const last = q.steps.at(-1)!;
      if (q.answer.kind === 'choice') expect(last).toContain(`**${q.answer.options[q.answer.correct]}**`);
      else if (q.answer.kind === 'text') expect(last).toContain(`**${q.answer.accepted[0]}**`);
      else if (q.answer.kind === 'cloze') {
        const blank = q.answer.blanks[0]!;
        expect(blank.mode === 'text' && last.includes(`**${blank.accepted[0]}**`), q.prompt).toBe(true);
      } else expect(last).toMatch(/\*\*.+→.+\*\*/);
      expect(q.hint, q.prompt).not.toContain('**');
    }
  });

  it('ne souffle pas la réponse dans l’énoncé d’une saisie ou d’un texte à trous', () => {
    for (const skill of FAIRE_SOCIETE_SKILLS) {
      for (const q of ([3, 4] as const).flatMap((level) => questions(skill.id, level))) {
        const accepted =
          q.answer.kind === 'text'
            ? q.answer.accepted
            : q.answer.kind === 'cloze' && q.answer.blanks[0]!.mode === 'text'
              ? q.answer.blanks[0]!.accepted
              : [];
        for (const word of accepted) {
          expect(q.prompt.toLowerCase(), q.prompt).not.toMatch(
            new RegExp(`(?<![\\p{L}])${word.toLowerCase()}(?![\\p{L}])`, 'u'),
          );
        }
      }
    }
  });
});
