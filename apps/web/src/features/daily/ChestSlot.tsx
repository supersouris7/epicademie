import type { ChestRarity } from '@epicademie/shared';
import { chestIcon } from '../../design/items.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';

/** `closed` : pas encore gagné ; `ready` : à ouvrir ; `open` : déjà pris. */
export type ChestSlotState = 'closed' | 'ready' | 'open';

/** `data-state` exposé aux tests : les mêmes valeurs que la tuile de récompense (locked / ready / claimed). */
const DATA_STATE: Record<ChestSlotState, string> = { closed: 'locked', ready: 'ready', open: 'claimed' };

const SLOT = 'flex w-20 shrink-0 flex-col items-center justify-center gap-1 p-1 text-center font-bold';
const IMAGE = 56;

/**
 * Un coffre de l'encadré du jour, à côté des quêtes ou du feu : l'image du coffre, assombrie tant
 * qu'il est fermé (avec son avancement « 2/4 »), brillante avec « Ouvrir » quand il est gagné et
 * ouverte d'un toucher, couvercle levé ensuite. Seul l'état « à ouvrir » est un bouton.
 */
export function ChestSlot({
  name,
  rarity,
  state,
  progress,
  pending,
  onOpen,
  testId,
}: {
  /** « coffre du jour », « coffre du 4e jour »… */
  readonly name: string;
  readonly rarity: ChestRarity;
  readonly state: ChestSlotState;
  /** Avancée affichée sous le coffre fermé (« 2/4 »). */
  readonly progress?: string;
  readonly pending: boolean;
  readonly onOpen: () => void;
  readonly testId?: string;
}) {
  const open = state === 'open';
  /** Assombri tant que fermé ; balancement et lueur dorée quand il est à ouvrir. */
  const look = open
    ? ''
    : state === 'closed'
      ? 'brightness-50 grayscale-50'
      : 'chest-ready brightness-110 drop-shadow-[0_0_8px_rgba(255,210,63,0.9)]';
  const icon = (
    <span className="relative flex items-center justify-center">
      {state === 'ready' && <span aria-hidden data-testid="chest-slot-aura" className="chest-aura" />}
      <GameIcon id={chestIcon(rarity, open)} size={IMAGE} className={look} />
    </span>
  );
  if (state === 'ready') {
    return (
      <button
        type="button"
        disabled={pending}
        onClick={onOpen}
        aria-label={`Ouvrir le ${name}`}
        data-testid={testId}
        data-state={DATA_STATE[state]}
        className={`${SLOT} cartoon cartoon-press bg-gold text-on-light focus-visible:outline-gold min-h-11 focus-visible:outline-4`}
      >
        {icon}
        <span className="font-display text-lg tracking-wide">Ouvrir</span>
      </button>
    );
  }
  return (
    <div data-testid={testId} data-state={DATA_STATE[state]} className={SLOT}>
      {icon}
      <span className="sr-only">{`Le ${name} est ${open ? 'ouvert' : 'fermé'}${progress ? `, ${progress}` : ''}`}</span>
      {open ? <span aria-hidden>Ouvert</span> : progress && <span aria-hidden>{progress}</span>}
    </div>
  );
}
