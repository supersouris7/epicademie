import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { CHROMOSOME, DREPANO } from './donnees-genetique.ts';
import { generer, lierG, mot, ordreG, qcmDoc, qcmG, saisieG, surDoc, trousG, type Modele } from './genetique-kit.ts';

// ——— ADN et gènes ———

const NIVEAU1: readonly Modele[] = [
  qcmG(
    'Choisis ce que renferment les chromosomes.',
    'Des gènes',
    [
      ['Des os', 'Les os sont des organes, très grands à côté d’un chromosome.'],
      ['Du sang', 'Le sang circule dans le corps, il n’est pas dans un chromosome.'],
    ],
    'Pense à l’hérédité.',
    'Souviens-toi que les chromosomes renferment les gènes.',
    'Cherche ce que les parents transmettent.',
  ),
  qcmG(
    'Choisis l’endroit de la cellule où se trouve l’ADN.',
    'Dans le noyau',
    [
      ['Dans la membrane', 'La membrane entoure la cellule, l’ADN est à l’intérieur.'],
      ['Dans le cytoplasme', 'Le cytoplasme est autour du noyau, l’ADN est dans le noyau.'],
    ],
    'Pense aux chromosomes.',
    'Remarque que l’ADN forme les chromosomes, qui sont dans le noyau.',
    'Rappelle-toi où sont les chromosomes.',
  ),
  qcmG(
    'Une maladie est dite héréditaire. Choisis ce que cela signifie.',
    'Elle se transmet des parents aux enfants par les gènes',
    [
      ['Elle s’attrape en touchant un malade', 'Une maladie héréditaire n’est pas contagieuse.'],
      ['Elle vient seulement de l’alimentation', 'Une maladie héréditaire vient des gènes.'],
    ],
    'Pense à ce que les parents transmettent.',
    'Souviens-toi que « héréditaire » veut dire transmis par les gènes.',
    'Cherche l’idée de transmission.',
  ),
  qcmG(
    'Complète la phrase : une maladie génétique vient d’un changement dans…',
    'l’ADN d’un gène',
    [
      ['la membrane de la cellule', 'La membrane est la limite de la cellule, pas un gène.'],
      ['les os du corps', 'Les os ne portent pas les gènes.'],
    ],
    'Les gènes sont faits d’ADN.',
    'Souviens-toi qu’une mutation est un changement de l’ADN d’un gène.',
    'Cherche l’endroit où sont les gènes.',
  ),
  qcmG(
    'Choisis ce qu’est un gène.',
    'Une portion d’ADN qui donne une instruction à la cellule',
    [
      ['Un organe du corps', 'Un organe est fait de cellules, il est bien plus grand.'],
      ['Un type de cellule', 'Un gène est dans une cellule, il n’est pas une cellule.'],
    ],
    'Il est plus petit qu’un chromosome.',
    'Souviens-toi qu’un gène est une portion d’ADN.',
    'Pense à ce que renferme un chromosome.',
  ),
  qcmG(
    'Complète la phrase : grâce à un gène, la cellule fabrique…',
    'une protéine',
    [
      ['un os entier', 'Un os est un organe, la cellule n’en fabrique pas un seul toute seule.'],
      ['un autre noyau', 'Un gène ne sert pas à fabriquer un noyau.'],
    ],
    'Pense à l’instruction que donne un gène.',
    'Souviens-toi qu’un gène donne l’instruction de fabriquer une protéine.',
    'Pense au rôle du gène dans la cellule.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  qcmG(
    'Quelle phrase relie bien chromosome, ADN et gène ?',
    'Un chromosome est formé d’ADN et renferme des gènes',
    [
      ['Un gène renferme plusieurs chromosomes', 'C’est l’inverse : le chromosome renferme les gènes.'],
      ['L’ADN est une partie de la membrane', 'L’ADN est dans le noyau, pas dans la membrane.'],
      ['Un chromosome est une partie d’un gène', 'Un chromosome est plus grand qu’un gène.'],
    ],
    'Va du plus grand au plus petit.',
    'Compare : le chromosome est le plus grand, le gène le plus petit.',
    'Cherche l’élément le plus grand de la phrase.',
  ),
  qcmG(
    'Un gène donne une instruction à la cellule. Que peut-elle fabriquer ?',
    'Une protéine',
    [
      ['Un chromosome', 'Les chromosomes contiennent les gènes, ils ne sont pas fabriqués par un seul gène.'],
      ['Un noyau', 'Le noyau est une partie de la cellule.'],
      ['Une membrane', 'Un gène donne l’instruction de fabriquer une protéine.'],
    ],
    'Pense à ce que fabrique une cellule pour fonctionner.',
    'Souviens-toi que chaque gène donne l’instruction de fabriquer une protéine.',
    'Pense à ce que fabrique la cellule.',
  ),
  qcmG(
    'Pourquoi dit-on que les chromosomes sont le support de l’hérédité ?',
    'Ils renferment les gènes transmis des parents aux enfants',
    [
      ['Ils sont plus grands que la cellule', 'Un chromosome est plus petit que la cellule.'],
      ['Ils se trouvent dans la membrane', 'Les chromosomes sont dans le noyau.'],
      ['Ils fabriquent les os de l’enfant', 'Les chromosomes renferment des gènes, ils ne fabriquent pas les os.'],
    ],
    'Pense à ce que les parents transmettent.',
    'Souviens-toi que l’hérédité passe par les gènes portés par les chromosomes.',
    'Pense à ce que les parents donnent à leur enfant.',
  ),
  qcmG(
    'Qu’est-ce qu’une mutation ?',
    'Un changement dans l’ADN d’un gène',
    [
      ['Un déplacement du noyau', 'Le noyau reste au même endroit.'],
      ['Une division de la cellule', 'Une division fabrique de nouvelles cellules, ce n’est pas une mutation.'],
      ['La perte de la membrane', 'Une mutation touche l’ADN, pas la membrane.'],
    ],
    'Pense à un changement dans l’ADN.',
    'Souviens-toi qu’une mutation modifie l’ADN d’un gène.',
    'Cherche le mot ADN dans la bonne phrase.',
  ),
  qcmG(
    'Une mutation touche le gène d’une protéine du sang. Qu’est-ce qui peut changer ?',
    'La structure de la protéine fabriquée',
    [
      ['Le nombre de chromosomes', 'Une mutation change un gène, pas le nombre de chromosomes.'],
      ['La place du noyau', 'La mutation change la protéine, pas la place du noyau.'],
      ['La couleur de la membrane', 'La membrane n’a rien à voir avec la mutation d’un gène.'],
    ],
    'La mutation modifie ce que fabrique le gène.',
    'Souviens-toi qu’une mutation peut modifier la structure de la protéine.',
    'Pense à ce que fabrique le gène.',
  ),
  lierG(
    'Associe chaque mot à ce qu’il désigne',
    [
      ['ADN', 'forme les chromosomes'],
      ['Gène', 'portion d’ADN qui donne une instruction'],
      ['Hérédité', 'transmission des gènes aux enfants'],
    ],
    'Commence par le mot le plus familier.',
    'Souviens-toi du rôle de chaque mot.',
    'Commence par le mot que tu connais le mieux.',
  ),
];

