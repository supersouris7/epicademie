import { AnimatePresence, motion } from 'motion/react';
import { getChapterOfSkill, type Question, type Response, type Skill } from '@epicademie/content';
import type { Profile } from '@epicademie/shared';
import { Feedback } from '../../shared/question/Feedback.tsx';
import { Figure } from '../../shared/question/figures/Figure.tsx';
import { ListenButton } from '../../shared/question/ListenButton.tsx';
import { READ_ALOUD_GRADES } from '../../shared/lib/speech.ts';
import { MathText } from '../../shared/question/MathText.tsx';
import { QuestionTools } from '../../shared/question/QuestionTools.tsx';
import { dockSize, promptSize, statementSize, toolTabs } from '../../shared/question/tools.ts';
import { Questy } from '../../shared/ui/mascot/Questy.tsx';
import type { Current, TrainingScreen } from './state.ts';

type Point = { readonly x: number; readonly y: number };

const EMPTY_BAG = 'Ton sac est vide. Tu gagnes des Indices dans les coffres et à la boutique.';

/**
 * Question en cours : énoncé (notion, niveau, 2e essai, conseil d'outil, figure) et zone de
 * réponse (avec l'objet Indice), remplacée par la correction une fois la réponse donnée. Après une erreur,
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
            <QuestionMeta title={skill?.title} variant={current.plan.variant} level={current.plan.level} />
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
              {screen.exam && !answered && (
                <p className="text-muted basis-full text-sm font-bold" role="note">
                  Pas d’aide pendant l’épreuve : montre ce que tu sais faire ! La correction vient à la fin.
                </p>
              )}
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
  const { answered, retry, picked, hintLevel, hints, exam, training } = screen;
  const explaining = isExplaining(screen);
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
          hint={exam ? undefined : { count: hints, level: hintLevel, emptyMessage: EMPTY_BAG, retry, onUse: onHint }}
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
