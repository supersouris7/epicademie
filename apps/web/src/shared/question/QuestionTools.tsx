import { useState, type ReactNode } from 'react';
import { gradeOfSkill, type Advice, type Question, type Response, type Skill } from '@epicademie/content';
import { MathText } from './MathText.tsx';
import { Figure } from './figures/Figure.tsx';
import { Brouillon, type Stroke } from './tools/Brouillon.tsx';
import { Calculator } from './tools/Calculator.tsx';
import { GameButton } from '../ui/game/GameButton.tsx';
import { PostedOperation } from './tools/PostedOperation.tsx';
import { EMPTY_OPERATION, type OperationState } from './operation.ts';
import { ConversionTable } from './tools/ConversionTable.tsx';
import { EMPTY_CALC, type CalcState } from './calcState.ts';
import { conversionNeeded, emptyConversion, unitsIn, type ConversionKind, type ConversionState } from './conversion.ts';
import { BlankAnswer } from './blankAnswer.ts';
import { AnswerInput } from './AnswerInput.tsx';
import { PlayDock, type DockTab } from './PlayDock.tsx';
import { toolTabs } from './tools.ts';
import { useHelpConfirm } from './useHelpConfirm.tsx';
import { usePhonePortrait } from './usePhonePortrait.ts';
import { isTyped } from './answers.ts';
import { MenuClose, useGameMenu, type GameMenuEntries } from '../ui/game/gameMenu.tsx';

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
  /** Entraînement : « OK » sans réponse reste actif et appelle ceci (coup de pouce, pas une erreur affichée). */
  readonly onBlank?: () => void;
  /** Bulle de Questy (objet Indice, équipé dans le HUD), posée sur la zone de réponse. */
  readonly bubble?: ReactNode;
}

/**
 * Zone « Répondre » (pavé, champ de texte ou choix) et outils d'une question : calculatrice, brouillon (agrandissable en pleine page),
 * tableau de conversion. À monter avec une `key` propre à la question pour repartir de zéro.
 * Sur téléphone (portrait), les outils sont une barre fine en bas, un seul ouvert à la fois ; au
 * repos la réponse à saisir y est repliée et l'énoncé (et sa figure) a le maximum de place.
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
  onBlank,
  bubble,
}: QuestionToolsProps) {
  // « ? » : confirmation seulement quand il consomme ou change quelque chose.
  const help = useHelpConfirm(onUnknown, unknownWarning);
  const unknown = help.ask;
  // null : au repos (téléphone : rien d'ouvert, la réponse saisie est repliée dans la barre).
  // 'closed' : l'élève a refermé l'outil ouvert (téléphone).
  const [tab, setTab] = useState<DockTab | 'closed' | null>(null);
  const menu = useGameMenu();
  const [opened, setOpened] = useState<ReadonlySet<DockTab>>(new Set());
  const [bigDraftOpen, setBigDraft] = useState(false);
  const [strokes, setStrokes] = useState<readonly Stroke[]>([]);
  const [calc, setCalc] = useState<CalcState>(EMPTY_CALC);
  const [operation, setOperation] = useState<OperationState>(EMPTY_OPERATION);
  const [conv, setConv] = useState<ConversionState | null>(null);
  const [fill, setFill] = useState<{ value: string; nonce: number } | null>(null);
  // Valeur saisie, affichée dans le champ replié (téléphone).
  const [answerText, setAnswerText] = useState('');

  // Nouvel essai : retour au repos, saisie vide (brouillon et calculatrice gardés).
  const [seenAttempt, setSeenAttempt] = useState(attempt);
  if (attempt !== seenAttempt) {
    setSeenAttempt(attempt);
    setTab(null);
    setFill(null);
  }

  const phone = usePhonePortrait();
  const hasMenu = phone && menu?.hasEquipment === true;
  const dock = useDockTabs(toolTabs(question, skill, phone), isTyped(question.answer), tab, hasMenu);
  const selectTab = (t: DockTab) => {
    // Sur téléphone, retoucher l'icône de l'outil ouvert le referme.
    // Le menu, lui, se contente de se fermer.
    setTab(dock.phone && dock.active === t ? (t === 'menu' ? null : 'closed') : t);
    setOpened((o) => new Set(o).add(t));
  };
  const sendToAnswer =
    question.answer.kind === 'number'
      ? (value: string) => {
          setFill({ value, nonce: Date.now() });
          // La réponse s'ouvre avec la valeur : il ne reste qu'à toucher OK.
          setTab('reponse');
        }
      : undefined;
  // Sur téléphone, le brouillon est toujours en pleine page (la feuille est toute l'aide qu'il apporte).
  const bigDraft = dock.phone ? dock.active === 'brouillon' : bigDraftOpen;
  const closeBigDraft = () => (dock.phone ? setTab(null) : setBigDraft(false));
  // Téléphone, réponse saisie repliée : le champ reste visible et s'ouvre au toucher.
  const foldedField = dock.phone && dock.typed && dock.active !== 'reponse';
  return (
    <div className="contents">
      <PlayDock
        tabs={dock.bar}
        active={dock.active}
        glow={advice && dock.bar.includes(advice) && !opened.has(advice) ? advice : undefined}
        onSelect={selectTab}
        overlay={bubble}
        overlayInFlow={dock.phone && dock.active === null}
      >
        <div className={answerClass(question, dock)}>
          <AnswerArea folded={foldedField} value={answerText} onOpen={() => selectTab('reponse')}>
            <BlankAnswer.Provider value={onBlank ?? null}>
              <AnswerInput
                key={`${fill?.nonce ?? 0}-${attempt}`}
                excluded={excluded}
                question={question}
                disabled={false}
                onSubmit={onSubmit}
                picked={picked}
                initialText={fill?.value}
                onUnknown={unknown}
                onTextChange={setAnswerText}
                collapsed={foldedField}
                compact={dock.phone && dock.active !== null}
              />
            </BlankAnswer.Provider>
            {/* Sur ordinateur (souris) : rappel que le clavier marche aussi. */}
            <p className="text-muted mt-1 hidden shrink-0 text-center text-xs font-bold [@media(pointer:fine)]:block">
              {keyboardTip(question, unknown !== undefined)}
            </p>
          </AnswerArea>
        </div>
        <ActiveTool
          question={question}
          active={dock.active}
          phone={dock.phone}
          bigDraft={bigDraft}
          menu={menu}
          strokes={strokes}
          onStrokes={setStrokes}
          calc={calc}
          onCalc={setCalc}
          operation={operation}
          onOperation={setOperation}
          conv={conv}
          onConv={setConv}
          onUse={sendToAnswer}
          onBigDraft={() => setBigDraft(true)}
          onCloseMenu={() => setTab(null)}
        />
      </PlayDock>
      {help.dialog}
      {/* Brouillon pleine page : l'énoncé reste en haut, la feuille prend tout le reste. */}
      <FullOperation
        open={dock.phone && dock.active === 'operation'}
        question={question}
        state={operation}
        onChange={setOperation}
        onUse={sendToAnswer}
        onClose={() => setTab(null)}
      />
      {bigDraft && (
        <BigDraft question={question} picked={picked} strokes={strokes} onChange={setStrokes} onClose={closeBigDraft} />
      )}
    </div>
  );
}

