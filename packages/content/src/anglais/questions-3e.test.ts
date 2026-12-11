import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { FAITS } from './questions-3e-faits.ts';
import {
  ENGLISH_QUESTIONS_LINKS_3E_CHAPTER as CHAPTER,
  HOW_GAPS,
  HOW_REWRITES,
  MESSAGE,
  PAIRS,
  pairOf,
  questionOf,
  TIME_L4,
} from './questions-3e.ts';

const LEVELS: readonly Level[] = [1, 2, 3, 4, 5];
const questions = (id: string, level: Level) => Array.from({ length: 400 }, (_, i) => generate(id, level, i + 1));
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
const blanks = (q: Question) => {
  if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
  return q.answer.blanks.map((b) => (b.mode === 'text' ? b.accepted : []));
};

describe('anglais 3e : questions et connecteurs', () => {
  it('4 notions à 5 niveaux, sources, sens et mots en gras définis', () => {
    expect(CHAPTER.skills.map((s) => s.id)).toEqual([
      'a3-questions-how',
      'a3-opposition',
      'a3-while-as-soon-as',
      'a3-britannique-americain',
    ]);
    for (const skill of CHAPTER.skills) {
      expect(skillLevels(skill)).toBe(5);
      expect(skill.lesson.sources).toContain('anglais-college-2025');
      expect(sourceIssues(skill)).toEqual([]);
      expect(glossaryIssues({ skill, chapter: CHAPTER })).toEqual([]);
      expect(skill.sens?.length).toBeGreaterThan(0);
      expect(sensIssues(skill)).toEqual([]);
      for (const id of skill.lesson.sources ?? [])
        expect(
          FAITS.some((f) => f.sourceId === id),
          `${skill.id} ${id}`,
        ).toBe(true);
      for (const s of skill.sens ?? [])
        expect(
          FAITS.some((f) => f.sourceId === s.source && f.quote === s.citation),
          s.text,
        ).toBe(true);
    }
  });

  it('chaque fait cite une source du registre (domaine autorisé) et une citation non vide', () => {
    expect(new Set(FAITS.map((f) => f.id)).size).toBe(FAITS.length);
    for (const f of FAITS) {
      const src = getSource(f.sourceId);
      expect(src, f.id).toBeDefined();
      expect(isAllowedUrl(src!.url), f.id).toBe(true);
      expect(f.quote.trim().length, f.id).toBeGreaterThan(0);
    }
  });

  it('questions valides, niveaux distincts, au moins deux erreurs typiques', () => {
    for (const skill of CHAPTER.skills) {
      const byLevel = LEVELS.map((l) => questions(skill.id, l));
      for (const qs of byLevel) {
        expect(validateVariants(qs), skill.id).toEqual([]);
        expect(new Set(qs.map((q) => JSON.stringify([q.prompt, q.figure]))).size, skill.id).toBeGreaterThanOrEqual(6);
      }
      expect(new Set(byLevel.map((qs) => qs.map((q) => q.prompt).join('|'))).size, skill.id).toBe(5);
      const reasons = new Set(byLevel.flatMap((qs) => qs.flatMap((q) => q.traps.map((t) => t.why))));
      expect(reasons.size, skill.id).toBeGreaterThanOrEqual(2);
    }
  }, 120_000);

  it('aucun signalement de lisibilité', () => {
    for (const skill of CHAPTER.skills) expect(analyzeSkill(skill, CHAPTER).counts, skill.id).toEqual({});
  }, 60_000);

  it('niveau 5 : document de 4 trous, réponses attendues jugées justes', () => {
    for (const skill of CHAPTER.skills)
      for (const q of questions(skill.id, 5)) {
        expect(q.figure?.kind, skill.id).toBe('document');
        const answers = blanks(q).map((b) => b[0]!);
        expect(answers.length).toBe(4);
        expect(check(q, { kind: 'cloze', answers }).correct, q.prompt).toBe(true);
      }
  }, 60_000);

  it('how : QCM sans « How many times » proposé contre « How often »', () => {
    for (const level of [1, 2] as const)
      for (const q of questions('a3-questions-how', level)) {
        if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
        const { options } = q.answer;
        expect(options.includes('How often') && options.includes('How many times'), q.prompt).toBe(false);
      }
  });

  it('how : autres écritures justes', () => {
    expect(HOW_GAPS.length).toBeGreaterThanOrEqual(6);
    const train = find('a3-questions-how', 3, 'do you train?');
    accepts(train, 'often', 'Many times.');
    refuses(train, 'long', 'much', 'many time');
    accepts(find('a3-questions-how', 3, 'this tree'), 'tall', 'high');
    refuses(find('a3-questions-how', 3, 'your sister'), 'high', 'long');
  });

  it('how : questions réécrites, ordre des mots et auxiliaire', () => {
    expect(HOW_REWRITES.map(questionOf)).toContain('How long did Maya stay in Dublin');
    const swim = find('a3-questions-how', 4, 'Tom swims');
    accepts(swim, 'How often does Tom swim?', 'how often does Tom swim', 'How many times a week does Tom swim ?');
    refuses(
      swim,
      'How often Tom swims?',
      'How often does Tom swims?',
      'How often Tom does swim?',
      'How long does Tom swim?',
    );
    accepts(find('a3-questions-how', 4, 'Emir is'), 'How tall is Emir?');
    refuses(find('a3-questions-how', 4, 'Emir is'), 'How tall Emir is?');
  });

  it('opposition : autres connecteurs justes sans mot français, « but » refusé', () => {
    const night = find('a3-opposition', 4, 'studied all night');
    accepts(night, 'yet', 'And yet', 'still', 'nevertheless');
    refuses(night, 'but', 'so', 'because', 'however');
    const love = find('a3-opposition', 4, 'hate cooking');
    accepts(love, 'On the contrary.', 'Quite the opposite', 'In fact');
    refuses(love, 'On the one hand', 'In the contrary');
    const rain = find('a3-opposition', 3, 'It was raining');
    accepts(rain, 'yet', 'Still');
    refuses(rain, 'but', 'so');
    refuses(find('a3-opposition', 3, 'On the … hand, it is slow'), 'another', 'one');
  });

  it('temps : futur sans will, action en cours au prétérit en be + ing', () => {
    expect(TIME_L4.length).toBeGreaterThanOrEqual(6);
    const maya = find('a3-while-as-soon-as', 4, 'as soon as Maya');
    accepts(maya, 'arrives', 'has arrived');
    refuses(maya, 'will arrive', 'arrive', 'arrived');
    const cook = find('a3-while-as-soon-as', 4, 'While Tom');
    accepts(cook, 'was cooking');
    refuses(cook, 'cooked', 'were cooking', 'is cooking');
    const soon = find('a3-while-as-soon-as', 3, 'Text me');
    accepts(soon, 'as soon as', 'Once', 'the moment');
    refuses(soon, 'when', 'as soon');
    accepts(find('a3-while-as-soon-as', 3, 'cousins will arrive'), 'in a couple of days', 'in a few days’ time');
    accepts(find('a3-while-as-soon-as', 3, 'Our town'), 'over the past years', 'In recent years.');
  });

  it('britannique et américain : paires citées, autres mots justes', () => {
    expect(new Set(PAIRS.map((p) => p.us)).size).toBe(PAIRS.length);
    for (const p of PAIRS)
      expect(
        FAITS.some((f) => f.sourceId === 'bc-british-american' && f.quote.startsWith(p.br)),
        p.br,
      ).toBe(true);
    accepts(find('a3-britannique-americain', 3, '« rubbish »'), 'trash', 'Garbage.');
    refuses(find('a3-britannique-americain', 3, '« lift »'), 'lift');
    accepts(find('a3-britannique-americain', 4, '« closet »'), 'cupboard', 'wardrobe');
    accepts(find('a3-britannique-americain', 4, '« drug store »'), 'chemist’s', "chemist's", 'pharmacy');
    accepts(find('a3-britannique-americain', 4, '« color »'), 'colour');
    refuses(find('a3-britannique-americain', 4, '« color »'), 'color');
  });

  it('britannique et américain : le message n’écrit aucun mot britannique, le mémo ne répond pas au niveau 5', () => {
    const message = MESSAGE.flat()
      .map((m) => m.sentence)
      .join(' ')
      .toLowerCase();
    const memo = CHAPTER.skills[3]!.lesson.memo.join(' ');
    for (const m of MESSAGE.flat()) {
      const { br } = pairOf(m.us);
      expect(message, br).not.toMatch(new RegExp(`\\b${br}\\b`));
      expect(memo, br).not.toContain(br);
    }
  });
});
