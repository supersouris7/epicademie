import { useState, type ReactNode } from 'react';
import { RecapScreen } from './GameRecap.tsx';
import { motion } from 'motion/react';
import { getChapter, getSkill, pickSens } from '@epicademie/content';
import { accord, type Gender, type SessionSummary } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { Confetti } from '../../shared/ui/Confetti.tsx';
import { GainBadges, MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { medal, MEDAL_LABELS } from '@epicademie/engine';
import { SensNote } from '../../shared/ui/SensNote.tsx';
import { FeelingQuestion } from './FeelingQuestion.tsx';
import { QuestyPose } from '../../shared/ui/mascot/QuestyPose.tsx';
import type { QuestyPoseId } from '../../shared/ui/mascot/poses.ts';
import type { MoodId } from '../../shared/ui/mascot/moods.ts';
import { ChestCascade } from '../../shared/ui/game/ChestReveal.tsx';
import { RewardNews } from './MasteryViews.tsx';
import type { Missed } from './types.ts';

/**
 * Bilan d'une série en deux écrans : 1) la médaille en grand, l'XP et, quand un palier est atteint,
 * les coffres ; 2) récap (« Trouvé seul », erreurs avec la bonne réponse, mot de Questy) puis
 * « Notion suivante », ou rejouer.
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
  const [screen, setScreen] = useState<'rewards' | 'recap'>('rewards');
  const list = `/jouer/entrainement/${getChapter(chapterId)?.subject ?? 'maths'}/${chapterId}`;
  if (screen === 'rewards') {
    return <RewardsScreen profileId={profileId} summary={summary} gender={gender} onNext={() => setScreen('recap')} />;
  }
  return (
    <NotionRecap profileId={profileId} path={path} missed={missed} list={list} onExit={onExit} onReplay={onReplay}>
      {sessionId && <FeelingQuestion sessionId={sessionId} adult={adult} />}
    </NotionRecap>
  );
}

/** Série d'une notion du chemin : questions trouvées seul, et adresse de la suite (null au bout). */
interface NotionPath {
  readonly found: { readonly alone: number; readonly total: number };
  readonly next: string | null;
}

/** Récap d'une notion : un seul bouton principal vers la suite du chemin, « Rejouer » en second. */
function NotionRecap({
  profileId,
  path,
  missed,
  list,
  onExit,
  onReplay,
  children,
}: {
  readonly profileId: string;
  readonly path: NotionPath;
  readonly missed: readonly Missed[];
  /** Chemin des notions du chapitre. */
  readonly list: string;
  readonly onExit: (to: string) => void;
  readonly onReplay: () => void;
  readonly children: ReactNode;
}) {
  const { alone, total } = path.found;
  return (
    <RecapScreen
      profileId={profileId}
      title={alone > 0 ? `Trouvé seul : ${alone}/${total}` : 'Ton récap'}
      rows={[]}
      table={false}
      missed={missed}
    >
      {children}
      <div className="flex w-full flex-col items-center gap-3">
        <GameButton size="lg" icon="icons-navigation-next" onClick={() => onExit(path.next ?? list)}>
          {path.next ? 'Notion suivante' : 'Mon chemin'}
        </GameButton>
        <div className="flex flex-wrap justify-center gap-3">
          <GameButton variant="accent" icon="icons-navigation-retry" onClick={onReplay}>
            Rejouer
          </GameButton>
          {path.next && (
            <GameButton variant="surface" size="sm" onClick={() => onExit(list)}>
              Mon chemin
            </GameButton>
          )}
        </div>
      </div>
    </RecapScreen>
  );
}

/** Premier écran du bilan : la médaille de la notion, les coffres gagnés et l'XP. */
function RewardsScreen({
  profileId,
  summary,
  gender,
  onNext,
}: {
  readonly profileId: string;
  readonly summary: SessionSummary;
  readonly gender: Gender | null;
  readonly onNext: () => void;
}) {
  const levelUp = summary.levelAfter > summary.levelBefore;
  const only = summary.skills.length === 1 ? summary.skills[0] : undefined;
  // Une médaille à montrer : elle ouvre le bilan, sans bandeau au-dessus.
  const medalFirst = only !== undefined && medal({ best: only.bestAfter }) !== 'aucune';
  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-5 px-4 py-6">
      {(summary.perfect || levelUp || summary.chests.length > 0 || (only && isNewMedal(only))) && <Confetti />}
      {medalFirst ? <NotionMedal skill={only} /> : <ScoreBanner summary={summary} gender={gender} score={!only} />}

      <ChestCascade chests={summary.chests} />
      <RewardNews profileId={profileId} rewards={summary.rewards ?? []} />

      {/* Série sans rien à compter : pas de « +0 ». */}
      {(!only || summary.xpGained > 0) && (
        <GainBadges
          xp={summary.xpGained}
          coins={summary.coinsGained}
          xpLabel={`XP${summary.perfect ? ' (bonus sans-faute)' : ''}`}
        />
      )}

      {levelUp && (
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="cartoon bevel bg-accent font-display text-toon p-4 text-center text-3xl"
        >
          Niveau {summary.levelAfter} atteint !
        </motion.div>
      )}

      {only && <SkillSens summary={summary} />}

      <div className="flex justify-center">
        <GameButton size="lg" icon="icons-navigation-next" onClick={onNext}>
          Suite
        </GameButton>
      </div>
    </div>
  );
}

