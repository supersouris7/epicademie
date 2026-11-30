import { useState, type ReactNode } from 'react';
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
import { useHelpConfirm } from './useHelpConfirm.tsx';
import { usePhonePortrait } from './usePhonePortrait.ts';
import { usesPad } from './entry.ts';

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
  /** Rien de saisi : le bouton OK devient « ? », « je ne sais pas » (évaluation seulement). */
  readonly onUnknown?: () => void;
  /** Message à confirmer avant le « ? » ; absent : l'aide est donnée tout de suite. */
  readonly unknownWarning?: string;
  /** Bulle de Questy (objet Indice, équipé dans le HUD), posée sur la zone de réponse. */
  readonly bubble?: ReactNode;
}

/**
 * Zone « Répondre » (pavé, champ de texte ou choix) et outils d'une question : calculatrice, brouillon (agrandissable en pleine page),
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
  bubble,
}: QuestionToolsProps) {
  // « ? » : confirmation seulement quand il consomme ou change quelque chose.
  const help = useHelpConfirm(onUnknown, unknownWarning);
  const unknown = help.ask;
  // null : l'onglet par défaut (la réponse ; sur téléphone, rien d'ouvert).
  const [tab, setTab] = useState<DockTab | null>(null);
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
    setTab(null);
    setFill(null);
  }

  const dock = useDockTabs(toolTabs(question, skill), usesPad(question.answer), tab);
  const selectTab = (t: DockTab) => {
    // Sur téléphone, retoucher l'icône de l'outil ouvert le referme.
    setTab(dock.phone && dock.active === t ? null : t);
    setOpened((o) => new Set(o).add(t));
  };
  const kind = tableKind(question);
  const sendToAnswer =
    question.answer.kind === 'number'
      ? (value: string) => {
          setFill({ value, nonce: Date.now() });
          // La réponse s'ouvre avec la valeur : il ne reste qu'à toucher OK.
          setTab('reponse');
        }
      : undefined;
  // Le brouillon et les outils occupent la hauteur utile sur téléphone, où la zone suit son contenu.
  const sized = (t: DockTab, child: ReactNode) =>
    dock.phone ? <div className={`flex min-h-0 flex-col ${PHONE_TOOL_HEIGHT[t]}`}>{child}</div> : child;

  return (
    <>
      <PlayDock
        tabs={dock.bar}
        active={dock.active}
        glow={advice && dock.bar.includes(advice) && !opened.has(advice) ? advice : undefined}
        onSelect={selectTab}
        overlay={bubble}
        overlayInFlow={dock.phone && dock.active === null}
      >
        <div className={answerClass(question, dock)}>
          <AnswerInput
            key={`${fill?.nonce ?? 0}-${attempt}`}
            excluded={excluded}
            question={question}
            disabled={false}
            onSubmit={onSubmit}
            picked={picked}
            initialText={fill?.value}
            onUnknown={unknown}
            compact={dock.phone && dock.active !== null}
            onExpand={dock.collapsed ? () => selectTab('reponse') : undefined}
          />
          {/* Sur ordinateur (souris) : rappel que le clavier marche aussi. */}
          <p className="text-muted mt-1 hidden shrink-0 text-center text-xs font-bold [@media(pointer:fine)]:block">
            {keyboardTip(question, unknown !== undefined)}
          </p>
        </div>
        {dock.active === 'calculatrice' &&
          sized(
            'calculatrice',
            <Calculator state={calc} onChange={setCalc} grade={gradeOfSkill(question.skillId)} onUse={sendToAnswer} />,
          )}
        {dock.active === 'brouillon' &&
          !bigDraft &&
          sized(
            'brouillon',
            <Brouillon strokes={strokes} onChange={setStrokes} onToggleExpand={() => setBigDraft(true)} />,
          )}
        {dock.active === 'conversion' &&
          sized(
            'conversion',
            <ConversionTable
              kind={kind}
              state={conv ?? emptyConversion(kind)}
              onChange={setConv}
              // Au-delà du niveau 1, repérer les unités fait partie de l’exercice.
              highlight={question.level === 1 ? unitsIn(question.prompt) : NO_UNITS}
              onUse={sendToAnswer}
            />,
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

/** Hauteur d'un outil ouvert sur téléphone (il se réduit si la place manque). */
const PHONE_TOOL_HEIGHT: Record<DockTab, string> = {
  reponse: '',
  calculatrice: 'h-[clamp(340px,45dvh,440px)]',
  brouillon: 'h-[clamp(300px,42dvh,520px)]',
  conversion: 'h-[clamp(300px,46dvh,420px)]',
};

/**
 * Barre et onglet ouvert. Ailleurs que sur téléphone, la réponse est ouverte par défaut. Sur
 * téléphone, rien n'est ouvert au repos et « Réponse » n'existe que pour une réponse au pavé ; le
 * champ de texte, comme les choix, reste affiché.
 */
function useDockTabs(tabs: readonly DockTab[], typed: boolean, tab: DockTab | null) {
  const phone = usePhonePortrait();
  if (!phone) {
    const active = tab && tabs.includes(tab) ? tab : 'reponse';
    return { phone, typed, active, bar: tabs.length > 1 ? tabs : [], collapsed: false };
  }
  const bar = typed ? tabs : tabs.filter((t) => t !== 'reponse');
  const active = tab && bar.includes(tab) ? tab : null;
  return { phone, typed, active, bar, collapsed: typed && active === null };
}

/** Place de la réponse : un pavé est caché quand un outil le remplace ; choix et champ de texte restent visibles. */
function answerClass({ answer }: Question, dock: ReturnType<typeof useDockTabs>): string {
  if (!dock.phone) return dock.active === 'reponse' ? 'flex min-h-0 flex-1 flex-col' : 'hidden';
  if (dock.typed) {
    if (dock.active === null) return 'flex shrink-0 flex-col';
    if (dock.active !== 'reponse') return 'hidden';
    const height = answer.kind === 'fraction' ? 'h-[clamp(376px,48dvh,440px)]' : 'h-[clamp(300px,44dvh,400px)]';
    return `flex min-h-0 flex-col ${height}`;
  }
  // Un outil ouvert : les choix gardent leur place, les réponses longues défilent.
  return dock.active === null ? 'flex min-h-0 flex-col' : 'mb-1.5 flex max-h-[24dvh] shrink-0 flex-col overflow-y-auto';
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
      return `Au clavier : tape ta réponse puis Entrée${canAsk ? ' (« ? » : je ne sais pas)' : ''}.`;
  }
}
