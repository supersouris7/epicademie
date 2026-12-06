import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import {
  MAX_ADD_OPERANDS,
  MAX_COLS,
  MAX_PARTIALS,
  MIN_COLS,
  OPERATION_KINDS,
  canComma,
  cellKey,
  cellLabel,
  clearAll,
  eraseCell,
  focusCell,
  moveFocus,
  resultValue,
  rowKey,
  rowsOf,
  setCols,
  setKind,
  setOperands,
  setPartials,
  toggleComma,
  typeDigit,
  type CellRef,
  type Direction,
  type OperationKind,
  type OperationState,
  type RowRef,
} from '../operation.ts';
import { keyIsForGame } from '../../lib/keys.ts';

const SYMBOL: Record<OperationKind, string> = { addition: '+', soustraction: '−', multiplication: '×' };
const NAME: Record<OperationKind, string> = {
  addition: 'Addition',
  soustraction: 'Soustraction',
  multiplication: 'Multiplication',
};
const ARROWS: Record<string, Direction> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};
const PAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', ',', '0', '⌫'] as const;

interface PostedOperationProps {
  readonly state: OperationState;
  readonly onChange: (s: OperationState) => void;
  /** Envoie le résultat écrit dans la réponse de la question. */
  readonly onUse: (value: string) => void;
  readonly className?: string;
}

/**
 * Opération posée en colonnes : choix de l'opération, nombre de lignes et de colonnes, cases par rang,
 * pavé de chiffres. Elle ne calcule jamais : l'élève écrit, l'outil range et recopie son résultat.
 * Pose adaptative : pavé sous la grille dans un espace étroit (téléphone), à côté dans un espace large.
 */
