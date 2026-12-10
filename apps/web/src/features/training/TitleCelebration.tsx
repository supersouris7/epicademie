import { useEffect, useRef } from 'react';
import { accord, type MasteryReward, type Profile } from '@epicademie/shared';
import { Confetti } from '../../shared/ui/Confetti.tsx';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { useReducedMotion } from 'motion/react';
import { titleName } from './mastery.ts';
import { SubjectCup } from './TitleArt.tsx';

/**
 * Écran de fête d'un titre récupéré : confettis (sans « réduire les animations »), la coupe en grand pour
 * une matière, l'avatar dans son nouveau contour pour une classe. Un toucher ferme.
 */
export function TitleCelebration({
  profile,
  reward,
  onClose,
}: {
  readonly profile: Pick<Profile, 'avatar' | 'gender'>;
  readonly reward: MasteryReward;
  readonly onClose: () => void;
}) {
  const reduce = useReducedMotion();
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => close.current?.focus(), []);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Félicitations"
      className="bg-bg fixed inset-0 z-40 flex flex-col items-center justify-center gap-6 overflow-auto p-6 text-center"
    >
      {!reduce && <Confetti />}
      {/* Un toucher n'importe où ferme l'écran. */}
      <button
        type="button"
        aria-label="Fermer"
        tabIndex={-1}
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />
      <div data-testid="celebration-art" className="pointer-events-none relative">
        {reward.kind === 'classe' ? (
          <CharacterAvatar avatar={profile.avatar} frame={reward.tier} size={240} />
        ) : (
          <SubjectCup tier={reward.tier} size={240} />
        )}
      </div>
      <h2 className="font-display pointer-events-none relative text-4xl tracking-wide">Félicitations !</h2>
      <p className="font-display pointer-events-none relative text-2xl tracking-wide">
        Tu es {accord(profile.gender, 'devenu', 'devenue')} {titleName(reward)}
      </p>
      <GameButton ref={close} className="relative" onClick={onClose}>
        Super !
      </GameButton>
    </div>
  );
}
