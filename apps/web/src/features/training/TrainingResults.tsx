import { useState, type ReactNode } from 'react';
import { RecapScreen } from './GameRecap.tsx';
import { motion } from 'motion/react';
import { getChapter, getSkill, pickSens } from '@epicademie/content';
import { accord, type Gender, type SessionSummary } from '@epicademie/shared';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { Confetti } from '../../shared/ui/Confetti.tsx';
import { GainBadges, MedalBadge } from '../../shared/ui/game/RewardBadge.tsx';
import { epreuveStep, medal, MEDAL_LABELS, type Medal } from '@epicademie/engine';
import { SensNote } from '../../shared/ui/SensNote.tsx';
import { FeelingQuestion } from './FeelingQuestion.tsx';
import { QuestyPose } from '../../shared/ui/mascot/QuestyPose.tsx';
import type { QuestyPoseId } from '../../shared/ui/mascot/poses.ts';
import type { MoodId } from '../../shared/ui/mascot/moods.ts';
import { medalMessage } from '../../shared/question/answers.ts';
import { ChestCascade } from '../../shared/ui/game/ChestReveal.tsx';

import { EPREUVE_SKILL } from './epreuve.ts';
import type { Missed } from './types.ts';

/**
 * Bilan d'une partie d'entraînement en deux écrans. Série d'une notion : 1) la médaille en grand,
 * les coffres et l'XP ; 2) récap (« Trouvé seul », erreurs avec la bonne réponse, mot de Questy)
 * puis « Notion suivante », ou rejouer. Épreuve du chapitre et révisions : note et notions.
 */
export function Results({
  profileId,
  summary,
  sessionId,
  missed,
  gender,
  adult,
  chapterId,
  epreuve = false,
  exitTo,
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
  /** Partie = Épreuve du chapitre. */
  epreuve?: boolean;
  /** Page « Autre notion » (révisions : la matière) ; par défaut, la liste des notions du chapitre. */
  exitTo?: string;
  /** Série d'une notion du chemin : questions trouvées seul, et adresse de la suite. */
  path?: NotionPath;
  onExit: (to: string) => void;
  onReplay: () => void;
}) {
  const chapter = getChapter(chapterId);
  const [screen, setScreen] = useState<'rewards' | 'recap'>('rewards');
  const list = exitTo ?? `/jouer/entrainement/${chapter?.subject ?? 'maths'}/${chapterId}`;
  const feeling = sessionId && <FeelingQuestion sessionId={sessionId} adult={adult} />;
  if (screen === 'rewards') {
    return (
      <RewardsScreen
        summary={summary}
        gender={gender}
        chapterTitle={chapter?.title}
        epreuve={epreuve}
        notion={path !== undefined}
        onNext={() => setScreen('recap')}
      />
    );
  }
  if (path) {
    return (
      <NotionRecap profileId={profileId} path={path} missed={missed} list={list} onExit={onExit} onReplay={onReplay}>
        {feeling}
      </NotionRecap>
    );
  }
  return (
    <RecapScreen profileId={profileId} rows={summary.skills} table={false} missed={missed} detailed={epreuve}>
      {summary.variants.answered > 0 && (
        <p className="w-full text-center text-lg font-bold">
          Questions similaires après erreur : {summary.variants.correct}/{summary.variants.answered} réussies.
        </p>
      )}
      {epreuve && summary.epreuve?.passed === false && (
        <EpreuveAdvice weakest={summary.epreuve.weakestSkillId} chapterId={chapterId} onGo={onExit} />
      )}
      {feeling}
      <GameButton icon="icons-navigation-retry" onClick={onReplay}>
        Rejouer
      </GameButton>
      <GameButton variant="accent" icon="icons-navigation-next" onClick={() => onExit(list)}>
        Autre notion
      </GameButton>
      <GameButton variant="accent" icon="icons-navigation-home" onClick={() => onExit('/hub')}>
        Accueil
      </GameButton>
    </RecapScreen>
  );
}

