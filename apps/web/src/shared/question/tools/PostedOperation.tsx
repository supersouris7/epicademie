import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import {
  OPERATION_KINDS,
  canComma,
  cellKey,
  cellLabel,
  clearAll,
  colsOf,
  eraseCell,
  focusCell,
  moveFocus,
  resultValue,
  rowKey,
  rowsOf,
  setKind,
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
 * Opération posée en colonnes, sobre : une grille minimale qui grandit toute seule (colonne à gauche, ligne
 * d'addition), des cases à simple soulignement, une seule couleur d'accent (case active et « Envoyer »).
 * Elle ne calcule jamais : l'élève écrit, l'outil range et recopie son résultat.
 * Pavé sous la grille dans un espace étroit (téléphone), à côté dans un espace large.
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
  const quiet = 'rounded-xl bg-surface-2 text-ink active:bg-surface';

  return (
    <div data-tool="operation" className={`@container flex min-h-0 flex-col gap-2 ${className}`}>
      <div className="flex shrink-0 items-center gap-1.5">
        <div className="flex gap-1.5" role="group" aria-label="Opération">
          {OPERATION_KINDS.map((k) => (
            <button
              key={k}
              type="button"
              aria-label={NAME[k]}
              aria-pressed={state.kind === k}
              onClick={() => onChange(setKind(state, k))}
              className={`font-display h-11 w-14 rounded-xl border-2 text-2xl leading-none ${state.kind === k ? 'border-ink bg-ink text-bg' : `border-transparent ${quiet}`}`}
            >
              {SYMBOL[k]}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-label="Tout effacer"
          onClick={() => onChange(clearAll(state))}
          className={`ml-auto flex h-11 w-11 items-center justify-center ${quiet}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5">
            <path
              d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 @md:flex-row @md:gap-4">
        <div ref={grid} className="flex min-h-0 min-w-0 flex-1 flex-col justify-center">
          <Columns state={state} onChange={onChange} />
        </div>
        <div className="grid shrink-0 grid-cols-6 gap-1.5 @md:w-48 @md:grid-cols-3 @md:self-center">
          {PAD_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              disabled={k === ',' && !canComma(state)}
              aria-label={k === '⌫' ? 'Effacer' : k === ',' ? 'Virgule à droite de la case choisie' : k}
              onClick={() => press(k)}
              className={`font-display h-11 min-w-0 text-xl disabled:opacity-30 ${quiet}`}
            >
              {k}
            </button>
          ))}
        </div>
      </div>

      <button
        type="button"
        disabled={!value}
        onClick={() => value && onUse(value)}
        aria-label={value ? `Envoyer ${value} dans ma réponse` : 'Envoyer le résultat dans ma réponse'}
        className="bg-accent h-12 shrink-0 rounded-xl px-2 text-base font-bold text-white disabled:opacity-40"
      >
        Envoyer dans la réponse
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
  const cols = colsOf(state);
  const style: CSSProperties = {
    gridTemplateColumns: `1.5rem repeat(${cols}, minmax(0, 1fr))`,
    gridTemplateRows: items
      .map((l) => ('bar' in l ? '0.375rem' : l.row.s === 'c' ? 'minmax(0, 1.5rem)' : 'minmax(0, 3rem)'))
      .join(' '),
    maxWidth: `${cols * 4.5 + 1.5}rem`,
  };
  const signRow = state.kind === 'addition' ? items.filter((l) => 'row' in l && l.row.s === 'o').length - 1 : 1;
  const cells: ReactNode[] = [];
  items.forEach((l, n) => {
    if ('bar' in l) {
      cells.push(
        <div
          key={`bar${n}`}
          aria-hidden
          className="bg-ink col-span-full self-center rounded-full"
          style={{ height: 3 }}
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
    for (let rank = cols - 1; rank >= 0; rank--) {
      const cell: CellRef = { row, rank };
      cells.push(<Cell key={cellKey(cell)} state={state} cell={cell} onChange={onChange} />);
    }
  });
  return (
    <div
      className="mx-auto grid min-h-0 w-full gap-x-1.5 gap-y-0.5"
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
  // Retenues : une ligne très discrète (sans soulignement tant qu'on n'y touche pas).
  const tone = focused
    ? 'border-accent bg-accent/20 rounded-md'
    : s === 'c'
      ? 'border-transparent'
      : 'border-outline/50';
  return (
    <button
      type="button"
      data-cell={key}
      data-row={s}
      tabIndex={focused ? 0 : -1}
      aria-label={cellLabel(state, cell)}
      onClick={() => onChange(focusCell(state, cell))}
      className={`font-display relative h-full min-h-0 min-w-0 border-b-[3px] leading-none ${s === 'c' ? 'text-ink/70 text-base' : 'text-3xl'} ${tone}`}
    >
      {digit ||
        (s === 'c' && !focused ? (
          <span aria-hidden className="text-muted/60">
            ·
          </span>
        ) : (
          ''
        ))}
      {comma && (
        <span aria-hidden className="absolute -right-2 bottom-0.5 z-10 w-3 text-center text-2xl leading-none">
          ,
        </span>
      )}
    </button>
  );
}
