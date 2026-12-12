import { describe, expect, it } from 'vitest';
import { generate, getAnySkill } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, skillVersion, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { ENGLISH_PAST_3E_CHAPTER, VERBS_3E } from './passe-3e.ts';
import { FAITS } from './passe-3e-faits.ts';
import { IRREGULAR_VERBS } from './verbs.ts';

const SKILLS = ENGLISH_PAST_3E_CHAPTER.skills;
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const questions = (id: string, level: Level) => Array.from({ length: 600 }, (_, i) => generate(id, level, i + 1));
/** Première question dont l’énoncé contient le passage donné. */
const find = (id: string, level: Level, part: string) => {
  for (let seed = 1; seed <= 20_000; seed++) {
    const q = generate(id, level, seed);
    if (q.prompt.includes(part)) return q;
  }
  throw new Error(`question introuvable : ${part}`);
};
const text = (q: Question, t: string) => check(q, { kind: 'text', text: t }).correct;
const accepts = (q: Question, ...answers: string[]) => {
  for (const a of answers) expect(text(q, a), `${q.prompt} → ${a}`).toBe(true);
};
const refuses = (q: Question, ...answers: string[]) => {
  for (const a of answers) expect(text(q, a), `${q.prompt} → ${a}`).toBe(false);
};
const expected = (q: Question) => {
  if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
  return q.answer.blanks.map((b) => (b.mode === 'list' ? b.options[b.correct]! : b.accepted[0]!));
};
const right = (q: Question) => {
  if (q.answer.kind === 'choice') return q.answer.options[q.answer.correct]!;
  if (q.answer.kind === 'text') return q.answer.accepted[0]!;
  return expected(q).join(' ; ');
};
const lines = (q: Question) => {
  if (q.figure?.kind !== 'document') throw new Error('document attendu');
  return q.figure.lines;
};

