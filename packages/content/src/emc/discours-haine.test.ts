import { describe, expect, it } from 'vitest';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { DISCOURS_HAINE_SKILLS } from './discours-haine.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const CHAPTER = { id: 'em5-discours-haine', subject: 'histoire', grade: '5e' } as const;

const questions = (id: string, level: Level, count = 300): Question[] => {
  const s = DISCOURS_HAINE_SKILLS.find((x) => x.id === id)!;
  return Array.from({ length: count }, (_, seed) => ({
    traps: [],
    targetSeconds: 30,
    ...s.generate(createRng(seed), level),
    skillId: id,
    level,
    seed,
  }));
};

/** Réponses écrites attendues (saisie ou premier trou). */
const accepted = (q: Question): readonly string[] => {
  if (q.answer.kind === 'text') return q.answer.accepted;
  if (q.answer.kind !== 'cloze') return [];
  const blank = q.answer.blanks[0]!;
  return blank.mode === 'text' ? blank.accepted : [];
};

describe('emc 5e — Discours de haine (notions reprises)', () => {
  it('garde les identifiants, en 5 niveaux, version 2', () => {
    expect(DISCOURS_HAINE_SKILLS.map((s) => [s.id, s.levels, s.version])).toEqual([
      ['em5-discours-haine-en-ligne', 5, 2],
      ['em5-haine-loi', 5, 2],
      ['em5-haine-reagir', 5, 2],
      ['em5-haine-signaler', 5, 2],
    ]);
  });

  it.each(DISCOURS_HAINE_SKILLS)('$id : plus aucun signalement du détecteur, un sens conforme', (skill) => {
    const report = analyzeSkill(skill, CHAPTER);
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
    expect(skill.sens?.length).toBe(1);
    expect(sensIssues(skill)).toEqual([]);
  });

  it.each(DISCOURS_HAINE_SKILLS)('$id : questions valides, erreurs expliquées, réponse en gras', (skill) => {
    for (const level of LEVELS) {
      const qs = questions(skill.id, level);
      expect(validateVariants(qs), `niveau ${level}`).toEqual([]);
      for (const q of qs) {
        if (q.answer.kind === 'choice' || q.answer.kind === 'text') expect(q.traps.length).toBeGreaterThanOrEqual(2);
        expect(q.steps, q.prompt).toHaveLength(3);
        const last = q.steps.at(-1)!;
        if (q.answer.kind === 'choice') expect(last).toContain(`**${q.answer.options[q.answer.correct]}**`);
        else if (q.answer.kind === 'match') expect(last).toMatch(/\*\*.+→.+\*\*/);
        else expect(last).toContain(`**${accepted(q)[0]}**`);
      }
    }
  });

  it.each(DISCOURS_HAINE_SKILLS)('$id : ni énoncé, ni indice, ni texte ne souffle la réponse écrite', (skill) => {
    for (const q of ([3, 4, 5] as const).flatMap((level) => questions(skill.id, level))) {
      const shown = [q.prompt, q.hint, ...(q.figure?.kind === 'document' ? [q.figure.title, ...q.figure.lines] : [])]
        .join(' ')
        .toLowerCase();
      for (const word of accepted(q)) {
        expect(shown, `${q.prompt} / ${q.hint}`).not.toMatch(
          new RegExp(`(?<![\\p{L}\\p{N}])${word.toLowerCase()}(?![\\p{L}\\p{N}])`, 'u'),
        );
      }
    }
  });

  it.each(DISCOURS_HAINE_SKILLS)('$id : niveau 5 en saisie sur document, 6 questions', (skill) => {
    const qs = questions(skill.id, 5);
    for (const q of qs) expect([q.figure?.kind, q.answer.kind], q.prompt).toEqual(['document', 'text']);
    expect(new Set(qs.map((q) => q.prompt)).size).toBe(6);
  });
});
