import { PROGRAMME, type Fait } from './donnees.ts';

/**
 * Faits du chapitre « Objets communicants » (technologie 4e). Chaque fait cite son identifiant de source
 * (registre `sources.ts`) et la citation exacte. Les appareils, adresses, mesures et journaux des exercices sont des
 * situations inventées pour l'exercice : ils ne sont pas des faits.
 */
const fait = (id: string, source: string, citation: string): Fait => ({ id, source, citation });

export const FAITS_COMMUNICANTS: readonly Fait[] = [
  // ——— Programme : repères et connaissances de la classe de 4e ———
  fait('reseau-local-internet', PROGRAMME, 'Un réseau local, le réseau mondial (Internet)'),
  fait(
    'roles',
    PROGRAMME,
    'Le rôle d’un terminal, d’une carte réseau, des liaisons (filaires ou non filaires), d’un commutateur, d’un routeur, d’un serveur',
  ),
  fait(
    'problemes-communication',
    PROGRAMME,
    'Résoudre des problèmes pour assurer la communication entre les différents terminaux dans un réseau informatique',
  ),
  fait('adresse-ip-structure', PROGRAMME, 'Le rôle et la structure d’une adresse IP'),
  fait('adresse-ip-fixe', PROGRAMME, 'Paramétrer une adresse IP fixe pour ajouter un objet connecté à un réseau local'),
  fait(
    'identifier-terminaux',
    PROGRAMME,
    'Justifier la nécessité d’identifier les terminaux pour communiquer sur un réseau local',
  ),
  fait('interfacer-reseau', PROGRAMME, 'Interfacer un objet technique avec un réseau'),
  fait('programme-evenement', PROGRAMME, 'déclenchement d’une séquence d’instructions par un événement'),
  fait(
    'programme-entrees-sorties',
    PROGRAMME,
    'entrées ou sorties d’un programme (données issues par exemple de capteurs IHM et sorties pouvant être en lien avec un actionneur, fichiers)',
  ),
  fait(
    'programme-types',
    PROGRAMME,
    'objet / descripteur / collection (liste) / type (mot/chaîne de caractères, nombre et booléen) / données structurées',
  ),
  fait('programme-bit', PROGRAMME, 'le bit : élément minimum d’information, représentation par les symboles 0 et 1'),
  // ——— Définitions ———
  fait(
    'reseau-protocoles',
    'ue-reglement-801-2013',
    'une infrastructure de communication avec une typologie de liens, une architecture, comprenant des composants physiques, des principes organisationnels, des procédures de communication et des formats (protocoles) de communication',
  ),
  fait(
    'protocole-regles',
    'academie-protocole',
    'Ensemble des règles qui permettent à un utilisateur de se connecter à un réseau, ou à diverses parties de ce réseau de se connecter entre elles.',
  ),
  fait('routeur-reseaux', 'ue-reglement-801-2013', 'Les routeurs transmettent des paquets d’un réseau à l’autre'),
  fait(
    'commutateur-adresse',
    'ue-reglement-801-2013',
    'un dispositif de réseau dont la fonction première est de filtrer, transférer et distribuer des trames, sur la base de l’adresse de destination de chaque trame',
  ),
  fait('adresse-lieu', 'academie-adresse', 'Désignation du lieu où l’on peut joindre quelqu’un.'),
  fait(
    'evenement-survient',
    'academie-evenement',
    'Ce qui survient, ce qui arrive, en un temps et en un lieu déterminés.',
  ),
  fait(
    'donnee-information',
    'academie-donnee',
    'Représentation d’une information sous une forme conventionnelle adaptée à son exploitation.',
  ),
  fait(
    'programme-ihm',
    PROGRAMME,
    'Les composants d’une interface entre l’humain et la machine (IHM) : boutons, afficheurs, etc.',
  ),
];
