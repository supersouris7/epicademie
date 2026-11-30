import { getOpenChapter } from '@epicademie/content';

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
