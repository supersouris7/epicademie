import type { Skill } from '../types.ts';
import { PERSONNAGES, POEME, RECIT, THEATRE } from './lecture-5e.donnees.ts';
import { acad, faitsDe, notion5e, prog, tlf, type Notion5e } from './lettres-5e-outils.ts';

/**
 * Chapitre « Lire et comprendre » (5e). Programme de français du cycle 4 (arrêté du 18 février 2026), cinquième :
 * « Comprendre, interpréter, apprécier » et spécificités des genres lus dans l'année.
 */

const comprendre = prog('comprendre', 'Poursuivre son apprentissage de lecteur autonome, contrôler sa compréhension.');
const jugement = prog(
  'jugement',
  'Formuler un jugement fondé sur des émotions, sur des critères esthétiques, sur des idées et des valeurs.',
);

const NOTIONS: readonly Notion5e[] = [
  {
    id: 'f5-comprendre-recit',
    title: 'Comprendre et interpréter un récit',
    memo: [
      'Pour **interpréter** un récit, cherche l’**implicite** : ce que le texte laisse comprendre.',
      'Une **péripétie** change la situation du héros, et le **dénouement** termine l’histoire.',
      'Appuie chaque idée sur un détail précis du texte.',
    ],
    programme: comprendre,
    faits: [
      prog('justifier', 'Justifier son point de vue de lecteur.'),
      acad('interpreter', "Expliquer ce qu'il y a d'obscur ou d'ambigu dans un texte, en éclairer le sens."),
      acad('implicite', "sans y être énoncé expressément, mais qui s'en tire naturellement par induction ou déduction"),
      acad('peripetie', 'circonstance imprévue, fait inattendu qui modifie la situation du héros'),
      acad('denouement', "Ce qui termine une pièce de théâtre, un roman, un film, en démêlant le nœud de l'action"),
    ],
    sens: {
      type: 'usage',
      text: 'En 5e, tu apprends à lire seul et à vérifier ce que tu comprends.',
      fait: comprendre,
    },
    banque: RECIT,
    guide: {
      qcm: {
        methode: 'Relève les gestes et les mots qui révèlent une pensée.',
        hint: 'Cherche ce que les actes montrent sans le dire.',
      },
      ecrire: {
        methode: 'Lis tout le récit et repère qui fait quoi.',
        hint: 'Relis chaque action avant de répondre.',
      },
      piege: {
        methode: 'Compare ce qu’on croit au début avec ce que prouve la fin.',
        hint: 'La première impression peut tromper : relis la fin.',
      },
      paires: {
        consigne: 'Associe chaque geste à ce qu’il laisse comprendre.',
        methode: 'Imagine ce que ressent la personne qui agit ainsi.',
        hint: 'Commence par le geste le plus clair.',
      },
      cinq: {
        consigne: 'Associe chaque geste à ce qu’il laisse comprendre.',
        methode: 'Imagine ce que ressent la personne qui agit ainsi.',
        hint: 'Commence par le geste le plus clair.',
      },
      longue: {
        methode: 'Lis tout le récit, puis compare le début et la fin.',
        hint: 'Demande-toi pourquoi chaque personnage agit ainsi.',
      },
    },
  },
  {
    id: 'f5-personnages-valeurs',
    title: 'Personnages et valeurs',
    memo: [
      'Un **personnage** de fiction se juge à ses actes et à ses paroles.',
      'Une **valeur** est une idée jugée importante, comme la **loyauté** ou la **justice**.',
      'Regarde ses choix : ils montrent ce qui compte pour lui.',
    ],
    programme: prog(
      'parcours',
      'Comprendre et interpréter le parcours d’un ou de plusieurs personnages afin d’appréhender les enjeux de l’œuvre',
    ),
    faits: [
      jugement,
      acad('personnage', "Être fictif d'une œuvre littéraire quelle qu'elle soit"),
      acad('loyaute', 'Respect de la vérité, fidélité à la parole donnée, aux engagements pris ; droiture, honnêteté.'),
      acad(
        'justice',
        "exigence morale qui fait que l'on rend à chacun ce qui lui appartient, que l'on respecte les droits d'autrui",
      ),
      acad(
        'courage',
        'Disposition morale qui fait entreprendre des choses difficiles, hardies et détermine à supporter la souffrance, à braver le danger.',
      ),
      acad('generosite', "Qualité d'une personne qui donne avec largesse et sans rien attendre en retour."),
      acad('honnetete', "Conformité habituelle et naturelle à la vertu, à la probité, à l'honneur."),
      acad('avarice', "Attachement excessif à l'argent, aux biens matériels"),
      acad('orgueil', "Sentiment trop favorable que l'on a de sa valeur, estime excessive de soi"),
      acad('patience', "Disposition morale qui fait supporter l'adversité, les maux et les désagréments"),
      acad('compassion', "Sentiment qui porte à prendre part à la douleur et aux souffrances d'autrui."),
    ],
    sens: {
      type: 'usage',
      text: 'Ton jugement de lecteur peut s’appuyer sur des émotions, des idées et des valeurs.',
      fait: jugement,
    },
    banque: PERSONNAGES,
    guide: {
      qcm: {
        methode: 'Observe ce que le personnage choisit de faire.',
        hint: 'Demande-toi à qui profite son choix et ce qu’il coûte.',
      },
      ecrire: { methode: 'Compare la conduite de chaque personnage.', hint: 'Associe chaque nom à son acte.' },
      piege: {
        methode: 'Compare les actes avec les paroles ou la réputation.',
        hint: 'Un beau discours ne prouve rien : cherche l’acte.',
      },
      paires: {
        consigne: 'Associe chaque conduite à la qualité ou au défaut.',
        methode: 'Cherche d’abord les conduites les plus faciles à nommer.',
        hint: 'Demande-toi ce que chaque conduite apporte aux autres.',
      },
      cinq: {
        consigne: 'Associe chaque conduite à la qualité ou au défaut.',
        methode: 'Cherche d’abord les conduites les plus faciles, puis compare les autres.',
        hint: 'Demande-toi ce que chaque conduite apporte aux autres.',
      },
      longue: {
        methode: 'Lis le récit et compare les choix des personnages.',
        hint: 'Observe ce que chacun fait quand cela lui coûte.',
      },
    },
  },
  {
    id: 'f5-poeme-images-sonorites',
    title: 'Poème : images et sonorités',
    memo: [
      'La **comparaison** utilise un mot comme « comme » ; la **métaphore** s’en passe.',
      'La **personnification** prête à une chose les traits d’une personne.',
      'L’**allitération** répète surtout un son de consonne, l’**assonance** un son de voyelle.',
    ],
    programme: prog(
      'poesie-mots',
      'la force des mots, des sonorités, des rythmes et des images projette le voyage bien au-delà du pittoresque',
    ),
    faits: [
      prog('outils', 'Apprendre à recourir à quelques outils d’analyse pertinents pour lire les textes rencontrés.'),
      acad(
        'comparaison',
        'Figure de style qui consiste à comparer une personne ou une chose à une autre pour orner le discours ou pour y apporter de la clarté.',
      ),
      tlf(
        'metaphore',
        "La métaphore se distingue de la similitude ou comparaison par le fait qu'aucun élément formel de comparaison ne s'y trouve présent",
      ),
      acad(
        'personnification',
        "Figure de style consistant à évoquer, à représenter une abstraction, une chose ou un animal sous les traits d'une personne",
      ),
      tlf('alliteration', "Répétition exacte ou approximative d'un ou de plusieurs phonèmes (surtout consonantiques)"),
      tlf(
        'alliteration',
        "de l'assonance, qui consiste, lorsqu'elle se produit à l'intérieur du vers, dans la répétition d'une même voyelle",
        'assonance',
      ),
      acad('rime', "Retour d'un ou plusieurs phonèmes à la fin de deux ou plusieurs vers"),
      acad('quatrain', 'Pièce de poésie ou strophe de quatre vers.'),
      tlf('tercet', 'Strophe, groupe de trois vers unis par le sens et une certaine combinaison de rimes.'),
      tlf('vers', 'disposition unilinéaire'),
    ],
    sens: {
      type: 'savais-tu',
      text: 'Dans un calligramme, la disposition du texte évoque l’objet dont parle le poème.',
      fait: acad('calligramme', "Poème dont la disposition typographique évoque l'objet qui en constitue le thème."),
    },
    banque: POEME,
    guide: {
      qcm: {
        methode: 'Lis le vers à voix basse et cherche images et sons.',
        hint: 'Cherche un mot de comparaison, un geste humain ou un son répété.',
      },
      ecrire: { methode: 'Relis les vers et repère l’image ou le son.', hint: 'Observe chaque mot et sa place.' },
      piege: {
        methode: 'Vérifie qu’il y a bien une image avant de la nommer.',
        hint: 'Un même mot peut avoir un autre rôle : relis le sens.',
      },
      paires: {
        consigne: 'Associe chaque élément à son nom.',
        methode: 'Cherche les mots de comparaison, puis écoute les sons.',
        hint: 'Commence par l’image la plus facile à reconnaître.',
      },
      cinq: {
        consigne: 'Associe chaque élément à son nom.',
        methode: 'Sépare les images, les sons et la forme du poème.',
        hint: 'Commence par les mots de la forme.',
      },
      longue: {
        methode: 'Lis chaque vers et note ses images.',
        hint: 'Avance vers après vers.',
      },
    },
  },
  {
    id: 'f5-texte-theatral',
    title: 'Le texte théâtral',
    memo: [
      'Une **réplique** se dit à son tour ; la **didascalie** guide le jeu sans être prononcée.',
      'L’**aparté** est caché aux autres personnages ; dans un **monologue**, on se parle à soi-même.',
      'Une **tirade** est une longue suite de paroles sans interruption.',
    ],
    programme: prog(
      'theatre-specificites',
      'Il approfondit sa connaissance des spécificités de l’écriture et de la représentation théâtrales',
    ),
    faits: [
      tlf(
        'didascalie',
        "Instructions données par un auteur dramatique aux acteurs sur la manière d'interpréter leur rôle",
      ),
      tlf('replique', 'Dans un dialogue, partie de son rôle que chaque comédien prononce.'),
      tlf(
        'tirade',
        "Longue suite de phrases ou de vers débitée par un personnage sans qu'il soit interrompu par un de ses interlocuteurs.",
      ),
      acad(
        'aparte',
        "Ce qu'un acteur dit à part soi et que les personnages en scène sont censés ne pas entendre, mais que le public comprend parfaitement.",
      ),
      acad('monologue', "Scène d'une pièce de théâtre où un personnage se parle longuement à lui-même"),
      acad('dialogue', 'Entretien entre deux ou plusieurs personnes.'),
      acad('acte', "Chacune des grandes divisions d'une pièce"),
      acad('scene', 'La gauche de la scène pour le spectateur est appelée « côté jardin », la droite, « côté cour ».'),
    ],
    sens: {
      type: 'savais-tu',
      text: 'Pour le spectateur, la gauche de la scène s’appelle « côté jardin ».',
      fait: acad(
        'scene',
        'La gauche de la scène pour le spectateur est appelée « côté jardin », la droite, « côté cour ».',
        'scene-cote',
      ),
    },
    banque: THEATRE,
    guide: {
      qcm: {
        methode: 'Observe les noms, les tirets et les parenthèses.',
        hint: 'Demande-toi si ces mots sont prononcés, et qui les entend.',
      },
      ecrire: { methode: 'Lis la scène avec ses parenthèses.', hint: 'Vérifie quel nom précède chaque indication.' },
      piege: {
        methode: 'Associe chaque parole et chaque geste à la bonne personne.',
        hint: 'Relis qui parle, qui agit et qui entend.',
      },
      paires: {
        consigne: 'Associe chaque description au mot de théâtre.',
        methode: 'Cherche qui parle et qui doit entendre.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      cinq: {
        consigne: 'Associe chaque description au mot de théâtre.',
        methode: 'Sépare les paroles, les indications et les parties de la pièce.',
        hint: 'Commence par les mots que tu connais le mieux.',
      },
      longue: {
        methode: 'Lis la scène et repère ce qui est dit ou joué.',
        hint: 'Les parenthèses ne se prononcent pas.',
      },
    },
  },
];

export const FAITS_LECTURE_5E = faitsDe(NOTIONS);
export const BANQUES_LECTURE_5E = [RECIT, PERSONNAGES, POEME, THEATRE] as const;
export const F5_LECTURE: readonly Skill[] = NOTIONS.map(notion5e);
