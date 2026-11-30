import { useState } from 'react';
import { gradeOfSkill, type Advice, type Question, type Response, type Skill } from '@epicademie/content';
import { MathText } from './MathText.tsx';
import { Figure } from './figures/Figure.tsx';
import { Brouillon, type Stroke } from './tools/Brouillon.tsx';
import { Calculator } from './tools/Calculator.tsx';
import { ConversionTable } from './tools/ConversionTable.tsx';
import { EMPTY_CALC, type CalcState } from './calcState.ts';
import { conversionNeeded, emptyConversion, unitsIn, type ConversionKind, type ConversionState } from './conversion.ts';
import { AnswerInput } from './AnswerInput.tsx';
import { PlayDock, type DockTab } from './PlayDock.tsx';
import { toolTabs } from './tools.ts';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';

const NO_UNITS: ReadonlySet<string> = new Set();

/** Tableau adapté à l'unité de la question (aires en ^2, volumes en ^3 ou en litres). */
function conversionKind(q: Question): ConversionKind {
  const text = q.prompt + (q.answer.kind === 'number' ? (q.answer.unit ?? '') : '');
  if (/\^3|\b[kchd]?a?L\b|\bmL\b/.test(text)) return 'volume';
  if (/\d\s?(?:kg|hg|dag|g|dg|cg|mg)\b/.test(text)) return 'masse';
  if (text.includes('^2')) return 'aire';
  return 'longueur';
}

interface QuestionToolsProps {
  readonly question: Question;
  readonly skill: Skill | undefined;
  /** Outil conseillé par Questy : son onglet brille tant qu'il n'a pas été ouvert. */
  readonly advice?: Advice;
  /** Option de QCM déjà essayée (grisée au 2e essai). */
  readonly excluded?: number;
  /** Change à chaque nouvel essai : vide la saisie et revient au pavé. */
  readonly attempt?: number;
  readonly picked: { x: number; y: number } | null;
  readonly onSubmit: (r: Response) => void;
  /** Rien de saisi : le bouton OK devient « ? » (indice ; « je ne sais pas » à l'évaluation). */
  readonly onUnknown?: () => void;
  /** Message à confirmer avant le « ? » ; absent : l'aide est donnée tout de suite. */
  readonly unknownWarning?: string;
}

/**
 * Zone « Répondre » (pavé, clavier ou choix) et outils d'une question : calculatrice, brouillon (agrandissable en pleine page),
 * tableau de conversion. À monter avec une `key` propre à la question pour repartir de zéro.
 */
export function QuestionTools({
  question,
  skill,
  advice,
  excluded,
  attempt = 0,
  picked,
  onSubmit,
  onUnknown,
  unknownWarning,
}: QuestionToolsProps) {
  // « ? » : confirmation seulement quand il consomme ou change quelque chose.
  const help = useHelpConfirm(onUnknown, unknownWarning);
  const [tab, setTab] = useState<DockTab>('reponse');
  const [opened, setOpened] = useState<ReadonlySet<DockTab>>(new Set());
  const [bigDraft, setBigDraft] = useState(false);
  const [strokes, setStrokes] = useState<readonly Stroke[]>([]);
  const [calc, setCalc] = useState<CalcState>(EMPTY_CALC);
  const [conv, setConv] = useState<ConversionState | null>(null);
  const [fill, setFill] = useState<{ value: string; nonce: number } | null>(null);

  // Nouvel essai : retour au pavé, saisie vide (brouillon et calculatrice gardés).
  const [seenAttempt, setSeenAttempt] = useState(attempt);
  if (attempt !== seenAttempt) {
    setSeenAttempt(attempt);
    setTab('reponse');
    setFill(null);
  }

  const tabs = toolTabs(question, skill);
  const activeTab = tabs.includes(tab) ? tab : 'reponse';
  const selectTab = (t: DockTab) => {
    setTab(t);
    setOpened((o) => new Set(o).add(t));
  };
  const kind = tableKind(question);
  const sendToAnswer =
    question.answer.kind === 'number'
      ? (value: string) => {
          setFill({ value, nonce: Date.now() });
          setTab('reponse');
        }
      : undefined;

  return (
    <>
      <PlayDock
        tabs={tabs}
        active={activeTab}
        glow={advice && tabs.includes(advice) && !opened.has(advice) ? advice : undefined}
        onSelect={selectTab}
      >
        <div className={activeTab === 'reponse' ? 'flex min-h-0 flex-1 flex-col' : 'hidden'}>
          <AnswerInput
            key={`${fill?.nonce ?? 0}-${attempt}`}
            excluded={excluded}
            question={question}
            disabled={false}
            onSubmit={onSubmit}
            picked={picked}
            initialText={fill?.value}
            onUnknown={help.ask}
          />
          {/* Sur ordinateur (souris) : rappel que le clavier marche aussi. */}
          <p className="text-muted mt-1 hidden shrink-0 text-center text-xs font-bold [@media(pointer:fine)]:block">
            {keyboardTip(question, help.ask !== undefined)}
          </p>
        </div>
        {activeTab === 'calculatrice' && (
          <Calculator state={calc} onChange={setCalc} grade={gradeOfSkill(question.skillId)} onUse={sendToAnswer} />
        )}
        {activeTab === 'brouillon' && !bigDraft && (
          <Brouillon strokes={strokes} onChange={setStrokes} onToggleExpand={() => setBigDraft(true)} />
        )}
        {activeTab === 'conversion' && (
          <ConversionTable
            kind={kind}
            state={conv ?? emptyConversion(kind)}
            onChange={setConv}
            // Au-delà du niveau 1, repérer les unités fait partie de l’exercice.
            highlight={question.level === 1 ? unitsIn(question.prompt) : NO_UNITS}
            onUse={sendToAnswer}
          />
        )}
      </PlayDock>
      {help.dialog}
      {/* Brouillon pleine page : l'énoncé reste en haut, la feuille prend tout le reste. */}
      {bigDraft && (
        <BigDraft
          question={question}
          picked={picked}
          strokes={strokes}
          onChange={setStrokes}
          onClose={() => setBigDraft(false)}
        />
      )}
    </>
  );
}

