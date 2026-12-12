import type { Rng } from '../../rng.ts';

/* Patrons de cube : les 35 hexaminos (6 carrés collés par un côté), dont 11 sont des patrons de cube. */

export type Cells = readonly (readonly [number, number])[];

/** Les 11 patrons de cube (un représentant de chacun, à une symétrie près). */
export const NETS: readonly Cells[] = [
  [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 1],
    [2, 1],
    [3, 1],
  ],
  [
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 1],
    [2, 1],
    [3, 1],
  ],
  [
    [0, 1],
    [0, 2],
    [1, 1],
    [2, 0],
    [2, 1],
    [3, 1],
  ],
  [
    [0, 1],
    [0, 2],
    [1, 1],
    [2, 1],
    [3, 0],
    [3, 1],
  ],
  [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, 2],
    [2, 1],
    [3, 1],
  ],
  [
    [0, 1],
    [1, 1],
    [1, 2],
    [2, 0],
    [2, 1],
    [3, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [1, 2],
    [2, 1],
    [3, 1],
  ],
  [
    [0, 1],
    [1, 1],
    [2, 0],
    [2, 1],
    [3, 0],
    [4, 0],
  ],
  [
    [0, 2],
    [1, 1],
    [1, 2],
    [2, 0],
    [2, 1],
    [3, 1],
  ],
  [
    [0, 2],
    [1, 1],
    [1, 2],
    [2, 1],
    [3, 0],
    [3, 1],
  ],
  [
    [0, 2],
    [1, 1],
    [1, 2],
    [2, 0],
    [2, 1],
    [3, 0],
  ],
];

/** Les 24 autres hexaminos : aucun ne se plie en cube. */
export const NOT_NETS: readonly Cells[] = [
  [
    [0, 0],
    [1, 0],
    [2, 0],
    [3, 0],
    [4, 0],
    [5, 0],
  ],
  [
    [0, 0],
    [0, 1],
    [1, 0],
    [2, 0],
    [3, 0],
    [4, 0],
  ],
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [2, 0],
    [3, 0],
    [4, 0],
  ],
  [
    [0, 0],
    [1, 0],
    [2, 0],
    [2, 1],
    [3, 0],
    [4, 0],
  ],
  [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
    [2, 0],
    [3, 0],
  ],
  [
    [0, 1],
    [1, 0],
    [1, 1],
    [2, 0],
    [3, 0],
    [4, 0],
  ],
  [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 0],
    [2, 0],
    [3, 0],
  ],
  [
    [0, 0],
    [0, 1],
    [1, 0],
    [2, 0],
    [2, 1],
    [3, 0],
  ],
  [
    [0, 0],
    [0, 1],
    [1, 0],
    [2, 0],
    [3, 0],
    [3, 1],
  ],
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [2, 0],
    [2, 1],
    [3, 0],
  ],
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [1, 2],
    [2, 0],
    [3, 0],
  ],
  [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 1],
    [2, 1],
  ],
  [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 1],
    [2, 1],
    [2, 2],
  ],
  [
    [0, 1],
    [1, 0],
    [1, 1],
    [2, 0],
    [2, 1],
    [3, 0],
  ],
  [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 1],
    [2, 0],
  ],
  [
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 1],
    [1, 2],
    [2, 1],
  ],
  [
    [0, 0],
    [0, 1],
    [1, 0],
    [1, 1],
    [2, 0],
    [2, 1],
  ],
  [
    [0, 1],
    [0, 2],
    [1, 1],
    [1, 2],
    [2, 0],
    [2, 1],
  ],
  [
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 1],
    [2, 0],
    [3, 0],
  ],
  [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, 2],
    [2, 0],
    [3, 0],
  ],
  [
    [0, 1],
    [1, 0],
    [1, 1],
    [2, 0],
    [3, 0],
    [3, 1],
  ],
  [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 2],
    [2, 0],
  ],
  [
    [0, 2],
    [1, 0],
    [1, 1],
    [1, 2],
    [2, 0],
    [3, 0],
  ],
  [
    [0, 1],
    [0, 2],
    [1, 0],
    [1, 1],
    [2, 1],
    [2, 2],
  ],
];

