/**
 * Faits du chapitre « Signaux pour communiquer » (3e). Chaque fait cite son identifiant de source (registre
 * `sources.ts`) et la citation exacte : programme du cycle 4 (physique-chimie, BOEN n° 31 du 30 juillet 2020),
 * Dictionnaire de l’Académie française, CNRTL, Inserm et ministère chargé de l’écologie. Les faits du chapitre
 * 4e « Signaux » (vitesses, fréquence, sons audibles, ultrasons, risques auditifs) sont repris tels quels.
 * Les durées, distances, fréquences, niveaux sonores et situations des exercices sont des données de l’exercice
 * (annoncées dans l’énoncé), pas des faits à retenir.
 */
import { FAITS_SIGNAUX } from './donnees-signaux.ts';
import { PROGRAMME, referencesDe, type Fait } from './donnees-matiere.ts';

const prog = (id: string, citation: string): Fait => ({ id, source: PROGRAMME, citation });

export const FAITS_SIGNAUX_3E: readonly Fait[] = [
  prog(
    'signal-information',
    'Comprendre que l’utilisation du son et de la lumière permet d’émettre, de transporter un signal donc une information.',
  ),
  prog(
    'binaire',
    'À la fin du cycle 3, les élèves savent identifier un signal lumineux ou sonore et lui associer une information simple binaire.',
  ),
  prog(
    'analogique',
    "Au cycle 4, il s'agit d'enrichir les notions en introduisant les signaux et les informations analogiques permettant d'en caractériser une plus grande variété.",
  ),
  prog('extraire', "l'exploitation d'un signal permet d'en extraire de l'information."),
  prog(
    'emetteurs',
    'Information et communication : signaux sonores (émetteurs et récepteurs sonores : micro, etc.), signaux lumineux, signaux électriques.',
  ),
  prog(
    'rayonnements',
    'Les élèves découvrent différents types de rayonnements (lumière visible, ondes radio, rayons X…)',
  ),
  prog('risque-gestion', 'Sécurité pour soi et pour autrui : risque et gestion du risque.'),
];

const TOUS = [...FAITS_SIGNAUX, ...FAITS_SIGNAUX_3E];

export const referencesSignaux3e = referencesDe(TOUS);

export const citationSignaux3e = (id: string) => {
  const f = TOUS.find((x) => x.id === id);
  if (!f) throw new Error(`Fait inconnu : ${id}`);
  return { source: f.source, citation: f.citation };
};
