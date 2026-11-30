import { describe, expect, it } from 'vitest';
import { chaptersOf, getChapterOfSkill, isFreeChapter } from '@epicademie/content';
import { SUBJECTS, type SkillProgress } from '@epicademie/shared';
import { dueReviews, surprisePick } from './picks.ts';

const TODAY = '2026-11-30';
const open = { canPlay: () => true, disabled: new Set<string>() };
const first = (subject: string) => chaptersOf(subject, '5e')[0]!.skills[0]!.id;
const MATHS = first('maths');
const ENGLISH = first('anglais');

const progress = (skillId: string, extra: Partial<SkillProgress> = {}): SkillProgress => ({
  skillId,
  stage: 2,
  due: '2026-11-01',
  attempts: 10,
  correct: 10,
  recent: Array.from({ length: 10 }, () => true),
  maintained: 0,
  best: 5,
  lastPracticed: '2026-10-25',
  ...extra,
});

describe('révisions du jour', () => {
  const states = [progress(MATHS, { due: '2026-11-20' }), progress(ENGLISH)];

  it('toutes matières : les notions dues de chaque matière, la plus en retard d’abord', () => {
    expect(dueReviews(states, TODAY, open).map((r) => r.skillId)).toEqual([ENGLISH, MATHS]);
  });

  it('d’une matière : seulement les siennes', () => {
    expect(dueReviews(states, TODAY, { ...open, subject: 'maths' }).map((r) => r.skillId)).toEqual([MATHS]);
  });

  it('jamais une notion d’un chapitre retiré du programme', () => {
    expect(dueReviews([progress('gcm1-logement')], TODAY, open)).toEqual([]);
  });

  it('jamais une notion en maintenance, inconnue ou hors de l’accès', () => {
    expect(dueReviews(states, TODAY, { ...open, disabled: new Set([ENGLISH]) })).toHaveLength(1);
    expect(dueReviews(states, TODAY, { ...open, canPlay: () => false })).toEqual([]);
    expect(dueReviews([progress('notion-retiree')], TODAY, open)).toEqual([]);
  });
});

describe('« Surprends-moi »', () => {
  const options = { ...open, grade: '5e' as const, random: 0 };

  it('d’abord la notion à revoir', () => {
    expect(surprisePick([progress(ENGLISH)], TODAY, { ...options, random: 0.9 })?.skillId).toBe(ENGLISH);
  });

  it('sinon une notion pas encore acquise de la classe, matière au hasard parmi les jouables', () => {
    const available = SUBJECTS.filter((s) => s.available && chaptersOf(s.id, '5e').length > 0).map((s) => s.id);
    const drawn = available.map((_, i) => surprisePick([], TODAY, { ...options, random: i / available.length })!);
    expect(drawn.map((p) => getChapterOfSkill(p.skillId)?.subject)).toEqual(available);
    for (const p of drawn) {
      expect(getChapterOfSkill(p.skillId)).toMatchObject({ id: p.chapterId, grade: '5e' });
    }
  });

  it('version gratuite : seulement un chapitre ouvert', () => {
    for (const random of [0, 0.3, 0.6, 0.99]) {
      const pick = surprisePick([], TODAY, { ...options, canPlay: isFreeChapter, random });
      expect(isFreeChapter(pick!.chapterId)).toBe(true);
    }
  });

  it('tout est acquis : une notion quand même ; rien de jouable : rien', () => {
    const all = SUBJECTS.flatMap((s) => chaptersOf(s.id, '5e'))
      .flatMap((c) => c.skills)
      .map((s) => progress(s.id, { due: '2027-01-01', stage: 3 }));
    expect(surprisePick(all, TODAY, { ...options, random: 0.5 })).not.toBeNull();
    expect(surprisePick([], TODAY, { ...options, canPlay: () => false })).toBeNull();
  });
});
