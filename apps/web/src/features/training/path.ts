import { getOpenChapter, type Chapter } from '@epicademie/content';
import { acquired } from '@epicademie/engine';
import type { SkillProgress } from '@epicademie/shared';

/** Chemin des notions de l'Entraînement : adresse d'une notion et notion suivante. */

export interface Step {
  readonly chapterId: string;
  readonly skillId: string;
}

/** Fiche d'une notion (« Le truc à retenir » avant la série). */
export function skillPath({ chapterId, skillId }: Step): string {
  return `/jouer/entrainement/${getOpenChapter(chapterId)?.subject ?? 'maths'}/${chapterId}/${skillId}`;
}

/** Après une notion : la suivante du chemin, hors notions en maintenance ; null au bout. */
export function nextOnPath(chapterId: string, skillId: string, disabled: ReadonlySet<string>): Step | null {
  const skills = getOpenChapter(chapterId)?.skills ?? [];
  const at = skills.findIndex((s) => s.id === skillId);
  const next = at < 0 ? undefined : skills.slice(at + 1).find((s) => !disabled.has(s.id));
  return next ? { chapterId, skillId: next.id } : null;
}

/** Série d'une notion, lancée directement (bouton « Jouer »). */
export function skillPlayPath({ chapterId, skillId }: Step): string {
  return `/partie/entrainement/${chapterId}/${skillId}`;
}

/**
 * « Jouer » sur un chapitre : sa première notion pas encore acquise (la première si tout l'est),
 * hors notions en maintenance ; null si aucune n'est jouable.
 */
export function chapterStart(
  chapter: Chapter,
  states: ReadonlyMap<string, SkillProgress>,
  disabled: ReadonlySet<string>,
): Step | null {
  const open = chapter.skills.filter((s) => !disabled.has(s.id));
  const next = open.find((s) => !acquired(states.get(s.id))) ?? open[0];
  return next ? { chapterId: chapter.id, skillId: next.id } : null;
}
