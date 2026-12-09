/** Barème d'XP et de pièces (voir docs/SPEC.md §7). */
export const XP_PER_CORRECT = 10;
export const XP_PER_VARIANT = 5;
/** Entraînement : question trouvée au 2e essai. */
export const XP_PER_CAUGHT_UP = 5;
export const MAX_SPEED_BONUS = 5;
export const PERFECT_BONUS = 20;

export function comboMultiplier(streak: number): number {
  if (streak >= 10) return 2;
  if (streak >= 5) return 1.5;
  return 1;
}

/**
 * Défis : le combo d'XP est plafonné à ×1,5 (décision du 09/12/2026, docs/adr/0019) ; le combo de
 * points du score reste à ×5 (`comboOf`, defi.ts).
 */
export const DEFI_XP_COMBO_CAP = 1.5;

export function defiComboMultiplier(streak: number): number {
  return Math.min(comboMultiplier(streak), DEFI_XP_COMBO_CAP);
}

/** Bonus de vitesse : plein bonus sous la moitié du temps cible, nul au-delà du temps cible. */
export function speedBonus(durationMs: number, targetSeconds: number): number {
  const t = durationMs / 1000;
  if (t <= targetSeconds / 2) return MAX_SPEED_BONUS;
  if (t >= targetSeconds) return 0;
  return Math.round(MAX_SPEED_BONUS * (1 - (t - targetSeconds / 2) / (targetSeconds / 2)));
}

export interface AnswerXpInput {
  readonly correct: boolean;
  readonly variant: boolean;
  readonly durationMs: number;
  readonly targetSeconds: number;
  /** Nombre de bonnes réponses consécutives, celle-ci comprise. */
  readonly streak: number;
}

export function xpForAnswer(a: AnswerXpInput): number {
  if (!a.correct) return 0;
  if (a.variant) return XP_PER_VARIANT;
  return Math.round((XP_PER_CORRECT + speedBonus(a.durationMs, a.targetSeconds)) * comboMultiplier(a.streak));
}

/** Défi : comme `xpForAnswer`, mais avec le combo d'XP plafonné à `DEFI_XP_COMBO_CAP`. */
export function defiXpForAnswer(a: AnswerXpInput): number {
  if (!a.correct) return 0;
  if (a.variant) return XP_PER_VARIANT;
  return Math.round((XP_PER_CORRECT + speedBonus(a.durationMs, a.targetSeconds)) * defiComboMultiplier(a.streak));
}

/**
 * Entraînement (docs/adr/0044) : 10 par question trouvée du premier coup (avec ou sans Indice),
 * 5 rattrapée au 2e essai ; ni vitesse ni série. Bonus de sans-faute à part (`PERFECT_BONUS`).
 */
export function trainingXp(a: {
  readonly correct: boolean;
  readonly variant: boolean;
  readonly attempt: 1 | 2;
}): number {
  if (!a.correct) return 0;
  if (a.attempt === 2) return XP_PER_CAUGHT_UP;
  return a.variant ? XP_PER_VARIANT : XP_PER_CORRECT;
}

/** Pièces tirées de l'XP : combats, défis et évaluation (pas l'Entraînement, payé en coffres). */
export const coinsForXp = (xp: number) => Math.floor(xp / 10);
