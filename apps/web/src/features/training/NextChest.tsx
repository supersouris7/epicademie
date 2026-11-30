import { nextMedalChest } from '@epicademie/engine';
import { chestIcon } from '../../design/items.ts';
import { MEDAL_CHESTS } from '../../shared/ui/game/chestNames.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';

/** Prochain coffre à gagner sur une notion (fermé, à sa couleur) ; rien une fois au Diamant. */
export function NextChest({ best }: { readonly best: number }) {
  const next = nextMedalChest(best);
  if (!next) return null;
  return (
    <span className="flex items-center gap-1.5 text-sm font-bold" data-testid="next-chest">
      <GameIcon id={chestIcon(next.rarity)} size={32} />
      <span>À gagner : {MEDAL_CHESTS[next.medal].toLowerCase()}</span>
    </span>
  );
}
