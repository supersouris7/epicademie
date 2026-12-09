import type { Question } from '@epicademie/content';

/** Longueur maximale d'une réponse écrite (schéma serveur : 80). */
export const MAX_TEXT = 80;

/** Touche du pavé en plus des chiffres : virgule, point décimal, « : » ou « h » des heures. */
export type Separator = ',' | '.' | ':' | 'h';

/** Nombre écrit en chiffres, groupes séparés par des espaces et partie décimale permis. */
const DIGITS = /^\d+(\s\d+)*([.,]\d+)?$/;

/**
 * Saisie d'une réponse écrite, d'après sa forme de référence (la première acceptée) : si elle est en
 * chiffres (nombre, année, heure), le pavé numérique avec la touche utile ; sinon `null`, le clavier
 * de l'appareil.
 */
export function padSeparator(accepted: readonly string[]): Separator | null {
  const reference = accepted[0] ?? '';
  if (/^\d{1,2}\s?h\s?\d{2}$/.test(reference)) return 'h';
  if (/^\d{1,2}:\d{2}$/.test(reference)) return ':';
  if (!DIGITS.test(reference)) return null;
  return reference.includes('.') ? '.' : ',';
}

/** Réponse saisie au pavé de l'application (repliable sur téléphone) : nombre, fraction ou texte en chiffres. */
export const usesPad = (a: Question['answer']) =>
  a.kind === 'number' || a.kind === 'fraction' || (a.kind === 'text' && padSeparator(a.accepted) !== null);
