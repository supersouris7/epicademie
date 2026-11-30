import { chaptersOf } from '@epicademie/content';
import { defiAccess, type DefiAccess, type SkillState } from '@epicademie/engine';
import { SUBJECTS, type DuelLocked, type Profile, type SubjectId } from '@epicademie/shared';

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

/** Matières débloquées pour chacun des joueurs. */
export async function sharedSubjects(
  deps: DuelAccessDeps,
  players: readonly { readonly profileId: string; readonly familyId: string }[],
): Promise<SubjectId[]> {
  const unlocked = await Promise.all(
    players.map(async ({ profileId, familyId }) => {
      const medals = await deps.medalsOf(profileId);
      const accesses = await Promise.all(OPEN_SUBJECTS.map((s) => subjectAccess(deps, familyId, medals, s)));
      return new Set(OPEN_SUBJECTS.filter((_, i) => accesses[i]?.unlocked));
    }),
  );
  return OPEN_SUBJECTS.filter((s) => unlocked.every((mine) => mine.has(s)));
}

/** Refus « pas encore » : ce qu'il reste à gagner, ou l'adversaire qui n'y est pas encore. */
export function lockedNotice(subject: SubjectId, other: Profile, missing: number): DuelLocked {
  const name = SUBJECTS.find((s) => s.id === subject)?.name ?? subject;
  const medals = missing > 1 ? 'médailles' : 'médaille';
  const message =
    missing > 0
      ? `Pas encore ! Gagne encore ${missing} ${medals} en ${name} à l'Entraînement pour débloquer ce duel.`
      : `${other.name} n'a pas encore débloqué le duel en ${name}. Choisissez une autre matière !`;
  return { to: other.id, subject, missing, message };
}
