import type { Streak } from '@epicademie/shared';
import { ChestCascade } from '../../shared/ui/game/ChestReveal.tsx';
import { useStreakCatchUp } from './api.ts';
import { StreakBar } from './StreakBar.tsx';

/** Barre de la série, puis les coffres que le serveur vient d'attribuer. */
export function StreakRow({ profileId, streak }: { readonly profileId: string; readonly streak: Streak }) {
  const { data: won } = useStreakCatchUp(profileId);
  return (
    <>
      <StreakBar streak={streak} />
      {won && won.chests.length > 0 && <ChestCascade chests={won.chests} />}
    </>
  );
}
