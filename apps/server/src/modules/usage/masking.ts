import { SMALL_CELL, SMALL_PROFILES } from '@epicademie/shared';

/**
 * Masquage des petits effectifs (docs/adr/0047-statistiques-d-usage.md) : rien n'est publié sur
 * moins de `SMALL_CELL` parties ou `SMALL_PROFILES` profils, et ce qui est masqué ne doit pas se
 * retrouver par soustraction à partir des totaux.
 */

export interface Basis {
  readonly games: number;
  readonly profiles: number;
}

export const passes = ({ games, profiles }: Basis): boolean => games >= SMALL_CELL && profiles >= SMALL_PROFILES;

const total = (cells: readonly Basis[]) => cells.reduce((sum, c) => sum + c.games, 0);
/** Seuil appliqué à un ensemble : profils minorés par ceux de sa plus grande cellule. */
const groupPasses = (cells: readonly Basis[]) =>
  passes({ games: total(cells), profiles: Math.max(0, ...cells.map((c) => c.profiles)) });
const smallest = <T extends Basis>(cells: readonly T[]): T | undefined =>
  cells.toSorted((a, b) => a.games - b.games)[0];

/**
 * Lignes d'un tableau dont une mesure partielle (parties terminées) peut être publiée : celles
 * qui restent masquées atteignent ensemble le seuil, ou ne portent sur aucune partie.
 */
export function publishable<T extends Basis>(cells: readonly T[]): ReadonlySet<T> {
  const shown = new Set(cells.filter(passes));
  for (;;) {
    const hidden = cells.filter((c) => !shown.has(c));
    const next = smallest([...shown]);
    if (!next || total(hidden) === 0 || groupPasses(hidden)) return shown;
    shown.delete(next);
  }
}

export interface CrossCell extends Basis {
  readonly device: string;
  readonly mode: string;
}

/**
 * Cellules publiables d'un croisement dont les totaux de lignes et de colonnes sont connus.
 * Se déduit de ces totaux la somme des cellules masquées qui sortent d'un ensemble de lignes et
 * de colonnes quand aucune cellule masquée n'y entre : chacune de ces sommes doit être nulle ou
 * atteindre le seuil, sinon la plus petite cellule publiée qui la borde est masquée aussi.
 */
export function publishableCross<T extends CrossCell>(cells: readonly T[]): T[] {
  const devices = [...new Set(cells.map((c) => c.device))];
  const modes = [...new Set(cells.map((c) => c.mode))];
  const at = new Map(cells.map((c) => [`${c.device}|${c.mode}`, c]));
  const grid = devices.flatMap((d, i) =>
    modes.map((m, j) => ({ row: 1 << i, column: 1 << (devices.length + j), cell: at.get(`${d}|${m}`) })),
  );
  const shown = new Set(cells.filter(passes));
  const hidden = (cell: T | undefined) => !cell || !shown.has(cell);

  /** Cellule à masquer en plus à cause de l'ensemble `set` de lignes et de colonnes. */
  const leak = (set: number): T | undefined => {
    const inside = (bit: number) => (set & bit) !== 0;
    if (grid.some((g) => !inside(g.row) && inside(g.column) && hidden(g.cell))) return undefined;
    const sum = grid.flatMap((g) => (inside(g.row) && !inside(g.column) && g.cell && hidden(g.cell) ? [g.cell] : []));
    if (total(sum) === 0 || groupPasses(sum)) return undefined;
    const border = grid.filter((g) => inside(g.row) !== inside(g.column));
    return smallest(border.flatMap((g) => (g.cell && shown.has(g.cell) ? [g.cell] : [])));
  };

  const sets = 2 ** (devices.length + modes.length);
  for (let set = 1; set < sets; set++) {
    const next = leak(set);
    if (next) {
      shown.delete(next);
      set = 0; // Un masquage de plus : tout revérifier.
    }
  }
  return cells.filter((c) => shown.has(c));
}
