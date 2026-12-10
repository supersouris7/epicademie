import { describe, expect, it } from 'vitest';
import { allSkillEntries } from '../catalog.ts';
import { analyzeSkill } from '../lisibilite.ts';
import { sensIssues } from '../sens.ts';

const entries = allSkillEntries().filter((e) => e.chapter.grade === '4e' && !e.boss);
const IDS = ['em4-expression-en-ligne', 'em4-limites-expression', 'em4-medias-presse', 'em4-information'];

describe('4e, liberté d’expression (repasse)', () => {
  it.each(IDS)('%s : version 2, un sens sourcé, aucun indice du détecteur', (id) => {
    const entry = entries.find((e) => e.skill.id === id);
    if (!entry) throw new Error(`notion absente : ${id}`);
    expect(entry.skill.version).toBe(2);
    expect(entry.skill.sens).toHaveLength(1);
    expect(sensIssues(entry.skill)).toEqual([]);
    expect(analyzeSkill(entry.skill, entry.chapter).counts).toEqual({});
  });
});
