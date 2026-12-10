import { NudgeChevron } from '../../shared/ui/NudgeChevron.tsx';
import { useRef, useState } from 'react';
import { chaptersOf } from '@epicademie/content';
import { acquired, classTierTarget, classTitle, hasMedal, highestTier, nextTier } from '@epicademie/engine';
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
import { CharacterAvatar } from '../../shared/ui/game/CharacterAvatar.tsx';
import { ProgressBar } from '../../shared/ui/game/ProgressBar.tsx';
import { SubjectGrid, SubjectTile } from '../../shared/ui/game/SubjectTile.tsx';
import { PathList, PathStep, RewardsHeading } from '../../shared/ui/Path.tsx';
import { useMasteryRewards, useSkills } from './api.ts';
import { claimedTier, classTierCondition, earnedTier, pendingTiers, trophyName } from './mastery.ts';
import { ChestReward, TitleReward, useCollect } from './MasteryViews.tsx';
import { SubjectTrophyBadge } from './TitleArt.tsx';
import { TitlesDialog } from './TitlesDialog.tsx';

/**
 * Entraînement : les matières en parcours, chacune avec sa relique (colorée par les éclats du Mode
 * Histoire) et son trophée (bronze à diamant, grisé « pas encore » sinon) ; au bout, la récompense
 * de la classe (méga coffre et titre, ADR 0053).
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
      <SubjectGrid label="Chemin des matières">
        {SUBJECTS.map((s) => (
          <SubjectStep
            key={s.id}
            subject={s}
            grade={grade}
            states={states}
            rewards={rewards}
            relic={s.available ? relicOf(s.id) : NO_RELIC}
            onPick={onPick}
          />
        ))}
      </SubjectGrid>
      <PathList label="Récompenses">
        <ClassRewards profile={profile} grade={grade} rewards={rewards} states={states} />
      </PathList>
    </>
  );
}

/** Matière à venir : aucun éclat à rassembler. */
const NO_RELIC: RelicProgress = { won: 0, max: 0 };

/** Une matière sur le chemin : sa relique, ses notions acquises dans la classe et son trophée. */
function SubjectStep({
  subject: s,
  grade,
  states,
  rewards,
  relic,
  onPick,
}: {
  readonly subject: SubjectInfo;
  readonly grade: Grade;
  readonly states: ReadonlyMap<string, SkillProgress>;
  readonly rewards: readonly MasteryState[];
  readonly relic: RelicProgress;
  readonly onPick: (subject: SubjectId, name: string, available: boolean) => void;
}) {
  const label = subjectLabel(s.id, grade);
  const ids = chaptersOf(s.id, grade).flatMap((c) => c.skills.map((k) => k.id));
  // Rien à suivre pour une matière à venir ou sans chapitre dans la classe.
  const hasContent = s.available && ids.length > 0;
  // Trophée de la matière (attribué par le serveur) : bronze à diamant, ou « pas encore ».
  const trophy = hasContent ? earnedTier(rewards, 'matiere', subjectTarget(s.id, grade)) : null;
  return (
    <li>
      <SubjectTile
        subject={s}
        grade={grade}
        relic={relic}
        badge={hasContent ? <SubjectTrophyBadge tier={trophy} /> : undefined}
        {...(hasContent
          ? {
              progress: {
                value: ids.filter((id) => acquired(states.get(id))).length,
                max: ids.length,
                color: 'var(--success)',
                label: `Notions acquises en ${s.name}`,
              },
              describedBy: `relique-${s.id}`,
              extra: (
                <span id={`relique-${s.id}`} className="sr-only">
                  Éclats de la relique : {relic.won}/{relic.max} ·{' '}
                  {trophy ? trophyName(trophy) : 'Pas encore de trophée'}
                </span>
              ),
            }
          : {})}
        onClick={() => onPick(s.id, label, s.available)}
      />
    </li>
  );
}

/**
 * Bas du chemin des matières : coffres de classe, puis le titre de la classe (à récupérer, sinon
 * prochain titre : l'avatar dans le prochain contour à gagner, sans emblème ni cadenas).
 */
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
  const condition = nextTitle ? classTierCondition(nextTitle.tier) : null;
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
            aria-label={`${title}.${nextTitle && goal > 0 ? ` ${condition} ${Math.min(medaled, goal)} sur ${goal} notions médaillées.` : ''} Voir tous les titres`}
            onClick={() => setOpen(true)}
            className="cartoon bg-surface-2 flex w-full items-center gap-3 p-4 text-left hover:brightness-110"
          >
            <span className="relative flex shrink-0">
              <CharacterAvatar avatar={profile.avatar} frame={shown} size={104} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col" aria-hidden="true">
              <span className="font-display text-xl tracking-wide">{title}</span>
              {!nextTitle && <span className="text-muted font-bold">Ton titre</span>}
              {nextTitle && goal > 0 && (
                <>
                  <span className="text-muted mt-1 text-sm font-bold">{condition}</span>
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
      {open && (
        <TitlesDialog
          grade={grade}
          best={tier}
          chosen={profile.titleChoice?.belt?.grade === grade ? profile.titleChoice.belt.tier : null}
          onClose={close}
        />
      )}
    </>
  );
}
