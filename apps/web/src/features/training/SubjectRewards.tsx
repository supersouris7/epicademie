import { nextTier } from '@epicademie/engine';
import {
  subjectLabel,
  subjectTarget,
  type Grade,
  type MasteryState,
  type Profile,
  type SubjectId,
} from '@epicademie/shared';
import type { Chapter } from '@epicademie/content';
import { earnedTier, titleOf } from './mastery.ts';
import { RewardsHeading } from '../../shared/ui/Path.tsx';
import { ChestReward, PathStep, TitleReward, useCollect } from './MasteryViews.tsx';
import { SubjectIcon } from '../../shared/ui/game/SubjectIcon.tsx';
import { useRelicProgress } from '../../shared/lib/relicProgress.ts';

/** Bas du chemin des chapitres : coffres de matière, puis relique et titre de la matière (grisés ou à récupérer). */
export function SubjectRewards({
  profile,
  subject,
  grade,
  chapters,
  rewards,
}: {
  readonly profile: Profile;
  readonly subject: SubjectId;
  readonly grade: Grade;
  readonly chapters: readonly Chapter[];
  readonly rewards: readonly MasteryState[];
}) {
  const { collect, view } = useCollect(profile);
  const target = subjectTarget(subject, grade);
  const relic = useRelicProgress(profile)(subject, grade);
  const next = nextTier(
    earnedTier(rewards, 'matiere', target),
    chapters.map((c) => earnedTier(rewards, 'chapitre', c.id)),
  );
  return (
    <>
      <RewardsHeading />
      <PathStep reward>
        <ChestReward
          rewards={rewards}
          kind="matiere"
          target={target}
          next={next}
          allDone="Tous les coffres de la matière sont à toi !"
          iconSize={80}
          onCollect={collect}
        />
      </PathStep>
      <PathStep last>
        <TitleReward
          rewards={rewards}
          kind="matiere"
          target={target}
          next={next}
          title={(tier) => titleOf(tier, target)}
          art={() => <SubjectIcon subject={subject} name={subjectLabel(subject, grade)} {...relic} size={80} />}
          onCollect={collect}
        />
        {view}
      </PathStep>
    </>
  );
}