describe('anglais 3e : les temps du passé', () => {
  it('4 notions à 5 niveaux, identifiants conservés, sources, sens et mots en gras définis', () => {
    expect(ENGLISH_PAST_3E_CHAPTER.id).toBe('a3-present-perfect');
    expect(SKILLS.map((s) => s.id)).toEqual([
      'a3-present-perfect',
      'a3-past-perfect',
      'a3-preterit-be-ing',
      'a3-choisir-temps',
    ]);
    expect(skillVersion(getAnySkill('a3-present-perfect'))).toBe(2);
    for (const skill of SKILLS) {
      expect(skillLevels(skill)).toBe(5);
      expect(skill.lesson.sources).toEqual(expect.arrayContaining(['anglais-college-2025', 'cycle4-2020']));
      expect(sourceIssues(skill)).toEqual([]);
      expect(glossaryIssues({ skill, chapter: ENGLISH_PAST_3E_CHAPTER })).toEqual([]);
      expect(skill.sens?.length).toBeGreaterThan(0);
      expect(sensIssues(skill)).toEqual([]);
      for (const id of skill.lesson.sources ?? [])
        expect(
          FAITS.some((f) => f.sourceId === id),
          `${skill.id} ${id}`,
        ).toBe(true);
    }
  });

  it('chaque fait cite une source du registre (domaine autorisé) et une citation non vide', () => {
    expect(new Set(FAITS.map((f) => f.id)).size).toBe(FAITS.length);
    for (const f of FAITS) {
      const source = getSource(f.sourceId);
      expect(source, f.id).toBeDefined();
      expect(isAllowedUrl(source!.url), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
  });

  it('formes des verbes : tableau des irréguliers, -ed ou -d ailleurs (stop double le p)', () => {
    for (const v of Object.values(VERBS_3E)) {
      const known = IRREGULAR_VERBS.find((x) => x.base === v.base);
      const regular = v.base === 'stop' ? 'stopped' : v.base.endsWith('e') ? `${v.base}d` : `${v.base}ed`;
      expect([v.past, v.participle], v.base).toEqual(known ? [known.past[0], known.participle] : [regular, regular]);
    }
  });

  it('questions valides, niveaux distincts, erreurs typiques, lisibilité sans signalement', () => {
    for (const skill of SKILLS) {
      const byLevel = LEVELS.map((l) => questions(skill.id, l));
      for (const qs of byLevel) expect(validateVariants(qs), skill.id).toEqual([]);
      expect(new Set(byLevel.map((qs) => qs.map((q) => q.prompt).join('|'))).size, skill.id).toBe(5);
      const reasons = new Set(byLevel.flatMap((qs) => qs.flatMap((q) => q.traps.map((t) => t.why))));
      expect(reasons.size, skill.id).toBeGreaterThanOrEqual(2);
      const report = analyzeSkill(skill, ENGLISH_PAST_3E_CHAPTER);
      expect({ counts: report.counts, words: report.words }, skill.id).toEqual({ counts: {}, words: [] });
    }
  }, 120_000);

  it('la dernière bulle donne la réponse attendue', () => {
    for (const skill of SKILLS)
      for (const level of LEVELS)
        for (const q of questions(skill.id, level)) expect(q.steps.at(-1), q.prompt).toContain(right(q));
  }, 60_000);

  it('niveau 5 : document, au moins 4 trous, réponse attendue jugée juste, réponses variées', () => {
    for (const skill of SKILLS) {
      const qs = questions(skill.id, 5);
      for (const q of qs) {
        expect(q.figure?.kind, skill.id).toBe('document');
        const answers = expected(q);
        expect(answers.length).toBeGreaterThanOrEqual(4);
        expect(check(q, { kind: 'cloze', answers }).correct, q.prompt).toBe(true);
      }
      expect(new Set(qs.map((q) => expected(q).join())).size, skill.id).toBeGreaterThan(5);
    }
  }, 60_000);

  it('present perfect ou prétérit : le moment décide', () => {
    for (const q of questions('a3-present-perfect', 3)) {
      const open = /so far|up to now|since /.test(q.prompt.split('« ')[2]!);
      expect(/^(has|have) /.test(right(q)), q.prompt).toBe(open);
    }
    for (const q of questions('a3-present-perfect', 2))
      expect(right(q).startsWith('has '), q.prompt).toBe(q.prompt.includes('since '));
    const past = find(
      'a3-present-perfect',
      3,
      '« to take » au prétérit simple ou au present perfect simple : « Tom … twenty photos last week',
    );
    accepts(past, 'took', 'Took.');
    refuses(past, 'has taken', 'taken', 'take');
    const open = find('a3-present-perfect', 3, 'Tom … twenty photos so far');
    accepts(open, 'has taken', '’s taken', "'s taken");
    refuses(open, 'took', 'has took', 'have taken');
    const no = find('a3-present-perfect', 4, 'Tom … any photos so far');
    accepts(no, 'hasn’t taken', 'has not taken', "hasn't taken");
    refuses(no, 'didn’t take', 'hasn’t took');
  });

  it('present perfect, niveau 5 : le nombre écrit suit la fiche', () => {
    const words = ['', '', 'two', 'three', 'four', 'five'];
    for (const q of questions('a3-present-perfect', 5)) {
      const n = Number(/maintenant : (\d)/.exec(lines(q).join(' '))![1]);
      if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
      expect(q.answer.parts.join(' ')).toMatch(new RegExp(`${words[n]} \\w+ so far`));
      expect(expected(q).at(-2)).toBe('Have');
      expect(['visited', 'seen']).toContain(expected(q).at(-1));
    }
  });

  it('past perfect : had puis participe passé, ordre des actions', () => {
    const q = find('a3-past-perfect', 3, '« When Tom arrived at the stadium');
    accepts(q, 'had started', '’d started', 'had already started.');
    refuses(q, 'started', 'has started', 'had start');
    for (const order of questions('a3-past-perfect', 4)) {
      const answers = expected(order);
      expect(answers.filter((a) => a.startsWith('had '))).toHaveLength(1);
    }
  });

  it('past perfect, niveau 5 : les heures justifient les temps', () => {
    for (const q of questions('a3-past-perfect', 5)) {
      const hours = lines(q)
        .map((l) => Number(l.split(' : ')[0]))
        .sort((a, b) => a - b);
      expect(hours).toHaveLength(4);
      const answers = expected(q);
      expect(answers[1]).toMatch(/^had /);
      expect(answers[2]).toMatch(/^hadn’t /);
      expect([answers[0], answers[3]].some((a) => a!.startsWith('had'))).toBe(false);
    }
  });

  it('prétérit be + ing : accord, verbes d’état au prétérit simple', () => {
    for (const q of questions('a3-preterit-be-ing', 3))
      expect(right(q).startsWith(/, \w+ and \w+ … /.test(q.prompt) ? 'were ' : 'was '), q.prompt).toBe(true);
    const need = find('a3-preterit-be-ing', 4, 'Tom avait besoin d’une douche');
    accepts(need, 'needed');
    refuses(need, 'was needing', 'needs');
    const cook = find('a3-preterit-be-ing', 4, 'Tom préparait le dîner');
    accepts(cook, 'was cooking');
    refuses(cook, 'cooked', 'cooking');
  });

  it('choisir : chaque situation mène à un seul temps', () => {
    const play = (cue: string) =>
      find(
        'a3-choisir-temps',
        3,
        `« to play » au bon temps (présent simple ou be + ing, prétérit simple ou be + ing, present perfect, past perfect). Situation : ${cue}. « ${cue === 'bilan avant un moment passé' ? 'By the time the club closed, ' : cue === 'en ce moment même' ? 'Look! ' : cue === 'fait terminé, daté dans le passé' ? 'Yesterday, ' : ''}Tom `,
      );
    accepts(play('habitude d’aujourd’hui'), 'plays');
    accepts(play('en ce moment même'), 'is playing', '’s playing');
    accepts(play('fait terminé, daté dans le passé'), 'played');
    accepts(play('action déjà en cours à ce moment passé'), 'was playing');
    accepts(play('bilan jusqu’à maintenant'), 'has played');
    accepts(play('bilan avant un moment passé'), 'had played', '’d played');
    refuses(play('bilan avant un moment passé'), 'has played', 'played');
  });

  it('choisir : négation propre à chaque temps', () => {
    const no = (start: string) => find('a3-choisir-temps', 4, start);
    accepts(no('« Tom … any posters so far'), 'hasn’t painted', 'has not painted');
    accepts(no('« Tom … any posters even once last week'), 'didn’t paint', 'did not paint');
    accepts(no('« When the phone rang, Tom … posters'), 'wasn’t painting');
    accepts(no('« By the time the club closed, Tom … any posters'), 'hadn’t painted', 'had not painted');
    accepts(no('« Look! Tom … posters right now'), 'isn’t painting', '’s not painting');
    const habit = no('« Tom … posters on Saturdays');
    accepts(habit, 'doesn’t paint', 'does not paint');
    refuses(habit, 'don’t paint', 'doesn’t paints', 'isn’t painting');
  });
});