/**
 * Zone de réponse sur téléphone quand elle est repliée : le champ (valeur saisie, ou « Ta réponse »)
 * reste visible et s'ouvre au toucher, avec la touche OK à côté (« OK » sans réponse reste possible
 * au repos) ; la saisie elle-même reste montée, réduite à sa touche de validation (rien n'est perdu).
 */
function AnswerArea({
  folded,
  value,
  onOpen,
  children,
}: {
  readonly folded: boolean;
  readonly value: string;
  readonly onOpen: () => void;
  readonly children: ReactNode;
}) {
  return (
    <div className={folded ? 'flex w-full shrink-0 items-center gap-2' : 'contents'}>
      {folded && (
        <button
          type="button"
          aria-label="Ta réponse"
          onClick={onOpen}
          className="cartoon cartoon-press bg-surface font-display flex h-11 min-w-0 flex-1 items-center justify-center px-4 text-2xl"
        >
          {value || <span className="text-muted text-base font-bold">Ta réponse</span>}
        </button>
      )}
      {children}
    </div>
  );
}

interface ActiveToolProps {
  readonly question: Question;
  readonly active: DockTab | null;
  readonly phone: boolean;
  readonly bigDraft: boolean;
  readonly menu: GameMenuEntries | null;
  readonly strokes: readonly Stroke[];
  readonly onStrokes: (s: readonly Stroke[]) => void;
  readonly calc: CalcState;
  readonly onCalc: (s: CalcState) => void;
  readonly operation: OperationState;
  readonly onOperation: (s: OperationState) => void;
  readonly conv: ConversionState | null;
  readonly onConv: (s: ConversionState) => void;
  readonly onUse: ((value: string) => void) | undefined;
  readonly onBigDraft: () => void;
  readonly onCloseMenu: () => void;
}

/** L'outil ouvert (calculatrice, brouillon, conversion, menu) ; la réponse est dans la zone au-dessus. */
function ActiveTool(p: ActiveToolProps) {
  const { question, phone } = p;
  // Le brouillon et les outils occupent la hauteur utile sur téléphone, où la zone suit son contenu.
  const sized = (t: DockTab, child: ReactNode) =>
    phone ? <div className={`flex min-h-0 flex-col ${PHONE_TOOL_HEIGHT[t]}`}>{child}</div> : child;
  const kind = tableKind(question);
  switch (p.active) {
    case 'calculatrice':
      return sized(
        'calculatrice',
        <Calculator
          state={p.calc}
          onChange={p.onCalc}
          grade={gradeOfSkill(question.skillId)}
          onUse={p.onUse}
          className={phone ? 'h-[clamp(22rem,45dvh,28rem)]' : 'h-full'}
        />,
      );
    case 'operation':
      // Sur téléphone, l'outil est en pleine page (`FullOperation`).
      return phone || !p.onUse
        ? null
        : sized(
            'operation',
            <PostedOperation state={p.operation} onChange={p.onOperation} onUse={p.onUse} className="h-full" />,
          );
    case 'brouillon':
      // Sur téléphone, la feuille est déjà en pleine page (`BigDraft`).
      return p.bigDraft
        ? null
        : sized('brouillon', <Brouillon strokes={p.strokes} onChange={p.onStrokes} onToggleExpand={p.onBigDraft} />);
    case 'menu':
      return p.menu && sized('menu', <MenuPanel entries={p.menu} onClose={p.onCloseMenu} />);
    case 'conversion':
      return sized(
        'conversion',
        <ConversionTable
          kind={kind}
          state={p.conv ?? emptyConversion(kind)}
          onChange={p.onConv}
          // Au-delà du niveau 1, repérer les unités fait partie de l’exercice.
          highlight={question.level === 1 ? unitsIn(question.prompt) : NO_UNITS}
          onUse={p.onUse}
        />,
      );
    default:
      return null;
  }
}

