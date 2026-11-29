import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { VIVRE_REPUBLIQUE_SKILLS } from './vivre-republique.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const CHAPTER = { id: 'emcm2-vivre-republique', subject: 'histoire', grade: 'cm2' } as const;

const questions = (id: string, level: Level, count = 100): Question[] => {
  const s = VIVRE_REPUBLIQUE_SKILLS.find((x) => x.id === id)!;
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

describe('emc cm2 — Vivre en République', () => {
  it('garde les quatre notions et leurs identifiants, en 5 niveaux, version 2', () => {
    expect(VIVRE_REPUBLIQUE_SKILLS.map((s) => [s.id, s.levels, s.version])).toEqual([
      ['emcm2-valeurs-symboles', 5, 2],
      ['emcm2-droits-de-tous', 5, 2],
      ['emcm2-commune-elus', 5, 2],
      ['emcm2-vote', 5, 2],
    ]);
  });

  it.each(VIVRE_REPUBLIQUE_SKILLS)('$id : plus aucun signalement du détecteur', (skill) => {
    const report = analyzeSkill(skill, CHAPTER);
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
  });

  it.each(VIVRE_REPUBLIQUE_SKILLS)('$id : un sens conforme et des sources du registre', (skill) => {
    expect(skill.sens?.length).toBe(1);
    expect(sensIssues(skill)).toEqual([]);
    for (const id of skill.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
  });

  it.each(VIVRE_REPUBLIQUE_SKILLS)('$id : questions valides, avec erreurs typiques expliquées', (skill) => {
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

  it.each(VIVRE_REPUBLIQUE_SKILLS)('$id : trois bulles, la dernière donne la réponse en gras', (skill) => {
    for (const q of LEVELS.flatMap((level) => questions(skill.id, level))) {
      expect(q.steps, q.prompt).toHaveLength(3);
      const last = q.steps.at(-1)!;
      if (q.answer.kind === 'choice') expect(last).toContain(`**${q.answer.options[q.answer.correct]}**`);
      else if (q.answer.kind === 'match') expect(last).toMatch(/\*\*.+→.+\*\*/);
      else expect(last).toContain(`**${accepted(q)[0]}**`);
      expect(q.hint, q.prompt).not.toContain('**');
    }
  });

  it.each(VIVRE_REPUBLIQUE_SKILLS)('$id : ni énoncé, ni indice, ni texte ne souffle la réponse écrite', (skill) => {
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

  it.each(VIVRE_REPUBLIQUE_SKILLS)('$id : niveau 5 en saisie sur document, au moins 6 énoncés', (skill) => {
    const qs = questions(skill.id, 5);
    for (const q of qs) expect([q.figure?.kind, q.answer.kind], q.prompt).toEqual(['document', 'text']);
    expect(new Set(qs.map((q) => q.prompt)).size).toBeGreaterThanOrEqual(6);
    const four = new Set(questions(skill.id, 4).map((q) => q.prompt.replace('Sans proposition : ', '')));
    for (const q of qs) expect(four).not.toContain(q.prompt.replace('Lis le texte, puis réponds. ', ''));
  });

  it.each(VIVRE_REPUBLIQUE_SKILLS)('$id : le mémo reste court et ses mots clés y sont', (skill) => {
    const memo = skill.lesson.memo.join(' ').replaceAll('*', '').toLowerCase();
    const words: Record<string, readonly string[]> = {
      'emcm2-valeurs-symboles': ['tricolore', 'marseillaise', 'fraternité', 'constitution', 'fédération'],
      'emcm2-droits-de-tous': ['civils', 'sociaux', 'sûreté', 'nationalité', 'article 7', 'discrimination', 'préjugés'],
      'emcm2-commune-elus': ['commune', 'candidat', 'mandat', 'six ans', 'juniors'],
      'emcm2-vote': ['éligible', 'constitution', 'carte électorale', 'présidentielle'],
    };
    for (const word of words[skill.id]!) expect(memo, word).toContain(word);
  });

  const saisie = (id: string, level: Level, mark: string): Question => {
    const q = questions(id, level, 300).find((x) => x.prompt.includes(mark));
    expect(q, mark).toBeDefined();
    return q!;
  };

  it.each([
    ['emcm2-valeurs-symboles', 4, 'trois couleurs', 'tricolore', ['bleu', 'européen']],
    ['emcm2-valeurs-symboles', 4, 'genre de phrase', 'La devise', ['hymne', 'slogan']],
    ['emcm2-droits-de-tous', 4, 'résistance à l’oppression', 'surete', ['sécurité']],
    ['emcm2-droits-de-tous', 4, 'dépenses de tous', 'contribution', ['taxe', 'salaire']],
    ['emcm2-droits-de-tous', 5, 'traitement', 'sexisme', ['préjugé', 'devoir']],
    ['emcm2-droits-de-tous', 3, 'penser ce qu’il veut', 'opinion', ['expression', 'civils']],
    ['emcm2-commune-elus', 4, 'temps pendant lequel', 'mandat', ['vote']],
    ['emcm2-commune-elus', 5, 'représente aussi quoi', 'etat', ['école']],
    ['emcm2-vote', 4, 'se présenter à une élection. Complète', 'eligible', ['élue', 'candidate']],
    ['emcm2-vote', 5, 'rôle de Théo', 'électeur', ['candidat', 'élu']],
    ['emcm2-valeurs-symboles', 3, 'bâtiments publics', 'de l’Europe', ['olympique']],
    ['emcm2-valeurs-symboles', 5, 'second air', 'Ode a la joie', ['Marseillaise']],
    ['emcm2-droits-de-tous', 3, 'dépenses de tous', 'impot', ['impôts']],
    ['emcm2-droits-de-tous', 4, 'se présenter à une élection', 'droit d’être élue', ['droit de vote']],
    ['emcm2-droits-de-tous', 4, 'Lina pense', 'idée reçue', ['devoir']],
    ['emcm2-droits-de-tous', 4, 'nommé d’après', 'nationalité', ['citoyenneté']],
    ['emcm2-commune-elus', 3, 'qui se présente', 'candidat', ['candidate']],
    ['emcm2-commune-elus', 4, 'a sa mairie', 'municipalité', ['région']],
    ['emcm2-commune-elus', 5, 'leur groupe', 'conseil', ['Parlement']],
    ['emcm2-vote', 5, 'plus de voix', 'déléguée', ['maire']],
  ] as const)('%s niveau %i (%s) : réponses justes et refusées', (id, level, mark, word, refused) => {
    const q = saisie(id, level, mark);
    const answer = (text: string) =>
      q.answer.kind === 'cloze' ? ({ kind: 'cloze', answers: [text] } as const) : ({ kind: 'text', text } as const);
    expect(check(q, answer(word)).correct, word).toBe(true);
    for (const text of refused) expect(check(q, answer(text)).correct, text).toBe(false);
  });
});
