import { chaptersOf, getChapterOfSkill, getOpenChapter, getSkill } from '@epicademie/content';
import { acquired } from '@epicademie/engine';
import { playedGrade, type Profile, type SkillProgress } from '@epicademie/shared';
import { safeStorage } from '../../shared/lib/storage.ts';
import { EPREUVE_SKILL } from './epreuve.ts';

/** Chemin des notions de l'Entraînement : dernière notion jouée et notion suivante. */

/** Ce que le joueur peut ouvrir : chapitres de son accès, hors notions en maintenance. */
export interface Playable {
  readonly canPlay: (chapterId: string) => boolean;
  readonly disabled: ReadonlySet<string>;
}

export interface Step {
  readonly chapterId: string;
  readonly skillId: string;
}

/** Fiche d'une notion (« Le truc à retenir » avant la série) ; l'Épreuve se lance directement. */
export function skillPath({ chapterId, skillId }: Step): string {
  if (skillId === EPREUVE_SKILL) return `/partie/entrainement/${chapterId}/${skillId}`;
  return `/jouer/entrainement/${getOpenChapter(chapterId)?.subject ?? 'maths'}/${chapterId}/${skillId}`;
}

const lastKey = (profileId: string) => `epicademie:last-training:${profileId}`;

export function rememberLastSkill(profileId: string, skillId: string): void {
  safeStorage.set(lastKey(profileId), skillId);
}

function playableStep(skillId: string, { canPlay, disabled }: Playable): Step | null {
  const chapter = getChapterOfSkill(skillId);
  if (!chapter || chapter.retired || !getSkill(skillId) || disabled.has(skillId) || !canPlay(chapter.id)) return null;
  return { chapterId: chapter.id, skillId };
}

/**
 * Notion de la carte « Aujourd'hui » : la dernière jouée (sur cet appareil, sinon la dernière
 * travaillée d'après la progression) ; pour un nouveau joueur, la première à découvrir en maths
 * dans sa classe.
 */
export function todayStep(
  profile: Pick<Profile, 'id' | 'grade'>,
  progress: readonly SkillProgress[],
  playable: Playable,
): (Step & { readonly resume: boolean }) | null {
  const recent = progress
    .filter((p) => p.lastPracticed !== null)
    .toSorted((a, b) => (b.lastPracticed ?? '').localeCompare(a.lastPracticed ?? ''));
  const stored = safeStorage.get(lastKey(profile.id));
  for (const id of [...(stored ? [stored] : []), ...recent.map((p) => p.skillId)]) {
    const step = playableStep(id, playable);
    if (step) return { ...step, resume: true };
  }
  const states = new Map(progress.map((p) => [p.skillId, p]));
  const skills = chaptersOf('maths', playedGrade(profile.grade)).flatMap((c) => c.skills);
  for (const { id } of skills.toSorted(
    (a, b) => Number(acquired(states.get(a.id))) - Number(acquired(states.get(b.id))),
  )) {
    const step = playableStep(id, playable);
    if (step) return { ...step, resume: false };
  }
  return null;
}

/** Après une notion : la suivante du chemin ; au bout, l'Épreuve du chapitre. */
export function nextOnPath(chapterId: string, skillId: string, disabled: ReadonlySet<string>): Step {
  const skills = getOpenChapter(chapterId)?.skills ?? [];
  const at = skills.findIndex((s) => s.id === skillId);
  const next = at < 0 ? undefined : skills.slice(at + 1).find((s) => !disabled.has(s.id));
  return { chapterId, skillId: next?.id ?? EPREUVE_SKILL };
}
