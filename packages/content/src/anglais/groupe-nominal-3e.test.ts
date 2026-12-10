import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { FAITS } from './groupe-nominal-3e-faits.ts';
import {
  ENGLISH_NOUN_GROUP_3E_CHAPTER as CHAPTER,
  measureForms,
  PHRASALS,
  phrasalName,
  REWRITES,
  TEXTS,
} from './groupe-nominal-3e.ts';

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
/** Réponses acceptées du trou dont la note contient `note` (document du niveau 5). */
const blankFor = (id: string, note: string) => {
  for (const q of questions(id, 5)) {
    if (q.figure?.kind !== 'document') continue;
    const found = q.figure.lines.find((l) => /^\d\. /.test(l) && l.includes(note));
    if (found) return blanks(q)[Number(found[0]) - 1]!;
  }
  throw new Error(`note introuvable : ${note}`);
};

describe('anglais 3e : groupe nominal', () => {
  it('4 notions à 5 niveaux, sources, sens et mots en gras définis', () => {
    expect(CHAPTER.skills.map((s) => s.id)).toEqual([
      'a3-phrasal-verbs',
      'a3-distributifs',
      'a3-adjectifs-composes',
      'a3-synonymes-antonymes',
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

  it('verbes à particule : chaque verbe est cité et le mémo ne donne aucune réponse du niveau 5', () => {
    for (const v of PHRASALS)
      expect(
        FAITS.some((f) => f.quote.includes(phrasalName(v)) || f.quote.includes(`${v.base}s ${v.particles[0]}`)),
        phrasalName(v),
      ).toBe(true);
    const memo = CHAPTER.skills[0]!.lesson.memo.join(' ');
    for (const q of questions('a3-phrasal-verbs', 5))
      for (const [answer] of blanks(q)) expect(memo).not.toContain(answer);
  });

  it('verbes à particule : particules, autres écritures justes', () => {
    const off = find('a3-phrasal-verbs', 3, '« annuler »');
    accepts(off, 'off', 'Off.');
    refuses(off, 'up', 'of', 'call off');
    accepts(find('a3-phrasal-verbs', 3, 'remplir un formulaire'), 'in', 'out', 'up');
    const along = find('a3-phrasal-verbs', 3, 'bien s’entendre');
    accepts(along, 'on with', 'along with');
    refuses(along, 'on', 'with');
  });

  it('verbes à particule : place du pronom', () => {
    expect(REWRITES.length).toBeGreaterThanOrEqual(6);
    const split = find('a3-phrasal-verbs', 4, 'called off');
    accepts(split, 'They called it off.', 'they called it off');
    refuses(split, 'They called off it', 'They called it');
    const joined = find('a3-phrasal-verbs', 4, 'looked into');
    accepts(joined, 'The police looked into it');
    refuses(joined, 'The police looked it into');
    const two = find('a3-phrasal-verbs', 4, 'put up with the noise');
    accepts(two, 'We put up with it.');
    refuses(two, 'We put it up with', 'We put up it with');
    accepts(find('a3-phrasal-verbs', 4, 'fill in the form'), 'I will fill it in', 'I’ll fill it in.');
    expect(blankFor('a3-phrasal-verbs', 'Trouver par hasard')).toContain('came across it');
    expect(blankFor('a3-phrasal-verbs', 'Aller chercher')).toContain('picked him up');
    expect(blankFor('a3-phrasal-verbs', 'Trouver l’idée')).toContain('came up with it');
  });

  it('distributifs : every et each acceptés ensemble, jamais proposés ensemble', () => {
    for (const q of questions('a3-distributifs', 1)) {
      if (q.answer.kind !== 'choice') throw new Error('QCM attendu');
      expect(q.answer.options.includes('Every') && q.answer.options.includes('Each'), q.prompt).toBe(false);
    }
    const seats = find('a3-distributifs', 4, 'thirty seats');
    accepts(seats, 'every', 'Each');
    refuses(seats, 'both', 'either', 'all');
    const hands = find('a3-distributifs', 4, 'my hands');
    accepts(hands, 'Both', 'both of');
    refuses(hands, 'Every', 'Either');
    const shop = find('a3-distributifs', 3, 'Every shop');
    accepts(shop, 'is');
    refuses(shop, 'are');
    expect(blankFor('a3-distributifs', 'Les deux guides')).toEqual(
      expect.arrayContaining(['Both guides', 'Both the guides', 'Both of the guides']),
    );
    expect(blankFor('a3-distributifs', 'Tous les élèves')).toEqual(
      expect.arrayContaining(['Every pupil', 'Each pupil', 'Each of the pupils']),
    );
  });

  it('adjectifs composés : tirets, unité au singulier, chiffres ou lettres', () => {
    expect(measureForms('ten', '10', ['minute'])).toEqual(['ten-minute', '10-minute']);
    const journey = find('a3-adjectifs-composes', 3, 'a journey of fifty');
    accepts(journey, 'fifty-kilometre', '50-kilometer', 'Fifty-kilometre.');
    refuses(journey, 'fifty-kilometres', 'fifty kilometre', 'kilometre-fifty');
    const eyes = find('a3-adjectifs-composes', 4, 'blue eyes');
    accepts(eyes, 'blue-eyed');
    refuses(eyes, 'blue-eye', 'blue eyed', 'blue-eyes');
    const tree = find('a3-adjectifs-composes', 4, 'four hundred years old');
    accepts(tree, 'four-hundred-year-old', '400-year-old');
    refuses(tree, 'four-hundred-years-old', 'four hundred years old');
    expect(blankFor('a3-adjectifs-composes', 'works hard')).toEqual(['hard-working', 'hardworking']);
  });

  it('synonymes et antonymes : réponses des textes présentes une seule fois, préfixes', () => {
    for (const t of TEXTS) {
      const all = t.lines.join(' ').toLowerCase();
      for (const [, , word] of t.tasks)
        expect(all.split(new RegExp(`\\b${word}\\b`)).length, `${t.title} ${word}`).toBe(2);
    }
    const happy = find('a3-synonymes-antonymes', 4, '« happy »');
    accepts(happy, 'unhappy', 'Unhappy.');
    refuses(happy, 'happy', 'inhappy', 'sad');
    accepts(find('a3-synonymes-antonymes', 4, '« satisfied »'), 'dissatisfied', 'unsatisfied');
    const small = find('a3-synonymes-antonymes', 3, '« very small »');
    accepts(small, 'tiny');
    refuses(small, 'huge', 'very small');
  });
});
