import { chaptersOf, type Level } from '@epicademie/content';
import { defiAccess, medal, type DefiAccess, type SkillState } from '@epicademie/engine';
import { DUEL_LOCKED_MESSAGE, SUBJECTS, type DuelLocked, type SubjectId } from '@epicademie/shared';

/**
 * Accès d'un joueur au Duel, matière par matière : la règle des Défis (`defiAccess`,
 * docs/adr/0048-defis-verrouilles.md), appliquée par le serveur. Les questions du joueur sont
 * tirées parmi les notions rendues ici.
 */

/** Ce qu'il faut lire d'un joueur : ses notions travaillées, et les notions désactivées. */
export interface PlayerMedals {
  readonly progress: readonly Pick<SkillState, 'skillId' | 'best'>[];
  readonly disabled: ReadonlySet<string>;
}

export interface DuelAccessDeps {
  readonly medalsOf: (profileId: string) => Promise<PlayerMedals>;
  /** La famille peut-elle jouer ce chapitre (gratuit, ou abonnement) ? */
  readonly canPlayChapter: (familyId: string, chapterId: string) => Promise<boolean>;
}

const OPEN_SUBJECTS: readonly SubjectId[] = SUBJECTS.filter((s) => s.available).map((s) => s.id);

export const isOpenSubject = (subject: SubjectId) => OPEN_SUBJECTS.includes(subject);

/** Accès à une matière : notions médaillées des chapitres jouables, toutes classes confondues. */
async function subjectAccess(
  { canPlayChapter }: DuelAccessDeps,
  familyId: string,
  { progress, disabled }: PlayerMedals,
  subject: SubjectId,
): Promise<DefiAccess> {
  const worked = new Set(progress.map((s) => s.skillId));
  // Seuls les chapitres déjà travaillés peuvent compter : les autres ne sont pas vérifiés.
  const chapters = chaptersOf(subject).filter((c) => c.skills.some((s) => worked.has(s.id)));
  const allowed = await Promise.all(chapters.map((c) => canPlayChapter(familyId, c.id)));
  const ids = chapters.filter((_, i) => allowed[i]).flatMap((c) => c.skills.map((s) => s.id));
  return defiAccess(ids, progress, disabled);
}

export async function duelAccess(
  deps: DuelAccessDeps,
  player: { readonly profileId: string; readonly familyId: string },
  subject: SubjectId,
): Promise<DefiAccess> {
  return subjectAccess(deps, player.familyId, await deps.medalsOf(player.profileId), subject);
}

/** Matières débloquées pour ce joueur (jamais celles d'un autre : docs/adr/0040). */
export async function unlockedSubjects(
  deps: DuelAccessDeps,
  { profileId, familyId }: { readonly profileId: string; readonly familyId: string },
): Promise<SubjectId[]> {
  const medals = await deps.medalsOf(profileId);
  const accesses = await Promise.all(OPEN_SUBJECTS.map((s) => subjectAccess(deps, familyId, medals, s)));
  return OPEN_SUBJECTS.filter((_, i) => accesses[i]?.unlocked);
}

/**
 * Niveau des questions d'une notion selon la médaille du joueur : bronze 1, argent 2, or ou diamant 3
 * (le tirage borne ensuite au niveau maximal de la notion).
 */
export function medalLevel(state: Pick<SkillState, 'best'> | undefined): Level {
  const m = medal(state);
  return m === 'argent' ? 2 : m === 'or' || m === 'diamant' ? 3 : 1;
}

/**
 * Niveau de la question commune du duel pour une notion : celui du plus faible des deux joueurs
 * (une notion sans médaille compte pour bronze), pour que la même question soit jouable par les deux.
 */
export const sharedLevel = (states: readonly (Pick<SkillState, 'best'> | undefined)[]): Level =>
  Math.min(3, ...states.map(medalLevel)) as Level;

/** Refus « pas encore » : le même quel que soit le joueur qui n'a pas de matière en commun. */
export const lockedNotice = (to: string): DuelLocked => ({ to, message: DUEL_LOCKED_MESSAGE });
