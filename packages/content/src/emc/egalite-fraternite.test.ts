import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { EGALITE_FRATERNITE_SKILLS } from './egalite-fraternite.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const CHAPTER = { id: 'em5-egalite-fraternite', subject: 'histoire', grade: '5e' } as const;
const REPRISES = EGALITE_FRATERNITE_SKILLS.filter((s) => s.id !== 'em5-risques-protection');

const questions = (id: string, level: Level, count = 200): Question[] => {
  const s = REPRISES.find((x) => x.id === id)!;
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

describe('emc 5e — Égalité, fraternité, solidarité (notions reprises)', () => {
  it('garde les identifiants, en 5 niveaux, version 2', () => {
    expect(REPRISES.map((s) => [s.id, s.levels, s.version])).toEqual([
      ['em5-egalite-femmes-hommes', 5, 2],
      ['em5-discriminations', 5, 2],
      ['em5-solidarite', 5, 2],
      ['em5-engagement', 5, 2],
    ]);
  });

  it.each(REPRISES)('$id : plus aucun signalement du détecteur, un sens conforme', (skill) => {
    const report = analyzeSkill(skill, CHAPTER);
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
    expect(skill.sens?.length).toBe(1);
    expect(sensIssues(skill)).toEqual([]);
  });

  it.each(REPRISES)('$id : questions valides, erreurs expliquées, trois bulles, réponse en gras', (skill) => {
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

  it.each(REPRISES)('$id : ni énoncé, ni indice, ni texte ne souffle la réponse écrite', (skill) => {
    for (const q of ([3, 4, 5] as const).flatMap((level) => questions(skill.id, level))) {
      const shown = [q.prompt, q.hint, ...(q.figure?.kind === 'document' ? [q.figure.title, ...q.figure.lines] : [])]
        .join(' ')
        // Indications de famille de mots, voulues pour qu'un seul mot convienne au trou.
        .replace(/\((famille de|comme dans)[^)]*\)/g, '')
        .toLowerCase();
      for (const word of accepted(q)) {
        expect(shown, `${q.prompt} / ${q.hint}`).not.toMatch(
          new RegExp(`(?<![\\p{L}\\p{N}])${word.toLowerCase()}(?![\\p{L}\\p{N}])`, 'u'),
        );
      }
    }
  });

  it.each(REPRISES)('$id : niveau 5 en saisie sur document, au moins 6 questions', (skill) => {
    const qs = questions(skill.id, 5);
    for (const q of qs) expect([q.figure?.kind, q.answer.kind], q.prompt).toEqual(['document', 'text']);
    expect(new Set(qs.map((q) => q.prompt)).size).toBe(6);
  });

  it.each([
    ['em5-egalite-femmes-hommes', 'sans … de son mari', 'la permission', 'argent'],
    ['em5-egalite-femmes-hommes', 'par exemple ceux des élus', 'mandats', 'droits'],
    ['em5-discriminations', 'pas un crime', 'délit', 'acte'],
    ['em5-discriminations', 'handicapés ou non', 'inclusion', 'obligation'],
    ['em5-solidarite', 'En payant l’', 'impot', 'engagement'],
    ['em5-solidarite', 'non gouvernementales agissent', 'ONG', 'associations'],
    ['em5-engagement', 'd’intérêt …', 'public', 'général'],
    ['em5-engagement', 'conseil municipal de …', 'enfants', 'sages'],
  ])('%s (%s) : un seul mot juste au trou', (id, mark, ok, refused) => {
    const q = questions(id, 3, 400).find((x) => x.prompt.includes(mark));
    expect(q, mark).toBeDefined();
    expect(check(q!, { kind: 'cloze', answers: [ok] }).correct).toBe(true);
    expect(check(q!, { kind: 'cloze', answers: [refused] }).correct).toBe(false);
  });
});
