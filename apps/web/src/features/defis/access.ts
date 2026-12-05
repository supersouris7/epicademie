import { useCallback } from 'react';
import { chaptersOf } from '@epicademie/content';
import { defiAccess, type DefiAccess } from '@epicademie/engine';
import type { SubjectId } from '@epicademie/shared';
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
