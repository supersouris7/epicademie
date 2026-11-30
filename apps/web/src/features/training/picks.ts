import { getChapterOfSkill } from '@epicademie/content';
import { recommendedReviews } from '@epicademie/engine';
import { SUBJECTS, type SkillProgress } from '@epicademie/shared';

/** Ce que le joueur peut ouvrir : chapitres de son accès, hors notions en maintenance. */
interface Playable {
  readonly canPlay: (chapterId: string) => boolean;
  readonly disabled: ReadonlySet<string>;
}

interface Pick {
  readonly chapterId: string;
  readonly skillId: string;
}

/** À la place de la matière dans l'adresse des révisions : toutes les matières. */
export const ALL_SUBJECTS = 'toutes';

const OPEN_SUBJECTS = SUBJECTS.filter((s) => s.available).map((s) => s.id);

/**
 * Révisions du jour (notions déjà étudiées, dues ou fragiles, toutes classes), d'une matière
 * ou, sans `subject`, de toutes les matières jouables.
 */
export function dueReviews(
  progress: readonly SkillProgress[],
  today: string,
  { canPlay, disabled, subject }: Playable & { readonly subject?: string },
): Pick[] {
  const chapterOf = new Map<string, string>();
  const states = progress.filter((p) => {
    const chapter = getChapterOfSkill(p.skillId);
    const wanted = chapter && (subject ? chapter.subject === subject : OPEN_SUBJECTS.includes(chapter.subject));
    if (!wanted || chapter.retired || disabled.has(p.skillId) || !canPlay(chapter.id)) return false;
    chapterOf.set(p.skillId, chapter.id);
    return true;
  });
  const lastPracticed = new Map(states.map((p) => [p.skillId, p.lastPracticed]));
  return recommendedReviews(states, today, { lastPracticed }).map((r) => ({
    skillId: r.skillId,
    chapterId: chapterOf.get(r.skillId) ?? '',
  }));
}
