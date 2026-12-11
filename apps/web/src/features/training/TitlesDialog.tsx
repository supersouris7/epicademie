import { useEffect, useRef, type KeyboardEvent } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BOSS_MEDALS, type BossMedal, type Grade } from '@epicademie/shared';
import { BeltArt } from '../../shared/ui/game/BeltArt.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { LOCKED_IMAGE_FILTER, LockBadge } from '../../shared/ui/game/LockBadge.tsx';
import { classTierCondition, classTitleName } from './mastery.ts';

/**
 * Fenêtre « Mes titres » (demande client du 01/12) : modale à fond de dégradé violet lumineux, sans
 * lignes encadrées ni fonds plus foncés ; grille des cinq ceintures (Débutant, puis un par palier)
 * avec l'emblème du titre de classe dans l'emplacement rond et le nom seul dessous. Le titre porté
 * n'est signalé que par un halo doré (aucun texte) ; les titres non gagnés sont grisés avec un
 * petit cadenas (« verrouillé ») et la condition n'est affichée que pour le prochain. Bouton
 * « Fermer » ; Échap ferme aussi, le focus revient sur la tuile. « Réduire les animations » : tout
 * est posé d'emblée, sans mouvement.
 */
export function TitlesDialog({
  grade,
  best,
  chosen,
  onClose,
}: {
  readonly grade: Grade;
  /** Meilleur titre de classe gagné (null : Débutant). */
  readonly best: BossMedal | null;
  /** Ceinture choisie par l'enfant pour cette classe, si c'est celle-ci (null : aucune). */
  readonly chosen?: BossMedal | null;
  readonly onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const screenRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => screenRef.current?.focus(), []);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    // Le focus ne sort pas de la fenêtre : « Fermer » est son seul contrôle activable.
    if (e.key === 'Tab') {
      e.preventDefault();
      closeRef.current?.focus();
    }
  };
  const bestRank = best ? BOSS_MEDALS.indexOf(best) : -1;
  const worn = chosen ?? best;
  const wornRank = worn ? BOSS_MEDALS.indexOf(worn) : -1;
  // Tablette et au-delà : les ceintures grandissent (noms lisibles de loin).
  const ladder = window.matchMedia('(min-width: 768px)').matches ? 110 : 84;
  const nameOf = (tier: BossMedal | null) => (tier ? classTitleName(tier, grade) : 'Débutant');
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#08040f]/70 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      initial={reduce ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mes-titres"
        ref={screenRef}
        tabIndex={-1}
        onKeyDown={onKeyDown}
        className="w-[min(92vw,520px)] max-h-[90vh] overflow-y-auto rounded-[28px] bg-[radial-gradient(ellipse_120%_70%_at_50%_0%,#7c4dff_0%,#4d24b8_55%,#3a1b93_100%)] px-4 py-6 text-center text-white shadow-[0_0_60px_rgba(124,77,255,0.45)] outline-none"
        initial={reduce ? false : { scale: 1.06 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        <h2 id="mes-titres" className="font-display text-toon text-3xl tracking-wide sm:text-4xl">
          Mes titres
        </h2>

        {/* Grille des cinq ceintures : emblème du titre dans l'emplacement rond, nom seul dessous. */}
        <ul className="mt-5 grid grid-cols-3 justify-items-center gap-x-2 gap-y-4 sm:grid-cols-5">
          {[null, ...BOSS_MEDALS].map((tier, i) => {
            const won = i <= bestRank + 1;
            const current = i === wornRank + 1;
            const next = !won && i === bestRank + 2;
            return (
              <li
                key={tier ?? 'base'}
                data-belt={tier ?? 'base'}
                aria-current={current ? 'true' : undefined}
                className="flex w-24 flex-col items-center gap-1 text-center sm:w-auto"
              >
                <span
                  className="relative flex"
                  style={
                    current
                      ? { filter: 'drop-shadow(0 0 14px rgba(255, 210, 63, 0.85))' }
                      : won
                        ? undefined
                        : { filter: LOCKED_IMAGE_FILTER }
                  }
                >
                  <BeltArt belt={tier ?? 'base'} emblem={tier ?? undefined} size={ladder} />
                  {!won && <LockBadge />}
                </span>
                <span
                  className={`font-display text-sm leading-tight tracking-wide ${won ? 'text-white' : 'text-white/60'}`}
                >
                  {nameOf(tier)}
                  {!won && <span className="sr-only"> (verrouillé)</span>}
                  {current && <span className="sr-only"> (titre porté)</span>}
                </span>
                {/* Condition affichée seulement pour le prochain titre. */}
                {next && tier && <span className="text-xs font-bold text-white/70">{classTierCondition(tier)}</span>}
              </li>
            );
          })}
        </ul>

        <GameButton ref={closeRef} className="mt-6" onClick={onClose}>
          Fermer
        </GameButton>
      </motion.div>
    </motion.div>
  );
}
