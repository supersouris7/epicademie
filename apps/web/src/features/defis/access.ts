import { useCallback } from 'react';
import { chaptersOf } from '@epicademie/content';
import { DEFI_MIN_MEDALS, defiAccess, type DefiAccess } from '@epicademie/engine';
import { SUBJECTS, type SubjectId } from '@epicademie/shared';
import { useSkills } from '../../shared/api/queries.ts';
import { useChapterAccess } from '../parent/index.ts';
import { useDisabledSkills } from '../training/index.ts';

/**
 * Accès d'un joueur aux défis, matière par matière (règle du moteur, `defiAccess`) : notions
 * médaillées des chapitres accessibles, toutes classes confondues.
 */
export function useDefiAccess(profileId: string) {
  const canPlay = useChapterAccess();
  const { data: progress, isPending: loadingSkills } = useSkills(profileId);
  const { data: disabled, isPending: loadingDisabled } = useDisabledSkills();
  const accessOf = useCallback(
    (subject: SubjectId): DefiAccess => {
      const ids = chaptersOf(subject)
        .filter((c) => canPlay(c.id))
        .flatMap((c) => c.skills.map((s) => s.id));
      return defiAccess(ids, progress ?? [], disabled);
    },
    [canPlay, progress, disabled],
  );
  return { loading: loadingSkills || loadingDisabled, accessOf };
}

/** Matière jouable la plus proche du déblocage, ou null tant qu'aucune médaille n'est gagnée. */
export function closestSubject(accessOf: (subject: SubjectId) => DefiAccess): SubjectId | null {
  let closest: SubjectId | null = null;
  let missing = DEFI_MIN_MEDALS;
  for (const s of SUBJECTS) {
    if (!s.available) continue;
    const access = accessOf(s.id);
    if (access.missing < missing) {
      closest = s.id;
      missing = access.missing;
    }
  }
  return closest;
}
