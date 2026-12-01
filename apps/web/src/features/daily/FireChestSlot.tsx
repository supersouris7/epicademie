import { ECONOMY } from '@epicademie/engine';
import { chestIcon } from '../../design/items.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import type { ChestState } from './ChestSlot.tsx';
import { REWARD_ICON, WonCheck } from './StepSlot.tsx';

/**
 * Coffre de flamme sur la barre, en mini-icône : assombri tant qu'il est fermé, dans un rond doré qui
 * pulse quand il est à ouvrir (zone tactile plus grande que l'icône), couvercle levé et coche ensuite.
 */
export function FireChestSlot({
  state,
  pending,
  onOpen,
}: {
  readonly state: ChestState;
  readonly pending: boolean;
  readonly onOpen: () => void;
}) {
  const open = state === 'open';
  const icon = chestIcon(ECONOMY.fireChest.rarity, open);
  if (state === 'ready') {
    return (
      <span className="relative flex h-7 w-7">
        <button
          type="button"
          disabled={pending}
          onClick={onOpen}
          aria-label="Ouvrir le coffre de flamme"
          className="bg-gold border-outline glow absolute -inset-2 z-40 flex cursor-pointer items-center justify-center rounded-full border-3"
        >
          <GameIcon id={icon} size={REWARD_ICON} />
        </button>
      </span>
    );
  }
  return (
    <div className="flex flex-col items-center">
      <span className="relative flex">
        <GameIcon id={icon} size={REWARD_ICON} className={open ? '' : 'brightness-75 grayscale-50'} />
        {open && <WonCheck />}
      </span>
      <span className="sr-only">{`Le coffre de flamme est ${open ? 'ouvert' : 'fermé'}`}</span>
    </div>
  );
}
