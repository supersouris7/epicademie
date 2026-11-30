import { StatementPanel } from '../../shared/question/StatementPanel.tsx';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useNavigate, useParams } from 'react-router';
import { getAnySkill, getChapterOfSkill } from '@epicademie/content';
import {
  SUBJECT_IDS,
  subjectLabel,
  playedGrade,
  type Profile,
  type SessionSummary,
  type SubjectId,
} from '@epicademie/shared';
import type { DefiAccess } from '@epicademie/engine';
import { HeroFace } from '../../shared/battle/HeroFace.tsx';
import { playSound } from '../../shared/lib/sound.ts';
import { CriticalLabel } from '../../shared/battle/Strike.tsx';
import type { HeroExpression } from '../../design/assets.ts';
import { Figure } from '../../shared/question/figures/Figure.tsx';
import { MathText } from '../../shared/question/MathText.tsx';
import { QuestionTools } from '../../shared/question/QuestionTools.tsx';
import { dockSize, statementSize } from '../../shared/question/tools.ts';
import { GameButton } from '../../shared/ui/game/GameButton.tsx';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { PageShell } from '../../shared/ui/PageShell.tsx';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import { SpeechBubble } from '../../shared/ui/SpeechBubble.tsx';
import { useToast } from '../../shared/ui/Toast.tsx';
import { ChestCascade } from '../../shared/ui/game/ChestReveal.tsx';
import { DEFI_CHEST_HINT, PRESSURE_S, type DefiId } from './rules.ts';
import { DefiHud } from './DefiHud.tsx';
import { GameHud } from '../../shared/ui/game/GameHud.tsx';
import { PauseMenu } from '../../shared/ui/game/PauseMenu.tsx';
import { ReportButton } from '../../shared/question/ReportButton.tsx';
import { useDefi, type DefiMiss, type Feedback } from './useDefi.ts';
import { LockProgress } from './DefiLock.tsx';
import { lockLabel, lockMessage, trainingPath } from './lockText.ts';
import { RecapScreen } from '../training/index.ts';

const TITLES: Record<DefiId, string> = { chrono: 'Contre-la-montre', survie: 'Survie' };
/** Ce que veulent dire la flamme, le multiplicateur et le critique : une idée par ligne. */
const SCORING = [
  'Plus c’est difficile et plus tu réponds vite, plus tu marques.',
  '🔥 COMBO : tes bonnes réponses d’affilée.',
  'Points ×m : +1 toutes les 3 d’affilée, jusqu’à ×5.',
  'Juste et rapide : CRITIQUE !',
];
const RULES: Record<DefiId, readonly string[]> = {
  chrono: [
    '60 secondes, et chaque bonne réponse te rend du temps (jusqu’à +10 s).',
    'Pas encore la bonne réponse ? −5 s et la série repart.',
    ...SCORING,
  ],
  survie: [
    '3 cœurs. Pas encore la bonne réponse ? Tu perds un cœur et la série repart.',
    'Ça devient plus dur toutes les 5 bonnes réponses.',
    ...SCORING,
  ],
};

const countPoints = (n: number) => `${n} ${n === 1 ? 'point' : 'points'}`;

/** Nombre qui défile jusqu'à sa nouvelle valeur (immédiat avec « réduire les animations »). */
function useCountUp(target: number, reduce: boolean | null): number {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    if (reduce) return;
    const start = from.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 450);
      const v = Math.round(start + (target - start) * k);
      from.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduce]);
  return reduce ? target : shown;
}

/** Battement sonore sur les 10 dernières secondes : de plus en plus rapide (respecte le réglage du son). */
function useHeartbeat(on: boolean, secondsLeft: number) {
  const period = secondsLeft > 6 ? 1000 : secondsLeft > 3 ? 600 : 350;
  useEffect(() => {
    if (!on) return;
    playSound('click', 0.35);
    const t = window.setInterval(() => playSound('click', 0.35), period);
    return () => window.clearInterval(t);
  }, [on, period]);
}

/**
 * Défis (Contre-la-montre, Survie) : questions des notions médaillées de la matière, une fois
 * celle-ci débloquée (docs/adr/0048-defis-verrouilles.md), sans indice ni second essai, enchaînées
 * vite. Mode facultatif : rien ne l'exige pour progresser.
 */
