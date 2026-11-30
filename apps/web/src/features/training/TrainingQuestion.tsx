import { AnimatePresence, motion } from 'motion/react';
import { getChapterOfSkill, type Question, type Response, type Skill } from '@epicademie/content';
import { NO_HINT_LEFT } from '@epicademie/engine';
import type { Profile } from '@epicademie/shared';
import { Feedback } from '../../shared/question/Feedback.tsx';
import { Figure } from '../../shared/question/figures/Figure.tsx';
import { ListenButton } from '../../shared/question/ListenButton.tsx';
import { READ_ALOUD_GRADES } from '../../shared/lib/speech.ts';
import { MathText } from '../../shared/question/MathText.tsx';
import { QuestionTools } from '../../shared/question/QuestionTools.tsx';
import { useHelpConfirm } from '../../shared/question/useHelpConfirm.tsx';
import { ReportButton } from '../../shared/question/ReportButton.tsx';
import { showInView } from '../../shared/question/showInView.ts';
import { dockSize, PHONE_PORTRAIT, promptSize, statementSize, toolTabs } from '../../shared/question/tools.ts';
import { GameIcon } from '../../shared/ui/game/GameIcon.tsx';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import type { Current, Retry, TrainingScreen } from './state.ts';

type Point = { readonly x: number; readonly y: number };

/** Ce que coûte un indice, annoncé avant de le prendre. */
const HINT_COST =
  'Avec un indice, la question donne moitié moins d’XP, sans bonus. Coffre et or : 1 question aidée au maximum.';

/**
 * Question en cours : énoncé (notion, niveau, 2e essai, conseil d'outil, figure) et zone de
 * réponse, remplacée par la correction une fois la réponse donnée. Après une erreur,
 * l'explication prend la place des outils et s'agrandit (l'énoncé reste en haut).
 */
export function TrainingQuestion({
  screen,
  skill,
  gender,
  onPick,
  onSubmit,
  onNext,
  onHint,
  onMemo,
}: {
  readonly screen: TrainingScreen;
  readonly skill: Skill | undefined;
  readonly gender: Profile['gender'];
  readonly onHint: () => void;
  readonly onPick: (point: Point | null) => void;
  readonly onSubmit: (response: Response) => void;
  readonly onNext: (skipSimilar?: boolean) => void;
  readonly onMemo: () => void;
}) {
  const { current, answered, picked } = screen;
  const advice = current?.advise ? skill?.advice : undefined;
  const explaining = isExplaining(screen);
  return (
    <AnimatePresence mode="wait">
      {current && (
        <motion.main
          key={`${current.plan.seed}-${current.plan.variant}`}
          initial={{ x: 40, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -40, opacity: 0 }}
          className="side:grid side:grid-cols-[minmax(0,1fr)_minmax(300px,380px)] xl:side:grid-cols-[minmax(0,1fr)_minmax(420px,520px)] flex min-h-0 flex-1 flex-col gap-3"
        >
          {/* Énoncé et figure : jamais recouverts par les outils. */}
          <section
            className={`phone:gap-2 flex min-h-0 min-w-0 flex-col gap-3 overflow-y-auto pb-1.5 [&>*]:shrink-0 ${explaining ? `side:max-h-none max-h-[38dvh] flex-none ${promptSize(current.question)}` : statementSize(current.question)}`}
          >
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <QuestionMeta title={skill?.title} variant={current.plan.variant} level={current.plan.level} />
              </div>
              <ReportButton question={current.question} />
            </div>
            <h1 className="text-2xl leading-snug font-bold sm:text-3xl xl:text-4xl">
              <MathText text={current.question.prompt} terms />
            </h1>
            {current.question.figure && (
              <Figure
                figure={current.question.figure}
                maxHeight="var(--figure-max)"
                picked={picked}
                onPick={current.question.answer.kind === 'point' && !answered ? onPick : undefined}
                reveal={revealedPoint(current.question, explaining)}
              />
            )}
            <ZoneReveal question={current.question} explaining={explaining} />
            {/* Les aides viennent après la figure : elle ne doit jamais être poussée hors de l’écran. */}
            <div className="flex flex-wrap items-start gap-x-3 gap-y-2 empty:hidden">
              <ListenButton
                question={current.question}
                readPrompt={READ_ALOUD_GRADES.includes(getChapterOfSkill(current.question.skillId)?.grade ?? '')}
              />
              <StatementHelp screen={screen} question={current.question} onHint={onHint} />
            </div>
            {advice && !answered && !screen.retry && toolTabs(current.question, skill).includes(advice) && (
              <AdviceNote advice={advice} compact={current.question.figure !== undefined} />
            )}
          </section>

          {/* Écran coupé : pavé et outils en bas (portrait) ou sur le côté (paysage). */}
          <AnswerDock
            screen={screen}
            current={current}
            skill={skill}
            advice={advice}
            gender={gender}
            onSubmit={onSubmit}
            onNext={onNext}
            onHint={onHint}
            onMemo={onMemo}
          />
        </motion.main>
      )}
    </AnimatePresence>
  );
}

