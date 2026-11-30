import { useCallback, useEffect, useState } from 'react';
import { keyIsForGame } from '../lib/keys.ts';
import type { Question, Response } from '@epicademie/content';
import { MathText } from './MathText.tsx';
import { applyKey } from './numpad.ts';
import { typeKey } from './keyboard.ts';
import { Keyboard } from './tools/Keyboard.tsx';
import { NumPad, SubmitKey } from './NumPad.tsx';
import { choiceColumns, isStructured, isTyped, type TypedAnswer } from './answers.ts';
import { StructuredAnswer } from './StructuredAnswers.tsx';
import { ZoneAnswer } from './ZoneAnswer.tsx';

interface AnswerInputProps {
  readonly question: Question;
  readonly disabled: boolean;
  readonly onSubmit: (r: Response) => void;
  /** Point choisi sur le quadrillage (questions « point »). */
  readonly picked: { x: number; y: number } | null;
  /** Valeur de départ (reportée depuis la calculatrice). */
  readonly initialText?: string;
  /** Option de QCM déjà essayée : grisée au 2e essai. */
  readonly excluded?: number;
  /** Rien de saisi : le bouton OK devient « ? » (« je ne sais pas » au lieu d'une réponse au hasard). */
  readonly onUnknown?: () => void;
  /** Téléphone, outil ouvert : choix resserrés pour garder l'énoncé visible. */
  readonly compact?: boolean;
  /** Saisie repliée (téléphone) : seul le champ de réponse est affiché ; le toucher ouvre la saisie. */
  readonly onExpand?: () => void;
}

function unitLabel(unit?: string) {
  return unit ? <MathText text={unit} className="font-display text-muted text-3xl" /> : null;
}

