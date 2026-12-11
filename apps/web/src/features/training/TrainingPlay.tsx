import { useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { getSkill, getOpenChapter } from '@epicademie/content';
import { NO_HINTS_LEFT } from '@epicademie/engine';
import type { Profile } from '@epicademie/shared';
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
import { useTraining, type TrainingSetup } from './useTraining.ts';
import type { TrainingScreen } from './state.ts';
import { useTrainingHint } from './useTrainingHint.ts';
import { LevelUnlocked } from './LevelUnlocked.tsx';
import { useLevelUnlocked } from './useLevelUnlocked.ts';
import { SeriesBar } from './SeriesBar.tsx';
import { nextOnPath, skillPath } from './path.ts';
import { writeLastTraining } from './lastSession.ts';
import { useContent } from '../../shared/lib/content.ts';

/**
 * Partie d’Entraînement : 4 questions (5 en calcul de tête) + variantes, correction après chaque
 * réponse. `/partie/entrainement/<chapitre>/<notion>`.
 */
export function TrainingPlay({ profile }: { readonly profile: Profile }) {
  const { chapterId = '', skillId = '' } = useParams();
  const chapter = getOpenChapter(chapterId);
  useContent(chapter?.subject);
  // Partie lancée : mémorisée pour le bouton « Reprendre » du choix de matière.
  useEffect(() => {
    if (chapter) writeLastTraining(chapter);
  }, [chapter]);
  const { data: progress, isPending } = useSkills(profile.id);
  const location = useLocation();
  const exitTo = `/jouer/entrainement/${chapter?.subject ?? 'maths'}/${chapterId}`;
  const { left } = useGameExit(exitTo);
  const skills = useMemo(() => [skillId], [skillId]);
  // Partie déjà quittée, revenue par « précédent » : on ne la relance pas (redirection en cours).
  if (left) return null;
  // La série se compose une fois la progression connue.
  if (isPending || !progress) return <ScreenSkeleton />;
  if (!chapter?.skills.some((s) => s.id === skillId)) return <Navigate to="/jouer/entrainement" replace />;
  const states = new Map(progress.map((p) => [p.skillId, p]));
  return (
    <Game key={location.key} profile={profile} chapterId={chapterId} skills={skills} states={states} exitTo={exitTo} />
  );
}

/**
 * Règle d'aide unique (ADR 0072) : compteur d'indices de la série, lu par les lecteurs d'écran
 * (aria-live), et bouton d'indice (1 par question, 3 par série ; grisé quand le quota est épuisé).
 */
function SeriesHint({ screen: s, onUse }: { readonly screen: TrainingScreen; readonly onUse: () => void }) {
  if (!s.sessionId) return null;
  return (
    <>
      <span role="status" aria-live="polite" className="text-muted ml-auto shrink-0 text-sm font-bold">
        Indices : {s.hints} {s.hints === 1 ? 'restant' : 'restants'}
      </span>
      {s.current && !s.answered && (
        <GameButton
          variant="surface"
          size="sm"
          icon="icons-navigation-hint"
          disabled={s.hints === 0 || s.hintLevel > 0}
          onClick={onUse}
          aria-label={
            s.hints === 0
              ? NO_HINTS_LEFT
              : s.hintLevel > 0
                ? 'Indice déjà pris pour cette question'
                : `Utiliser un indice, il t’en reste ${s.hints}`
          }
          title={s.hints === 0 ? NO_HINTS_LEFT : undefined}
        >
          Indice
        </GameButton>
      )}
    </>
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
  const hint = useTrainingHint(s);
  const unlocked = useLevelUnlocked(s.current?.plan);
  const { data: disabled } = useDisabledSkills();
  const notion = setup.skills[0] ?? '';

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

  if (s.summary) {
    const next = nextOnPath(chapterId, notion, disabled ?? new Set());
    return (
      <Results
        profileId={profile.id}
        summary={s.summary}
        missed={s.missed}
        gender={profile.gender}
        chapterId={chapterId}
        path={{
          found: { alone: s.marks.filter((m) => m === 'seul').length, total: s.training.length },
          next: next && skillPath(next),
        }}
        onExit={exit}
        onReplay={() => void navigate(location.pathname, { replace: true, state: { replay: Date.now() } })}
      />
    );
  }

  const skill = s.current ? getSkill(s.current.plan.skillId) : undefined;
  return (
    <div className="mx-auto flex h-dvh max-w-6xl flex-col gap-3 px-3 pt-3 pb-3 sm:px-4">
      <GameHud onPause={pause} report={s.current && <ReportButton question={s.current.question} />}>
        <header className="flex min-h-14 shrink-0 items-center gap-3">
          {/* Entraînement : une bulle au début de la partie seulement, ensuite le héros réagit par son visage (client, 06/12). */}
          <HeroBubble
            hero={profile.hero}
            face={s.hero.face}
            text={s.hero.nonce === 1 ? s.hero.text : ''}
            nonce={s.hero.nonce}
          />
          <SeriesBar marks={s.marks} total={s.training.length} streak={s.streak} />
          <SeriesHint screen={s} onUse={act.useHint} />
        </header>
      </GameHud>

      {!s.current && (
        <div className="flex flex-1 flex-col items-center justify-center gap-4">
          <Questy mood="wow" size={120} />
          <p className="font-display text-2xl">{s.sessionId ? 'Calcul des résultats…' : 'C’est parti…'}</p>
        </div>
      )}

      <LevelUnlocked unlock={unlocked} />
      <TrainingQuestion
        screen={s}
        skill={skill}
        gender={profile.gender}
        onPick={act.pick}
        onSubmit={act.submit}
        onBlank={act.blank}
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
