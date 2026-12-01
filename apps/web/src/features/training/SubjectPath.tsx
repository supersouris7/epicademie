import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { chaptersOf } from '@epicademie/content';
import { acquired, classTitle, highestTier, nextTier } from '@epicademie/engine';
import {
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
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { ProgressBar } from '../../shared/ui/game/ProgressBar.tsx';
import { SoonBadge } from '../../shared/ui/game/SoonBadge.tsx';
import { SubjectIcon } from '../../shared/ui/game/SubjectIcon.tsx';
import { PathList, PathStep } from '../../shared/ui/Path.tsx';
import { useMasteryRewards, useSkills } from './api.ts';
import { claimedTier, earnedTier, pendingTiers, tierProgress, titleCondition } from './mastery.ts';
import { ChestReward, TitleReward, useCollect } from './MasteryViews.tsx';
import { LOCKED_IMAGE_FILTER, LockBadge } from '../../shared/ui/game/LockBadge.tsx';
import { TitlesDialog } from './TitlesDialog.tsx';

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

/** Bas du chemin des matières : méga coffre, puis le titre de la classe (à récupérer, sinon prochain titre). */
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
  const [open, setOpen] = useState(false);
  const tile = useRef<HTMLButtonElement>(null);
  const trophies = SUBJECTS.filter((s) => s.available && chaptersOf(s.id, grade).length > 0).map((s) =>
    earnedTier(rewards, 'matiere', subjectTarget(s.id, grade)),
  );
  const next = nextTier(earnedTier(rewards, 'classe', grade), trophies);
  // Un titre n'est « gagné » pour « Mes titres » qu'une fois récupéré.
  const tier = claimedTier(rewards, 'classe', grade);
  const nextTitle = nextTier(tier, trophies);
  const toCollect = highestTier(pendingTiers(rewards, 'classe', grade, 'title')) !== null;
  const shown = nextTitle?.tier ?? 'diamant';
  const title = nextTitle ? `Prochain titre : ${classTitle(nextTitle.tier, grade)}` : classTitle('diamant', grade);
  const close = () => {
    setOpen(false);
    tile.current?.focus();
  };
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
        {toCollect ? (
          <TitleReward
            rewards={rewards}
            kind="classe"
            target={grade}
            next={next}
            title={(t) => classTitle(t, grade)}
            art={(t) => <CharacterAvatar avatar={profile.avatar} frame={t} size={96} />}
            lockedDetail=""
            onCollect={collect}
          />
        ) : (
          <button
            ref={tile}
            type="button"
            aria-haspopup="dialog"
            aria-label={`${title}. Voir tous les titres`}
            onClick={() => setOpen(true)}
            className="cartoon bg-surface-2 flex w-full items-center gap-3 p-4 text-left hover:brightness-110"
          >
            <span className="relative flex shrink-0">
              <span className="flex" style={nextTitle ? { filter: LOCKED_IMAGE_FILTER } : undefined}>
                <CharacterAvatar avatar={profile.avatar} frame={shown} size={104} />
              </span>
              {nextTitle && <LockBadge />}
            </span>
            <span className="flex min-w-0 flex-1 flex-col" aria-hidden="true">
              <span className="font-display text-xl tracking-wide">{title}</span>
              <span className="text-muted font-bold">
                {nextTitle ? `${titleCondition(nextTitle.tier)} · ${nextTitle.done}/${nextTitle.total}` : 'Ton titre'}
              </span>
            </span>
            <span aria-hidden="true" className="font-display text-muted nudge-chevron text-3xl">
              ›
            </span>
          </button>
        )}
        {view}
      </PathStep>
      {open && (
        <TitlesDialog
          avatar={profile.avatar}
          grade={grade}
          best={tier}
          next={nextTitle?.tier ?? null}
          onClose={close}
        />
      )}
    </>
  );
}
