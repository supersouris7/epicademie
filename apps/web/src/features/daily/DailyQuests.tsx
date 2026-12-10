import { useState } from 'react';
import type { Daily } from '@epicademie/shared';
import { ECONOMY } from '@epicademie/engine';
import { chestIcon, simpleChestIcon } from '../../design/items.ts';
import { ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { useOpenDailyChest } from './api.ts';
import { Missions } from './Missions.tsx';

/**
 * Encadré des missions du jour : en-tête « Missions du jour · n/3 » avec le coffre du jour en petite
 * icône (« Coffre ouvert » coché une fois ouvert), puis la rangée des trois pastilles avec, au bout,
 * le coffre du jour : cadenas tant que les missions ne sont pas faites, il s'ouvre d'un toucher une
 * fois gagné, puis reste ouvert. Aucune phrase d'explication.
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
            <GameIcon id={simpleChestIcon(ECONOMY.dailyChest.floor, false)} size={28} />
          </span>
        )}
      </h2>
      {/* La rangée des missions, avec le coffre du jour au bout. */}
      <div className="flex flex-wrap items-center gap-3">
        <Missions quests={quests} />
        <button
          type="button"
          aria-label={
            completed
              ? 'Coffre du jour : ouvert'
              : chest.ready
                ? 'Coffre du jour : à ouvrir'
                : 'Coffre du jour : termine les missions'
          }
          data-testid="coffre-du-jour"
          data-state={completed || open.data ? 'claimed' : chest.ready ? 'ready' : 'locked'}
          onClick={() => {
            if (!open.isPending && chest.ready && !completed) open.mutate();
          }}
          className={`focus-visible:outline-gold relative flex h-[3.25rem] w-[3.25rem] shrink-0 cursor-pointer items-center justify-center rounded-full border-3 border-outline shadow-[0_2px_0_rgba(0,0,0,0.3)] active:scale-[0.96] ${
            completed || open.data ? 'bg-surface' : chest.ready ? 'bg-[var(--gold)]' : 'bg-locked-text'
          } focus-visible:outline-4`}
        >
          <GameIcon id={chestIcon(ECONOMY.dailyChest.floor, completed)} size={30} />
        </button>
      </div>
      {open.data && !seen && <ChestReveal chest={open.data.chest} onDone={() => setSeen(true)} />}
    </section>
  );
}
