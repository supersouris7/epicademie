import { fmt, type Rational } from '../rational.ts';

/** Outils communs aux notions du chapitre « Énergie » (3e). */

/** Écritures acceptées d’un résultat saisi : décimale à virgule ou à point, avec ou sans espace, avec ou sans unité. */
export const ecrituresNombre = (valeur: Rational | number, unite: string): string[] => {
  const groupe = fmt(valeur);
  const bases = [...new Set([groupe, groupe.replace(/\s/g, ''), groupe.replace(/\s/g, '').replace(',', '.')])];
  return bases.flatMap((b) => [b, `${b} ${unite}`, `${b}${unite}`]);
};
