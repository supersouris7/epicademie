import type { Skill } from '../types.ts';
import { notionGuidee, type NotionGuidee } from './avant-la-france-guide.ts';
import type { Preuve } from './kit.ts';
import { PREUVES as P } from './age-industriel-sources.ts';

/**
 * CM2, thème 2 « L’âge industriel en France » (lot hi-cm2-02, repassé par rp-hi-cm2-02). Chaque fait cite sa source et
 * la citation exacte (`age-industriel-sources.ts`) ; les textes à lire du niveau 5 sont écrits pour l’exercice.
 */
export const SOURCE = 'cycle3-2020';

const PROGRAMME = 'Programme du cycle 3 (BOEN n° 31 du 30 juillet 2020, version 2023), histoire, classe de CM2';

const CREDIT = 'Texte écrit pour l’exercice, d’après le programme de CM2.';

/** Repère daté de la frise (niveau 3) : la citation porte la date. */
type Repere = Preuve & { readonly label: string; readonly date: string };

export interface NotionCm2 extends NotionGuidee {
  /** Du plus ancien au plus récent (absente si la notion n’a pas de repères datés à ranger). */
  readonly frise?: readonly Repere[];
}

/** Écritures acceptées d'un mot, avec ou sans article. */
const avec = (articles: readonly string[], ...mots: string[]) => [
  ...mots,
  ...articles.flatMap((a) => mots.map((m) => a + m)),
];

/** Écritures acceptées d'une année. */
const an = (annee: string) => avec(['en ', 'l’an ', 'l’année '], annee);

const CHARBON = avec(['le ', 'du '], 'charbon');
const PETROLE = avec(['le ', 'du '], 'pétrole', 'petrole');
const PAPIN = ['Papin', 'Denis Papin'];
const WATT = ['Watt', 'James Watt'];
const LENOIR = [
  'Lenoir',
  'Étienne Lenoir',
  'Etienne Lenoir',
  'Jean-Joseph Étienne Lenoir',
  'Jean-Joseph Etienne Lenoir',
];

const ANZIN = ['Anzin', 'à Anzin', 'd’Anzin'];
const ATELIER = avec(['l’', 'un ', 'à l’', 'dans un '], 'atelier');
const USINE = avec(['l’', 'une ', 'à l’', 'dans une '], 'usine');
const BERLINES = [
  'berline',
  'berlines',
  'wagonnets',
  'une berline',
  'les berlines',
  'les wagonnets',
  'des berlines',
  'des wagonnets',
];
const CHEVAL = avec(['le ', 'un '], 'cheval', 'cheval blanc');
const ENFANT = avec(['l’', 'un '], 'enfant');
const GERMINAL = ['Germinal'];
const MAGASIN = [
  'grand magasin',
  'grands magasins',
  'le grand magasin',
  'un grand magasin',
  'au grand magasin',
  'dans un grand magasin',
  'les grands magasins',
  'des grands magasins',
];
const DEUX = ['deux', '2', 'deux repas', '2 repas'];

const HAUSSMANN = [
  'Haussmann',
  'Georges Eugène Haussmann',
  'Georges Eugene Haussmann',
  'Georges-Eugène Haussmann',
  'le préfet Haussmann',
  'le baron Haussmann',
  'baron Haussmann',
];
const METRO = avec(['le ', 'un '], 'métro', 'metro', 'métropolitain', 'metropolitain');
const BANLIEUE = [
  'banlieue',
  'banlieues',
  'la banlieue',
  'en banlieue',
  'une banlieue',
  'les banlieues',
  'des banlieues',
];
const MARCHE = ['marché', 'marche'];
const HBM = ['HBM', 'H.B.M.', 'H.B.M', 'les HBM', 'des HBM'];
const SIX = ['6', 'six', '6 ans', 'six ans'];

const CHARRUE = avec(['la ', 'une '], 'charrue');
const RURAL = ['rural', 'le monde rural', 'monde rural'];
const SEUIL = ['2000', '2 000', 'deux mille', '2000 habitants', '2 000 habitants', 'deux mille habitants'];
const RENDEMENT = ['rendement', 'rendements', 'le rendement', 'les rendements', 'des rendements'];
const GUANO = avec(['le ', 'du '], 'guano');
const RECOLTE = [
  'récolte',
  'recolte',
  'récoltes',
  'recoltes',
  'la récolte',
  'la recolte',
  'les récoltes',
  'les recoltes',
  'des récoltes',
  'des recoltes',
];
const BONHEUR = ['Bonheur', 'Rosa Bonheur'];
const SCOTTE = ['Scotte', 'le train Scotte', 'train Scotte', 'Joanny Scotte'];
const DENREES = [
  'denrée',
  'denree',
  'denrées',
  'denrees',
  'une denrée',
  'une denree',
  'les denrées',
  'les denrees',
  'des denrées',
  'des denrees',
];
const PAYSANNE = ['paysanne', 'rurale', 'agricole'];
const MAIN_D_OEUVRE = avec(['la ', 'une '], 'main-d’œuvre', 'main-d’oeuvre', 'main d’œuvre', 'main d’oeuvre');

// ——— Notion 1 : énergies et machines ———

const FRISE_MACHINES: readonly Repere[] = [
  { ...P.papin, label: 'Papin décrit une machine à vapeur', date: '1687' },
  { ...P.watt, label: 'Watt dépose un brevet', date: '1769' },
  { ...P.lenoir, label: 'Lenoir invente un moteur', date: '1860' },
  { ...P.essence, label: 'Delamare-Debouteville construit une auto à essence', date: '1884' },
];

