/**
 * Opération posée en colonnes (addition, soustraction, multiplication). L'outil ne calcule rien : il
 * range les chiffres de l'élève par rang et lit le résultat qu'il a écrit.
 * Les cases sont repérées par leur rang (0 = la case de droite), pour que les chiffres restent alignés
 * quand le nombre de colonnes change.
 */

export type OperationKind = 'addition' | 'soustraction' | 'multiplication';
export const OPERATION_KINDS: readonly OperationKind[] = ['addition', 'soustraction', 'multiplication'];

/** c : retenues ; o : nombres posés ; p : produits partiels ; r : résultat. */
export type RowSection = 'c' | 'o' | 'p' | 'r';
export interface RowRef {
  readonly s: RowSection;
  readonly i: number;
}
export interface CellRef {
  readonly row: RowRef;
  /** 0 pour la case de droite, puis vers la gauche. */
  readonly rank: number;
}

export interface OperationState {
  readonly kind: OperationKind;
  /** Nombres posés (2 à 4 pour l'addition, 2 sinon). */
  readonly operands: number;
  /** Lignes de produits partiels (multiplication). */
  readonly partials: number;
  readonly cols: number;
  /** Chiffre de chaque case, par `cellKey`. */
  readonly cells: Readonly<Record<string, string>>;
  /** Virgule de chaque ligne : nombre de chiffres à sa droite. */
  readonly commas: Readonly<Record<string, number>>;
  readonly focus: CellRef;
}

export const MIN_COLS = 4;
export const MAX_COLS = 8;
export const MAX_ADD_OPERANDS = 4;
export const MAX_PARTIALS = 3;

export const rowKey = (r: RowRef): string => `${r.s}${r.i}`;
export const cellKey = (c: CellRef): string => `${rowKey(c.row)}-${c.rank}`;
const sameRow = (a: RowRef, b: RowRef) => a.s === b.s && a.i === b.i;

const FIRST_CELL: CellRef = { row: { s: 'o', i: 0 }, rank: 0 };

export const EMPTY_OPERATION: OperationState = {
  kind: 'addition',
  operands: 2,
  partials: 2,
  cols: 6,
  cells: {},
  commas: {},
  focus: FIRST_CELL,
};

