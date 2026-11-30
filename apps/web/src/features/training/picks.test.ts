import { describe, expect, it } from 'vitest';
import { chaptersOf } from '@epicademie/content';
import type { SkillProgress } from '@epicademie/shared';
import { dueReviews } from './picks.ts';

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
