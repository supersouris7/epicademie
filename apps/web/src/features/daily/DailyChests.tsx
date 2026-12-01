import type { ReactNode } from 'react';
import { ECONOMY, FIRE_GOAL } from '@epicademie/engine';
import type { Daily } from '@epicademie/shared';
import { ChestCascade, ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { useFireChestCatchUp, useOpenDailyChest, useOpenFireChest } from './api.ts';
import { ChestSlot, type ChestState } from './ChestSlot.tsx';
import { StepSlot } from './StepSlot.tsx';
import { WeekFire } from './WeekFire.tsx';

const chestState = ({ ready, opened }: Daily['chest']): ChestState => {
  if (opened) return 'open';
  return ready ? 'ready' : 'closed';
};

/** Feu de la semaine en ligne, et dessous ses trois étapes : pièces, coffre de flamme, objet bonus. */
export function FireRow({ profileId, daily }: { readonly profileId: string; readonly daily: Daily }) {
  const open = useOpenFireChest(profileId);
  // Étapes atteintes et coffres des semaines passées : le serveur les attribue, on les montre.
  const { data: missed } = useFireChestCatchUp(profileId);
  const { fireChest, fireSteps, week, day } = daily;
  const [coins, bonus] = fireSteps;
  return (
    <>
      <div className="flex flex-col gap-1">
        <WeekFire week={week} today={day} />
        <div className="grid grid-cols-3 items-end justify-items-center">
          {coins && <StepSlot step={coins} />}
          <ChestSlot
            name="coffre de flamme"
            rarity={ECONOMY.fireChest.rarity}
            state={chestState(fireChest)}
            progress={`${FIRE_GOAL} j`}
            pending={open.isPending}
            onOpen={() => open.mutate()}
          />
          {bonus && <StepSlot step={bonus} />}
        </div>
      </div>
      {open.data && <ChestReveal chest={open.data.chest} />}
      {missed && missed.chests.length > 0 && <ChestCascade chests={missed.chests} />}
    </>
  );
}

/** Les missions (`children`) avec le coffre du jour au bout de la rangée, puis son butin. */
export function QuestsRow({
  profileId,
  chest,
  children,
}: {
  readonly profileId: string;
  readonly chest: Daily['chest'];
  readonly children: ReactNode;
}) {
  const open = useOpenDailyChest(profileId);
  return (
    <>
      <div className="flex items-center gap-1">
        <div className="min-w-0 flex-1">{children}</div>
        <ChestSlot
          name="coffre du jour"
          rarity={ECONOMY.dailyChest.rarity}
          state={chestState(chest)}
          pending={open.isPending}
          onOpen={() => open.mutate()}
        />
      </div>
      {open.data && <ChestReveal chest={open.data.chest} />}
    </>
  );
}
