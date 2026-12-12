import { useHintAid } from '../../shared/question/useHintAid.tsx';
import type { TrainingScreen } from './state.ts';

const noop = () => undefined;

/**
 * Bulle de Questy du 2e essai (ce qui cloche, l'indice de la correction). L'objet Indice n'existe plus à
 * l'Entraînement : aucun équipement, seule la bulle s'ouvre d'elle-même après une erreur.
 */
export function useTrainingHint(screen: TrainingScreen) {
  const { current, answered, retry } = screen;
  const aid = answered ? undefined : { count: 0, level: 0, emptyMessage: '', retry, onUse: noop };
  return useHintAid(aid, current?.question);
}
