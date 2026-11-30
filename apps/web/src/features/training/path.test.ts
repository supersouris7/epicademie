import { describe, expect, it } from 'vitest';
import { chaptersOf } from '@epicademie/content';
import { nextOnPath, skillPath } from './path.ts';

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
