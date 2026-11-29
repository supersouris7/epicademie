import { describe, expect, it } from 'vitest';
import { generate } from '../catalog.ts';
import { check } from '../check.ts';
import { glossaryIssues, sourceIssues } from '../couverture.ts';
import { sensIssues } from '../sens.ts';
import { getSource, isAllowedUrl } from '../sources.ts';
import { skillLevels, type Level, type Question } from '../types.ts';
import { validateVariants } from '../validate.ts';
import { FAITS } from './situer-4e-faits.ts';
import { ENGLISH_TIME_4E_CHAPTER as CHAPTER } from './situer-4e.ts';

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
const lines = (q: Question) => (q.figure?.kind === 'document' ? q.figure.lines : []);
const yearOf = (line: string) => Number(/\b(\d{4})\b/.exec(line)?.[1]);
const WORDS = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];

describe('anglais 4e : situer dans le temps', () => {
  it('4 notions à 5 niveaux, sources, sens et mots en gras définis', () => {
    expect(CHAPTER.skills.map((s) => s.id)).toEqual([
      'a4-for-since-ago',
      'a4-dates-periodes',
      'a4-when-i-was',
      'a4-following-year',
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
      for (const qs of byLevel) expect(validateVariants(qs), skill.id).toEqual([]);
      expect(new Set(byLevel.map((qs) => qs.map((q) => q.prompt).join('|'))).size, skill.id).toBe(5);
      const reasons = new Set(byLevel.flatMap((qs) => qs.flatMap((q) => q.traps.map((t) => t.why))));
      expect(reasons.size, skill.id).toBeGreaterThanOrEqual(2);
    }
  }, 120_000);

  it('niveau 5 : document, au moins 3 trous, réponse attendue jugée juste et variable', () => {
    for (const skill of CHAPTER.skills) {
      const all = questions(skill.id, 5);
      for (const q of all) {
        expect(q.figure?.kind, skill.id).toBe('document');
        const answers = expected(q);
        expect(answers.length).toBeGreaterThanOrEqual(3);
        expect(check(q, { kind: 'cloze', answers }).correct, q.prompt).toBe(true);
      }
      expect(new Set(all.map((q) => expected(q).join())).size, skill.id).toBeGreaterThan(5);
    }
  }, 60_000);

  it('for, since, ago : un seul mot juste, ago après la durée', () => {
    const ago = find('a4-for-since-ago', 4, '(il y a trois jours');
    accepts(ago, 'three days ago', '3 days ago.');
    refuses(ago, 'ago three days', 'for three days', 'since three days');
    const since = find('a4-for-since-ago', 4, '(depuis lundi)');
    accepts(since, 'since Monday');
    refuses(since, 'for Monday', 'during Monday');
    refuses(find('a4-for-since-ago', 3, '(pendant'), 'during', 'since', 'ago');
  });

  it('for, since, ago : le nombre d’années écrit avec ago vient de la fiche', () => {
    for (const q of questions('a4-for-since-ago', 5)) {
      const move = lines(q).find((l) => l.includes('moves to Cork'))!;
      const n = 2026 - yearOf(move);
      expect(expected(q).find((a) => a.endsWith('ago'))).toBe(`${WORDS[n]} years ago`);
    }
  });

  it('dates : toutes les écritures d’une date, décennie, siècle et période', () => {
    accepts(
      find('a4-dates-periodes', 4, '(le 3 mai)'),
      'on May the third',
      'on May 3',
      'on May 3rd.',
      'on 3 May',
      'on 3rd May',
      'on the third of May',
    );
    refuses(find('a4-dates-periodes', 4, '(le 3 mai)'), 'in May 3', 'on May the three');
    accepts(
      find('a4-dates-periodes', 4, 'les années 1990'),
      'in the 1990s',
      'in the 90s',
      'in the nineties',
      'during the 1990s',
    );
    refuses(find('a4-dates-periodes', 4, 'les années 1990'), 'in the 1990', 'on the 1990s');
    accepts(find('a4-dates-periodes', 4, '(au 19e siècle)'), 'in the 19th century', 'in the nineteenth century');
    const range = find('a4-dates-periodes', 4, '(de ');
    const [, a, b] = /\(de (\d+) à (\d+)\)/.exec(range.prompt)!;
    accepts(range, `from ${a} to ${b}`, `from ${a} until ${b}`);
    refuses(range, `since ${a} to ${b}`);
  });

  it('when I was ten : âge avec be, jamais have', () => {
    const q = find('a4-when-i-was', 4, '(quand j’avais 10 ans)');
    accepts(q, 'when I was ten', 'When I was 10,', 'when I was ten years old');
    refuses(q, 'when I had ten', 'when I am ten', 'when I were ten', 'when I was ten years');
    refuses(find('a4-when-i-was', 3, 'When we …'), 'was', 'had');
  });

  it('when I was ten : l’âge de la fiche se calcule à partir de la naissance', () => {
    for (const q of questions('a4-when-i-was', 5)) {
      const born = yearOf(lines(q)[0]!);
      if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
      const i = q.answer.parts.findIndex((p) => p.endsWith(' was '));
      const line = lines(q)[i + 1]!;
      expect(expected(q)[i]).toBe(WORDS[yearOf(line) - born]);
    }
  });

  it('the following year : le point de départ est dans le passé', () => {
    const q = find('a4-following-year', 4, '(l’année suivante)');
    accepts(q, 'The following year', 'the next year,', 'a year later', 'the year after');
    accepts(q, 'In the following year,', 'during the next year');
    refuses(q, 'next year', 'last year', 'the year before', 'a year ago');
    const eve = find('a4-following-year', 4, '(la veille)');
    accepts(eve, 'the day before', 'the previous day', 'On the previous day,');
    refuses(eve, 'yesterday', 'the following day');
    accepts(find('a4-following-year', 4, '(3 ans plus tôt)'), 'three years before', '3 years earlier');
  });

  it('the following year : écarts de la fiche calculés depuis le déménagement', () => {
    for (const q of questions('a4-following-year', 5)) {
      if (q.answer.kind !== 'cloze') throw new Error('texte à trous attendu');
      const [head, ...rows] = lines(q);
      const move = yearOf(head!);
      const answers = expected(q);
      rows.forEach((row, i) => {
        const gapYears = yearOf(row) - move;
        const a = answers[i]!;
        if (a === 'following') expect(gapYears).toBe(1);
        else if (a === 'before') expect(gapYears).toBe(-1);
        else expect(a).toBe(`${WORDS[Math.abs(gapYears)]} years ${gapYears > 0 ? 'after' : 'before'}`);
      });
    }
  });
});
