import { chaptersOf, getChapterOfSkill } from '@epicademie/content';
import { acquired, recommendedReviews } from '@epicademie/engine';
import { SUBJECTS, type Grade, type SkillProgress } from '@epicademie/shared';
import { suggestChapter } from '../../shared/lib/progress.ts';

/** Ce que le joueur peut ouvrir : chapitres de son accès, hors notions en maintenance. */
export interface Playable {
  readonly canPlay: (chapterId: string) => boolean;
  readonly disabled: ReadonlySet<string>;
}

export interface Pick {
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

/** Élément tiré au sort (`random` dans [0, 1[). */
const draw = <T>(list: readonly T[], random: number): T | undefined => list[Math.floor(random * list.length)];

/**
 * « Surprends-moi » : d'abord la notion à revoir la plus urgente ; sinon une matière au hasard,
 * dans le chapitre où reprendre (classe du joueur), à sa première notion pas encore acquise.
 * Tout est déjà acquis : une notion au hasard.
 */
export function surprisePick(
  progress: readonly SkillProgress[],
  today: string,
  { grade, random, ...playable }: Playable & { readonly grade: Grade; readonly random: number },
): Pick | null {
  const due = dueReviews(progress, today, playable)[0];
  if (due) return due;
  const states = new Map(progress.map((p) => [p.skillId, p]));
  const open = OPEN_SUBJECTS.map((subject) =>
    chaptersOf(subject, grade)
      .filter((c) => playable.canPlay(c.id))
      .map((c) => ({ id: c.id, skills: c.skills.filter((s) => !playable.disabled.has(s.id)) }))
      .filter((c) => c.skills.length > 0),
  );
  const next = open.flatMap((chapters) => {
    const chapter = suggestChapter(chapters, states, today)?.chapter;
    const skill = chapter?.skills.find((s) => !acquired(states.get(s.id)));
    return chapter && skill ? [{ chapterId: chapter.id, skillId: skill.id }] : [];
  });
  const all = open.flat().flatMap((c) => c.skills.map((s) => ({ chapterId: c.id, skillId: s.id })));
  return draw(next.length > 0 ? next : all, random) ?? null;
}