const has = (cells: Cells, x: number, y: number) => cells.some(([cx, cy]) => cx === x && cy === y);

/** Un bloc de quatre carrés 2 × 2. */
export const hasBlock = (cells: Cells) =>
  cells.some(([x, y]) => has(cells, x + 1, y) && has(cells, x, y + 1) && has(cells, x + 1, y + 1));

/** Cinq carrés (ou plus) alignés. */
export const hasLine5 = (cells: Cells) =>
  cells.some(
    ([x, y]) =>
      [0, 1, 2, 3, 4].every((i) => has(cells, x + i, y)) || [0, 1, 2, 3, 4].every((i) => has(cells, x, y + i)),
  );

/** Faces d'un cube posé sur un carré : dessous, dessus, nord, sud, est, ouest. */
interface Cube {
  readonly b: number;
  readonly t: number;
  readonly n: number;
  readonly s: number;
  readonly e: number;
  readonly w: number;
}
const MOVES: readonly (readonly [number, number, (c: Cube) => Cube])[] = [
  [1, 0, (c) => ({ ...c, b: c.e, e: c.t, t: c.w, w: c.b })],
  [-1, 0, (c) => ({ ...c, b: c.w, w: c.t, t: c.e, e: c.b })],
  [0, 1, (c) => ({ ...c, b: c.n, n: c.t, t: c.s, s: c.b })],
  [0, -1, (c) => ({ ...c, b: c.s, s: c.t, t: c.n, n: c.b })],
];

/** Le dessin se plie-t-il en cube ? On fait rouler un cube de carré en carré : chaque carré doit le poser sur une face nouvelle. */
export function isCubeNet(cells: Cells): boolean {
  if (cells.length !== 6) return false;
  const seen = new Set<string>();
  const faces = new Set<number>();
  const [first] = cells;
  if (!first) return false;
  const queue: { at: readonly [number, number]; cube: Cube }[] = [
    { at: first, cube: { b: 0, t: 1, n: 2, s: 3, e: 4, w: 5 } },
  ];
  seen.add(first.join(','));
  for (const { at, cube } of queue) {
    faces.add(cube.b);
    for (const [dx, dy, roll] of MOVES) {
      const next: readonly [number, number] = [at[0] + dx, at[1] + dy];
      if (!has(cells, next[0], next[1]) || seen.has(next.join(','))) continue;
      seen.add(next.join(','));
      queue.push({ at: next, cube: roll(cube) });
    }
  }
  return seen.size === 6 && faces.size === 6;
}

const TRANSFORMS: readonly ((x: number, y: number) => readonly [number, number])[] = [
  (x, y) => [x, y],
  (x, y) => [-y, x],
  (x, y) => [-x, -y],
  (x, y) => [y, -x],
  (x, y) => [-x, y],
  (x, y) => [y, x],
  (x, y) => [x, -y],
  (x, y) => [-y, -x],
];

/** Même dessin tourné ou retourné au hasard, recalé contre les bords. */
export function spin(rng: Rng, cells: Cells): Cells {
  const move = rng.pick(TRANSFORMS);
  const moved = cells.map(([x, y]) => move(x, y));
  const minX = Math.min(...moved.map(([x]) => x));
  const minY = Math.min(...moved.map(([, y]) => y));
  return moved.map(([x, y]) => [x - minX, y - minY] as const);
}

/** Largeur et hauteur du dessin, en carrés. */
export const size = (cells: Cells) => ({
  cols: Math.max(...cells.map(([x]) => x)) + 1,
  rows: Math.max(...cells.map(([, y]) => y)) + 1,
});
