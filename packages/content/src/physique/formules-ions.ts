/** Écriture des formules d’ions : affichage en exposant et variantes de frappe acceptées. */
export type Signe = '+' | '-';

const EXPOSANTS = ['⁰', '¹', '²', '³', '⁴'] as const;
const nombre = (charge: number) => (charge > 1 ? String(charge) : '');

/** « Ca²⁺ » (affichage) ou « Ca2+ » (frappe, `ascii`). */
export const formuleIon = (symbole: string, charge: number, signe: Signe, ascii = false): string =>
  ascii
    ? `${symbole}${nombre(charge)}${signe}`
    : `${symbole}${charge > 1 ? (EXPOSANTS[charge] ?? '') : ''}${signe === '+' ? '⁺' : '⁻'}`;

/** Touches ou caractères qui écrivent le signe : clavier, signe mathématique, tiret long, exposant. */
const SIGNES: Readonly<Record<Signe, readonly string[]>> = { '+': ['+', '⁺'], '-': ['-', '−', '–', '⁻'] };

/** Toutes les écritures justes : « Ca2+ », « Ca²⁺ », « Ca 2+ », « Ca^2+ »… La forme affichée vient en premier. */
export function formulesAcceptees(symbole: string, charge: number, signe: Signe): string[] {
  const chiffres = charge > 1 ? [String(charge), EXPOSANTS[charge] ?? ''] : [''];
  const formes = [symbole, `${symbole} `, `${symbole}^`].flatMap((debut) =>
    // Avec un nombre de charges, une espace avant le signe est tolérée (« Ca 2 + »).
    chiffres.flatMap((n) => SIGNES[signe].flatMap((s) => [`${debut}${n}${s}`, ...(n ? [`${debut}${n} ${s}`] : [])])),
  );
  return [...new Set([formuleIon(symbole, charge, signe), ...formes])];
}
