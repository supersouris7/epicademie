import { choice } from '../../build.ts';
import { eq, r, rawFrac, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Rich } from '../../types.ts';

/* Fractions (programme de 5e) : outils communs aux notions du chapitre. */

/** Fraction écrite (numérateur, dénominateur), avant simplification. */
export type Frac = readonly [number, number];

export const show = ([n, d]: Frac): string => (d === 1 ? String(n) : rawFrac(n, d));
export const value = ([n, d]: Frac): Rational => r(n, d);

/** Fraction n/d non entière, d tiré dans `dens`, n entre 1 et `maxN` (par défaut 2d). */
export function randomFrac(rng: Rng, dens: readonly number[], maxN?: number): Frac {
  const d = rng.pick(dens);
  let n = rng.int(1, maxN ?? d * 2);
  while (n % d === 0) n = rng.int(1, maxN ?? d * 2);
  return [n, d];
}

/** Proposition d'un QCM : libellé, valeur (pour écarter les écritures égales) et explication. */
export type Candidate = readonly [label: Rich, value: Rational, why: Rich];

/**
 * QCM de nombres : jamais deux propositions de même valeur (sinon deux réponses justes).
 * `count` propositions au total ; il faut assez de candidats valables.
 */
export function pickChoice(rng: Rng, correct: Rich, right: Rational, candidates: readonly Candidate[], count: number) {
  const kept: Candidate[] = [];
  for (const c of candidates) {
    if (c[0] === correct || eq(c[1], right)) continue;
    if (kept.some((k) => k[0] === c[0] || eq(k[1], c[1]))) continue;
    if (kept.length < count - 1) kept.push(c);
  }
  if (kept.length < count - 1) throw new Error(`Pas assez de propositions pour ${correct}`);
  return choice(
    rng,
    correct,
    kept.map(([label, , why]) => ({ label, why })),
  );
}
