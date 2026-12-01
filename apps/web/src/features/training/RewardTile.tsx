import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { LockBadge } from '../../shared/ui/game/LockBadge.tsx';

/** État d'une récompense en bas d'un parcours : pas encore gagnée, à récupérer d'un toucher, ou récupérée. */
export type RewardState = 'locked' | 'ready' | 'claimed';

/** Deux petits à-coups, puis immobile le reste du temps (boucle lente). */
const SHAKE = {
  rotate: [0, -3, 3, -2, 1.5, 0, 0],
  transition: { duration: 2.6, times: [0, 0.04, 0.08, 0.12, 0.16, 0.22, 1], repeat: Infinity },
};
const GLOW = {
  boxShadow: [
    '0 0 0 0 rgba(255, 210, 63, 0)',
    '0 0 22px 4px rgba(255, 210, 63, 0.75)',
    '0 0 0 0 rgba(255, 210, 63, 0)',
  ],
  transition: { duration: 1.4, repeat: Infinity, ease: 'easeInOut' as const },
};

/**
 * Récompense au bout d'un parcours. Grisée avec sa progression tant qu'elle n'est pas gagnée ; gagnée, la
 * tuile s'éclaire (halo doré qui pulse, l'image fait deux petits à-coups) et se touche pour la récupérer.
 * « Réduire les animations » : tuile soulignée en doré, sans mouvement.
 */
export function RewardTile({
  state,
  icon,
  title,
  detail,
  onClaim,
  testId,
}: {
  readonly state: RewardState;
  /** Image de la récompense (grisée par la tuile tant qu'elle n'est pas gagnée). */
  readonly icon: ReactNode;
  readonly title: string;
  readonly detail?: string;
  readonly onClaim?: () => void;
  readonly testId?: string;
}) {
  const reduce = useReducedMotion();
  const body = (
    <>
      <motion.span
        className="relative flex shrink-0 origin-bottom items-center justify-center"
        data-testid={testId && `${testId}-icon`}
        animate={state === 'ready' && !reduce ? SHAKE : undefined}
      >
        <span
          className="flex"
          style={state === 'locked' ? { filter: 'grayscale(1) brightness(0.6)', opacity: 0.85 } : undefined}
        >
          {icon}
        </span>
        {state === 'locked' && <LockBadge />}
      </motion.span>
      <span className="flex min-w-0 flex-1 flex-col text-left">
        <span className="font-display text-xl tracking-wide">{title}</span>
        {detail && (
          <span
            className={`font-bold ${state === 'ready' ? '' : 'text-muted'}`}
            style={state === 'ready' ? { color: 'var(--gold)' } : undefined}
          >
            {detail}
          </span>
        )}
      </span>
    </>
  );
  if (state !== 'ready') {
    return (
      <div className="cartoon bg-surface-2 flex items-center gap-3 p-4" data-testid={testId} data-state={state}>
        {body}
      </div>
    );
  }
  return (
    <motion.button
      type="button"
      onClick={onClaim}
      data-testid={testId}
      data-state="ready"
      className="cartoon cartoon-press bg-accent flex w-full items-center gap-3 p-4"
      style={reduce ? { outline: '3px solid var(--gold)', outlineOffset: 3 } : undefined}
      animate={reduce ? undefined : GLOW}
    >
      {body}
    </motion.button>
  );
}
