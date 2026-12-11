import type { Question } from '@epicademie/content';
import type { BattleView, ItemId } from '@epicademie/shared';
import { useHintAid } from '../../../shared/question/useHintAid.tsx';

const NO_EQUIPPED_HINT = 'Plus d’Indice équipé. Équipe-en avant ton prochain combat.';

function equippedHint(battle: BattleView, onUse: (item: ItemId) => void) {
  return {
    // Indices équipés seulement, dans la limite de ce que l'inventaire couvre encore.
    count: Math.min(battle.equipped.filter((i) => i === 'indice').length, battle.inventory.indice),
    level: battle.strongHint ? 2 : battle.hintShown ? 1 : 0,
    emptyMessage: NO_EQUIPPED_HINT,
    onUse: () => onUse('indice'),
  };
}

/** Objet Indice équipé, pour la question à l'écran. */
export function useBattleHint(
  battle: BattleView | null,
  question: Question | undefined,
  onUse: (item: ItemId) => void,
) {
  return useHintAid(battle ? equippedHint(battle, onUse) : undefined, question);
}
