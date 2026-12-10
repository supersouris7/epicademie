import { describe, expect, it } from 'vitest';
import { chaptersOf } from '@epicademie/content';
import type { SkillProgress } from '@epicademie/shared';
import { chapterStart, nextOnPath, skillPath } from './path.ts';

const chapter = chaptersOf('maths', '5e')[0]!;
const [first, second] = chapter.skills.map((s) => s.id) as [string, string];

describe('suite du chemin', () => {
  it('la notion suivante (sa fiche) ; au bout, plus d’étape', () => {
    expect(nextOnPath(chapter.id, first, new Set())).toEqual({ chapterId: chapter.id, skillId: second });
    expect(skillPath({ chapterId: chapter.id, skillId: second })).toBe(
      `/jouer/entrainement/maths/${chapter.id}/${second}`,
    );
    expect(nextOnPath(chapter.id, chapter.skills.at(-1)!.id, new Set())).toBeNull();
  });

  it('saute une notion en maintenance', () => {
    expect(nextOnPath(chapter.id, first, new Set([second]))?.skillId).not.toBe(second);
  });
});

describe('« Jouer » sur un chapitre', () => {
  const done = (skillId: string): [string, SkillProgress] => [
    skillId,
    {
      skillId,
      stage: 1,
      due: null,
      attempts: 5,
      correct: 5,
      recent: [],
      maintained: 0,
      best: 5,
      lastPracticed: '2026-11-20',
    },
  ];

  it('la première notion à acquérir ; la première si tout l’est ; rien si tout est en maintenance', () => {
    expect(chapterStart(chapter, new Map(), new Set())?.skillId).toBe(first);
    expect(chapterStart(chapter, new Map([done(first)]), new Set())?.skillId).toBe(second);
    const all = new Map(chapter.skills.map((s) => done(s.id)));
    expect(chapterStart(chapter, all, new Set())?.skillId).toBe(first);
    expect(chapterStart(chapter, new Map(), new Set(chapter.skills.map((s) => s.id)))).toBeNull();
  });
});
