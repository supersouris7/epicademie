import { choice, type Option } from '../../build.ts';
import { gcd } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft, Rich, Sens, Skill } from '../../types.ts';
import { N } from './complements-outils.ts';

/* Lot ma-4e-n01 (relatifs, multiplication et division ; rationnels) : outils communs aux notions à 5 niveaux. */

export { sens } from './complements-outils.ts';

type Generate = (rng: Rng, level: Level) => QuestionDraft;

/** Notion reprise du lot : 5 niveaux, `version` 2 (énoncés et réponses changés). */
export const notion = (
  id: string,
  title: string,
  objective: string,
  memo: readonly Rich[],
  phrases: readonly Sens[],
  generate: Generate,
): Skill => ({ ...N(id, title, objective, memo, phrases, generate, true), version: 2 });

/** QCM dont toutes les propositions sont distinctes : on retire jusqu'à obtenir `size` propositions différentes. */
export function qcm<T extends { readonly good: Rich; readonly wrong: readonly Option[] }>(
  rng: Rng,
  size: number,
  draw: () => T,
) {
  for (let i = 0; i < 300; i++) {
    const data = draw();
    const labels = [data.good, ...data.wrong.map((w) => w.label)];
    if (new Set(labels).size === size) return { data, ...choice(rng, data.good, data.wrong) };
  }
  throw new RangeError('Impossible de tirer un QCM à propositions distinctes');
}

/** Fraction propre irréductible a/b (1 ≤ a < b ≤ maxDen). */
export function properFrac(rng: Rng, maxDen: number): readonly [number, number] {
  for (;;) {
    const b = rng.int(2, maxDen);
    const a = rng.int(1, b - 1);
    if (gcd(a, b) === 1) return [a, b];
  }
}
