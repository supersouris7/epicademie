import { MEDAL_LABELS, nextMedal, type SkillState } from '@epicademie/engine';
import { DifficultyGauge } from '../../shared/ui/game/DifficultyGauge.tsx';

/** Ce qu'il reste à faire pour la médaille suivante d'une notion (ADR 0068) ; rien si elle est déjà en diamant. */
export function NextMedalLine({
  state,
  maxLevel,
}: {
  readonly state: Pick<SkillState, 'best'> | undefined;
  readonly maxLevel: number;
}) {
  const next = nextMedal(state, maxLevel);
  if (!next) return null;
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-bold" data-testid="next-medal">
      <span>
        Prochaine médaille : {MEDAL_LABELS[next.medal]}. Réussis une série au niveau {next.level}
        {next.unaided ? ', sans aucune aide' : ''}.
      </span>
      <DifficultyGauge level={next.level} />
    </p>
  );
}
