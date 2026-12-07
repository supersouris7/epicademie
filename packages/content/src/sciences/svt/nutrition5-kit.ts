import type { QuestionDraft, Rich } from '../../types.ts';
import * as base from './nutrition-kit.ts';
import type { Erreurs, Modele } from './nutrition-kit.ts';

// Questions du chapitre « Nutrition des êtres vivants » (5e) : des bulles guidées, la dernière donne la réponse en gras.

/** Les bulles qui précèdent la réponse. */
export type Guide = readonly [Rich, Rich];

const avec =
  (modele: Modele, etapes: readonly Rich[]): Modele =>
  (rng) => ({ ...modele(rng), steps: etapes });

export const choisir = (prompt: Rich, bonne: Rich, fausses: Erreurs, indice: Rich, guide: Guide): Modele =>
  avec(base.choisir(prompt, bonne, fausses, indice, ''), [...guide, `Retiens la réponse : **${bonne}**.`]);

export const ecrire = (
  prompt: Rich,
  accepted: readonly string[],
  erreurs: Erreurs,
  indice: Rich,
  guide: Guide,
): Modele =>
  avec(base.ecrire(prompt, accepted, erreurs, indice, ''), [...guide, `Écris la réponse : **${accepted[0] ?? ''}**.`]);

export const completer = (
  prompt: Rich,
  parts: readonly string[],
  trous: readonly (readonly string[])[],
  indice: Rich,
  guide: Guide,
): Modele =>
  avec(base.completer(prompt, parts, trous, indice, ''), [
    ...guide,
    `Écris dans l’ordre : **${trous.map((t) => t[0] ?? '').join(' ; ')}**.`,
  ]);

export const ranger = (prompt: Rich, enOrdre: readonly Rich[], indice: Rich, guide: Guide): Modele =>
  avec(base.ranger(prompt, enOrdre, indice, ''), [...guide, `Range ainsi : **${enOrdre.join(' → ')}**.`]);

/** Au-delà de 3 paires, la réponse tient en deux bulles. */
export const associer = (
  prompt: Rich,
  paires: readonly (readonly [Rich, Rich])[],
  indice: Rich,
  guide: Guide,
): Modele => {
  const liste = (p: typeof paires) => p.map(([a, b]) => `${a} → ${b}`).join(' ; ');
  const fin =
    paires.length > 3
      ? [`Relie d’abord : **${liste(paires.slice(0, 3))}**.`, `Termine avec : **${liste(paires.slice(3))}**.`]
      : [`Relie ainsi : **${liste(paires)}**.`];
  return avec(base.associer(prompt, paires, indice, ''), [...guide, ...fin]);
};

/** Calcul d’un écart sur un relevé, expliqué pas à pas. */
export const ecart = (prompt: Rich, grand: number, petit: number, indice: Rich, guide: Guide): QuestionDraft => ({
  ...base.ecart(prompt, grand, petit, indice, ''),
  steps: [...guide, `Calcule ${grand} − ${petit} : la réponse est **${grand - petit}**.`],
});
