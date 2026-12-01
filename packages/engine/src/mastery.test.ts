import { describe, expect, it } from 'vitest';
import type { MasteryReward } from '@epicademie/shared';
import {
  chapterCup,
  classTitle,
  lowestTier,
  missingRewards,
  nextChapterTier,
  nextTier,
  subjectTitle,
  wornTitle,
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
  const two = [...subjects, { target: 'anglais:5e', chapterIds: ['a1'] }];
  const all = [...chapters, { id: 'a1', skillIds: ['z'] }];
  const classes = [{ target: '5e' as const, subjectTargets: ['maths:5e', 'anglais:5e'] }];
  const run = (values: Record<string, number>, owned: readonly MasteryReward[] = [], list = two, of = classes) =>
    missingRewards({ chapters: all, subjects: list, classes: of, best: bests(values), owned });
  const classOnly = (list: readonly MasteryReward[]) => short(list.filter((r) => r.kind === 'classe'));

  it('rien tant qu’une matière de la classe n’a pas son trophée', () => {
    expect(classOnly(run({ a: 6, b: 6, c: 6 }))).toEqual([]);
  });

  it('palier = trophée le plus faible des matières ; tous ceux franchis d’un coup, après les autres', () => {
    const got = run({ a: 6, b: 6, c: 6, z: 4 });
    expect(classOnly(got)).toEqual(['5e bronze', '5e argent']);
    expect(got.slice(-2).map((r) => r.kind)).toEqual(['classe', 'classe']);
  });

  it('une fois par palier (idempotent)', () => {
    const values = { a: 6, b: 6, c: 6, z: 6 };
    const first = run(values);
    expect(classOnly(first)).toHaveLength(4);
    expect(run(values, first)).toEqual([]);
  });

  it('rattrapage : trophées déjà gagnés, comptés même si une notion a été ajoutée depuis', () => {
    const owned: MasteryReward[] = ['maths:5e', 'anglais:5e'].map((target) => ({
      kind: 'matiere',
      target,
      tier: 'bronze',
    }));
    expect(classOnly(run({}, owned))).toEqual(['5e bronze']);
  });

  it('matière ajoutée plus tard : paliers acquis, les suivants la comptent', () => {
    const owned = run({ a: 3, b: 3, c: 3, z: 3 });
    const grown = [{ target: '5e' as const, subjectTargets: ['maths:5e', 'anglais:5e', 'francais:5e'] }];
    const list = [...two, { target: 'francais:5e', chapterIds: ['f1'] }];
    const withNew = (f: number) =>
      missingRewards({
        chapters: [...all, { id: 'f1', skillIds: ['f'] }],
        subjects: list,
        classes: grown,
        best: bests({ a: 4, b: 4, c: 4, z: 4, f }),
        owned,
      });
    expect(classOnly(withNew(0))).toEqual([]);
    expect(classOnly(withNew(3))).toEqual([]);
    expect(classOnly(withNew(4))).toEqual(['5e argent']);
  });

  it('classe sans matière : aucun palier', () => {
    expect(classOnly(run({}, [], two, [{ target: '5e', subjectTargets: [] }]))).toEqual([]);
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

describe('titres portés', () => {
  const belt = { tier: 'or', grade: '5e' } as const;
  const insignia = { tier: 'or', grade: '5e', subjectName: 'Maths' } as const;

  it('ceinture et insigne de la même classe : la classe n’est dite qu’une fois', () => {
    expect(wornTitle(belt, insignia)).toBe('Maître de 5e · Virtuose en Maths');
  });

  it('insigne d’une autre classe, ou sans ceinture : sa classe est précisée', () => {
    expect(wornTitle(belt, { ...insignia, grade: '6e' })).toBe('Maître de 5e · Virtuose en Maths · 6e');
    expect(wornTitle(null, insignia)).toBe('Virtuose en Maths · 5e');
  });

  it('ceinture seule, ou rien', () => {
    expect(wornTitle(belt, null)).toBe('Maître de 5e');
    expect(wornTitle(null, null)).toBeNull();
  });
});
