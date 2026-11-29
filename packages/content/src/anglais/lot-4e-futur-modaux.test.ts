import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { FAITS as FUTURE_FACTS } from './futur-4e-faits.ts';
import { ENGLISH_FUTURE_4E_CHAPTER } from './futur-4e.ts';
import { FAITS as MODAL_FACTS } from './modaux-pronoms-4e-faits.ts';
import { ENGLISH_MODALS_PRONOUNS_4E_CHAPTER } from './modaux-pronoms-4e.ts';

const CHAPTERS = [
  { chapter: ENGLISH_FUTURE_4E_CHAPTER, facts: FUTURE_FACTS },
  { chapter: ENGLISH_MODALS_PRONOUNS_4E_CHAPTER, facts: MODAL_FACTS },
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

describe('anglais 4e : futur et conditionnel, modaux et pronoms', () => {
  it('7 notions à 5 niveaux, sources, sens et mots en gras définis', () => {
    expect(SKILLS.map((s) => s.skill.id)).toEqual([
      'a4-futur-trois-formes',
      'a4-would',
      'a4-politesse',
      'a4-probabilite',
      'a4-reflechis',
      'a4-each-other',
      'a4-ami-de-mine',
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

  it('futur : une situation décidée à l’instant attend will, un signe visible be going to', () => {
    const phone = find('a4-futur-trois-formes', 4, 'Le téléphone sonne');
    accepts(phone, 'will answer', '’ll answer.');
    refuses(phone, 'am going to answer', 'am answering', 'will to answer');
    const sky = find('a4-futur-trois-formes', 4, 'Le ciel est tout noir');
    accepts(sky, 'is going to rain', '’s going to rain');
    refuses(sky, 'will rain', 'is raining');
    const date = find('a4-futur-trois-formes', 4, 'au musée');
    accepts(date, 'am meeting', '’m going to meet');
    refuses(date, 'will meet');
  });

  it('futur : un signe visible n’admet jamais une action déjà en cours', () => {
    const sneeze = find('a4-futur-trois-formes', 4, 'pas encore éternué');
    accepts(sneeze, 'is going to sneeze');
    for (const q of questions('a4-futur-trois-formes', 4))
      expect(q.prompt).not.toMatch(/ses yeux se ferment|loin devant|lèvent les bras/);
  });

  it('would : base verbale, négation et question, pronom accepté', () => {
    const no = find('a4-would', 4, 'négative : « Tom would visit');
    accepts(no, 'Tom wouldn’t visit the castle.', 'He would not visit the castle');
    refuses(no, 'Tom wouldn’t to visit the castle', 'Tom won’t visit the castle');
    const ask = find('a4-would', 4, 'oui ou non) : « Lisa would visit');
    accepts(ask, 'Would Lisa visit the castle?', 'Would she visit the castle');
    refuses(ask, 'Would Lisa visits the castle?');
  });

  it('politesse : virgule et ordre de please tolérés, ordre direct refusé', () => {
    const q = find('a4-politesse', 4, '« Open the window. »');
    accepts(
      q,
      'Could you open the window, please?',
      'Would you please open the window',
      'Could you open the window please ?',
    );
    refuses(q, 'Open the window, please', 'Could you to open the window, please?');
    accepts(q, 'Please could you open the window?', 'Please, would you open the window');
    accepts(
      find('a4-politesse', 4, '« a sandwich »'),
      'Would you like a sandwich?',
      'Would you like to eat a sandwich?',
    );
  });

  it('politesse : formule à retrouver, selon qui agit', () => {
    const ask = find('a4-politesse', 3, 'demande très polie');
    accepts(ask, 'Could you', 'would you');
    refuses(ask, 'Can you', 'Can I');
    const help = find('a4-politesse', 3, 'proposer ton aide');
    accepts(help, 'Can I', 'Shall I', 'May I', 'Should I');
    refuses(help, 'Could you');
  });

  it('probabilité : synonymes du possible et de l’impossible', () => {
    const may = find('a4-probabilite', 4, 'Perhaps Tom will join us');
    accepts(may, 'Tom may join us.', 'Tom might join us', 'Tom could join us');
    refuses(may, 'Tom must join us', 'Tom can join us', 'Tom mays join us');
    const no = find('a4-probabilite', 4, 'impossible that Emir is at school');
    accepts(no, 'Emir can’t be at school.', 'Emir cannot be at school');
    refuses(no, 'Emir mustn’t be at school', 'Emir can be at school');
    accepts(
      find('a4-probabilite', 4, 'Sometimes dogs'),
      'Dogs can be noisy.',
      'Dogs can sometimes be noisy',
      'Sometimes dogs can be noisy.',
      'Sometimes, dogs can be noisy',
      'Dogs can be noisy sometimes',
    );
    accepts(find('a4-probabilite', 4, 'sure Tom is at home'), 'He must be at home.');
  });

  it('réfléchis : le pronom suit le sujet ; aucun animal pour itself', () => {
    const q = find('a4-reflechis', 3, 'Tom introduced');
    accepts(q, 'himself');
    refuses(q, 'him', 'hisself', 'themselves');
    for (const s of questions('a4-reflechis', 3)) expect(s.prompt).not.toMatch(/\b(cat|dog)\b/i);
  });

  it('each other : one another accepté, themselves refusé pour une action réciproque', () => {
    const q = find('a4-each-other', 4, 'Tom helps Lisa. Lisa helps Tom.');
    accepts(q, 'They help each other.', 'Tom and Lisa help one another');
    refuses(q, 'They help themselves', 'They helps each other', 'They helped each other');
    for (const d of questions('a4-each-other', 5)) {
      const kinds = new Set(expected(d));
      expect(kinds).toEqual(new Set(['each other', 'themselves']));
    }
  });

  it('each other : une action sur soi s’écrit avec himself et herself, jamais avec le prénom répété', () => {
    for (const level of [2, 3, 5] as const)
      for (const q of questions('a4-each-other', level)) {
        const shown = [q.prompt, ...(q.figure?.kind === 'document' ? q.figure.lines : [])].join(' ');
        expect(shown).not.toMatch(/\b(Tom|Emir|Sam|Leo|Lisa|Maya|Ana|Nina) \w+( to| at)? \1\b/);
        expect(shown).not.toMatch(/\b(helps|thanks) (himself|herself)\b/);
      }
  }, 30_000);

  it('a friend of mine : pronom possessif ou nom avec ’s après of', () => {
    const mine = find('a4-ami-de-mine', 4, '« one of my friends »');
    accepts(mine, 'a friend of mine.');
    refuses(mine, 'a friend of me', 'a friend of my', 'a friend of I');
    const named = find('a4-ami-de-mine', 4, '« one of Tom’s friends »');
    accepts(named, 'a friend of Tom’s');
    refuses(named, 'a friend of Tom');
  });
});
