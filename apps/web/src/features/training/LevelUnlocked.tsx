import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Unlock } from './useLevelUnlocked.ts';
import { DifficultyGauge } from '../../shared/ui/game/DifficultyGauge.tsx';

/** Durée de l'annonce, en millisecondes. */
const UNLOCK_MS = 1500;

/** Annonce « Niveau N débloqué ! », non bloquante (aucun toucher n'est capté), qui disparaît seule. */
export function LevelUnlocked({ unlock }: { readonly unlock: Unlock | null }) {
  const reduce = useReducedMotion();
  const [hidden, setHidden] = useState<number | null>(null);
  const id = unlock?.id ?? null;
  useEffect(() => {
    if (id === null) return undefined;
    const t = window.setTimeout(() => setHidden(id), UNLOCK_MS);
    return () => window.clearTimeout(t);
  }, [id]);
  const shown = unlock !== null && hidden !== unlock.id;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[30dvh] z-40 flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {shown && (
          <motion.div
            key={unlock.id}
            role="status"
            data-testid="level-unlocked"
            initial={reduce ? false : { y: -16, scale: 0.8, opacity: 0 }}
            animate={{ y: 0, scale: 1, opacity: 1 }}
            exit={reduce ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, y: -8 }}
            transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 18 }}
            className="cartoon bg-surface font-display flex flex-col items-center gap-2 px-5 py-3 text-2xl tracking-wide"
          >
            <span>Niveau {unlock.level} débloqué !</span>
            <span aria-hidden="true">
              <DifficultyGauge level={unlock.level} />
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
