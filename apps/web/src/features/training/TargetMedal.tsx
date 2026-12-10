import { MEDAL_LABELS, type Medal } from '@epicademie/engine';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { targetMedal, type Mark } from './state.ts';

/**
 * Médaille visée pendant la série, en haut à côté des cases : forme + nom (pas seulement la couleur),
 * annoncée aux lecteurs d’écran quand elle descend (`aria-live="polite"`).
 */
export function TargetMedal({
  marks,
  current,
}: {
  /** Issues des questions déjà jouées. */
  readonly marks: readonly Mark[];
  /** Médaille de la notion avant la série. */
  readonly current: Medal;
}) {
  const target = targetMedal(marks, current);
  return (
    <div aria-live="polite" data-testid="target-medal" className="flex shrink-0 items-center gap-2">
      <span className="text-sm font-bold">Médaille visée :</span>
      <MedalBadge medal={target} size={36} />
      <span aria-hidden="true" className="font-display text-lg tracking-wide">
        {MEDAL_LABELS[target]}
      </span>
    </div>
  );
}
