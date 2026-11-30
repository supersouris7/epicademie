import { AnimatePresence, motion } from 'motion/react';
import { strongHint, type Question, type Response, type Skill } from '@epicademie/content';
import type { BattleView, ItemId } from '@epicademie/shared';
import { Figure } from '../../../shared/question/figures/Figure.tsx';
import { MathText } from '../../../shared/question/MathText.tsx';
import { ReportButton } from '../../../shared/question/ReportButton.tsx';
import { QuestionTools } from '../../../shared/question/QuestionTools.tsx';
import { showInView } from '../../../shared/question/showInView.ts';
import { useHelpConfirm } from '../../../shared/question/useHelpConfirm.tsx';
import { dockSize, PHONE_PORTRAIT, statementSize } from '../../../shared/question/tools.ts';
import { GameIcon } from '../../../shared/ui/game/GameIcon.tsx';
import { HELP_MEDAL_NOTE, hintWarning, STAGE_LABEL, type Missed } from './constants.ts';
import { ItemBar } from './ItemBar.tsx';
import { itemRefusal, MAX_BATTLE_HINTS, NO_HINT_LEFT } from '@epicademie/engine';
import { ITEM_ICONS } from '../../../design/items.ts';
import { MissedPanel } from './MissedPanel.tsx';

type Point = { readonly x: number; readonly y: number };

/**
 * Question du combat : énoncé (avec étape du boss, objets, indice et figure) et zone de
 * réponse, remplacée après une erreur par le panneau d'explication.
 */
