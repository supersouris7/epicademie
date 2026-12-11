import { useState } from 'react';
import type { Chest, Streak } from '@epicademie/shared';
import { ChestCascade, ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { useOpenStreakChest, useStreakCatchUp, useWeekPlayed } from './api.ts';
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
  // La barre compte les jours joués cette semaine, pas la série d'affilée (qui attribue les coffres).
  const weekDays = useWeekPlayed(profileId, day);
  /** Butin du coffre qui vient d'être ouvert : l'écran d'ouverture le montre. */
  const [opened, setOpened] = useState<Chest | null>(null);
  // L'ouverture du jour (écran plein) montre elle-même les coffres de la série : ils attendent qu'elle soit passée.
  const waiting = useOpeningSeen(profileId) !== day && streak.days >= 1;
  const next = streak.chests.find((c) => !c.opened) ?? streak.chests.at(-1);
  return (
    <>
      {/* Récompenses miniatures sur la barre, non cliquables ; on ouvre un coffre depuis la tuile dessous. */}
      <StreakBar weekDays={weekDays} chests={streak.chests} />
      {/* Seulement la prochaine récompense : le premier coffre pas encore ouvert (sinon le dernier, ouvert). */}
      <RewardsLine />
      {next && (
        <RewardTile
          testId={`coffre-serie-${next.days}`}
          state={next.opened ? 'claimed' : next.granted ? 'ready' : 'locked'}
          icon={<GameIcon id={chestIcon(ECONOMY.streakChests[next.days].floor, next.opened)} size={52} />}
          title={`Coffre du ${next.days}e jour`}
          detail={next.opened ? 'Ouvert' : next.granted ? 'Touche pour ouvrir' : undefined}
          onClaim={() => {
            if (!open.isPending) open.mutate(next.days, { onSuccess: ({ chest }) => setOpened(chest) });
          }}
        />
      )}
      {opened && <ChestReveal chest={opened} onDone={() => setOpened(null)} />}
      {!waiting && won && won.chests.length > 0 && <ChestCascade chests={won.chests} />}
    </>
  );
}
