import { chaptersOf, getChapterOfSkill, getOpenChapter } from '@epicademie/content';
import { SUBJECTS, type Grade, type LearningReport, type SkillProgress } from '@epicademie/shared';
import { chapterStart, type Step } from './path.ts';

/** Contexte du moteur de suggestion : progression connue, contenu et accès premium. */
export interface SuggestContext {
  /** Rapport d’apprentissage (révisions dues, notions à retravailler) ; absent = chargement. */
  readonly report?: LearningReport;
  readonly states: ReadonlyMap<string, SkillProgress>;
  /** Notions en maintenance : jamais proposées. */
  readonly disabled: ReadonlySet<string>;
  readonly grade: Grade;
  /** Chapitre jouable (gratuit ou abonnement en cours). */
  readonly canPlay: (chapterId: string) => boolean;
}

/** La notion mène-t-elle à un chapitre ouvert d’une matière disponible, jouable et hors maintenance ? */
function stepOfSkill(skillId: string, ctx: SuggestContext): Step | null {
  if (ctx.disabled.has(skillId)) return null;
  const chapterId = getChapterOfSkill(skillId)?.id;
  const chapter = chapterId ? getOpenChapter(chapterId) : undefined;
  if (!chapter || !SUBJECTS.some((s) => s.id === chapter.subject && s.available)) return null;
  if (!ctx.canPlay(chapter.id)) return null;
  return { chapterId: chapter.id, skillId };
}

/**
 * Notions à revoir d’abord, toutes matières confondues : révisions dues (les plus en retard d’abord),
 * puis notions à retravailler, dans l’ordre du moteur. Jouables seulement.
 */
export function dueSteps(ctx: SuggestContext): Step[] {
  const report = ctx.report;
  const ids = [...(report?.dueReviews ?? []), ...(report?.toRework ?? [])];
  const seen = new Set<string>();
  const steps: Step[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    seen.add(id);
    const step = stepOfSkill(id, ctx);
    if (step) steps.push(step);
  }
  return steps;
}

/** Révisions du jour stricto sensu (répétition espacée), toutes matières confondues. */
export function dueToday(ctx: SuggestContext): Step[] {
  const due = new Set(ctx.report?.dueReviews ?? []);
  return dueSteps(ctx).filter((s) => due.has(s.skillId));
}

/**
 * Suggestion « Surprends-moi » : la première notion à revoir s’il y en a, sinon la première notion
 * pas encore acquise du programme de la classe (matières disponibles, chapitres jouables).
 */
export function suggestStep(ctx: SuggestContext): Step | null {
  const due = dueSteps(ctx);
  if (due.length > 0) return due[0] ?? null;
  for (const s of SUBJECTS) {
    if (!s.available) continue;
    for (const chapter of chaptersOf(s.id, ctx.grade)) {
      if (!ctx.canPlay(chapter.id)) continue;
      const step = chapterStart(chapter, ctx.states, ctx.disabled);
      if (step) return step;
    }
  }
  return null;
}
