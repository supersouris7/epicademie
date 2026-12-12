import { describe, expect, it } from 'vitest';
import { CATALOG_INDEX } from './catalog-index.generated.ts';
import { CHAPTERS, chaptersOf, generate, getChapter, getSkill, isContentLoaded, loadContent } from './catalog-lazy.ts';

/** Ce fichier importe seulement la version « à la demande » du catalogue (celle du web) : elle démarre sur l'index. */
const firstOf = (subject: string) => {
  const chapter = CATALOG_INDEX.chapters.find((c) => c.subject === subject);
  const skill = chapter?.skills[0];
  if (!chapter || !skill) throw new Error(`aucune notion en ${subject}`);
  return { chapter, skill };
};

describe('catalogue à la demande (menus sur l’index, contenu par matière)', () => {
  it('au départ : les menus ont tout (chapitres, titres, niveaux), pas les leçons ni les questions', () => {
    const { chapter, skill } = firstOf('maths');
    expect(isContentLoaded('maths')).toBe(false);
    expect(chaptersOf('maths').map((c) => c.id)).toContain(chapter.id);
    expect(getChapter(chapter.id)?.title).toBe(chapter.title);
    expect(getSkill(skill.id)?.title).toBe(skill.title);
    expect(CHAPTERS.length).toBe(CATALOG_INDEX.chapters.length);
    expect(() => generate(skill.id, 1, 1)).toThrow(/non chargé/);
  });

  it('chargement d’une matière : ses questions se génèrent, les autres matières restent à l’index', async () => {
    const { chapter, skill } = firstOf('maths');
    const ids = CHAPTERS.map((c) => c.id);
    await loadContent(['maths']);
    await loadContent(['maths']);
    expect(isContentLoaded('maths')).toBe(true);
    expect(generate(skill.id, 1, 1).skillId).toBe(skill.id);
    expect(getSkill(skill.id)?.lesson).toBeDefined();
    expect(getChapter(chapter.id)?.skills.length).toBe(chapter.skills.length);
    // Même liste, même ordre : l'installation remplace les ébauches sur place.
    expect(CHAPTERS.map((c) => c.id)).toEqual(ids);
    expect(isContentLoaded('histoire')).toBe(false);
    const other = firstOf('histoire');
    expect(() => generate(other.skill.id, 1, 1)).toThrow(/non chargé/);
  });
});
