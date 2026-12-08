import { bestClassTitle, classTierTarget, classTitle, tierRank } from '@epicademie/engine';
import { BOSS_MEDALS, playedGrade, type MasteryReward, type Profile } from '@epicademie/shared';
import { CampusBadges } from '../campus/index.ts';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { ProgressBar } from '../../shared/ui/game/ProgressBar.tsx';

/**
 * En-tête de « Mes progrès » : mon avatar dans le contour de mon meilleur titre de classe, ce titre,
 * le prochain à gagner et une grande barre « notions médaillées » vers lui (20, 40, 70 puis 100 %).
 */
export function TitleHeader({
  profile,
  rewards,
  medaled,
  total,
}: {
  readonly profile: Profile;
  readonly rewards: readonly MasteryReward[];
  /** Notions de la classe jouée qui ont une médaille, et notions de la classe. */
  readonly medaled: number;
  readonly total: number;
}) {
  const best = bestClassTitle(rewards);
  const grade = playedGrade(profile.grade);
  const mine = rewards.filter((r) => r.kind === 'classe' && r.target === grade).map((r) => r.tier);
  const next = BOSS_MEDALS[Math.max(0, ...mine.map((t) => tierRank(t)))] ?? null;
  const target = next ? classTierTarget(next, total) : total;
  return (
    <section
      aria-label="Mon titre"
      className="cartoon bg-surface flex flex-col items-center gap-3 p-4 text-center sm:flex-row sm:text-left"
    >
      <CharacterAvatar avatar={profile.avatar} frame={best?.tier ?? 'base'} size={140} />
      <div className="flex w-full min-w-0 flex-1 flex-col gap-2">
        <p className="font-display text-xl tracking-wide">{profile.name}</p>
        {best && <p className="font-display text-gold text-2xl tracking-wide">{classTitle(best.tier, best.grade)}</p>}
        {next ? (
          <>
            <p className="text-muted font-bold">Prochain titre : {classTitle(next, grade)}</p>
            <ProgressBar
              value={Math.min(medaled, target)}
              max={target}
              size="lg"
              color="var(--gold)"
              label={`Progression vers ${classTitle(next, grade)}`}
              text={`${Math.min(medaled, target)} / ${target}`}
            />
            <p className="font-bold">notions médaillées pour l’obtenir</p>
          </>
        ) : (
          <p className="font-bold">Titre maximum de la classe : bravo !</p>
        )}
        <CampusBadges profileId={profile.id} />
      </div>
    </section>
  );
}
