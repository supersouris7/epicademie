/**
 * Faits du chapitre « Gravitation et poids » (3e). Chaque fait cite son identifiant de source (registre
 * `sources.ts`) et la citation exacte : programme du cycle 4 (physique-chimie) et Dictionnaire de l’Académie
 * française (articles « masse », « attraction », « orbite », « planète »). Les faits du chapitre 4e « Mouvement et
 * interactions » (poids, newton, dynamomètre, équilibre, action à distance…) sont repris tels quels. Les valeurs de g,
 * les masses, les forces et les vitesses des exercices sont des données de l’exercice (annoncées dans l’énoncé),
 * pas des faits à retenir.
 */
import { FAITS_INTERACTIONS } from './donnees-interactions.ts';
import { PROGRAMME, referencesDe, type Fait } from './donnees-matiere.ts';

const fait = (id: string, source: string, citation: string): Fait => ({ id, source, citation });
const prog = (id: string, citation: string) => fait(id, PROGRAMME, citation);

export const FAITS_GRAVITATION: readonly Fait[] = [
  // Poids et masse.
  prog('pesanteur-programme', 'Force de pesanteur et son expression P=mg.'),
  prog('poids-masse-programme', 'Pesanteur sur Terre et sur la Lune, différence entre poids et masse (unités).'),
  prog(
    'fin-cycle',
    'En fin de cycle 4, un élève sait exploiter l’expression de la force de gravitation universelle quand son expression lui est donnée et la relation P=mg tant au niveau expérimental que sur le plan formel.',
  ),
  fait('unite-masse', 'academie-masse', 'L’unité de masse du Système international est le kilogramme.'),
  fait('masse-definition', 'academie-masse', 'Quantité de matière d’un corps exprimée par une grandeur.'),
  fait('masse-poids', 'academie-masse', 'On confond généralement, dans le langage courant, masse et poids.'),
  fait(
    'poids-produit',
    'academie-masse',
    'Le poids d’un objet est le produit de la masse de cet objet par le champ de gravitation terrestre qui s’exerce sur lui.',
  ),
  // Gravitation.
  prog(
    'loi-gravitation',
    'Exploiter l’expression littérale scalaire de la loi de gravitation universelle, la loi étant fournie.',
  ),
  prog(
    'gravitation-interaction',
    'L’étude de la loi de gravitation est l’occasion d’aborder qualitativement la notion d’interaction.',
  ),
  fait(
    'attraction-mutuelle',
    'academie-attraction',
    'Attraction universelle ou newtonienne, action mutuelle que deux corps exercent l’un sur l’autre.',
  ),
  fait(
    'attraction-newton',
    'academie-attraction',
    'L’attraction de deux corps se traduit, selon Newton, par une force dirigée de l’un vers l’autre en raison directe de leur masse et en raison inverse du carré de la distance qui les sépare.',
  ),
  // Mouvement des planètes.
  prog(
    'planetes-modele',
    'Utiliser des animations des trajectoires des planètes, qu’on peut considérer dans un premier modèle simplifié comme circulaires et parcourues à vitesse constante.',
  ),
  prog('mouvements-circulaires', 'Mouvements rectilignes et circulaires.'),
  fait(
    'planete',
    'academie-planete',
    'Astre de masse importante et de forme presque sphérique, qui se meut autour du Soleil en traçant une orbite qu’il occupe seul.',
  ),
  fait(
    'planete-etymologie',
    'academie-planete',
    'Emprunté, par l’intermédiaire du latin planeta, du grec (astra) planêta, « (astres) vagabonds »',
  ),
  fait(
    'orbite',
    'academie-orbite',
    'Trajectoire décrite, sous l’action d’un champ de forces, par un corps céleste ou un satellite artificiel qui gravite autour d’une planète, d’une étoile.',
  ),
];

export const referencesGravitation = referencesDe([...FAITS_INTERACTIONS, ...FAITS_GRAVITATION]);

export const citationGravitation = (id: string) => {
  const f = [...FAITS_INTERACTIONS, ...FAITS_GRAVITATION].find((x) => x.id === id);
  if (!f) throw new Error(`Fait inconnu : ${id}`);
  return { source: f.source, citation: f.citation };
};
