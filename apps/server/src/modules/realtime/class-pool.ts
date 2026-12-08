import { chaptersOf, createRng, maxLevelOf, type Level } from '@epicademie/content';
import { FALLBACK_GRADE, type Grade, type QuestionRef, type SubjectId } from '@epicademie/shared';

/**
 * Réserves de questions par niveau (Quiz TV, docs/adr/0066-quiz-tv.md ; le Duel n'en reprend que le tirage) : pour
 * une matière et un niveau, les notions des chapitres que la famille qui paie peut jouer, puis un tirage
 * reproductible par graine. Fonctions pures : le droit d'accès (chapitres gratuits ou abonnement) est fourni par
 * l'appelant.
 */

/** La famille qui paie peut-elle jouer ce chapitre ? (même signature que le contrôle d'accès) */
export type CanPlay = (chapterId: string) => Promise<boolean>;

/** Réserve de notions d'une matière pour un niveau (Adulte : son parcours), limitée aux chapitres jouables. */
export async function classPool(subject: SubjectId, grade: Grade, canPlay: CanPlay): Promise<string[]> {
  const chapters = chaptersOf(subject, grade);
  const allowed = await Promise.all(chapters.map((c) => canPlay(c.id)));
  return chapters.filter((_, i) => allowed[i]).flatMap((c) => c.skills.map((s) => s.id));
}

export interface SubjectPool {
  readonly subject: SubjectId;
  readonly skills: readonly string[];
}

/**
 * Matières choisies qui ont des notions pour ce niveau. Aucune (Adulte hors maths, matière sans contenu à ce
 * niveau) : le contenu de la classe de repli (5e), puis les maths, pour que chaque niveau ait toujours des
 * questions. Le repli est consigné dans l'ADR.
 */
export async function levelPools(
  subjects: readonly SubjectId[],
  grade: Grade,
  canPlay: CanPlay,
): Promise<SubjectPool[]> {
  const pools = async (list: readonly SubjectId[], g: Grade) =>
    (
      await Promise.all(list.map(async (subject) => ({ subject, skills: await classPool(subject, g, canPlay) })))
    ).filter((p) => p.skills.length > 0);
  for (const [list, g] of [
    [subjects, grade],
    [subjects, FALLBACK_GRADE],
    [['maths'], FALLBACK_GRADE],
  ] as const) {
    const found = await pools(list, g);
    if (found.length > 0) return found;
  }
  return [];
}

/**
 * Question tirée de la réserve : la même graine donne la même notion ; le niveau demandé (fixe, ou propre à la notion) est borné
 * à celui de la notion. Réserve vide : null.
 */
export function drawFromPool(
  pool: readonly string[],
  seed: number,
  level: Level | ((skillId: string) => Level),
): QuestionRef | null {
  if (pool.length === 0) return null;
  const skillId = createRng(seed).pick(pool);
  const wanted = typeof level === 'function' ? level(skillId) : level;
  return { skillId, level: Math.min(wanted, maxLevelOf(skillId)) as Level, seed };
}