const NIVEAU3: readonly Modele[] = [
  saisieG(
    'Écris les trois lettres qui désignent ce qui forme les chromosomes.',
    ['ADN', 'l’ADN', 'acide désoxyribonucléique'],
    [
      ['gène', 'Un gène est une portion de cette matière, pas la matière elle-même.'],
      ['ARN', 'ARN est un autre sigle : les chromosomes sont formés d’ADN.'],
    ],
    'Pense à ce que contient le noyau.',
    'Souviens-toi que les chromosomes sont formés d’ADN.',
    'Pense au contenu du noyau.',
  ),
  trousG(
    'Complète la phrase.',
    ['Les ', ' renferment les ', '.'],
    [
      ['chromosomes', 'chromosome'],
      ['gènes', 'gene', 'genes', 'gène'],
    ],
    'Du plus grand au plus petit.',
    'Rappelle-toi que le chromosome renferme les gènes.',
    'Lis la phrase en entier avant de répondre.',
  ),
  saisieG(
    'Écris le nom d’une portion d’ADN qui donne une instruction à la cellule.',
    mot('gène', 'gènes'),
    [
      ['chromosome', 'Un chromosome renferme de nombreuses portions d’ADN.'],
      ['noyau', 'Le noyau est une partie de la cellule.'],
    ],
    'Il est placé sur un chromosome.',
    'Souviens-toi qu’une portion d’ADN avec une instruction s’appelle un gène.',
    'Pense à ce que renferme un chromosome.',
  ),
  saisieG(
    'Écris le mot : changement dans l’ADN d’un gène.',
    mot('mutation', 'mutations'),
    [
      ['hérédité', 'L’hérédité est la transmission des gènes, pas un changement.'],
      ['division', 'La division fabrique de nouvelles cellules.'],
    ],
    'Pense à ce qui peut modifier un gène.',
    'Souviens-toi qu’un changement dans l’ADN d’un gène s’appelle une mutation.',
    'Cherche le mot pour un changement de l’ADN.',
  ),
  saisieG(
    'Écris le mot qui désigne la transmission des gènes des parents à leurs enfants.',
    mot('hérédité'),
    [
      ['mutation', 'Une mutation est un changement de l’ADN, pas une transmission.'],
      ['gène', 'Le gène est transmis, ce n’est pas le nom de la transmission.'],
    ],
    'On dit qu’une maladie est « … » quand elle se transmet.',
    'Souviens-toi que l’hérédité désigne la transmission des gènes.',
    'Cherche le nom de la transmission.',
  ),
  ordreG(
    'Range du plus petit au plus grand : noyau, gène, cellule, chromosome.',
    ['gène', 'chromosome', 'noyau', 'cellule'],
    'Chaque élément est contenu dans le suivant.',
    'Compare : un gène est sur un chromosome, dans un noyau, dans une cellule.',
    'Commence par l’élément le plus petit.',
  ),
];

