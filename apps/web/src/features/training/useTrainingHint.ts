import { useHintAid } from '../../shared/question/useHintAid.tsx';
import type { TrainingScreen } from './state.ts';

const EMPTY_BAG = 'Ton sac est vide. Tu gagnes des Indices dans les coffres et à la boutique.';

/** Objet Indice du sac pour la question qui attend une réponse (jamais à l'Épreuve). */
export function useTrainingHint(screen: TrainingScreen, onUse: () => void) {
  const { current, answered, exam, hints, hintLevel, retry } = screen;
  const available = !exam && !answered;
  return useHintAid(
    available ? { count: hints, level: hintLevel, emptyMessage: EMPTY_BAG, retry, onUse } : undefined,
    current?.question,
  );
}
