/** Taille de la flamme selon le rang atteint dans le cycle de la série. */

const DAYS = 7;

/** Part de la taille maximale. */
export function flameScale(days: number) {
  const share = Math.min(DAYS, Math.max(0, days)) / DAYS;
  return 0.6 + 0.4 * share;
}
