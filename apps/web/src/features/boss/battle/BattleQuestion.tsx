import { AnimatePresence, motion } from 'motion/react';
import type { Question, Response, Skill } from '@epicademie/content';
import type { BattleView, ItemId } from '@epicademie/shared';
import { Figure } from '../../../shared/question/figures/Figure.tsx';
import { StatementPanel } from '../../../shared/question/StatementPanel.tsx';
import { QuestionTools } from '../../../shared/question/QuestionTools.tsx';
import { dockSize, promptSize, statementSize } from '../../../shared/question/tools.ts';
import { STAGE_LABEL, type Missed } from './constants.ts';
import { MissedPanel } from './MissedPanel.tsx';

type Point = { readonly x: number; readonly y: number };

const NO_EQUIPPED_HINT = 'Plus d’Indice équipé. Équipe-en avant ton prochain combat.';

/**
 * Question du combat : énoncé (avec étape du boss et figure) et zone de réponse (avec l'objet
 * Indice équipé), remplacée après une erreur par le panneau d'explication.
 */
export function BattleQuestion({
  battle,
  question,
  skill,
  missed,
  picked,
  onPick,
  onSubmit,
  onUseItem,
  onMemo,
  onNext,
}: {
  readonly battle: BattleView & { readonly question: NonNullable<BattleView['question']> };
  readonly question: Question;
  readonly skill: Skill | undefined;
  readonly missed: Missed | null;
  readonly picked: Point | null;
  readonly onPick: (point: Point | null) => void;
  readonly onSubmit: (response: Response) => void;
  readonly onUseItem: (item: ItemId) => void;
  readonly onMemo: () => void;
  readonly onNext: (battle: BattleView) => void;
}) {
  const q = battle.question;
  const pointAnswer = question.answer.kind === 'point';
  // Indices équipés seulement, dans la limite de ce que l'inventaire couvre encore.
  const equipped = Math.min(battle.equipped.filter((i) => i === 'indice').length, battle.inventory.indice);
  return (
    <AnimatePresence mode="wait">
      <motion.main
        key={`${q.seed}-${battle.turn}`}
        data-turn={battle.turn}
        initial={{ x: 30, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -30, opacity: 0 }}
        className="side:grid side:grid-cols-[minmax(0,1fr)_minmax(300px,23.75rem)] xl:side:grid-cols-[minmax(0,1fr)_minmax(26.25rem,32.5rem)] flex min-h-0 flex-1 flex-col gap-3"
      >
        <StatementPanel
          question={question}
          large
          // Après une erreur, sur téléphone, l'énoncé prend sa hauteur et l'explication le reste.
          className={missed ? `phone:flex-none flex-1 ${promptSize(question)}` : statementSize(question)}
          head={
            // Étape du boss seulement (pas de « Mob », pas de titre de notion pendant le combat).
            q.stage !== 'mob' && (
              <span
                className={`self-start rounded-full px-2 py-0.5 text-xs font-bold text-white ${q.stage === 'piege' ? 'bg-danger' : 'bg-accent'}`}
              >
                {STAGE_LABEL[q.stage]}
              </span>
            )
          }
        >
          {question.figure && (
            <Figure
              figure={question.figure}
              maxHeight="var(--figure-max)"
              picked={picked}
              onPick={pointAnswer && !missed ? onPick : undefined}
              reveal={missed && question.answer.kind === 'point' ? question.answer : null}
            />
          )}
        </StatementPanel>

        <section
          className={`side:h-[min(100%,32.5rem)]! xl:side:h-[min(100%,42.5rem)]! side:self-center flex ${missed ? 'phone:flex-1 shrink-0' : dockSize(question)} min-h-0 min-w-0 flex-col`}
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
              hint={{
                count: equipped,
                level: battle.strongHint ? 2 : battle.hintShown ? 1 : 0,
                emptyMessage: NO_EQUIPPED_HINT,
                onUse: () => onUseItem('indice'),
              }}
            />
          )}
        </section>
      </motion.main>
    </AnimatePresence>
  );
}
