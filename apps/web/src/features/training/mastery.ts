import { getChapter } from '@epicademie/content';
import { classTitle, highestTier, MEDAL_LABELS, subjectTitle } from '@epicademie/engine';
import {
  gradeInfo,
  subjectLabel,
  type BossMedal,
  type Grade,
  type MasteryKind,
  type MasteryReward,
  type SubjectId,
} from '@epicademie/shared';

/** Lecture des paliers gagnés (attribués par le serveur) : coupes, trophées et titres. */

const named = (object: string, tier: BossMedal) =>
  `${object} ${tier === 'argent' || tier === 'or' ? 'd’' : 'de '}${tier}`;

export const cupName = (tier: BossMedal) => named('Coupe', tier);
export const trophyName = (tier: BossMedal) => named('Trophée', tier);
/** « 4/6 en bronze ». */
export const tierProgress = (p: { readonly done: number; readonly total: number; readonly tier: BossMedal }) =>
  `${p.done}/${p.total} en ${MEDAL_LABELS[p.tier].toLowerCase()}`;

/** Plus haut palier gagné pour un chapitre ou une matière (la coupe, le trophée). */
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

/** Titres du joueur : ceux des classes, puis ceux des matières (le plus haut palier de chacune). */
export const playerTitles = (rewards: readonly MasteryReward[]): string[] => [
  ...bestRewards(rewards, 'classe').map((r) => classTitle(r.tier, r.target as Grade)),
  ...bestRewards(rewards, 'matiere').map((r) => titleOf(r.tier, r.target)),
];

/** Cibles d'une sorte, chacune avec son plus haut palier. */
export function bestRewards(rewards: readonly MasteryReward[], kind: MasteryKind): MasteryReward[] {
  const targets = [...new Set(rewards.filter((r) => r.kind === kind).map((r) => r.target))];
  return targets.flatMap((target) => {
    const tier = earnedTier(rewards, kind, target);
    return tier ? [{ kind, target, tier }] : [];
  });
}
