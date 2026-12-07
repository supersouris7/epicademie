import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { generer, surDocument, type Modele } from './nutrition-kit.ts';
import { associer, choisir, completer, ecart, ecrire, ranger } from './nutrition5-kit.ts';

// ——— Le corps en activité : le devenir des aliments dans le tube digestif (digestion et absorption) ———

const NIVEAU1: readonly Modele[] = [
  choisir(
    'Quel liquide, produit dans la bouche, participe au début de la digestion ?',
    'La salive',
    [
      ['La bile', 'La bile se déverse dans l’intestin, pas dans la bouche.'],
      ['Le sang', 'Le sang circule dans les vaisseaux : il ne mouille pas les aliments dans la bouche.'],
    ],
    'Il humecte la bouche.',
    ['Pense à un morceau de pain que tu mâches.', 'Cherche le liquide qui le mouille dans ta bouche.'],
  ),
  choisir(
    'Dans quel organe en forme de poche les aliments sont-ils brassés ?',
    'L’estomac',
    [
      ['L’œsophage', 'L’œsophage conduit les aliments vers l’estomac.'],
      ['Les poumons', 'Les poumons appartiennent à l’appareil respiratoire.'],
    ],
    'Il se situe après l’œsophage.',
    ['Suis la bouchée que tu avales : elle descend.', 'Cherche la poche qui la mélange.'],
  ),
  choisir(
    'Que deviennent les aliments au cours de la digestion ?',
    'Ils sont transformés en nutriments',
    [
      ['Ils passent entiers dans le sang', 'Ils doivent d’abord être transformés.'],
      ['Ils sont changés en air', 'La digestion ne produit pas d’air : elle donne des nutriments.'],
    ],
    'Cherche les petites substances que le corps peut utiliser.',
    [
      'Pense à une tartine : elle ne passe pas telle quelle dans le sang.',
      'Cherche le nom des petites substances obtenues.',
    ],
  ),
  choisir(
    'Que font les dents sur les aliments ?',
    'Elles les broient',
    [
      ['Elles les absorbent', 'L’absorption est le passage vers le sang : elle a lieu dans l’intestin.'],
      ['Elles les transportent jusqu’à l’estomac', 'C’est l’œsophage qui conduit les aliments à l’estomac.'],
    ],
    'La mastication est une action mécanique.',
    ['Croque une pomme en pensée : observe l’action des dents.', 'Choisis le verbe qui décrit ce travail.'],
  ),
];

const NIVEAU2: readonly Modele[] = [
  choisir(
    'Au niveau de quelle partie du tube digestif les nutriments passent-ils dans le sang ?',
    'L’intestin grêle',
    [
      ['L’estomac', 'L’estomac brasse les aliments en bouillie : le passage cherché se fait plus loin.'],
      ['L’œsophage', 'L’œsophage ne fait que conduire les aliments.'],
      ['La bouche', 'La bouche broie et humecte les aliments.'],
    ],
    'Cet organe vient après l’estomac.',
    [
      'Suis le trajet : bouche, œsophage, estomac, puis la suite.',
      'Cherche le segment où les nutriments quittent le tube.',
    ],
  ),
  choisir(
    'Quel conduit mène les aliments avalés jusqu’à l’estomac ?',
    'L’œsophage',
    [
      ['La trachée', 'La trachée conduit l’air vers les bronches.'],
      ['L’intestin grêle', 'Il vient après l’estomac.'],
      ['Une artère', 'Une artère transporte du sang.'],
    ],
    'On le traverse juste après avoir avalé.',
    ['Pense au moment où tu avales une bouchée.', 'Cherche le conduit qui la mène à l’estomac.'],
  ),
  choisir(
    'La digestion transforme les aliments. De quelles sortes sont ces transformations ?',
    'Mécaniques et chimiques',
    [
      ['Seulement mécaniques', 'Broyer ne suffit pas : des transformations chimiques ont aussi lieu.'],
      ['Seulement chimiques', 'La mastication et le brassage sont des actions mécaniques.'],
      ['Seulement des échanges de gaz', 'Les échanges de gaz concernent la respiration, pas la digestion.'],
    ],
    'Pense aux dents, puis aux liquides digestifs.',
    [
      'Pense aux dents : elles agissent en broyant.',
      'Pense ensuite aux liquides digestifs, qui changent la nature des aliments.',
    ],
  ),
  associer(
    'Associe chaque élément à son action',
    [
      ['Les dents', 'broient les aliments'],
      ['La salive', 'mouille la bouche et participe à la digestion'],
      ['L’estomac', 'brasse les aliments et les change en bouillie'],
    ],
    'Pense à ce qui se passe dans la bouche, puis après.',
    ['Commence par ce qui se passe dans la bouche.', 'Termine avec la poche qui vient plus loin.'],
  ),
];

