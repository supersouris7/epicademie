import { motion } from 'motion/react';
import { chaptersOf } from '@epicademie/content';
import { acquired, classTitle, ECONOMY, nextTier } from '@epicademie/engine';
import {
  gradeInfo,
  playedGrade,
  SUBJECTS,
  subjectLabel,
  subjectTarget,
  type Grade,
  type MasteryReward,
  type Profile,
  type SkillProgress,
  type SubjectId,
  type SubjectInfo,
} from '@epicademie/shared';
import { chestIcon } from '../../design/items.ts';
import { useEntrance } from '../../shared/lib/entrance.ts';
import { useRelicProgress, type RelicProgress } from '../../shared/lib/relicProgress.ts';
import { MEDAL_CHESTS } from '../../shared/ui/game/chestNames.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { ProgressBar } from '../../shared/ui/game/ProgressBar.tsx';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { SoonBadge } from '../../shared/ui/game/SoonBadge.tsx';
import { SubjectIcon } from '../../shared/ui/game/SubjectIcon.tsx';
import { PathStep, RewardStep } from '../../shared/ui/Path.tsx';
import { useMasteryRewards, useSkills } from './api.ts';
import { earnedTier, tierProgress, trophyName } from './mastery.ts';
import { Cup, PendingRewards } from './MasteryViews.tsx';

/**
 * Entraînement : les matières en parcours, chacune avec son trophée ; au bout, la récompense de la
 * classe (méga coffre et titre).
 */
export function SubjectPath({
  profile,
  onPick,
}: {
  readonly profile: Profile;
  readonly onPick: (subject: SubjectId, name: string, available: boolean) => void;
}) {
  const grade = playedGrade(profile.grade);
  const { data: skills } = useSkills(profile.id);
  const { data: rewards = [] } = useMasteryRewards(profile.id);
  const relicOf = useRelicProgress(profile);
  const states = new Map((skills ?? []).map((k) => [k.skillId, k]));
  return (
    <>
      <PendingRewards profileId={profile.id} />
      <ol aria-label="Chemin des matières" className="flex flex-col gap-4">
        {SUBJECTS.map((s, i) => (
          <SubjectStep
            key={s.id}
            subject={s}
            index={i}
            grade={grade}
            states={states}
            rewards={rewards}
            relic={s.available ? relicOf(s.id) : { won: 0, max: 0 }}
            onPick={onPick}
          />
        ))}
        <ClassRewards grade={grade} rewards={rewards} />
      </ol>
    </>
  );
}

/** Une matière sur le chemin : notions acquises dans la classe et trophée gagné. */
function SubjectStep({
  subject: s,
  index,
  grade,
  states,
  rewards,
  relic,
  onPick,
}: {
  readonly subject: SubjectInfo;
  readonly index: number;
  readonly grade: Grade;
  readonly states: ReadonlyMap<string, SkillProgress>;
  readonly rewards: readonly MasteryReward[];
  readonly relic: RelicProgress;
  readonly onPick: (subject: SubjectId, name: string, available: boolean) => void;
}) {
  const enter = useEntrance();
  const label = subjectLabel(s.id, grade);
  const ids = chaptersOf(s.id, grade).flatMap((c) => c.skills.map((k) => k.id));
  // Pas de trophée à viser pour une matière à venir ou sans chapitre dans la classe.
  const hasTrophy = s.available && ids.length > 0;
  const trophy = earnedTier(rewards, 'matiere', subjectTarget(s.id, grade));
  return (
    <PathStep>
      <motion.div
        className="relative"
        initial={enter ? { y: 20, opacity: 0 } : false}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: index * 0.04 }}
      >
        <button
          type="button"
          onClick={() => onPick(s.id, label, s.available)}
          aria-label={s.available ? label : `${s.name}, à venir`}
          aria-describedby={hasTrophy ? `trophee-${s.id}` : undefined}
          className={`cartoon bevel cartoon-press gloss relative flex w-full items-center gap-3 p-3 text-left hover:brightness-110 ${s.available ? '' : 'opacity-60 grayscale'}`}
          style={{ backgroundColor: `var(--subject-${s.color})` }}
        >
          <SubjectIcon subject={s.id} name={label} {...relic} size={64} />
          <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <span className="font-display text-toon text-2xl tracking-wide">{label}</span>
            {hasTrophy && (
              <>
                <ProgressBar
                  className="w-full"
                  value={ids.filter((id) => acquired(states.get(id))).length}
                  max={ids.length}
                  color="var(--success)"
                  label={`Notions acquises en ${s.name}`}
                  size="sm"
                />
                <span
                  id={`trophee-${s.id}`}
                  className="font-display text-toon rounded-full bg-black/25 px-3 py-0.5 text-base"
                >
                  {trophy ? trophyName(trophy) : 'Trophée : pas encore'}
                </span>
              </>
            )}
          </span>
          {hasTrophy && <Cup tier={trophy} size={56} />}
        </button>
        {!s.available && <SoonBadge />}
      </motion.div>
    </PathStep>
  );
}

/** Bas du chemin des matières : méga coffre du prochain palier, puis titre de la classe. */
function ClassRewards({ grade, rewards }: { readonly grade: Grade; readonly rewards: readonly MasteryReward[] }) {
  const trophies = SUBJECTS.filter((s) => s.available && chaptersOf(s.id, grade).length > 0).map((s) =>
    earnedTier(rewards, 'matiere', subjectTarget(s.id, grade)),
  );
  const tier = earnedTier(rewards, 'classe', grade);
  const next = nextTier(tier, trophies);
  const rarity = ECONOMY.masteryChest.classe[next?.tier ?? 'diamant'].rarity;
  return (
    <>
      <PathStep>
        <RewardStep
          icon={<GameIcon id={chestIcon(rarity, next === null)} size={96} />}
          title={next ? `Méga ${MEDAL_CHESTS[next.tier].toLowerCase()}` : 'Tous les méga coffres sont à toi !'}
          detail={next ? `Matières : ${tierProgress(next)}` : undefined}
        />
      </PathStep>
      <PathStep last>
        <RewardStep
          icon={<MedalBadge medal={tier ?? 'aucune'} size={64} label="" />}
          title={tier ? classTitle(tier, grade) : `Titre de la classe : ${gradeInfo(grade).name}`}
          detail={tier ? 'Ton titre' : `Prochain : ${classTitle('bronze', grade)}`}
        />
      </PathStep>
    </>
  );
}