/** Série d'une notion du chemin : questions trouvées seul, et adresse de la suite. */
interface NotionPath {
  readonly found: { readonly alone: number; readonly total: number };
  readonly next: string;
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
        <GameButton size="lg" icon="icons-navigation-next" onClick={() => onExit(path.next)}>
          {path.next.endsWith(`/${EPREUVE_SKILL}`) ? 'Épreuve du chapitre' : 'Notion suivante'}
        </GameButton>
        <div className="flex flex-wrap justify-center gap-3">
          <GameButton variant="accent" icon="icons-navigation-retry" onClick={onReplay}>
            Rejouer
          </GameButton>
          <GameButton variant="surface" size="sm" onClick={() => onExit(list)}>
            Mon chemin
          </GameButton>
        </div>
      </div>
    </RecapScreen>
  );
}

/** Premier écran du bilan : la médaille ou la note, les coffres et l'XP. */
function RewardsScreen({
  summary,
  gender,
  chapterTitle,
  epreuve,
  notion,
  onNext,
}: {
  readonly summary: SessionSummary;
  readonly gender: Gender | null;
  readonly chapterTitle: string | undefined;
  readonly epreuve: boolean;
  /** Série d'une notion du chemin. */
  readonly notion: boolean;
  readonly onNext: () => void;
}) {
  const result = epreuve ? summary.epreuve : undefined;
  const levelUp = summary.levelAfter > summary.levelBefore;
  // Bilan d'une notion : sa médaille en grand, puis ses coffres.
  const only = notion && summary.skills.length === 1 ? summary.skills[0] : undefined;
  // Une médaille à montrer : elle ouvre le bilan, sans bandeau au-dessus.
  const medalFirst = only !== undefined && medal({ best: only.bestAfter }) !== 'aucune';
  const chests = <ChestOutcome summary={summary} chapterTitle={chapterTitle} />;
  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col gap-5 px-4 py-6">
      {(summary.perfect || levelUp || result?.passed === true || (only && isNewMedal(only))) && <Confetti />}
      {medalFirst ? (
        <NotionMedal skill={only} />
      ) : (
        <ScoreBanner summary={summary} result={result} gender={gender} score={!only} />
      )}

      {only && chests}

      {/* Série d’une notion sans rien à compter : pas de « +0 ». */}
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

      {only ? (
        <SkillSens summary={summary} />
      ) : (
        <>
          {chests}
          <SkillList summary={summary} gender={gender} />
        </>
      )}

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
  result,
  gender,
  score,
}: {
  readonly summary: SessionSummary;
  readonly result: SessionSummary['epreuve'];
  readonly gender: Gender | null;
  readonly score: boolean;
}) {
  const { mood, pose, message } = tone(summary, result, gender);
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
  const goal = fresh ? nextGoal(after) : undefined;
  const Name = fresh ? 'p' : 'h1';
  return (
    <section className="flex flex-col items-center gap-2 text-center">
      <Name className="font-display text-2xl tracking-wide">{getSkill(skill.skillId)?.title}</Name>
      <MedalBadge medal={after} size={128} />
      {fresh && (
        <h1 className="font-display text-toon text-3xl tracking-wide">Nouvelle médaille : {MEDAL_LABELS[after]} !</h1>
      )}
      {goal && <p className="text-lg font-bold">{goal}</p>}
    </section>
  );
}

/** Après une réussite : pourquoi la notion compte (une phrase, sans clic de plus). */
function SkillSens({ summary }: { readonly summary: SessionSummary }) {
  const [only] = summary.skills;
  const sens = only && only.correct > 0 ? pickSens(getSkill(only.skillId), summary.xpGained) : undefined;
  return sens ? <SensNote sens={sens} /> : null;
}

/** Épreuve et révisions : le bilan notion par notion. */
function SkillList({ summary, gender }: { readonly summary: SessionSummary; readonly gender: Gender | null }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-display text-2xl tracking-wide">Tes notions</h2>
      {summary.skills.map((s, i) => {
        const skill = getSkill(s.skillId);
        // Après une réussite seulement : pourquoi cette notion compte (une phrase, sans clic de plus).
        const sens = s.correct > 0 ? pickSens(skill, summary.xpGained + i) : undefined;
        return (
          <div key={s.skillId} className="cartoon bg-surface flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="font-display text-xl tracking-wide">{skill?.title}</p>
              <p className="text-muted font-bold">
                {s.correct}/{s.answered} · {medalMessage(s, gender)}
              </p>
            </div>
            <MedalBadge medal={medal({ best: s.bestAfter })} size={48} />
            {sens && <SensNote sens={sens} className="basis-full" />}
          </div>
        );
      })}
    </section>
  );
}

