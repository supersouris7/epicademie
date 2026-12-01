import { useState } from 'react';
import type { Daily } from '@epicademie/shared';
import { ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { useOpenDailyChest } from './api.ts';
import { Missions } from './Missions.tsx';

/**
 * Encadré des missions du jour : le titre, la liste,
 * puis le bouton du coffre quand il est gagné ; une fois le coffre ouvert (animation plein écran), un simple
 * « Complété » : pas de récapitulatif des gains dans l'encadré. Il occupe la hauteur restante de la colonne.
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
      {chest.ready && !completed && !open.data && (
        <GameButton size="sm" className="w-full" disabled={open.isPending} onClick={() => open.mutate()}>
          Ouvrir le coffre du jour
        </GameButton>
      )}
      {open.data && !seen && <ChestReveal chest={open.data.chest} onDone={() => setSeen(true)} />}
      {completed && (
        <p className="font-display text-toon text-success flex items-center justify-center gap-2 text-2xl tracking-wide">
          <GameIcon id="icons-navigation-check" size={28} />
          Complété
        </p>
      )}
    </section>
  );
}
