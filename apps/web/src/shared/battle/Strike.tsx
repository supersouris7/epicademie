import { motion, useReducedMotion } from 'motion/react';
import { COMBO_SHOWN_FROM, type Strike } from '@epicademie/shared';
import { ARENA_HEIGHT } from './BattleArena.tsx';
import { STAGE_MAX_RATIO } from './arena.ts';

/**
 * Retours d'un coup, communs aux modes de jeu : critique doré des Défis (étoile et mot, jamais la couleur
 * seule ; il rapporte des points), flamme des bonnes réponses d'affilée, dégâts des combats. Fixes avec « réduire les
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

/** Éclair « ×n », à partir de 2 bonnes réponses d'affilée. */
export function ComboBolt({ combo, className = '' }: { readonly combo: number; readonly className?: string }) {
  const reduce = useReducedMotion();
  if (combo < COMBO_SHOWN_FROM) return null;
  return (
    <motion.span
      key={combo}
      initial={reduce ? false : { scale: 1.8, rotate: -8 }}
      animate={{ scale: 1, rotate: 0 }}
      className={`font-display text-toon bg-primary-strong inline-block rounded-xl px-2 py-0.5 tracking-wider whitespace-nowrap text-white ${className}`}
    >
      <svg aria-hidden viewBox="0 0 12 16" className="mr-1 inline-block h-[1em] w-[0.75em] align-[-0.1em]">
        <path d="M7.5 0 1 9h4l-1.5 7L11 6.5H7z" fill="#fff" stroke="#a46bff" strokeWidth="0.8" strokeLinejoin="round" />
      </svg>
      COMBO ×{combo}
    </motion.span>
  );
}

/**
 * Coup du héros, par-dessus l'arène : flamme au-dessus du héros (à gauche), dégâts au-dessus de l'adversaire (à droite). `delay` : temps de vol du tir avant l'impact (secondes).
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
        <ComboBolt combo={strike.combo} className="text-xl sm:text-3xl" />
      </div>
      <motion.div
        className="absolute top-[6%] right-[4%] flex flex-col items-end gap-1"
        initial={reduce ? false : { opacity: 0, y: 24, scale: 0.5 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: reduce ? 0 : delay, type: 'spring', stiffness: 260, damping: 14 }}
      >
        <span className="font-display text-toon text-4xl text-white sm:text-5xl">−{strike.damage}</span>
      </motion.div>
    </div>
  );
}
