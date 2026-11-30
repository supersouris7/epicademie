import { useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { getSkill, getOpenChapter } from '@epicademie/content';
import { regularCount } from '@epicademie/engine';
import { localToday } from '../../shared/lib/dates.ts';
import { REVIEW_CHAPTER, type Profile, type SkillProgress } from '@epicademie/shared';
import { useDisabledSkills, useSkills } from './api.ts';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { useToast } from '../../shared/ui/Toast.tsx';
import { ScreenSkeleton } from '../../shared/ui/Skeleton.tsx';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import { Memo } from '../../shared/question/Memo.tsx';
import { useBackGuard, useGameExit } from '../../shared/lib/gameExit.ts';
import { HeroBubble } from '../../shared/battle/HeroBubble.tsx';
import { GameHud } from '../../shared/ui/game/GameHud.tsx';
import { PauseMenu } from '../../shared/ui/game/PauseMenu.tsx';
import { ReportButton } from '../../shared/question/ReportButton.tsx';
import { Results } from './TrainingResults.tsx';
import { TrainingQuestion } from './TrainingQuestion.tsx';
import { EPREUVE_SKILL } from './epreuve.ts';
import { useTraining, type TrainingSetup } from './useTraining.ts';
import { useTrainingHint } from './useTrainingHint.ts';
import { HintButton } from '../../shared/question/HintAid.tsx';
import { useBilling, useChapterAccess } from '../parent/index.ts';
import { ALL_SUBJECTS, dueReviews } from './picks.ts';
import { nextOnPath, rememberLastSkill, skillPath } from './path.ts';
import { SeriesTrack } from './SeriesTrack.tsx';
import { targetMedal } from './state.ts';

/** Notions de la série à composer : révisions du jour, Épreuve du chapitre ou notion choisie. */
function useSeriesSkills(chapterId: string, skillId: string, progress: readonly SkillProgress[] | undefined) {
  const { data: disabled, isPending: disabledPending } = useDisabledSkills();
  const canPlay = useChapterAccess();
  const { isPending: billingPending } = useBilling();
  const location = useLocation();
  const reviews = chapterId === REVIEW_CHAPTER;
  const composed = useMemo(() => {
    if (reviews) {
      // Révisions du jour (notions déjà étudiées, dues ou fragiles), d'une matière ou de toutes.
      const subject = skillId === ALL_SUBJECTS ? undefined : skillId;
      const playable = { canPlay, disabled: disabled ?? new Set<string>(), subject };
      return dueReviews(progress ?? [], localToday(), playable).map((r) => r.skillId);
    }
    const chapter = getOpenChapter(chapterId);
    if (!chapter) return [];
    // Épreuve du chapitre : toutes ses notions, sans celles en maintenance.
    return skillId === EPREUVE_SKILL ? chapter.skills.map((s) => s.id).filter((id) => !disabled?.has(id)) : [skillId];
  }, [reviews, progress, chapterId, skillId, disabled, canPlay]);
  // Les révisions se composent une fois par partie : à la fin, les notions revues ne sont plus
  // « à revoir » et le bilan doit rester affiché.
  const [frozen, setFrozen] = useState<{ readonly key: string; readonly skills: readonly string[] }>();
  const kept = frozen?.key === location.key ? frozen.skills : null;
  const pending = progress === undefined || disabledPending || (reviews && billingPending);
  if (reviews && !pending && !kept && composed.length > 0) setFrozen({ key: location.key, skills: composed });
  return { skills: kept ?? composed, pending };
}

/**
 * Partie d’Entraînement : 4 questions (5 en calcul de tête) + variantes, correction après chaque
 * réponse. `/partie/entrainement/<chapitre>/<notion | epreuve>`, ou
 * `/partie/entrainement/revisions/<matière | toutes>` pour les révisions du jour (moteur adaptatif).
 */
export function TrainingPlay({ profile }: { readonly profile: Profile }) {
  const { chapterId = '', skillId = '' } = useParams();
  const reviews = chapterId === REVIEW_CHAPTER;
  const chapter = getOpenChapter(chapterId);
  const { data: progress, isPending } = useSkills(profile.id);
  const location = useLocation();
  // Révisions : retour à la matière demandée, ou à l'écran Entraînement (toutes matières).
  const reviewsExit = skillId === ALL_SUBJECTS ? '/jouer/entrainement' : `/jouer/entrainement/${skillId}`;
  const exitTo = reviews ? reviewsExit : `/jouer/entrainement/${chapter?.subject ?? 'maths'}/${chapterId}`;
  const { left } = useGameExit(exitTo);
  const { skills, pending } = useSeriesSkills(chapterId, skillId, progress);
  // Partie déjà quittée, revenue par « précédent » : on ne la relance pas (redirection en cours).
  if (left) return null;
  // La série se compose une fois la progression et les notions en maintenance connues.
  if (isPending || !progress || pending) return <ScreenSkeleton />;
  const valid = reviews
    ? skills.length > 0
    : chapter !== undefined && skills.length > 0 && skills.every((id) => chapter.skills.some((s) => s.id === id));
  if (!valid) return <Navigate to={reviews ? exitTo : '/jouer/entrainement'} replace />;
  const states = new Map(progress.map((p) => [p.skillId, p]));
  return (
    <Game
      key={location.key}
      profile={profile}
      chapterId={chapterId}
      skills={skills}
      states={states}
      exitTo={exitTo}
      epreuve={!reviews && skillId === EPREUVE_SKILL}
    />
  );
}

/**
 * Écran d'une partie : en-tête (héros, progression), question en cours avec sa
 * correction, puis bilan. Le déroulé est dans `useTraining`, les règles dans `state.ts`.
 */
function Game(setup: TrainingSetup) {
  const { profile, exitTo, chapterId } = setup;
  const navigate = useNavigate();
  const location = useLocation();
  const [toast, showToast] = useToast(2500);
  const [memo, setMemo] = useState(false);
  const [paused, setPaused] = useState(false);
  const { state: s, ...act } = useTraining(setup, showToast);
  const hint = useTrainingHint(s, act.askHint);
  const { data: disabled } = useDisabledSkills();
  // Série sur une seule notion du chemin (ni Épreuve, ni révisions).
  const notion = chapterId !== REVIEW_CHAPTER && !setup.epreuve ? setup.skills[0] : undefined;
  // Médaille d'avant la partie : la progression relue après la fin ne doit pas la changer.
  const [bestBefore] = useState(() => setup.states.get(notion ?? '')?.best ?? 0);
  useEffect(() => {
    if (notion) rememberLastSkill(profile.id, notion);
  }, [notion, profile.id]);

  const pause = () => setPaused(true);
  // Sorties : la partie est remplacée dans l'historique (« précédent » ne la relance pas).
  const { exit, restart } = useGameExit(exitTo);
  // Quitter la partie ramène au menu principal.
  const leave = () => exit('/hub');
  // « Précédent » pendant la série : même confirmation que la Pause.
  const { rearm } = useBackGuard(!s.summary && !s.error, pause);

  if (s.error) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 p-8 text-center">
        <Questy mood="sad" size={120} />
        <p className="text-xl font-bold">{s.error}</p>
        <GameButton onClick={leave}>Retour à l’accueil</GameButton>
      </div>
    );
  }

  if (s.summary)
    return (
      <Results
        profileId={profile.id}
        summary={s.summary}
        sessionId={s.sessionId}
        missed={s.missed}
        gender={profile.gender}
        adult={profile.grade === 'adulte'}
        chapterId={chapterId}
        epreuve={setup.epreuve === true}
        exitTo={exitTo}
        path={
          notion
            ? {
                found: { alone: s.marks.filter((m) => m === 'seul').length, total: s.training.length },
                next: skillPath(nextOnPath(chapterId, notion, disabled ?? new Set())),
              }
            : undefined
        }
        onExit={exit}
        onReplay={() => void navigate(location.pathname, { replace: true, state: { replay: Date.now() } })}
      />
    );

  const skill = s.current ? getSkill(s.current.plan.skillId) : undefined;
  return (
    <div className="mx-auto flex h-dvh max-w-6xl flex-col gap-3 px-3 pt-3 pb-3 sm:px-4">
      <GameHud
        onPause={pause}
        equipment={
          hint.control && (
            <div className="flex gap-1.5" aria-label="Objets équipés">
              <HintButton control={hint.control} />
            </div>
          )
        }
        report={s.current && <ReportButton question={s.current.question} />}
      >
        <header className="flex min-h-14 shrink-0 items-center gap-3">
          <HeroBubble hero={profile.hero} face={s.hero.face} text={s.hero.text} nonce={s.hero.nonce} />
          <SeriesTrack
            marks={s.marks}
            done={regularCount(s.training)}
            length={s.training.length}
            target={notion ? targetMedal(s, bestBefore) : undefined}
          />
        </header>
      </GameHud>

      {!s.current && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <Questy mood="wow" size={120} />
          <p className="font-display text-2xl">{s.sessionId ? 'Calcul des résultats…' : 'C’est parti…'}</p>
        </div>
      )}

      <TrainingQuestion
        screen={s}
        skill={skill}
        gender={profile.gender}
        onPick={act.pick}
        onSubmit={act.submit}
        onNext={act.next}
        bubble={hint.bubble}
        onMemo={() => {
          setMemo(true);
          act.reportConfused();
        }}
      />
      {memo && skill && <Memo skill={skill} onClose={() => setMemo(false)} />}
      {paused && (
        <PauseMenu
          message="Si tu quittes, cette série ne sera pas comptée."
          quit="Quitter la série"
          onRestart={restart}
          onQuit={leave}
          onResume={() => {
            setPaused(false);
            rearm();
          }}
        />
      )}
      {toast}
    </div>
  );
}
