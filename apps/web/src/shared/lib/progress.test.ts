import { describe, expect, it } from 'vitest';
import type { SkillProgress } from '@epicademie/shared';
import { chapterProgress, masteryOf } from './progress.ts';

const state = (skillId: string, over: Partial<SkillProgress> = {}): SkillProgress => ({
  skillId,
  stage: 1,
  due: null,
  lastPracticed: null,
  attempts: 4,
  correct: 3,
  recent: [true, true, true, false],
  maintained: 0,
  best: 0,
  ...over,
});

describe('progression', () => {
  it('compte notions commencées et acquises (or)', () => {
    const states = new Map([
      ['a', state('a', { best: 5 })],
      ['b', state('b', { due: '2026-11-10' })],
    ]);
    expect(chapterProgress(['a', 'b', 'c'], states)).toEqual({ total: 3, acquired: 1, started: 2 });
  });

  it('niveau affiché tiré de la médaille', () => {
    expect(masteryOf(undefined).id).toBe('non-evalue');
    expect(masteryOf(state('a', { attempts: 0 })).id).toBe('non-evalue');
    expect(masteryOf(state('a', { best: 5 })).label).toBe('Acquise');
    expect(masteryOf(state('a', { best: 4 })).label).toBe('Presque acquise');
    expect(masteryOf(state('a', { best: 3 })).label).toBe('En progrès');
    expect(masteryOf(state('a', { best: 1 })).label).toBe('À renforcer');
    expect(masteryOf(state('a', { best: 6 }), 'fille').label).toBe('Maîtrisée seule');
    expect(masteryOf(state('a', { best: 6 }), 'garcon').label).toBe('Maîtrisée seul');
    expect(masteryOf(state('a', { best: 6 }), null).label).toBe('Maîtrisée sans aide');
  });
});
