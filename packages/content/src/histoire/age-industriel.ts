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
const ATELIER = [...avec(['l’', 'un ', 'à l’', 'dans un '], 'atelier'), 'atelier de couture', 'un atelier de couture'];
const USINE = [...avec(['l’', 'une ', 'à l’', 'dans une '], 'usine'), ...avec(['la ', 'une '], 'fabrique')];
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
const PAYSANNE = ['paysanne', 'rurale', 'agricole', 'campagnarde'];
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
    'Pendant le long âge industriel, les **machines** utilisent le **charbon**, puis le **pétrole**.',
    'Papin décrit une **machine à vapeur** en 1687, puis Watt dépose un **brevet** en 1769.',
    'Lenoir invente un **moteur** en 1860, puis Delamare-Debouteville construit une auto à essence en 1884.',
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
        { label: 'le pétrole', why: 'Le pétrole devient une grande énergie après le charbon.' },
        { label: 'le bois', why: 'Les grandes énergies de cette époque sont le charbon, puis le pétrole.' },
        { label: 'le vent', why: 'Les grandes énergies de cette époque sont le charbon, puis le pétrole.' },
      ],
      gap: ['À l’âge industriel, on utilise d’abord le ', ', puis le pétrole.', ['charbon']],
      indice: 'Les premières grandes usines en ont besoin.',
      etapes: [
        'Pense à l’ordre des deux grandes énergies.',
        'Retiens que le charbon sert d’abord. Le pétrole arrive ensuite.',
      ],
    },
    {
      ...P.energies,
      q: 'Quelle grande énergie vient après le charbon ?',
      a: 'le pétrole',
      wrong: [
        { label: 'le bois', why: 'Les grandes énergies de cette époque sont le charbon, puis le pétrole.' },
        {
          label: 'la force des chevaux',
          why: 'Les grandes énergies de cette époque sont le charbon, puis le pétrole.',
        },
        { label: 'le vent', why: 'Les grandes énergies de cette époque sont le charbon, puis le pétrole.' },
      ],
      gap: ['Le charbon vient d’abord, puis le ', '.', ['pétrole', 'petrole']],
      indice: 'On s’en sert beaucoup après la première grande énergie.',
      etapes: [
        'Pense que le charbon sert en premier aux machines.',
        'Place ensuite l’autre grande énergie, un liquide tiré du sol.',
      ],
    },
    {
      ...P.papin,
      q: 'Qui décrit le premier une machine à vapeur, en 1687 ?',
      a: 'Denis Papin',
      wrong: [
        { label: 'James Watt', why: 'Watt vient plus tard : son brevet date de 1769.' },
        { label: 'Étienne Lenoir', why: 'Lenoir invente un moteur bien plus tard, en 1860.' },
        { label: 'Delamare-Debouteville', why: 'Il construit une auto à essence, bien plus tard, en 1884.' },
      ],
      gap: ['En 1687, Denis ', ' décrit une machine à vapeur.', ['Papin']],
      indice: 'Il est bien plus ancien que les autres inventeurs.',
      etapes: [
        'Pense à la toute première description de cette machine.',
        'Retiens qu’en 1687, Denis Papin la décrit avant les autres.',
      ],
    },
    {
      ...P.watt,
      q: 'Qui dépose un brevet en 1769, après des recherches sur la vapeur ?',
      a: 'James Watt',
      wrong: [
        { label: 'Denis Papin', why: 'Papin travaille avant : sa description date de 1687.' },
        { label: 'Étienne Lenoir', why: 'Lenoir invente un moteur plus tard, en 1860.' },
        { label: 'Delamare-Debouteville', why: 'Il construit une auto à essence, en 1884.' },
      ],
      gap: ['James ', ' dépose un brevet en 1769.', ['Watt']],
      indice: 'Cet ingénieur écossais veut rendre un moteur plus efficace.',
      etapes: [
        'Pense à l’ingénieur écossais qui améliore la machine à vapeur.',
        'Retiens que James Watt dépose son brevet en 1769.',
      ],
    },
    {
      ...P.lenoir,
      q: 'Qu’invente Lenoir en 1860 ?',
      a: 'un moteur',
      wrong: [
        { label: 'la machine à vapeur', why: 'Papin la décrit bien avant, en 1687.' },
        { label: 'une auto à essence', why: 'Cette auto est construite plus tard, en 1884.' },
        { label: 'la machine à coudre', why: 'En 1860, Lenoir invente un moteur, pas une machine à coudre.' },
      ],
      gap: ['En 1860, Lenoir invente un ', '.', ['moteur', 'moteur à combustion interne']],
      indice: 'Cette invention arrive avant l’auto à essence.',
      etapes: [
        'Imagine ce qu’il faut pour faire avancer un véhicule.',
        'Retiens que Lenoir place son invention sur un véhicule.',
      ],
    },
    {
      ...P.essence,
      q: 'En quelle année Delamare-Debouteville construit-il son auto à essence ?',
      a: '1884',
      wrong: [
        { label: '1687', why: 'En 1687, Papin décrit une machine à vapeur.' },
        { label: '1860', why: 'En 1860, Lenoir invente un moteur : cette auto vient après.' },
        { label: '1769', why: 'En 1769, Watt dépose un brevet.' },
      ],
      gap: ['Delamare-Debouteville construit son auto à essence en ', '.', ['1884']],
      indice: 'Cette auto naît après le moteur de Lenoir.',
      etapes: ['Pense que le moteur de Lenoir date de 1860.', 'Cherche une date plus récente, vingt-quatre ans après.'],
    },
    {
      ...P.duree,
      q: 'L’industrialisation change-t-elle tout en un seul jour ?',
      a: 'non, elle dure longtemps',
      wrong: [
        { label: 'oui, en un seul jour', why: 'Les changements de l’industrie prennent beaucoup de temps.' },
        { label: 'oui, dès la première machine', why: 'Une seule machine ne change pas tout d’un coup.' },
        {
          label: 'non, elle ne touche qu’un métier',
          why: 'Elle touche tous les secteurs qui produisent des objets ou des biens.',
        },
      ],
      gap: ['Les changements de l’âge industriel prennent beaucoup de ', '.', ['temps']],
      indice: 'Une seule journée ne suffit pas.',
      etapes: [
        'Pense qu’on ne construit pas toutes les usines en un jour.',
        'Retiens que l’industrie change les choses peu à peu, pendant des années.',
      ],
    },
  ],
  paires3: [
    ['Le charbon', 'la première énergie'],
    ['Le pétrole', 'l’énergie suivante'],
    ['Papin', 'la machine à vapeur, 1687'],
  ],
  paires5: [
    ['Le charbon', 'la première énergie'],
    ['Le pétrole', 'l’énergie suivante'],
    ['Papin', 'la machine à vapeur, 1687'],
    ['Watt', 'le brevet de 1769'],
    ['Lenoir', 'le moteur de 1860'],
  ],
  ordre: {
    reperes: FRISE_MACHINES.map((r) => r.label),
    reponse: '1687, 1769, 1860, puis 1884',
    indice: 'La machine à vapeur vient avant les moteurs.',
    etapes: [
      'Place d’abord Papin en 1687, puis Watt en 1769.',
      'Place ensuite le moteur de 1860. Termine par l’auto de 1884.',
    ],
  },
  libres: [
    {
      ...P.energies,
      q: 'Écris le nom de la première grande énergie de l’âge industriel.',
      accepted: CHARBON,
      traps: [
        { text: 'pétrole', why: 'Le pétrole vient après.' },
        { text: 'bois', why: 'Les grandes énergies de cette époque sont le charbon, puis le pétrole.' },
      ],
      indice: 'Le mot commence par « ch ».',
      etapes: [
        'Pense aux premières grandes usines et à leur combustible.',
        'Retiens que cette roche noire sert avant le pétrole.',
      ],
    },
    {
      ...P.energies,
      q: 'Écris le nom de la grande énergie qui vient après le charbon.',
      accepted: PETROLE,
      traps: [
        { text: 'charbon', why: 'Le charbon vient en premier.' },
        { text: 'vapeur', why: 'La vapeur fait bouger une machine. La grande énergie suivante est liquide.' },
      ],
      indice: 'Le mot commence par « p ».',
      etapes: [
        'Pense que le charbon est la première grande énergie.',
        'Cherche le liquide du sol qui sert ensuite aux machines.',
      ],
    },
    {
      ...P.papin,
      q: 'Écris le nom de famille de celui qui décrit une machine à vapeur en 1687.',
      accepted: PAPIN,
      traps: [
        { text: 'Watt', why: 'Watt agit plus tard, en 1769.' },
        { text: 'Lenoir', why: 'Lenoir invente un moteur en 1860.' },
      ],
      indice: 'Son prénom est Denis.',
      etapes: [
        'Pense à la date la plus ancienne de cette histoire.',
        'Souviens-toi du savant Denis qui décrit la machine le premier.',
      ],
    },
    {
      ...P.watt,
      q: 'Écris le nom de famille de l’inventeur au brevet de 1769.',
      accepted: WATT,
      traps: [
        { text: 'Papin', why: 'Papin vit avant : sa description date de 1687.' },
        { text: 'Lenoir', why: 'Lenoir invente un moteur en 1860.' },
      ],
      indice: 'Son prénom est James.',
      etapes: [
        'Pense à l’ingénieur écossais qui étudie la vapeur.',
        'Souviens-toi de James : son brevet date de 1769.',
      ],
    },
    {
      ...P.watt,
      q: 'Écris l’année du brevet déposé par Watt.',
      accepted: an('1769'),
      traps: [
        { text: '1765', why: 'En 1765, Watt met au point une pièce pour la vapeur.' },
        { text: '1687', why: 'En 1687, Papin décrit une machine à vapeur.' },
      ],
      indice: 'C’est au XVIIIe siècle.',
      etapes: ['Pense que Watt travaille après Papin.', 'Cherche l’année qui vient quatre ans après 1765.'],
    },
    {
      ...P.lenoir,
      q: 'Écris le nom de famille de l’inventeur d’un moteur en 1860.',
      accepted: LENOIR,
      traps: [
        { text: 'Watt', why: 'Watt dépose un brevet en 1769.' },
        { text: 'Delamare-Debouteville', why: 'Il construit une auto à essence en 1884.' },
      ],
      indice: 'Son prénom est Étienne.',
      etapes: [
        'Pense à l’inventeur français qui place un moteur sur un véhicule.',
        'Souviens-toi d’Étienne, actif en 1860.',
      ],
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
          etapes: [
            'Relis la ligne 2 et note la date.',
            'Souviens-toi : en 1687, Denis décrit la première machine à vapeur.',
          ],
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
          etapes: ['Relis la ligne 3 et note la date du brevet.', 'Pense à James, l’ingénieur écossais de ce brevet.'],
        },
      ],
    },
    {
      title: 'Dans l’usine de Paul',
      lines: [
        'L’usine de Paul brûle d’abord une roche noire tirée du sol.',
        'Bien plus tard, elle utilise un liquide noir tiré du sol.',
      ],
      qs: [
        {
          ...P.energies,
          q: 'Écris le nom de l’énergie de la ligne 1.',
          accepted: CHARBON,
          traps: [
            { text: 'pétrole', why: 'Le pétrole est liquide : il correspond à la ligne 2.' },
            { text: 'bois', why: 'Le bois n’est pas une roche tirée du sol.' },
          ],
          indice: 'C’est la première grande énergie de cette époque.',
          etapes: [
            'Relis la ligne 1 : repère les mots « roche noire ».',
            'Pense à la roche que les mineurs sortent du sol.',
          ],
        },
        {
          ...P.energies,
          q: 'Écris le nom de l’énergie de la ligne 2.',
          accepted: PETROLE,
          traps: [
            { text: 'charbon', why: 'Le charbon est solide : il correspond à la ligne 1.' },
            { text: 'vapeur', why: 'La vapeur vient de l’eau chauffée, pas du sol.' },
          ],
          indice: 'Elle arrive après la première grande énergie.',
          etapes: ['Relis la ligne 2 : repère le mot « liquide ».', 'Pense à l’énergie qui suit le charbon.'],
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
          indice: 'Son prénom est Étienne.',
          etapes: [
            'Relis la ligne 1 et note l’année.',
            'Souviens-toi du Français Étienne qui invente un moteur alors.',
          ],
        },
      ],
    },
  ],
};