export function PostedOperation({ state, onChange, onUse, className = '' }: PostedOperationProps) {
  const grid = useRef<HTMLDivElement>(null);
  const value = resultValue(state);

  // Clavier physique : chiffres, virgule, effacement, flèches (comme la calculatrice, il remplace celui du pavé de réponse).
  useEffect(() => {
    document.body.dataset.keyboard = 'operation';
    const onKey = (e: KeyboardEvent) => {
      if (!keyIsForGame(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      let next: OperationState;
      if (/^\d$/.test(e.key)) next = typeDigit(state, e.key);
      else if (e.key === 'Backspace' || e.key === 'Delete') next = eraseCell(state);
      else if (e.key === ',' || e.key === '.') next = toggleComma(state);
      else if (e.key in ARROWS) next = moveFocus(state, ARROWS[e.key] ?? 'left');
      else return;
      e.preventDefault();
      onChange(next);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      delete document.body.dataset.keyboard;
    };
  }, [state, onChange]);

  // Navigation au clavier : le focus suit la case choisie quand il est déjà dans la grille.
  const focusKey = cellKey(state.focus);
  useEffect(() => {
    const root = grid.current;
    if (!root?.contains(document.activeElement)) return;
    root.querySelector<HTMLElement>(`[data-cell="${focusKey}"]`)?.focus();
  }, [focusKey]);

  const press = (k: (typeof PAD_KEYS)[number]) =>
    onChange(k === '⌫' ? eraseCell(state) : k === ',' ? toggleComma(state) : typeDigit(state, k));

  return (
    <div data-tool="operation" className={`@container flex min-h-0 flex-col gap-1.5 ${className}`}>
      <div className="grid shrink-0 grid-cols-3 gap-1.5" role="group" aria-label="Opération">
        {OPERATION_KINDS.map((k) => (
          <button
            key={k}
            type="button"
            aria-label={NAME[k]}
            aria-pressed={state.kind === k}
            onClick={() => onChange(setKind(state, k))}
            className={`cartoon cartoon-press flex h-14 min-w-0 flex-col items-center justify-center leading-none ${state.kind === k ? 'bg-accent gloss text-white' : 'bg-surface-2'}`}
          >
            <span className="font-display text-2xl" aria-hidden>
              {SYMBOL[k]}
            </span>
            <span className="text-sm font-bold" aria-hidden>
              {NAME[k]}
            </span>
          </button>
        ))}
      </div>

      <div className="grid shrink-0 grid-cols-2 gap-1.5">
        {state.kind === 'multiplication' ? (
          <Stepper
            name="produits"
            value={state.partials}
            min={1}
            max={MAX_PARTIALS}
            onChange={(n) => onChange(setPartials(state, n))}
          />
        ) : (
          <Stepper
            name="lignes"
            value={state.operands}
            min={2}
            max={state.kind === 'addition' ? MAX_ADD_OPERANDS : 2}
            onChange={(n) => onChange(setOperands(state, n))}
          />
        )}
        <Stepper
          name="colonnes"
          value={state.cols}
          min={MIN_COLS}
          max={MAX_COLS}
          onChange={(n) => onChange(setCols(state, n))}
        />
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-1.5 @md:flex-row @md:gap-3">
        <div ref={grid} className="flex min-h-0 min-w-0 flex-1 flex-col justify-center">
          <Columns state={state} onChange={onChange} />
        </div>
        <div className="grid shrink-0 grid-cols-6 gap-1.5 @md:w-52 @md:grid-cols-3 @md:self-center">
          {PAD_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              disabled={k === ',' && !canComma(state)}
              aria-label={k === '⌫' ? 'Effacer' : k === ',' ? 'Virgule à droite de la case choisie' : k}
              onClick={() => press(k)}
              className={`cartoon cartoon-press font-display h-12 min-w-0 text-2xl disabled:opacity-40 ${k === '⌫' ? 'bg-surface-2' : 'bg-surface'}`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      <div className="grid shrink-0 grid-cols-5 gap-1.5">
        <button
          type="button"
          onClick={() => onChange(clearAll(state))}
          className="cartoon cartoon-press bg-surface-2 col-span-2 h-12 px-1 text-base leading-tight font-bold"
        >
          Tout effacer
        </button>
        <button
          type="button"
          disabled={!value}
          onClick={() => value && onUse(value)}
          aria-label={value ? `Envoyer ${value} dans ma réponse` : 'Envoyer le résultat dans ma réponse'}
          className="cartoon cartoon-press bg-primary col-span-3 h-12 px-1 text-base leading-tight font-bold text-white disabled:opacity-40"
        >
          Envoyer dans la réponse
        </button>
      </div>
    </div>
  );
}

/** Réglage d'un nombre : « − », la valeur (son nom dessous), « + ». */
function Stepper(p: {
  readonly name: string;
  readonly value: number;
  readonly min: number;
  readonly max: number;
  readonly onChange: (n: number) => void;
}) {
  const btn =
    'cartoon cartoon-press bg-surface-2 font-display h-11 w-11 shrink-0 text-2xl leading-none disabled:opacity-40';
  return (
    <div className="flex min-w-0 items-center justify-between gap-1" role="group" aria-label={p.name}>
      <button
        type="button"
        className={btn}
        disabled={p.value <= p.min}
        aria-label={`Moins de ${p.name}`}
        onClick={() => p.onChange(p.value - 1)}
      >
        −
      </button>
      <span
        className="flex min-w-0 flex-col items-center leading-none"
        aria-live="polite"
        aria-label={`${p.value} ${p.name}`}
      >
        <span className="font-display text-xl" aria-hidden>
          {p.value}
        </span>
        <span className="truncate text-sm font-bold" aria-hidden>
          {p.name}
        </span>
      </span>
      <button
        type="button"
        className={btn}
        disabled={p.value >= p.max}
        aria-label={`Plus de ${p.name}`}
        onClick={() => p.onChange(p.value + 1)}
      >
        +
      </button>
    </div>
  );
}

type Line = { readonly row: RowRef } | { readonly bar: true };

/** Lignes affichées : retenues, nombres, trait, (produits partiels, trait,) résultat. */
function lines(state: OperationState): Line[] {
  const rows = rowsOf(state).map((row): Line => ({ row }));
  const bar: Line = { bar: true };
  const at = (s: RowRef['s'], i: number) => rows.findIndex((l) => 'row' in l && l.row.s === s && l.row.i === i);
  const result = at('r', 0);
  if (state.kind !== 'multiplication') return [...rows.slice(0, result), bar, ...rows.slice(result)];
  const firstPartial = at('p', 0);
  return [...rows.slice(0, firstPartial), bar, ...rows.slice(firstPartial, result), bar, ...rows.slice(result)];
}

/** La grille de cases : une colonne par rang, le signe de l'opération à gauche. */
function Columns({
  state,
  onChange,
}: {
  readonly state: OperationState;
  readonly onChange: (s: OperationState) => void;
}) {
  const items = lines(state);
  const style: CSSProperties = {
    gridTemplateColumns: `1.5rem repeat(${state.cols}, minmax(0, 1fr))`,
    gridTemplateRows: items
      .map((l) => ('bar' in l ? '0.375rem' : l.row.s === 'c' ? 'minmax(0, 1.75rem)' : 'minmax(0, 3.25rem)'))
      .join(' '),
  };
  const signRow = state.kind === 'addition' ? state.operands - 1 : 1;
  const cells: ReactNode[] = [];
  items.forEach((l, n) => {
    if ('bar' in l) {
      cells.push(
        <div
          key={`bar${n}`}
          aria-hidden
          className="bg-ink col-span-full self-center rounded-full"
          style={{ height: 4 }}
        />,
      );
      return;
    }
    const { row } = l;
    cells.push(
      <div key={`sign${rowKey(row)}`} aria-hidden className="font-display flex items-center justify-center text-2xl">
        {row.s === 'o' && row.i === signRow ? SYMBOL[state.kind] : ''}
      </div>,
    );
    for (let rank = state.cols - 1; rank >= 0; rank--) {
      const cell: CellRef = { row, rank };
      cells.push(<Cell key={cellKey(cell)} state={state} cell={cell} onChange={onChange} />);
    }
  });
  return (
    <div
      className="grid min-h-0 gap-x-1.5 gap-y-1"
      style={style}
      role="group"
      aria-label="Opération posée en colonnes"
      data-grid
    >
      {cells}
    </div>
  );
}

function Cell({
  state,
  cell,
  onChange,
}: {
  readonly state: OperationState;
  readonly cell: CellRef;
  readonly onChange: (s: OperationState) => void;
}) {
  const key = cellKey(cell);
  const focused = key === cellKey(state.focus);
  const { s } = cell.row;
  const digit = state.cells[key] ?? '';
  const comma = state.commas[rowKey(cell.row)] === cell.rank && cell.rank > 0;
  const tone = focused
    ? 'border-accent bg-accent/40 ring-accent ring-4'
    : s === 'c'
      ? 'border-outline/60 bg-surface-2 border-dashed'
      : s === 'r'
        ? 'border-primary bg-surface'
        : 'border-outline bg-surface';
  return (
    <button
      type="button"
      data-cell={key}
      data-row={s}
      tabIndex={focused ? 0 : -1}
      aria-label={cellLabel(state, cell)}
      onClick={() => onChange(focusCell(state, cell))}
      className={`font-display relative h-full min-h-0 min-w-0 rounded-lg border-2 leading-none ${s === 'c' ? 'text-sm' : 'text-2xl'} ${tone}`}
    >
      {digit}
      {comma && (
        <span aria-hidden className="absolute -right-2.5 bottom-0.5 z-10 w-3.5 text-center text-2xl leading-none">
          ,
        </span>
      )}
    </button>
  );
}
