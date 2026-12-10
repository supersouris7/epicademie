import { describe, expect, it } from 'vitest';
import type { MasteryReward } from '@epicademie/shared';
import {
  chapterCup,
  classTierReached,
  classTierTarget,
  hasMedal,
  classTitle,
  lowestTier,
  missingRewards,
  nextChapterTier,
  nextTier,
  subjectTitle,
  bestClassTitle,
} from './mastery.ts';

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

describe('paliers de classe', () => {
  const classes = [{ target: '5e' as const, skillIds: ['a', 'b', 'c', 'z', 'y'] }];
  const run = (values: Record<string, number>, owned: readonly MasteryReward[] = [], of = classes) =>
    missingRewards({ chapters: [], subjects: [], classes: of, best: bests(values), owned });
  const classOnly = (list: readonly MasteryReward[]) => short(list.filter((r) => r.kind === 'classe'));

  it('seuils : 20 % coach, 40 % champion, 70 % maître, 100 % grand maître', () => {
    expect(classTierReached(0, 10)).toBeNull();
    expect(classTierReached(1, 10)).toBeNull();
    expect(classTierReached(2, 10)).toBe('bronze');
    expect(classTierReached(4, 10)).toBe('argent');
    expect(classTierReached(6, 10)).toBe('argent');
    expect(classTierReached(7, 10)).toBe('or');
    expect(classTierReached(9, 10)).toBe('or');
    expect(classTierReached(10, 10)).toBe('diamant');
    expect(classTierReached(0, 0)).toBeNull();
  });

  it('objectif du prochain titre : arrondi au-dessus, cohérent avec les seuils', () => {
    expect(classTierTarget('bronze', 10)).toBe(2);
    expect(classTierTarget('argent', 7)).toBe(3);
    expect(classTierReached(classTierTarget('or', 13), 13)).toBe('or');
    expect(classTierReached(classTierTarget('or', 13) - 1, 13)).toBe('argent');
    expect(hasMedal(2)).toBe(false);
    expect(hasMedal(3)).toBe(true);
  });

  it('rien sous 20 % des notions médaillées', () => {
    expect(classOnly(run({}))).toEqual([]);
    expect(classOnly(run({ a: 6 }, [], [{ target: '5e', skillIds: ['a', 'b', 'c', 'z', 'y', 'w'] }]))).toEqual([]);
  });

  it('une médaille quelconque compte ; paliers franchis d’un coup', () => {
    expect(classOnly(run({ a: 3 }))).toEqual(['5e bronze']);
    expect(classOnly(run({ a: 3, b: 6 }))).toEqual(['5e bronze', '5e argent']);
    expect(classOnly(run({ a: 3, b: 3, c: 3, z: 3 }))).toEqual(['5e bronze', '5e argent', '5e or']);
    expect(classOnly(run({ a: 3, b: 3, c: 3, z: 3, y: 3 }))).toHaveLength(4);
  });

  it('une fois par palier (idempotent)', () => {
    const first = run({ a: 3, b: 3, c: 3, z: 3, y: 3 });
    expect(run({ a: 3, b: 3, c: 3, z: 3, y: 3 }, first)).toEqual([]);
  });

  it('paliers déjà gagnés conservés si des notions sont ajoutées ; les suivants les comptent', () => {
    const owned = run({ a: 3 });
    const grown = [{ target: '5e' as const, skillIds: ['a', 'b', 'c', 'z', 'y', 'v', 'w', 'x', 'u', 't'] }];
    expect(classOnly(run({ a: 3 }, owned, grown))).toEqual([]);
    expect(classOnly(run({ a: 3, b: 3, c: 3, z: 3 }, owned, grown))).toEqual(['5e argent']);
  });

  it('classe sans notion : aucun palier', () => {
    expect(classOnly(run({}, [], [{ target: '5e', skillIds: [] }]))).toEqual([]);
  });

  it('titres de classe', () => {
    expect((['bronze', 'argent', 'or', 'diamant'] as const).map((t) => classTitle(t, '5e'))).toEqual([
      'Coach de 5e',
      'Champion de 5e',
      'Maître de 5e',
      'Grand maître de 5e',
    ]);
    expect(classTitle('or', 'adulte')).toBe('Maître · Adulte');
  });
});

describe('meilleur titre de classe', () => {
  const classe = (target: string, tier: 'bronze' | 'argent' | 'or') => ({ kind: 'classe', target, tier }) as const;

  it('le plus haut palier ; à palier égal, la classe la plus avancée', () => {
    expect(bestClassTitle([classe('6e', 'or'), classe('4e', 'bronze')])).toEqual({ tier: 'or', grade: '6e' });
    expect(bestClassTitle([classe('6e', 'argent'), classe('5e', 'argent')])).toEqual({ tier: 'argent', grade: '5e' });
  });

  it('aucun titre de classe : null, même avec un titre de matière', () => {
    expect(bestClassTitle([{ kind: 'matiere', target: 'maths:5e', tier: 'diamant' }])).toBeNull();
  });
});
