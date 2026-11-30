import { beforeEach, describe, expect, it } from 'vitest';
import { chaptersOf } from '@epicademie/content';
import type { SkillProgress } from '@epicademie/shared';
import { nextOnPath, rememberLastSkill, skillPath, todayStep } from './path.ts';

const profile = { id: 'p-path', grade: '5e' as const };
const all = { canPlay: () => true, disabled: new Set<string>() };
const chapter = chaptersOf('maths', '5e')[0]!;
const [first, second] = chapter.skills.map((s) => s.id) as [string, string];
const worked = (skillId: string, lastPracticed: string): SkillProgress => ({
  skillId,
  stage: 1,
  due: null,
  attempts: 4,
  correct: 3,
  recent: [],
  maintained: 0,
  best: 4,
  lastPracticed,
});

describe('carte « Aujourd’hui »', () => {
  beforeEach(() => localStorage.clear());

  it('nouveau joueur : la première notion de maths de sa classe', () => {
    expect(todayStep(profile, [], all)).toEqual({ chapterId: chapter.id, skillId: first, resume: false });
  });

  it('reprendre : la dernière notion jouée sur l’appareil, sinon la dernière travaillée', () => {
    const progress = [worked(first, '2026-11-01'), worked(second, '2026-11-20')];
    expect(todayStep(profile, progress, all)).toMatchObject({ skillId: second, resume: true });
    rememberLastSkill(profile.id, first);
    expect(todayStep(profile, progress, all)).toMatchObject({ skillId: first, resume: true });
  });

  it('jamais une notion en maintenance ni un chapitre fermé', () => {
    rememberLastSkill(profile.id, first);
    expect(todayStep(profile, [], { ...all, disabled: new Set([first]) })).toMatchObject({ skillId: second });
    expect(todayStep(profile, [], { ...all, canPlay: () => false })).toBeNull();
  });
});

describe('suite du chemin', () => {
  it('la notion suivante (sa fiche) ; au bout, l’Épreuve lancée directement', () => {
    expect(nextOnPath(chapter.id, first, new Set())).toEqual({ chapterId: chapter.id, skillId: second });
    expect(skillPath(nextOnPath(chapter.id, first, new Set()))).toBe(
      `/jouer/entrainement/maths/${chapter.id}/${second}`,
    );
    const last = chapter.skills.at(-1)!.id;
    expect(skillPath(nextOnPath(chapter.id, last, new Set()))).toBe(`/partie/entrainement/${chapter.id}/epreuve`);
  });

  it('saute une notion en maintenance', () => {
    expect(nextOnPath(chapter.id, first, new Set([second])).skillId).not.toBe(second);
  });
});
