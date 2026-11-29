/**
 * Faits du chapitre « Constitution de la matière » (3e). Chaque fait cite son identifiant de source (registre
 * `sources.ts`) et la citation exacte : programme du cycle 4 (physique-chimie), Dictionnaire de l’Académie française,
 * Trésor de la langue française informatisé (CNRTL), programmes du lycée (seconde, enseignement scientifique de
 * première) pour les énoncés qu’ils formulent. Les échantillons, leurs pH et les nombres de nucléons des exercices
 * sont des données de l’exercice, pas des faits à retenir.
 */
import { PROGRAMME, referencesDe, type Fait } from './donnees-matiere.ts';

const fait = (id: string, source: string, citation: string): Fait => ({ id, source, citation });
const prog = (id: string, citation: string) => fait(id, PROGRAMME, citation);

// ——— Éléments des exercices (symbole et numéro atomique cités article par article) ———

export interface Element {
  readonly symbole: string;
  readonly nom: string;
  /** « d’hydrogène », « de sodium »… */
  readonly de: string;
  /** « de l’hydrogène », « du sodium »… */
  readonly du: string;
  /** Numéro atomique : nombre de protons. */
  readonly z: number;
  /** Nombre de nucléons du noyau étudié dans les exercices (donnée de l’exercice). */
  readonly a: number;
  /** Mot de l’article du Dictionnaire de l’Académie française (`academie-<article>`). */
  readonly article: string;
}

const element = (symbole: string, nom: string, z: number, a: number, article: string): Element => ({
  symbole,
  nom,
  de: /^[aeiouyhé]/.test(nom) ? `d’${nom}` : `de ${nom}`,
  du: /^[aeiouyhé]/.test(nom) ? `de l’${nom}` : `du ${nom}`,
  z,
  a,
  article,
});

export const ELEMENTS_3E: readonly Element[] = [
  element('H', 'hydrogène', 1, 1, 'hydrogene'),
  element('He', 'hélium', 2, 4, 'helium'),
  element('Li', 'lithium', 3, 7, 'lithium'),
  element('C', 'carbone', 6, 12, 'carbone'),
  element('N', 'azote', 7, 14, 'azote'),
  element('O', 'oxygène', 8, 16, 'oxygene'),
  element('F', 'fluor', 9, 19, 'fluor'),
  element('Ne', 'néon', 10, 20, 'neon'),
  element('Na', 'sodium', 11, 23, 'sodium'),
  element('Mg', 'magnésium', 12, 24, 'magnesium'),
  element('Al', 'aluminium', 13, 27, 'aluminium'),
  element('Si', 'silicium', 14, 28, 'silicium'),
  element('P', 'phosphore', 15, 31, 'phosphore'),
  element('Cl', 'chlore', 17, 35, 'chlore'),
  element('Ar', 'argon', 18, 40, 'argon'),
  element('K', 'potassium', 19, 39, 'potassium'),
  element('Ca', 'calcium', 20, 40, 'calcium'),
  element('Fe', 'fer', 26, 56, 'fer'),
  element('Cu', 'cuivre', 29, 63, 'cuivre'),
];

export const elementDe = (symbole: string): Element => {
  const e = ELEMENTS_3E.find((x) => x.symbole === symbole);
  if (!e) throw new Error(`Élément inconnu : ${symbole}`);
  return e;
};

/** Symbole et numéro atomique : le début exact de la parenthèse de chaque article. */
const symboles: readonly Fait[] = ELEMENTS_3E.map((e) =>
  fait(`element-${e.symbole}`, `academie-${e.article}`, `symb. ${e.symbole} ; n° at. ${e.z}`),
);

