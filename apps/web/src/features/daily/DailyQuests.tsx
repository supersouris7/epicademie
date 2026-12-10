import { useState } from 'react';
import type { Daily } from '@epicademie/shared';
import { ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { ECONOMY } from '@epicademie/engine';
import { chestIcon } from '../../design/items.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { RewardTile } from '../../shared/ui/game/RewardTile.tsx';
import { RewardsLine } from '../../shared/ui/Path.tsx';
import { useOpenDailyChest } from './api.ts';
import { Missions } from './Missions.tsx';

/**
 * Encadré des missions du jour : le titre, la liste,
 * puis, sous la ligne « Récompenses », le coffre du jour : cadenas tant que les missions ne sont pas faites, il brille
 * et s'ouvre d'un toucher une fois gagné, puis reste ouvert. Il occupe la hauteur restante de la colonne.
 */
export function DailyQuests({ profileId, daily }: { readonly profileId: string; readonly daily: Daily }) {
  const open = useOpenDailyChest(profileId);
  const [seen, setSeen] = useState(false);
  const { quests, chest } = daily;
  const completed = chest.opened || seen;
  const done = quests.filter((q) => q.done).length;
  return (
    <section aria-labelledby="missions-du-jour" className="cartoon bg-surface flex flex-1 flex-col gap-2 p-3">
      <h2 id="missions-du-jour" className="font-display text-toon text-2xl tracking-wide">
        Missions du jour
        <span className="sr-only">{` : ${done} sur ${quests.length} faites${chest.opened ? ', coffre ouvert' : ''}`}</span>
      </h2>
      <Missions quests={quests} />
      {/* Récompense des missions, en bas de l'encadré : le coffre du jour (cadenas tant que tout n'est pas fait). */}
      <RewardsLine />
      <RewardTile
        testId="coffre-du-jour"
        state={completed || open.data ? 'claimed' : chest.ready ? 'ready' : 'locked'}
        icon={<GameIcon id={chestIcon(ECONOMY.dailyChest.floor, completed)} size={52} />}
        title="Coffre du jour"
        detail={completed ? 'Ouvert' : chest.ready ? 'Touche pour ouvrir' : undefined}
        onClaim={() => {
          if (!open.isPending) open.mutate();
        }}
      />
      {open.data && !seen && <ChestReveal chest={open.data.chest} onDone={() => setSeen(true)} />}
    </section>
  );
}
