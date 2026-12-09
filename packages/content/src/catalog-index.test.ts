import { describe, expect, it } from 'vitest';
import { CHAPTERS, RETIRED_CHAPTERS, isContentLoaded, getSkill, generate } from './catalog.ts';
import { buildIndex } from './catalog-index.ts';
import { CATALOG_INDEX } from './catalog-index.generated.ts';

describe('index du catalogue (menus sans le contenu des matières)', () => {
  it('est à jour : sinon, le régénérer avec « pnpm catalog:index »', () => {
    expect(CATALOG_INDEX).toEqual(buildIndex(CHAPTERS, RETIRED_CHAPTERS));
  });

  it('ne contient aucun identifiant de notion en double', () => {
    const ids = [...CHAPTERS, ...RETIRED_CHAPTERS].flatMap((c) => [
      ...c.skills,
      ...(c.boss?.problems ?? []),
      ...(c.boss?.traps ?? []),
    ]);
    expect(new Set(ids.map((s) => s.id)).size).toBe(ids.length);
  });

  it('serveur et tests : toutes les matières sont installées d’emblée', () => {
    for (const subject of new Set(CHAPTERS.map((c) => c.subject))) expect(isContentLoaded(subject)).toBe(true);
    const skill = CHAPTERS[0]?.skills[0];
    expect(skill && getSkill(skill.id)?.lesson).toBeDefined();
    expect(skill && generate(skill.id, 1, 1).skillId).toBe(skill?.id);
  });
});
