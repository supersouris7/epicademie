import { useEffect, useRef, type KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BOSS_MEDALS, type AvatarConfig, type BossMedal, type Grade } from '@epicademie/shared';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { LockBadge } from '../../shared/ui/game/LockBadge.tsx';
import { classTitleName } from './mastery.ts';

/**
 * « Mes titres » en écran plein (demande client du 02/12) : le titre porté en grand, avatar dans son contour au
 * milieu de rayons dorés qui tournent, son nom qui scintille ; dessous, l'échelle des cinq contours (Débutant, puis
 * un par palier) qui apparaissent l'un après l'autre, les suivants grisés et verrouillés, sans texte de condition.
 * Toucher n'importe où ferme (sans bouton « Fermer », client 06/12) ; au clavier, Échap ou Entrée ferment, le focus reste sur la fenêtre. « Réduire les animations » : tout est posé d'emblée, sans mouvement.
 */
export function TitlesDialog({
  avatar,
  grade,
  best,
  onClose,
}: {
  readonly avatar: AvatarConfig;
  readonly grade: Grade;
  /** Meilleur titre de classe gagné (null : Débutant). */
  readonly best: BossMedal | null;
  readonly onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const screenRef = useRef<HTMLDivElement>(null);
  useEffect(() => screenRef.current?.focus(), []);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') onClose();
    // Rien d'autre d'activable : le focus ne sort pas de l'écran.
    if (e.key === 'Tab') e.preventDefault();
  };
  const bestRank = best ? BOSS_MEDALS.indexOf(best) : -1;
  // Tablette et au-delà : l'échelle grandit (avatars et noms lisibles de loin).
  const ladder = window.matchMedia('(min-width: 768px)').matches ? 112 : 76;
  const nameOf = (tier: BossMedal | null) => (tier ? classTitleName(tier, grade) : 'Débutant');
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mes-titres"
      ref={screenRef}
      tabIndex={-1}
      onKeyDown={onKeyDown}
      onClick={onClose}
      className="fixed inset-0 z-50 cursor-pointer outline-none flex flex-col items-center justify-center gap-4 overflow-x-hidden overflow-y-auto bg-[radial-gradient(circle_at_50%_38%,#4a2590_0%,#1c0e3a_58%,#08040f_100%)] px-4 py-6 text-center text-white"
      initial={reduce ? false : { opacity: 0, scale: 1.06 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
    >
      <h2 id="mes-titres" className="font-display text-toon text-3xl tracking-wide sm:text-4xl md:text-5xl">
        Mes titres
      </h2>

      {/* Le titre porté, en grand, dans la lumière. */}
      <div className="relative flex flex-col items-center">
        <motion.span
          aria-hidden
          className="pointer-events-none absolute top-[42%] left-1/2 h-[460px] w-[460px] -translate-x-1/2 -translate-y-1/2"
          style={{
            background: 'repeating-conic-gradient(from 0deg, rgba(255,210,63,0.32) 0deg 9deg, transparent 9deg 22deg)',
            maskImage: 'radial-gradient(circle, black 16%, transparent 60%)',
          }}
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 26, repeat: Infinity, ease: 'linear' }}
        />
        <motion.span
          className="relative flex"
          style={{ filter: 'drop-shadow(0 0 22px rgba(255, 210, 63, 0.75))' }}
          initial={reduce ? false : { scale: 0.4, rotate: -8, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
        >
          <CharacterAvatar avatar={avatar} frame={best ?? 'base'} size={190} />
        </motion.span>
        <motion.p
          className="font-display relative mt-2 text-3xl tracking-wide sm:text-4xl md:text-5xl"
          initial={reduce ? false : { y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35, duration: 0.3 }}
        >
          <span className="chest-twinkle">{nameOf(best)}</span>
        </motion.p>
      </div>

      {/* L'échelle des titres : apparition l'un après l'autre. */}
      <ul className="flex max-w-4xl flex-wrap items-start justify-center gap-x-3 gap-y-3">
        {[null, ...BOSS_MEDALS].map((tier, i) => {
          const won = i - 1 <= bestRank;
          const current = i - 1 === bestRank;
          return (
            <motion.li
              key={tier ?? 'base'}
              data-frame={tier ?? 'base'}
              aria-current={current ? 'true' : undefined}
              className="flex w-[4.75rem] flex-col items-center gap-1 sm:w-24 md:w-32"
              initial={reduce ? false : { y: 24, opacity: 0, scale: 0.7 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 + 0.09 * i, type: 'spring', stiffness: 320, damping: 18 }}
            >
              <span
                className={`relative flex ${won ? '' : 'brightness-60 grayscale'}`}
                style={current ? { filter: 'drop-shadow(0 0 10px rgba(255, 210, 63, 0.95))' } : undefined}
              >
                <CharacterAvatar avatar={avatar} frame={tier ?? 'base'} size={ladder} />
                {!won && <LockBadge />}
              </span>
              <span
                className={`font-display text-sm leading-tight tracking-wide sm:text-base md:text-xl ${
                  current ? 'text-[var(--gold)]' : won ? 'text-toon' : 'text-[#d8ccff]'
                }`}
              >
                {nameOf(tier)}
                {!won && <span className="sr-only"> (verrouillé)</span>}
                {current && <span className="sr-only"> (titre porté)</span>}
              </span>
            </motion.li>
          );
        })}
      </ul>

      <p className="text-sm font-bold text-white/60">Touche l’écran pour fermer</p>
    </motion.div>
  );
}
