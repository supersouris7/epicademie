import { PROGRAMME, type Fait } from './donnees.ts';

/**
 * Faits du chapitre « Concevoir et modéliser » (technologie 4e). Chaque fait cite son identifiant de source
 * (registre `sources.ts`) et la citation exacte. Les objets, mesures et résultats d'essais des exercices sont des
 * situations inventées pour l'exercice : ils ne sont pas des faits.
 */
const fait = (id: string, source: string, citation: string): Fait => ({ id, source, citation });

export const FAITS_CONCEPTION: readonly Fait[] = [
  // ——— Programme : repères de la classe de 4e ———
  fait(
    'prototyper-4e',
    PROGRAMME,
    'Proposer et fabriquer une solution pour ajouter une nouvelle fonction à un OST (croquis, schéma, graphique, algorithme, modélisation)',
  ),
  fait(
    'modes-representation',
    PROGRAMME,
    'les modes de représentation : croquis, schéma, graphique, algorithme, modélisation',
  ),
  fait('modifier-forme-4e', PROGRAMME, 'Modifier une forme à l’aide d’une modélisation'),
  fait('produire-forme', PROGRAMME, 'Choisir les moyens et produire la forme voulue'),
  fait('forme-procede-4e', PROGRAMME, 'Mettre en relation la forme d’une pièce avec le procédé de réalisation'),
  fait('comparer-materiaux-4e', PROGRAMME, 'Comparer différents matériaux pour choisir le plus adapté'),
  fait(
    'procedes',
    PROGRAMME,
    'Les procédés d’obtention de pièce (ajout et enlèvement de matière), de mise en forme (pliage, thermoformage) et d’assemblage (fixe et démontable)',
  ),
  fait('moyens', PROGRAMME, 'découpe au laser, centre d’usinage, fabrication additive (imprimante 3D)'),
  fait('sollicitations', PROGRAMME, 'Les modes de sollicitation des matériaux (flexion, torsion)'),
  fait('conductibilites', PROGRAMME, 'Les conductibilités électrique et thermique'),
  fait('recyclage', PROGRAMME, 'la disponibilité, la valorisation, le recyclage des matériaux'),
  fait(
    'contraintes-4e',
    PROGRAMME,
    'Repérer et expliquer les contraintes, exigences prises en compte (sécurité, incidences environnementales, formes et fonctions, ergonomie, qualité, fiabilité) pour répondre aux attentes des utilisateurs',
  ),
  fait(
    'contraintes-connaissances',
    PROGRAMME,
    'prise en compte des exigences issues des normes ou d’un cahier des charges, labels et certifications ; l’ergonomie liée à l’usage',
  ),
  // ——— Représentations ———
  fait(
    'croquis-main-levee',
    'cnrtl-croquis',
    'Dessin préliminaire, fait à main levée (d’un plan, d’un détail d’architecture, d’une machine, etc.)',
  ),
  fait('croquis-cote', 'cnrtl-croquis', 'Ce dessin portant l’indication des dimensions de l’objet représenté.'),
  fait(
    'schema-constituants',
    'cnrtl-schema',
    'Cette représentation des constituants fondamentaux d’un objet complexe, incluant les relations fonctionnelles existant entre ces constituants.',
  ),
  fait(
    'graphique-def',
    'cnrtl-graphique',
    'Représentation symbolique ou à coordonnées cartésiennes d’un phénomène statique ou en mouvement observé en fonction d’un autre paramètre',
  ),
  fait('algorithme-ordre', 'academie-algorithme', 'en appliquant dans un ordre précis une suite finie de règles'),
  // ——— Dimensions ———
  fait(
    'cote-def',
    'cnrtl-cote',
    'Indication de dimension inscrite sur un plan, un croquis, une coupe, permettant d’exécuter un ouvrage à partir de ce plan.',
  ),
  fait(
    'diametre-def',
    'academie-diametre',
    'Segment de droite qui unit deux points de la circonférence d’un cercle en passant par le centre.',
  ),
  fait(
    'reglet-def',
    'academie-reglet',
    'Nom donné à divers types de règles servant à effectuer des mesures, des relevés, des tracés',
  ),
  // ——— Procédés ———
  fait(
    'thermoformage',
    'cnrtl-thermoformage',
    'Technique qui permet la réalisation de formes d’un matériau par chauffage.',
  ),
  fait('pliage', 'cnrtl-pliage', 'Action de plier quelque chose; résultat de cette action.'),
  fait('usinage', 'cnrtl-usinage', 'façonnage d’une pièce brute pour l’amener à sa forme définitive'),
  fait('percage', 'cnrtl-percage', 'Action de percer des trous dans une matière'),
  // ——— Propriétés des matériaux ———
  fait(
    'flexion-def',
    'cnrtl-flexion',
    'Déformation élastique que subit un solide quand on lui applique une force perpendiculairement à sa longueur.',
  ),
  fait(
    'torsion-def',
    'cnrtl-torsion',
    'Action de déformer un corps par une rotation s’exerçant dans le sens transversal',
  ),
  fait(
    'conducteur-def',
    'academie-conducteur',
    'Susceptible d’être parcouru par le courant électrique ou de transférer la chaleur.',
  ),
  fait(
    'isolant-def',
    'cnrtl-isolant',
    'Corps, matériau qui s’oppose au passage du courant électrique, de la chaleur ou des vibrations sonores',
  ),
  // ——— Contraintes ———
  fait('securite-def', 'cnrtl-securite', 'entraîne l’absence de dangers pour les personnes'),
  fait(
    'ergonomie-def',
    'academie-ergonomie',
    'la mise au point des équipements et des matériels les mieux adaptés à la personne qui travaille',
  ),
  fait(
    'fiabilite-def',
    'academie-fiabilite',
    'Capacité d’un appareil, d’un dispositif, à accomplir sa fonction sans défaillance, dans les conditions requises d’utilisation, et pendant une durée déterminée.',
  ),
];