export function DefiPlay({ profile }: { readonly profile: Profile }) {
  const params = useParams();
  const kind: DefiId = params.defi === 'survie' ? 'survie' : 'chrono';
  const subject: SubjectId = (SUBJECT_IDS as readonly string[]).includes(params.subject ?? '')
    ? (params.subject as SubjectId)
    : 'maths';
  const [toast, showToast] = useToast(2500);
  const d = useDefi(profile, kind, subject, showToast);
  const reduce = useReducedMotion();
  const points = useCountUp(d.score.points, reduce);
  const pressure = d.phase === 'playing' && kind === 'chrono' && d.secondsLeft <= PRESSURE_S;
  useHeartbeat(pressure && !d.paused, d.secondsLeft);

  if (d.phase === 'intro') {
    return (
      <PageShell title={TITLES[kind]} back={`/jouer/${kind}`}>
        <Intro
          kind={kind}
          subject={subject}
          subjectName={subjectLabel(subject, playedGrade(profile.grade))}
          best={d.best}
          access={d.access}
          loading={d.loading}
          onStart={() => void d.start()}
        />
        {toast}
      </PageShell>
    );
  }
  if (d.phase !== 'playing') {
    return (
      <PageShell title={TITLES[kind]} back={`/jouer/${kind}`}>
        <Results
          profile={profile}
          {...finalScore(d.summary, d.score.points, d.previousBest)}
          summary={d.summary}
          misses={d.misses}
          saving={d.phase === 'finishing'}
        />
      </PageShell>
    );
  }
  const urgent = pressure || (kind === 'survie' && d.score.hearts === 1);
  const expression = heroExpression(kind, d, urgent);
  const shake = !d.paused && shakes(reduce, pressure, d.flash);
  return (
    <div className="mx-auto flex h-dvh max-w-6xl flex-col gap-2 px-3 py-3 sm:px-4">
      <FlashOverlay flash={d.flash} reduce={reduce} />
      {/* Hors du conteneur secoué : le HUD ne bouge pas. */}
      <DefiPausableHud game={d}>
        <DefiHud
          kind={kind}
          hero={profile.hero}
          expression={expression}
          points={points}
          totalPoints={d.score.points}
          correct={d.score.correct}
          best={Math.max(d.previousBest, d.score.points)}
          streak={d.score.streak}
          hearts={d.score.hearts}
          leftMs={d.leftMs}
          seconds={d.secondsLeft}
          pressure={pressure}
          flash={d.flash}
          reduce={reduce}
        />
      </DefiPausableHud>
      <motion.div
        animate={shake ? { x: [0, -2, 2, -1, 1, 0] } : { x: 0 }}
        transition={shake ? { duration: pressure ? 0.5 : 0.3, repeat: pressure ? Infinity : 0 } : { duration: 0 }}
        // En pause, la question est masquée : le temps figé ne sert pas à chercher la réponse.
        className={`flex min-h-0 flex-1 flex-col gap-2 ${d.paused ? 'invisible' : ''}`}
      >
        <FeedbackLine kind={kind} flash={d.flash} reduce={reduce} />
        {d.question && (
          <motion.main
            key={`${d.question.skillId}-${d.question.seed}`}
            initial={reduce ? false : { x: 24, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: 0.15 }}
            className="side:grid side:grid-cols-[minmax(0,1fr)_minmax(300px,23.75rem)] xl:side:grid-cols-[minmax(0,1fr)_minmax(26.25rem,32.5rem)] flex min-h-0 flex-1 flex-col gap-3"
          >
            <StatementPanel question={d.question} className={statementSize(d.question)}>
              {d.question.figure && <Figure figure={d.question.figure} maxHeight="var(--figure-max)" />}
            </StatementPanel>
            <section
              className={`side:h-[min(100%,32.5rem)]! side:self-center flex ${dockSize()} min-h-0 min-w-0 flex-col`}
            >
              <QuestionTools
                key={`${d.question.skillId}-${d.question.seed}`}
                question={d.question}
                skill={getAnySkill(d.question.skillId)}
                picked={null}
                onSubmit={d.submit}
              />
            </section>
          </motion.main>
        )}
      </motion.div>
      {toast}
    </div>
  );
}

/** HUD du défi avec son menu Pause : le temps est figé tant qu'une fenêtre est ouverte. */
function DefiPausableHud({
  game,
  children,
}: {
  readonly game: ReturnType<typeof useDefi>;
  readonly children: React.ReactNode;
}) {
  const [menu, setMenu] = useState(false);
  const pause = (on: boolean) => {
    setMenu(on);
    game.setPaused(on);
  };
  return (
    <>
      <GameHud
        onPause={() => pause(true)}
        report={game.question && <ReportButton question={game.question} onOpenChange={game.setPaused} />}
      >
        {children}
      </GameHud>
      {menu && (
        <PauseMenu
          message="Le temps est arrêté pendant la pause. Si tu quittes, le défi s’arrête là : tes points sont comptés."
          quit="Quitter le défi"
          onQuit={game.stop}
          onResume={() => pause(false)}
        />
      )}
    </>
  );
}