const energies: NotionCm2 = {
  id: 'hcm2-energies-machines',
  title: 'Énergies et machines',
  memo: [
    'L’**âge industriel** dure longtemps : les **machines** utilisent le **charbon**, puis le **pétrole**.',
    '**Machine à vapeur** : Papin la décrit (1687) ; Watt dépose un **brevet** (1769) ; elle devient un **pilier** de l’industrie.',
    'Lenoir invente un **moteur** (1860) ; Delamare-Debouteville construit une des premières autos à essence (1884).',
  ],
  sens: {
    type: 'savais-tu',
    text: 'James Watt a proposé une unité pour mesurer la puissance des machines : le cheval-vapeur.',
    source: P.watt.source,
    citation: 'Il propose aussi une nouvelle unité de mesure de la puissance des machines : le cheval-vapeur.',
  },
  frise: FRISE_MACHINES,
  faits: [
    {
      ...P.energies,
      q: 'Quelle est la première grande énergie de l’âge industriel ?',
      a: 'le charbon',
      wrong: [
        { label: 'le pétrole', why: 'Le pétrole vient après : le mémo le cite en second.' },
        { label: 'le bois', why: 'Le bois n’est pas une des deux énergies du mémo.' },
        { label: 'le vent', why: 'Le vent n’est pas une des deux énergies du mémo.' },
      ],
      gap: ['À l’âge industriel, on utilise d’abord le ', ', puis le pétrole.', ['charbon']],
      indice: 'Cherche l’énergie citée en premier dans le mémo.',
      etapes: [
        'Imagine une machine qui a besoin d’énergie pour bouger.',
        'Relis la première phrase du mémo. Garde le premier nom d’énergie.',
      ],
    },
    {
      ...P.energies,
      q: 'Quelle grande énergie vient après le charbon ?',
      a: 'le pétrole',
      wrong: [
        { label: 'le bois', why: 'Le bois n’est pas une des deux énergies du mémo.' },
        { label: 'la force des chevaux', why: 'Le mémo ne cite pas les chevaux comme énergie.' },
        { label: 'le vent', why: 'Le vent n’est pas une des deux énergies du mémo.' },
      ],
      gap: ['Le charbon vient d’abord, puis le ', '.', ['pétrole', 'petrole']],
      indice: 'Le mémo cite deux énergies : cherche la seconde.',
      etapes: ['Pense aux deux énergies du mémo.', 'Repère celle qui est citée après le mot « puis ».'],
    },
    {
      ...P.papin,
      q: 'Qui décrit le premier une machine à vapeur, en 1687 ?',
      a: 'Denis Papin',
      wrong: [
        { label: 'James Watt', why: 'Watt dépose un brevet plus tard, en 1769.' },
        { label: 'Étienne Lenoir', why: 'Lenoir invente un moteur bien plus tard, en 1860.' },
        { label: 'Delamare-Debouteville', why: 'Il construit une auto à essence, en 1884.' },
      ],
      gap: ['En 1687, Denis ', ' décrit une machine à vapeur.', ['Papin']],
      indice: 'Son prénom est Denis.',
      etapes: ['Cherche la date 1687 dans le mémo.', 'Lis le nom placé juste avant cette date.'],
    },
    {
      ...P.watt,
      q: 'Qui dépose un brevet pour la vapeur, en 1769 ?',
      a: 'James Watt',
      wrong: [
        { label: 'Denis Papin', why: 'Papin travaille avant : sa description date de 1687.' },
        { label: 'Étienne Lenoir', why: 'Lenoir invente un moteur en 1860.' },
        { label: 'Delamare-Debouteville', why: 'Il construit une auto à essence, en 1884.' },
      ],
      gap: ['L’Écossais James ', ' dépose un brevet en 1769.', ['Watt']],
      indice: 'Il est écossais et s’appelle James.',
      etapes: ['Repère la date 1769 dans le mémo.', 'Lis le nom de la personne qui dépose le brevet.'],
    },
    {
      ...P.pilier,
      q: 'Quelle machine devient le pilier de la révolution industrielle ?',
      a: 'la machine à vapeur',
      wrong: [
        { label: 'la machine à coudre', why: 'Le mémo donne ce rôle à une autre machine.' },
        { label: 'le moteur de Lenoir', why: 'Ce moteur arrive en 1860, mais ce n’est pas le pilier.' },
        { label: 'l’auto à essence', why: 'L’auto à essence arrive tard, en 1884.' },
      ],
      gap: ['La machine à ', ' est le pilier de la révolution industrielle.', ['vapeur']],
      indice: 'Pense à la machine de Papin et de Watt.',
      etapes: [
        'Cherche le mot « pilier » dans le mémo : c’est un soutien.',
        'Relis toute la phrase pour trouver la machine dont on parle.',
      ],
    },
    {
      ...P.lenoir,
      q: 'Qu’invente Lenoir en 1860 ?',
      a: 'un moteur',
      wrong: [
        { label: 'la machine à vapeur', why: 'Papin la décrit bien avant, en 1687.' },
        { label: 'une auto à essence', why: 'Cette auto est construite en 1884.' },
        { label: 'la machine à coudre', why: 'Le mémo ne lui attribue pas cette machine.' },
      ],
      gap: ['En 1860, Lenoir invente un ', '.', ['moteur', 'moteur à combustion interne']],
      indice: 'C’est la partie qui fait avancer un engin.',
      etapes: ['Trouve le nom de Lenoir dans le mémo.', 'Lis ce qu’il invente juste après son nom.'],
    },
    {
      ...P.essence,
      q: 'En quelle année Delamare-Debouteville construit-il son auto à essence ?',
      a: '1884',
      wrong: [
        { label: '1687', why: '1687, c’est la description de Papin.' },
        { label: '1860', why: '1860, c’est le moteur de Lenoir : l’auto vient après.' },
        { label: '1769', why: '1769, c’est le brevet de Watt.' },
      ],
      gap: ['Delamare-Debouteville construit son auto à essence en ', '.', ['1884']],
      indice: 'C’est la date la plus récente du mémo.',
      etapes: ['Cherche le nom Delamare-Debouteville dans le mémo.', 'Compare les dates : prends celle de son auto.'],
    },
    {
      ...P.duree,
      q: 'L’industrialisation change-t-elle tout en un seul jour ?',
      a: 'non, elle dure longtemps',
      wrong: [
        { label: 'oui, en un seul jour', why: 'Le mémo dit que l’âge industriel dure longtemps.' },
        { label: 'oui, dès la première machine', why: 'Une seule machine ne change pas tout d’un coup.' },
        { label: 'non, elle ne touche qu’un métier', why: 'Elle touche tous les secteurs qui produisent.' },
      ],
      gap: ['L’industrialisation est un long changement : elle s’inscrit dans la ', '.', ['durée', 'duree']],
      indice: 'Le mot commence par « du ».',
      etapes: [
        'Pense au temps que prennent les changements.',
        'Relis le début du mémo : regarde le mot « longtemps ».',
      ],
    },
  ],
  paires3: [
    ['Le charbon', 'la première énergie'],
    ['Le pétrole', 'l’énergie suivante'],
    ['Papin', 'la vapeur en 1687'],
  ],
  paires5: [
    ['Le charbon', 'la première énergie'],
    ['Le pétrole', 'l’énergie suivante'],
    ['Papin', 'la vapeur en 1687'],
    ['Watt', 'le brevet de 1769'],
    ['Lenoir', 'le moteur de 1860'],
  ],
  ordre: {
    reperes: FRISE_MACHINES.map((r) => r.label),
    reponse: '1687, 1769, 1860, puis 1884',
    indice: 'Retrouve la date de chaque nom.',
    etapes: [
      'Commence par la première description de la machine à vapeur.',
      'Termine par l’auto à essence ; place les deux autres entre.',
    ],
  },
  libres: [
    {
      ...P.energies,
      q: 'Écris le nom de la première grande énergie de l’âge industriel.',
      accepted: CHARBON,
      traps: [
        { text: 'pétrole', why: 'Le pétrole vient après.' },
        { text: 'bois', why: 'Le bois n’est pas une des deux énergies du mémo.' },
      ],
      indice: 'Le mémo la cite en premier.',
      etapes: ['Pense aux machines du début de l’âge industriel.', 'Retrouve la première énergie du mémo.'],
    },
    {
      ...P.energies,
      q: 'Écris le nom de la grande énergie qui vient après le charbon.',
      accepted: PETROLE,
      traps: [
        { text: 'charbon', why: 'Le charbon vient en premier.' },
        { text: 'vapeur', why: 'La vapeur fait bouger la machine, mais ce n’est pas la seconde énergie du mémo.' },
      ],
      indice: 'Le mémo la cite après le mot « puis ».',
      etapes: ['Lis la première phrase du mémo.', 'Garde la seconde énergie de la phrase.'],
    },
    {
      ...P.papin,
      q: 'Écris le nom de famille de celui qui décrit la vapeur en 1687.',
      accepted: PAPIN,
      traps: [
        { text: 'Watt', why: 'Watt agit plus tard, en 1769.' },
        { text: 'Lenoir', why: 'Lenoir invente un moteur en 1860.' },
      ],
      indice: 'Son prénom est Denis.',
      etapes: ['Cherche la date la plus ancienne du mémo.', 'Écris le nom lié à cette date.'],
    },
    {
      ...P.ecossais,
      q: 'Écris le nom de famille de l’Écossais au brevet de 1769.',
      accepted: WATT,
      traps: [
        { text: 'Papin', why: 'Papin vit avant : sa description date de 1687.' },
        { text: 'Lenoir', why: 'Lenoir invente un moteur en 1860.' },
      ],
      indice: 'Son prénom est James.',
      etapes: ['Repère la date 1769.', 'Écris le nom de famille lié à ce brevet.'],
    },
    {
      ...P.watt,
      q: 'Écris l’année du brevet déposé par Watt.',
      accepted: an('1769'),
      traps: [
        { text: '1765', why: 'En 1765, Watt met au point une pièce de la machine.' },
        { text: '1687', why: '1687, c’est la description de Papin.' },
      ],
      indice: 'C’est au XVIIIe siècle.',
      etapes: ['Pense à la date écrite à côté de Watt.', 'Vérifie qu’elle vient après celle de Papin.'],
    },
    {
      ...P.lenoir,
      q: 'Écris le nom de famille de l’inventeur d’un moteur en 1860.',
      accepted: LENOIR,
      traps: [
        { text: 'Watt', why: 'Watt dépose un brevet en 1769.' },
        { text: 'Delamare-Debouteville', why: 'Il construit une auto à essence en 1884.' },
      ],
      indice: 'Son nom commence par « Le ».',
      etapes: ['Trouve la date 1860 dans le mémo.', 'Écris le nom de celui qui invente ce moteur.'],
    },
  ],
  docs: [
    {
      title: 'Au musée',
      lines: [
        'Au musée, un panneau parle d’une machine à vapeur.',
        'En 1687, un savant la décrit pour la première fois.',
        'Plus loin, on voit un brevet daté de 1769.',
      ],
      qs: [
        {
          ...P.papin,
          q: 'Écris le nom de famille du savant de la ligne 2.',
          accepted: PAPIN,
          traps: [
            { text: 'Watt', why: 'Watt est lié au brevet de la ligne 3.' },
            { text: 'Lenoir', why: 'Lenoir invente un moteur en 1860.' },
          ],
          indice: 'Sers-toi de la date de la ligne 2.',
          etapes: ['Relis la ligne 2 : note la date.', 'Rappelle-toi qui décrit la machine cette année-là.'],
        },
        {
          ...P.watt,
          q: 'Écris le nom de famille de l’auteur du brevet.',
          accepted: WATT,
          traps: [
            { text: 'Papin', why: 'Papin est le savant de la ligne 2.' },
            { text: 'Lenoir', why: 'Lenoir invente un moteur en 1860.' },
          ],
          indice: 'Sers-toi de la ligne 3.',
          etapes: ['Relis la ligne 3 : note la date du brevet.', 'Rappelle-toi l’Écossais lié à cette date.'],
        },
      ],
    },
    {
      title: 'Dans l’usine de Paul',
      lines: [
        'Au début de l’âge industriel, les machines de Paul ont besoin d’énergie.',
        'Il utilise la première grande énergie de cette époque.',
        'Plus tard, une autre grande énergie arrive.',
      ],
      qs: [
        {
          ...P.energies,
          q: 'Écris le nom de l’énergie de la ligne 2.',
          accepted: CHARBON,
          traps: [
            { text: 'pétrole', why: 'Le pétrole est l’énergie de la ligne 3.' },
            { text: 'bois', why: 'Le bois n’est pas une des deux énergies du mémo.' },
          ],
          indice: 'C’est la première énergie du mémo.',
          etapes: ['Relis la ligne 2 : cherche le mot « première ».', 'Rappelle-toi les deux énergies, dans l’ordre.'],
        },
        {
          ...P.energies,
          q: 'Écris le nom de l’énergie de la ligne 3.',
          accepted: PETROLE,
          traps: [
            { text: 'charbon', why: 'Le charbon est l’énergie de la ligne 2.' },
            { text: 'vapeur', why: 'La vapeur ne figure pas parmi les deux grandes énergies du mémo.' },
          ],
          indice: 'Elle arrive après la première énergie.',
          etapes: ['Relis la ligne 3 : une autre énergie arrive.', 'Prends la seconde énergie du mémo.'],
        },
      ],
    },
    {
      title: 'Le carnet de Léa',
      lines: [
        'En 1860, un inventeur crée un moteur.',
        'Vingt-quatre ans plus tard, une des premières autos à essence naît.',
      ],
      qs: [
        {
          ...P.essence,
          q: 'Calcule : écris l’année de naissance de cette auto.',
          accepted: an('1884'),
          traps: [
            { text: '1836', why: 'Il faut ajouter les années, pas les enlever.' },
            { text: '1860', why: '1860 est l’année du moteur de la ligne 1.' },
          ],
          indice: 'Sers-toi des deux lignes.',
          etapes: ['Lis l’année de la ligne 1.', 'Ajoute le nombre d’années de la ligne 2.'],
        },
        {
          ...P.lenoir,
          q: 'Écris le nom de famille de l’inventeur de la ligne 1.',
          accepted: LENOIR,
          traps: [
            { text: 'Watt', why: 'Watt dépose un brevet en 1769.' },
            { text: 'Delamare-Debouteville', why: 'Il est lié à l’auto à essence de 1884.' },
          ],
          indice: 'Pense au moteur de 1860.',
          etapes: ['Relis la ligne 1 : note l’année.', 'Rappelle-toi qui invente un moteur cette année-là.'],
        },
      ],
    },
  ],
};