// ——— Notion 2 : le travail ———

const travail: NotionCm2 = {
  id: 'hcm2-travail',
  title: 'Travailler à la mine, à l’usine, à l’atelier, au grand magasin',
  memo: [
    'On travaille à la **mine**, à l’**usine**, à l’**atelier** ou au **grand magasin**.',
    'Pour son roman Germinal, Zola visite les mines d’Anzin, avec leurs **berlines**.',
    'Au Bon Marché, un grand magasin, chaque employé reçoit deux repas par jour.',
  ],
  sens: {
    type: 'savais-tu',
    text: 'Pour écrire Germinal, son roman sur la mine, Émile Zola s’est rendu dans les mines d’Anzin.',
    source: P.zolaMine.source,
    citation: P.zolaMine.quote,
  },
  faits: [
    {
      ...P.lieux,
      q: 'Où descend un mineur pour travailler ?',
      a: 'à la mine',
      wrong: [
        { label: 'au grand magasin', why: 'Au grand magasin, on vend des marchandises.' },
        { label: 'à l’atelier', why: 'À l’atelier, on fabrique ou on répare des objets.' },
        { label: 'à l’usine', why: 'À l’usine, on fabrique des objets avec des machines.' },
      ],
      gap: ['Pour tirer du charbon, le mineur descend à la ', '.', ['mine', 'fosse']],
      indice: 'C’est de là qu’on sort le charbon.',
      etapes: ['Pense que le charbon se trouve sous terre.', 'Cherche le mot de la même famille que « mineur ».'],
    },
    {
      ...P.unites,
      q: 'Que sont les usines et les ateliers ?',
      a: 'des lieux où l’on travaille et produit',
      wrong: [
        { label: 'des maisons pour les familles', why: 'On y vient pour travailler, pas pour habiter.' },
        { label: 'des commerces à rayons', why: 'Un commerce à rayons vend : c’est un grand magasin.' },
        { label: 'des galeries sous terre', why: 'Les galeries sous terre se trouvent à la mine.' },
      ],
      gap: ['L’usine et l’atelier sont des lieux de ', '.', ['travail', 'production', 'fabrication']],
      indice: 'Pense à ce que font les ouvriers là-bas.',
      etapes: [
        'Imagine un ouvrier à l’usine et un autre à l’atelier.',
        'Compare : tous les deux viennent y fabriquer des objets.',
      ],
    },
    {
      ...P.bonMarche,
      q: 'Qu’est-ce que le Bon Marché ?',
      a: 'un grand magasin',
      wrong: [
        { label: 'une mine', why: 'Une mine fournit du charbon : le Bon Marché vend des marchandises.' },
        { label: 'un atelier', why: 'Un atelier est petit : le Bon Marché est un immense commerce.' },
        { label: 'une usine', why: 'Une usine fabrique avec des machines : le Bon Marché vend.' },
      ],
      gap: ['Le Bon Marché est un grand ', '.', ['magasin']],
      indice: 'On y va pour faire des achats.',
      etapes: [
        'Imagine un immense commerce de Paris avec de nombreux rayons.',
        'Retiens que le Bon Marché vend toutes sortes de marchandises.',
      ],
    },
    {
      ...P.anzin,
      q: 'Dans les mines de quelle ville Zola va-t-il enquêter ?',
      a: 'Anzin',
      wrong: [
        { label: 'Courrières', why: 'Zola se rend dans les mines d’Anzin, pas à Courrières.' },
        { label: 'Montsou', why: 'Montsou est la ville du roman Germinal, pas celle de l’enquête.' },
        { label: 'Paris', why: 'Zola se rend dans les mines d’Anzin, pas à Paris.' },
      ],
      gap: ['Zola enquête dans les mines d’', ' pour son roman Germinal.', ['Anzin']],
      indice: 'Ses mines aident Zola à préparer son roman.',
      etapes: [
        'Pense que Zola veut bien connaître la vie à la mine.',
        'Retiens qu’il va se documenter dans les mines d’Anzin.',
      ],
    },
    {
      ...P.zolaMine,
      q: 'Quel roman Zola consacre-t-il à la mine ?',
      a: 'Germinal',
      wrong: [
        { label: 'Au Bonheur des dames', why: 'Ce roman de Zola montre un grand magasin.' },
        { label: 'Montsou', why: 'Montsou est la ville du roman, pas son titre.' },
        { label: 'Anzin', why: 'Anzin est le lieu de l’enquête, pas un titre.' },
      ],
      gap: ['Zola consacre à la mine un roman : ', '.', ['Germinal']],
      indice: 'Zola le prépare avec une enquête sur le terrain.',
      etapes: [
        'Pense au roman de Zola sur les mineurs.',
        'Distingue-le d’Au Bonheur des dames, qui parle d’un grand magasin.',
      ],
    },
    {
      ...P.berlines,
      q: 'Dans la mine, qu’est-ce qu’un « train de berlines » ?',
      a: 'une file de petits wagons',
      wrong: [
        { label: 'un train de voyageurs', why: 'Ce train roule sous terre et transporte surtout du charbon.' },
        { label: 'une équipe de mineurs', why: 'Les berlines sont des wagons, pas des personnes.' },
        { label: 'un groupe de lampes', why: 'Les lampes éclairent, les berlines roulent.' },
      ],
      gap: ['Zola entend rouler un train de ', ' (mot en b).', ['berlines', 'berline']],
      indice: 'On les entend rouler dans les galeries.',
      etapes: [
        'Imagine des wagons qui roulent à la file sous terre.',
        'Retiens qu’une berline est un petit wagon de mine.',
      ],
    },
    {
      ...P.repas,
      q: 'Au Bon Marché, combien de repas par jour a chaque employé ?',
      a: 'deux repas',
      wrong: [
        { label: 'un repas', why: 'Le règlement en donne davantage à chaque employé.' },
        { label: 'trois repas', why: 'Le règlement en donne moins.' },
        { label: 'aucun repas', why: 'Le magasin nourrit ses employés.' },
      ],
      gap: ['Au Bon Marché, chaque employé a droit à ', ' repas par jour.', ['deux', '2']],
      indice: 'Le magasin nourrit son personnel.',
      etapes: [
        'Pense au règlement du Bon Marché pour les repas.',
        'Retiens que chaque employé a deux repas complets par jour.',
      ],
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
    ['Les berlines', 'des wagons de mine'],
  ],
  libres: [
    {
      ...P.anzin,
      q: 'Écris le nom de la ville des mines visitées par Zola.',
      accepted: ANZIN,
      traps: [
        { text: 'Courrières', why: 'Zola se rend dans les mines d’une autre ville.' },
        { text: 'Montsou', why: 'Montsou est la ville du roman.' },
      ],
      indice: 'Il y va pour préparer son roman sur la mine.',
      etapes: [
        'Pense à l’enquête de Zola pour Germinal.',
        'Souviens-toi que ces mines sont dans une ville commençant par « An ».',
      ],
    },
    {
      ...P.zolaMine,
      q: 'Écris le titre du roman de Zola sur la mine.',
      accepted: GERMINAL,
      traps: [
        { text: 'Au Bonheur des dames', why: 'Ce roman parle d’un grand magasin.' },
        { text: 'Montsou', why: 'Montsou est la ville du roman, pas son titre.' },
      ],
      indice: 'Le titre commence par « G ».',
      etapes: [
        'Pense au roman préparé dans les mines d’Anzin.',
        'Distingue-le d’Au Bonheur des dames, sur un grand magasin.',
      ],
    },
    {
      ...P.lieux,
      q: 'Écris les deux mots qui nomment un commerce comme le Bon Marché.',
      accepted: MAGASIN,
      traps: [
        { text: 'atelier', why: 'À l’atelier, on fabrique ou on répare.' },
        { text: 'usine', why: 'À l’usine, on fabrique avec des machines.' },
      ],
      indice: 'Pense à un commerce avec de nombreux rayons.',
      etapes: [
        'Imagine un immense commerce où travaillent des vendeuses.',
        'Trouve un mot pour sa taille, puis un mot pour ce commerce.',
      ],
    },
    {
      ...P.berlines,
      q: 'Écris le nom des petits wagons qui roulent dans la mine.',
      accepted: BERLINES,
      traps: [
        { text: 'galeries', why: 'La galerie est le couloir sous terre.' },
        { text: 'locomotives', why: 'Une locomotive tire un train : on cherche les wagons.' },
      ],
      indice: 'Le mot commence par « b ».',
      etapes: [
        'Imagine des wagons chargés de charbon sous terre.',
        'Souviens-toi du « train » que Zola entend rouler dans la galerie.',
      ],
    },
    {
      ...P.repas,
      q: 'Écris le nombre de repas par jour de chaque employé du Bon Marché.',
      accepted: DEUX,
      traps: [
        { text: '1', why: 'Le règlement en donne davantage.' },
        { text: '3', why: 'Le règlement en donne moins.' },
      ],
      indice: 'Pense au règlement du magasin sur la nourriture.',
      etapes: [
        'Pense que le magasin offre la nourriture à son personnel.',
        'Souviens-toi du nombre de repas complets donnés chaque jour.',
      ],
    },
  ],
  docs: [
    {
      title: 'Sous terre',
      lines: [
        'La galerie est sombre, un roulement approche.',
        'De petits wagons pleins de charbon arrivent à la file.',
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
          etapes: [
            'Relis la ligne 2 : ce sont des wagons.',
            'Souviens-toi du « train » que Zola entend dans la galerie.',
          ],
        },
        {
          ...P.lieux,
          q: 'Écris le nom du lieu de travail où se passe ce texte.',
          accepted: avec(['la ', 'une ', 'à la ', 'dans une ', 'dans la '], 'mine'),
          traps: [
            { text: 'usine', why: 'Une usine n’a pas de galerie sous terre.' },
            { text: 'atelier', why: 'Un atelier ne reçoit pas de wagons de charbon.' },
          ],
          indice: 'Les indices sont la galerie et le charbon.',
          etapes: ['Relis les lignes 1 et 2.', 'Cherche où l’on sort le charbon du sol.'],
        },
      ],
    },
    {
      title: 'Au rayon des tissus',
      lines: [
        'Lina entre au Bon Marché, à Paris.',
        'Elle voit des rayons immenses et beaucoup de clients.',
        'Aujourd’hui, trois vendeuses y prennent tous leurs repas.',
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
          etapes: [
            'Relis la ligne 2 : rayons immenses et clients.',
            'Trouve un mot pour sa taille, puis un mot pour ce commerce.',
          ],
        },
        {
          ...P.repas,
          q: 'Calcule : combien de repas le magasin donne-t-il à ces vendeuses aujourd’hui ?',
          accepted: ['6', 'six', '6 repas', 'six repas'],
          traps: [
            { text: '3', why: 'Chaque vendeuse a droit à plus d’un repas.' },
            { text: '2', why: 'C’est le nombre pour une seule vendeuse.' },
          ],
          indice: 'Compte les repas d’une vendeuse, puis des trois.',
          etapes: [
            'Souviens-toi que chaque employé a deux repas par jour.',
            'Multiplie ce nombre par les trois vendeuses de la ligne 3.',
          ],
        },
      ],
    },
    {
      title: 'Deux lieux de travail',
      lines: [
        'Jules entre dans un grand bâtiment plein de machines.',
        'Sa tante coud des habits dans une petite pièce.',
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
          etapes: [
            'Relis la ligne 1 : grand bâtiment et machines.',
            'Choisis le lieu de travail où des machines fabriquent.',
          ],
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
          etapes: [
            'Relis la ligne 2 : petite pièce et couture.',
            'Cherche le nom d’un petit lieu où l’on fabrique à la main.',
          ],
        },
      ],
    },
  ],
};

