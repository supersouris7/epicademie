import type { BattleView } from '@epicademie/shared';
import type { HintControl } from '../../../shared/question/HintAid.tsx';

/** Case où l'Indice déjà pris reste à relire : la 1re libre, quand plus aucun Indice n'est équipé (sinon -1). */
export const rereadSlot = (battle: BattleView, hint: HintControl | undefined) =>
  hint?.taken && !battle.equipped.includes('indice') ? battle.equipped.length : -1;

/** Au moins un équipement à montrer (équipé, ou Indice à relire). */
export const hasItems = (battle: BattleView, hint: HintControl | undefined) =>
  battle.equipped.length > 0 || rereadSlot(battle, hint) >= 0;
