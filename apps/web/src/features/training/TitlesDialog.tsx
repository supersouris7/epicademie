import { useEffect, useRef, type KeyboardEvent } from 'react';
import { BOSS_MEDALS, type AvatarConfig, type BossMedal, type Grade } from '@epicademie/shared';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { classTitleName, titleCondition } from './mastery.ts';

const LOCK =
  'M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1Zm2 0h6V7a3 3 0 0 0-6 0v3Z';

/**
 * « Mes titres » : les cinq contours (Débutant, puis un par palier) avec mon avatar dedans et le nom
 * seul dessous. Le titre porté a un halo doré ; les autres sont grisés et verrouillés ; la
 * condition n'est donnée que pour le prochain. Fenêtre modale : le focus y reste, Échap la ferme.
 */
export function TitlesDialog({
  avatar,
  grade,
  best,
  next,
  onClose,
}: {
  readonly avatar: AvatarConfig;
  readonly grade: Grade;
  /** Meilleur titre de classe gagné (null : Débutant). */
  readonly best: BossMedal | null;
  readonly next: BossMedal | null;
  readonly onClose: () => void;
}) {
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => closeButton.current?.focus(), []);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    // Un seul élément activable : le focus ne sort pas de la fenêtre.
    if (e.key === 'Tab') {
      e.preventDefault();
      closeButton.current?.focus();
    }
  };
  const bestRank = best ? BOSS_MEDALS.indexOf(best) : -1;
  return (
    <div
      role="presentation"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      onKeyDown={onKeyDown}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="mes-titres"
        className="flex max-h-[90vh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-[28px] border-4 border-[#120a2e] p-5 text-white shadow-[0_8px_0_#120a2e,0_0_60px_rgba(124,77,255,0.45)]"
        style={{ background: 'radial-gradient(ellipse 120% 70% at 50% 0%, #7c4dff 0%, #4d24b8 55%, #3a1b93 100%)' }}
      >
        <h2 id="mes-titres" className="font-display text-toon text-center text-3xl tracking-wide">
          Mes titres
        </h2>
        <ul className="grid grid-cols-[repeat(auto-fit,minmax(130px,1fr))] justify-items-center gap-x-2 gap-y-4">
          {[null, ...BOSS_MEDALS].map((tier, i) => {
            const won = i - 1 <= bestRank;
            const current = i - 1 === bestRank;
            return (
              <li
                key={tier ?? 'base'}
                data-frame={tier ?? 'base'}
                aria-current={current ? 'true' : undefined}
                className="flex flex-col items-center gap-1 text-center"
              >
                <span
                  className={`relative flex ${won ? '' : 'brightness-60 grayscale'}`}
                  style={current ? { filter: 'drop-shadow(0 0 14px rgba(255, 210, 63, 0.85))' } : undefined}
                >
                  <CharacterAvatar avatar={avatar} frame={tier ?? 'base'} size={120} />
                  {!won && (
                    <span
                      aria-hidden="true"
                      className="absolute right-[2%] bottom-[4%] grid aspect-square w-[28%] place-items-center rounded-full bg-[#120a2e]"
                    >
                      <svg viewBox="0 0 24 24" className="h-3/5 w-3/5">
                        <path fill="#ffd23f" d={LOCK} />
                      </svg>
                    </span>
                  )}
                </span>
                <span className={`font-display text-lg tracking-wide ${won ? 'text-toon' : 'text-[#d8ccff]'}`}>
                  {tier ? classTitleName(tier, grade) : 'Débutant'}
                  {!won && <span className="sr-only"> (verrouillé)</span>}
                  {current && <span className="sr-only"> (titre porté)</span>}
                </span>
                {tier && tier === next && (
                  <small className="max-w-[16ch] text-sm font-bold text-[#d8ccff]">{titleCondition(tier)}</small>
                )}
              </li>
            );
          })}
        </ul>
        <GameButton ref={closeButton} variant="primary" className="self-center" onClick={onClose}>
          Fermer
        </GameButton>
      </div>
    </div>
  );
}
