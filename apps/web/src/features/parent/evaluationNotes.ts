import type { EvaluationSummary } from '@epicademie/shared';
import { formatNote, note20 } from '../evaluation/index.ts';

/** Calculs des notes d'évaluation de l'Espace parent (évolution d'une épreuve à l'autre). */
type Item = EvaluationSummary['subjects'][number]['history'][number];

export const dateOf = (iso: string) =>
  new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

/** Épreuves notées (note fiable), de la plus récente à la plus ancienne. */
export const noted = (history: readonly Item[]) => history.filter((h) => h.mastery !== null);

/** Deux bilans ne sont comparables que sur le même référentiel (même classe et même version, ADR 0030). */
export const comparable = (
  a: Pick<Item, 'referentialGrade' | 'referentialVersion'>,
  b: Pick<Item, 'referentialGrade' | 'referentialVersion'>,
): boolean => a.referentialGrade === b.referentialGrade && a.referentialVersion === b.referentialVersion;

/**
 * « 12/20 → 15/20 (+3) » entre la dernière épreuve notée et la précédente **comparable**
 * (même référentiel) ; null sinon — comparer deux référentiels différents serait trompeur.
 */
export function evolution(history: readonly Item[]): { text: string; delta: number } | null {
  const [last, ...rest] = noted(history);
  if (last?.mastery == null) return null;
  const previous = rest.find((h) => h.mastery != null && comparable(h, last));
  if (previous?.mastery == null) return null;
  const delta = note20(last.mastery) - note20(previous.mastery);
  const sign = delta > 0 ? `+${delta}` : delta < 0 ? `−${-delta}` : '=';
  return { text: `${formatNote(previous.mastery)} → ${formatNote(last.mastery)} (${sign})`, delta };
}
