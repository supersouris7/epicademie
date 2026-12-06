import type { ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getChapterOfSkill, type Question, type Response, type Skill } from '@epicademie/content';
import type { Profile } from '@epicademie/shared';
import { Feedback } from '../../shared/question/Feedback.tsx';
import { Figure } from '../../shared/question/figures/Figure.tsx';
import { ListenButton } from '../../shared/question/ListenButton.tsx';
import { READ_ALOUD_GRADES } from '../../shared/lib/speech.ts';
import { StatementPanel } from '../../shared/question/StatementPanel.tsx';
import { QuestionTools } from '../../shared/question/QuestionTools.tsx';
import { dockSize, promptSize, statementSize } from '../../shared/question/tools.ts';
import type { Current, TrainingScreen } from './state.ts';

type Point = { readonly x: number; readonly y: number };

/**
 * Question en cours : énoncé (notion, niveau, 2e essai, figure) et zone de
 * réponse (avec la bulle de l'objet Indice), remplacée par la correction une fois la réponse donnée. Après une erreur,
 * l'explication prend la place des outils et s'agrandit (l'énoncé reste en haut).
 */
export function TrainingQuestion({
  screen,
  skill,
  gender,
  onPick,
  onSubmit,
  onBlank,
  onNext,
  bubble,
  onMemo,
}: {
  readonly screen: TrainingScreen;
  readonly skill: Skill | undefined;
  readonly gender: Profile['gender'];
  /** Bulle de Questy de l'objet Indice (équipé dans le HUD). */
  readonly bubble: ReactNode;
  readonly onPick: (point: Point | null) => void;
  readonly onSubmit: (response: Response) => void;
  /** « OK » sans réponse. */
  readonly onBlank: () => void;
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
          className="side:grid side:grid-cols-[minmax(0,1fr)_minmax(300px,23.75rem)] xl:side:grid-cols-[minmax(0,1fr)_minmax(26.25rem,32.5rem)] flex min-h-0 flex-1 flex-col gap-3"
        >
          {/* Énoncé et figure : jamais recouverts par les outils. */}
          <StatementPanel
            question={current.question}
            large
            className={
              explaining
                ? `side:max-h-none max-h-[38dvh] flex-none ${promptSize(current.question)}`
                : statementSize(current.question)
            }
            head={<QuestionMeta title={skill?.title} variant={current.plan.variant} level={current.plan.level} />}
          >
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
            </div>
          </StatementPanel>

          {/* Écran coupé : pavé et outils en bas (portrait) ou sur le côté (paysage). */}
          <AnswerDock
            screen={screen}
            current={current}
            skill={skill}
            advice={advice}
            gender={gender}
            onSubmit={onSubmit}
            onBlank={onBlank}
            onNext={onNext}
            bubble={bubble}
            onMemo={onMemo}
          />
        </motion.main>
      )}
    </AnimatePresence>
  );
}

/** Correction affichée : après une erreur. */
const isExplaining = ({ answered }: TrainingScreen) => answered !== null && !answered.correct;

/** Après une erreur sur un point : la bonne réponse apparaît sur la figure. */
const revealedPoint = (question: Question, explaining: boolean) =>
  explaining && question.answer.kind === 'point' ? question.answer : null;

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
  onBlank,
  onNext,
  bubble,
  onMemo,
}: {
  readonly screen: TrainingScreen;
  readonly current: Current;
  readonly skill: Skill | undefined;
  readonly advice: Skill['advice'];
  readonly gender: Profile['gender'];
  readonly onSubmit: (response: Response) => void;
  /** « OK » sans réponse. */
  readonly onBlank: () => void;
  readonly onNext: (skipSimilar?: boolean) => void;
  readonly bubble: ReactNode;
  readonly onMemo: () => void;
}) {
  const { answered, retry, picked, training } = screen;
  const explaining = isExplaining(screen);
  return (
    <section
      className={`flex min-h-0 min-w-0 flex-col ${explaining ? 'side:h-full min-h-[clamp(280px,40dvh,390px)] flex-1 shrink-0' : `side:h-[min(100%,35rem)]! xl:side:h-[min(100%,42.5rem)]! side:self-center ${dockSize()}`}`}
    >
      {answered ? (
        <Feedback
          question={current.question}
          correct={answered.correct}
          retried={answered.retried}
          why={answered.why}
          given={answered.given}
          xp={answered.xp}
          // Pas de combo à l’Entraînement.
          streak={0}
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
          onBlank={onBlank}
          bubble={bubble}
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