/** Tableau de conversion à proposer : celui de l'unité demandée, sinon celui des unités de l'énoncé. */
const tableKind = (question: Question) =>
  (question.answer.kind === 'number' ? conversionNeeded(question.prompt, question.answer.unit) : null) ??
  conversionKind(question);

/** Brouillon pleine page : l'énoncé reste en haut, la feuille prend tout le reste. */
function BigDraft({
  question,
  picked,
  strokes,
  onChange,
  onClose,
}: {
  readonly question: Question;
  readonly picked: { x: number; y: number } | null;
  readonly strokes: readonly Stroke[];
  readonly onChange: (strokes: readonly Stroke[]) => void;
  readonly onClose: () => void;
}) {
  return (
    <div className="bg-bg fixed inset-0 z-40 flex flex-col gap-2 p-3" role="dialog" aria-label="Brouillon pleine page">
      <div className="flex max-h-[30dvh] shrink-0 gap-3 overflow-y-auto">
        <h2 className="flex-1 text-xl leading-snug font-bold">
          <MathText text={question.prompt} terms />
        </h2>
        {question.figure && (
          <div className="w-[40%] max-w-xs shrink-0">
            <Figure figure={question.figure} maxHeight="26dvh" picked={picked} />
          </div>
        )}
      </div>
      <div className="min-h-0 flex-1">
        <Brouillon strokes={strokes} onChange={onChange} expanded onToggleExpand={onClose} />
      </div>
    </div>
  );
}

/** Rappel du clavier physique, selon le type de réponse. */
function keyboardTip(question: Question, canAsk: boolean): string {
  switch (question.answer.kind) {
    case 'choice':
      return 'Au clavier : 1, 2, 3… (ou A, B, C…) pour choisir.';
    case 'fraction':
      return 'Au clavier : chiffres, « / » pour passer au dénominateur, Entrée pour valider.';
    case 'point':
      return 'Touche un nœud du quadrillage, puis OK.';
    case 'zone':
      return 'Au clavier : flèches pour passer d’une zone à l’autre, Entrée pour choisir, Entrée encore pour valider.';
    default:
      return `Au clavier : tape ta réponse puis Entrée${canAsk ? ' (« ? » pour un indice)' : ''}.`;
  }
}

/** « ? » avec confirmation : `ask` ouvre la fenêtre, `dialog` est à afficher. */
function useHelpConfirm(onUnknown: (() => void) | undefined, message: string | undefined) {
  const [asking, setAsking] = useState(false);
  return {
    ask: onUnknown && message !== undefined ? () => setAsking(true) : onUnknown,
    dialog:
      asking && onUnknown && message !== undefined ? (
        <UnknownConfirm
          message={message}
          onConfirm={() => {
            setAsking(false);
            onUnknown();
          }}
          onCancel={() => setAsking(false)}
        />
      ) : null,
  };
}

/** Confirmation du « ? » : ce qu'il va faire (objet Indice, attaque moins forte…). */
function UnknownConfirm(p: {
  readonly message: string;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}) {
  return (
    <ConfirmDialog
      title="Besoin d’aide ?"
      message={p.message}
      confirm="Oui, aide-moi"
      cancel="Je cherche encore"
      mood="ok"
      positive
      onConfirm={p.onConfirm}
      onCancel={p.onCancel}
    />
  );
}
