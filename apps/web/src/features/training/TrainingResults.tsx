import type { ReactNode } from 'react';
import { getChapter, getSkill, pickSens } from '@epicademie/content';
import { accord, type Gender, type SessionSummary } from '@epicademie/shared';
import { medal, MEDAL_LABELS } from '@epicademie/engine';
import type { CelebrationEffect } from '../../shared/ui/Celebration.tsx';
import { ChestCascade } from '../../shared/ui/game/ChestReveal.tsx';
import { EndFact, EndScreen } from '../../shared/ui/game/EndScreen.tsx';
import { MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import type { MoodId } from '../../shared/ui/mascot/moods.ts';
import type { QuestyPoseId } from '../../shared/ui/mascot/poses.ts';
import { QuestyPose } from '../../shared/ui/mascot/QuestyPose.tsx';
import { SensNote } from '../../shared/ui/SensNote.tsx';
import { FeelingQuestion } from './FeelingQuestion.tsx';
import { GameRecap } from './GameRecap.tsx';
import { RewardNews } from './MasteryViews.tsx';
import type { Missed } from './types.ts';

/** Série d'une notion du chemin : questions trouvées seul, et adresse de la suite (null au bout). */
interface NotionPath {
  readonly found: { readonly alone: number; readonly total: number };
  readonly next: string | null;
}

/** Fête de la série : feu d'artifice pour un sans-faute, confettis pour une réussite, rien (encouragement) sinon. */
function effectsOf(summary: SessionSummary, fresh: boolean): readonly CelebrationEffect[] {
  if (summary.perfect) return ['fireworks'];
  const levelUp = summary.levelAfter > summary.levelBefore;
  return summary.scoreOn20 >= 10 || levelUp || fresh || summary.chests.length > 0 ? ['confetti'] : [];
}

/** Libellé de la pastille qui ouvre le butin. */
const chestsLabel = (n: number) =>
  n > 1 ? `${n} coffres à ouvrir` : n === 1 ? 'Un coffre à ouvrir' : 'Mes récompenses';

/**
 * Bilan d'une série : UN écran, une page sans défilement. Le chiffre fort (bonnes réponses), la médaille,
 * l'XP ; le butin (coffres, titres) et le récap (erreurs, « Je me sens capable ? ») s'ouvrent à la demande.
 * Une action principale (notion suivante) et « Rejouer ».
 */
export function Results({
  profileId,
  summary,
  sessionId,
  missed,
  gender,
  adult,
  chapterId,
  path,
  onExit,
  onReplay,
}: {
  profileId: string;
  summary: SessionSummary;
  /** Partie terminée (réponse « Je me sens capable ? »). */
  sessionId: string | null;
  missed: readonly Missed[];
  gender: Gender | null;
  /** Profil adulte. */
  adult: boolean;
  chapterId: string;
  /** Questions trouvées seul, et adresse de la suite du chemin. */
  path: NotionPath;
  onExit: (to: string) => void;
  onReplay: () => void;
}) {
  const list = `/jouer/entrainement/${getChapter(chapterId)?.subject ?? 'maths'}/${chapterId}`;
  const only = summary.skills.length === 1 ? summary.skills[0] : undefined;
  const earned = only ? medal({ best: only.bestAfter }) : 'aucune';
  const fresh = only !== undefined && isNewMedal(only);
  const { mood, pose, message } = tone(summary, gender);
  const { regular, chests } = summary;
  const rewards = summary.rewards ?? [];
  const skillTitle = only ? getSkill(only.skillId)?.title : undefined;
  const sens = only && only.correct > 0 ? pickSens(getSkill(only.skillId), summary.xpGained) : undefined;
  return (
    <EndScreen
      effects={effectsOf(summary, fresh)}
      title={fresh ? `Nouvelle médaille : ${MEDAL_LABELS[earned]} !` : message}
      caption={skillTitle}
      hero={
        earned !== 'aucune' ? (
          <MedalBadge medal={earned} size={100} />
        ) : (
          <QuestyPose pose={pose} mood={mood} size={100} />
        )
      }
      value={`${regular.correct}/${regular.answered}`}
      unit={only ? 'bonnes réponses' : `Note : ${String(summary.scoreOn20).replace('.', ',')}/20`}
      facts={<SeriesFacts summary={summary} single={only !== undefined} />}
      reward={
        chests.length > 0 || rewards.length > 0
          ? {
              label: chestsLabel(chests.length),
              content: (
                <>
                  <ChestCascade chests={chests} />
                  <RewardNews profileId={profileId} rewards={rewards} />
                </>
              ),
            }
          : undefined
      }
      details={{
        label: 'Voir mon récap',
        content: (
          <RecapContent profileId={profileId} missed={missed} found={path.found} sens={sens}>
            {sessionId && <FeelingQuestion sessionId={sessionId} adult={adult} />}
          </RecapContent>
        ),
      }}
      primary={{
        label: path.next ? 'Notion suivante' : 'Mon chemin',
        icon: 'icons-navigation-next',
        onClick: () => onExit(path.next ?? list),
      }}
      secondary={{ label: 'Rejouer', icon: 'icons-navigation-retry', onClick: onReplay }}
    />
  );
}

/** Gains de la série : XP, pièces, niveau. */
function SeriesFacts({ summary, single }: { readonly summary: SessionSummary; readonly single: boolean }) {
  const { xpGained, coinsGained, levelAfter, levelBefore, perfect } = summary;
  return (
    <>
      {/* Série sans rien à compter : pas de « +0 ». */}
      {(!single || xpGained > 0) && (
        <EndFact icon="icons-resources-xp" big={`+${xpGained}`} text={perfect ? 'XP, bonus sans-faute' : 'XP'} />
      )}
      {coinsGained > 0 && <EndFact icon="icons-resources-coin" big={`+${coinsGained}`} text="pièces" />}
      {levelAfter > levelBefore && <EndFact accent big={`Niveau ${levelAfter}`} text="atteint !" />}
    </>
  );
}

/** Récap ouvert à la demande : trouvé seul, mot de sens, erreurs à revoir, « Je me sens capable ? ». */
function RecapContent({
  profileId,
  missed,
  found,
  sens,
  children,
}: {
  readonly profileId: string;
  readonly missed: readonly Missed[];
  readonly found: NotionPath['found'];
  readonly sens: ReturnType<typeof pickSens>;
  readonly children: ReactNode;
}) {
  return (
    <>
      {found.alone > 0 && (
        <p className="font-display text-xl tracking-wide">
          Trouvé seul : {found.alone}/{found.total}
        </p>
      )}
      {sens && <SensNote sens={sens} />}
      <GameRecap profileId={profileId} rows={[]} table={false} missed={missed} />
      {children}
    </>
  );
}

/** La série vient de gagner une médaille plus belle sur la notion. */
const isNewMedal = (s: SessionSummary['skills'][number]) =>
  medal({ best: s.bestAfter }) !== medal({ best: s.bestBefore });

/** Humeur de Questy, pose et message du bilan selon le score. */
function tone(summary: SessionSummary, gender: Gender | null): { mood: MoodId; pose: QuestyPoseId; message: string } {
  const mood: MoodId = summary.perfect
    ? 'proud'
    : summary.scoreOn20 >= 14
      ? 'happy'
      : summary.scoreOn20 >= 10
        ? 'ok'
        : 'wink';
  const pose: QuestyPoseId = summary.perfect
    ? 'hero'
    : summary.scoreOn20 >= 14
      ? 'bravo'
      : summary.scoreOn20 >= 10
        ? 'pouce'
        : 'salut';
  const message = summary.perfect
    ? `Sans-faute, ${accord(gender, 'champion', 'championne')} !`
    : summary.scoreOn20 >= 14
      ? 'Très bien !'
      : summary.scoreOn20 >= 10
        ? 'C’est en bonne voie !'
        : 'On s’accroche, ça va venir !';
  return { mood, pose, message };
}
