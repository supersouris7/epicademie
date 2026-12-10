import { describe, expect, it } from 'vitest';
import { allSkillEntries } from '../catalog.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { createRng } from '../rng.ts';
import { sensIssues } from '../sens.ts';
import type { Level } from '../types.ts';

const entries = allSkillEntries().filter((e) => e.chapter.grade === '3e' && !e.boss);
const IDS = ['em3-institutions', 'em3-elections', 'em3-citoyennete-active', 'em3-defense-engagement'];

const entry = (id: string) => {
  const found = entries.find((e) => e.skill.id === id);
  if (!found) throw new Error(`notion absente : ${id}`);
  return found;
};

describe('3e, faire vivre la démocratie (repasse)', () => {
  it.each(IDS)('%s : version 2, un sens sourcé, aucun indice du détecteur', (id) => {
    const { skill, chapter } = entry(id);
    expect(skill.version).toBe(2);
    expect(skill.sens).toHaveLength(1);
    expect(sensIssues(skill)).toEqual([]);
    expect(analyzeSkill(skill, chapter).counts).toEqual({});
  });

  it.each(IDS)('%s : l’indice d’une réponse écrite ne la contient pas', (id) => {
    const { skill } = entry(id);
    const leaks = new Set<string>();
    for (const level of [3, 4] as Level[]) {
      for (let seed = 1; seed <= 200; seed++) {
        const q = skill.generate(createRng(seed), level);
        const accepted =
          q.answer.kind === 'text'
            ? q.answer.accepted
            : q.answer.kind === 'cloze' && q.answer.blanks[0]?.mode === 'text'
              ? q.answer.blanks[0].accepted
              : [];
        for (const a of accepted) {
          const word = new RegExp(String.raw`(?<![\p{L}\p{N}])${a}(?![\p{L}\p{N}])`, 'iu');
          if (word.test(q.hint)) leaks.add(`${a} ← ${q.hint}`);
        }
      }
    }
    expect([...leaks]).toEqual([]);
  });
});
