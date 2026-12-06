import type { SubjectId } from '@epicademie/shared';
import type { Chapter, Skill } from './types.ts';

/**
 * Index du catalogue (ADR 0061) : ce qu'il faut pour afficher les menus et la progression sans le contenu
 * des matières. Généré à partir du catalogue complet par `apps/web/scripts/catalog-index.ts`,
 * gardé à jour par `catalog-index.test.ts`
 * (`pnpm catalog:index`).
 */
export type IndexSkill = Pick<Skill, 'id' | 'title' | 'levels' | 'version' | 'mental' | 'tools'>;

export interface IndexChapter extends Pick<Chapter, 'id' | 'subject' | 'grade' | 'domain' | 'title' | 'retired'> {
  readonly skills: readonly IndexSkill[];
  readonly boss?: { readonly problems: readonly IndexSkill[]; readonly traps: readonly IndexSkill[] };
}

export interface CatalogIndex {
  readonly chapters: readonly IndexChapter[];
  readonly retired: readonly IndexChapter[];
}

const toIndexSkill = (s: Skill): IndexSkill => ({
  id: s.id,
  title: s.title,
  ...(s.levels === undefined ? {} : { levels: s.levels }),
  ...(s.version === undefined ? {} : { version: s.version }),
  ...(s.mental === undefined ? {} : { mental: s.mental }),
  ...(s.tools === undefined ? {} : { tools: s.tools }),
});

/** Chapitre du catalogue complet, réduit à son index. */
const toIndexChapter = (c: Chapter): IndexChapter => ({
  id: c.id,
  subject: c.subject,
  grade: c.grade,
  domain: c.domain,
  title: c.title,
  ...(c.retired === undefined ? {} : { retired: c.retired }),
  skills: c.skills.map(toIndexSkill),
  ...(c.boss ? { boss: { problems: c.boss.problems.map(toIndexSkill), traps: c.boss.traps.map(toIndexSkill) } } : {}),
});

/** Ordre des matières dans l'index (donc dans `CHAPTERS`) ; au sein d'une matière, l'ordre du catalogue. */
const ORDER: readonly SubjectId[] = ['maths', 'anglais', 'espagnol', 'sciences', 'geographie', 'histoire', 'francais'];
const byOrder = (list: readonly Chapter[]) =>
  [...list].sort((a, b) => ORDER.indexOf(a.subject) - ORDER.indexOf(b.subject));

/** Index du catalogue complet (chapitres jouables, puis chapitres retirés). */
export const buildIndex = (chapters: readonly Chapter[], retired: readonly Chapter[]): CatalogIndex => ({
  chapters: byOrder(chapters).map(toIndexChapter),
  retired: byOrder(retired).map(toIndexChapter),
});
