import { FREE_HINTS_PER_BATTLE } from '@epicademie/engine';
import type { BattleView } from '@epicademie/shared';
import type { HintControl } from '../../../shared/question/HintAid.tsx';

/** Indices gratuits restants pour ce combat (3 au départ, ADR 0072). */
export const freeHintsLeft = (battle: BattleView) => Math.max(0, FREE_HINTS_PER_BATTLE - battle.hintsAsked);

/** Case où l'Indice déjà pris reste à relire : la 1re libre, quand plus aucun Indice n'est équipé (sinon -1). */
export const rereadSlot = (battle: BattleView, hint: HintControl | undefined) =>
  hint?.taken && !battle.equipped.includes('indice') ? battle.equipped.length : -1;

/** Au moins un équipement à montrer (équipé, indice gratuit restant, ou Indice à relire). */
export const hasItems = (battle: BattleView, hint: HintControl | undefined) =>
  battle.equipped.length > 0 || freeHintsLeft(battle) > 0 || rereadSlot(battle, hint) >= 0;