const NIVEAU3: readonly Modele[] = [
  ranger(
    'Range dans l’ordre le trajet des aliments dans le tube digestif.',
    ['bouche', 'œsophage', 'estomac', 'intestin grêle', 'gros intestin'],
    'Suis le chemin depuis le moment où tu mâches.',
    ['Commence là où tu mâches.', 'Suis la bouchée vers le bas, jusqu’à la dernière partie du tube.'],
  ),
  completer(
    'Complète la définition.',
    ['La ', ' transforme les aliments en ', ', que le corps peut utiliser.'],
    [['digestion'], ['nutriments', 'nutriment']],
    'Le premier mot désigne le phénomène, le second ce qui en sort.',
    ['Cherche le nom du phénomène qui transforme les aliments.', 'Puis trouve le nom des petites substances obtenues.'],
  ),
  ecrire(
    'Écris le nom du passage des produits de la digestion de l’intestin vers le sang.',
    ['absorption', 'l’absorption', 'absorption intestinale', "l'absorption"],
    [
      ['digestion', 'La digestion transforme les aliments ; on cherche le passage vers le sang.'],
      ['respiration', 'La respiration concerne les échanges de gaz.'],
    ],
    'Le mot commence par « ab ».',
    ['Distingue la transformation des aliments et leur passage dans le sang.', 'Cherche le nom de ce passage.'],
  ),
  ecrire(
    'Écris le nom du segment du tube digestif au niveau duquel les nutriments passent dans le sang.',
    [
      'intestin grêle',
      'l’intestin grêle',
      "l'intestin grêle",
      'intestin grele',
      'l’intestin grele',
      'l’intestin grèle',
      'intestin grèle',
    ],
    [
      [
        'gros intestin',
        'Le gros intestin est la dernière partie du tube digestif ; cherche le segment qui le précède.',
      ],
      ['estomac', 'L’estomac brasse les aliments : le passage des nutriments dans le sang se fait plus loin.'],
    ],
    'Il s’étend de la sortie de l’estomac au gros intestin.',
    ['Place-toi après l’estomac, avant le gros intestin.', 'Écris le nom de ce segment.'],
  ),
];

const NIVEAU4: readonly Modele[] = [
  associer(
    'Associe chaque organe à sa description',
    [
      ['Le foie', 'sécrète la bile'],
      ['Le pancréas', 'déverse des enzymes digestives dans l’intestin grêle'],
      ['L’œsophage', 'conduit les aliments vers l’estomac'],
      ['L’estomac', 'poche qui brasse les aliments'],
      ['Le gros intestin', 'dernière partie du tube digestif'],
    ],
    'Sépare les glandes qui déversent des liquides des segments du tube.',
    ['Repère les organes que les aliments traversent.', 'Repère ensuite ceux qui déversent un liquide dans le tube.'],
  ),
  choisir(
    'Quel organe sécrète la bile, déversée dans l’intestin au moment de la digestion ?',
    'Le foie',
    [
      ['L’estomac', 'L’estomac brasse les aliments : la bile ne vient pas de lui.'],
      ['Les glandes salivaires', 'Elles produisent la salive.'],
      ['Le cœur', 'Le cœur propulse le sang.'],
    ],
    'La bile s’accumule dans une vésicule rattachée à cet organe.',
    ['Pense aux organes qui aident la digestion sans contenir les aliments.', 'Cherche celui qui fabrique la bile.'],
  ),
  ecrire(
    'Écris le nom des minuscules saillies de la paroi de l’intestin grêle qui contiennent des capillaires sanguins.',
    [
      'villosités',
      'les villosités',
      'villosité',
      'villosités intestinales',
      'les villosités intestinales',
      'villosites',
      'villosité intestinale',
      'les villosites',
    ],
    [
      ['alvéoles', 'Les alvéoles sont dans les poumons.'],
      ['capillaires', 'Les capillaires sont à l’intérieur des saillies cherchées.'],
    ],
    'Le mot évoque un aspect velu ou velouté.',
    [
      'Imagine la paroi de l’intestin grêle vue de très près.',
      'Cherche le nom de ses petites bosses riches en capillaires.',
    ],
  ),
  ecrire(
    'Écris le nom des matières éliminées par l’organisme à la fin du trajet des aliments (au pluriel).',
    [
      'excréments',
      'les excréments',
      'matières fécales',
      'les matières fécales',
      'excrements',
      'selles',
      'les selles',
      'fèces',
      'les fèces',
      'matières fecales',
      'les matières fecales',
      'excrément',
    ],
    [
      ['nutriments', 'Les nutriments passent dans le sang : on cherche ce qui est éliminé.'],
      ['déchets', 'C’est un mot trop général : cherche le nom des déchets qui sortent du tube digestif.'],
      ['bile', 'La bile est un liquide qui sert à la digestion.'],
    ],
    'Cherche le mot désignant ce que le corps rejette.',
    ['Suis le tube digestif jusqu’au bout.', 'Cherche le nom de ce que le corps rejette.'],
  ),
];