export const FAITS: readonly Fait[] = [
  ...symboles,
  // Structure de l’atome.
  prog(
    'constituants-programme',
    'Constituants de l’atome, structure interne d’un noyau atomique (nucléons : protons, neutrons), électrons.',
  ),
  fait(
    'atome-composition',
    'academie-atome',
    'Particule composée d’un noyau formé de protons chargés positivement et de neutrons, entouré d’un nuage d’électrons à charges négatives.',
  ),
  fait('atome-neutre', 'academie-atome', 'L’atome est électriquement neutre.'),
  fait(
    'neutralite-nombres',
    'cnrtl-neutre',
    'l’ensemble de l’atome est neutre, car le nombre de protons est le même que celui des électrons périphériques',
  ),
  fait(
    'noyau',
    'academie-noyau',
    'Le noyau d’un atome, la partie centrale d’un atome, formée de protons et de neutrons. Le noyau constitue l’essentiel de la masse d’un atome.',
  ),
  fait('nucleon', 'academie-nucleon', 'Chacun des deux éléments, proton ou neutron, constituant le noyau de l’atome.'),
  fait('numero-atomique', 'academie-proton', 'Le nombre de protons d’un atome est indiqué par le numéro atomique.'),
  fait('proton-charge', 'academie-proton', 'possède une charge électrique positive'),
  fait('neutron-charge', 'academie-neutron', 'est dépourvue de charge électrique'),
  fait('electron-charge', 'academie-electron', 'particule de charge négative'),
  // Ions.
  prog('ions-programme', 'Notions de molécules, atomes, ions.'),
  fait(
    'ion',
    'academie-ion',
    'Atome ou molécule qui, ayant gagné ou perdu un ou plusieurs électrons, porte une charge électrique négative ou positive. Ions positifs ou cations. Ions négatifs ou anions.',
  ),
  fait('cation', 'academie-cation', 'Ion chargé d’électricité positive.'),
  fait('anion', 'academie-anion', 'Ion chargé négativement, par opposition à Cation.'),
  fait(
    'ions-formules',
    'seconde-pc-2019',
    'Nommer les ions : H+, Na+, K+, Ca2+, Mg2+, Cl-, F- ; écrire leur formule à partir de leur nom.',
  ),
  fait('ion-hydrogene', 'academie-hydrogene', 'Ion hydrogène, atome d’hydrogène qui a perdu son unique électron (H+).'),
  // pH, acides et bases.
  prog('ph-programme', 'Identifier le caractère acide ou basique d’une solution par mesure de pH.'),
  prog('ph-ions-programme', 'Associer le caractère acide ou basique à la présence d’ions H+ et OH-.'),
  prog('ions-h-oh', 'Ions H+ et OH-.'),
  fait(
    'ph-bornes',
    'cnrtl-basique',
    'ce nombre, cologarithme de la concentration en ions hydrogène, est compris entre 0 et 7 pour les solutions acides, entre 7 et 14 pour les solutions basiques et est égal à 7 pour l’eau qui est neutre.',
  ),
  fait(
    'ph-neutre',
    'cnrtl-ph',
    'le pH7 représentant le point neutre; les eaux de pH supérieur à 7 sont alcalines, et celles de pH inférieur à 7 sont acides',
  ),
  fait('neutre-chimie', 'cnrtl-neutre', 'Qui n’est ni acide ni basique.'),
  fait('acidite-concentration', 'cnrtl-acidite', 'Concentration d’un milieu en ions H+'),
  fait('ion-hydroxyde', 'academie-hydroxyde', 'formé d’un atome d’oxygène et d’un atome d’hydrogène'),
  // Éléments dans l’Univers.
  prog(
    'univers-programme',
    'Les éléments sur Terre et dans l’Univers (hydrogène, hélium, éléments lourds : oxygène, carbone, fer, silicium, terres rares…).',
  ),
  prog('meme-matiere', 'Comprendre que la matière observable est partout de même nature et obéit aux mêmes lois.'),
  fait(
    'abondance',
    'ensci-1re-2019',
    'La matière connue de l’Univers est formée principalement d’hydrogène et d’hélium alors que la Terre est surtout constituée d’oxygène, d’hydrogène, de fer, de silicium, de magnésium et les êtres vivants de carbone, hydrogène, oxygène et azote.',
  ),
  fait(
    'nucleosynthese',
    'ensci-1re-2019',
    'Les noyaux des atomes de la centaine d’éléments chimiques stables résultent de réactions nucléaires qui se produisent au sein des étoiles à partir de l’hydrogène initial.',
  ),
  fait('hydrogene-univers', 'academie-hydrogene', 'le plus abondant des éléments de l’univers'),
  fait('helium-etoiles', 'academie-helium', 'abondant dans l’atmosphère solaire et les étoiles'),
  fait('aluminium-croute', 'academie-aluminium', 'Le métal le plus abondant de la croûte terrestre'),
  fait('silicium-croute', 'academie-silicium', 'très présent dans la croûte terrestre sous la forme de composés'),
  fait(
    'terres-rares',
    'cnrtl-lanthanide',
    'Nom générique des éléments contenus dans les minerais dits « terres rares »',
  ),
];

export const references = referencesDe(FAITS);

export const citation = (id: string) => {
  const f = FAITS.find((x) => x.id === id);
  if (!f) throw new Error(`Fait inconnu : ${id}`);
  return { source: f.source, citation: f.citation };
};
