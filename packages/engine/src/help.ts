/**
 * Règles des aides (docs/adr/0043-aide-par-objet.md). L'aide passe par l'objet Indice, consommé par
 * le serveur. Une question est « aidée » quand un indice a été pris avant d'y répondre, ou quand elle
 * est rattrapée au 2e essai (docs/adr/0044).
 */

/** Indices par question : l'indice, puis l'indice renforcé. */
export const MAX_HINTS_PER_QUESTION = 2;
/** Questions aidées au plus pour la médaille d'or. */
export const MAX_AIDED_QUESTIONS = 1;

export const NO_HINT_ITEM = 'Tu n’as plus d’Indice.';