const glucose = (rng: Parameters<Modele>[0]) => {
  const entree = rng.int(8, 10);
  const sortie = entree + rng.int(3, 6);
  const repas = rng.pick(['du pain', 'des pâtes', 'des fruits', 'du riz']);
  return {
    entree,
    sortie,
    lines: [
      `Après un repas contenant ${repas}, on mesure le glucose du sang (unité du capteur).`,
      `Sang qui arrive à la paroi de l’intestin grêle : glucose ${entree}.`,
      `Sang qui repart de la paroi de l’intestin grêle : glucose ${sortie}.`,
    ],
    releve: `Après un repas avec ${repas}, glucose du sang : ${entree} à l’arrivée à l’intestin grêle, ${sortie} au départ.`,
  };
};

const NIVEAU5: readonly Modele[] = [
  (rng) => {
    const g = glucose(rng);
    return surDocument(
      'Glucose du sang et intestin',
      g.lines,
      ecart(
        `${g.releve} De combien d’unités le glucose augmente-t-il au passage dans la paroi de l’intestin ?`,
        g.sortie,
        g.entree,
        'Compare la valeur de départ et la valeur d’arrivée.',
        ['Repère le glucose à l’arrivée, puis au départ.', 'Soustrais la première valeur de la seconde.'],
      ),
    );
  },
  (rng) => {
    const g = glucose(rng);
    return surDocument(
      'Glucose du sang et intestin',
      g.lines,
      choisir(
        `${g.releve} Quel phénomène cette mesure met-elle en évidence ?`,
        'L’absorption du glucose',
        [
          [
            'La respiration pulmonaire',
            'La mesure porte sur le glucose et sur l’intestin, pas sur des gaz et les poumons.',
          ],
          ['La mastication', 'La mastication broie les aliments dans la bouche.'],
          ['La fabrication de glucose par le sang', 'Le sang transporte le glucose venu de la digestion.'],
        ],
        'Le sang repart avec plus de glucose qu’à son arrivée.',
        [
          'Compare les valeurs : le sang repart avec plus de glucose.',
          'Cherche le nom du passage de l’intestin vers le sang.',
        ],
      )(rng),
    );
  },
  (rng) => {
    const g = glucose(rng);
    return surDocument(
      'Glucose du sang et intestin',
      g.lines,
      choisir(
        `${g.releve} Par quelles structures de la paroi le glucose passe-t-il dans le sang ?`,
        'Les villosités et leurs capillaires sanguins',
        [
          ['Les alvéoles et leurs capillaires', 'Les alvéoles sont dans les poumons.'],
          [
            'Les glandes de la salive',
            'Elles produisent la salive, pour la bouche : elles ne sont pas dans l’intestin.',
          ],
          ['La trachée et les bronches', 'Ce sont des conduits d’air.'],
        ],
        'Cherche les minuscules saillies de la paroi de l’intestin.',
        [
          'Observe le document : le glucose passe par la paroi de l’intestin grêle.',
          'Cherche les minuscules saillies de cette paroi.',
        ],
      )(rng),
    );
  },
];

export const digestionAliments: Skill = {
  id: 'v5-digestion',
  title: 'La digestion et l’absorption',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Dans le **tube digestif**, la **digestion** transforme les aliments en **nutriments**, par broyage et réactions chimiques.',
      'Au niveau de l’**intestin grêle**, les nutriments passent dans le sang : c’est l’**absorption**.',
      'Sa paroi porte des **villosités** riches en capillaires.',
    ],
    source:
      'Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Système digestif, digestion, absorption ; aliments et nutriments. »',
    sources: [
      PROGRAMME,
      'bo-svt-college-2008',
      'cnrtl-digestion',
      'cnrtl-mastication',
      'cnrtl-salive',
      'cnrtl-oesophage',
      'cnrtl-estomac',
      'cnrtl-intestin',
      'cnrtl-chyle',
      'academie-nutriment',
      'academie-absorption',
      'cnrtl-villosite',
      'academie-bile',
      'academie-pancreas',
      'academie-excrement',
    ],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'Le glucose, un sucre, est la principale source d’énergie de l’organisme.',
      source: 'academie-glucose',
      citation: "constitue la principale source énergétique de l'organisme",
    },
  ],
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
