import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { SINFORMER_SKILLS } from './sinformer-en-ligne.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const CHAPTER = { id: 'emcm2-sinformer-en-ligne', subject: 'histoire', grade: 'cm2' } as const;

const questions = (id: string, level: Level, count = 100): Question[] => {
  const s = SINFORMER_SKILLS.find((x) => x.id === id)!;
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

describe('emc cm2 — S’informer en ligne', () => {
  it('garde les quatre notions et leurs identifiants, en 5 niveaux, version 2', () => {
    expect(SINFORMER_SKILLS.map((s) => [s.id, s.levels, s.version])).toEqual([
      ['emcm2-liberte-expression', 5, 2],
      ['emcm2-liberte-information', 5, 2],
      ['emcm2-verifier-information', 5, 2],
      ['emcm2-sources', 5, 2],
    ]);
  });

  it.each(SINFORMER_SKILLS)('$id : plus aucun signalement du détecteur', (skill) => {
    const report = analyzeSkill(skill, CHAPTER);
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
  });

  it.each(SINFORMER_SKILLS)('$id : un sens conforme et des sources du registre', (skill) => {
    expect(skill.sens?.length).toBe(1);
    expect(sensIssues(skill)).toEqual([]);
    for (const id of skill.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
  });

  it.each(SINFORMER_SKILLS)('$id : questions valides, avec erreurs typiques expliquées', (skill) => {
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

  it.each(SINFORMER_SKILLS)('$id : trois bulles, la dernière donne la réponse en gras', (skill) => {
    for (const q of LEVELS.flatMap((level) => questions(skill.id, level))) {
      expect(q.steps, q.prompt).toHaveLength(3);
      const last = q.steps.at(-1)!;
      if (q.answer.kind === 'choice') expect(last).toContain(`**${q.answer.options[q.answer.correct]}**`);
      else if (q.answer.kind === 'match') expect(last).toMatch(/\*\*.+→.+\*\*/);
      else expect(last).toContain(`**${accepted(q)[0]}**`);
      expect(q.hint, q.prompt).not.toContain('**');
    }
  });

  it.each(SINFORMER_SKILLS)('$id : ni énoncé, ni indice, ni texte ne souffle la réponse écrite', (skill) => {
    for (const q of ([3, 4, 5] as const).flatMap((level) => questions(skill.id, level, 200))) {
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

  it.each(SINFORMER_SKILLS)('$id : au moins 6 énoncés aux niveaux 3 et 5, saisie sur document au 5', (skill) => {
    expect(new Set(questions(skill.id, 3, 200).map((q) => JSON.stringify(q.answer))).size).toBeGreaterThanOrEqual(5);
    const qs = questions(skill.id, 5, 200);
    for (const q of qs) expect([q.figure?.kind, q.answer.kind], q.prompt).toEqual(['document', 'text']);
    expect(new Set(qs.map((q) => q.prompt)).size).toBeGreaterThanOrEqual(6);
  });

  it('aucune citation du programme du lycée sur les « piliers » de la démocratie', () => {
    const shown = SINFORMER_SKILLS.flatMap((s) => LEVELS.flatMap((l) => questions(s.id, l)));
    expect(JSON.stringify(shown)).not.toContain('pilier');
  });

  const saisie = (id: string, level: Level, mark: string): Question => {
    const q = questions(id, level, 300).find((x) =>
      [x.prompt, ...(x.answer.kind === 'cloze' ? x.answer.parts : [])].join(' ').includes(mark),
    );
    expect(q, mark).toBeDefined();
    return q!;
  };

  it.each([
    ['emcm2-liberte-expression', 3, 'pas à autrui', 'nuit', ['plaît']],
    ['emcm2-liberte-expression', 3, 'protéger la liberté d’autrui', 'regles', ['avis']],
    ['emcm2-liberte-expression', 4, 'Comète', 'un pseudo', ['anonymat', 'surnom']],
    ['emcm2-liberte-expression', 4, 'ne doit pas nuire à autrui', 'article 4', ['11']],
    ['emcm2-liberte-expression', 5, 'Écris son sigle', 'la ddhc', ['CIDE']],
    ['emcm2-liberte-information', 3, 'fondamental d’une', 'democratie', ['dictature']],
    ['emcm2-liberte-information', 3, 'la vente des livres', 'Librairie', ['presse']],
    ['emcm2-liberte-information', 4, 'diffusent', 'au public', ['maire']],
    ['emcm2-liberte-information', 5, 'métier de Nina', 'une journaliste', ['maire']],
    ['emcm2-verifier-information', 3, 'cela s’appelle', 'recouper', ['répéter']],
    ['emcm2-verifier-information', 4, 'trois sites', 'verifier', ['partager']],
    ['emcm2-verifier-information', 5, 'tout de suite la rumeur', 'vérifie', ['voter']],
    ['emcm2-sources', 3, 'des informations, puis', 'recueille', ['invente']],
    ['emcm2-sources', 4, 'Cette source est digne', 'fiable', ['fausse']],
    ['emcm2-sources', 5, 'des sources…', 'fiables', ['fausses']],
  ] as const)('%s niveau %i (%s) : réponses justes et refusées', (id, level, mark, word, refused) => {
    const q = saisie(id, level, mark);
    const answer = (text: string) =>
      q.answer.kind === 'cloze' ? ({ kind: 'cloze', answers: [text] } as const) : ({ kind: 'text', text } as const);
    expect(check(q, answer(word)).correct, word).toBe(true);
    for (const text of refused) expect(check(q, answer(text)).correct, text).toBe(false);
  });
});
