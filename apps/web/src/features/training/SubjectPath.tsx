import { motion } from 'motion/react';
import { chaptersOf } from '@epicademie/content';
import { acquired, classTitle, nextTier } from '@epicademie/engine';
import {
  gradeInfo,
  playedGrade,
  SUBJECTS,
  subjectLabel,
  subjectTarget,
  type Grade,
  type MasteryState,
  type Profile,
  type SkillProgress,
  type SubjectId,
  type SubjectInfo,
} from '@epicademie/shared';
import { useRelicProgress, type RelicProgress } from '../../shared/lib/relicProgress.ts';
import { MEDAL_CHESTS } from '../../shared/ui/game/chestNames.ts';
import { ProgressBar } from '../../shared/ui/game/ProgressBar.tsx';
import { SoonBadge } from '../../shared/ui/game/SoonBadge.tsx';
import { SubjectIcon } from '../../shared/ui/game/SubjectIcon.tsx';
import { PathList, PathStep } from '../../shared/ui/Path.tsx';
import { useMasteryRewards, useSkills } from './api.ts';
import { earnedTier, tierProgress } from './mastery.ts';
import { ChestReward, TitleReward, useCollect } from './MasteryViews.tsx';
import { ClassFrame } from './TitleArt.tsx';

/**
 * Entraînement : les matières en parcours, chacune avec sa relique (colorée par les éclats du Mode
 * Histoire) ; au bout, la récompense de la classe (méga coffre et titre).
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
      <PathList label="Chemin des matières">
        {SUBJECTS.map((s) => (
          <SubjectStep
            key={s.id}
            subject={s}
            grade={grade}
            states={states}
            relic={s.available ? relicOf(s.id) : NO_RELIC}
            onPick={onPick}
          />
        ))}
        <ClassRewards profile={profile} grade={grade} rewards={rewards} />
      </PathList>
    </>
  );
}

/** Matière à venir : aucun éclat à rassembler. */
const NO_RELIC: RelicProgress = { won: 0, max: 0 };

/** Une matière sur le chemin : sa relique et les notions acquises dans la classe. */
function SubjectStep({
  subject: s,
  grade,
  states,
  relic,
  onPick,
}: {
  readonly subject: SubjectInfo;
  readonly grade: Grade;
  readonly states: ReadonlyMap<string, SkillProgress>;
  readonly relic: RelicProgress;
  readonly onPick: (subject: SubjectId, name: string, available: boolean) => void;
}) {
  const label = subjectLabel(s.id, grade);
  const ids = chaptersOf(s.id, grade).flatMap((c) => c.skills.map((k) => k.id));
  // Rien à suivre pour une matière à venir ou sans chapitre dans la classe.
  const hasContent = s.available && ids.length > 0;
  return (
    <PathStep>
      <motion.div className="relative">
        <button
          type="button"
          onClick={() => onPick(s.id, label, s.available)}
          aria-label={s.available ? label : `${s.name}, à venir`}
          aria-describedby={hasContent ? `relique-${s.id}` : undefined}
          className={`cartoon bevel cartoon-press gloss relative flex w-full items-center gap-3 p-3 text-left hover:brightness-110 ${s.available ? '' : 'opacity-60 grayscale'}`}
          style={{ backgroundColor: `var(--subject-${s.color})` }}
        >
          {/* La relique de la matière, comme dans le Mode Histoire : les boss vaincus la colorent. */}
          <SubjectIcon subject={s.id} name={label} {...relic} size={64} />
          <span className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <span className="font-display text-toon text-2xl tracking-wide">{label}</span>
            {hasContent && (
              <>
                <ProgressBar
                  className="w-full"
                  value={ids.filter((id) => acquired(states.get(id))).length}
                  max={ids.length}
                  color="var(--success)"
                  label={`Notions acquises en ${s.name}`}
                  size="sm"
                />
                <span id={`relique-${s.id}`} className="sr-only">
                  Éclats de la relique : {relic.won}/{relic.max}
                </span>
              </>
            )}
          </span>
        </button>
        {!s.available && <SoonBadge />}
      </motion.div>
    </PathStep>
  );
}

/** Bas du chemin des matières : méga coffre, puis contour et titre de la classe (grisés ou à récupérer). */
function ClassRewards({
  profile,
  grade,
  rewards,
}: {
  readonly profile: Profile;
  readonly grade: Grade;
  readonly rewards: readonly MasteryState[];
}) {
  const { collect, view } = useCollect(profile);
  const trophies = SUBJECTS.filter((s) => s.available && chaptersOf(s.id, grade).length > 0).map((s) =>
    earnedTier(rewards, 'matiere', subjectTarget(s.id, grade)),
  );
  const next = nextTier(earnedTier(rewards, 'classe', grade), trophies);
  return (
    <>
      <PathStep>
        <ChestReward
          rewards={rewards}
          kind="classe"
          target={grade}
          next={next}
          name={(tier) => `Méga ${MEDAL_CHESTS[tier].toLowerCase()}`}
          progress={(n) => `Matières : ${tierProgress(n)}`}
          allDone="Tous les méga coffres sont à toi !"
          iconSize={96}
          onCollect={collect}
        />
      </PathStep>
      <PathStep last>
        <TitleReward
          rewards={rewards}
          kind="classe"
          target={grade}
          next={next}
          title={(tier) => classTitle(tier, grade)}
          art={(tier) => <ClassFrame tier={tier} size={96} />}
          lockedDetail={next ? `Matières : ${tierProgress(next)}` : `Titre de la classe : ${gradeInfo(grade).name}`}
          onCollect={collect}
        />
        {view}
      </PathStep>
    </>
  );
}
