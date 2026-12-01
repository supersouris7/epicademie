import type { ChestRarity } from '@epicademie/shared';
import { chestIcon } from '../../design/items.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';

/** `closed` : pas encore gagné ; `ready` : à ouvrir ; `open` : déjà pris. */
export type ChestState = 'closed' | 'ready' | 'open';

const SLOT = 'flex w-20 shrink-0 flex-col items-center justify-center gap-1 p-1 text-center font-bold';
const IMAGE = 56;

/**
 * Un coffre de l'encadré du jour : assombri tant qu'il est fermé, brillant avec « Ouvrir » quand il
 * est gagné, couvercle levé ensuite.
 */
export function ChestSlot({
  name,
  rarity,
  state,
  progress,
  pending,
  onOpen,
}: {
  /** « coffre du jour », « coffre de flamme ». */
  readonly name: string;
  readonly rarity: ChestRarity;
  readonly state: ChestState;
  /** Avancée affichée sous le coffre fermé (« 2/4 »). */
  readonly progress?: string;
  readonly pending: boolean;
  readonly onOpen: () => void;
}) {
  if (state === 'ready') {
    return (
      <button
        type="button"
        disabled={pending}
        onClick={onOpen}
        aria-label={`Ouvrir le ${name}`}
        className={`${SLOT} cartoon cartoon-press bg-gold text-on-light min-h-11`}
      >
        <GameIcon id={chestIcon(rarity)} size={IMAGE} className="brightness-110 drop-shadow-[0_0_8px_white]" />
        <span className="font-display text-lg tracking-wide">Ouvrir</span>
      </button>
    );
  }
  const open = state === 'open';
  return (
    <div className={SLOT}>
      <GameIcon id={chestIcon(rarity, open)} size={IMAGE} className={open ? '' : 'brightness-50 grayscale-50'} />
      <span className="sr-only">{`Le ${name} est ${open ? 'ouvert' : 'fermé'}`}</span>
      {open ? <span aria-hidden>Ouvert</span> : progress && <span>{progress}</span>}
    </div>
  );
}
