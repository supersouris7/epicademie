import { describe, expect, it } from 'vitest';
import { passes, publishable, publishableCross, type CrossCell } from './masking.ts';

const cell = (games: number, profiles = games) => ({ games, profiles });
const cross = (device: string, mode: string, games: number, profiles = 3): CrossCell => ({
  device,
  mode,
  games,
  profiles,
});

describe('seuil', () => {
  it('au moins 5 parties et 3 profils distincts', () => {
    expect([cell(5, 3), cell(4, 4), cell(50, 2)].map(passes)).toEqual([true, false, false]);
  });
});

describe('mesures partielles d’un tableau', () => {
  const games = (cells: readonly { games: number }[]) => [...publishable(cells.map((c) => ({ ...cell(c.games) })))];

  it('une seule valeur masquée : la plus petite affichée l’est aussi', () => {
    expect(games([cell(20), cell(8), cell(2)])).toEqual([cell(20)]);
  });

  it('valeurs masquées ensemble au-dessus du seuil, ou sans aucune partie : rien de plus', () => {
    expect(games([cell(20), cell(4), cell(3)])).toEqual([cell(20)]);
    expect(games([cell(20), cell(0)])).toEqual([cell(20)]);
  });
});

/** Cellules masquées dont la valeur découle des totaux : seule inconnue d'une ligne ou d'une colonne. */
function solved(cells: readonly CrossCell[], shown: readonly CrossCell[]): CrossCell[] {
  const devices = [...new Set(cells.map((c) => c.device))];
  const modes = [...new Set(cells.map((c) => c.mode))];
  const unknown = new Set(devices.flatMap((d) => modes.map((m) => `${d}|${m}`)));
  for (const c of shown) unknown.delete(`${c.device}|${c.mode}`);
  const found: CrossCell[] = [];
  const lines = [
    ...devices.map((d) => modes.map((m) => `${d}|${m}`)),
    ...modes.map((m) => devices.map((d) => `${d}|${m}`)),
  ];
  for (let progress = true; progress;) {
    progress = false;
    for (const line of lines) {
      const [only, ...rest] = line.filter((k) => unknown.has(k));
      if (!only || rest.length > 0) continue;
      unknown.delete(only);
      progress = true;
      found.push(...cells.filter((c) => `${c.device}|${c.mode}` === only));
    }
  }
  return found;
}

describe('croisement appareil × mode', () => {
  it('grille entièrement au-dessus du seuil : publiée telle quelle', () => {
    const cells = [cross('a', 'x', 10), cross('a', 'y', 6), cross('b', 'x', 7), cross('b', 'y', 8)];
    expect(publishableCross(cells)).toEqual(cells);
  });

  it('une petite cellule ne se retrouve ni par sa ligne ni par sa colonne', () => {
    const cells = [cross('a', 'x', 1), cross('a', 'y', 10), cross('b', 'x', 20), cross('b', 'y', 30)];
    const shown = publishableCross(cells);
    expect(shown).not.toContain(cells[0]);
    expect(solved(cells, shown).filter((c) => !passes(c))).toEqual([]);
  });

  it('quelles que soient les valeurs, aucune petite cellule ne se déduit des totaux', () => {
    let seed = 7;
    const next = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    for (let run = 0; run < 300; run++) {
      const cells = ['a', 'b', 'c'].flatMap((d) =>
        ['x', 'y', 'z'].flatMap((m) => {
          const games = next(3) === 0 ? next(5) : next(30);
          return games > 0 ? [cross(d, m, games)] : [];
        }),
      );
      // Les totaux publiés atteignent toujours le seuil (regroupements faits en amont).
      const totals = (k: 'device' | 'mode') =>
        [...new Set(cells.map((c) => c[k]))].map((v) =>
          cells.filter((c) => c[k] === v).reduce((s, c) => s + c.games, 0),
        );
      if ([...totals('device'), ...totals('mode')].some((t) => t < 5)) continue;
      const shown = publishableCross(cells);
      expect(shown.every(passes)).toBe(true);
      expect(solved(cells, shown).filter((c) => !passes(c))).toEqual([]);
    }
  });
});
