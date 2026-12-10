import { PROGRAMME, type Fait } from './donnees.ts';

/**
 * Faits du chapitre « Réseaux et cybersécurité » (technologie 3e). Chaque fait cite son identifiant de source
 * (registre `sources.ts`) et la citation exacte du texte officiel. Les fichiers, tailles, débits, tables de routage,
 * messages et situations des exercices sont des situations inventées pour l'exercice : ils ne sont pas des faits.
 */
const fait = (id: string, source: string, citation: string): Fait => ({ id, source, citation });

export const FAITS_RESEAUX_3E: readonly Fait[] = [
  // ——— Programme de technologie : données et stockage ———
  fait('programme-3e-bit', PROGRAMME, 'le bit : élément minimum d’information, représentation par les symboles 0 et 1'),
  fait(
    'programme-3e-representation',
    PROGRAMME,
    'représentation des booléens, des mots (code ASCII étendu), des nombres entiers naturels',
  ),
  fait('programme-3e-unites', PROGRAMME, 'unité de quantité d’information : bit, octet et leurs multiples'),
  fait(
    'programme-3e-ordres-grandeur',
    PROGRAMME,
    'ordre de grandeur de la taille d’un fichier image, d’un fichier son, d’une vidéo',
  ),
  fait(
    'programme-3e-incidences',
    PROGRAMME,
    'incidences liées au stockage, au flux des données et aux réseaux d’information',
  ),
  fait('octet-def', 'academie-octet', 'Unité d’information composée de huit bits'),
  fait('bit-def', 'academie-bit', 'le bit est l’unité élémentaire d’information'),
  fait(
    'kilo-def',
    'academie-kilo',
    'Élément de composition qui, placé devant le nom d’une unité, multiplie celle-ci par mille.',
  ),
  fait('giga-def', 'academie-giga', 'Élément de composition signifiant Un milliard de fois'),
  fait('prefixes-si', 'bipm-prefixes-si', 'Multiples et sous-multiples décimaux des unités du SI'),
  // ——— Programme de technologie : Internet ———
  fait(
    'programme-3e-internet',
    PROGRAMME,
    'Identifier et représenter la circulation d’une information dans le réseau Internet',
  ),
  fait(
    'programme-3e-routage',
    PROGRAMME,
    'Justifier la nécessité d’un protocole de routage pour faire communiquer plusieurs réseaux',
  ),
  fait(
    'programme-3e-adresse-routage',
    PROGRAMME,
    'Le rôle et la structure d’une adresse IP, le rôle des tables de routage',
  ),
  fait('programme-3e-debit', PROGRAMME, 'Le débit et les ordres de grandeur associés'),
  fait('programme-3e-local-internet', PROGRAMME, 'Un réseau local, le réseau mondial (Internet)'),
  fait(
    'programme-3e-roles',
    PROGRAMME,
    'Le rôle d’un terminal, d’une carte réseau, des liaisons (filaires ou non filaires), d’un commutateur, d’un routeur, d’un serveur',
  ),
  fait('routeur-def', 'ue-reglement-801-2013', 'Les routeurs transmettent des paquets d’un réseau à l’autre'),
  fait(
    'commutateur-def',
    'ue-reglement-801-2013',
    'un dispositif de réseau dont la fonction première est de filtrer, transférer et distribuer des trames, sur la base de l’adresse de destination de chaque trame',
  ),
  fait(
    'serveur-def',
    'academie-serveur',
    'Matériel ou logiciel programmé pour accomplir une tâche spécifique en réponse à la demande que lui adresse un autre système informatique ou un utilisateur connecté à un réseau.',
  ),
  // ——— Programme de technologie : cybersécurité ———
  fait(
    'programme-3e-cybersecurite',
    PROGRAMME,
    'protection des données personnelles, traces numériques (témoins de connexion, géolocalisation), identification, authentification, respect de la propriété intellectuelle',
  ),
  fait(
    'programme-3e-regles',
    PROGRAMME,
    'Identifier des règles permettant de sécuriser un environnement numérique (bases de la cybersécurité) et des règles de respect de la propriété intellectuelle',
  ),
  fait(
    'cybersecurite-def',
    'ue-cybersecurite-2019-881',
    'les actions nécessaires pour protéger les réseaux et les systèmes d’information, les utilisateurs de ces systèmes et les autres personnes exposées aux cybermenaces',
  ),
  fait(
    'cyberhygiene',
    'ue-nis2-2022-2555',
    'les mises à jour logicielles et matérielles, les changements de mot de passe, la gestion de nouvelles installations, la restriction des comptes d’accès de niveau administrateur et la sauvegarde de données',
  ),
  fait(
    'hameconnage',
    'ue-nis2-2022-2555',
    'sensibiliser aux cybermenaces, au hameçonnage ou aux techniques d’ingénierie sociale',
  ),
  fait(
    'identification-def',
    'ue-eidas-910-2014',
    'le processus consistant à utiliser des données d’identification personnelle sous une forme électronique représentant de manière univoque une personne',
  ),
  fait(
    'authentification-def',
    'ue-eidas-910-2014',
    'un processus électronique qui permet de confirmer l’identification électronique d’une personne',
  ),
  fait(
    'donnee-personnelle-def',
    'rgpd-2016-679',
    'toute information se rapportant à une personne physique identifiée ou identifiable',
  ),
  fait(
    'donnee-personnelle-identifiants',
    'rgpd-2016-679',
    'un nom, un numéro d’identification, des données de localisation, un identifiant en ligne',
  ),
  fait(
    'temoins-consentement',
    'loi-informatique-libertes-82',
    'Ces accès ou inscriptions ne peuvent avoir lieu qu’à condition que l’abonné ou la personne utilisatrice ait exprimé, après avoir reçu cette information, son consentement',
  ),
  fait(
    'acces-frauduleux',
    'code-penal-323-1',
    'Le fait d’accéder ou de se maintenir, frauduleusement, dans tout ou partie d’un système de traitement automatisé de données est puni',
  ),
  // ——— Programme de technologie : usages responsables ———
  fait(
    'programme-3e-derives',
    PROGRAMME,
    'Appréhender la responsabilité de chacun dans les dérives (cyberviolence, atteinte à la vie privée, aux données personnelles, usurpation d’identité)',
  ),
  fait(
    'programme-3e-usage-raisonne',
    PROGRAMME,
    'Identifier et appliquer les règles pour un usage raisonné des objets communicants et des environnements numériques (propriété intellectuelle, identité numérique, témoins de connexion, géolocalisation)',
  ),
  fait('programme-3e-cyberviolence', PROGRAMME, 'Cyberviolence : usurpation d’identité, usage détourné.'),
  fait('vie-privee', 'code-civil-9', 'Chacun a droit au respect de sa vie privée.'),
  fait(
    'usurpation',
    'code-penal-226-4-1',
    'Le fait d’usurper l’identité d’un tiers ou de faire usage d’une ou plusieurs données de toute nature permettant de l’identifier en vue de troubler sa tranquillité ou celle d’autrui',
  ),
  fait(
    'auteur-droit',
    'cpi-l111-1',
    'L’auteur d’une oeuvre de l’esprit jouit sur cette oeuvre, du seul fait de sa création, d’un droit de propriété incorporelle exclusif et opposable à tous.',
  ),
  fait(
    'reproduction-illicite',
    'cpi-l122-4',
    'Toute représentation ou reproduction intégrale ou partielle faite sans le consentement de l’auteur ou de ses ayants droit ou ayants cause est illicite.',
  ),
  fait(
    'cyberharcelement-def',
    'education-cyberharcelement',
    'un acte agressif, intentionnel perpétré par un individu ou un groupe d’individus au moyen de formes de communication électroniques, de façon répétée à l’encontre d’une victime qui ne peut facilement se défendre seule',
  ),
  fait(
    'numero-3018',
    'education-politique-harcelement',
    'Le numéro d’alerte 3018, opéré par l’association e-Enfance, est le numéro national unique pour alerter en cas de situation de harcèlement et de cyberharcèlement.',
  ),
];
