import { add, dec, r, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../../types.ts';
import { sgn } from '../kit.ts';
import { notion } from './audit.ts';

/* Nombres relatifs (programme de 5e) : outils communs aux notions en 5 niveaux (docs/contenus/README.md §1). */

type Generate = (rng: Rng, level: Level) => QuestionDraft;

export const skill = (
  id: string,
  title: string,
  objective: string,
  memo: readonly Rich[],
  why: Sens,
  generate: Generate,
  options: { readonly version?: number; readonly mental?: true } = {},
): Skill => ({ ...notion(id, title, objective, memo, why, generate), version: 2, ...options });

/** Décimal relatif non nul à `decimals` chiffres après la virgule, de distance à zéro au plus `max`. */
export function relative(rng: Rng, decimals: number, max: number): Rational {
  const scale = 10 ** decimals;
  let v = 0;
  // Pas de zéro final : le nombre a bien le nombre de décimales demandé.
  while (v === 0 || (decimals > 0 && v % 10 === 0)) v = rng.int(-max * scale, max * scale);
  return dec(v, decimals);
}

export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
/** « 1 point », « 3 points » : pluriel à partir de 2. */
export const counted = (n: number, word: string) => `${sgn(n)} ${word}${Math.abs(n) < 2 ? '' : 's'}`;
export const isNegative = (x: Rational) => x.n < 0;
export const total = (list: readonly Rational[]) => list.reduce((s, t) => add(s, t), r(0));

/** Mélange jusqu'à ce que l'ordre présenté ne soit pas déjà l'ordre juste. */
export function orderOf(rng: Rng, sorted: readonly Rich[]) {
  let items = rng.shuffle(sorted);
  while (items.every((item, i) => item === sorted[i])) items = rng.shuffle(sorted);
  return { kind: 'order' as const, items, correct: sorted.map((item) => items.indexOf(item)) };
}

/** Élément d'une liste dont la taille est connue. */
export function nth<T>(list: readonly T[], index: number): T {
  const item = list[index];
  if (item === undefined) throw new RangeError(`Élément ${index} absent`);
  return item;
}