/** Score affiché en fin de défi : le serveur fait foi ; à défaut (connexion perdue), celui de l'écran. */
const finalScore = (summary: SessionSummary | null, points: number, previousBest: number) => {
  const server = summary?.defi;
  return server
    ? { points: server.points, best: server.previousBest, record: server.record }
    : { points, best: previousBest, record: false };
};

/** Expression du héros selon la situation (concentré, content, surpris ou vexé, inquiet, fier d'un record). */
function heroExpression(
  kind: DefiId,
  d: { readonly flash: Feedback | null; readonly previousBest: number; readonly score: { readonly points: number } },
  urgent: boolean,
): HeroExpression {
  if (d.flash) {
    if (!d.flash.correct) return kind === 'survie' ? 'colere' : 'surprise';
    return d.flash.combo >= 3 ? 'rire' : 'joie';
  }
  if (d.previousBest > 0 && d.score.points > d.previousBest) return 'enthousiaste';
  return urgent ? 'triste' : 'determine';
}

/** Secousse de l'écran : erreur, ou pression des dernières secondes (jamais avec « réduire les animations »). */
const shakes = (reduce: boolean | null, pressure: boolean, flash: Feedback | null) =>
  !reduce && (pressure || flash?.correct === false);

/** Retour instantané : points gagnés, ou coût de l'erreur. */
function FeedbackLine(p: { readonly kind: DefiId; readonly flash: Feedback | null; readonly reduce: boolean | null }) {
  const f = p.flash;
  const wrong = p.kind === 'survie' ? 'Pas encore ! −1 cœur, la série repart' : 'Pas encore ! −5 s, la série repart';
  return (
    <div className="h-8" aria-live="polite">
      {f && (
        <motion.p
          key={f.id}
          role="status"
          initial={p.reduce ? false : { y: 8, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className={`font-display text-center text-xl tracking-wide ${f.correct ? 'text-success' : 'text-danger'}`}
        >
          {f.correct ? (
            <>
              {f.critical ? <CriticalLabel /> : 'Juste !'} +{f.gained}
              {f.combo > 1 && ` (points ×${f.combo})`}
            </>
          ) : (
            wrong
          )}
        </motion.p>
      )}
    </div>
  );
}

/** Éclair de couleur sur tout l'écran à chaque réponse (supprimé avec « réduire les animations »). */
function FlashOverlay({ flash, reduce }: { readonly flash: Feedback | null; readonly reduce: boolean | null }) {
  if (reduce) return null;
  return (
    <AnimatePresence>
      {flash && (
        <motion.div
          key={flash.id}
          aria-hidden
          initial={{ opacity: 0.45 }}
          animate={{ opacity: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          className={`pointer-events-none fixed inset-0 z-10 ${flash.correct ? 'bg-success' : 'bg-danger'}`}
        />
      )}
    </AnimatePresence>
  );
}

function Intro(p: {
  readonly kind: DefiId;
  readonly subject: SubjectId;
  readonly subjectName: string;
  readonly best: number;
  readonly access: DefiAccess;
  readonly loading: boolean;
  readonly onStart: () => void;
}) {
  return (
    <>
      <div className="flex items-center gap-3">
        <Questy mood={p.kind === 'chrono' ? 'wow' : 'cool'} size={80} />
        <SpeechBubble>
          <ul className="flex list-none flex-col gap-1.5 text-base leading-snug sm:text-xl">
            {RULES[p.kind].map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
          </ul>
        </SpeechBubble>
      </div>
      {p.best > 0 && (
        <p className="cartoon font-display self-center bg-[var(--gold)] px-4 py-2 text-center text-2xl tracking-wide text-[#2a1650]">
          Record à battre : {countPoints(p.best)}.
        </p>
      )}
      {p.loading ? (
        <p>Chargement…</p>
      ) : p.access.unlocked ? (
        <GameButton size="lg" icon="icons-navigation-play" onClick={p.onStart} className="self-center">
          C’est parti !
        </GameButton>
      ) : (
        <Locked subject={p.subject} subjectName={p.subjectName} access={p.access} />
      )}
    </>
  );
}

/** Matière pas encore débloquée : progression, ce qu'il reste à gagner et le chemin pour le faire. */
function Locked(p: { readonly subject: SubjectId; readonly subjectName: string; readonly access: DefiAccess }) {
  const navigate = useNavigate();
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <p>
        <span aria-hidden>
          <LockProgress medals={p.access.medals} />
        </span>
        <span className="sr-only">
          {p.subjectName} : {lockLabel(p.access.medals)}
        </span>
      </p>
      <p className="font-bold">{lockMessage(p.access.missing, p.subjectName)}</p>
      <GameButton icon="icons-navigation-lesson" onClick={() => void navigate(trainingPath(p.subject))}>
        M’entraîner
      </GameButton>
    </div>
  );
}

function Results(p: {
  readonly profile: Profile;
  readonly points: number;
  readonly best: number;
  readonly record: boolean;
  readonly summary: SessionSummary | null;
  readonly misses: readonly DefiMiss[];
  readonly saving: boolean;
}) {
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const [recap, setRecap] = useState(false);
  const [review, setReview] = useState(false);
  const shown = useCountUp(p.points, reduce);
  if (recap && p.summary) {
    return (
      <RecapScreen profileId={p.profile.id} rows={p.summary.skills}>
        <GameButton onClick={() => window.location.reload()}>Rejouer</GameButton>
        <GameButton variant="surface" onClick={() => void navigate('/hub')}>
          Accueil
        </GameButton>
      </RecapScreen>
    );
  }
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <HeroFace hero={p.profile.hero} expression={p.record ? 'enthousiaste' : 'joie'} size={110} />
      <h1 className="font-display text-toon text-4xl tracking-wide">{countPoints(shown)}</h1>
      <PersonalRecord points={p.points} best={p.best} record={p.record} />
      {p.summary && (
        <p className="flex items-center gap-2 text-lg font-bold">
          +{p.summary.xpGained} XP · +{p.summary.chests.reduce((sum, c) => sum + c.coins, p.summary.coinsGained)}
          <GameIcon id="icons-resources-coin" size={22} label="pièces" />
        </p>
      )}
      {p.saving && <p>Enregistrement…</p>}
      {p.summary && <DefiChests chests={p.summary.chests} />}
      {p.misses.length > 0 && (
        <GameButton variant="surface" onClick={() => setReview((r) => !r)} aria-expanded={review}>
          Questions à revoir ({p.misses.length})
        </GameButton>
      )}
      {review && <MissList misses={p.misses} />}
      {p.summary ? (
        <GameButton size="lg" icon="icons-navigation-next" onClick={() => setRecap(true)}>
          Suite
        </GameButton>
      ) : (
        !p.saving && (
          <div className="flex flex-wrap justify-center gap-2">
            <GameButton onClick={() => window.location.reload()}>Rejouer</GameButton>
            <GameButton variant="surface" onClick={() => void navigate('/hub')}>
              Accueil
            </GameButton>
          </div>
        )
      )}
    </div>
  );
}

/** Coffres des nouvelles médailles et du nouveau record ; aucun : comment gagner le prochain. */
function DefiChests({ chests }: { readonly chests: SessionSummary['chests'] }) {
  return chests.length > 0 ? (
    <ChestCascade chests={chests} />
  ) : (
    <p className="cartoon bg-surface-2 p-3 font-bold">{DEFI_CHEST_HINT}</p>
  );
}

/** Fin de défi : le record personnel d'abord, jamais une comparaison avec d'autres. */
export function PersonalRecord(p: { readonly points: number; readonly best: number; readonly record: boolean }) {
  if (p.record) return <p className="font-display text-2xl tracking-wide">Nouveau record personnel !</p>;
  if (p.best <= 0) return <p className="text-lg font-bold">Ton premier record t’attend : rejoue pour le poser !</p>;
  return (
    <div className="flex flex-col items-center">
      <p className="font-display text-2xl tracking-wide">Record à battre : {countPoints(p.best)}</p>
      <p className="text-lg font-bold">Encore {countPoints(Math.max(1, p.best - p.points + 1))} pour le battre !</p>
    </div>
  );
}

/** Questions à revoir : question, réponse donnée, bonne réponse, explication courte. */
function MissList({ misses }: { readonly misses: readonly DefiMiss[] }) {
  const navigate = useNavigate();
  return (
    <ul className="flex w-full flex-col gap-2 text-left" aria-label="Questions à revoir">
      {misses.map((m, i) => (
        <li key={i} className="cartoon bg-surface flex flex-col gap-1 p-3 text-lg">
          <MathText text={m.prompt} />
          <span className="text-danger font-bold">
            Ta réponse : <MathText text={m.given} />
          </span>
          <span className="text-success font-bold">
            Bonne réponse : <MathText text={m.answer} />
          </span>
          {m.why && (
            <span className="text-muted">
              <MathText text={m.why} />
            </span>
          )}
          {getChapterOfSkill(m.skillId) && (
            <span className="flex flex-wrap items-center justify-end gap-2">
              <span className="font-bold">Tu veux réessayer une question du même type ?</span>
              <GameButton
                size="sm"
                variant="surface"
                onClick={() =>
                  void navigate(`/partie/entrainement/${getChapterOfSkill(m.skillId)?.id ?? ''}/${m.skillId}`)
                }
              >
                Oui, j’essaie
              </GameButton>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