const NIVEAU4: readonly Modele[] = [
  saisieG(
    'Une maladie se transmet des parents aux enfants par les gènes. Écris l’adjectif qui la décrit.',
    ['héréditaire', 'hereditaire', 'génétique', 'genetique'],
    [
      ['contagieuse', 'Une maladie contagieuse s’attrape au contact d’un malade, pas par les gènes.'],
      ['infectieuse', 'Une maladie infectieuse est causée par un micro-organisme.'],
    ],
    'Le nom de la transmission des gènes est l’hérédité.',
    'Souviens-toi qu’une maladie transmise par les gènes est héréditaire.',
    'Cherche l’adjectif de l’hérédité.',
  ),
  saisieG(
    'Le gène d’une cellule change : son ADN n’est plus le même qu’avant. Écris le nom de ce changement.',
    mot('mutation'),
    [
      ['hérédité', 'L’hérédité est la transmission des gènes.'],
      ['division', 'Ce mot désigne la multiplication des cellules.'],
    ],
    'Ce changement peut modifier la protéine fabriquée.',
    'Souviens-toi qu’un changement de l’ADN d’un gène s’appelle une mutation.',
    'Cherche le mot pour un changement de l’ADN.',
  ),
  trousG(
    'Complète la phrase.',
    ['Un ', ' est une portion d’', ' située sur un ', '.'],
    [['gène', 'gene'], ['ADN', 'acide désoxyribonucléique'], ['chromosome']],
    'Pense à ce qui renferme les gènes.',
    'Rappelle-toi qu’un chromosome renferme des gènes faits d’ADN.',
    'Lis la phrase en entier avant de répondre.',
  ),
  lierG(
    'Associe chaque mot à sa description',
    [
      ['ADN', 'forme les chromosomes'],
      ['Gène', 'portion d’ADN qui donne une instruction'],
      ['Chromosome', 'élément du noyau qui renferme des gènes'],
      ['Mutation', 'changement dans l’ADN d’un gène'],
      ['Hérédité', 'transmission des gènes des parents aux enfants'],
    ],
    'Commence par les mots dont tu es sûr.',
    'Souviens-toi du rôle de chaque mot.',
    'Commence par les mots dont tu es sûr.',
  ),
  ordreG(
    'Range du plus grand au plus petit : gène, noyau, cellule, chromosome.',
    ['cellule', 'noyau', 'chromosome', 'gène'],
    'Chaque élément est contenu dans le précédent.',
    'Compare : la cellule contient un noyau, qui contient des chromosomes, qui portent des gènes.',
    'Commence par l’élément qui contient tous les autres.',
  ),
  saisieG(
    'Sur quel élément du noyau un gène est-il placé ? Écris son nom.',
    mot('chromosome', 'chromosomes'),
    [
      ['membrane', 'La membrane est à l’extérieur de la cellule.'],
      ['cytoplasme', 'Le cytoplasme est autour du noyau.'],
    ],
    'Il est formé d’ADN.',
    'Souviens-toi que les gènes sont placés sur les chromosomes.',
    'Pense à ce que renferme le noyau.',
  ),
];