/** Questy et son bandeau ; avec la note, sauf pour une notion (on y vise une médaille). */
function ScoreBanner({
  summary,
  gender,
  score,
}: {
  readonly summary: SessionSummary;
  readonly gender: Gender | null;
  readonly score: boolean;
}) {
  const { mood, pose, message } = tone(summary, gender);
  const { regular } = summary;
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 10 }}
      >
        <QuestyPose pose={pose} mood={mood} size={150} />
      </motion.div>
      {/* Bandeau en CSS : ruban violet aux pointes repliées. */}
      <h1 className="relative mx-6 rounded-xl border-[3px] border-[var(--outline)] bg-gradient-to-b from-[var(--accent)] to-[var(--accent-strong)] px-8 py-2 text-center shadow-[inset_0_2px_0_rgb(255_255_255/0.3),0_5px_0_var(--outline)]">
        <span
          aria-hidden
          className="absolute top-3 -left-6 -z-10 h-full w-8 rounded-l-md border-[3px] border-[var(--outline)] bg-[var(--accent-strong)] [clip-path:polygon(0_0,100%_0,100%_100%,0_100%,40%_50%)]"
        />
        <span
          aria-hidden
          className="absolute top-3 -right-6 -z-10 h-full w-8 rounded-r-md border-[3px] border-[var(--outline)] bg-[var(--accent-strong)] [clip-path:polygon(0_0,100%_0,60%_50%,100%_100%,0_100%)]"
        />
        <span className="font-display text-toon text-3xl leading-tight tracking-wide sm:text-4xl">{message}</span>
      </h1>
      {score && (
        <>
          <p className="font-display text-6xl">
            {regular.correct}/{regular.answered}
          </p>
          <p className="text-muted text-xl font-bold">Note : {String(summary.scoreOn20).replace('.', ',')}/20</p>
        </>
      )}
    </div>
  );
}

/** La série vient de gagner une médaille plus belle sur la notion. */
const isNewMedal = (s: SessionSummary['skills'][number]) =>
  medal({ best: s.bestAfter }) !== medal({ best: s.bestBefore });

/** Médaille de la notion, en grand ; annoncée « nouvelle » quand la série vient de la gagner. */
function NotionMedal({ skill }: { readonly skill: SessionSummary['skills'][number] }) {
  const after = medal({ best: skill.bestAfter });
  const fresh = isNewMedal(skill);
  const Name = fresh ? 'p' : 'h1';
  return (
    <section className="flex flex-col items-center gap-2 text-center">
      <Name className="font-display text-2xl tracking-wide">{getSkill(skill.skillId)?.title}</Name>
      <MedalBadge medal={after} size={128} />
      {fresh && (
        <h1 className="font-display text-toon text-3xl tracking-wide">Nouvelle médaille : {MEDAL_LABELS[after]} !</h1>
      )}
    </section>
  );
}

/** Après une réussite : pourquoi la notion compte (une phrase, sans clic de plus). */
function SkillSens({ summary }: { readonly summary: SessionSummary }) {
  const [only] = summary.skills;
  const sens = only && only.correct > 0 ? pickSens(getSkill(only.skillId), summary.xpGained) : undefined;
  return sens ? <SensNote sens={sens} /> : null;
}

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
