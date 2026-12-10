import { choice } from '../../build.ts';
import { eq, fmt, r, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Advice, Level, QuestionDraft, Rich, Sens, Skill } from '../../types.ts';
import { skill } from './relatifsOutils.ts';

/* Statistiques, probabilités, proportionnalité (programme de 5e) : outils communs du lot ma-5e-n07. */

type Generate = (rng: Rng, level: Level) => QuestionDraft;

/** Notion à 5 niveaux ; `advice` : conseil de Questy (calculatrice, brouillon) à la première question. */
export const notion = (
  id: string,
  title: string,
  objective: string,
  memo: readonly Rich[],
  why: Sens,
  generate: Generate,
  advice?: Advice,
): Skill => ({ ...skill(id, title, objective, memo, why, generate), ...(advice ? { advice } : {}) });

/** Répartit `total` éléments entre `parts` catégories, chacune en recevant au moins un. */
export function split(rng: Rng, total: number, parts: number): number[] {
  const counts = Array.from({ length: parts }, () => 1);
  for (let i = parts; i < total; i++) {
    const k = rng.int(0, parts - 1);
    counts[k] = (counts[k] ?? 0) + 1;
  }
  return counts;
}

/** Première lettre en majuscule. */
export const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Première lettre en minuscule (pour enchaîner une phrase après « Observe : »). */
export const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** QCM de nombres : jamais deux propositions de même valeur, ni égale à la bonne réponse. */
export function numberChoice(
  rng: Rng,
  correct: Rational | number,
  candidates: readonly (readonly [Rational | number, Rich])[],
  count: number,
) {
  const right = typeof correct === 'number' ? r(correct) : correct;
  const kept: { label: Rich; why: Rich; value: Rational }[] = [];
  for (const [v, why] of candidates) {
    const value = typeof v === 'number' ? r(v) : v;
    if (eq(value, right) || kept.some((k) => eq(k.value, value))) continue;
    if (kept.length < count - 1) kept.push({ label: fmt(value), why, value });
  }
  if (kept.length < count - 1) throw new Error(`Pas assez de propositions pour ${fmt(right)}`);
  return choice(
    rng,
    fmt(right),
    kept.map(({ label, why }) => ({ label, why })),
  );
}
