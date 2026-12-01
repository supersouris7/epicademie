import { ECONOMY, nextTier } from '@epicademie/engine';
import { subjectTarget, type Grade, type MasteryReward, type SubjectId } from '@epicademie/shared';
import type { Chapter } from '@epicademie/content';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { MEDAL_CHESTS } from '../../shared/ui/game/chestNames.ts';
import { chestIcon } from '../../design/items.ts';
import { earnedTier, tierProgress, titleOf } from './mastery.ts';
import { PathStep, RewardStep } from './MasteryViews.tsx';
import { SubjectCup } from './TitleArt.tsx';

/** Bas du chemin des chapitres : grand coffre, puis coupe et titre de la matière. */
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
      <PathStep last>
        <RewardStep
          icon={
            // Coupe du titre de la matière ; en gris, celle du premier palier tant qu'il n'est pas gagné.
            <span className={trophy ? 'flex' : 'flex opacity-60 grayscale'} data-testid="subject-cup">
              <SubjectCup tier={trophy ?? 'bronze'} size={80} />
            </span>
          }
          title={trophy ? titleOf(trophy, target) : 'Titre de la matière'}
          detail={trophy ? 'Ton titre' : 'Pas encore gagné'}
        />
      </PathStep>
    </>
  );
}
