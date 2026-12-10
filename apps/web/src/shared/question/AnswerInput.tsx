import { useCallback, useEffect, useState } from 'react';
import { keyIsForGame } from '../lib/keys.ts';
import type { Question, Response } from '@epicademie/content';
import { MathText } from './MathText.tsx';
import { applyKey } from './numpad.ts';
import { padSeparator } from './entry.ts';
import { TextField } from './TextField.tsx';
import { NumPad, SubmitKey } from './NumPad.tsx';
import { choiceColumns, isStructured, isTyped } from './answers.ts';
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
  /** Valeur affichée remontée à chaque saisie (champ de réponse replié sur téléphone). */
  readonly onTextChange?: (text: string) => void;
  /** Réponse repliée (téléphone au repos) : seule la touche de validation reste montée et visible. */
  readonly collapsed?: boolean;
  /** Téléphone, outil ouvert : choix resserrés pour garder l'énoncé visible. */
  readonly compact?: boolean;
}

function unitLabel(unit?: string) {
  return unit ? <MathText text={unit} className="font-display text-muted text-3xl" /> : null;
}

/** Touche OK quand la réponse est repliée (téléphone) : à côté du champ « Ta réponse ». */
const COLLAPSED_SUBMIT = 'cartoon cartoon-press font-display min-h-11 w-20 shrink-0 text-2xl';

/**
 * Réponse saisie repliée (téléphone au repos) : seule la touche de validation reste visible, à côté
 * du champ replié — « OK » sans réponse (coup de pouce) reste possible. La saisie, elle, reste en
 * mémoire dans `AnswerInput`.
 */
function CollapsedSubmit({
  answer,
  disabled,
  text,
  num,
  den,
  onSubmit,
  onUnknown,
}: {
  readonly answer: Question['answer'];
  readonly disabled: boolean;
  readonly text: string;
  readonly num: string;
  readonly den: string;
  readonly onSubmit: (r: Response) => void;
  readonly onUnknown?: () => void;
}) {
  if (!isTyped(answer)) return null;
  const help = disabled ? undefined : onUnknown;
  const helpIf = (empty: boolean) => (empty ? help : undefined);
  if (answer.kind === 'fraction')
    return (
      <SubmitKey
        className={COLLAPSED_SUBMIT}
        canSubmit={!disabled && num !== '' && num !== '−' && den !== ''}
        onSubmit={() => onSubmit({ kind: 'fraction', num, den })}
        onUnknown={helpIf(num === '' && den === '')}
      />
    );
  if (answer.kind === 'text' && padSeparator(answer.accepted) === null)
    return (
      <SubmitKey
        className={COLLAPSED_SUBMIT}
        canSubmit={!disabled && text.trim() !== ''}
        onSubmit={() => onSubmit({ kind: 'text', text })}
        onUnknown={helpIf(text.trim() === '')}
      />
    );
  return (
    <SubmitKey
      className={COLLAPSED_SUBMIT}
      canSubmit={!disabled && text !== '' && text !== '−'}
      onSubmit={() => onSubmit({ kind: answer.kind, text })}
      onUnknown={helpIf(text === '')}
    />
  );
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
  onTextChange,
  collapsed,
  compact,
}: AnswerInputProps) {
  const help = disabled ? undefined : onUnknown;
  /** « ? » seulement tant que rien n'est saisi. */
  const helpIf = (empty: boolean) => (empty ? help : undefined);
  const a = question.answer;
  const [text, setText] = useState(initialText ?? '');
  const [num, setNum] = useState('');
  const [den, setDen] = useState('');
  const [focus, setFocus] = useState<'num' | 'den'>('num');

  const onNumberKey = useCallback((k: string) => setText((v) => applyKey(v, k)), []);
  const onFractionKey = useCallback(
    (k: string) => {
      if (k === ',') return;
      if (focus === 'num') setNum((v) => applyKey(v, k, 6));
      else setDen((v) => applyKey(v.replace('−', ''), k === '−' ? '' : k, 6));
    },
    [focus],
  );

  // Valeur affichée, pour le champ replié sur téléphone : « 12,5 » ou « 3/4 ».
  const display = a.kind === 'fraction' ? [num, den].filter((s) => s !== '').join('/') : text;
  useEffect(() => {
    onTextChange?.(display);
  }, [display, onTextChange]);

  // Réponse saisie repliée (téléphone) : la saisie reste en mémoire mais seul OK reste visible,
  // à côté du champ replié (sinon « OK » sans réponse ne serait plus possible au repos).
  if (collapsed)
    return (
      <CollapsedSubmit
        answer={a}
        disabled={disabled}
        text={text}
        num={num}
        den={den}
        onSubmit={onSubmit}
        onUnknown={onUnknown}
      />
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

  const separator = a.kind === 'text' ? padSeparator(a.accepted) : ',';
  if (separator === null) {
    return (
      <div className="side:justify-center flex h-full min-h-0 w-full flex-col items-center">
        <TextField
          label="Ta réponse"
          value={text}
          onChange={setText}
          onSubmit={() => onSubmit({ kind: 'text', text })}
          canSubmit={!disabled && text.trim() !== ''}
          onUnknown={helpIf(text.trim() === '')}
        />
      </div>
    );
  }

  // Nombre, ou réponse écrite en chiffres (année, heure) : le pavé de l'application.
  return (
    <div className="flex h-full min-h-0 flex-col items-center gap-2">
      <div className="flex shrink-0 items-center gap-3" aria-live="polite">
        <div
          className="cartoon bg-surface font-display flex h-12 min-w-48 items-center justify-center px-4 text-4xl"
          aria-label="Ta réponse"
        >
          {text || <span className="text-muted">?</span>}
        </div>
        {unitLabel(a.kind === 'number' ? a.unit : undefined)}
      </div>
      <NumPad
        onKey={onNumberKey}
        onSubmit={() => onSubmit({ kind: a.kind, text })}
        canSubmit={!disabled && text !== '' && text !== '−'}
        onUnknown={helpIf(text === '')}
        separator={separator}
        allowMinus={a.kind === 'number'}
      />
    </div>
  );
}

/** Réponses données en touchant (choix, ordre, paires, zone, point) : jamais repliées. */
function PickedAnswer(p: Omit<AnswerInputProps, 'initialText'>) {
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