// ——— Notion 2 : le travail ———

const FRISE_TRAVAIL: readonly Repere[] = [
  { ...P.jardiniere, label: 'Le magasin La Belle Jardinière apparaît', date: '1824' },
  { ...P.louvre, label: 'Les Galeries du Louvre ouvrent', date: '1855' },
  { ...P.germinal, label: 'Le roman Germinal paraît', date: '1885' },
  { ...P.courrieres, label: 'La catastrophe de Courrières a lieu', date: '1906' },
];

const travail: NotionCm2 = {
  id: 'hcm2-travail',
  title: 'Travailler à la mine, à l’usine, à l’atelier, au grand magasin',
  memo: [
    'On travaille à la **mine**, à l’**usine**, à l’**atelier** ou au **grand magasin**.',
    'Zola enquête aux mines d’Anzin pour Germinal (1885) : **berlines**, cheval, enfant ; en 1906, **catastrophe** à Courrières.',
    '**Grands magasins** : Belle Jardinière (1824), Louvre (1855) ; prix affichés ; Bon Marché : deux repas par jour et par employé.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Avant d’écrire Germinal, le romancier Émile Zola est allé enquêter dans les mines d’Anzin.',
    source: P.anzin.source,
    citation: P.anzin.quote,
  },
  frise: FRISE_TRAVAIL,
  faits: [
    {
      ...P.lieux,
      q: 'Où descend un mineur pour travailler ?',
      a: 'à la mine',
      wrong: [
        { label: 'au grand magasin', why: 'Au grand magasin, on vend des marchandises.' },
        { label: 'à l’atelier', why: 'À l’atelier, on fabrique ou on répare des objets.' },
        { label: 'à l’usine', why: 'À l’usine, on fabrique avec des machines.' },
      ],
      gap: ['Pour tirer du charbon, le mineur descend à la ', '.', ['mine']],
      indice: 'Le nom du métier ressemble au nom du lieu.',
      etapes: ['Pense à un lieu souvent placé sous terre.', 'Cherche le mot de la même famille que « mineur ».'],
    },
    {
      ...P.unites,
      q: 'Que sont les usines et les ateliers ?',
      a: 'des lieux où l’on travaille et produit',
      wrong: [
        { label: 'des maisons pour les familles', why: 'On y vient pour travailler, pas pour habiter.' },
        { label: 'des commerces à rayons', why: 'Cela décrit plutôt un grand magasin.' },
        { label: 'des galeries sous terre', why: 'Les galeries se trouvent à la mine.' },
      ],
      gap: ['L’usine et l’atelier sont des lieux de ', '.', ['travail', 'production', 'fabrication']],
      indice: 'Pense à ce que font les ouvriers là-bas.',
      etapes: [
        'Imagine un ouvrier à l’usine et un autre à l’atelier.',
        'Cherche ce qui est commun à ces deux endroits.',
      ],
    },
    {
      ...P.anzin,
      q: 'Dans les mines de quelle ville Zola va-t-il enquêter ?',
      a: 'Anzin',
      wrong: [
        { label: 'Courrières', why: 'Courrières est le lieu de la catastrophe de 1906.' },
        { label: 'Montsou', why: 'Montsou est la ville du roman Germinal, pas celle de l’enquête.' },
        { label: 'Paris', why: 'Le mémo nomme une autre ville pour l’enquête.' },
      ],
      gap: ['Zola enquête dans les mines d’', ' avant d’écrire Germinal.', ['Anzin']],
      indice: 'Son nom commence par « An ».',
      etapes: ['Cherche le mot « enquête » dans le mémo.', 'Lis le nom de la ville placé à côté.'],
    },
    {
      ...P.berlines,
      q: 'Dans la mine, qu’est-ce qu’un « train de berlines » ?',
      a: 'une file de petits wagons',
      wrong: [
        { label: 'un train de voyageurs', why: 'Ce train roule sous terre, dans la mine.' },
        { label: 'une équipe de mineurs', why: 'Les berlines sont des wagons, pas des personnes.' },
        { label: 'un groupe de lampes', why: 'Les lampes éclairent, les berlines roulent.' },
      ],
      gap: ['Zola entend rouler un train de ', ' (mot en b).', ['berlines', 'berline']],
      indice: 'Le mot commence par « b ».',
      etapes: ['Imagine des wagons qui roulent à la file sous terre.', 'Cherche leur nom dans le mémo.'],
    },
    {
      ...P.cheval,
      q: 'Dans la mine vue par Zola, qui traîne les berlines ?',
      a: 'un cheval',
      wrong: [
        { label: 'une locomotive', why: 'Zola voit un animal, pas une machine.' },
        { label: 'un enfant', why: 'L’enfant est assis dessus : il conduit.' },
        { label: 'un ingénieur', why: 'L’ingénieur marche devant le visiteur.' },
      ],
      gap: ['Dans la mine, un ', ' blanc traîne les berlines.', ['cheval']],
      indice: 'C’est un grand animal blanc.',
      etapes: ['Rappelle-toi ce que Zola aperçoit sous terre.', 'Choisis l’animal cité dans le mémo.'],
    },
    {
      ...P.courrieres,
      q: 'Où a lieu la catastrophe minière de 1906 ?',
      a: 'à Courrières',
      wrong: [
        { label: 'à Anzin', why: 'Anzin est la ville de l’enquête de Zola.' },
        { label: 'à Montsou', why: 'Montsou est la ville du roman Germinal.' },
        { label: 'à Paris', why: 'Le mémo nomme un autre lieu pour 1906.' },
      ],
      gap: ['En 1906, une catastrophe frappe la mine de ', '.', ['Courrières', 'Courrieres']],
      indice: 'Son nom commence par « Cou ».',
      etapes: ['Cherche la date 1906 dans le mémo.', 'Lis le nom du lieu placé après.'],
    },
    {
      ...P.pratiques,
      q: 'Dans le grand magasin du roman de Zola, comment sont les prix ?',
      a: 'fixes et affichés',
      wrong: [
        { label: 'discutés avec chaque client', why: 'Un prix fixe ne se discute pas.' },
        { label: 'cachés jusqu’au paiement', why: 'Dans ce magasin, les prix sont montrés à tous.' },
        { label: 'choisis par le client', why: 'Le client ne choisit pas un prix fixe.' },
      ],
      gap: ['Dans ce grand magasin, les prix sont fixes et ', ' (mot en a).', ['affichés', 'affiches']],
      indice: 'On peut les lire sans demander.',
      etapes: ['Imagine des prix écrits sur de petites affiches.', 'Cherche le mot qui veut dire « montrés à tous ».'],
    },
    {
      ...P.repas,
      q: 'Au Bon Marché, combien de repas par jour a chaque employé ?',
      a: 'deux repas',
      wrong: [
        { label: 'un repas', why: 'Le règlement en prévoit davantage.' },
        { label: 'trois repas', why: 'Le règlement en prévoit moins.' },
        { label: 'aucun repas', why: 'Le magasin nourrit ses employés.' },
      ],
      gap: ['Au Bon Marché, chaque employé a droit à ', ' repas par jour.', ['deux', '2']],
      indice: 'Cherche le nombre écrit à la fin du mémo.',
      etapes: ['Repère le nom Bon Marché dans le mémo.', 'Lis le nombre de repas juste après.'],
    },
  ],
  paires3: [
    ['La mine', 'on y tire le charbon'],
    ['Le grand magasin', 'on y vend beaucoup'],
    ['L’usine', 'des machines y fabriquent'],
  ],
  paires5: [
    ['La mine', 'on y tire le charbon'],
    ['Le grand magasin', 'on y vend beaucoup'],
    ['L’usine', 'des machines y fabriquent'],
    ['Germinal', 'un roman de Zola'],
    ['Courrières', 'la catastrophe de 1906'],
  ],
  ordre: {
    reperes: FRISE_TRAVAIL.map((r) => r.label),
    reponse: '1824, 1855, 1885, puis 1906',
    indice: 'Les grands magasins viennent avant le roman.',
    etapes: [
      'Place les deux magasins avant le roman Germinal.',
      'Termine par la catastrophe ; range les magasins entre eux.',
    ],
  },
  libres: [
    {
      ...P.anzin,
      q: 'Écris le nom de la ville des mines visitées par Zola.',
      accepted: ANZIN,
      traps: [
        { text: 'Courrières', why: 'Courrières est le lieu de la catastrophe de 1906.' },
        { text: 'Montsou', why: 'Montsou est la ville du roman.' },
      ],
      indice: 'Son nom commence par « An ».',
      etapes: ['Pense à l’enquête faite avant le roman.', 'Écris le nom de la ville.'],
    },
    {
      ...P.unites,
      q: 'Écris le nom de la petite pièce où l’on fabrique avec des outils.',
      accepted: ATELIER,
      traps: [
        { text: 'usine', why: 'Une usine est un grand bâtiment avec des machines.' },
        { text: 'mine', why: 'À la mine, on tire le charbon.' },
      ],
      indice: 'Le mot commence par « a ».',
      etapes: ['Pense à un lieu plus petit qu’une usine.', 'Retrouve le mot dans la liste des lieux de travail.'],
    },
    {
      ...P.germinal,
      q: 'Écris le titre du roman de Zola paru en 1885.',
      accepted: GERMINAL,
      traps: [
        { text: 'Au Bonheur des dames', why: 'Ce roman parle d’un grand magasin.' },
        { text: 'Montsou', why: 'Montsou est la ville du roman, pas son titre.' },
      ],
      indice: 'Le titre commence par « G ».',
      etapes: ['Pense au roman sur la mine.', 'Écris son titre.'],
    },
    {
      ...P.lieux,
      q: 'Écris les deux mots qui nomment un commerce comme le Bon Marché.',
      accepted: MAGASIN,
      traps: [
        { text: 'atelier', why: 'À l’atelier, on fabrique ou on répare.' },
        { text: 'usine', why: 'À l’usine, on fabrique avec des machines.' },
      ],
      indice: 'Il s’écrit en deux mots.',
      etapes: ['Pense à un commerce avec de nombreux rayons.', 'Écris les deux mots utilisés dans le mémo.'],
    },
    {
      ...P.enfant,
      q: 'Écris qui conduit la première berline chez Zola.',
      accepted: ENFANT,
      traps: [
        { text: 'cheval', why: 'Le cheval traîne les berlines, mais il ne conduit pas.' },
        { text: 'ingénieur', why: 'L’ingénieur marche devant le visiteur.' },
      ],
      indice: 'C’est une personne très jeune.',
      etapes: ['Pense à qui est assis sur le premier wagon.', 'Écris la personne citée dans le mémo.'],
    },
    {
      ...P.courrieres,
      q: 'Écris l’année de la catastrophe de Courrières.',
      accepted: an('1906'),
      traps: [
        { text: '1885', why: '1885 est l’année du roman Germinal.' },
        { text: '1855', why: '1855 est l’année des Galeries du Louvre.' },
      ],
      indice: 'C’est au début du XXe siècle.',
      etapes: ['Cherche le mot « Courrières » dans le mémo.', 'Écris l’année placée juste avant.'],
    },
  ],
  docs: [
    {
      title: 'Sous terre',
      lines: [
        'La galerie est sombre, un roulement approche.',
        'De petits wagons de mine arrivent à la file.',
        'Un jeune garçon, assis sur le premier, les conduit.',
      ],
      qs: [
        {
          ...P.berlines,
          q: 'Écris le nom de ces petits wagons.',
          accepted: BERLINES,
          traps: [
            { text: 'galeries', why: 'La galerie est le couloir sous terre.' },
            { text: 'locomotives', why: 'Le texte parle de wagons, pas de machines qui tirent.' },
          ],
          indice: 'Le mot commence par « b ».',
          etapes: ['Relis la ligne 2 : ce sont des wagons.', 'Rappelle-toi leur nom dans le mémo.'],
        },
        {
          ...P.cheval,
          q: 'Chez Zola, quel animal tire ces wagons ? Écris son nom.',
          accepted: CHEVAL,
          traps: [
            { text: 'âne', why: 'Zola nomme un autre animal.' },
            { text: 'bœuf', why: 'Les bœufs tirent la charrue aux champs.' },
          ],
          indice: 'Pense à l’animal blanc que Zola aperçoit.',
          etapes: ['Rappelle-toi le texte de Zola sur la mine.', 'Écris l’animal que le mémo cite.'],
        },
      ],
    },
    {
      title: 'Au rayon des tissus',
      lines: [
        'À Paris, Lina entre au Bon Marché.',
        'Elle voit des rayons immenses et beaucoup de clients.',
        'À midi, les employés vont manger sur place.',
      ],
      qs: [
        {
          ...P.lieux,
          q: 'Écris les deux mots qui nomment ce type de commerce.',
          accepted: MAGASIN,
          traps: [
            { text: 'atelier', why: 'Le texte montre des rayons et des clients.' },
            { text: 'usine', why: 'Aucune machine ne fabrique d’objets ici.' },
          ],
          indice: 'Il s’écrit en deux mots.',
          etapes: ['Relis la ligne 2 : rayons et clients.', 'Rappelle-toi le nom de ce lieu de travail.'],
        },
        {
          ...P.repas,
          q: 'Au Bon Marché, écris le nombre de repas offerts par jour à chaque employé.',
          accepted: DEUX,
          traps: [
            { text: '1', why: 'Le règlement en prévoit davantage.' },
            { text: '3', why: 'Le règlement en prévoit moins.' },
          ],
          indice: 'Sers-toi du mémo, pas seulement du texte.',
          etapes: ['Relis la ligne 3 : les employés mangent.', 'Rappelle-toi le nombre écrit dans le mémo.'],
        },
      ],
    },
    {
      title: 'Deux lieux de travail',
      lines: [
        'Jules entre dans un grand bâtiment plein de machines.',
        'Sa tante travaille dans une petite pièce avec des ciseaux.',
        'Tous les deux fabriquent des objets.',
      ],
      qs: [
        {
          ...P.outils,
          q: 'Écris le nom du lieu de travail de Jules.',
          accepted: USINE,
          traps: [
            { text: 'atelier', why: 'L’atelier est la petite pièce de la tante.' },
            { text: 'mine', why: 'Le texte ne parle pas de charbon.' },
          ],
          indice: 'Pense au grand bâtiment.',
          etapes: ['Relis la ligne 1 : grand bâtiment et machines.', 'Choisis le lieu de travail qui correspond.'],
        },
        {
          ...P.unites,
          q: 'Écris le nom du lieu de travail de la tante.',
          accepted: ATELIER,
          traps: [
            { text: 'usine', why: 'L’usine est le grand bâtiment de Jules.' },
            { text: 'mine', why: 'Le texte ne parle pas de charbon.' },
          ],
          indice: 'Pense à la petite pièce.',
          etapes: ['Relis la ligne 2 : petite pièce et ciseaux.', 'Rappelle-toi le mot pour ce petit lieu.'],
        },
      ],
    },
  ],
};