/** Dossier sur une maladie génétique héréditaire (texte résumé d'après une source officielle). */
const drepano: Modele = (rng) => {
  const lignes = [
    'La drépanocytose est une maladie génétique héréditaire.',
    'Elle est due à une mutation dans l’ADN d’un gène, situé sur le chromosome 11.',
    'Ce gène donne l’instruction de fabriquer une protéine du sang.',
  ];
  const q = rng.pick([0, 1, 2, 3] as const);
  const modeles = [
    {
      prompt: 'D’après le document, quelle est l’origine de la maladie ?',
      bonne: 'Un changement dans l’ADN d’un gène',
      fausses: [
        ['Un changement de la membrane des cellules', 'Le document parle de l’ADN d’un gène, pas de la membrane.'],
        ['Un micro-organisme qui s’attrape', 'Le document dit que la maladie est héréditaire, pas qu’elle s’attrape.'],
        ['Un manque d’exercice physique', 'Le document ne parle pas d’exercice : il parle d’un gène.'],
      ],
      pourquoi: 'Remarque que le document cite une mutation de l’ADN d’un gène.',
    },
    {
      prompt: 'D’après le document, que peut-on dire de cette maladie ?',
      bonne: 'Elle peut se transmettre des parents à l’enfant',
      fausses: [
        ['Elle se transmet en touchant un malade', 'Le document dit qu’elle est héréditaire, pas contagieuse.'],
        ['Elle ne touche jamais les gènes', 'Le document dit qu’elle est génétique.'],
        ['Elle ne concerne que les os', 'Le document parle d’une protéine du sang.'],
      ],
      pourquoi: 'Remarque que « héréditaire » veut dire transmis des parents à l’enfant.',
    },
    {
      prompt: 'D’après le document, où est situé le gène en cause ?',
      bonne: 'Sur un chromosome, dans le noyau des cellules',
      fausses: [
        ['Dans la membrane des cellules', 'Les gènes sont sur les chromosomes, dans le noyau.'],
        ['Dans le cytoplasme des cellules', 'Les gènes sont sur les chromosomes, dans le noyau.'],
        ['En dehors des cellules', 'Un gène se trouve dans une cellule.'],
      ],
      pourquoi: 'Souviens-toi que le gène est sur le chromosome 11, et les chromosomes sont dans le noyau.',
    },
    {
      prompt: 'D’après le document, que fabrique la cellule grâce à ce gène ?',
      bonne: 'Une protéine du sang',
      fausses: [
        ['Un os', 'Le document parle d’une protéine du sang.'],
        ['Un chromosome', 'Le gène est sur un chromosome, il ne le fabrique pas.'],
        ['Un noyau', 'Le gène donne l’instruction de fabriquer une protéine.'],
      ],
      pourquoi: 'Remarque que le gène donne l’instruction de fabriquer une protéine.',
    },
  ] as const;
  const m = modeles[q];
  return qcmDoc(rng, 'Fiche sur une maladie génétique', lignes, {
    prompt: m.prompt,
    bonne: m.bonne,
    fausses: m.fausses,
    indice: 'Relis la phrase du document qui parle de cela.',
    pourquoi: m.pourquoi,
    regarde: 'Lis le document ligne par ligne.',
  });
};

const GENES = [
  'la couleur du pelage',
  'la forme des feuilles',
  'la taille des oreilles',
  'la couleur des pétales',
  'la longueur de la queue',
  'la forme des graines',
] as const;
const ESPECES = ['du tarsik', 'de la vélune', 'du brimbo', 'de l’olivane', 'du drilou', 'du noryx'] as const;

/** Un gène est placé sur un chromosome : dans quelle partie de la cellule est-il ? */
const lieuGene: Modele = (rng) => {
  const gene = rng.pick(GENES);
  const espece = rng.pick(ESPECES);
  const n = rng.int(2, 18);
  return qcmDoc(
    rng,
    'Carnet d’un laboratoire (espèce imaginaire)',
    [`Le gène de ${gene} ${espece} est placé sur le chromosome ${n}.`],
    {
      prompt: 'Dans quelle partie de la cellule faut-il chercher ce gène ?',
      bonne: 'Dans le noyau',
      fausses: [
        ['Dans la membrane', 'Un gène est sur un chromosome, et les chromosomes sont dans le noyau.'],
        ['Dans le cytoplasme', 'Un gène est sur un chromosome, et les chromosomes sont dans le noyau.'],
        ['Hors de la cellule', 'Les gènes sont dans les cellules.'],
      ],
      indice: 'Un gène est sur un chromosome : où sont les chromosomes ?',
      pourquoi: 'Suis le chemin : le gène est sur un chromosome, et le chromosome est dans le noyau.',
      regarde: 'Repère sur quel élément le document place le gène.',
    },
  );
};

