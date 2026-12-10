import { choice, type Option } from '../../build.ts';
import { dec, fmt, mul, r, toNumber, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { AnswerSpec, Skill } from '../../types.ts';
import { chapterOf, skillsOf } from '../kit.ts';

/** Outils communs aux chapitres de la 6e. */

/** Programme de 6e (cycle 3, BO n°16 du 17 avril 2025) : nombres, calcul, fractions, algèbre. */
export const S = skillsOf('6e');

export const C = chapterOf('6e');

/** Notion dont les énoncés ou les réponses ont changé (`Skill.version` 2). */
export const versionDeux = (skill: Skill): Skill => ({ ...skill, version: 2 });

/** Décimal dont le dernier chiffre n'est pas 0 (pour avoir vraiment `d` décimales). */
export function exactDecimal(rng: Rng, min: number, max: number, d: number): Rational {
  if (max <= min) throw new Error('exactDecimal : intervalle vide');
  for (;;) {
    const v = rng.int(min * 10 ** d, max * 10 ** d);
    if (v % 10 !== 0 || d === 0) return dec(v, d);
  }
}

/** Conversion d'une valeur entre deux unités d'une échelle de 10 en 10 (ou 100 en 100 : `step`). */
export function convert(x: Rational, fromIndex: number, toIndex: number, step = 10): Rational {
  const p = toIndex - fromIndex;
  return p >= 0 ? mul(x, r(step ** p)) : mul(x, r(1, step ** -p));
}

/** Notion portée à 5 niveaux (lots ma-6e-nXX) : énoncés modifiés (version 2), source du programme au registre. */
export const cinqNiveaux = (skill: Skill): Skill => ({
  ...skill,
  levels: 5,
  version: 2,
  lesson: { ...skill.lesson, sources: ['maths-cycle3-2025'] },
});

/** QCM à `count` propositions : la bonne, puis les premiers distracteurs distincts. */
export function qcm(rng: Rng, count: number, good: string, wrong: readonly (readonly [string, string])[]) {
  const picked: Option[] = [];
  for (const [label, why] of wrong) {
    if (picked.length < count - 1 && label !== good && !picked.some((o) => o.label === label)) {
      picked.push({ label, why });
    }
  }
  return choice(rng, good, picked);
}

/**
 * Remise en ordre : `sorted` est donné dans l’ordre juste, les éléments sont présentés mélangés. `list` les
 * reprend dans l’ordre présenté, pour l’énoncé (deux tirages différents n’ont alors jamais le même énoncé).
 */
export function ranger(rng: Rng, sorted: readonly string[]): { answer: AnswerSpec; list: string } {
  let items = rng.shuffle(sorted);
  if (items.every((x, i) => x === sorted[i])) items = [...items].reverse();
  return { answer: { kind: 'order', items, correct: sorted.map((x) => items.indexOf(x)) }, list: items.join(' ; ') };
}

/** Montant en euros : deux chiffres après la virgule dès qu’il y a des centimes. */
export const euros = (x: Rational): string => (x.d === 1 ? fmt(x) : toNumber(x).toFixed(2).replace('.', ','));

/** Propositions numériques d’un QCM : valeur et explication, écrites avec la même unité. */
export const valeurs = (list: readonly (readonly [Rational | number, string])[], unit = '') =>
  list.map(([v, why]) => [`${fmt(v)}${unit}`, why] as const);

/** Élément d’une liste, à un rang que le générateur sait valide. */
export function nth<T>(list: ArrayLike<T>, i: number): T {
  const v = list[i];
  if (v === undefined) throw new Error(`rang ${i} hors de la liste`);
  return v;
}
