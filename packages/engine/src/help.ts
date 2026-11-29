/**
 * Règles des aides (docs/adr/0041-indices-avec-cout.md). Le serveur compte et applique ; l'écran
 * les annonce. Une question est « aidée » quand un indice a été demandé avant d'y répondre.
 */

/** Indices à la demande par série d'entraînement. */
export const MAX_HINTS_PER_SERIES = 3;
/** Indices gratuits par combat du Mode Histoire (au-delà : l'objet Indice). */
export const MAX_BATTLE_HINTS = 3;
/** Questions aidées au plus pour garder le coffre et la médaille d'or. */
export const MAX_AIDED_QUESTIONS = 1;

export const NO_HINT_LEFT = 'Tu as utilisé tes 3 indices, tu peux y arriver !';
