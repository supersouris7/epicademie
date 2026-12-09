import type { Question } from '@epicademie/content';
import { FREE_HINTS_PER_BATTLE, NO_FREE_HINT_LEFT } from '@epicademie/engine';
import type { BattleView } from '@epicademie/shared';
import { useHintAid } from '../../../shared/question/useHintAid.tsx';

function hintAid(battle: BattleView, onUse: () => void) {
  // Indices gratuits restants (3 par combat), plus les objets Indice équipés (renforcé, sans perte d'XP).
  const free = Math.max(0, FREE_HINTS_PER_BATTLE - battle.hintsAsked);
  const items = Math.min(battle.equipped.filter((i) => i === 'indice').length, battle.inventory.indice);
  return {
    count: free + items,
    level: battle.strongHint ? 2 : battle.hintShown ? 1 : 0,
    emptyMessage: NO_FREE_HINT_LEFT,
    onUse,
  };
}

/** Indice de la question à l'écran : gratuit (quota du combat) puis objet Indice (ADR 0070). */
export function useBattleHint(battle: BattleView | null, question: Question | undefined, onUse: () => void) {
  return useHintAid(battle ? hintAid(battle, onUse) : undefined, question);
}
