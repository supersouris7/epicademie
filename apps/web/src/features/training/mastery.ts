import { getChapter } from '@epicademie/content';
import { classTitle, highestTier, MEDAL_LABELS, subjectTitle } from '@epicademie/engine';
import {
  gradeInfo,
  subjectLabel,
  type BossMedal,
  type Grade,
  type MasteryKind,
  type MasteryReward,
  type MasteryState,
  type SubjectId,
} from '@epicademie/shared';

/** Lecture des paliers gagnés (attribués par le serveur) : médailles et titres. */

/** « Médaille de bronze », « Médaille d’or ». */
export const medalName = (tier: BossMedal) => `Médaille ${tier === 'argent' || tier === 'or' ? 'd’' : 'de '}${tier}`;
/** Paliers d'une cible dont le coffre ou le titre est gagné et pas encore récupéré. */
export const pendingTiers = (
  rewards: readonly MasteryState[],
  kind: MasteryKind,
  target: string,
  what: 'chest' | 'title',
): BossMedal[] =>
  rewards
    .filter((r) => r.kind === kind && r.target === target && (what === 'chest' ? r.chestPending : r.titlePending))
    .map((r) => r.tier);

/** Plus haut titre déjà récupéré d'une matière ou d'une classe. */
export const claimedTier = (rewards: readonly MasteryState[], kind: MasteryKind, target: string): BossMedal | null =>
  highestTier(rewards.filter((r) => r.kind === kind && r.target === target && !r.titlePending).map((r) => r.tier));

/** « 4/6 en bronze ». */
export const tierProgress = (p: { readonly done: number; readonly total: number; readonly tier: BossMedal }) =>
  `${p.done}/${p.total} en ${MEDAL_LABELS[p.tier].toLowerCase()}`;

/** Plus haut palier gagné pour un chapitre (sa médaille) ou une matière. */
export const earnedTier = (rewards: readonly MasteryReward[], kind: MasteryKind, target: string): BossMedal | null =>
  highestTier(rewards.filter((r) => r.kind === kind && r.target === target).map((r) => r.tier));

/** « Maths · 5e » pour la cible `maths:5e`. */
function subjectOf(target: string): { readonly subject: string; readonly grade: string } {
  const [subject, grade] = target.split(':') as [SubjectId, Grade];
  return { subject: subjectLabel(subject, grade), grade: gradeInfo(grade).name };
}

export const targetName = ({ kind, target }: Pick<MasteryReward, 'kind' | 'target'>): string => {
  if (kind === 'chapitre') return getChapter(target)?.title ?? target;
  if (kind === 'classe') return gradeInfo(target as Grade).name;
  const { subject, grade } = subjectOf(target);
  return `${subject} · ${grade}`;
};

export const titleOf = (tier: BossMedal, target: string): string => {
  const { subject, grade } = subjectOf(target);
  return subjectTitle(tier, subject, grade);
};

/** Titre d'un palier de classe ou de matière. */
export const titleName = ({ kind, target, tier }: MasteryReward): string =>
  kind === 'classe' ? classTitle(tier, target as Grade) : titleOf(tier, target);

/** Cibles d'une sorte, chacune avec son plus haut palier. */
export function bestRewards(rewards: readonly MasteryReward[], kind: MasteryKind): MasteryReward[] {
  const targets = [...new Set(rewards.filter((r) => r.kind === kind).map((r) => r.target))];
  return targets.flatMap((target) => {
    const tier = earnedTier(rewards, kind, target);
    return tier ? [{ kind, target, tier }] : [];
  });
}

/** Nom seul d'un titre de classe : « Coach », « Grand maître » (sans « de 5e »). */
export const classTitleName = (tier: BossMedal, grade: Grade): string =>
  classTitle(tier, grade).replace(/ (de|·) .*$/, '');

/** Condition courte d'un palier de titre de classe : « Toutes les matières en argent ». */
export const titleCondition = (tier: BossMedal) => `Toutes les matières en ${MEDAL_LABELS[tier].toLowerCase()}`;