export function BattleQuestion({
  battle,
  question,
  skill,
  missed,
  busy,
  picked,
  onPick,
  onSubmit,
  onUseItem,
  onAskHint,
  onMemo,
  onNext,
}: {
  readonly battle: BattleView & { readonly question: NonNullable<BattleView['question']> };
  readonly question: Question;
  readonly skill: Skill | undefined;
  readonly missed: Missed | null;
  readonly busy: boolean;
  readonly picked: Point | null;
  readonly onPick: (point: Point | null) => void;
  readonly onSubmit: (response: Response) => void;
  readonly onUseItem: (item: ItemId) => void;
  /** Indice gratuit (3 par combat, attaque un peu moins forte). */
  readonly onAskHint: () => void;
  readonly onMemo: () => void;
  readonly onNext: (battle: BattleView) => void;
}) {
  const q = battle.question;
  const hintItem = itemRefusal(battle, 'indice') === null;
  const pointAnswer = question.answer.kind === 'point';
  const diamondOpen = isDiamondOpen(battle);
  const freeHint = !battle.hintShown && hintsLeftIn(battle) > 0;
  // « ? » : un indice gratuit tant qu'il en reste, sinon l'objet Indice équipé.
  const askHint = freeHint ? onAskHint : hintItem ? () => onUseItem('indice') : undefined;
  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={`${q.seed}-${battle.turn}`}
        data-turn={battle.turn}
        initial={{ x: 30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -30, opacity: 0 }}
        className="side:grid side:grid-cols-[minmax(0,1fr)_minmax(300px,380px)] xl:side:grid-cols-[minmax(0,1fr)_minmax(420px,520px)] flex min-h-0 flex-1 flex-col gap-3"
      >
        <section
          className={`flex min-h-0 min-w-0 flex-col gap-2 overflow-y-auto pb-1 [&>*]:shrink-0 ${statementSize(question)}`}
        >
          <div className="flex items-center gap-2">
            {/* Étape du boss seulement (pas de « Mob », pas de titre de notion pendant le combat). */}
            {q.stage !== 'mob' && (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold text-white ${q.stage === 'piege' ? 'bg-danger' : 'bg-accent'}`}
              >
                {STAGE_LABEL[q.stage]}
              </span>
            )}
            <span className="flex-1" />
            <ItemBar battle={battle} disabled={busy || missed !== null} onUse={onUseItem} />
            <ReportButton question={question} />
          </div>
          <h1 className="text-2xl leading-snug font-bold sm:text-3xl xl:text-4xl">
            <MathText text={question.prompt} terms />
          </h1>
          {question.figure && (
            <Figure
              figure={question.figure}
              maxHeight="var(--figure-max)"
              picked={picked}
              onPick={pointAnswer && !missed ? onPick : undefined}
              reveal={missed && question.answer.kind === 'point' ? question.answer : null}
            />
          )}
          {/* L'indice d'abord : il reste sous la figure, avant les boutons et les notes. */}
          {battle.hintShown && <HintText question={question} strong={battle.strongHint} />}
          {!missed && <HintActions battle={battle} busy={busy} onAskHint={onAskHint} onUseItem={onUseItem} />}
          {battle.weakAttack && (
            <p className="text-muted text-sm font-bold">Avec l’indice, ton attaque sera un peu moins forte.</p>
          )}
        </section>

        <section
          className={`side:h-[min(100%,520px)]! xl:side:h-[min(100%,680px)]! side:self-center flex ${dockSize(question)} min-h-0 min-w-0 flex-col`}
        >
          {missed ? (
            <MissedPanel
              question={question}
              missed={missed}
              canMemo={skill !== undefined}
              onMemo={onMemo}
              onNext={() => onNext(missed.next)}
            />
          ) : (
            <QuestionTools
              key={`${q.seed}-${battle.turn}`}
              question={question}
              skill={skill}
              picked={picked}
              onSubmit={onSubmit}
              // Après confirmation de ce que l'indice change.
              onUnknown={battle.hintShown ? undefined : askHint}
              unknownWarning={hintWarning(!freeHint, diamondOpen)}
            />
          )}
        </section>
      </motion.main>
    </AnimatePresence>
  );
}

/** Diamant encore en jeu : aucun cœur perdu. */
const isDiamondOpen = (b: BattleView) => b.hearts >= b.maxHearts;

const HELP_BUTTON =
  'cartoon cartoon-press bg-surface-2 flex items-center gap-1.5 self-start px-3 py-1.5 text-sm font-bold';

/** Aides proposées : indice gratuit (compté), objet Indice, et ce qu'elles changent à la médaille. */
function HintActions({
  battle,
  busy,
  onAskHint,
  onUseItem,
}: {
  readonly battle: BattleView;
  readonly busy: boolean;
  readonly onAskHint: () => void;
  readonly onUseItem: (item: ItemId) => void;
}) {
  const left = hintsLeftIn(battle);
  const help = useHelpConfirm(onAskHint, hintWarning(false, isDiamondOpen(battle)));
  return (
    <>
      {help.dialog}
      {!battle.hintShown && (
        <button
          type="button"
          disabled={busy || left === 0}
          // Sur téléphone, ce que l'indice change est dit dans la fenêtre « Besoin d'aide ? ».
          onClick={() => (window.matchMedia(PHONE_PORTRAIT).matches ? help.ask?.() : onAskHint())}
          className={`${HELP_BUTTON} disabled:opacity-45`}
        >
          <GameIcon id="icons-navigation-hint" size="xs" />
          Un indice (attaque un peu moins forte)
        </button>
      )}
      {itemRefusal(battle, 'indice') === null && (
        <button type="button" disabled={busy} onClick={() => onUseItem('indice')} className={HELP_BUTTON}>
          <GameIcon id={ITEM_ICONS.indice} size="xs" />
          Indice renforcé (objet)
        </button>
      )}
      <p className="text-muted text-sm font-bold" aria-live="polite">
        {left === 0 ? NO_HINT_LEFT : `Indices : ${left} restant${left > 1 ? 's' : ''}`}
      </p>
      {/* Annoncé avant l'aide, tant que le diamant est encore en jeu (aucun cœur perdu). */}
      {!battle.hintShown && isDiamondOpen(battle) && (
        <p className="text-muted phone:sr-only text-sm font-bold">{HELP_MEDAL_NOTE}</p>
      )}
    </>
  );
}

const hintsLeftIn = (b: BattleView) => Math.max(0, MAX_BATTLE_HINTS - b.hintsAsked);

/** Indice affiché, complété par l'indice renforcé de l'objet. */
function HintText({ question, strong }: { readonly question: Question; readonly strong: boolean }) {
  return (
    <p
      ref={showInView}
      className="cartoon bg-surface-2 phone:py-1 phone:text-sm flex items-start gap-2 px-3 py-2 font-bold"
      role="note"
    >
      <GameIcon id="icons-navigation-hint" size="xs" />
      <span>
        <strong>Indice :</strong> <MathText text={question.hint} />
        {strong && (
          <span className="mt-1 block">
            <strong>Indice renforcé :</strong> <MathText text={strongHint(question)} />
          </span>
        )}
      </span>
    </p>
  );
}
