import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { IRREGULAR_VERBS } from './verbs.ts';
import { VERBS } from './outils-4e.ts';
import { FAITS as PAST_FACTS } from './passe-4e-faits.ts';
import { ENGLISH_PAST_4E_CHAPTER } from './passe-4e.ts';
import { FAITS as PERFECT_FACTS } from './parfait-4e-faits.ts';
import { ENGLISH_PERFECT_4E_CHAPTER, NOW_YEAR } from './parfait-4e.ts';

const CHAPTERS = [
  { chapter: ENGLISH_PAST_4E_CHAPTER, facts: PAST_FACTS },
  { chapter: ENGLISH_PERFECT_4E_CHAPTER, facts: PERFECT_FACTS },
];
const SKILLS = CHAPTERS.flatMap(({ chapter, facts }) => chapter.skills.map((skill) => ({ skill, chapter, facts })));
const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const questions = (id: string, level: Level) => Array.from({ length: 600 }, (_, i) => generate(id, level, i + 1));
const find = (id: string, level: Level, part: string) => {
  const q = questions(id, level).find((x) => x.prompt.includes(part));
  if (!q) throw new Error(`question introuvable : ${part}`);
  return q;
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
const lines = (q: Question) => {
  if (q.figure?.kind !== 'document') throw new Error('document attendu');
  return q.figure.lines;
};

describe('anglais 4e : raconter au passé, present perfect', () => {
  it('8 notions à 5 niveaux, sources, sens et mots en gras définis', () => {
    expect(SKILLS.map((s) => s.skill.id)).toEqual([
      'a4-preterit-simple',
      'a4-preterit-be-ing',
      'a4-choisir-passe',
      'a4-marqueurs-passe',
      'a4-pp-formation',
      'a4-pp-for-since',
      'a4-pp-ou-preterit',
      'a4-pp-ever-yet',
    ]);
    for (const { skill, chapter, facts } of SKILLS) {
      expect(skillLevels(skill)).toBe(5);
      expect(skill.lesson.sources).toContain('anglais-college-2025');
      expect(sourceIssues(skill)).toEqual([]);
      expect(glossaryIssues({ skill, chapter })).toEqual([]);
      expect(skill.sens?.length).toBeGreaterThan(0);
      expect(sensIssues(skill)).toEqual([]);
      for (const id of skill.lesson.sources ?? [])
        expect(
          facts.some((f) => f.sourceId === id),
          `${skill.id} ${id}`,
        ).toBe(true);
    }
  });

  it('chaque fait cite une source du registre (domaine autorisé) et une citation non vide', () => {
    for (const { facts } of CHAPTERS) {
      expect(new Set(facts.map((f) => f.id)).size).toBe(facts.length);
      for (const f of facts) {
        const src = getSource(f.sourceId);
        expect(src, f.id).toBeDefined();
        expect(isAllowedUrl(src!.url), f.id).toBe(true);
        expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
      }
    }
  });

  it('formes des verbes : tableau des irréguliers, -ed ou -d ailleurs', () => {
    for (const v of VERBS) {
      const known = IRREGULAR_VERBS.find((x) => x.base === v.base);
      if (known) expect([v.past, v.participle]).toEqual([known.past[0], known.participle]);
      else expect(v.past, v.base).toBe(v.base.endsWith('e') ? `${v.base}d` : `${v.base}ed`);
    }
  });

  it('questions valides, niveaux distincts, au moins deux erreurs typiques', () => {
    for (const { skill } of SKILLS) {
      const byLevel = LEVELS.map((l) => questions(skill.id, l));
      for (const qs of byLevel) expect(validateVariants(qs), skill.id).toEqual([]);
      expect(new Set(byLevel.map((qs) => qs.map((q) => q.prompt).join('|'))).size, skill.id).toBe(5);
      const reasons = new Set(byLevel.flatMap((qs) => qs.flatMap((q) => q.traps.map((t) => t.why))));
      expect(reasons.size, skill.id).toBeGreaterThanOrEqual(2);
    }
  }, 120_000);

  it('niveau 5 : document, au moins 3 trous, réponse attendue jugée juste', () => {
    for (const { skill } of SKILLS)
      for (const q of questions(skill.id, 5)) {
        expect(q.figure?.kind, skill.id).toBe('document');
        const answers = expected(q);
        expect(answers.length).toBeGreaterThanOrEqual(3);
        expect(check(q, { kind: 'cloze', answers }).correct, q.prompt).toBe(true);
      }
  }, 60_000);

  it('niveau 5 : les réponses changent d’une graine à l’autre', () => {
    for (const { skill } of SKILLS)
      expect(new Set(questions(skill.id, 5).map((q) => expected(q).join())).size, skill.id).toBeGreaterThan(5);
  }, 30_000);

  it('prétérit simple : didn’t ou did not, pronom accepté, base obligatoire', () => {
    const visit = find('a4-preterit-simple', 4, 'négative : « Tom visited the castle yesterday');
    accepts(visit, 'Tom didn’t visit the castle yesterday.', 'Yesterday, he did not visit the castle');
    refuses(visit, 'Tom didn’t visited the castle yesterday', 'Tom not visited the castle yesterday');
    const ask = find('a4-preterit-simple', 4, 'oui ou non) : « Lisa visited the castle yesterday');
    accepts(ask, 'Did Lisa visit the castle yesterday?', 'Did she visit the castle yesterday');
    refuses(ask, 'Did Lisa visited the castle yesterday?');
  });

  it('prétérit be + ing : accord de be et orthographe', () => {
    const q = find('a4-preterit-be-ing', 3, '« to write »');
    const sujet = /, (.+?) … /.exec(q.prompt)![1]!;
    const good = sujet.includes(' and ') ? 'were writing' : 'was writing';
    accepts(q, good);
    refuses(q, 'writing', good.replace('writing', 'writeing'), good.replace('writing', 'write'));
  });

  it('choisir : le fait soudain au prétérit simple, l’action longue en be + ing', () => {
    for (const level of [3, 4, 5] as const)
      for (const q of questions('a4-choisir-passe', level)) {
        const answers = expected(q);
        expect(answers.filter((a) => /^was \w+ing$/.test(a))).toHaveLength(1);
      }
  });

  it('marqueurs : ago après la durée, nombre de jours calculé d’après le carnet', () => {
    const q = find('a4-marqueurs-passe', 4, 'il y a deux jours');
    accepts(q, 'two days ago', '2 days ago.');
    refuses(q, 'ago two days', 'since two days', 'for two days');
    accepts(find('a4-marqueurs-passe', 4, 'il y a une semaine'), 'a week ago', 'one week ago', '1 week ago');
    accepts(find('a4-marqueurs-passe', 4, 'il y a une heure'), 'an hour ago', 'one hour ago', '1 hour ago');
    const week = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const numbers = ['', '', 'two', 'three', 'four'];
    for (const d of questions('a4-marqueurs-passe', 5)) {
      const [today, past] = lines(d) as [string, string];
      const gap = week.indexOf(today.replace(/Today is |\./g, '')) - week.indexOf(past.split(':')[0]!);
      expect(gap).toBeGreaterThanOrEqual(2);
      const answers = expected(d);
      expect(answers.filter((x) => x.endsWith(' days ago'))).toEqual([`${numbers[gap]} days ago`]);
      expect(check(d, { kind: 'cloze', answers }).correct).toBe(true);
    }
  });

  it('present perfect : contraction acceptée, prétérit refusé', () => {
    const q = find('a4-pp-formation', 3, '« to eat » au present perfect : « Tom ');
    accepts(q, 'has eaten', '’s eaten');
    refuses(q, 'has ate', 'have eaten', 'eaten', 'ate');
  });

  it('for et since : durée ou point de départ, années calculées', () => {
    accepts(find('a4-pp-for-since', 4, 'depuis trois jours'), 'for three days', 'for 3 days');
    refuses(find('a4-pp-for-since', 4, 'depuis trois jours'), 'since three days', 'three days ago');
    accepts(find('a4-pp-for-since', 4, 'depuis lundi'), 'since Monday');
    const numbers = ['', '', 'two', 'three', 'four', 'five', 'six'];
    for (const q of questions('a4-pp-for-since', 5)) {
      const year = Number(/June (\d{4})/.exec(lines(q)[0]!)![1]);
      expect(expected(q)).toContain(`${numbers[NOW_YEAR - year]} years`);
    }
  });

  it('present perfect ou prétérit : le marqueur décide', () => {
    for (const q of questions('a4-pp-ou-preterit', 3)) {
      const open = /so far|up to now|since /.test(q.prompt.split('« to ')[1]!);
      if (q.answer.kind !== 'text') throw new Error('saisie attendue');
      expect(/^(has|have) /.test(q.answer.accepted[0]!), q.prompt).toBe(open);
    }
  });

  it('ever, never, already, yet : places acceptées', () => {
    const yet = find('a4-pp-ever-yet', 4, 'Tom n’a pas encore fini la maquette');
    accepts(yet, 'Tom hasn’t finished the model yet.', 'He has not yet finished the model');
    refuses(yet, 'Tom has finished the model yet', 'Tom hasn’t finished the model already');
    const never = find('a4-pp-ever-yet', 4, 'Tom n’a jamais vu de baleine');
    accepts(never, 'Tom has never seen a whale.', 'He’s never seen a whale');
    refuses(never, 'Tom hasn’t never seen a whale');
    const ever = find('a4-pp-ever-yet', 4, 'Est-ce que Tom a déjà vu une baleine');
    accepts(ever, 'Has Tom ever seen a whale?');
    refuses(ever, 'Has Tom seen a whale ever?');
    const done = find('a4-pp-ever-yet', 4, 'Tom a déjà acheté les billets');
    accepts(done, 'Tom’s already bought the tickets.', 'He’s bought the tickets already');
    accepts(yet, 'He’s not yet finished the model');
  });
});
