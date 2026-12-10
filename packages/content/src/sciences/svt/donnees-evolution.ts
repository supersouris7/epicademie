/**
 * Faits du chapitre « Évolution » (3e, lot sv-3e-02). Chaque fait cite son identifiant de source (registre
 * `sources.ts`) et la citation exacte du texte consulté (programme du cycle 4, dictionnaire de l’Académie française
 * publié par le CNRTL, Muséum national d’Histoire naturelle, ministère chargé de la transition écologique, CNRS INSU,
 * BRGM). Les espèces, les îles, les couches de roches et les relevés des exercices sont inventés : ils illustrent ces
 * faits, ils ne sont pas des faits.
 */
import { PROGRAMME, type Fait } from './donnees.ts';
import { ARBRE, CLASSER } from './donnees-classification.ts';

const f = (id: string, source: string, citation: string): Fait => ({ id, source, citation });

export const ECO_BIO = 'ecologie-biodiversite';
export const SELECTION = 'academie-selection';
export const FOSSILE = 'academie-fossile';
export const TOUS_PARENTS = 'mnhn-tous-parents';
export const HOMME_SINGE = 'mnhn-homme-singe';

export const FAITS_EVOLUTION: readonly Fait[] = [
  // Programme.
  f(
    'programme-biodiversite',
    PROGRAMME,
    'La biodiversité est abordée dans ses différentes dimensions : diversité et dynamique du monde vivant à différents niveaux d’organisation',
  ),
  f(
    'programme-diversite-genetique',
    PROGRAMME,
    'Relier, comme des processus dynamiques, la diversité génétique et la biodiversité.',
  ),
  f(
    'programme-evenements',
    PROGRAMME,
    'Montrer que certains événements majeurs passés ou actuels (éruptions volcaniques de grande ampleur, introduction d’espèces invasives, compétitions entre organismes vivants, etc.) ont un effet sur l’évolution de la biodiversité.',
  ),
  f(
    'programme-evolution',
    PROGRAMME,
    'Mettre en évidence des faits d’évolution des espèces et donner des arguments en faveur de quelques mécanismes de l’évolution.',
  ),
  f(
    'programme-apparition',
    PROGRAMME,
    'Apparition et disparition d’espèces au cours du temps (traces fossiles des premiers organismes vivants sur Terre).',
  ),
  f('programme-selection', PROGRAMME, 'Maintien des formes aptes à se reproduire, hasard, sélection naturelle.'),
  f(
    'programme-hasard',
    PROGRAMME,
    'maintien des formes aptes à se reproduire par effet du hasard et de la sélection naturelle',
  ),
  f('programme-parente', PROGRAMME, 'Relier l’étude des relations de parenté entre les êtres vivants, et l’évolution.'),
  f(
    'programme-groupes',
    PROGRAMME,
    'Les grands groupes d’êtres vivants, dont Homo sapiens, leur parenté et leur évolution.',
  ),
  // Biodiversité.
  f(
    'biodiversite-definition',
    ECO_BIO,
    'Cela recouvre l’ensemble des milieux naturels et des formes de vie (plantes, animaux, champignons, bactéries, etc.) et leurs interactions.',
  ),
  f('biodiversite-milieux', ECO_BIO, 'la diversité des milieux de vie à toutes les échelles'),
  f(
    'biodiversite-especes',
    ECO_BIO,
    'la diversité des espèces (y compris l’espèce humaine) qui vivent dans ces milieux',
  ),
  f('biodiversite-genetique', ECO_BIO, 'la diversité génétique des individus au sein de chaque espèce'),
  f(
    'biodiversite-nombre',
    ECO_BIO,
    "1,8 million d'espèces connues pour une diversité réelle estimée jusqu'à 100 millions.",
  ),
  f('biodiversite-menaces', ECO_BIO, 'Un million d’espèces sont menacées d’extinction dans le monde.'),
  f('biodiversite-invasives', ECO_BIO, 'l’introduction d’espèces exotiques envahissantes'),
  f('biodiversite-climat', ECO_BIO, 'le changement climatique qui peut s’ajouter aux autres causes et les aggraver'),
  f(
    'biodiversite-destruction',
    ECO_BIO,
    'la destruction et la fragmentation des milieux naturels liées, notamment, à l’urbanisation',
  ),
  f(
    'invasive-definition',
    'ecologie-especes-envahissantes',
    'une espèce introduite par l’homme volontairement ou involontairement sur un territoire hors de son aire de répartition naturelle, et qui menace les écosystèmes, les habitats naturels ou les espèces locales',
  ),
  f(
    'extinction-primaire',
    'insu-extinction-primaire',
    'À la fin de l’ère primaire, il y a 252 millions d’années, la plus importante extinction connue par la Terre rayait de la carte 90 % des espèces alors existantes.',
  ),
  f(
    'extinction-cretace',
    'insu-dinosaures',
    'une extinction brutale à la fin du Crétacé, il y a environ 66 millions d’années',
  ),
  f(
    'crises',
    'brgm-temps-geologiques',
    'Il y en a eu cinq majeures rien que pour les temps fossilifères – c’est-à-dire les derniers 540 millions d’années',
  ),
  // Sélection naturelle.
  f(
    'selection-definition',
    SELECTION,
    'Processus qui favorise la survie et la reproduction de certains individus possédant des qualités particulières au sein d’une population.',
  ),
  f(
    'selection-naturelle',
    SELECTION,
    'Sélection naturelle, qui résulte des contraintes du milieu naturel et de la compétition entre les individus.',
  ),
  f(
    'selection-darwin',
    SELECTION,
    'La sélection naturelle, décrite par Darwin, est un moteur de l’évolution des espèces.',
  ),
  f('selection-heredite', SELECTION, 'La sélection de traits héréditaires conduit au phénomène de la spéciation.'),
  f(
    'selection-artificielle',
    SELECTION,
    'qui est opérée par l’homme en vue de créer des lignées ayant des caractéristiques différentes de la race, de la variété ou de la souche originelle',
  ),
  f('selection-elevage', SELECTION, 'La sélection artificielle est la base de l’élevage et de l’agriculture.'),
  f(
    'hasard-definition',
    'academie-hasard',
    'Rencontre imprévisible de séries d’évènements indépendants et ne résultant d’aucune intention.',
  ),
  f('mutation-definition', 'academie-mutation', 'Modification du génome d’une cellule, d’un tissu, d’un organisme.'),
  f('heredite-genes', 'academie-chromosome', 'Les chromosomes renferment les gènes, support essentiel de l’hérédité.'),
  f('espece-darwin', 'academie-espece', 'De l’origine des espèces, de Darwin (1859).'),
  f('espece-evolution', 'academie-espece', 'L’évolution des espèces.'),
  // Parentés.
  f('arbre-role', ARBRE, 'L’arbre du vivant sert à montrer les relations de parenté entre des groupes d’êtres vivants'),
  f('attribut-ancetre', ARBRE, 'a probablement été légué par un ancêtre commun hypothétique exclusif à ces espèces'),
  f(
    'cousinage',
    ARBRE,
    'l’araignée est plus apparentée au crabe qu’à l’escargot, et le crocodile est plus apparenté à la mésange qu’au lézard',
  ),
  f('truite', ARBRE, 'La truite est plus apparentée à vous qu’à un requin'),
  f('ressemblance', ARBRE, 'les ressemblances globales sont parfois trompeuses'),
  f('emboitement', CLASSER, 'une organisation du vivant en groupes emboités les uns dans les autres'),
  f(
    'tous-parents',
    TOUS_PARENTS,
    'Tous les êtres vivants qui existent, ou ont existé, ont un lien de parenté puisqu’ils proviennent d’un même ancêtre',
  ),
  f('premiere-cellule', TOUS_PARENTS, 'la première cellule qui a vu le jour sur Terre'),
  f(
    'homme-pas-singe',
    HOMME_SINGE,
    'L’idée que l’humain descendrait du singe est une idée ancienne, encore répandue, mais totalement fausse.',
  ),
  f(
    'ancetre-lignees',
    HOMME_SINGE,
    'Depuis un ancêtre commun vieux de plusieurs millions d’années, Hommes et singes ont évolué en des lignées différentes.',
  ),
  f('genes-codants', HOMME_SINGE, 'notamment 98 % de nos gènes codants'),
  f(
    'ancetre-hominoide',
    HOMME_SINGE,
    'humains et chimpanzés ont un ancêtre commun, un singe hominoïde vieux de 5 à 10 millions d’années',
  ),
  f('cousins', HOMME_SINGE, 'ils ne sont pas nos pères ou nos frères, mais plutôt des cousins'),
  // Histoire du vivant.
  f(
    'fossile-definition',
    FOSSILE,
    'Vestige, empreinte ou trace d’un organisme animal ou végétal, qu’on retrouve dans les couches sédimentaires.',
  ),
  f(
    'fossile-vivant',
    FOSSILE,
    'Fossile vivant, animal représentant un groupe autrefois important mais presque totalement éteint.',
  ),
  f('coelacanthe', FOSSILE, 'Le cœlacanthe est un fossile vivant.'),
  f(
    'paleontologie',
    'academie-paleontologie',
    'Science ayant pour objet l’étude des êtres vivants des temps géologiques, qu’on ne trouve plus qu’à l’état fossile.',
  ),
  f(
    'subdivisions',
    'brgm-temps-geologiques',
    'les subdivisions géologiques du temps sont basées sur les différentes formes de vie fossiles que l’on retrouve dans les couches géologiques correspondantes',
  ),
  f('age-terre', 'brgm-voyage-temps-geologiques', 'Voici une histoire à 4,5 milliards d’années'),
  f(
    'precambrien',
    'brgm-roches-alpes',
    'la limite entre Précambrien et ère primaire se plaçant vers -540 millions d’années',
  ),
];