/** Hauteur d'un outil ouvert sur téléphone (il se réduit si la place manque). */
const PHONE_TOOL_HEIGHT: Record<DockTab, string> = {
  reponse: '',
  // Calculatrice : sa propre hauteur minimale garde toutes les touches entières (voir `Calculator`).
  calculatrice: 'shrink-0',
  operation: '',
  // Jamais coupé : au plus 3 équipements, en grille de 2 colonnes.
  menu: 'shrink-0',
  brouillon: 'h-[clamp(300px,42dvh,520px)]',
  conversion: 'h-[clamp(300px,46dvh,420px)]',
};

/**
 * Barre et onglet ouvert. Ailleurs que sur téléphone, la réponse est ouverte par défaut. Sur
 * téléphone, au repos rien n'est ouvert : une réponse à saisir (pavé ou clavier) est repliée dans
 * la barre — l'icône « Réponse » ou le champ de réponse l'ouvrent — et les réponses données en
 * touchant (choix, zone, point…) restent affichées. L'onglet « Équipement » (icône du sac) vient
 * en dernier, seulement s'il y a des équipements.
 */
function useDockTabs(tabs: readonly DockTab[], typed: boolean, tab: DockTab | 'closed' | null, withMenu: boolean) {
  const phone = usePhonePortrait();
  if (!phone) {
    const open = tab && tab !== 'closed' && tabs.includes(tab) ? tab : 'reponse';
    return { phone, typed, active: open, bar: tabs.length > 1 ? tabs : [] };
  }
  const bar = [...(typed ? tabs : tabs.filter((t) => t !== 'reponse')), ...(withMenu ? (['menu'] as const) : [])];
  const chosen = tab === 'closed' ? null : tab;
  const active = chosen && bar.includes(chosen) ? chosen : null;
  return { phone, typed, active, bar };
}

/** Menu du téléphone : les équipements seuls, chacun avec son icône et son nom. */
function MenuPanel({ entries, onClose }: { readonly entries: GameMenuEntries; readonly onClose: () => void }) {
  return (
    // Un équipement utilisé : le menu se referme.
    <MenuClose.Provider value={onClose}>
      <div className="p-0.5">{entries.equipment}</div>
    </MenuClose.Provider>
  );
}

/**
 * Place de la réponse. Sur téléphone, une réponse saisie repliée laisse voir son champ (bouton
 * fin) ; ouverte, elle prend une hauteur fixe. Les réponses données en touchant restent visibles,
 * resserrées quand un outil est ouvert.
 */
function answerClass({ answer }: Question, dock: ReturnType<typeof useDockTabs>): string {
  if (!dock.phone) return dock.active === 'reponse' ? 'flex min-h-0 flex-1 flex-col' : 'hidden';
  if (dock.typed) {
    if (dock.active !== 'reponse') return 'flex shrink-0 flex-col';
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

/** Opération posée en pleine page (téléphone) : l'énoncé reste en haut, l'outil prend le reste sans défiler. */
/** Par-dessus le HUD (z-45, dont la bande se touche pour ouvrir le menu) : tout l'écran est à l'outil, la croix le ferme. */
function FullOperation({
  open,
  question,
  state,
  onChange,
  onUse,
  onClose,
}: {
  readonly open: boolean;
  readonly question: Question;
  readonly state: OperationState;
  readonly onChange: (s: OperationState) => void;
  readonly onUse: ((value: string) => void) | undefined;
  readonly onClose: () => void;
}) {
  if (!open || !onUse) return null;
  return (
    <div
      className="bg-bg fixed inset-0 z-[46] flex flex-col gap-1.5 p-3"
      role="dialog"
      aria-label="Opération posée en pleine page"
    >
      <div className="flex shrink-0 items-start gap-2">
        <h2 className="max-h-[15dvh] min-w-0 flex-1 overflow-y-auto text-base leading-snug font-bold">
          <MathText text={question.prompt} terms />
        </h2>
        <GameButton
          size="sm"
          variant="accent"
          className="w-11 px-0 text-2xl!"
          onClick={onClose}
          aria-label="Fermer l’opération"
        >
          ✕
        </GameButton>
      </div>
      <PostedOperation state={state} onChange={onChange} onUse={onUse} className="min-h-0 flex-1" />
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
