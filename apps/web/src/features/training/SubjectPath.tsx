import { NudgeChevron } from '../../shared/ui/NudgeChevron.tsx';
import { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { chaptersOf } from '@epicademie/content';
import { acquired, classTierTarget, classTitle, hasMedal, highestTier, nextTier } from '@epicademie/engine';
import {
  playedGrade,
  SUBJECTS,
  subjectLabel,
  type Grade,
  type MasteryState,
  type Profile,
  type SkillProgress,
  type SubjectId,
  type SubjectInfo,
} from '@epicademie/shared';
import { useRelicProgress, type RelicProgress } from '../../shared/lib/relicProgress.ts';
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { ProgressBar } from '../../shared/ui/game/ProgressBar.tsx';
import { SoonBadge } from '../../shared/ui/game/SoonBadge.tsx';
import { SubjectIcon } from '../../shared/ui/game/SubjectIcon.tsx';
import { PathList, PathStep, RewardsHeading } from '../../shared/ui/Path.tsx';
import { useMasteryRewards, useSkills } from './api.ts';
import { claimedTier, earnedTier, pendingTiers } from './mastery.ts';
import { ChestReward, TitleReward, useCollect } from './MasteryViews.tsx';
import { LOCKED_IMAGE_FILTER, LockBadge } from '../../shared/ui/game/LockBadge.tsx';
import { TitlesDialog } from './TitlesDialog.tsx';

/**
 * Entraînement : les matières en parcours, chacune avec sa relique (colorée par les éclats du Mode
 * Histoire) ; au bout, la récompense de la classe (3 coffres et titre).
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
      <PathList compact label="Chemin des matières">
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
        <ClassRewards profile={profile} grade={grade} rewards={rewards} states={states} />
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
  const done = hasContent && ids.every((id) => acquired(states.get(id)));
  return (
    <PathStep done={done}>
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

/** Bas du chemin des matières : coffres de classe, puis le titre de la classe (à récupérer, sinon prochain titre). */
function ClassRewards({
  profile,
  grade,
  rewards,
  states,
}: {
  readonly profile: Profile;
  readonly grade: Grade;
  readonly rewards: readonly MasteryState[];
  readonly states: ReadonlyMap<string, SkillProgress>;
}) {
  const { collect, view } = useCollect(profile);
  const [open, setOpen] = useState(false);
  const tile = useRef<HTMLButtonElement>(null);
  // Le palier de classe dépend de la part de notions médaillées (docs/adr/0058) : seul le prochain palier s'affiche.
  const next = nextTier(earnedTier(rewards, 'classe', grade), []);
  // Un titre n'est « gagné » pour « Mes titres » qu'une fois récupéré.
  const tier = claimedTier(rewards, 'classe', grade);
  const nextTitle = nextTier(tier, []);
  const toCollect = highestTier(pendingTiers(rewards, 'classe', grade, 'title')) !== null;
  const shown = nextTitle?.tier ?? 'diamant';
  // Avancée vers le prochain titre : notions médaillées de la classe (matières disponibles), comme le serveur.
  const classIds = SUBJECTS.filter((s) => s.available).flatMap((s) =>
    chaptersOf(s.id, grade).flatMap((c) => c.skills.map((k) => k.id)),
  );
  const medaled = classIds.filter((id) => hasMedal(states.get(id)?.best ?? 0)).length;
  const goal = nextTitle ? classTierTarget(nextTitle.tier, classIds.length) : 0;
  const title = nextTitle ? `Prochain titre : ${classTitle(nextTitle.tier, grade)}` : classTitle('diamant', grade);
  const close = () => {
    setOpen(false);
    tile.current?.focus();
  };
  return (
    <>
      <RewardsHeading />
      <PathStep reward>
        <ChestReward
          rewards={rewards}
          kind="classe"
          target={grade}
          next={next}
          allDone="Tous les coffres de la classe sont à toi !"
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
            onCollect={collect}
          />
        ) : (
          <button
            ref={tile}
            type="button"
            aria-haspopup="dialog"
            aria-label={`${title}.${nextTitle && goal > 0 ? ` ${Math.min(medaled, goal)} sur ${goal} notions médaillées.` : ''} Voir tous les titres`}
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
              {!nextTitle && <span className="text-muted font-bold">Ton titre</span>}
              {nextTitle && goal > 0 && (
                <>
                  <ProgressBar
                    className="mt-2 w-full"
                    value={Math.min(medaled, goal)}
                    max={goal}
                    color="var(--gold)"
                    label="Avancée vers le prochain titre"
                    size="sm"
                  />
                  <span className="text-muted mt-1 text-sm font-bold">
                    {Math.min(medaled, goal)} / {goal} notions médaillées
                  </span>
                </>
              )}
            </span>
            <NudgeChevron />
          </button>
        )}
        {view}
      </PathStep>
      {open && <TitlesDialog avatar={profile.avatar} grade={grade} best={tier} onClose={close} />}
    </>
  );
}
