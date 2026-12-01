import { ECONOMY } from '@epicademie/engine';
import type { Daily } from '@epicademie/shared';
import { chestIcon } from '../../design/items.ts';
import { ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { useOpenDailyChest } from './api.ts';
import { Missions } from './Missions.tsx';

/**
 * Les missions du jour : un en-tête (missions faites et coffre du jour en petite icône), la liste, puis
 * le bouton du coffre quand il est gagné, et son butin.
 */
export function DailyQuests({ profileId, daily }: { readonly profileId: string; readonly daily: Daily }) {
  const open = useOpenDailyChest(profileId);
  const { quests, chest } = daily;
  const done = quests.filter((q) => q.done).length;
  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-2">
          <h3 className="font-display text-lg tracking-wide">
            Missions du jour · {done}/{quests.length}
          </h3>
          <ChestStatus chest={chest} />
        </div>
        <Missions quests={quests} />
        {chest.ready && !chest.opened && (
          <GameButton size="sm" className="w-full" disabled={open.isPending} onClick={() => open.mutate()}>
            Ouvrir le coffre du jour
          </GameButton>
        )}
      </div>
      {open.data && <ChestReveal chest={open.data.chest} />}
    </>
  );
}

/** Coffre du jour dans l'en-tête : petite icône (assombrie s'il est fermé), puis « Coffre ouvert » coché. */
function ChestStatus({ chest: { ready, opened } }: { readonly chest: Daily['chest'] }) {
  if (opened) {
    return (
      <p className="flex items-center gap-1 text-sm font-bold">
        Coffre ouvert
        <GameIcon id="icons-navigation-check" size={16} />
      </p>
    );
  }
  return (
    <p className="flex">
      <GameIcon
        id={chestIcon(ECONOMY.dailyChest.rarity)}
        size={32}
        className={ready ? '' : 'brightness-50 grayscale-50'}
      />
      <span className="sr-only">{`Le coffre du jour est ${ready ? 'prêt' : 'fermé'}`}</span>
    </p>
  );
}
