import { useState } from 'react';
import type { Daily } from '@epicademie/shared';
import { ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { ECONOMY } from '@epicademie/engine';
import { useOpenDailyChest } from './api.ts';
import { ChestSlot } from './ChestSlot.tsx';
import { Missions } from './Missions.tsx';

/**
 * Encadré des missions du jour : le titre, la liste des missions et, à côté, le coffre du jour :
 * assombri tant que les trois missions ne sont pas faites, brillant avec « Ouvrir » quand elles le
 * sont (une seule fois par jour, tenu par le serveur), ouvert ensuite. La rangée occupe la hauteur
 * restante de la colonne.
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
      {/* Les missions d'un côté, le coffre du jour de l'autre. */}
      <div className="flex flex-1 items-center gap-2">
        <div className="min-w-0 flex-1">
          <Missions quests={quests} />
        </div>
        <ChestSlot
          testId="coffre-du-jour"
          name="coffre du jour"
          rarity={ECONOMY.dailyChest.floor}
          state={completed || open.data ? 'open' : chest.ready ? 'ready' : 'closed'}
          pending={open.isPending}
          onOpen={() => {
            if (!open.isPending) open.mutate();
          }}
        />
      </div>
      {open.data && !seen && <ChestReveal chest={open.data.chest} onDone={() => setSeen(true)} />}
    </section>
  );
}
