import type { Streak } from '@epicademie/shared';
import { ChestCascade } from '../../shared/ui/game/ChestReveal.tsx';
import { useStreakCatchUp } from './api.ts';
import { useOpeningSeen } from './openingSeen.ts';
import { StreakBar } from './StreakBar.tsx';

/** Barre de la série, puis les coffres que le serveur vient d'attribuer. */
export function StreakRow({
  profileId,
  day,
  streak,
}: {
  readonly profileId: string;
  readonly day: string;
  readonly streak: Streak;
}) {
  const { data: won } = useStreakCatchUp(profileId);
  // L'ouverture du jour (écran plein) montre elle-même les coffres de la série : ils attendent qu'elle soit passée.
  const waiting = useOpeningSeen(profileId) !== day && streak.days >= 1;
  return (
    <>
      <StreakBar streak={streak} />
      {!waiting && won && won.chests.length > 0 && <ChestCascade chests={won.chests} />}
    </>
  );
}
