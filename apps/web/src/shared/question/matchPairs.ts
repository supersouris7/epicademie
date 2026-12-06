/** Une couleur par paire (ni vert ni rouge : réservés à la correction). */
const PAIR_COLORS = ['#3b6cf5', '#e8590c', '#9c36b5', '#0c8599', '#d6336c', '#4263eb', '#b08900', '#495057'];
export const pairColor = (i: number) => PAIR_COLORS[i % PAIR_COLORS.length] ?? '#3b6cf5';

export const LINE_OK = 'var(--success)';
export const LINE_KO = 'var(--danger)';

export interface MatchLine {
  /** Indice de l'élément de gauche. */
  readonly from: number;
  /** Indice de l'élément de droite. */
  readonly to: number;
  readonly color: string;
  /** Correction : juste (trait vert, ✓) ou faux (trait rouge, ✗). Absent : saisie en cours. */
  readonly ok?: boolean;
  /** Bonne liaison rappelée en pointillés. */
  readonly dashed?: boolean;
}

/** Lignes d'une correction : les liaisons données (vert si juste, rouge si faux), et la bonne liaison des fautes. */
export function correctionLines(correct: readonly number[], given: readonly number[]): readonly MatchLine[] {
  const missed = correct.flatMap((j, i) => (given[i] === j ? [] : [{ from: i, to: j, color: LINE_OK, dashed: true }]));
  const mine = correct.flatMap((j, i) => {
    const to = given[i];
    if (to === undefined || to < 0) return [];
    const ok = to === j;
    return [{ from: i, to, color: ok ? LINE_OK : LINE_KO, ok }];
  });
  return [...missed, ...mine];
}
