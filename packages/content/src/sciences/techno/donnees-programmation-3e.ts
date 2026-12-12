import { PROGRAMME, type Fait } from './donnees.ts';

/**
 * Faits du chapitre « Programmation » (technologie 3e). Chaque fait cite son identifiant de source (registre
 * `sources.ts`) et la citation exacte du texte officiel. Les objets, valeurs, seuils et journaux des exercices sont
 * des situations inventées pour l'exercice : ils ne sont pas des faits.
 */
const MATHS = 'maths-cycle4-2026';
const fait = (id: string, source: string, citation: string): Fait => ({ id, source, citation });

export const FAITS_PROGRAMMATION_3E: readonly Fait[] = [
  // ——— Programme de technologie : connaissances d'algorithmique et de programmation ———
  fait(
    'programme-3e-fonctionnalite',
    PROGRAMME,
    'Ils déterminent les données et conçoivent l’algorithme associé à une nouvelle fonctionnalité d’un objet ou d’un système technique, puis le programment et le testent.',
  ),
  fait(
    'programme-affectation-variable',
    PROGRAMME,
    'instruction d’affectation, variable (type mot, nombre et booléen)',
  ),
  fait('programme-operateurs', PROGRAMME, 'opérateurs arithmétiques et logiques (ET, OU, NON)'),
  fait('programme-conditionnelle', PROGRAMME, 'instruction conditionnelle'),
  fait('programme-iteratives', PROGRAMME, 'instructions itératives'),
  fait(
    'programme-listes',
    PROGRAMME,
    'structure de données « listes » afin de stocker des données issues du programme pour les parcourir et les traiter',
  ),
  fait('programme-sequence-bloc', PROGRAMME, 'séquences (bloc) d’instructions'),
  fait('programme-evenement', PROGRAMME, 'déclenchement d’une séquence d’instructions par un événement'),
  fait(
    'programme-entrees-sorties',
    PROGRAMME,
    'entrées ou sorties d’un programme (données issues par exemple de capteurs IHM et sorties pouvant être en lien avec un actionneur, fichiers)',
  ),
  // ——— Programme de mathématiques de 3e : pensée informatique ———
  fait('maths-variables', MATHS, 'Approfondir la notion de variables.'),
  fait('maths-conditions-composees', MATHS, 'Utiliser des conditions composées.'),
  fait('maths-boucle-conditionnelle', MATHS, 'Utiliser une boucle conditionnelle.'),
  // ——— Définitions ———
  fait(
    'boucle-def',
    'academie-boucle',
    'Ensemble d’instructions d’un programme dont l’exécution est répétée jusqu’à ce qu’une condition, permettant de passer à la suite de ce programme, se trouve réalisée.',
  ),
  fait(
    'evenement-survient',
    'academie-evenement',
    'Ce qui survient, ce qui arrive, en un temps et en un lieu déterminés.',
  ),
];
