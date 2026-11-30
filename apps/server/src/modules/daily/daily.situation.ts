import { battlePools, chaptersOf, isFreeChapter, type Chapter } from '@epicademie/content';
import { medalsUpTo, type QuestSituation } from '@epicademie/engine';
import { BOSS_MEDALS, SUBJECTS, type Grade } from '@epicademie/shared';

/**
 * Ce que le joueur peut faire aujourd'hui (pour ne tirer que des quêtes faisables) : chapitres de
 * sa classe ouverts à sa famille, hors notions en maintenance.
 */

export interface Access {
  readonly premium: boolean;
  readonly disabled: ReadonlySet<string>;
}

export interface SkillFacts {
  readonly skillId: string;
  readonly best: number;
}

const open = (chapter: Chapter, { premium }: Access) => !chapter.retired && (premium || isFreeChapter(chapter.id));

const playableChapters = (grade: Grade, access: Access) =>
  SUBJECTS.filter((s) => s.available)
    .flatMap((s) => chaptersOf(s.id, grade))
    .filter((c) => open(c, access));

/** Notions de la classe que le joueur peut ouvrir. */
export const playableSkills = (grade: Grade, access: Access): string[] =>
  playableChapters(grade, access)
    .flatMap((c) => c.skills.map((s) => s.id))
    .filter((id) => !access.disabled.has(id));

/** Un boss est jouable : au moins un chapitre ouvert avec ses trois réserves de questions. */
const bossAvailable = (grade: Grade, access: Access) =>
  playableChapters(grade, access).some((c) => {
    const pools = battlePools(c.id);
    return pools && Object.values(pools).every((ids) => ids.some((id) => !access.disabled.has(id)));
  });

export function situationOf(p: {
  readonly grade: Grade;
  readonly access: Access;
  readonly states: readonly SkillFacts[];
  /** Notions jouables déjà essayées. */
  readonly tried: ReadonlySet<string>;
}): QuestSituation {
  const skills = playableSkills(p.grade, p.access);
  const best = new Map(p.states.map((s) => [s.skillId, s.best]));
  return {
    medalAvailable: skills.some((id) => medalsUpTo(best.get(id) ?? 0).length < BOSS_MEDALS.length),
    newSkillAvailable: skills.some((id) => !p.tried.has(id)),
    bossAvailable: bossAvailable(p.grade, p.access),
  };
}
