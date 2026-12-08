import { describe, expect, it } from 'vitest';
import { chaptersOf, getChapterOfSkill, isFreeChapter, maxLevelOf } from '@epicademie/content';
import { classPool, drawFromPool, levelPools } from './class-pool.ts';

const premium = () => Promise.resolve(true);
const free = (chapterId: string) => Promise.resolve(isFreeChapter(chapterId));
const chaptersIn = (pool: readonly string[]) => [...new Set(pool.map((id) => getChapterOfSkill(id)))];

describe('réserves de questions par niveau', () => {
  it('un CM1 et un 4e reçoivent des notions de leur classe', async () => {
    for (const grade of ['cm1', '4e'] as const) {
      const pool = await classPool('maths', grade, premium);
      expect(pool.length).toBeGreaterThan(0);
      expect(chaptersIn(pool).every((c) => c?.grade === grade && c.subject === 'maths')).toBe(true);
      for (let seed = 1; seed <= 50; seed++) {
        const q = drawFromPool(pool, seed, 2);
        expect(getChapterOfSkill(q?.skillId ?? '')?.grade).toBe(grade);
      }
    }
  });

  it('famille non abonnée : chapitres gratuits seulement', async () => {
    const pool = await classPool('maths', '4e', free);
    expect(chaptersIn(pool).map((c) => c?.id)).toEqual([chaptersOf('maths', '4e')[0]?.id]);
    expect(pool.length).toBeLessThan((await classPool('maths', '4e', premium)).length);
  });

  it('Adulte : son parcours ; une matière sans parcours adulte joue la classe de repli', async () => {
    const adult = await classPool('maths', 'adulte', premium);
    expect(adult.length).toBeGreaterThan(0);
    expect(chaptersIn(adult).every((c) => c?.subject === 'maths')).toBe(true);
    const pools = await levelPools(['histoire'], 'adulte', premium);
    expect(pools.map((p) => p.subject)).toEqual(['histoire']);
    expect(chaptersIn(pools[0]?.skills ?? []).every((c) => c?.grade === '5e')).toBe(true);
  });

  it('jamais vide : sans contenu à ce niveau, repli sur la 5e puis sur les maths', async () => {
    expect((await levelPools(['maths', 'histoire'], 'cm1', premium)).length).toBeGreaterThan(0);
    expect((await levelPools(['espagnol'], 'cm1', premium)).length).toBeGreaterThan(0);
    expect(await levelPools(['maths'], '3e', () => Promise.resolve(false))).toEqual([]);
  });

  it('tirage reproductible par graine, niveau borné à celui de la notion', async () => {
    const pool = await classPool('maths', 'cm2', premium);
    expect(drawFromPool(pool, 42, 1)).toEqual(drawFromPool(pool, 42, 1));
    expect(new Set(Array.from({ length: 40 }, (_, seed) => drawFromPool(pool, seed, 1)?.skillId)).size).toBeGreaterThan(
      1,
    );
    const q = drawFromPool(pool, 42, 3);
    expect(q?.level).toBe(Math.min(3, maxLevelOf(q?.skillId ?? '')));
    expect(drawFromPool([], 42, 1)).toBeNull();
  });
});
