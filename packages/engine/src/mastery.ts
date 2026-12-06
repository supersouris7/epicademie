import { BOSS_MEDALS, gradeInfo, GRADES, type BossMedal, type Grade, type MasteryReward } from '@epicademie/shared';
import { medalsUpTo } from './loot.ts';

/**
 * Maîtrise d'un chapitre, d'une matière et d'une classe (docs/adr/0050 et 0053), en fonctions pures.
 *
 * - Chapitre : quand toutes ses notions ont au moins un palier, il est gagné (coffre) ; la coupe est
 *   le plus haut palier gagné, soit la médaille la plus faible du chapitre.
 * - Matière (d'une classe) : quand tous ses chapitres ont au moins la coupe d'un palier, il est gagné
 *   (grand coffre, trophée et titre).
 * - Classe (docs/adr/0058) : le palier dépend de la part des notions de la classe (toutes matières
 *   disponibles) qui ont au moins une médaille : 20 % bronze, 40 % argent, 70 % or, 100 % diamant (méga
 *   coffre et titre).
 * - Un palier gagné le reste, même si une notion ou une matière est ajoutée ensuite ; les paliers
 *   suivants la comptent.
 */

/** Meilleure série d'une notion (0 : jamais jouée). */
export type BestOf = (skillId: string) => number;

export interface MasteryChapter {
  readonly id: string;
  /** Notions jouables aujourd'hui. */
  readonly skillIds: readonly string[];
}

export interface MasterySubject {
  readonly target: string;
  readonly chapterIds: readonly string[];
}

export interface MasteryClass {
  readonly target: Grade;
  /** Notions jouables de la classe, toutes matières disponibles confondues (hors notions désactivées). */
  readonly skillIds: readonly string[];
}

/** Rang d'un palier : 0 sans palier, 4 au Diamant. */
export const tierRank = (tier: BossMedal | null): number => (tier ? BOSS_MEDALS.indexOf(tier) + 1 : 0);

const tierOfRank = (rank: number): BossMedal | null => BOSS_MEDALS[rank - 1] ?? null;

/** Palier atteint par tous (le plus faible) ; null pour une liste vide. */
export const lowestTier = (tiers: readonly (BossMedal | null)[]): BossMedal | null =>
  tiers.length === 0 ? null : tierOfRank(Math.min(...tiers.map(tierRank)));

/** Plus haut palier d'une liste (null si elle est vide). */
export const highestTier = (tiers: readonly (BossMedal | null)[]): BossMedal | null =>
  tierOfRank(Math.max(0, ...tiers.map(tierRank)));

const skillTier = (best: number): BossMedal | null => medalsUpTo(best).at(-1) ?? null;

/** Coupe d'un chapitre : paliers déjà gagnés, ou médaille la plus faible de ses notions. */
export const chapterCup = (chapter: MasteryChapter, best: BestOf, owned: readonly BossMedal[] = []): BossMedal | null =>
  highestTier([...owned, lowestTier(chapter.skillIds.map((id) => skillTier(best(id))))]);

/** Prochain palier à gagner et ce qui y est déjà (« 4/6 en bronze »). */
export interface NextTier {
  readonly tier: BossMedal;
  readonly done: number;
  readonly total: number;
}

/** Prochain palier après `current`, parmi des éléments qui ont chacun le leur ; null au Diamant. */
export function nextTier(current: BossMedal | null, tiers: readonly (BossMedal | null)[]): NextTier | null {
  const tier = tierOfRank(tierRank(current) + 1);
  if (!tier) return null;
  return { tier, done: tiers.filter((t) => tierRank(t) >= tierRank(tier)).length, total: tiers.length };
}

export const nextChapterTier = (chapter: MasteryChapter, best: BestOf, cup: BossMedal | null) =>
  nextTier(
    cup,
    chapter.skillIds.map((id) => skillTier(best(id))),
  );

/** Part minimale (en %) des notions de la classe médaillées pour chaque palier de classe. */
export const CLASS_TIER_PERCENT: Record<BossMedal, number> = { bronze: 20, argent: 40, or: 70, diamant: 100 };

/** Une notion compte pour les titres de classe dès sa première médaille (Bronze). */
export const hasMedal = (best: number): boolean => skillTier(best) !== null;

