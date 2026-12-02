import { useState } from 'react';
import type { Chest, Streak } from '@epicademie/shared';
import { ChestCascade, ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { useOpenStreakChest, useStreakCatchUp } from './api.ts';
import { useOpeningSeen } from './openingSeen.ts';
import { StreakBar } from './StreakBar.tsx';

/** Barre de la série (un coffre gagné s'ouvre d'un appui), puis les coffres que le serveur a ouverts d'office. */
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
  const open = useOpenStreakChest(profileId);
  /** Butin du coffre qui vient d'être ouvert : l'écran d'ouverture le montre. */
  const [opened, setOpened] = useState<Chest | null>(null);
  // L'ouverture du jour (écran plein) montre elle-même les coffres de la série : ils attendent qu'elle soit passée.
  const waiting = useOpeningSeen(profileId) !== day && streak.days >= 1;
  return (
    <>
      <StreakBar
        streak={streak}
        onOpen={(days) => {
          if (!open.isPending) open.mutate(days, { onSuccess: ({ chest }) => setOpened(chest) });
        }}
      />
      {opened && <ChestReveal chest={opened} onDone={() => setOpened(null)} />}
      {!waiting && won && won.chests.length > 0 && <ChestCascade chests={won.chests} />}
    </>
  );
}
