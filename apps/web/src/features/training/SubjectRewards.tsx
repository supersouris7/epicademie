import { nextTier } from '@epicademie/engine';
import { subjectTarget, type Grade, type MasteryState, type Profile, type SubjectId } from '@epicademie/shared';
import type { Chapter } from '@epicademie/content';
import { MEDAL_CHESTS } from '../../shared/ui/game/chestNames.ts';
import { earnedTier, tierProgress, titleOf } from './mastery.ts';
import { ChestReward, PathStep, TitleReward, useCollect } from './MasteryViews.tsx';
import { SubjectCup } from './TitleArt.tsx';

/** Bas du chemin des chapitres : grand coffre, puis coupe et titre de la matière (grisés ou à récupérer). */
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
  const next = nextTier(
    earnedTier(rewards, 'matiere', target),
    chapters.map((c) => earnedTier(rewards, 'chapitre', c.id)),
  );
  return (
    <>
      <PathStep>
        <ChestReward
          rewards={rewards}
          kind="matiere"
          target={target}
          next={next}
          name={(tier) => `Grand ${MEDAL_CHESTS[tier].toLowerCase()}`}
          progress={(n) => `Chapitres : ${tierProgress(n)}`}
          allDone="Tous les grands coffres sont à toi !"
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
          art={(tier) => <SubjectCup tier={tier} size={80} />}
          lockedDetail={next ? `Chapitres : ${tierProgress(next)}` : 'Pas encore gagné'}
          onCollect={collect}
        />
        {view}
      </PathStep>
    </>
  );
}