/** Notions médaillées à atteindre pour le palier `tier` d'une classe de `total` notions. */
export const classTierTarget = (tier: BossMedal, total: number): number =>
  Math.ceil((CLASS_TIER_PERCENT[tier] * total) / 100);

/** Palier de classe mérité : `done` notions médaillées sur `total` ; null sous 20 % ou sans notion. */
export function classTierReached(done: number, total: number): BossMedal | null {
  if (total <= 0) return null;
  return highestTier(BOSS_MEDALS.filter((t) => done * 100 >= CLASS_TIER_PERCENT[t] * total));
}

const ownedTiers = (owned: readonly MasteryReward[], kind: MasteryReward['kind'], target: string) =>
  owned.filter((r) => r.kind === kind && r.target === target).map((r) => r.tier);

/** Paliers d'une cible mérités jusqu'à `tier` et pas encore gagnés, du bronze au plus haut. */
function missingTiers(
  owned: readonly MasteryReward[],
  kind: MasteryReward['kind'],
  target: string,
  tier: BossMedal | null,
): MasteryReward[] {
  const have = new Set(ownedTiers(owned, kind, target));
  return BOSS_MEDALS.slice(0, tierRank(tier))
    .filter((t) => !have.has(t))
    .map((t) => ({ kind, target, tier: t }));
}

/**
 * Paliers mérités mais pas encore attribués (fin de partie comme rattrapage) : les chapitres, les
 * matières puis les classes, chacun du bronze au plus haut. Idempotent : une fois ajoutés à `owned`,
 * plus rien.
 */
export function missingRewards({
  chapters,
  subjects,
  classes = [],
  best,
  owned,
}: {
  readonly chapters: readonly MasteryChapter[];
  readonly subjects: readonly MasterySubject[];
  readonly classes?: readonly MasteryClass[];
  readonly best: BestOf;
  readonly owned: readonly MasteryReward[];
}): MasteryReward[] {
  const cups = new Map(chapters.map((c) => [c.id, chapterCup(c, best, ownedTiers(owned, 'chapitre', c.id))] as const));
  return [
    ...chapters.flatMap((c) => missingTiers(owned, 'chapitre', c.id, cups.get(c.id) ?? null)),
    ...subjects.flatMap((s) =>
      missingTiers(owned, 'matiere', s.target, lowestTier(s.chapterIds.map((id) => cups.get(id) ?? null))),
    ),
    ...classes.flatMap((c) =>
      missingTiers(
        owned,
        'classe',
        c.target,
        classTierReached(c.skillIds.filter((id) => skillTier(best(id)) !== null).length, c.skillIds.length),
      ),
    ),
  ];
}

/** Début du titre gagné avec une matière, par palier (formes valables pour tous). */
const TITLES: Record<BossMedal, string> = {
  bronze: 'Espoir',
  argent: 'Spécialiste',
  or: 'Virtuose',
  diamant: 'Prodige',
};

const shortSubjectTitle = (tier: BossMedal, subjectName: string) => `${TITLES[tier]} en ${subjectName}`;

/** Titre affiché sous le pseudo : « Virtuose en Maths · 5e ». */
export const subjectTitle = (tier: BossMedal, subjectName: string, gradeName: string) =>
  `${shortSubjectTitle(tier, subjectName)} · ${gradeName}`;

/** Titre gagné avec une classe entière, par palier. */
const CLASS_TITLES: Record<BossMedal, string> = {
  bronze: 'Coach',
  argent: 'Champion',
  or: 'Maître',
  diamant: 'Grand maître',
};

/** « Maître de 5e » (parcours Adulte : « Maître · Adulte »). */
export const classTitle = (tier: BossMedal, grade: Grade) =>
  `${CLASS_TITLES[tier]}${grade === 'adulte' ? ' ·' : ' de'} ${gradeInfo(grade).name}`;

/** Meilleur titre de classe gagné : le plus haut palier, puis la classe la plus avancée ; null sinon. */
export function bestClassTitle(
  rewards: readonly MasteryReward[],
): { readonly tier: BossMedal; readonly grade: Grade } | null {
  const [best] = rewards
    .filter((r) => r.kind === 'classe')
    .map((r) => ({ tier: r.tier, grade: r.target as Grade }))
    .sort((a, b) => tierRank(b.tier) - tierRank(a.tier) || GRADES.indexOf(b.grade) - GRADES.indexOf(a.grade));
  return best ?? null;
}
