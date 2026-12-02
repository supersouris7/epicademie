import { useEffect, useRef, type KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BOSS_MEDALS, type AvatarConfig, type BossMedal, type Grade } from '@epicademie/shared';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { LockBadge } from '../../shared/ui/game/LockBadge.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { classTitleName } from './mastery.ts';

/**
 * « Mes titres » en écran plein (demande client du 02/12) : les cinq titres en colonne, du Débutant en haut au
 * Grand maître en bas, qui arrivent l'un après l'autre de haut en bas. Les titres pas encore gagnés sont grisés avec
 * le cadenas ; le titre porté est animé (rayons dorés qui tournent derrière l'avatar, légère pulsation, nom qui
 * scintille). Le focus reste sur « Fermer », Échap ferme. « Réduire les animations » : tout posé, sans mouvement.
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
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => closeButton.current?.focus(), []);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    // Un seul élément activable : le focus ne sort pas de l'écran.
    if (e.key === 'Tab') {
      e.preventDefault();
      closeButton.current?.focus();
    }
  };
  const bestRank = best ? BOSS_MEDALS.indexOf(best) : -1;
  const nameOf = (tier: BossMedal | null) => (tier ? classTitleName(tier, grade) : 'Débutant');
  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mes-titres"
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 overflow-x-hidden overflow-y-auto bg-[radial-gradient(circle_at_50%_40%,#4a2590_0%,#1c0e3a_60%,#08040f_100%)] px-4 py-6 text-white"
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
    >
      <h2 id="mes-titres" className="font-display text-toon text-3xl tracking-wide sm:text-4xl">
        Mes titres
      </h2>

      <ul className="flex w-full max-w-sm flex-col gap-2">
        {[null, ...BOSS_MEDALS].map((tier, i) => {
          const won = i - 1 <= bestRank;
          const current = i - 1 === bestRank;
          return (
            <motion.li
              key={tier ?? 'base'}
              data-frame={tier ?? 'base'}
              aria-current={current ? 'true' : undefined}
              className={`relative flex items-center gap-4 rounded-2xl px-3 py-1 ${current ? 'bg-white/10' : ''}`}
              initial={reduce ? false : { y: -18, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.12 + 0.11 * i, type: 'spring', stiffness: 320, damping: 22 }}
            >
              <span className="relative flex shrink-0">
                {current && (
                  <motion.span
                    aria-hidden
                    className="pointer-events-none absolute top-1/2 left-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2"
                    style={{
                      background:
                        'repeating-conic-gradient(from 0deg, rgba(255,210,63,0.45) 0deg 10deg, transparent 10deg 24deg)',
                      maskImage: 'radial-gradient(circle, black 22%, transparent 66%)',
                    }}
                    animate={reduce ? undefined : { rotate: 360 }}
                    transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
                  />
                )}
                <motion.span
                  className={`relative flex ${won ? '' : 'brightness-60 grayscale'}`}
                  style={current ? { filter: 'drop-shadow(0 0 12px rgba(255, 210, 63, 0.9))' } : undefined}
                  animate={current && !reduce ? { scale: [1, 1.08, 1] } : undefined}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                >
                  <CharacterAvatar avatar={avatar} frame={tier ?? 'base'} size={84} />
                  {!won && <LockBadge />}
                </motion.span>
              </span>
              <span className="flex min-w-0 flex-col">
                <span
                  className={`font-display text-2xl leading-tight tracking-wide ${
                    current ? '' : won ? 'text-toon' : 'text-[#bfb2ea]'
                  }`}
                >
                  {current ? <span className="chest-twinkle">{nameOf(tier)}</span> : nameOf(tier)}
                  {!won && <span className="sr-only"> (verrouillé)</span>}
                  {current && <span className="sr-only"> (titre porté)</span>}
                </span>
              </span>
            </motion.li>
          );
        })}
      </ul>

      <GameButton ref={closeButton} variant="primary" onClick={onClose}>
        Fermer
      </GameButton>
    </motion.div>
  );
}