/** Lignes de saisie, de haut en bas (les traits ne comptent pas). */
export function rowsOf(s: Pick<OperationState, 'kind' | 'operands' | 'partials'>): RowRef[] {
  const range = (n: number) => Array.from({ length: n }, (_, i) => i);
  return [
    { s: 'c', i: 0 },
    ...range(s.operands).map((i): RowRef => ({ s: 'o', i })),
    ...(s.kind === 'multiplication' ? range(s.partials).map((i): RowRef => ({ s: 'p', i })) : []),
    { s: 'r', i: 0 },
  ];
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function setKind(s: OperationState, kind: OperationKind): OperationState {
  const operands = kind === 'addition' ? s.operands : 2;
  return { ...s, kind, operands, focus: clampFocus({ ...s, kind, operands }, s.focus) };
}

export function setOperands(s: OperationState, operands: number): OperationState {
  const max = s.kind === 'addition' ? MAX_ADD_OPERANDS : 2;
  const next = { ...s, operands: clamp(operands, 2, max) };
  return { ...next, focus: clampFocus(next, s.focus) };
}

export function setPartials(s: OperationState, partials: number): OperationState {
  const next = { ...s, partials: clamp(partials, 1, MAX_PARTIALS) };
  return { ...next, focus: clampFocus(next, s.focus) };
}

export function setCols(s: OperationState, cols: number): OperationState {
  const next = { ...s, cols: clamp(cols, MIN_COLS, MAX_COLS) };
  return { ...next, focus: clampFocus(next, s.focus) };
}

/** Garde la case choisie dans la grille affichée (ligne ou colonne supprimée). */
function clampFocus(s: OperationState, f: CellRef): CellRef {
  const rows = rowsOf(s);
  const same = rows.filter((r) => r.s === f.row.s);
  const row = rows.find((r) => sameRow(r, f.row)) ?? same[same.length - 1] ?? rows[1] ?? FIRST_CELL.row;
  return { row, rank: Math.min(f.rank, s.cols - 1) };
}

export function focusCell(s: OperationState, focus: CellRef): OperationState {
  return { ...s, focus };
}

/** Tape un chiffre dans la case choisie, puis passe à la case de gauche (sens du calcul). */
export function typeDigit(s: OperationState, digit: string): OperationState {
  if (!/^\d$/.test(digit)) return s;
  const cells = { ...s.cells, [cellKey(s.focus)]: digit };
  return { ...s, cells, focus: { ...s.focus, rank: Math.min(s.focus.rank + 1, s.cols - 1) } };
}

/** Efface la case choisie ; déjà vide, recule d'une case vers la droite et l'efface. */
export function eraseCell(s: OperationState): OperationState {
  const key = cellKey(s.focus);
  const without = (k: string) => Object.fromEntries(Object.entries(s.cells).filter(([x]) => x !== k));
  if (s.cells[key]) return { ...s, cells: without(key) };
  if (s.focus.rank === 0) return s;
  const back = { ...s.focus, rank: s.focus.rank - 1 };
  return { ...s, cells: without(cellKey(back)), focus: back };
}

/** Tout effacer : chiffres et virgules, la structure (opération, lignes, colonnes) reste. */
export function clearAll(s: OperationState): OperationState {
  return { ...s, cells: {}, commas: {}, focus: clampFocus(s, FIRST_CELL) };
}

export type Direction = 'left' | 'right' | 'up' | 'down';

export function moveFocus(s: OperationState, dir: Direction): OperationState {
  const { row, rank } = s.focus;
  if (dir === 'left') return { ...s, focus: { row, rank: Math.min(rank + 1, s.cols - 1) } };
  if (dir === 'right') return { ...s, focus: { row, rank: Math.max(rank - 1, 0) } };
  const rows = rowsOf(s);
  const at = rows.findIndex((r) => sameRow(r, row));
  const target = rows[clamp(at + (dir === 'down' ? 1 : -1), 0, rows.length - 1)] ?? row;
  return { ...s, focus: { row: target, rank } };
}

/** Lignes qui portent la même virgule : en addition et en soustraction, tous les nombres et le résultat s'alignent. */
function commaRows(s: OperationState): RowRef[] {
  const numbers = rowsOf(s).filter((r) => r.s === 'o' || r.s === 'r');
  if (s.kind === 'multiplication') return numbers.filter((r) => sameRow(r, s.focus.row));
  return numbers;
}

/** La virgule se pose à droite de la case choisie (jamais à droite des unités, ni sur les retenues et produits partiels). */
export function canComma(s: OperationState): boolean {
  return s.focus.rank > 0 && commaRows(s).some((r) => sameRow(r, s.focus.row));
}

/** Pose la virgule à droite de la case choisie ; la même case une 2e fois la retire. */
export function toggleComma(s: OperationState): OperationState {
  if (!canComma(s)) return s;
  const d = s.focus.rank;
  const rows = commaRows(s);
  const had = s.commas[rowKey(s.focus.row)] === d;
  const keys = rows.map(rowKey);
  const others = Object.entries(s.commas).filter(([k]) => !keys.includes(k));
  return { ...s, commas: Object.fromEntries(had ? others : [...others, ...keys.map((k): [string, number] => [k, d])]) };
}

const INTEGER_RANKS = [
  'unités',
  'dizaines',
  'centaines',
  'milliers',
  'dizaines de milliers',
  'centaines de milliers',
  'millions',
  'dizaines de millions',
];
const DECIMAL_RANKS = ['dixièmes', 'centièmes', 'millièmes', 'dix-millièmes'];

/** Nom du rang d'une case, selon la virgule de sa ligne (0 : pas de virgule, unités à droite). */
export function rankName(rank: number, decimals: number): string {
  if (rank >= decimals) return INTEGER_RANKS[rank - decimals] ?? `rang ${rank - decimals}`;
  return DECIMAL_RANKS[decimals - 1 - rank] ?? `rang −${decimals - rank}`;
}

/** Nom accessible d'une case : « dizaines, ligne 2 », avec son chiffre. */
export function cellLabel(s: OperationState, c: CellRef): string {
  const decimals = s.commas[rowKey(c.row)] ?? 0;
  const name = rankName(c.rank, decimals);
  const where = {
    c: `retenue, ligne ${c.row.i + 1}`,
    o: `ligne ${c.row.i + 1}`,
    p: `produit partiel ${c.row.i + 1}`,
    r: 'résultat',
  }[c.row.s];
  const digit = s.cells[cellKey(c)];
  return `${name}, ${where}${digit ? ` : ${digit}` : ' : vide'}`;
}

/**
 * Nombre écrit par l'élève sur une ligne, avec sa virgule (« 405 », « 12,5 »), ou null s'il est
 * incomplet : aucune case vide entre son premier chiffre et la case des unités, et la case des
 * unités de la virgule remplie. L'outil ne devine rien.
 */
export function readRow(s: OperationState, row: RowRef): string | null {
  const digits: string[] = [];
  for (let rank = s.cols - 1; rank >= 0; rank--) digits.push(s.cells[cellKey({ row, rank })] ?? '');
  const first = digits.findIndex((d) => d !== '');
  if (first < 0) return null;
  const used = digits.slice(first);
  if (used.some((d) => d === '')) return null;
  const decimals = s.commas[rowKey(row)] ?? 0;
  if (decimals === 0) return stripZeros(used.join(''));
  if (used.length <= decimals) return null;
  const whole = used.slice(0, used.length - decimals).join('');
  return `${stripZeros(whole)},${used.slice(used.length - decimals).join('')}`;
}

const stripZeros = (digits: string) => digits.replace(/^0+(?=\d)/, '');

/** Résultat à envoyer dans la réponse. */
export const resultValue = (s: OperationState): string | null => readRow(s, { s: 'r', i: 0 });
