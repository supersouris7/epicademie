import { useHintAid } from '../../shared/question/useHintAid.tsx';
import type { TrainingScreen } from './state.ts';

const EMPTY_BAG = 'Ton sac est vide. Tu gagnes des Indices dans les coffres et à la boutique.';

/** Objet Indice du sac pour la question qui attend une réponse. */
export function useTrainingHint(screen: TrainingScreen, onUse: () => void) {
  const { current, answered, hints, hintLevel, retry } = screen;
  const available = !answered;
  return useHintAid(
    available ? { count: hints, level: hintLevel, emptyMessage: EMPTY_BAG, retry, onUse } : undefined,
    current?.question,
  );
}