// ——— Notion 3 : la ville industrielle ———

const FRISE_VILLE: readonly Repere[] = [
  { ...P.haussmann, label: 'Les grands travaux d’Haussmann commencent', date: '1853' },
  { ...P.hbm, label: 'La loi sur les HBM est votée', date: '1894' },
  { ...P.metroTravaux, label: 'Les premiers travaux du métro commencent', date: '1898' },
  { ...P.metroLigne, label: 'La première ligne du métro ouvre', date: '1900' },
];

const ville: NotionCm2 = {
  id: 'hcm2-ville-industrielle',
  title: 'La ville industrielle',
  memo: [
    'Usines et commerces font grandir la **ville industrielle** ; de grands patrons bâtissent souvent des logements ouvriers.',
    'Le **préfet** Haussmann change Paris (1853-1870) : eau, gaz, travaux de nuit à l’électricité ; **expulsion** vers la **banlieue**.',
    '**HBM** (habitations à bon marché) : loi de 1894 ; **métro** de Paris : travaux dès 1898, ligne ouverte en 1900.',
  ],
  sens: {
    type: 'histoire',
    text: 'Avec le métro, on a pensé à des abonnements ouvriers pour aider les mal-logés à vivre en banlieue.',
    source: P.abonnements.source,
    citation: P.abonnements.quote,
  },
  frise: FRISE_VILLE,
  faits: [
    {
      ...P.haussmann,
      q: 'Quel préfet transforme Paris de 1853 à 1870 ?',
      a: 'Haussmann',
      wrong: [
        { label: 'Zola', why: 'Zola est un écrivain.' },
        { label: 'Papin', why: 'Papin décrit une machine à vapeur, en 1687.' },
        { label: 'Watt', why: 'Watt travaille sur la machine à vapeur.' },
      ],
      gap: ['Le préfet ', ' transforme Paris de 1853 à 1870.', ['Haussmann']],
      indice: 'Son nom commence par « H ».',
      etapes: ['Cherche le mot « préfet » dans le mémo.', 'Lis le nom placé juste après.'],
    },
    {
      ...P.villes,
      q: 'Que deviennent les villes avec les usines et le commerce ?',
      a: 'elles grandissent beaucoup',
      wrong: [
        { label: 'elles se vident', why: 'Les activités attirent au contraire du monde en ville.' },
        { label: 'elles restent petites', why: 'Les usines et le commerce les font grandir.' },
        { label: 'elles perdent leurs commerces', why: 'Les villes réunissent aussi le commerce.' },
      ],
      gap: ['Les usines et le commerce font ', ' les villes (mot en g).', ['grandir', 'grossir']],
      indice: 'Pense à la taille des villes.',
      etapes: ['Imagine de nouvelles usines autour d’une ville.', 'Cherche ce que fait alors la taille de la ville.'],
    },
    {
      ...P.reseaux,
      q: 'Quels réseaux sont créés pendant les travaux d’Haussmann ?',
      a: 'l’eau et le gaz',
      wrong: [
        { label: 'le téléphone et la radio', why: 'Le mémo cite deux autres réseaux.' },
        { label: 'le métro et le bus', why: 'La ligne de métro ouvre bien plus tard, en 1900.' },
        { label: 'les mines et les usines', why: 'Ce sont des lieux de travail, pas des réseaux.' },
      ],
      gap: ['Pendant ces travaux, Paris reçoit des réseaux d’eau et de ', '.', ['gaz']],
      indice: 'Il arrive souvent par des tuyaux.',
      etapes: ['Pense à ce qui circule dans des tuyaux.', 'Relis la phrase du mémo sur Haussmann.'],
    },
    {
      ...P.expulsion,
      q: 'Que subissent des habitants pauvres lors des travaux de Paris ?',
      a: 'l’expulsion',
      wrong: [
        { label: 'un logement neuf offert', why: 'Les habitants pauvres doivent au contraire partir.' },
        { label: 'une baisse de loyer', why: 'Le mémo parle d’habitants qui partent.' },
        { label: 'un voyage à la mine', why: 'Le mémo ne parle pas de départ vers la mine.' },
      ],
      gap: ['Chassés du centre, des habitants partent vers la ', ' (mot en b).', ['banlieue', 'banlieues']],
      indice: 'Ils doivent quitter leur maison.',
      etapes: ['Imagine des maisons démolies pour une grande rue.', 'Cherche ce qui arrive aux familles pauvres.'],
    },
    {
      ...P.logement,
      q: 'Quand les usines se multiplient, quel problème ont les ouvriers ?',
      a: 'trouver un logement',
      wrong: [
        { label: 'trouver une mine', why: 'Le problème posé concerne la maison des ouvriers.' },
        { label: 'trouver un préfet', why: 'Les ouvriers cherchent surtout où habiter.' },
        { label: 'trouver une charrue', why: 'La charrue sert aux champs.' },
      ],
      gap: ['Les nombreux ouvriers doivent trouver où se ', ' (mot en l).', ['loger']],
      indice: 'Pense à l’endroit où l’on dort.',
      etapes: ['Pense à de nombreux ouvriers qui arrivent en ville.', 'Cherche ce qu’il leur faut pour vivre là.'],
    },
    {
      ...P.cites,
      q: 'Qui construit souvent des logements pour les ouvriers au XIXe siècle ?',
      a: 'de grands patrons',
      wrong: [
        { label: 'le préfet Haussmann', why: 'Haussmann change Paris ; le mémo attribue ces logements à d’autres.' },
        { label: 'les ouvriers eux-mêmes', why: 'Le mémo dit que d’autres font bâtir leurs logements.' },
        { label: 'l’État surtout', why: 'Jusqu’au début du XXe siècle, ces projets sont surtout privés.' },
      ],
      gap: ['Souvent, de grands ', ' logent les ouvriers (mot en p).', ['patrons', 'patron']],
      indice: 'Ce sont les chefs des usines.',
      etapes: ['Pense à ceux qui dirigent les usines.', 'Relis la fin de la première phrase du mémo.'],
    },
    {
      ...P.hbm,
      q: 'Que veut dire HBM ?',
      a: 'habitations à bon marché',
      wrong: [
        { label: 'hôtels à bon marché', why: 'Le H veut dire « habitations ».' },
        { label: 'habitations à bon métier', why: 'Le M veut dire « marché ».' },
        { label: 'habitations au bord des mines', why: 'Le B veut dire « bon », et le M « marché ».' },
      ],
      gap: ['HBM veut dire « habitations à bon ', ' ».', ['marché', 'marche']],
      indice: 'Chaque lettre de HBM commence un mot.',
      etapes: ['Lis les lettres : H, puis B, puis M.', 'Retrouve la parenthèse placée après HBM.'],
    },
    {
      ...P.metroLigne,
      q: 'En quelle année ouvre la première ligne du métro de Paris ?',
      a: '1900',
      wrong: [
        { label: '1853', why: 'En 1853, les travaux d’Haussmann commencent.' },
        { label: '1894', why: '1894 est l’année de la loi sur les HBM.' },
        { label: '1898', why: 'En 1898, les premiers travaux commencent seulement.' },
      ],
      gap: ['La première ligne du métro de Paris ouvre en ', '.', ['1900']],
      indice: 'Elle ouvre après le début des travaux.',
      etapes: ['Cherche le mot « métro » dans le mémo.', 'Distingue le début des travaux et l’ouverture.'],
    },
  ],
  paires3: [
    ['Haussmann', 'le préfet de Paris'],
    ['HBM', 'logements peu chers'],
    ['Le métro', 'un train en ville'],
  ],
  paires5: [
    ['Haussmann', 'le préfet de Paris'],
    ['HBM', 'logements peu chers'],
    ['Le métro', 'un train en ville'],
    ['La banlieue', 'autour de la ville'],
    ['L’électricité', 'la lumière des chantiers'],
  ],
  ordre: {
    reperes: FRISE_VILLE.map((r) => r.label),
    reponse: '1853, 1894, 1898, puis 1900',
    indice: 'L’ouverture du métro vient en dernier.',
    etapes: [
      'Place en premier les grands travaux de Paris.',
      'Termine par l’ouverture du métro ; vérifie les premiers travaux avant.',
    ],
  },
  libres: [
    {
      ...P.haussmann,
      q: 'Écris le nom du préfet qui transforme Paris.',
      accepted: HAUSSMANN,
      traps: [
        { text: 'Zola', why: 'Zola est un écrivain.' },
        { text: 'Papin', why: 'Papin décrit une machine à vapeur.' },
      ],
      indice: 'Son nom commence par « H ».',
      etapes: ['Pense aux grands travaux de Paris.', 'Écris le nom du préfet qui les dirige.'],
    },
    {
      ...P.metroTravaux,
      q: 'Écris le nom court du train métropolitain de Paris.',
      accepted: avec(['le ', 'un '], 'métro', 'metro'),
      traps: [
        { text: 'tramway', why: 'Le nom cherché raccourcit « métropolitain ».' },
        { text: 'bus', why: 'Le nom cherché raccourcit « métropolitain ».' },
      ],
      indice: 'C’est le début du mot « métropolitain ».',
      etapes: ['Lis bien le mot « métropolitain ».', 'Garde seulement son début.'],
    },
    {
      ...P.hbm,
      q: 'Complète et écris le mot : « habitations à bon … ».',
      accepted: MARCHE,
      traps: [
        { text: 'prix', why: 'Le mot cherché commence par la lettre M.' },
        { text: 'compte', why: 'Le mot cherché commence par la lettre M.' },
      ],
      indice: 'C’est la lettre M de HBM.',
      etapes: ['Pense aux trois lettres HBM.', 'Cherche un mot qui commence par la dernière lettre.'],
    },
    {
      ...P.expulsion,
      q: 'Écris le nom des communes situées autour d’une grande ville.',
      accepted: BANLIEUE,
      traps: [
        { text: 'campagne', why: 'La campagne est le monde des champs.' },
        { text: 'usines', why: 'Les usines sont des lieux de travail.' },
      ],
      indice: 'Le mot commence par « b ».',
      etapes: ['Pense aux familles chassées du centre.', 'Écris le nom de l’endroit où elles partent.'],
    },
    {
      ...P.metroLigne,
      q: 'Écris l’année d’ouverture de la première ligne du métro parisien.',
      accepted: an('1900'),
      traps: [
        { text: '1898', why: '1898 est le début des premiers travaux.' },
        { text: '1894', why: '1894 est l’année de la loi HBM.' },
      ],
      indice: 'C’est une année ronde.',
      etapes: ['Distingue les travaux et l’ouverture.', 'Écris la date de l’ouverture.'],
    },
    {
      ...P.hbm,
      q: 'Écris l’année de la loi sur les HBM.',
      accepted: an('1894'),
      traps: [
        { text: '1853', why: 'En 1853, les travaux d’Haussmann commencent.' },
        { text: '1900', why: '1900 est l’année d’ouverture du métro.' },
      ],
      indice: 'C’est avant les travaux du métro.',
      etapes: ['Cherche le mot HBM dans le mémo.', 'Écris l’année de la loi.'],
    },
  ],
  docs: [
    {
      title: 'Le quartier de Gaspard',
      lines: [
        'En 1860, à Paris, des maisons sont démolies.',
        'Une large rue va les remplacer.',
        'La famille de Gaspard doit partir loin du centre.',
      ],
      qs: [
        {
          ...P.haussmann,
          q: 'Écris le nom du préfet qui dirige ces travaux.',
          accepted: HAUSSMANN,
          traps: [
            { text: 'Zola', why: 'Zola est un écrivain.' },
            { text: 'Watt', why: 'Watt travaille sur la machine à vapeur.' },
          ],
          indice: 'Sers-toi de l’année de la ligne 1.',
          etapes: ['Relis la ligne 1 : année et ville.', 'Rappelle-toi le préfet de cette période.'],
        },
        {
          ...P.expulsion,
          q: 'Écris le mot pour les alentours où la famille peut partir.',
          accepted: BANLIEUE,
          traps: [
            { text: 'campagne', why: 'La campagne est le monde des champs.' },
            { text: 'galerie', why: 'La galerie est un couloir de mine.' },
          ],
          indice: 'Le mot commence par « b ».',
          etapes: ['Relis la ligne 3 : la famille quitte le centre.', 'Cherche le nom des communes autour de Paris.'],
        },
      ],
    },
    {
      title: 'Le trajet de Rose',
      lines: [
        'À Paris, les loyers sont trop élevés.',
        'En 1900, la première ligne d’un nouveau train ouvre dans la ville.',
        'Ses premiers travaux ont commencé deux ans plus tôt.',
      ],
      qs: [
        {
          ...P.metroLigne,
          q: 'Écris le nom de ce nouveau train.',
          accepted: METRO,
          traps: [
            { text: 'tramway', why: 'Le mémo nomme un autre train pour 1900.' },
            { text: 'Scotte', why: 'Le train Scotte vise la campagne.' },
          ],
          indice: 'Le mot commence par « m ».',
          etapes: ['Relis la ligne 2 : année et nouveau train.', 'Rappelle-toi le train qui ouvre cette année-là.'],
        },
        {
          ...P.metroTravaux,
          q: 'Calcule : écris l’année où les premiers travaux commencent.',
          accepted: an('1898'),
          traps: [
            { text: '1902', why: 'Il faut enlever les années, pas les ajouter.' },
            { text: '1900', why: '1900 est l’année de l’ouverture.' },
          ],
          indice: 'Sers-toi des lignes 2 et 3.',
          etapes: ['Lis l’année de la ligne 2.', 'Enlève le nombre d’années de la ligne 3.'],
        },
      ],
    },
    {
      title: 'La cité près de l’usine',
      lines: [
        'Près de son usine, un patron fait bâtir des maisons.',
        'En 1894, une loi s’occupe de logements peu chers.',
        'En 1900, le métro ouvre à Paris.',
      ],
      qs: [
        {
          ...P.hbm,
          q: 'Écris les trois lettres qui nomment ces logements.',
          accepted: HBM,
          traps: [
            { text: 'HLM', why: 'Ce nom vient plus tard ; la loi de 1894 en emploie un autre.' },
            { text: 'HM', why: 'Il manque la lettre du mot « bon ».' },
          ],
          indice: 'La première lettre veut dire « habitations ».',
          etapes: ['Relis la ligne 2 : logements peu chers.', 'Rappelle-toi leur sigle de trois lettres.'],
        },
        {
          ...P.hbm,
          q: 'Calcule : combien d’années séparent la loi et le métro ?',
          accepted: SIX,
          traps: [
            { text: '4', why: 'Pars de la loi et va jusqu’à l’ouverture du métro.' },
            { text: '16', why: 'Il y a moins de dix ans entre ces deux dates.' },
          ],
          indice: 'Sers-toi des lignes 2 et 3.',
          etapes: ['Note les années des lignes 2 et 3.', 'Soustrais la plus petite de la plus grande.'],
        },
      ],
    },
  ],
};