const AFFIRMATIONS_JUSTES = [
  'Les gènes sont portés par les chromosomes.',
  'Les chromosomes sont formés d’ADN.',
  'Un gène est une portion d’ADN.',
  'L’ADN se trouve dans le noyau des cellules.',
  'Une mutation est un changement dans l’ADN d’un gène.',
] as const;
const AFFIRMATIONS_FAUSSES = [
  'Les chromosomes sont situés dans la membrane de la cellule.',
  'Les gènes ne se transmettent jamais aux enfants.',
  'Un gène est plus grand qu’un chromosome.',
  'Une mutation est une division de la cellule.',
] as const;

/** Trois affirmations dont une est fausse (les trois sont tirées au hasard). */
const intrus: Modele = (rng) => {
  const fausse = rng.pick(AFFIRMATIONS_FAUSSES);
  const justes = rng.shuffle(AFFIRMATIONS_JUSTES).slice(0, 2);
  const toutes = rng.shuffle([fausse, ...justes]);
  return qcmDoc(
    rng,
    'Trois affirmations d’un élève',
    toutes.map((t, i) => `${i + 1}. ${t}`),
    {
      prompt: 'Quelle affirmation est fausse ?',
      bonne: fausse.replace(/\.$/, ''),
      fausses: justes.map((j) => [j.replace(/\.$/, ''), 'Cette affirmation est exacte.'] as const),
      indice: 'Compare chaque affirmation avec ce que tu sais du noyau et des chromosomes.',
      pourquoi: 'Compare : seule cette affirmation contredit ce que tu as appris.',
      regarde: 'Lis chaque affirmation et demande-toi si elle est exacte.',
    },
  );
};

const CELLULES = ['osseuse', 'sanguine', 'nerveuse'] as const;

/** Zoom sur une cellule : du plus grand au plus petit. */
const zoom: Modele = (rng) => {
  const type = rng.pick(CELLULES);
  return surDoc(
    'Zoom sur une cellule',
    [
      `On observe une cellule ${type}.`,
      'Dans son noyau, on trouve des chromosomes.',
      'Sur un chromosome se trouve un gène.',
    ],
    ordreG(
      'Range les éléments du document du plus grand au plus petit : gène, noyau, chromosome, cellule.',
      ['cellule', 'noyau', 'chromosome', 'gène'],
      'Chaque élément est dans le précédent.',
      'Compare : on zoome de la cellule jusqu’au gène.',
      'Suis le document, de la cellule jusqu’au gène.',
    ),
  )(rng);
};

const NIVEAU5: readonly Modele[] = [drepano, lieuGene, intrus, zoom];

export const adnGenes: Skill = {
  id: 'v3-adn-genes',
  title: 'ADN et gènes',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'Les chromosomes renferment les gènes, le support essentiel de l’hérédité.',
      source: CHROMOSOME,
      citation: 'Les chromosomes renferment les gènes, support essentiel de l’hérédité.',
    },
    {
      type: 'savais-tu',
      text: 'La drépanocytose, maladie héréditaire du sang, vient d’une seule mutation dans l’ADN d’un gène.',
      source: DREPANO,
      citation: 'une mutation unique et ponctuelle dans l’ADN du gène codant pour la bêta-globine',
    },
  ],
  lesson: {
    memo: [
      'Les chromosomes du noyau sont formés d’**ADN** et renferment les **gènes** : chaque gène donne à la cellule une instruction.',
      'Une **mutation** change l’ADN d’un gène ; l’**hérédité** transmet les gènes des parents aux enfants.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « ADN, mutations, brassage, gène, méiose et fécondation » ; Dictionnaire de l’Académie française, article « chromosome » ; Inserm, dossier « Drépanocytose ».`,
    sources: [PROGRAMME, CHROMOSOME, DREPANO],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
