import { NO_HINTS_LEFT } from '@epicademie/engine';
import { useHintAid } from '../../shared/question/useHintAid.tsx';
import type { TrainingScreen } from './state.ts';

const noop = () => undefined;

/**
 * Bulle de Questy de l'indice (ADR 0070) : demandé avant de répondre (quota de 3 par série, le
 * bouton est dans l'en-tête) ou automatique au 2e essai après une erreur (ce qui cloche, puis
 * l'indice de la correction). La bulle s'ouvre d'elle-même à chaque nouvel indice.
 */
export function useTrainingHint(screen: TrainingScreen) {
  const { current, answered, retry, hintLevel, hints } = screen;
  const aid =
    answered || !current
      ? undefined
      : // 1 seul indice par question à l'Entraînement : plus de « Plus fort » une fois l'indice pris.
        { count: hintLevel > 0 ? 0 : hints, level: hintLevel, emptyMessage: NO_HINTS_LEFT, retry, onUse: noop };
  return useHintAid(aid, current?.question);
}