// ——— Notion 4 : le monde rural ———

const rural: NotionCm2 = {
  id: 'hcm2-monde-rural',
  title: 'Le monde rural',
  memo: [
    'Le **monde rural**, c’est la **campagne** ; en 1846, un **seuil** d’environ 2 000 habitants la sépare de la ville.',
    'Rosa Bonheur peint des bœufs et leurs **charrues** (1848-1849) ; le **guano**, un **engrais**, augmente les **rendements**.',
    'La campagne donne **denrées** et **main-d’œuvre** paysanne ; le train Scotte (vapeur, sans rails) est pensé pour la campagne.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Des crottes d’oiseaux, entassées pendant des milliers d’années, ont aidé à faire grimper les récoltes.',
    source: P.engrais.source,
    citation: P.engrais.quote,
  },
  faits: [
    {
      ...P.seuil,
      q: 'En 1846, vers combien d’habitants sépare-t-on campagne et ville ?',
      a: '2 000 habitants',
      wrong: [
        { label: '500 habitants', why: 'Le seuil du mémo est plus élevé.' },
        { label: '20 000 habitants', why: 'Le seuil du mémo est dix fois plus petit.' },
        { label: '5 000 habitants', why: 'Le seuil du mémo est moins élevé.' },
      ],
      gap: ['En 1846, le seuil est d’environ ', ' habitants.', ['2000', '2 000', 'deux mille']],
      indice: 'Le nombre contient trois zéros.',
      etapes: ['Cherche l’année 1846 dans le mémo.', 'Lis le nombre d’habitants écrit à côté.'],
    },
    {
      ...P.labour,
      q: 'Quels animaux tirent les charrues sur le tableau de Rosa Bonheur ?',
      a: 'des bœufs',
      wrong: [
        { label: 'des chevaux', why: 'Le tableau montre d’autres animaux.' },
        { label: 'des ânes', why: 'Le tableau montre d’autres animaux.' },
        { label: 'des moutons', why: 'Le tableau montre d’autres animaux.' },
      ],
      gap: [
        'Sur le tableau de Rosa Bonheur, des ',
        ' tirent les charrues (mot en b).',
        ['bœufs', 'boeufs', 'bœuf', 'boeuf'],
      ],
      indice: 'Le mot commence par « b ».',
      etapes: ['Imagine un champ et un gros attelage au travail.', 'Lis ce que le mémo dit du tableau.'],
    },
    {
      ...P.tableau,
      q: 'Qui peint ce labour avec des bœufs ?',
      a: 'Rosa Bonheur',
      wrong: [
        { label: 'Gustave Courbet', why: 'Le mémo donne un autre nom pour ce tableau.' },
        { label: 'Jean-François Millet', why: 'Le mémo donne un autre nom pour ce tableau.' },
        { label: 'Claude Monet', why: 'Le mémo donne un autre nom pour ce tableau.' },
      ],
      gap: ['Le tableau avec les bœufs est peint par Rosa ', '.', ['Bonheur']],
      indice: 'Son prénom est Rosa.',
      etapes: ['Cherche le mot « peint » dans le mémo.', 'Lis le prénom et le nom placés avant.'],
    },
    {
      ...P.engrais,
      q: 'Quel effet l’engrais appelé guano a-t-il sur les champs ?',
      a: 'il augmente les rendements',
      wrong: [
        { label: 'il baisse les rendements', why: 'Le guano fait au contraire récolter davantage.' },
        { label: 'il tire la charrue', why: 'Un engrais nourrit la terre : il ne tire rien.' },
        { label: 'il remplace les paysans', why: 'Un engrais nourrit la terre : il ne remplace personne.' },
      ],
      gap: [
        'Le guano fait beaucoup augmenter les ',
        ' (mot en r).',
        ['rendements', 'rendement', 'récoltes', 'récolte', 'recoltes', 'recolte'],
      ],
      indice: 'Pense à la quantité récoltée.',
      etapes: ['Pense à un champ qui reçoit un engrais.', 'Cherche ce qui augmente, d’après le mémo.'],
    },
    {
      ...P.denrees,
      q: 'Que fournit la campagne à l’industrie ?',
      a: 'des denrées agricoles',
      wrong: [
        { label: 'des minerais', why: 'Les minerais sortent des mines.' },
        { label: 'du charbon', why: 'Le charbon sort des mines.' },
        { label: 'des machines', why: 'Les machines ne poussent pas dans les champs.' },
      ],
      gap: ['La campagne fournit des denrées ', ' (mot en a).', ['agricoles', 'alimentaires']],
      indice: 'Pense à ce que les champs produisent.',
      etapes: ['Imagine les produits qui sortent des champs.', 'Cherche le groupe de mots qui les nomme.'],
    },
    {
      ...P.scotte,
      q: 'Pour quelles zones le train Scotte est-il notamment conçu ?',
      a: 'les zones rurales',
      wrong: [
        { label: 'les galeries de mine', why: 'Dans les mines roulent les berlines.' },
        { label: 'les ports de mer', why: 'Le mémo dit qu’il est pensé pour la campagne.' },
        { label: 'les grands magasins', why: 'Ce train ne circule pas dans un magasin.' },
      ],
      gap: ['Le train Scotte est conçu notamment pour les zones ', ' (mot en r).', ['rurales', 'rurale']],
      indice: 'Le mot veut dire « de la campagne ».',
      etapes: ['Relis la fin du mémo sur le train Scotte.', 'Cherche le mot qui désigne la campagne.'],
    },
    {
      ...P.paysans,
      q: 'Quelle main-d’œuvre rejoint les villes et les usines ?',
      a: 'la main-d’œuvre paysanne',
      wrong: [
        { label: 'la main-d’œuvre des marins', why: 'Le mémo parle de personnes venues de la campagne.' },
        { label: 'la main-d’œuvre des soldats', why: 'Le mémo parle de personnes venues de la campagne.' },
        { label: 'la main-d’œuvre des préfets', why: 'Un préfet n’est pas une main-d’œuvre de la campagne.' },
      ],
      gap: ['La main-d’œuvre venue des champs est dite ', ' (mot en p).', ['paysanne']],
      indice: 'Le mot vient de « paysan ».',
      etapes: ['Pense aux personnes qui travaillent aux champs.', 'Trouve l’adjectif formé sur leur nom.'],
    },
    {
      ...P.scotteVapeur,
      q: 'Grâce à quoi le train Scotte avance-t-il ?',
      a: 'à la vapeur',
      wrong: [
        { label: 'avec des bœufs', why: 'Les bœufs tirent la charrue, pas ce train.' },
        { label: 'avec des chevaux', why: 'Le mémo indique une autre force.' },
        { label: 'avec le vent', why: 'Le mémo indique une autre force.' },
      ],
      gap: ['Le train Scotte marche à la ', '.', ['vapeur']],
      indice: 'Elle vient de l’eau chauffée.',
      etapes: ['Pense à la machine de Papin et de Watt.', 'Relis la parenthèse du mémo sur ce train.'],
    },
  ],
  paires3: [
    ['La charrue', 'elle retourne la terre'],
    ['L’engrais', 'il aide à pousser'],
    ['Le monde rural', 'la campagne'],
  ],
  paires5: [
    ['La charrue', 'elle retourne la terre'],
    ['L’engrais', 'il aide à pousser'],
    ['Le monde rural', 'la campagne'],
    ['Rosa Bonheur', 'la peintre du labour'],
    ['Le train Scotte', 'un train sans rails'],
  ],
  libres: [
    {
      ...P.labour,
      q: 'Écris le nom de l’outil tiré par les bœufs au champ.',
      accepted: CHARRUE,
      traps: [
        { text: 'râteau', why: 'Le râteau se tient à la main.' },
        { text: 'berline', why: 'La berline est un wagon de mine.' },
      ],
      indice: 'Le mot commence par « ch ».',
      etapes: ['Imagine l’outil qui retourne la terre.', 'Retrouve son nom dans le mémo.'],
    },
    {
      ...P.rural,
      q: 'Écris l’adjectif du mémo qui désigne le monde de la campagne.',
      accepted: RURAL,
      traps: [
        { text: 'urbain', why: 'Urbain veut dire « de la ville ».' },
        { text: 'industriel', why: 'Industriel concerne les usines.' },
      ],
      indice: 'Le mot commence par « r ».',
      etapes: ['Pense au « monde » dont parle le mémo.', 'Écris le mot placé après « monde ».'],
    },
    {
      ...P.seuil,
      q: 'En 1846, écris le seuil d’habitants entre campagne et ville.',
      accepted: SEUIL,
      traps: [
        { text: '200', why: 'Il manque un zéro.' },
        { text: '20000', why: 'Il y a un zéro de trop.' },
      ],
      indice: 'C’est un nombre à quatre chiffres.',
      etapes: ['Cherche l’année 1846 dans le mémo.', 'Écris le nombre d’habitants.'],
    },
    {
      ...P.engrais,
      q: 'Écris le mot du mémo pour la quantité récoltée sur un champ.',
      accepted: [...RENDEMENT, ...RECOLTE],
      traps: [
        { text: 'seuil', why: 'Un seuil est une limite.' },
        { text: 'engrais', why: 'L’engrais aide à pousser, ce n’est pas la quantité.' },
      ],
      indice: 'Le guano le fait augmenter.',
      etapes: ['Pense à ce que le guano fait grandir.', 'Écris ce mot du mémo.'],
    },
    {
      ...P.engrais,
      q: 'Écris le nom de l’engrais naturel venu d’oiseaux.',
      accepted: GUANO,
      traps: [
        { text: 'charbon', why: 'Le charbon est une énergie.' },
        { text: 'denrées', why: 'Les denrées sont des produits, pas un engrais.' },
      ],
      indice: 'Le mot commence par « gu ».',
      etapes: ['Pense à l’engrais cité dans le mémo.', 'Écris son nom.'],
    },
    {
      ...P.tableau,
      q: 'Écris le nom de famille de la peintre Rosa.',
      accepted: BONHEUR,
      traps: [
        { text: 'Papin', why: 'Papin décrit une machine à vapeur.' },
        { text: 'Scotte', why: 'Scotte donne son nom à un train.' },
      ],
      indice: 'Ce nom désigne aussi une grande joie.',
      etapes: ['Pense au tableau avec des bœufs.', 'Écris le nom de famille de son auteure.'],
    },
  ],
  docs: [
    {
      title: 'La ferme de Louis',
      lines: [
        'Au XIXe siècle, Louis aide son père aux champs.',
        'Deux bœufs tirent un outil qui retourne la terre.',
        'Un engrais venu d’oiseaux fait pousser plus de blé.',
      ],
      qs: [
        {
          ...P.labour,
          q: 'Écris le nom de l’outil de la ligne 2.',
          accepted: CHARRUE,
          traps: [
            { text: 'râteau', why: 'Le râteau se tient à la main.' },
            { text: 'berline', why: 'La berline est un wagon de mine.' },
          ],
          indice: 'Le mot commence par « ch ».',
          etapes: ['Relis la ligne 2 : des bœufs tirent un outil.', 'Rappelle-toi le nom écrit dans le mémo.'],
        },
        {
          ...P.engrais,
          q: 'Écris le nom de l’engrais de la ligne 3.',
          accepted: GUANO,
          traps: [
            { text: 'charbon', why: 'Le charbon est une énergie.' },
            { text: 'pétrole', why: 'Le pétrole est une énergie.' },
          ],
          indice: 'Le mot commence par « gu ».',
          etapes: ['Relis la ligne 3 : un engrais venu d’oiseaux.', 'Rappelle-toi son nom dans le mémo.'],
        },
      ],
    },
    {
      title: 'Le colis de la vallée',
      lines: [
        'Un village n’a pas de chemin de fer.',
        'Un engin à vapeur sans rails y passe.',
        'Il emporte les produits des champs vers la ville.',
      ],
      qs: [
        {
          ...P.sansRail,
          q: 'Écris le nom donné à ce train sans rails.',
          accepted: SCOTTE,
          traps: [
            { text: 'métro', why: 'Le métro roule à Paris.' },
            { text: 'berline', why: 'La berline est un wagon de mine.' },
          ],
          indice: 'Son nom commence par « S ».',
          etapes: ['Relis la ligne 2 : vapeur et sans rails.', 'Retrouve le nom de ce train dans le mémo.'],
        },
        {
          ...P.denrees,
          q: 'Écris le mot qui nomme les produits de la ligne 3.',
          accepted: DENREES,
          traps: [
            { text: 'minerais', why: 'Les minerais sortent des mines.' },
            { text: 'machines', why: 'Les machines ne poussent pas dans les champs.' },
          ],
          indice: 'Le mot commence par « d ».',
          etapes: ['Relis la ligne 3 : les produits des champs.', 'Rappelle-toi le mot du mémo qui les nomme.'],
        },
      ],
    },
    {
      title: 'La sœur de Louis',
      lines: [
        'La sœur de Louis quitte les champs.',
        'Elle part travailler dans une usine, en ville.',
        'Beaucoup d’autres personnes font comme elle.',
      ],
      qs: [
        {
          ...P.paysans,
          q: 'Complète et écris : cette main-d’œuvre venue des champs est …',
          accepted: PAYSANNE,
          traps: [
            { text: 'urbaine', why: 'Urbaine veut dire « de la ville ».' },
            { text: 'industrielle', why: 'Elle vient des champs, pas des usines.' },
          ],
          indice: 'Le mot vient de « paysan ».',
          etapes: ['Relis la ligne 1 : la sœur vient des champs.', 'Trouve l’adjectif lié aux paysans.'],
        },
        {
          ...P.paysans,
          q: 'Écris le mot du mémo qui nomme l’ensemble des personnes au travail.',
          accepted: MAIN_D_OEUVRE,
          traps: [
            { text: 'campagne', why: 'La campagne est le lieu, pas les travailleurs.' },
            { text: 'denrées', why: 'Les denrées sont des produits.' },
          ],
          indice: 'Le mot contient « main ».',
          etapes: ['Pense aux personnes qui partent travailler.', 'Retrouve le mot du mémo avec « main ».'],
        },
      ],
    },
  ],
};

export const NOTIONS: readonly NotionCm2[] = [energies, travail, ville, rural];

/** Notion guidée du CM2 : mention de la classe et sources de la frise ajoutées au modèle commun. */
function skill(n: NotionCm2): Skill {
  const base = notionGuidee(n, SOURCE, CREDIT);
  const frise = (n.frise ?? []).flatMap((r) => (r.source ? [r.source] : []));
  return {
    ...base,
    lesson: { ...base.lesson, source: PROGRAMME, sources: [...new Set([...(base.lesson.sources ?? []), ...frise])] },
  };
}

export const SKILLS: readonly Skill[] = NOTIONS.map(skill);