/** Épreuve pas encore réussie : l'étape déjà franchie avant les 80 %. */
const STEP_TITLES = {
  depart: 'Premier pas fait !',
  'mi-chemin': 'Mi-chemin franchi !',
  proche: 'Grande étape franchie !',
} as const;

/** Humeur de Questy, pose et message du bilan selon le score (et l'issue d'une épreuve). */
function tone(
  summary: SessionSummary,
  result: SessionSummary['epreuve'],
  gender: Gender | null,
): { mood: MoodId; pose: QuestyPoseId; message: string } {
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
  const message = result?.passed
    ? 'Chapitre validé !'
    : result && !result.passed
      ? STEP_TITLES[epreuveStep(summary.regular.correct, summary.regular.answered).step]
      : summary.perfect
        ? `Sans-faute, ${accord(gender, 'champion', 'championne')} !`
        : summary.scoreOn20 >= 14
          ? 'Très bien !'
          : summary.scoreOn20 >= 10
            ? 'C’est en bonne voie !'
            : 'On s’accroche, ça va venir !';
  return { mood, pose, message };
}

/** La suite à viser après une médaille. */
function nextGoal(best: Medal): string {
  if (best === 'diamant') return 'Notion maîtrisée au Diamant ! Une révision viendra plus tard.';
  return best === 'or'
    ? 'Le Diamant t’attend : tout seul, du premier coup.'
    : 'La médaille suivante t’offre un coffre !';
}

/** Bilan sans coffre : la médaille de la notion et la suite à viser (jamais « pas de coffre »). */
function noChestMessage(skills: SessionSummary['skills']): string | undefined {
  const [only, ...others] = skills;
  if (!only || others.length > 0) return undefined;
  const best = medal({ best: only.bestAfter });
  if (best === 'aucune') return undefined;
  return best === 'diamant' ? nextGoal(best) : `Ta médaille ici : ${MEDAL_LABELS[best]}. ${nextGoal(best)}`;
}

/** Coffres de fin de série ; pour une Épreuve du chapitre, sa validation (ou le « pas encore ») en plus. */
function ChestOutcome({ summary, chapterTitle }: { summary: SessionSummary; chapterTitle: string | undefined }) {
  const result = summary.epreuve;
  if (result && !result.passed) {
    const { missing } = epreuveStep(summary.regular.correct, summary.regular.answered);
    const left = `${missing} bonne${missing > 1 ? 's' : ''} réponse${missing > 1 ? 's' : ''}`;
    return (
      <p className="cartoon bg-surface-2 p-3 text-center font-bold">
        {`Pas encore : avec 80 % de bonnes réponses, le chapitre est validé et son coffre est à toi. Encore ${left} et tu y es. Réessaie !`}
      </p>
    );
  }
  return (
    <>
      {result && (
        <p className="cartoon bevel bg-accent font-display text-toon p-3 text-center text-2xl" role="status">
          {result.rewarded
            ? `Épreuve réussie : « ${chapterTitle ?? 'le chapitre'} » est validé, son trophée est à toi !`
            : 'Épreuve réussie ! Ce chapitre est déjà validé : tu le maîtrises toujours.'}
        </p>
      )}
      <ChestCascade chests={summary.chests} empty={noChestMessage(summary.skills)} />
    </>
  );
}

/** Épreuve pas encore réussie : conseil d'entraînement sur la notion à renforcer. */
function EpreuveAdvice({
  weakest,
  chapterId,
  onGo,
}: {
  readonly weakest: string | null;
  readonly chapterId: string;
  readonly onGo: (to: string) => void;
}) {
  const skill = weakest ? getSkill(weakest) : undefined;
  return (
    <section className="cartoon bg-surface flex w-full flex-col items-center gap-2 p-3 text-center">
      <p className="text-lg font-bold">
        {skill
          ? `Conseil de Questy : entraîne-toi sur « ${skill.title} », c’est ta notion à renforcer.`
          : 'Conseil de Questy : reprends les notions une par une.'}
      </p>
      {skill && (
        <GameButton icon="icons-navigation-next" onClick={() => onGo(`/partie/entrainement/${chapterId}/${skill.id}`)}>
          S’entraîner sur cette notion
        </GameButton>
      )}
    </section>
  );
}
