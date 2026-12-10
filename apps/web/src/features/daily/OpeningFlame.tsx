import { useEffect, useState } from 'react';
import { motion, useReducedMotionConfig } from 'motion/react';
import { STREAK_CYCLE } from '@epicademie/shared';
import { Flame } from './Flame.tsx';
import { flameScale } from './flameLook.ts';

/** Côté de la grande flamme (rem) à l'échelle max (7 jours) : elle tient dans le haut de l'écran. */
const BIG_REM = 11;
/** Côté de la flamme à l'arrivée (rem) : celui de la pastille de la barre de la série. */
const PILL_REM = 2.1;
/** La flamme rejoint sa pastille après ce délai (s). */
const FLY_AT = 1.6;
/** Elle monte de cette part de la hauteur de l'écran pour se poser en haut, comme sur la barre de la série. */
const PARK_VH = 30;

/**
 * Grande flamme de l'ouverture du jour : les 8 sprites en boucle (Flame), plus grande avec les jours
 * joués ; elle naît au centre, grandit, puis rejoint sa pastille — posée en haut de l'écran, à la taille
 * de la pastille de la barre (mouvement en `transform` seul). Animations réduites : posée directement,
 * première image figée.
 */
export function OpeningFlame({ days }: { readonly days: number }) {
  const reduce = useReducedMotionConfig() ?? false;
  const [parked, setParked] = useState(reduce);
  useEffect(() => {
    if (reduce) return;
    const t = window.setTimeout(() => setParked(true), FLY_AT * 1000);
    return () => window.clearTimeout(t);
  }, [reduce]);
  const big = BIG_REM * flameScale(Math.min(days, STREAK_CYCLE));
  return (
    <div
      data-testid="opening-flame"
      data-still={reduce ? 'true' : 'false'}
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <motion.div
        initial={reduce ? false : { opacity: 0, scale: 0.4 }}
        animate={parked ? { opacity: 1, scale: PILL_REM / big, y: `-${PARK_VH}vh` } : { opacity: 1, scale: 1, y: 0 }}
        transition={parked ? { duration: 0.9, ease: 'easeInOut' } : { type: 'spring', stiffness: 260, damping: 14 }}
      >
        <Flame size={`${big}rem`} />
      </motion.div>
    </div>
  );
}
