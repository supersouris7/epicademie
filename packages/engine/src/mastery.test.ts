import { describe, expect, it } from 'vitest';
import type { MasteryReward } from '@epicademie/shared';
import { chapterCup, lowestTier, missingRewards, nextChapterTier, nextTier, subjectTitle } from './mastery.ts';

const chapters = [
  { id: 'c1', skillIds: ['a', 'b'] },
  { id: 'c2', skillIds: ['c'] },
];
const subjects = [{ target: 'maths:5e', chapterIds: ['c1', 'c2'] }];
const bests =
  (values: Record<string, number>) =>
  (id: string): number =>
    values[id] ?? 0;
const missing = (values: Record<string, number>, owned: readonly MasteryReward[] = []) =>
  missingRewards({ chapters, subjects, best: bests(values), owned });
const short = (list: readonly MasteryReward[]) => list.map((r) => `${r.target} ${r.tier}`);

describe('paliers de chapitre', () => {
  it('rien tant qu’une notion n’a pas de médaille', () => {
    expect(missing({ a: 6, b: 2 })).toEqual([]);
  });

  it('coupe = médaille la plus faible du chapitre, et monte avec lui', () => {
    const [c1] = chapters;
    expect(chapterCup(c1!, bests({ a: 6, b: 3 }))).toBe('bronze');
    expect(chapterCup(c1!, bests({ a: 6, b: 5 }))).toBe('or');
    expect(chapterCup(c1!, bests({ a: 6, b: 6 }))).toBe('diamant');
    expect(lowestTier([])).toBeNull();
  });

  it('plusieurs paliers d’un coup : tous, du bronze au plus haut (cascade)', () => {
    expect(short(missing({ a: 6, b: 5 }))).toEqual(['c1 bronze', 'c1 argent', 'c1 or']);
  });

  it('prochain palier et progression ; plus rien au Diamant', () => {
    const [c1] = chapters;
    expect(nextChapterTier(c1!, bests({ a: 3 }), null)).toEqual({ tier: 'bronze', done: 1, total: 2 });
    expect(nextChapterTier(c1!, bests({ a: 4, b: 3 }), 'bronze')).toEqual({ tier: 'argent', done: 1, total: 2 });
    expect(nextTier('diamant', ['diamant'])).toBeNull();
  });
});

describe('paliers de matière', () => {
  it('tous les chapitres au moins à la coupe du palier', () => {
    expect(short(missing({ a: 4, b: 4 }))).toEqual(['c1 bronze', 'c1 argent']);
    expect(short(missing({ a: 4, b: 4, c: 3 }))).toEqual(['c1 bronze', 'c1 argent', 'c2 bronze', 'maths:5e bronze']);
  });
});

describe('rattrapage', () => {
  it('idempotent : ce qui est gagné n’est jamais redonné', () => {
    const values = { a: 6, b: 6, c: 6 };
    const first = missing(values);
    expect(first).toHaveLength(12);
    expect(missing(values, first)).toEqual([]);
  });

  it('notion ajoutée plus tard : paliers acquis, les suivants la comptent', () => {
    const owned = missing({ a: 4, b: 4, c: 4 });
    const grown = [{ id: 'c1', skillIds: ['a', 'b', 'neuve'] }, chapters[1]!];
    const after = (values: Record<string, number>) =>
      missingRewards({ chapters: grown, subjects, best: bests(values), owned });
    expect(chapterCup(grown[0]!, bests({ a: 5, b: 5 }), ['bronze', 'argent'])).toBe('argent');
    expect(after({ a: 5, b: 5, c: 5 })).toEqual([{ kind: 'chapitre', target: 'c2', tier: 'or' }]);
    expect(short(after({ a: 5, b: 5, neuve: 5, c: 5 }))).toEqual(['c1 or', 'c2 or', 'maths:5e or']);
  });
});

it('titres sobres, un par palier', () => {
  expect(subjectTitle('bronze', 'Maths', '5e')).toBe('Espoir en Maths · 5e');
  expect(subjectTitle('diamant', 'Histoire', '6e')).toBe('Prodige en Histoire · 6e');
});
