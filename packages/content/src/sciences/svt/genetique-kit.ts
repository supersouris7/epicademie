import { num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Rich } from '../../types.ts';
import { guide } from './action-kit.ts';
import { qcm } from './kit.ts';
import {
  associer,
  choisir,
  completer,
  ecrire,
  ranger,
  surDocument,
  type Erreurs,
  type Modele,
} from './nutrition-kit.ts';
import { variantes } from './terre-kit.ts';

// ——— Outils des notions du chapitre « Génétique » (3e) : explications guidées en trois bulles ———

export { generer, type Modele } from './nutrition-kit.ts';

/** QCM guidé : `regarde` dit où chercher, `pourquoi` commence par un verbe d'action. */
export const qcmG = (
  ...[prompt, bonne, fausses, indice, pourquoi, regarde]: readonly [Rich, Rich, Erreurs, Rich, Rich, string]
): Modele => guide(choisir(prompt, bonne, fausses, indice, pourquoi), regarde);

/** Réponse écrite guidée. */
export const saisieG = (
  ...[prompt, accepted, erreurs, indice, pourquoi, regarde]: readonly [
    Rich,
    readonly string[],
    Erreurs,
    Rich,
    Rich,
    string,
  ]
): Modele => guide(ecrire(prompt, accepted, erreurs, indice, pourquoi), regarde);

/** Texte à trous guidé. */
export const trousG = (
  ...[prompt, parts, trous, indice, pourquoi, regarde]: readonly [
    Rich,
    readonly string[],
    readonly (readonly string[])[],
    Rich,
    Rich,
    string,
  ]
): Modele => guide(completer(prompt, parts, trous, indice, pourquoi), regarde);

/** Association guidée. */
export const lierG = (
  prompt: Rich,
  paires: readonly (readonly [Rich, Rich])[],
  indice: Rich,
  pourquoi: Rich,
  regarde: string,
): Modele => guide(associer(prompt, paires, indice, pourquoi), regarde);

/** Remise en ordre guidée. */
export const ordreG = (prompt: Rich, enOrdre: readonly Rich[], indice: Rich, pourquoi: Rich, regarde: string): Modele =>
  guide(ranger(prompt, enOrdre, indice, pourquoi), regarde);

/** Article défini et indéfini de chaque nom attendu en réponse (genre correct, élision comprise). */
const ARTICLES: Readonly<Record<string, readonly [string, string]>> = {
  noyau: ['le ', 'un '],
  cytoplasme: ['le ', 'un '],
  cellule: ['la ', 'une '],
  chromosome: ['le ', 'un '],
  gène: ['le ', 'un '],
  mutation: ['la ', 'une '],
  hérédité: ['l’', 'une '],
  allèle: ['l’', 'un '],
  caryotype: ['le ', 'un '],
  biodiversité: ['la ', 'une '],
  'sélection naturelle': ['la ', 'une '],
  hasard: ['le ', 'un '],
  fossile: ['le ', 'un '],
  extinction: ['l’', 'une '],
  espèce: ['l’', 'une '],
  population: ['la ', 'une '],
  parenté: ['la ', 'une '],
  ancêtre: ['l’', 'un '],
  'ancêtre commun': ['l’', 'un '],
  paléontologie: ['la ', 'une '],
  climat: ['le ', 'un '],
  météo: ['la ', 'une '],
  'effet de serre': ['l’', 'un '],
  méthane: ['le ', 'un '],
  'dioxyde de carbone': ['le ', 'un '],
  atténuation: ['l’', 'une '],
  adaptation: ['l’', 'une '],
  gisement: ['le ', 'un '],
  surexploitation: ['la ', 'une '],
  recyclage: ['le ', 'un '],
  agriculture: ['l’', 'une '],
  géothermie: ['la ', 'une '],
  microbiote: ['le ', 'un '],
  pathogène: ['le ', 'un '],
  antigène: ['l’', 'un '],
  anticorps: ['l’', 'un '],
  phagocytose: ['la ', 'une '],
  vaccination: ['la ', 'une '],
  rappel: ['le ', 'un '],
  antibiotique: ['l’', 'un '],
  antiseptique: ['l’', 'un '],
  résistance: ['la ', 'une '],
  sélection: ['la ', 'une '],
  vaccin: ['le ', 'un '],
};

/** Nom attendu en réponse : seul, avec son article (genre juste), au pluriel avec « les » ou « des » ; accents facultatifs. */
export const mot = (singulier: string, pluriel?: string): string[] => {
  const [defini, indefini] = ARTICLES[singulier] ?? ['', ''];
  const formes = [singulier, `${defini}${singulier}`, ...(indefini ? [`${indefini}${singulier}`] : [])];
  if (pluriel) formes.push(pluriel, `les ${pluriel}`, `des ${pluriel}`);
  return [...new Set(formes.flatMap((f) => variantes(f)))];
};

/** Réponse en nombre : la saisie accepte le chiffre ; erreurs typiques chiffrées et expliquées. */
export const nombre = (
  ...[prompt, valeur, erreurs, indice, pourquoi, calcul, regarde]: readonly [
    Rich,
    number,
    readonly (readonly [number, Rich])[],
    Rich,
    Rich,
    string,
    string,
  ]
): QuestionDraft => ({
  prompt,
  answer: num(valeur),
  traps: traps(r(valeur), erreurs),
  hint: indice,
  steps: [regarde, pourquoi, `Calcule : ${calcul} = **${valeur}**.`],
  targetSeconds: 50,
});

/** QCM sur un document écrit pour l'exercice : la dernière bulle donne la réponse à retenir. */
export const qcmDoc = (
  rng: Rng,
  titre: string,
  lignes: readonly string[],
  q: {
    readonly prompt: Rich;
    readonly bonne: Rich;
    readonly fausses: Erreurs;
    readonly indice: Rich;
    readonly pourquoi: Rich;
    readonly regarde: string;
  },
): QuestionDraft => {
  const base = qcm(
    rng,
    { prompt: q.prompt, bonne: q.bonne, fausses: q.fausses, indice: q.indice, explication: [q.regarde, q.pourquoi] },
    60,
  );
  return surDocument(titre, lignes, {
    ...base,
    steps: [q.regarde, q.pourquoi, `Retiens : **${q.bonne}**.`],
  });
};

/** Ajoute un document à une question déjà construite (explication guidée comprise). */
export const surDoc =
  (titre: string, lignes: readonly string[], modele: Modele): Modele =>
  (rng) =>
    surDocument(titre, lignes, modele(rng));
