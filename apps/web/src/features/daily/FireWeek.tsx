import { useState } from 'react';
import type { Chest, WeekFire } from '@epicademie/shared';
import { ChestCascade, ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { useFireCatchUp, useOpenFireChest } from './api.ts';
import { useOpeningSeen } from './openingSeen.ts';
import { WeekLine } from './WeekLine.tsx';

/**
 * Feu de la semaine (ligne « plan de métro ») : les étapes et le coffre de flamme attribués par le
 * serveur (rattrapage compris), le coffre gagné s'ouvre d'un appui, puis les coffres que le serveur
 * a ouverts d'office sont montrés.
 */
export function FireWeek({
  profileId,
  day,
  fire,
}: {
  readonly profileId: string;
  readonly day: string;
  readonly fire: WeekFire;
}) {
  const { data: won } = useFireCatchUp(profileId);
  const open = useOpenFireChest(profileId);
  /** Butin du coffre de flamme qui vient d'être ouvert : l'écran d'ouverture le montre. */
  const [opened, setOpened] = useState<Chest | null>(null);
  // L'ouverture du jour (écran plein) montre elle-même les coffres rattrapés : ils attendent qu'elle soit passée.
  const waiting = useOpeningSeen(profileId) !== day && fire.logs >= 1;
  return (
    <>
      {/* Le coffre de flamme gagné s'ouvre d'un appui sur son objectif, sous la ligne (station 4). */}
      <WeekLine
        fire={fire}
        onOpenChest={() => {
          if (!open.isPending) open.mutate(undefined, { onSuccess: ({ chest }) => setOpened(chest) });
        }}
      />
      {opened && <ChestReveal chest={opened} onDone={() => setOpened(null)} />}
      {!waiting && won && won.chests.length > 0 && <ChestCascade chests={won.chests} />}
    </>
  );
}
