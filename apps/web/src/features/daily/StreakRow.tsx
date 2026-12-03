import { useState } from 'react';
import type { Chest, Streak } from '@epicademie/shared';
import { ChestCascade, ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { useOpenStreakChest, useStreakCatchUp } from './api.ts';
import { useOpeningSeen } from './openingSeen.ts';
import { StreakBar } from './StreakBar.tsx';
import { ECONOMY } from '@epicademie/engine';
import { chestIcon } from '../../design/items.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { RewardTile } from '../../shared/ui/game/RewardTile.tsx';
import { RewardsLine } from '../../shared/ui/Path.tsx';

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
      <StreakBar streak={streak} withChests={false} />
      {/* Récompenses de la série, sous la barre (pas de doublon) : coffre du 4e et du 7e jour. */}
      <RewardsLine />
      <div className="grid grid-cols-2 gap-2">
        {streak.chests.map((c) => (
          <RewardTile
            key={c.days}
            testId={`coffre-serie-${c.days}`}
            state={c.opened ? 'claimed' : c.granted ? 'ready' : 'locked'}
            icon={<GameIcon id={chestIcon(ECONOMY.streakChests[c.days].floor, c.opened)} size={52} />}
            title={`${c.days}e jour`}
            detail={c.opened ? 'Ouvert' : c.granted ? 'Touche pour ouvrir' : undefined}
            onClaim={() => {
              if (!open.isPending) open.mutate(c.days, { onSuccess: ({ chest }) => setOpened(chest) });
            }}
          />
        ))}
      </div>
      {opened && <ChestReveal chest={opened} onDone={() => setOpened(null)} />}
      {!waiting && won && won.chests.length > 0 && <ChestCascade chests={won.chests} />}
    </>
  );
}
