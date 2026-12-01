import { bestClassTitle, classTitle } from '@epicademie/engine';
import { playedGrade, type MasteryReward, type Profile } from '@epicademie/shared';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';

/**
 * En-tête de « Mes progrès » : mon avatar dans le contour de mon meilleur titre de classe, et ce
 * titre en toutes lettres (sans titre : contour de base et le premier à gagner).
 */
export function TitleHeader({
  profile,
  rewards,
}: {
  readonly profile: Profile;
  readonly rewards: readonly MasteryReward[];
}) {
  const best = bestClassTitle(rewards);
  return (
    <section aria-label="Mon titre" className="cartoon bg-surface flex flex-col items-center gap-1 p-3 text-center">
      <CharacterAvatar avatar={profile.avatar} frame={best?.tier ?? 'base'} size={200} />
      <p className="font-display text-2xl tracking-wide">{profile.name}</p>
      {best ? (
        <p className="font-display text-gold text-xl tracking-wide">{classTitle(best.tier, best.grade)}</p>
      ) : (
        <p className="text-muted font-bold">Prochain titre : {classTitle('bronze', playedGrade(profile.grade))}</p>
      )}
    </section>
  );
}