/** Saisie adaptée au type de réponse : pavé numérique, fraction, QCM, point. */
export function AnswerInput({
  question,
  disabled,
  onSubmit,
  picked,
  initialText,
  excluded,
  onUnknown,
  compact,
  onExpand,
}: AnswerInputProps) {
  const help = disabled ? undefined : onUnknown;
  /** « ? » seulement tant que rien n'est saisi. */
  const helpIf = (empty: boolean) => (empty ? help : undefined);
  const a = question.answer;
  const [text, setText] = useState(initialText ?? '');
  const [num, setNum] = useState('');
  const [den, setDen] = useState('');
  const [focus, setFocus] = useState<'num' | 'den'>('num');
  const [upper, setUpper] = useState(false);

  const onNumberKey = useCallback((k: string) => setText((v) => applyKey(v, k)), []);
  const onLetter = useCallback(
    (k: string) => {
      setText((v) => typeKey(v, k, upper));
      if (k !== '⌫') setUpper(false);
    },
    [upper],
  );
  const onFractionKey = useCallback(
    (k: string) => {
      if (k === ',') return;
      if (focus === 'num') setNum((v) => applyKey(v, k, 6));
      else setDen((v) => applyKey(v.replace('−', ''), k === '−' ? '' : k, 6));
    },
    [focus],
  );

  if (!isTyped(a))
    return (
      <PickedAnswer
        question={question}
        disabled={disabled}
        onSubmit={onSubmit}
        picked={picked}
        excluded={excluded}
        compact={compact}
        onUnknown={help}
      />
    );

  if (onExpand) return <AnswerField answer={a} text={text} num={num} den={den} onExpand={onExpand} />;

  if (a.kind === 'fraction') {
    const box = (which: 'num' | 'den', value: string) => (
      <button
        type="button"
        onClick={() => setFocus(which)}
        aria-label={which === 'num' ? 'Numérateur' : 'Dénominateur'}
        aria-pressed={focus === which}
        className={`font-display flex h-11 min-w-28 items-center justify-center rounded-2xl border-4 px-3 text-3xl ${focus === which ? 'border-primary bg-surface' : 'border-outline/40 bg-surface-2'}`}
      >
        {value || <span className="text-muted">?</span>}
      </button>
    );
    return (
      <div className="flex h-full min-h-0 flex-col items-center gap-2">
        <div className="flex shrink-0 flex-col items-center gap-1" role="group" aria-label="Fraction">
          {box('num', num)}
          <div className="bg-ink h-1.5 w-32 rounded-full" />
          {box('den', den)}
        </div>
        <NumPad
          onKey={onFractionKey}
          extraKey={{
            label: focus === 'num' ? '↓' : '↑',
            ariaLabel: focus === 'num' ? 'Passer au dénominateur' : 'Revenir au numérateur',
            onPress: () => setFocus((f) => (f === 'num' ? 'den' : 'num')),
          }}
          onSubmit={() => onSubmit({ kind: 'fraction', num, den })}
          canSubmit={!disabled && num !== '' && num !== '−' && den !== ''}
          onUnknown={helpIf(num === '' && den === '')}
          allowComma={false}
        />
      </div>
    );
  }

  if (a.kind === 'text') {
    return (
      <div className="flex h-full min-h-0 w-full flex-col items-center gap-2">
        <div
          className="cartoon bg-surface font-display flex min-h-12 w-full shrink-0 items-center px-4 text-3xl break-all"
          aria-label="Ta réponse"
          aria-live="polite"
        >
          {text || <span className="text-muted">?</span>}
          <span aria-hidden className="bg-primary ml-0.5 inline-block h-8 w-1 animate-pulse rounded" />
        </div>
        <Keyboard
          onKey={onLetter}
          onSubmit={() => onSubmit({ kind: 'text', text })}
          canSubmit={!disabled && text.trim() !== ''}
          onUnknown={helpIf(text.trim() === '')}
          upper={upper}
          onShift={() => setUpper((u) => !u)}
        />
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col items-center gap-2">
      <div className="flex shrink-0 items-center gap-3" aria-live="polite">
        <div
          className="cartoon bg-surface font-display flex h-12 min-w-48 items-center justify-center px-4 text-4xl"
          aria-label="Ta réponse"
        >
          {text || <span className="text-muted">?</span>}
        </div>
        {unitLabel(a.unit)}
      </div>
      <NumPad
        onKey={onNumberKey}
        onSubmit={() => onSubmit({ kind: 'number', text })}
        canSubmit={!disabled && text !== '' && text !== '−'}
        onUnknown={helpIf(text === '')}
      />
    </div>
  );
}

/** Réponses données en touchant (choix, ordre, paires, zone, point) : jamais repliées. */
function PickedAnswer(p: Omit<AnswerInputProps, 'initialText' | 'onExpand'>) {
  const { question, disabled, onSubmit, onUnknown } = p;
  const a = question.answer;
  if (a.kind === 'choice')
    return (
      <ChoiceAnswer
        options={a.options}
        disabled={disabled}
        excluded={p.excluded}
        compact={p.compact}
        onSubmit={onSubmit}
      />
    );
  if (isStructured(a))
    return <StructuredAnswer question={question} disabled={disabled} onSubmit={onSubmit} onUnknown={onUnknown} />;
  if (a.kind === 'zone')
    return <ZoneAnswer key={question.seed} spec={a} disabled={disabled} onSubmit={onSubmit} onUnknown={onUnknown} />;
  return <PointAnswer picked={p.picked} disabled={disabled} onSubmit={onSubmit} onUnknown={onUnknown} />;
}

/** Champ de réponse replié : ce qui est déjà saisi, ou l'invitation à répondre. */
function AnswerField(p: {
  readonly answer: TypedAnswer;
  readonly text: string;
  readonly num: string;
  readonly den: string;
  readonly onExpand: () => void;
}) {
  // Fraction : « 3 / ? » dès qu'une case est remplie.
  const fraction = p.num || p.den ? `${p.num || '?'} / ${p.den || '?'}` : '';
  const value = p.answer.kind === 'fraction' ? fraction : p.text;
  return (
    <div className="flex items-center gap-3 pb-1.5">
      <button
        type="button"
        onClick={p.onExpand}
        aria-label={value ? `Ta réponse : ${value}` : 'Ta réponse : toucher pour répondre'}
        className="cartoon cartoon-press bg-surface font-display flex min-h-12 min-w-0 flex-1 items-center justify-center px-4 text-3xl break-all"
      >
        {value || <span className="text-muted text-lg">Touche ici pour répondre</span>}
      </button>
      {unitLabel(p.answer.kind === 'number' ? p.answer.unit : undefined)}
    </div>
  );
}

/** QCM : une option par bouton (celle déjà essayée est grisée au 2e essai). Au clavier : 1, 2, 3… ou A, B, C… */
function ChoiceAnswer(p: {
  readonly options: readonly string[];
  readonly disabled: boolean;
  readonly excluded?: number;
  readonly compact?: boolean;
  readonly onSubmit: (r: Response) => void;
}) {
  const { options, disabled, excluded, compact, onSubmit } = p;
  const layout = compact
    ? 'auto-rows-[minmax(2.75rem,auto)] gap-2 text-base'
    : `auto-rows-[minmax(3.5rem,auto)] gap-3 text-lg sm:text-2xl ${options.length > 2 ? 'max-sm:grid-cols-1!' : ''}`;
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!keyIsForGame(e) || disabled || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const i = /^[1-9]$/.test(k) ? Number(k) - 1 : /^[a-i]$/.test(k) ? k.charCodeAt(0) - 97 : -1;
      if (i < 0 || i >= options.length || i === excluded) return;
      e.preventDefault();
      onSubmit({ kind: 'choice', index: i });
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [options, disabled, excluded, onSubmit]);
  return (
    <div
      className={`phone:pb-2 grid h-full overflow-y-auto font-bold [align-content:safe_center] ${layout}`}
      style={{ gridTemplateColumns: compact ? 'repeat(2, minmax(0, 1fr))' : choiceColumns(options) }}
    >
      {p.options.map((o, i) => (
        <button
          key={o}
          type="button"
          disabled={p.disabled || p.excluded === i}
          onClick={() => p.onSubmit({ kind: 'choice', index: i })}
          className={`cartoon cartoon-press bg-surface min-w-0 break-words disabled:opacity-40 ${compact ? 'min-h-11 px-2 py-1' : 'min-h-14 px-3 py-2 sm:px-4'} ${p.excluded === i ? 'line-through' : ''}`}
        >
          <MathText text={o} />
        </button>
      ))}
    </div>
  );
}

/** Point sur un quadrillage : OK une fois un nœud touché (« ? » avant, si permis). */
function PointAnswer(p: {
  readonly picked: { x: number; y: number } | null;
  readonly disabled: boolean;
  readonly onSubmit: (r: Response) => void;
  readonly onUnknown?: () => void;
}) {
  const { picked } = p;
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3">
      <p className="text-muted text-lg font-bold">
        {picked ? 'Touche OK pour valider, ou touche un autre nœud.' : 'Touche un nœud du quadrillage.'}
      </p>
      <SubmitKey
        className="cartoon cartoon-press font-display min-h-16 w-48 text-2xl"
        canSubmit={!p.disabled && picked !== null}
        onSubmit={() => picked && p.onSubmit({ kind: 'point', ...picked })}
        onUnknown={p.onUnknown}
      />
    </div>
  );
}
