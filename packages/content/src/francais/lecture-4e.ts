import type { Skill } from '../types.ts';
import { ARGUMENTATION, POEME4, RECIT4, THEATRE4 } from './lecture-4e.donnees.ts';
import { acad4, notionLettres4e, prog4, tlf4, type Notion4eLettres } from './lettres-4e-outils.ts';
import { faitsDe } from './lettres-5e-outils.ts';

/**
 * Chapitre « Lire et comprendre » (4e). Programme de français du cycle 4 (arrêté du 18 février 2026), quatrième :
 * « Comprendre, interpréter, apprécier », « Dire, lire, jouer un texte » et écrits à visée argumentative.
 */

const NOTIONS: readonly Notion4eLettres[] = [
  {
    id: 'f4-interpreter-recit',
    title: 'Interpréter un récit',
    memo: [
      'Pour **interpréter** un récit, relève les **indices** : ils t’aident à comprendre l’**implicite**.',
      'L’**implicite**, c’est ce que le texte laisse comprendre sans le dire.',
      'Défends ton avis en citant un détail précis du texte.',
    ],
    programme: prog4('implicite', 'Mettre en relation des informations pour comprendre l’implicite.'),
    faits: [
      prog4(
        'debat',
        'Défendre et justifier son point de vue de lecteur dans un débat interprétatif en s’appuyant sur des éléments du texte.',
      ),
      prog4(
        'outils',
        'Mobiliser à bon escient quelques notions littéraires et outils d’analyse pour interpréter un texte.',
      ),
      acad4('interpreter', "Expliquer ce qu'il y a d'obscur ou d'ambigu dans un texte, en éclairer le sens."),
      acad4(
        'implicite',
        "sans y être énoncé expressément, mais qui s'en tire naturellement par induction ou déduction",
      ),
      acad4('indice', 'Signe apparent et probable qu’une chose est, existe, qui met sur la trace de son existence.'),
      acad4('narrateur', 'Celui, celle qui narre, qui raconte quelque chose.'),
      acad4('peripetie', 'circonstance imprévue, fait inattendu qui modifie la situation du héros'),
      acad4('denouement', "Ce qui termine une pièce de théâtre, un roman, un film, en démêlant le nœud de l'action"),
    ],
    sens: {
      type: 'usage',
      text: 'En 4e, tu défends ton avis de lecteur en le justifiant par des éléments du texte.',
      fait: prog4(
        'debat-sens',
        'Défendre et justifier son point de vue de lecteur dans un débat interprétatif en s’appuyant sur des éléments du texte.',
      ),
    },
    banque: RECIT4,
    guide: {
      qcm: {
        methode: 'Relève les gestes et les paroles, puis demande-toi ce qu’ils laissent comprendre.',
        hint: 'Cherche le détail du texte qui appuie ton idée.',
      },
      ecrire: {
        methode: 'Lis tout le texte et repère qui fait quoi.',
        hint: 'Relis chaque geste avant de répondre.',
      },
      piege: {
        methode: 'Compare ce que dit le personnage avec ce qu’il fait.',
        hint: 'Les paroles peuvent cacher la réalité : cherche les actes.',
      },
      paires: {
        consigne: 'Associe chaque geste à ce qu’il laisse comprendre.',
        methode: 'Imagine ce que ressent la personne qui agit ainsi.',
        hint: 'Commence par le geste le plus clair.',
      },
      cinq: {
        consigne: 'Associe chaque description à son nom.',
        methode: 'Sépare ce qui relève du récit, du lecteur et de l’action.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      longue: {
        methode: 'Lis le texte en entier et relève les détails qui en disent plus que les mots.',
        hint: 'Compare le début, les gestes et la fin.',
      },
    },
  },
  {
    id: 'f4-argumentation',
    title: 'Argumentation : thèse et arguments',
    memo: [
      'La **thèse** est l’idée défendue ; un **argument** est une raison qui la soutient.',
      'Un **exemple** illustre l’argument par un cas précis.',
      'Les **connecteurs logiques**, comme « car », relient les idées.',
    ],
    programme: prog4(
      'argumenter',
      'Écrire des textes à visée argumentative présentant au moins un argument et un exemple l’illustrant.',
    ),
    faits: [
      prog4('exemples', 'Argumenter en prenant appui sur des exemples littéraires.'),
      prog4(
        'debat-arg',
        'Défendre et justifier son point de vue de lecteur dans un débat interprétatif en s’appuyant sur des éléments du texte.',
      ),
      tlf4(
        'these',
        "Proposition ou théorie que l'on tient pour vraie et que l'on soutient par une argumentation pour la défendre contre d'éventuelles objections.",
      ),
      tlf4('argument', "Affirmation particulière présentée à l'appui d'une démonstration"),
    ],
    sens: {
      type: 'usage',
      text: 'En 4e, tu écris un texte qui défend une idée avec au moins un argument et un exemple.',
      fait: prog4(
        'argumenter-sens',
        'Écrire des textes à visée argumentative présentant au moins un argument et un exemple l’illustrant.',
      ),
    },
    banque: ARGUMENTATION,
    guide: {
      qcm: {
        methode: 'Cherche l’idée défendue, puis les phrases qui la soutiennent.',
        hint: 'La thèse est l’idée que les autres phrases cherchent à faire admettre.',
      },
      ecrire: {
        methode: 'Relis le texte et repère les mots qui annoncent les raisons.',
        hint: 'Cherche les mots qui annoncent une raison ou un cas précis.',
      },
      piege: {
        methode: 'Cherche l’avis de l’auteur, pas celui des autres.',
        hint: 'Les mots « au contraire » ou « pourtant » annoncent son avis.',
      },
      paires: {
        consigne: 'Associe chaque phrase à son rôle dans le texte.',
        methode: 'Repère l’idée défendue, la raison, le cas précis et la fin.',
        hint: 'Commence par la phrase qui dit ce qu’il faut faire.',
      },
      cinq: {
        consigne: 'Associe chaque définition à son nom.',
        methode: 'Sépare l’idée défendue, les raisons et les cas précis.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      longue: {
        methode: 'Lis tout le texte et donne un rôle à chaque phrase.',
        hint: 'Cherche d’abord la thèse, puis la raison, puis le cas précis.',
      },
    },
  },
  {
    id: 'f4-texte-theatral',
    title: 'Texte théâtral',
    memo: [
      'Un texte de théâtre est fait de **répliques** et de **didascalies**, les indications de jeu.',
      'L’**aparté** est caché aux autres personnages ; dans un **monologue**, on se parle à soi-même.',
      'Une **tirade** est une très longue réplique.',
    ],
    programme: prog4('jouer', 'Jouer une scène de théâtre.'),
    faits: [
      prog4('lexique', 'Enrichir son lexique de l’analyse littéraire, en particulier celui du théâtre et du roman.'),
      tlf4(
        'didascalie',
        "Instructions données par un auteur dramatique aux acteurs sur la manière d'interpréter leur rôle",
      ),
      tlf4('replique', 'Dans un dialogue, partie de son rôle que chaque comédien prononce.'),
      tlf4(
        'tirade',
        "Longue suite de phrases ou de vers débitée par un personnage sans qu'il soit interrompu par un de ses interlocuteurs.",
      ),
      acad4(
        'aparte',
        "Ce qu'un acteur dit à part soi et que les personnages en scène sont censés ne pas entendre, mais que le public comprend parfaitement.",
      ),
      acad4('monologue', "Scène d'une pièce de théâtre où un personnage se parle longuement à lui-même"),
      acad4('acte', "Chacune des grandes divisions d'une pièce"),
    ],
    sens: {
      type: 'usage',
      text: 'En 4e, tu peux jouer une scène de théâtre devant les autres.',
      fait: prog4('jouer-sens', 'Jouer une scène de théâtre.'),
    },
    banque: THEATRE4,
    guide: {
      qcm: {
        methode: 'Repère le nom du personnage, les parenthèses et la longueur de chaque réplique.',
        hint: 'Les parenthèses donnent une indication à l’acteur.',
      },
      ecrire: {
        methode: 'Lis les répliques et les parenthèses, puis relève le nom demandé.',
        hint: 'Relis les indications entre parenthèses.',
      },
      piege: {
        methode: 'Repère qui parle, à qui, et qui entend.',
        hint: 'Un nom écrit avant la réplique désigne celui qui parle.',
      },
      paires: {
        consigne: 'Associe chaque description à son nom.',
        methode: 'Sépare les paroles, les indications et les divisions de la pièce.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      cinq: {
        consigne: 'Associe chaque exemple à son nom.',
        methode: 'Regarde la forme : parenthèses, nom de personnage, longueur.',
        hint: 'Commence par l’exemple le plus facile à reconnaître.',
      },
      longue: {
        methode: 'Lis la scène en repérant les noms, les parenthèses et les répliques.',
        hint: 'Compare la longueur des répliques et les indications de jeu.',
      },
    },
  },
  {
    id: 'f4-poeme',
    title: 'Poème',
    memo: [
      'Un **poème** est écrit en **vers**, souvent regroupés en **strophes**.',
      'La **rime** est le retour d’un même son à la fin des vers.',
      'Les images, comme la **comparaison** ou la **métaphore**, donnent du sens aux mots.',
    ],
    programme: prog4(
      'reciter',
      'Réciter un texte, d’une quinzaine de lignes ou de vers, de manière expressive en s’appuyant sur la ponctuation.',
    ),
    faits: [
      prog4('lire-reciter', 'Lire et réciter avec expressivité pour autrui.'),
      prog4(
        'outils-poeme',
        'Mobiliser à bon escient quelques notions littéraires et outils d’analyse pour interpréter un texte.',
      ),
      acad4('poeme', 'pièce en vers'),
      tlf4('vers', 'disposition unilinéaire'),
      tlf4('strophe', "Unité structurelle du discours versifié formée d'un nombre déterminé de vers"),
      acad4('rime', "Retour d'un ou plusieurs phonèmes à la fin de deux ou plusieurs vers"),
      acad4('rime', 'le premier vers rime avec le troisième, le deuxième avec le quatrième', 'rimes-croisees'),
      acad4(
        'comparaison',
        'Figure de style qui consiste à comparer une personne ou une chose à une autre pour orner le discours ou pour y apporter de la clarté.',
      ),
      tlf4(
        'metaphore',
        "La métaphore se distingue de la similitude ou comparaison par le fait qu'aucun élément formel de comparaison ne s'y trouve présent",
      ),
      acad4(
        'personnification',
        "Figure de style consistant à évoquer, à représenter une abstraction, une chose ou un animal sous les traits d'une personne",
      ),
      acad4(
        'anaphore',
        "Figure de style consistant en la répétition voulue d'un ou de plusieurs mots en tête d'une série de propositions ou de vers qui se suivent.",
      ),
      tlf4('alliteration', "Répétition exacte ou approximative d'un ou de plusieurs phonèmes (surtout consonantiques)"),
    ],
    sens: {
      type: 'usage',
      text: 'En 4e, tu récites un poème de façon expressive, en suivant sa ponctuation.',
      fait: prog4(
        'reciter-sens',
        'Réciter un texte, d’une quinzaine de lignes ou de vers, de manière expressive en s’appuyant sur la ponctuation.',
      ),
    },
    banque: POEME4,
    guide: {
      qcm: {
        methode: 'Lis les vers à voix haute et repère les mots, les sons et les images.',
        hint: 'Cherche un mot de comparaison, un mot répété ou un son qui revient.',
      },
      ecrire: {
        methode: 'Relis les vers et repère le mot demandé.',
        hint: 'Observe la fin et le début de chaque vers.',
      },
      piege: {
        methode: 'Distingue ce qui est comparé, ce qui rime et ce qui est répété.',
        hint: 'Relis le vers en cherchant le petit mot qui compte.',
      },
      paires: {
        consigne: 'Associe chaque description à son nom.',
        methode: 'Sépare les sons, les images et la forme du poème.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      cinq: {
        consigne: 'Associe chaque exemple à son nom.',
        methode: 'Cherche le mot de comparaison, la répétition ou le son qui revient.',
        hint: 'Commence par l’exemple le plus facile à reconnaître.',
      },
      longue: {
        methode: 'Lis tout le poème à voix haute et repère les images, les débuts et les fins de vers.',
        hint: 'Cherche les mots répétés, les images et les sons de fin.',
      },
    },
  },
];

export const FAITS_LECTURE_4E = faitsDe(NOTIONS);
export const BANQUES_LECTURE_4E = [RECIT4, ARGUMENTATION, THEATRE4, POEME4] as const;
export const F4_LECTURE: readonly Skill[] = NOTIONS.map(notionLettres4e);