/** Correction affichée : après une erreur, sauf à l'Épreuve (correction à la fin). */
const isExplaining = ({ answered, exam }: TrainingScreen) => answered !== null && !answered.correct && !exam;

/** Après une erreur sur un point : la bonne réponse apparaît sur la figure. */
const revealedPoint = (question: Question, explaining: boolean) =>
  explaining && question.answer.kind === 'point' ? question.answer : null;

/** 2e essai : Questy dit ce qui cloche (s'il le sait) et donne l'indice. */
function RetryHint({ retry, hint }: { readonly retry: Retry; readonly hint: string }) {
  return (
    <motion.p
      ref={showInView}
      key={retry.nonce}
      initial={{ x: -8 }}
      animate={{ x: [0, -8, 8, -4, 4, 0] }}
      className="phone:text-sm phone:order-first flex basis-full items-start gap-2 text-base font-bold"
      role="status"
    >
      <span className="phone:hidden shrink-0">
        <Questy mood="wink" size={72} />
      </span>
      <span className="cartoon phone:py-1 bg-[color-mix(in_srgb,var(--danger)_14%,var(--surface))] px-3 py-2">
        {retry.why ? <MathText text={retry.why} /> : 'Pas encore…'}
        <span className="mt-1 flex items-start gap-1.5">
          <GameIcon id="icons-navigation-hint" size="xs" />
          <span>
            <strong>Indice :</strong> <MathText text={hint} />
          </span>
        </span>
        <span className="text-muted phone:sr-only mt-1 block">
          Relis l’indice et réfléchis avant de répondre. Essaie encore !
        </span>
      </span>
    </motion.p>
  );
}

/**
 * Sous l'énoncé, tant qu'on n'a pas répondu : l'indice du 2e essai ou celui demandé, sinon le
 * bouton d'indice avec son coût. À l'Épreuve : aucune aide. L'explication vient après la réponse.
 */
function StatementHelp({
  screen,
  question,
  onHint,
}: {
  readonly screen: TrainingScreen;
  readonly question: Question;
  readonly onHint: () => void;
}) {
  const { answered, retry, hinted, exam, hintsLeft } = screen;
  if (answered) return null;
  if (exam) {
    return (
      <p className="text-muted basis-full text-sm font-bold" role="note">
        Pas d’aide pendant l’épreuve : montre ce que tu sais faire ! La correction vient à la fin.
      </p>
    );
  }
  if (retry) return <RetryHint retry={retry} hint={question.hint} />;
  return (
    <>
      {hinted ? <HintNote hint={question.hint} /> : <HintButton left={hintsLeft} onHint={onHint} />}
      {/* Téléphone, figure et indice affichés : le décompte reste lu, sans ligne rognée. */}
      <p
        className={`text-muted self-center text-sm font-bold ${hinted && question.figure ? 'phone:sr-only' : ''}`}
        aria-live="polite"
      >
        {hintsLeft === 0 ? NO_HINT_LEFT : `Indices : ${hintsLeft} restant${hintsLeft > 1 ? 's' : ''}`}
      </p>
    </>
  );
}

/** Indice demandé avant de répondre. */
function HintNote({ hint }: { readonly hint: string }) {
  return (
    <p
      ref={showInView}
      className="cartoon bg-surface-2 phone:py-1 phone:text-sm phone:order-first flex basis-full items-start gap-2 px-3 py-2 font-bold"
      role="status"
    >
      <GameIcon id="icons-navigation-hint" size="xs" />
      <span>
        <strong>Indice :</strong> <MathText text={hint} />
      </span>
    </p>
  );
}

/**
 * Bouton d'indice : son coût est annoncé avant qu'on le prenne, écrit dessous ; sur téléphone,
 * faute de place, dans la fenêtre « Besoin d'aide ? » ouverte par le bouton.
 */
