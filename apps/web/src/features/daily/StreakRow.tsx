import { useState } from 'react';
import type { Chest, Streak } from '@epicademie/shared';
import { ChestCascade, ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { useOpenStreakChest, useStreakCatchUp } from './api.ts';
import { useOpeningSeen } from './openingSeen.ts';
import { ChestSlot } from './ChestSlot.tsx';
import { StreakBar } from './StreakBar.tsx';
import { cyclePosition, ECONOMY } from '@epicademie/engine';

/**
 * La barre de la série et, à côté du feu, le prochain coffre : fermé avec son avancement (« 2/4 »)
 * tant que la série n'a pas atteint son jour, brillant avec « Ouvrir » quand il est gagné (attribué
 * par le serveur, une seule fois), ouvert ensuite. Puis les coffres que le serveur a ouverts d'office.
 */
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
  // Seulement la prochaine récompense : le premier coffre pas encore ouvert (sinon le dernier, ouvert).
  const next = streak.chests.find((c) => !c.opened) ?? streak.chests.at(-1);
  const position = cyclePosition(streak.days);
  return (
    <>
      {/* La barre du feu d'un côté, le coffre de la série de l'autre ; les mini-coffres de la barre ne sont pas cliquables. */}
      <div className="flex items-center gap-2" data-testid="serie-ligne">
        <div className="min-w-0 flex-1">
          <StreakBar streak={streak} />
        </div>
        {next && (
          <ChestSlot
            testId={`coffre-serie-${next.days}`}
            name={`coffre du ${next.days}e jour`}
            rarity={ECONOMY.streakChests[next.days].floor}
            state={next.opened ? 'open' : next.granted ? 'ready' : 'closed'}
            progress={next.opened || next.granted ? undefined : `${Math.min(position, next.days)}/${next.days}`}
            pending={open.isPending}
            onOpen={() => {
              if (!open.isPending) open.mutate(next.days, { onSuccess: ({ chest }) => setOpened(chest) });
            }}
          />
        )}
      </div>
      {opened && <ChestReveal chest={opened} onDone={() => setOpened(null)} />}
      {!waiting && won && won.chests.length > 0 && <ChestCascade chests={won.chests} />}
    </>
  );
}
