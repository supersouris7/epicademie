import { describe, expect, it } from 'vitest';
import { check } from '../check.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import { getSource } from '../sources.ts';
import type { Level, Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { CIVISME_NUMERIQUE_SKILLS } from './civisme-numerique.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const CHAPTER = { id: 'emcm1-civisme-numerique', subject: 'histoire', grade: 'cm1' } as const;

const questions = (id: string, level: Level, count = 100): Question[] => {
  const s = CIVISME_NUMERIQUE_SKILLS.find((x) => x.id === id)!;
  return Array.from({ length: count }, (_, seed) => ({
    traps: [],
    targetSeconds: 30,
    ...s.generate(createRng(seed), level),
    skillId: id,
    level,
    seed,
  }));
};

const written = (q: Question): readonly string[] => {
  if (q.answer.kind === 'text') return q.answer.accepted;
  const blank = q.answer.kind === 'cloze' ? q.answer.blanks[0] : undefined;
  return blank?.mode === 'text' ? blank.accepted : [];
};

describe('emc cm1 — Civisme numérique', () => {
  it('garde les cinq notions et leurs identifiants, en 5 niveaux, à jour de version', () => {
    expect(CIVISME_NUMERIQUE_SKILLS.map((s) => [s.id, s.levels, s.version])).toEqual([
      ['emcm1-regles-en-ligne', 5, 3],
      ['emcm1-chercher-information', 5, 3],
      ['emcm1-respect-en-ligne', 5, 7],
      ['emcm1-signaler', 5, 3],
      ['emcm1-sobriete-numerique', 5, 3],
    ]);
  });

  it.each(CIVISME_NUMERIQUE_SKILLS)('$id : plus aucun signalement du détecteur', (skill) => {
    const report = analyzeSkill(skill, CHAPTER);
    expect({ counts: report.counts, words: report.words }).toEqual({ counts: {}, words: [] });
  });

  it.each(CIVISME_NUMERIQUE_SKILLS)('$id : un sens conforme et des sources du registre', (skill) => {
    expect(skill.sens?.length).toBe(1);
    expect(sensIssues(skill)).toEqual([]);
    for (const id of skill.lesson.sources ?? []) expect(getSource(id), id).toBeDefined();
  });

  it.each(CIVISME_NUMERIQUE_SKILLS)('$id : questions valides, avec erreurs typiques expliquées', (skill) => {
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

  it.each(CIVISME_NUMERIQUE_SKILLS)('$id : trois bulles, la dernière donne la réponse en gras', (skill) => {
    for (const q of LEVELS.flatMap((level) => questions(skill.id, level))) {
      expect(q.steps, q.prompt).toHaveLength(3);
      const last = q.steps.at(-1)!;
      if (q.answer.kind === 'choice') expect(last).toContain(`**${q.answer.options[q.answer.correct]}**`);
      else if (q.answer.kind === 'match') expect(last).toMatch(/\*\*.+→.+\*\*/);
      else expect(last).toContain(`**${written(q)[0]}**`);
      expect(q.hint, q.prompt).not.toContain('**');
    }
  });

  it('ne souffle pas la réponse (énoncé, indice, deux premières bulles, document)', () => {
    const leaks = new Set<string>();
    for (const skill of CIVISME_NUMERIQUE_SKILLS) {
      for (const q of ([3, 4, 5] as const).flatMap((level) => questions(skill.id, level))) {
        const figure = q.figure?.kind === 'document' ? [q.figure.title, ...q.figure.lines] : [];
        const shown = [q.prompt, q.hint, ...q.steps.slice(0, 2), ...figure].join(' ').toLowerCase();
        // « ligne » figure dans l'énoncé du trou « … ligne » : seul le mot qui le précède est à trouver.
        for (const word of written(q).filter((w) => !/^hors.ligne$/.test(w))) {
          if (new RegExp(`(?<![\\p{L}])${word.toLowerCase()}(?![\\p{L}])`, 'u').test(shown)) {
            leaks.add(`${q.prompt} / ${word}`);
          }
        }
      }
    }
    expect([...leaks]).toEqual([]);
  });

  it.each(CIVISME_NUMERIQUE_SKILLS)('$id : au moins 6 énoncés distincts aux niveaux 4 et 5', (skill) => {
    for (const level of [4, 5] as const) {
      const prompts = new Set(questions(skill.id, level, 60).map((q) => q.prompt));
      expect(prompts.size, `niveau ${level}`).toBeGreaterThanOrEqual(6);
    }
  });

  it.each(CIVISME_NUMERIQUE_SKILLS)('$id : niveau 5 en saisie sur document, indice propre', (skill) => {
    for (const q of questions(skill.id, 5)) {
      expect([q.figure?.kind, q.answer.kind], q.prompt).toEqual(['document', 'text']);
      expect(q.hint).not.toBe(skill.lesson.memo[0]);
    }
    const hints = new Set(questions(skill.id, 4).flatMap((q) => (q.answer.kind === 'text' ? [q.hint] : [])));
    expect(hints.size).toBeGreaterThanOrEqual(5);
  });

  it('borne « civ… » par sa fin : « civisme » ne doit pas être une autre réponse juste', () => {
    for (const skill of CIVISME_NUMERIQUE_SKILLS) {
      for (const q of LEVELS.flatMap((level) => questions(skill.id, level))) {
        if (written(q)[0] !== 'civilité') continue;
        const shown = q.answer.kind === 'cloze' ? JSON.stringify(q.answer) + q.prompt : q.prompt;
        if (shown.includes('« civ »')) expect(shown).toContain('finit par « ité »');
      }
    }
  });

  it.each([
    ['emcm1-regles-en-ligne', 4, 'Adam ramasse', 'commence par « civ » et finit par « isme »'],
    ['emcm1-respect-en-ligne', 5, 'Un seul message', 'violence faite avec un écran'],
    ['emcm1-respect-en-ligne', 5, 'Lina montre', 'l’empathie et une autre'],
    ['emcm1-respect-en-ligne', 5, 'rappelle la règle', 'le mot pour ce que la loi permet'],
    ['emcm1-respect-en-ligne', 5, 'Lina montre', 'commence par « civ » et finit par « ité »'],
  ] as const)('%s niveau %i « %s » : l’énoncé borne la réponse', (id, level, mark, bound) => {
    expect(questions(id, level, 300).find((x) => x.prompt.includes(mark))!.prompt).toContain(bound);
  });

  it('respect en ligne : aucune lettre-indice sans proposition (niveaux 4 et 5) sur civilité et cyberviolence', () => {
    const asked = ([4, 5] as const)
      .flatMap((level) => questions('emcm1-respect-en-ligne', level, 300))
      .filter((q) => /Un message méchant|Un seul message/.test(q.prompt));
    expect(new Set(asked.map((q) => q.level))).toEqual(new Set([4, 5]));
    for (const q of asked) {
      expect([q.prompt, q.hint, ...q.steps.slice(0, 2)].join(' '), q.prompt).not.toMatch(/cyber|« civ/);
    }
  });

  it.each([
    ['emcm1-chercher-information', 4, 'Tu écris un message', ['émetteur', 'expéditeur', 'l’autrice']],
    ['emcm1-chercher-information', 4, 'Une camarade', ['récepteur', 'le destinataire', 'la réceptrice']],
    ['emcm1-regles-en-ligne', 4, 'Jade', ['civilité', 'civilite', 'de la civilité']],
    ['emcm1-signaler', 4, 'Sam ferme', ['sécurité', 'securite', 'lieu sûr']],
    ['emcm1-sobriete-numerique', 4, 'Les serveurs consomment', ['énergie', 'energie', 'de l’énergie']],
    ['emcm1-respect-en-ligne', 4, 'punit cet acte', ['loi', 'justice']],
  ] as const)('%s niveau %i « %s » : accepte les écritures défendables', (id, level, mark, words) => {
    const q = questions(id, level).find((x) => x.prompt.includes(mark))!;
    for (const text of words) expect(check(q, { kind: 'text', text }).correct, text).toBe(true);
  });

  it.each([
    ['emcm1-regles-en-ligne', 3, 'comportement', 'civique', ['civil']],
    ['emcm1-regles-en-ligne', 4, 'Jade', 'civilité', ['politesse', 'courtoisie', 'savoir-vivre']],
    ['emcm1-chercher-information', 4, 'son journal', 'diffuse', ['donne', 'montre', 'partage']],
    ['emcm1-chercher-information', 4, 'Une camarade', 'récepteur', ['récepteurs']],
    ['emcm1-chercher-information', 5, 'Les familles', 'récepteurs', ['le récepteur']],
    ['emcm1-respect-en-ligne', 3, 'faire preuve', 'civilité', ['civisme', 'respect', 'politesse']],
    ['emcm1-regles-en-ligne', 5, 'Malo suit', 'civilité', ['civisme']],
    ['emcm1-regles-en-ligne', 4, 'Adam ramasse', 'civisme', ['altruisme']],
    ['emcm1-respect-en-ligne', 5, 'Un seul message', 'cyberviolence', ['cyberharcèlement']],
    ['emcm1-respect-en-ligne', 4, 'Un message méchant', 'cyberviolence', ['cyberharcèlement', 'violence']],
    ['emcm1-respect-en-ligne', 5, 'Lina montre', 'civilité', ['empathie', 'politesse']],
    ['emcm1-respect-en-ligne', 3, 'harcèlement en ligne est puni', 'loi', ['règle']],
    ['emcm1-respect-en-ligne', 3, 'harcèlement en ligne est puni', 'justice', ['règle']],
    ['emcm1-respect-en-ligne', 4, 'à Alex', 'harcèlement', ['le harcèlement', 'du harcèlement', 'violence']],
    ['emcm1-respect-en-ligne', 5, 'contre Sacha', 'harcèlement', ['le harcèlement', 'du harcèlement']],
    ['emcm1-respect-en-ligne', 4, 'Un message méchant', 'cyberviolence', ['cyberviolences']],
    ['emcm1-respect-en-ligne', 4, 'des insultes en ligne', 'droit', ['le droit']],
    ['emcm1-respect-en-ligne', 5, 'rappelle la règle', 'droit', ['le droit']],
    ['emcm1-respect-en-ligne', 4, 'punit cet acte', 'loi', ['charte']],
    ['emcm1-signaler', 3, 'savoir', 'reconnaître', ['voir', 'repérer']],
    ['emcm1-signaler', 3, 'on le reconnaît', 'alerte', ['prévient', 'signale']],
    ['emcm1-signaler', 4, 'Une image', 'alerte', ['appelle', 'avertis']],
    ['emcm1-signaler', 4, 'premier verbe', 'reconnaître', ['voir']],
    ['emcm1-signaler', 4, 'Lou ', 'signale', ['montre']],
    ['emcm1-signaler', 5, 'son père', 'alerte', ['appelle']],
    ['emcm1-signaler', 5, 'Il a … le danger', 'reconnu', ['vu']],
    ['emcm1-sobriete-numerique', 3, 'effets sur', 'environnement', ['écologie']],
    ['emcm1-sobriete-numerique', 3, 'consomment de', 'énergie', ['électricité']],
    ['emcm1-sobriete-numerique', 4, 'Les serveurs consomment', 'énergie', ['électricité', 'courant']],
    ['emcm1-sobriete-numerique', 5, 'consomment-ils moins', 'énergie', ['électricité', 'courant']],
  ] as const)('%s niveau %i « %s » : une seule réponse, « %s »', (id, level, mark, good, others) => {
    // Un document porte plusieurs questions : assez de graines pour toutes les tirer.
    const q = questions(id, level, 300).find((x) => x.prompt.includes(mark))!;
    const accepts = (text: string) =>
      check(q, q.answer.kind === 'cloze' ? { kind: 'cloze', answers: [text] } : { kind: 'text', text }).correct;
    expect(accepts(good), good).toBe(true);
    for (const text of others) expect(accepts(text), text).toBe(false);
  });
});
