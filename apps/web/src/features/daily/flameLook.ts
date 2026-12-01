/** Allure de la flamme selon le nombre de jours joués. */

const DAYS = 7;

/** Taille (part de la taille maximale) et durée d'une ondulation, en secondes. */
export function flameLook(days: number) {
  const share = Math.min(DAYS, Math.max(0, days)) / DAYS;
  return { scale: 0.6 + 0.4 * share, period: 2 - share };
}
