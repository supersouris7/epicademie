import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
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
      for (const q of ([3, 4, 5] as const).flatMap((level) => questions(skill.id, level))) {
        const accepted =
          q.answer.kind === 'text'
            ? q.answer.accepted
            : q.answer.kind === 'cloze' && q.answer.blanks[0]!.mode === 'text'
              ? q.answer.blanks[0]!.accepted
              : [];
        const shown = [q.prompt, q.hint, ...(q.figure?.kind === 'document' ? [q.figure.title, ...q.figure.lines] : [])]
          .join(' ')
          .toLowerCase();
        for (const word of accepted) {
          expect(shown, q.prompt).not.toMatch(new RegExp(`(?<![\\p{L}])${word.toLowerCase()}(?![\\p{L}])`, 'u'));
        }
      }
    }
  });

  it.each(FAIRE_SOCIETE_SKILLS)('$id : au moins 6 énoncés distincts aux niveaux 1, 4 et 5', (skill) => {
    for (const level of [1, 4, 5] as const) {
      const prompts = new Set(questions(skill.id, level, 30).map((q) => q.prompt));
      expect(prompts.size, `niveau ${level}`).toBeGreaterThanOrEqual(6);
    }
  });

  it.each(FAIRE_SOCIETE_SKILLS)('$id : niveau 5 en saisie sur document, sans indice vers le texte', (skill) => {
    for (const q of questions(skill.id, 5)) {
      expect([q.figure?.kind, q.answer.kind], q.prompt).toEqual(['document', 'text']);
      expect(q.hint).not.toMatch(/texte|ligne/i);
    }
  });

  const saisie = (id: string, level: Level, mark: string): Question => {
    const q = questions(id, level, 300).find((x) => x.prompt.includes(mark));
    expect(q, mark).toBeDefined();
    return q!;
  };

  it.each([
    ['emcm1-egalite-dignite', 4, 'couleur de peau', 'discrimination', ['racisme', 'le racisme']],
    ['emcm1-egalite-dignite', 5, 'subi par Alice', 'discrimination', ['sexisme', 'le sexisme']],
    ['emcm1-egalite-dignite', 5, 'manque à Hugo', 'tolérance', ['respect', 'du respect']],
    ['emcm1-respect-autrui', 4, 'Au centre de loisirs', 'diversité', ['différence', 'la différence']],
    ['emcm1-respect-autrui', 5, 'les idées ne sont pas', 'diversité', ['différence', 'les différences']],
    ['emcm1-respect-autrui', 5, 'penser comme Paul', 'diversité', ['différence', 'les différences']],
    ['emcm1-fraternite-empathie', 4, 'Léna', 'tolérance', ['respect', 'le respect']],
    ['emcm1-fraternite-empathie', 5, 'Anaïs accepte', 'tolérance', ['respect', 'le respect']],
    ['emcm1-fraternite-empathie', 4, 'Tim', 'égoïsme', ['individualisme']],
    ['emcm1-fraternite-empathie', 5, 'attitude de Jules.', 'égoïsme', ['individualisme']],
    ['emcm1-fraternite-empathie', 4, 'Sara', 'altruisme', ['bienveillance', 'générosité', 'gentillesse']],
    ['emcm1-fraternite-empathie', 5, 'l’inverse de Jules', 'altruisme', ['bienveillance', 'générosité', 'gentillesse']],
  ] as const)('%s niveau %i (%s) : seul le mot de la leçon est accepté', (id, level, mark, word, refused) => {
    const q = saisie(id, level, mark);
    expect(check(q, { kind: 'text', text: word }).correct, word).toBe(true);
    for (const text of refused) expect(check(q, { kind: 'text', text }).correct, text).toBe(false);
  });

  it.each([
    ['emcm1-respect-autrui', 'penser comme Paul', 'diversité'],
    ['emcm1-egalite-dignite', 'Max n’écarte pas Lou', 'atteinte'],
  ])('%s : le niveau 5 (%s) pose un autre énoncé que le niveau 4', (id, mark, answer) => {
    const q = saisie(id, 5, mark);
    expect(check(q, { kind: 'text', text: answer }).correct).toBe(true);
    const task = q.prompt.replace('Lis le texte, puis réponds. ', '');
    for (const four of questions(id, 4, 300)) expect(four.prompt).not.toContain(task);
    expect(task).not.toMatch(/Complète|variété\./);
  });

  it('accepte « bien commun » pour le jardin de l’école', () => {
    const q = questions('emcm1-regles-lois', 5).find((x) => x.prompt.includes('pour le bien'))!;
    for (const text of ['public', 'commun', 'bien commun']) {
      expect(check(q, { kind: 'text', text }).correct, text).toBe(true);
    }
  });

  it('ne reprend pas « modère » dans le trou du débat et accepte ses synonymes', () => {
    const q = questions('emcm1-fraternite-empathie', 3).find((x) => x.prompt.includes('En débat'))!;
    expect(q.prompt).not.toContain('modère');
    for (const value of ['nuance', 'modère', 'tempère']) {
      expect(check(q, { kind: 'cloze', answers: [value] }).correct, value).toBe(true);
    }
    expect(check(q, { kind: 'cloze', answers: ['adoucis'] }).correct).toBe(false);
  });

  it('n’a plus de distracteur sans rapport avec la fraternité ou l’empathie', () => {
    const options = questions('emcm1-fraternite-empathie', 2).flatMap((q) =>
      q.answer.kind === 'choice' ? q.answer.options : [],
    );
    expect(options.join(' ')).not.toMatch(/trac|les règles et les lois|club de sport/);
  });

  it('ne dit pas que le conseil d’élèves vote ou décide', () => {
    const asked = LEVELS.flatMap((level) => questions('emcm1-regles-lois', level)).filter((q) =>
      /réunion|conseil d/.test(q.prompt),
    );
    expect(asked.length).toBeGreaterThan(0);
    for (const q of asked) expect([q.prompt, q.hint, ...q.steps].join(' ')).not.toMatch(/vot|décid/i);
  });

  it.each([
    ['emcm1-respect-autrui', 'dans leur', ['diversité', 'différence', 'différences', 'difference'], []],
    ['emcm1-egalite-dignite', 'pour le rabaisser', ['dignité', 'dignite'], ['personne', 'intégrité']],
  ])('%s : le trou « %s » accepte les réponses justes, et elles seules', (id, mark, accepted, refused) => {
    const q = questions(id, 3, 300).find((x) => x.prompt.includes(mark))!;
    for (const text of accepted) expect(check(q, { kind: 'cloze', answers: [text] }).correct, text).toBe(true);
    for (const text of refused) expect(check(q, { kind: 'cloze', answers: [text] }).correct, text).toBe(false);
  });

  it('ne laisse pas « conseil d’école » concurrencer le conseil d’élèves', () => {
    const q = questions('emcm1-regles-lois', 3, 300).find((x) => x.prompt.includes('conseil d’'))!;
    expect(q.prompt).toContain('un autre nom des écoliers');
  });

  it('accepte « respect » pour Omar', () => {
    const q = saisie('emcm1-egalite-dignite', 4, 'Omar');
    for (const text of ['tolérance', 'respect', 'le respect']) {
      expect(check(q, { kind: 'text', text }).correct, text).toBe(true);
    }
  });

  it('ne donne ni aide sur les mots de la réponse ni première lettre dans l’énoncé', () => {
    for (const skill of FAIRE_SOCIETE_SKILLS) {
      for (const q of ([4, 5] as const).flatMap((level) => questions(skill.id, level))) {
        expect(q.prompt).not.toMatch(/Elle contient|commençant par/);
      }
    }
  });

  it('demande sans ambiguïté le nom des bonnes manières chez la voisine de Malo', () => {
    const q = saisie('emcm1-respect-autrui', 5, 'Un seul des deux garçons');
    expect(q.prompt).toContain('Écris le nom de ces bonnes manières, en un mot.');
  });

  it.each(FAIRE_SOCIETE_SKILLS)('$id : un indice propre à chaque saisie', (skill) => {
    const hints = new Set(questions(skill.id, 4).flatMap((q) => (q.answer.kind === 'text' ? [q.hint] : [])));
    expect(hints.size).toBeGreaterThanOrEqual(5);
  });
});