function HintButton({ left, onHint }: { readonly left: number; readonly onHint: () => void }) {
  const help = useHelpConfirm(onHint, HINT_COST);
  return (
    <div className="phone:contents flex basis-full flex-col items-start gap-1">
      <button
        type="button"
        onClick={() => (window.matchMedia(PHONE_PORTRAIT).matches ? help.ask?.() : onHint())}
        disabled={left === 0}
        aria-describedby="cout-indice"
        className="cartoon cartoon-press bg-surface-2 flex items-center gap-1.5 px-3 py-1.5 text-sm font-bold disabled:opacity-45"
      >
        <GameIcon id="icons-navigation-hint" size="xs" />
        Un indice
      </button>
      {left > 0 && (
        <p id="cout-indice" className="text-muted phone:sr-only text-sm font-bold">
          {HINT_COST}
        </p>
      )}
      {help.dialog}
    </div>
  );
}

/**
 * Conseil d'outil de Questy (1re question de chaque notion). Sur téléphone, avec une figure, seul
 * l'onglet de l'outil brille (le conseil reste lu par les lecteurs d'écran) : pas de texte rogné.
 */
function AdviceNote({ advice, compact }: { readonly advice: NonNullable<Skill['advice']>; readonly compact: boolean }) {
  return (
    <p className={`flex items-center gap-2 text-base font-bold ${compact ? 'phone:sr-only' : ''}`} role="note">
      <Questy mood={advice === 'calculatrice' ? 'happy' : 'wink'} size={64} />
      <span className="cartoon bg-surface-2 px-3 py-1.5">
        {advice === 'calculatrice'
          ? 'Tu peux t’aider de la calculatrice.'
          : 'Je te conseille de faire un brouillon pour cette question.'}
      </span>
    </p>
  );
}

/** Notion, « question similaire » (variante) et niveau. */
function QuestionMeta({
  title,
  variant,
  level,
}: {
  readonly title: string | undefined;
  readonly variant: boolean;
  readonly level: number;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-muted text-sm font-bold">{title}</span>
      {variant && (
        <span className="bg-accent rounded-full px-2 py-0.5 text-xs font-bold text-white">Question similaire</span>
      )}
      <span className="text-muted ml-auto text-sm font-bold">Niveau {level}</span>
    </div>
  );
}

/** Zone de réponse (outils) puis correction ; après une erreur, l'explication s'agrandit. */
function AnswerDock({
  screen,
  current,
  skill,
  advice,
  gender,
  onSubmit,
  onNext,
  onHint,
  onMemo,
}: {
  readonly screen: TrainingScreen;
  readonly current: Current;
  readonly skill: Skill | undefined;
  readonly advice: Skill['advice'];
  readonly gender: Profile['gender'];
  readonly onSubmit: (response: Response) => void;
  readonly onNext: (skipSimilar?: boolean) => void;
  readonly onHint: () => void;
  readonly onMemo: () => void;
}) {
  const { answered, retry, picked, hinted, hintsLeft, exam, training } = screen;
  const explaining = isExplaining(screen);
  const canHint = !exam && !retry && !hinted && hintsLeft > 0;
  return (
    <section
      className={`flex min-h-0 min-w-0 flex-col ${explaining ? 'side:h-full min-h-[clamp(280px,40dvh,390px)] flex-1 shrink-0' : `side:h-[min(100%,560px)]! xl:side:h-[min(100%,680px)]! side:self-center ${dockSize(current.question)}`}`}
    >
      {answered && exam ? (
        <p className="font-display self-center text-2xl" role="status">
          Réponse enregistrée.
        </p>
      ) : answered ? (
        <Feedback
          question={current.question}
          correct={answered.correct}
          retried={answered.retried}
          why={answered.why}
          given={answered.given}
          xp={answered.xp}
          streak={answered.streak}
          gender={gender}
          onMemo={onMemo}
          similar={training.pendingVariant !== null}
          onNext={() => onNext()}
          onSkip={() => onNext(true)}
        />
      ) : (
        <QuestionTools
          key={`${current.plan.seed}-${current.plan.variant}`}
          question={current.question}
          skill={skill}
          advice={advice}
          excluded={retry?.excluded}
          attempt={retry?.nonce ?? 0}
          picked={picked}
          onSubmit={onSubmit}
          // « ? » : le même indice que le bouton, après confirmation de son coût.
          onUnknown={canHint ? onHint : undefined}
          unknownWarning={HINT_COST}
        />
      )}
    </section>
  );
}

/** Après une erreur sur une zone : la carte s'affiche avec la bonne zone surlignée. */
function ZoneReveal({ question, explaining }: { readonly question: Question; readonly explaining: boolean }) {
  const a = question.answer;
  if (!explaining || a.kind !== 'zone') return null;
  return <Figure figure={{ kind: 'map', map: a.map, highlight: [a.zone] }} maxHeight="var(--figure-max)" />;
}
