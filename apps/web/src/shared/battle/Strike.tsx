import { motion, useReducedMotion } from 'motion/react';
import { COMBO_SHOWN_FROM, type Strike } from '@epicademie/shared';
import { ARENA_HEIGHT } from './BattleArena.tsx';
import { STAGE_MAX_RATIO } from './arena.ts';

/**
 * Retours d'un coup, communs aux modes de combat (Histoire, Défis, Duels) : critique doré (étoile et
 * mot, jamais la couleur seule), flamme des bonnes réponses d'affilée, dégâts. Fixes avec « réduire les
 * animations ».
 */

const GOLD_BADGE =
  'font-display border-outline rounded-xl border-2 bg-[var(--gold)] px-2 py-0.5 tracking-wider whitespace-nowrap text-[#2a1650]';

export function CriticalLabel({ className = '' }: { readonly className?: string }) {
  return (
    <span className={`${GOLD_BADGE} ${className}`}>
      <span aria-hidden>★ </span>CRITIQUE !
    </span>
  );
}

/** Flamme « ×n », à partir de 2 bonnes réponses d'affilée. */
export function ComboFlame({ combo, className = '' }: { readonly combo: number; readonly className?: string }) {
  const reduce = useReducedMotion();
  if (combo < COMBO_SHOWN_FROM) return null;
  return (
    <motion.span
      key={combo}
      initial={reduce ? false : { scale: 1.8, rotate: -8 }}
      animate={{ scale: 1, rotate: 0 }}
      className={`font-display text-toon bg-primary-strong inline-block rounded-xl px-2 py-0.5 tracking-wider whitespace-nowrap text-white ${className}`}
    >
      <span aria-hidden>🔥 </span>COMBO ×{combo}
    </motion.span>
  );
}

/**
 * Coup du héros, par-dessus l'arène : flamme au-dessus du héros (à gauche), dégâts et critique
 * au-dessus de l'adversaire (à droite). `delay` : temps de vol du tir avant l'impact (secondes).
 */
export function StrikeOverlay({ strike, delay }: { readonly strike: Strike; readonly delay: number }) {
  const reduce = useReducedMotion();
  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-y-0 left-1/2 w-full -translate-x-1/2"
      style={{ maxWidth: `calc(${ARENA_HEIGHT} * ${STAGE_MAX_RATIO})` }}
    >
      <div className="absolute top-[6%] left-[4%]">
        <ComboFlame combo={strike.combo} className="text-xl sm:text-3xl" />
      </div>
      <motion.div
        className="absolute top-[6%] right-[4%] flex flex-col items-end gap-1"
        initial={reduce ? false : { opacity: 0, y: 24, scale: 0.5 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: reduce ? 0 : delay, type: 'spring', stiffness: 260, damping: 14 }}
      >
        {strike.critical && <CriticalLabel className="text-xl sm:text-3xl" />}
        <span
          className={`font-display text-toon text-4xl sm:text-5xl ${strike.critical ? 'text-[var(--gold)]' : 'text-white'}`}
        >
          −{strike.damage}
        </span>
      </motion.div>
    </div>
  );
}
