/**
 * Faits du chapitre « Énergie » (3e). Chaque fait cite son identifiant de source (registre `sources.ts`) et la
 * citation exacte : programme du cycle 4 (physique-chimie, BOEN n° 31 du 30 juillet 2020), Dictionnaire de
 * l’Académie française (9e édition, articles « énergie », « puissance », « joule ») et résumé de la brochure du
 * BIPM. Les faits du chapitre 5e « Énergie et circuits » (formes, chute, conversions) sont repris tels quels.
 * Les masses, vitesses, tensions, intensités, durées et bilans des exercices sont des données de l’exercice
 * (annoncées dans l’énoncé), pas des faits à retenir.
 */
import { FAITS_ENERGIE } from './donnees-energie.ts';
import { PROGRAMME, referencesDe, type Fait } from './donnees-matiere.ts';

const fait = (id: string, source: string, citation: string): Fait => ({ id, source, citation });
const prog = (id: string, citation: string) => fait(id, PROGRAMME, citation);

export const FAITS_ENERGIE_3E: readonly Fait[] = [
  // Énergie cinétique.
  prog('cinetique-relation', 'Énergies cinétique (relation Ec = ½ mv2)'),
  fait(
    'cinetique-definition',
    'academie-energie',
    'Énergie cinétique, que peut fournir un corps, un système en mouvement, du fait même de ce mouvement.',
  ),
  fait(
    'unite-energie',
    'academie-energie',
    'Dans le système international, l’unité de mesure de l’énergie est le joule.',
  ),
  fait(
    'joule',
    'academie-joule',
    'Unité de travail, d’énergie et de quantité de chaleur du système international (symb. J).',
  ),
  fait('unite-masse-si', 'bipm-si-resume', 'Le kilogramme, symbole kg, est l’unité de masse du SI.'),
  fait('unite-temps-si', 'bipm-si-resume', 'La seconde, symbole s, est l’unité de temps du SI.'),
  fait('heure-seconde', 'bipm-si-resume', '1 h = 3600 s'),
  // Conservation, transferts, bilan.
  prog('utiliser-conservation', 'Utiliser la conservation de l’énergie.'),
  prog('conservation-programme', 'Conservation de l’énergie.'),
  fait(
    'conservation-principe',
    'academie-energie',
    'Principe de conservation de l’énergie, principe selon lequel l’énergie totale d’un système isolé reste constante.',
  ),
  fait(
    'formes-energie',
    'academie-energie',
    'Les différentes formes d’énergie. Énergie mécanique, chimique, électrique, nucléaire.',
  ),
  prog('bilan', 'Établir un bilan énergétique pour un système simple.'),
  prog(
    'entrant-sortant',
    'Analyser une situation où, pour un système donné, les valeurs des transferts d’énergie entrant et sortant sont différentes.',
  ),
  prog(
    'differencier',
    'différencier transferts et conversions d’énergie et de souligner que toutes les formes d’énergie ne sont pas équivalentes ni également utilisables.',
  ),
  prog(
    'vocabulaire',
    'chaleur, production, pertes, consommation, gaspillage, économie d’énergie, stockage d’énergie, énergies dites renouvelables.',
  ),
  // Puissance et énergie électriques.
  prog('puissance-notion', 'Notion de puissance.'),
  prog('puissance-ui', 'Puissance électrique P= U.I.'),
  prog('relation-puissance', 'Utiliser la relation liant puissance, énergie et durée.'),
  prog('relation-e-p-t', 'Relation liant l’énergie, la puissance électrique et la durée.'),
  prog(
    'consommation',
    'Conduire un calcul de consommation d’énergie électrique relatif à une situation de la vie courante.',
  ),
  prog('economies', 'sensibiliser les élèves aux enjeux d’économies d’énergie (éclairage, chauffage…)'),
  prog(
    'appareils-vie',
    'Les exemples de circuits électriques privilégient les dispositifs rencontrés dans la vie courante : automobile, appareils portatifs, installations et appareils domestiques.',
  ),
  fait(
    'puissance-definition',
    'academie-puissance',
    'Quantité de travail accomplie ou d’énergie libérée par un système ou transférée d’un système à un autre, rapportée à une unité de temps.',
  ),
  fait(
    'unite-puissance',
    'academie-puissance',
    'L’unité de puissance du Système international est le watt, qui correspond à une énergie de un joule par seconde.',
  ),
];

const TOUS = [...FAITS_ENERGIE, ...FAITS_ENERGIE_3E];

export const referencesEnergie3e = referencesDe(TOUS);

export const citationEnergie3e = (id: string) => {
  const f = TOUS.find((x) => x.id === id);
  if (!f) throw new Error(`Fait inconnu : ${id}`);
  return { source: f.source, citation: f.citation };
};
