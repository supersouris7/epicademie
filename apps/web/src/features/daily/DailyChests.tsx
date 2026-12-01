import type { ReactNode } from 'react';
import { ECONOMY } from '@epicademie/engine';
import type { Daily } from '@epicademie/shared';
import { ChestCascade, ChestReveal } from '../../shared/ui/game/ChestReveal.tsx';
import { useFireChestCatchUp, useOpenDailyChest, useOpenFireChest } from './api.ts';
import { ChestSlot, type ChestState } from './ChestSlot.tsx';
import { WeekFire } from './WeekFire.tsx';

const chestState = ({ ready, opened }: Daily['chest']): ChestState => {
  if (opened) return 'open';
  return ready ? 'ready' : 'closed';
};

/** Feu de la semaine et son coffre de flamme, à côté. */
export function FireRow({ profileId, daily }: { readonly profileId: string; readonly daily: Daily }) {
  const open = useOpenFireChest(profileId);
  // Coffres des semaines passées non ouverts : le serveur les ouvre, on les montre.
  const { data: missed } = useFireChestCatchUp(profileId);
  const { fire, fireChest } = daily;
  return (
    <>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <WeekFire fire={fire} />
        </div>
        <ChestSlot
          name="coffre de flamme"
          rarity={ECONOMY.fireChest.rarity}
          state={chestState(fireChest)}
          progress={`${Math.min(fire.logs, fire.goal)}/${fire.goal}`}
          pending={open.isPending}
          onOpen={() => open.mutate()}
        />
      </div>
      {open.data && <ChestReveal chest={open.data.chest} />}
      {missed && missed.chests.length > 0 && <ChestCascade chests={missed.chests} />}
    </>
  );
}

/** Les quêtes (`children`) avec le coffre du jour à côté, puis un mot ou son butin. */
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
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">{children}</div>
        <ChestSlot
          name="coffre du jour"
          rarity={ECONOMY.dailyChest.rarity}
          state={chestState(chest)}
          pending={open.isPending}
          onOpen={() => open.mutate()}
        />
      </div>
      {open.data ? <ChestReveal chest={open.data.chest} /> : <ChestNote chest={chest} />}
    </>
  );
}

function ChestNote({ chest }: { readonly chest: Daily['chest'] }) {
  if (chest.opened) {
    return <p className="text-center font-bold">Coffre du jour ouvert. De nouvelles quêtes arrivent demain.</p>;
  }
  if (chest.ready) return null;
  return <p className="text-muted text-center font-bold">Fais les quêtes pour ouvrir le coffre du jour.</p>;
}
