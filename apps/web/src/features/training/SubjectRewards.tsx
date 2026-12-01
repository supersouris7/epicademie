import { ECONOMY, nextTier } from '@epicademie/engine';
import { subjectTarget, type Grade, type MasteryReward, type SubjectId } from '@epicademie/shared';
import type { Chapter } from '@epicademie/content';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { MEDAL_CHESTS } from '../../shared/ui/game/chestNames.ts';
import { chestIcon } from '../../design/items.ts';
import { earnedTier, tierProgress, titleOf, trophyName } from './mastery.ts';
import { Cup, PathStep, RewardStep } from './MasteryViews.tsx';
import { Insignia } from './TitleArt.tsx';

/** Bas du chemin des chapitres : grand coffre, trophée et titre de la matière. */
export function SubjectRewards({
  subject,
  grade,
  chapters,
  rewards,
}: {
  readonly subject: SubjectId;
  readonly grade: Grade;
  readonly chapters: readonly Chapter[];
  readonly rewards: readonly MasteryReward[];
}) {
  const target = subjectTarget(subject, grade);
  const trophy = earnedTier(rewards, 'matiere', target);
  const next = nextTier(
    trophy,
    chapters.map((c) => earnedTier(rewards, 'chapitre', c.id)),
  );
  const rarity = ECONOMY.masteryChest.matiere[next?.tier ?? 'diamant'].rarity;
  return (
    <>
      <PathStep>
        <RewardStep
          icon={<GameIcon id={chestIcon(rarity, next === null)} size={80} />}
          title={next ? `Grand ${MEDAL_CHESTS[next.tier].toLowerCase()}` : 'Tous les grands coffres sont à toi !'}
          detail={next ? `Chapitres : ${tierProgress(next)}` : undefined}
        />
      </PathStep>
      <PathStep>
        <RewardStep
          icon={<Cup tier={trophy} />}
          title={trophy ? trophyName(trophy) : 'Trophée de la matière'}
          detail={trophy ? undefined : 'Pas encore gagné'}
        />
      </PathStep>
      <PathStep last>
        <RewardStep
          icon={
            trophy ? (
              <Insignia reward={{ kind: 'matiere', target, tier: trophy }} size={64} />
            ) : (
              <MedalBadge medal="aucune" size={64} label="" />
            )
          }
          title={trophy ? titleOf(trophy, target) : 'Titre de la matière'}
          detail={trophy ? 'Ton titre' : 'Pas encore gagné'}
        />
      </PathStep>
    </>
  );
}
