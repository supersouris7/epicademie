/** Bulles de réponse des associations et des rangements du chapitre « Usages du numérique » (courtes, en gras). */
const lier = (paires: readonly (readonly [string, string])[]) => paires.map(([a, b]) => `${a} → ${b}`).join(' ; ');

/** Association : une bulle jusqu'à 3 paires, deux au-delà. */
export const relie = (paires: readonly (readonly [string, string])[]): string[] =>
  paires.length <= 3
    ? [`Relie ainsi : **${lier(paires)}**.`]
    : [`Relie d’abord : **${lier(paires.slice(0, 3))}**.`, `Termine avec : **${lier(paires.slice(3))}**.`];