// ——— Notion 3 : la ville industrielle ———

const FRISE_VILLE: readonly Repere[] = [
  { ...P.haussmann, label: 'Les grands travaux d’Haussmann commencent', date: '1853' },
  { ...P.hbm, label: 'La loi sur les HBM est votée', date: '1894' },
  { ...P.metroLigne, label: 'La première ligne du métro ouvre', date: '1900' },
];

const ville: NotionCm2 = {
  id: 'hcm2-ville-industrielle',
  title: 'La ville industrielle',
  memo: [
    'Les **villes** grandissent, des patrons logent des ouvriers, d’autres ouvriers vivent en **banlieue**.',
    'Dès 1853, le **préfet** Haussmann transforme Paris, d’où l’**expulsion** de familles pauvres.',
    'La loi **HBM** (habitations à bon marché) date de 1894, le **métro** ouvre en 1900.',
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
        { label: 'Zola', why: 'Zola est un écrivain, pas un préfet.' },
        { label: 'Papin', why: 'Papin décrit une machine à vapeur, en 1687.' },
        { label: 'Watt', why: 'Watt travaille sur la machine à vapeur.' },
      ],
      gap: ['Le préfet ', ' transforme Paris de 1853 à 1870.', ['Haussmann']],
      indice: 'Il dirige de grands travaux dans Paris.',
      etapes: [
        'Pense au préfet de la Seine qui change les rues de Paris.',
        'Retiens que Georges Eugène Haussmann remodèle la ville dès 1853.',
      ],
    },
    {
      ...P.villes,
      q: 'Que deviennent les villes avec les usines et le commerce ?',
      a: 'elles grandissent beaucoup',
      wrong: [
        { label: 'elles se vident', why: 'Les usines et le commerce attirent au contraire du monde.' },
        { label: 'elles restent petites', why: 'Les activités nouvelles font grandir les villes.' },
        { label: 'elles perdent leurs commerces', why: 'Les villes réunissent de plus en plus de commerces.' },
      ],
      gap: ['Les usines et le commerce font ', ' les villes (mot en g).', ['grandir', 'grossir', 'gonfler']],
      indice: 'Pense à la taille des villes.',
      etapes: [
        'Imagine de nouvelles usines et de nouveaux magasins en ville.',
        'Pense que beaucoup de gens viennent y travailler : la ville s’étend.',
      ],
    },
    {
      ...P.expulsion,
      q: 'Que subissent des habitants pauvres lors des travaux de Paris ?',
      a: 'l’expulsion',
      wrong: [
        { label: 'un logement neuf offert', why: 'Les habitants pauvres doivent au contraire partir.' },
        { label: 'une baisse de loyer', why: 'Les logements populaires deviennent rares et les loyers sont élevés.' },
        { label: 'un départ en vacances', why: 'Ils quittent leur logement parce qu’on les y oblige.' },
      ],
      gap: ['Chassées de chez elles, des familles subissent l’', ' (mot en e).', ['expulsion']],
      indice: 'Ils doivent quitter leur maison.',
      etapes: [
        'Imagine des maisons démolies pour ouvrir une large rue.',
        'Cherche le mot qui nomme ce départ forcé des familles pauvres.',
      ],
    },
    {
      ...P.logement,
      q: 'Quand les usines se multiplient, quel problème ont les ouvriers ?',
      a: 'trouver un logement',
      wrong: [
        { label: 'trouver une mine', why: 'Les ouvriers ont du travail : il leur manque un toit.' },
        { label: 'trouver un préfet', why: 'Les ouvriers cherchent surtout où habiter.' },
        { label: 'trouver une charrue', why: 'La charrue sert aux champs, pas en ville.' },
      ],
      gap: ['Les nombreux ouvriers doivent trouver où se ', ' (mot en l).', ['loger']],
      indice: 'Pense à l’endroit où l’on dort.',
      etapes: [
        'Pense à de nombreux ouvriers qui arrivent près des usines.',
        'Cherche ce qu’il leur faut pour dormir à l’abri.',
      ],
    },
    {
      ...P.cites,
      q: 'Qui construit souvent des logements pour les ouvriers au XIXe siècle ?',
      a: 'de grands patrons',
      wrong: [
        {
          label: 'le préfet Haussmann',
          why: 'Haussmann transforme Paris. Les cités ouvrières viennent souvent d’autres personnes.',
        },
        {
          label: 'les ouvriers eux-mêmes',
          why: 'Ces cités ouvrières sont bien souvent construites par de grands patrons.',
        },
        { label: 'les paysans', why: 'Les paysans travaillent aux champs : ils ne bâtissent pas ces cités.' },
      ],
      gap: ['Souvent, de grands ', ' logent les ouvriers (mot en p).', ['patrons', 'patron']],
      indice: 'Ils ont besoin d’ouvriers près de leur usine.',
      etapes: [
        'Pense à ceux qui dirigent les usines et emploient les ouvriers.',
        'Retiens qu’ils font souvent bâtir des cités pour leurs employés.',
      ],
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
      indice: 'Chaque grande lettre de HBM commence un mot.',
      etapes: ['Lis les lettres : H, puis B, puis M.', 'Cherche trois mots qui décrivent des logements peu chers.'],
    },
    {
      ...P.metroLigne,
      q: 'En quelle année ouvre la première ligne du métro de Paris ?',
      a: '1900',
      wrong: [
        { label: '1853', why: 'En 1853, Haussmann commence à transformer Paris.' },
        { label: '1894', why: 'En 1894, la loi sur les HBM est votée.' },
        { label: '1898', why: 'En 1898, les travaux du métro commencent seulement.' },
      ],
      gap: ['La première ligne du métro de Paris ouvre en ', '.', ['1900']],
      indice: 'Elle ouvre après la loi sur les HBM.',
      etapes: [
        'Pense que les travaux du métro commencent en 1898.',
        'Ajoute deux ans pour trouver l’ouverture de la première ligne.',
      ],
    },
  ],
  paires3: [
    ['Haussmann', 'le préfet de la Seine'],
    ['HBM', 'logements peu chers'],
    ['Le métro', 'un train en ville'],
  ],
  paires5: [
    ['Haussmann', 'le préfet de la Seine'],
    ['HBM', 'logements peu chers'],
    ['Le métro', 'un train en ville'],
    ['La banlieue', 'autour de la ville'],
    ['L’expulsion', 'un départ forcé'],
  ],
  ordre: {
    reperes: FRISE_VILLE.map((r) => r.label),
    reponse: '1853, 1894, puis 1900',
    indice: 'L’ouverture du métro vient en dernier.',
    etapes: [
      'Place en premier les travaux d’Haussmann, lancés en 1853.',
      'Place ensuite la loi de 1894. Termine par le métro de 1900.',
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
      etapes: [
        'Pense aux grands travaux de Paris à partir de 1853.',
        'Souviens-toi du préfet de la Seine, Georges Eugène.',
      ],
    },
    {
      ...P.metroLigne,
      q: 'Écris le nom du train de Paris dont la première ligne ouvre en 1900.',
      accepted: METRO,
      traps: [
        { text: 'tramway', why: 'La ligne ouverte à Paris en 1900 est celle d’un autre train.' },
        { text: 'bus', why: 'Un bus roule sur la route : on cherche un train.' },
      ],
      indice: 'Ce train transporte les habitants dans la ville.',
      etapes: [
        'Pense à un train construit pour circuler dans Paris.',
        'Souviens-toi que sa première ligne relie deux portes de Paris.',
      ],
    },
    {
      ...P.hbm,
      q: 'Complète et écris le mot : « habitations à bon … ».',
      accepted: MARCHE,
      traps: [
        { text: 'prix', why: 'Dans HBM, la dernière lettre est M.' },
        { text: 'compte', why: 'Dans HBM, la dernière lettre est M.' },
      ],
      indice: 'C’est la lettre M de HBM.',
      etapes: ['Pense aux trois lettres HBM.', 'Cherche un mot en « m » qui, avec « bon », veut dire pas cher.'],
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
      etapes: [
        'Pense aux familles pauvres qui s’éloignent du centre.',
        'Cherche le nom des communes qui entourent la grande ville.',
      ],
    },
    {
      ...P.metroLigne,
      q: 'Écris l’année d’ouverture de la première ligne du métro parisien.',
      accepted: an('1900'),
      traps: [
        { text: '1898', why: 'En 1898, les premiers travaux commencent.' },
        { text: '1894', why: '1894 est l’année de la loi HBM.' },
      ],
      indice: 'Elle ouvre après la loi sur les HBM.',
      etapes: ['Pense que les travaux commencent en 1898.', 'Ajoute deux ans pour trouver l’ouverture.'],
    },
    {
      ...P.hbm,
      q: 'Écris l’année de la loi sur les HBM.',
      accepted: an('1894'),
      traps: [
        { text: '1853', why: 'En 1853, les travaux d’Haussmann commencent.' },
        { text: '1900', why: '1900 est l’année d’ouverture du métro.' },
      ],
      indice: 'C’est avant l’ouverture du métro.',
      etapes: [
        'Pense à la loi qui aide à construire des logements peu chers.',
        'Retiens qu’elle est votée six ans avant le métro de 1900.',
      ],
    },
  ],
  docs: [
    {
      title: 'Le quartier de Gaspard',
      lines: [
        'En 1860, à Paris, la maison de Gaspard est démolie.',
        'Une large rue va la remplacer.',
        'Sa famille pauvre est obligée de partir.',
      ],
      qs: [
        {
          ...P.expulsion,
          q: 'Écris le mot qui nomme ce départ forcé.',
          accepted: avec(['l’', 'une '], 'expulsion'),
          traps: [
            { text: 'démolition', why: 'La démolition concerne la maison, pas le départ de la famille.' },
            { text: 'banlieue', why: 'La banlieue est un lieu, pas un départ.' },
          ],
          indice: 'Le mot commence par « e ».',
          etapes: [
            'Relis la ligne 3 : la famille doit partir.',
            'Cherche le nom du fait d’être chassé de son logement.',
          ],
        },
        {
          ...P.haussmann,
          q: 'Calcule : depuis combien d’années Haussmann transforme-t-il Paris ?',
          accepted: ['7', 'sept', '7 ans', 'sept ans'],
          traps: [
            { text: '17', why: 'Les travaux ne durent pas depuis si longtemps en 1860.' },
            { text: '10', why: 'Pars de l’année où les travaux commencent, pas d’une dizaine.' },
          ],
          indice: 'Sers-toi de l’année de la ligne 1.',
          etapes: [
            'Souviens-toi que les travaux d’Haussmann commencent en 1853.',
            'Soustrais cette année de celle de la ligne 1.',
          ],
        },
      ],
    },
    {
      title: 'Le trajet de Rose',
      lines: [
        'À Paris, les loyers sont trop élevés pour la famille de Rose.',
        'En 1900, la première ligne du métro ouvre.',
        'Ses premiers travaux ont commencé deux ans plus tôt.',
      ],
      qs: [
        {
          ...P.abonnements,
          q: 'Écris où les mal-logés pourraient s’installer grâce à des abonnements de train.',
          accepted: BANLIEUE,
          traps: [
            { text: 'centre', why: 'Au centre, les loyers sont trop élevés.' },
            { text: 'mine', why: 'Le texte parle de logement, pas de travail à la mine.' },
          ],
          indice: 'Le mot commence par « b ».',
          etapes: [
            'Relis la ligne 1 : les loyers sont trop chers.',
            'Cherche les communes autour de la ville, reliées par le train.',
          ],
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
          q: 'Écris les trois lettres qui nomment les logements de la ligne 2.',
          accepted: HBM,
          traps: [
            { text: 'HLM', why: 'HLM remplace HBM après la Seconde Guerre mondiale, bien après 1894.' },
            { text: 'HM', why: 'Il manque la lettre du mot « bon ».' },
          ],
          indice: 'La première lettre veut dire « habitations ».',
          etapes: [
            'Relis la ligne 2 : logements peu chers.',
            'Prends les premières lettres de « habitations », « bon » et « marché ».',
          ],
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
    'En 1846, un **seuil** d’environ 2 000 habitants sépare **monde rural** et villes.',
    'Rosa Bonheur peint des bœufs à la **charrue**, et le **guano** augmente les **rendements**.',
    'La campagne donne des **denrées** à l’industrie et de la **main-d’œuvre** aux villes.',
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
        { label: '500 habitants', why: 'La limite choisie en 1846 est environ quatre fois plus haute.' },
        { label: '20 000 habitants', why: 'Ce nombre est dix fois trop grand pour la limite de 1846.' },
        { label: '5 000 habitants', why: 'La limite choisie en 1846 est moins haute.' },
      ],
      gap: ['En 1846, le seuil est d’environ ', ' habitants.', ['2000', '2 000', 'deux mille']],
      indice: 'Le nombre contient trois zéros.',
      etapes: [
        'Pense qu’en 1846, on classe les communes selon leurs habitants.',
        'Retiens que la limite est d’environ deux milliers d’habitants.',
      ],
    },
    {
      ...P.labour,
      q: 'Quels animaux tirent les charrues sur le tableau de Rosa Bonheur ?',
      a: 'des bœufs',
      wrong: [
        { label: 'des chevaux', why: 'Sur ce tableau, deux attelages de six bœufs tirent les charrues.' },
        { label: 'des ânes', why: 'Sur ce tableau, deux attelages de six bœufs tirent les charrues.' },
        {
          label: 'des moutons',
          why: 'Les moutons ne tirent pas la charrue. Sur ce tableau, deux attelages de six bœufs tirent les charrues.',
        },
      ],
      gap: [
        'Sur le tableau de Rosa Bonheur, des ',
        ' tirent les charrues (mot en b).',
        ['bœufs', 'boeufs', 'bœuf', 'boeuf'],
      ],
      indice: 'Ces gros animaux avancent attelés ensemble.',
      etapes: [
        'Imagine un labour avec de gros animaux à la robe claire.',
        'Retiens que deux attelages de ces animaux tirent les charrues.',
      ],
    },
    {
      ...P.tableau,
      q: 'Qui peint le tableau « Labourage nivernais », avec ses bœufs ?',
      a: 'Rosa Bonheur',
      wrong: [
        { label: 'Gustave Courbet', why: 'L’État a commandé ce tableau à Rosa Bonheur en 1848.' },
        { label: 'Jean-François Millet', why: 'L’État a commandé ce tableau à Rosa Bonheur en 1848.' },
        { label: 'Claude Monet', why: 'L’État a commandé ce tableau à Rosa Bonheur en 1848.' },
      ],
      gap: ['Le tableau « Labourage nivernais » est peint par Rosa ', '.', ['Bonheur']],
      indice: 'L’État commande ce tableau en 1848.',
      etapes: [
        'Pense à la peintre qui représente souvent des animaux.',
        'Retiens que Rosa Bonheur achève ce tableau en 1849.',
      ],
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
      indice: 'Pense à ce que le champ donne au paysan.',
      etapes: [
        'Pense à un champ nourri avec un engrais d’oiseaux.',
        'Retiens que le champ produit alors beaucoup plus.',
      ],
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
      etapes: [
        'Imagine les produits des champs envoyés vers les usines.',
        'Cherche le groupe de mots qui nomme ces produits.',
      ],
    },
    {
      ...P.paysans,
      q: 'Quelle main-d’œuvre rejoint les villes et les usines ?',
      a: 'la main-d’œuvre paysanne',
      wrong: [
        {
          label: 'la main-d’œuvre des marins',
          why: 'Les villes sont surtout alimentées par des gens venus des champs.',
        },
        {
          label: 'la main-d’œuvre des soldats',
          why: 'Les villes sont surtout alimentées par des gens venus des champs.',
        },
        { label: 'la main-d’œuvre des préfets', why: 'Un préfet dirige : il ne vient pas travailler à l’usine.' },
      ],
      gap: ['La main-d’œuvre venue des champs est dite ', ' (mot en p).', ['paysanne']],
      indice: 'Elle vient de la campagne.',
      etapes: [
        'Pense aux personnes qui quittent les champs pour la ville.',
        'Trouve l’adjectif formé sur le nom « paysan ».',
      ],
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
    ['Les denrées', 'des produits des champs'],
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
      etapes: [
        'Imagine l’outil qui retourne la terre avant de semer.',
        'Souviens-toi que des bœufs le tirent sur le tableau.',
      ],
    },
    {
      ...P.rural,
      q: 'Écris l’adjectif qui désigne le monde de la campagne.',
      accepted: RURAL,
      traps: [
        { text: 'urbain', why: 'Urbain veut dire « de la ville ».' },
        { text: 'industriel', why: 'Industriel concerne les usines.' },
      ],
      indice: 'Le mot commence par « r ».',
      etapes: ['Pense à l’adjectif contraire de « urbain ».', 'Retiens qu’il qualifie les communes de campagne.'],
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
      etapes: [
        'Pense à la limite choisie pour classer les communes en 1846.',
        'Écris environ deux milliers d’habitants, en chiffres ou en lettres.',
      ],
    },
    {
      ...P.engrais,
      q: 'Écris ce que le guano fait augmenter.',
      accepted: [...RENDEMENT, ...RECOLTE, 'production', 'la production', 'les productions'],
      traps: [
        { text: 'seuil', why: 'Un seuil est une limite.' },
        { text: 'engrais', why: 'Le guano est lui-même un engrais.' },
      ],
      indice: 'Pense à ce que le champ donne au paysan.',
      etapes: ['Pense à un champ nourri avec du guano.', 'Cherche le mot pour ce que le champ produit.'],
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
      etapes: [
        'Pense aux crottes d’oiseaux entassées pendant des milliers d’années.',
        'Souviens-toi que des bateaux apportent cet engrais en Europe.',
      ],
    },
    {
      ...P.tableau,
      q: 'Écris le nom de famille de la peintre Rosa.',
      accepted: BONHEUR,
      traps: [
        { text: 'Papin', why: 'Papin décrit une machine à vapeur.' },
        { text: 'Zola', why: 'Zola est un écrivain.' },
      ],
      indice: 'Elle a peint les bœufs au labour.',
      etapes: [
        'Pense au tableau « Labourage nivernais », avec ses bœufs.',
        'Souviens-toi de la peintre qui l’achève en 1849.',
      ],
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
          etapes: [
            'Relis la ligne 2 : des bœufs tirent un outil.',
            'Cherche l’outil qui creuse la terre avant de semer.',
          ],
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
          etapes: [
            'Relis la ligne 3 : un engrais venu d’oiseaux.',
            'Souviens-toi de cet engrais apporté en Europe par bateau.',
          ],
        },
      ],
    },
    {
      title: 'Les produits du village',
      lines: [
        'En 1846, le village de Nina compte 800 habitants.',
        'Ses champs donnent du blé et des légumes.',
        'Une partie de ces produits part vers les usines.',
      ],
      qs: [
        {
          ...P.seuil,
          q: 'Écris l’adjectif qui qualifie ce village, d’après ses habitants.',
          accepted: ['rural', 'rurale'],
          traps: [
            { text: 'urbain', why: 'Une commune urbaine dépasse environ 2 000 habitants.' },
            { text: 'industriel', why: 'Le nombre d’habitants ne dit rien des usines.' },
          ],
          indice: 'Compare 800 avec la limite de 1846.',
          etapes: ['Relis la ligne 1 et note le nombre d’habitants.', 'Compare-le au seuil d’environ 2 000 habitants.'],
        },
        {
          ...P.denrees,
          q: 'Écris le mot, commençant par « d », qui nomme les produits de la ligne 3.',
          accepted: DENREES,
          traps: [
            { text: 'déchets', why: 'Le blé et les légumes servent : ce ne sont pas des déchets.' },
            { text: 'minerais', why: 'Les minerais sortent des mines.' },
          ],
          indice: 'Il désigne des produits comme le blé.',
          etapes: [
            'Relis les lignes 2 et 3 : des produits quittent les champs.',
            'Cherche le nom des produits agricoles qui alimentent l’industrie.',
          ],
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
          indice: 'Elle vient de la campagne.',
          etapes: [
            'Relis la ligne 1 : la sœur vient des champs.',
            'Trouve l’adjectif lié au métier de la famille aux champs.',
          ],
        },
        {
          ...P.paysans,
          q: 'Écris le nom donné à l’ensemble des personnes qui travaillent.',
          accepted: MAIN_D_OEUVRE,
          traps: [
            { text: 'campagne', why: 'La campagne est le lieu, pas les travailleurs.' },
            { text: 'denrées', why: 'Les denrées sont des produits.' },
          ],
          indice: 'Le mot contient « main ».',
          etapes: [
            'Pense à toutes les personnes qui partent travailler en ville.',
            'Cherche le mot composé avec « main » et « œuvre ».',
          ],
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
