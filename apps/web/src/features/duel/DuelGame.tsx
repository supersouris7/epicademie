import { useEffect, useMemo, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { generate, getAnySkill, type Question } from '@epicademie/content';
import type { DuelQuestion, DuelView, Profile } from '@epicademie/shared';
import { PlasmaShot } from '../../shared/battle/BattleArena.tsx';
import { playSound, setSoundEnabled } from '../../shared/lib/sound.ts';
import { Figure } from '../../shared/question/figures/Figure.tsx';
import { ListenButton } from '../../shared/question/ListenButton.tsx';
import { QuestionTools } from '../../shared/question/QuestionTools.tsx';
import { ReportButton } from '../../shared/question/ReportButton.tsx';
import { StatementPanel } from '../../shared/question/StatementPanel.tsx';
import { dockSize, statementSize } from '../../shared/question/tools.ts';
import { GameHud } from '../../shared/ui/game/GameHud.tsx';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import { Countdown } from '../arena/index.ts';
import { DuelBar } from './DuelBar.tsx';
import { roundText, shotText } from './duelText.ts';
import { useStreak } from './streak.ts';
import { useDuel } from './store.ts';

/** Son d'une vie en moins et d'un tir critique du joueur (réglage « Effets sonores » respecté). */
function useDuelSounds(view: DuelView, soundOn: boolean) {
  const lives = useRef(view.you.lives);
  const shot = useRef(view.lastShot?.n);
  useEffect(() => {
    setSoundEnabled(soundOn);
    if (view.you.lives < lives.current) playSound('hurt');
    lives.current = view.you.lives;
    const last = view.lastShot;
    if (last && last.n !== shot.current && last.by === 'you' && last.critical) playSound('combo');
    shot.current = last?.n;
  }, [view, soundOn]);
}

/** Question commune, régénérée depuis sa graine : stable tant qu'elle ne change pas. */
function useQuestion(ref: DuelQuestion | null) {
  const skillId = ref?.skillId;
  const level = ref?.level;
  const seed = ref?.seed;
  return useMemo(
    () => (skillId === undefined || level === undefined || seed === undefined ? null : generate(skillId, level, seed)),
    [skillId, level, seed],
  );
}

/** Partie en cours : la question commune, les vies des deux joueurs, les tirs et le temps de la manche. */
export function DuelGame({
  profile,
  view,
  onPause,
}: {
  readonly profile: Profile;
  readonly view: DuelView;
  readonly onPause: () => void;
}) {
  const offline = useDuel((s) => s.offline);
  const question = useQuestion(view.question);
  useDuelSounds(view, profile.soundOn);
  const streak = useStreak(view);
  return (
    <div className="mx-auto flex h-dvh max-w-6xl flex-col gap-3 px-3 pt-3 pb-3 sm:px-4">
      <GameHud
        onPause={onPause}
        report={question && <ReportButton question={question} notice="Le duel continue pendant que tu écris." />}
      >
        <DuelBar view={view} streak={streak} />
      </GameHud>
      <div className="flex items-center gap-2">
        <span className="font-display flex-1 text-xl tracking-wide">Manche {view.round}</span>
        {view.phase === 'playing' && view.deadline !== null && <Countdown deadline={view.deadline} />}
      </div>
      <ShotBanner view={view} />
      {view.opponent.away && (
        <p className="text-muted text-sm font-bold">
          {view.opponent.name} a une coupure : sa place est gardée 30 secondes, le duel continue.
        </p>
      )}
      <DuelBoard view={view} question={question} offline={offline} />
    </div>
  );
}

/** Le dernier tir, annoncé et animé (une fois par tir). */
function ShotBanner({ view }: { readonly view: DuelView }) {
  const reduce = useReducedMotion();
  const shot = view.lastShot;
  const mine = shot?.by === 'you';
  return (
    <div className="flex min-h-8 items-center gap-2 overflow-hidden">
      {shot && shot.outcome !== 'missed' && (
        <motion.span
          key={shot.n}
          className="w-6 shrink-0"
          style={{ scaleX: mine ? 1 : -1 }}
          initial={reduce ? false : { x: mine ? -60 : 60, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          <PlasmaShot golden={shot.critical} />
        </motion.span>
      )}
      <p role="status" aria-label="Dernier tir" className="min-w-0 flex-1 font-bold">
        {shotText(view)}
      </p>
    </div>
  );
}

/** Sous le HUD : coupure, fin de manche, question, ou courte pause après un tir dévié. */
function DuelBoard({
  view,
  question,
  offline,
}: {
  readonly view: DuelView;
  readonly question: Question | null;
  readonly offline: boolean;
}) {
  const answer = useDuel((s) => s.answer);
  if (offline) {
    return <Pause text="Connexion coupée… On te reconnecte : ta place est gardée 30 secondes." />;
  }
  if (view.phase === 'round-over') {
    return (
      <Pause text={roundText(view)}>
        {view.deadline !== null && (
          <p className="flex items-center gap-2 font-bold">
            Manche suivante dans <Countdown deadline={view.deadline} />
          </p>
        )}
      </Pause>
    );
  }
  const q = view.question;
  if (!q || !question) return <Pause text="Respire : la prochaine question arrive…" />;
  // Mauvaise réponse : le tir est dévié et la question reste ouverte pour l'autre joueur.
  if (view.answered) return <Pause text={`Tir dévié ! ${view.opponent.name} peut encore répondre…`} />;
  return (
    <main className="side:grid side:grid-cols-[minmax(0,1fr)_minmax(300px,23.75rem)] xl:side:grid-cols-[minmax(0,1fr)_minmax(26.25rem,32.5rem)] flex min-h-0 flex-1 flex-col gap-3">
      <StatementPanel question={question} className={statementSize(question)}>
        <ListenButton question={question} />
        {question.figure && <Figure figure={question.figure} maxHeight="var(--figure-max)" />}
      </StatementPanel>
      <section className={`side:h-[min(100%,32.5rem)]! side:self-center flex ${dockSize()} min-h-0 min-w-0 flex-col`}>
        <QuestionTools
          key={`${view.id}-${q.seq}`}
          question={question}
          skill={getAnySkill(q.skillId)}
          picked={null}
          onSubmit={(r) => answer(q.seq, r)}
        />
      </section>
    </main>
  );
}

/** Moment sans question. */
function Pause({ text, children }: { readonly text: string; readonly children?: React.ReactNode }) {
  return (
    <main className="cartoon bg-surface flex flex-col items-center gap-3 p-5 text-center">
      <Questy mood="wow" size={72} />
      <p role="status" className="font-display text-2xl tracking-wide">
        {text}
      </p>
      {children}
    </main>
  );
}
