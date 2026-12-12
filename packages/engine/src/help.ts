/**
 * Règle d'aide unique (ticket #252, décision client du 09/12/2026, ADR 0072) : l'aide a un coût
 * visible, plafonné, et c'est le serveur qui compte les aides (jamais le client).
 *
 * - Entraînement : 3 indices gratuits par série, 1 seul par question. Chaque indice coûte 50 %
 *   d'XP sur la question (arrondi) ; pas de combo ni de bonus de vitesse. Une série sans aucun
 *   indice gagne le bonus « Série autonome » (+5 XP).
 * - Mode Histoire : 3 indices gratuits par combat (−30 % d'XP chacun) ; au-delà, l'objet Indice
 *   est requis et donne l'indice renforcé sans perte d'XP.
 * - Épreuve / défis / évaluation / duels : aucune aide (rejetée par le serveur, 409).
 *
 * Une question est « aidée » quand un indice a été demandé avant d'y répondre (décision #142 :
 * l'indice automatique du 2e essai après une erreur n'est PAS compté comme aidé). Coffre et
 * médaille d'Or exigent au plus 1 question aidée sur la série ; le Diamant exige zéro aide, et
 * une question trouvée au 2e essai ne compte pas pour le coffre.
 */

/** Entraînement : indices gratuits par série. */
export const HINTS_PER_SERIES = 3;
/** Entraînement : un seul indice par question. */
export const HINTS_PER_QUESTION = 1;
/** Combats : l'indice renforcé (objet Indice) est le 2e indice d'une question. */
export const MAX_HINTS_PER_QUESTION = 2;
/** Chaque indice coûte 50 % de l'XP de la question (arrondi). */
export const HINT_XP_RATIO = 0.5;
/** Questions aidées au plus pour la médaille d'Or et le coffre. */
export const MAX_AIDED_QUESTIONS = 1;
/** Bonus « Série autonome » : série terminée sans aucun indice. */
export const AUTONOMOUS_BONUS_XP = 5;
/** Mode Histoire : indices gratuits par combat. */
export const FREE_HINTS_PER_BATTLE = 3;
/** Chaque indice gratuit d'un combat coûte 30 % d'XP (−30 %). */
export const FREE_HINT_XP_RATIO = 0.7;

/** Quota de la série épuisé (tonalité positive). */
export const NO_HINTS_LEFT = 'Tu as utilisé tes 3 indices, tu peux y arriver !';
/** Combat : quota gratuit épuisé, il faut un objet Indice. */
export const NO_FREE_HINT_LEFT = 'Plus d’indice gratuit ce combat : utilise un objet Indice équipé.';

/**
 * Une série donne droit à son coffre si au plus 1 question aidée et aucune trouvée au 2e essai
 * (une question rattrapée compte pour la progression, pas pour le coffre).
 */
export const seriesChestEligible = (aided: number, retried: number): boolean =>
  aided <= MAX_AIDED_QUESTIONS && retried === 0;
