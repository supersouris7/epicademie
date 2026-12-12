import { useState } from 'react';
import type { Daily } from '@epicademie/shared';
import { ECONOMY } from '@epicademie/engine';
import { chestIcon } from '../../design/items.ts';
import { ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { RewardTile } from '../../shared/ui/game/RewardTile.tsx';
import { useOpenDailyChest } from './api.ts';
import { Missions } from './Missions.tsx';

/**
 * Encadré des missions du jour : en-tête « Missions du jour · n/3 » avec le coffre du jour en petite
 * icône (« Coffre ouvert » coché une fois ouvert), la liste des missions, puis la tuile « Coffre du
 * jour » — la même que celle de la série hebdomadaire (#880) : grisée tant que les missions ne sont
 * pas faites, à toucher pour ouvrir quand elles le sont.
 */
export function DailyQuests({ profileId, daily }: { readonly profileId: string; readonly daily: Daily }) {
  const open = useOpenDailyChest(profileId);
  const [seen, setSeen] = useState(false);
  const { quests, chest } = daily;
  const completed = chest.opened || seen;
  const done = quests.filter((q) => q.done).length;
  return (
    <section aria-labelledby="missions-du-jour" className="cartoon bg-surface flex flex-1 flex-col gap-2 p-3">
      <h2
        id="missions-du-jour"
        className="font-display text-toon flex items-center justify-between gap-2 text-2xl tracking-wide"
      >
        <span>{`Missions du jour · ${done}/${quests.length}`}</span>{' '}
        {completed ? (
          <span data-testid="coffre-ouvert" className="flex items-center gap-1 text-lg">
            <GameIcon id="icons-navigation-check" size={20} />
            Coffre ouvert
          </span>
        ) : (
          <span aria-hidden data-testid="mini-coffre" className="flex">
            <GameIcon id={chestIcon(ECONOMY.dailyChest.floor, false)} size={28} />
          </span>
        )}
      </h2>
      <Missions quests={quests} />
      <RewardTile
        testId="coffre-du-jour"
        state={completed ? 'claimed' : chest.ready ? 'ready' : 'locked'}
        icon={<GameIcon id={chestIcon(ECONOMY.dailyChest.floor, completed)} size={52} />}
        title="Coffre du jour"
        detail={completed ? 'Ouvert' : chest.ready ? 'Touche pour ouvrir' : `${done}/${quests.length} missions faites`}
        onClaim={() => {
          if (!open.isPending) open.mutate();
        }}
      />
      {open.data && !seen && <ChestReveal chest={open.data.chest} onDone={() => setSeen(true)} />}
    </section>
  );
}
