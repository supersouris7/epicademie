import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { CARYOTYPE, CHROMOSOME } from './donnees-genetique.ts';
import { generer, lierG, mot, nombre, qcmDoc, qcmG, saisieG, surDoc, trousG, type Modele } from './genetique-kit.ts';

// ——— Caryotype ———

const NIVEAU1: readonly Modele[] = [
  qcmG(
    'Choisis ce qu’est un caryotype.',
    'La représentation des chromosomes d’une cellule, rangés par paires',
    [
      ['Le dessin d’un organe du corps', 'Un caryotype montre des chromosomes, pas un organe.'],
      ['Le nom scientifique d’une espèce', 'Un caryotype n’est pas un nom : c’est une représentation.'],
    ],
    'Il montre des chromosomes.',
    'Souviens-toi qu’un caryotype range les chromosomes d’une cellule par paires.',
    'Pense aux chromosomes d’une cellule.',
  ),
  qcmG(
    'Dans un caryotype, comment sont rangés les chromosomes ?',
    'Par paires',
    [
      ['En un seul tas', 'Un caryotype classe les chromosomes : il ne les laisse pas en tas.'],
      ['Selon la taille de la cellule', 'On les range selon leurs paires, pas selon la taille de la cellule.'],
    ],
    'Ils ont chacun un « jumeau ».',
    'Souviens-toi que chaque chromosome est rangé avec son homologue.',
    'Pense à la manière dont les chromosomes vont ensemble.',
  ),
  qcmG(
    'Combien de paires de chromosomes un caryotype humain compte-t-il ?',
    'Vingt-trois',
    [
      ['Deux', 'Deux paires seraient bien trop peu pour une cellule humaine.'],
      ['Quarante-six', 'Quarante-six est le nombre de chromosomes, pas de paires.'],
    ],
    'Une paire compte deux chromosomes.',
    'Remarque que 23 paires font 46 chromosomes.',
    'Rappelle-toi le nombre de paires de l’être humain.',
  ),
  qcmG(
    'Complète la phrase : un caryotype est établi à partir…',
    'd’une cellule',
    [
      ['d’un organe entier', 'On observe les chromosomes d’une cellule, pas ceux d’un organe.'],
      ['d’un seul gène', 'Un caryotype montre les chromosomes, pas un seul gène.'],
    ],
    'Pense à l’endroit où sont les chromosomes.',
    'Souviens-toi que les chromosomes d’une cellule sont classés dans un caryotype.',
    'Pense à ce qui contient les chromosomes.',
  ),
  qcmG(
    'Pour qui peut-on établir un caryotype ?',
    'Pour une espèce ou pour un organisme',
    [
      ['Seulement pour un organe', 'Un caryotype concerne les chromosomes, pas un organe.'],
      ['Seulement pour un gène', 'Un caryotype montre tous les chromosomes d’une cellule.'],
    ],
    'Pense aux êtres vivants.',
    'Souviens-toi qu’on parle du caryotype d’une espèce ou d’un organisme.',
    'Pense aux êtres vivants.',
  ),
  qcmG(
    'Que voit-on sur un caryotype ?',
    'Les chromosomes d’une cellule',
    [
      ['Les organes d’un animal', 'Les organes sont bien plus grands que les chromosomes.'],
      ['Les os d’un squelette', 'Un squelette n’apparaît pas sur un caryotype.'],
    ],
    'Pense au mot « caryotype ».',
    'Souviens-toi qu’un caryotype montre les chromosomes d’une cellule.',
    'Pense à ce que contient une cellule.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  qcmG(
    'Quelle phrase décrit un caryotype humain ?',
    'Vingt-trois paires de chromosomes, soit quarante-six chromosomes',
    [
      ['Vingt-trois chromosomes, sans paires', 'Les chromosomes sont rangés par paires.'],
      ['Quarante-six paires de chromosomes', 'Quarante-six est le nombre de chromosomes, pas de paires.'],
      ['Deux chromosomes en tout', 'Une cellule humaine en contient bien davantage.'],
    ],
    'Une paire compte deux chromosomes.',
    'Compare : 23 paires font 46 chromosomes.',
    'Calcule le nombre de chromosomes dans 23 paires.',
  ),
  qcmG(
    'Pourquoi range-t-on les chromosomes par paires dans un caryotype ?',
    'Pour mettre ensemble les deux chromosomes homologues',
    [
      ['Pour compter les gènes un par un', 'On range des chromosomes, pas des gènes.'],
      ['Pour séparer les cellules entre elles', 'Un caryotype concerne une seule cellule.'],
      ['Pour mesurer la taille de la cellule', 'Le classement ne sert pas à mesurer la cellule.'],
    ],
    'Pense au mot « paire ».',
    'Souviens-toi qu’une paire réunit deux chromosomes homologues.',
    'Pense au mot « homologues ».',
  ),
  qcmG(
    'Complète la phrase : dans un caryotype, une paire est formée de deux chromosomes…',
    'homologues',
    [
      ['de deux cellules différentes', 'Les deux chromosomes d’une paire sont dans la même cellule.'],
      ['de deux espèces différentes', 'Les deux chromosomes d’une paire sont ceux d’un même individu.'],
      ['de deux organes différents', 'Un organe n’a pas de chromosome.'],
    ],
    'Ils vont ensemble dans la cellule.',
    'Souviens-toi que les chromosomes d’une paire sont dits homologues.',
    'Cherche le mot que le cours donne aux chromosomes d’une paire.',
  ),
  qcmG(
    'Un caryotype compte 46 chromosomes. Combien de paires cela fait-il ?',
    '23',
    [
      ['46', 'Tu as recopié le nombre de chromosomes : une paire en compte deux.'],
      ['92', 'Tu as multiplié par deux : pour les paires, il faut diviser.'],
      ['12', 'Divise 46 par deux, pas par quatre.'],
    ],
    'Une paire compte deux chromosomes.',
    'Divise le nombre de chromosomes par deux.',
    'Cherche combien de chromosomes forment une paire.',
  ),
  qcmG(
    'À partir de quoi établit-on un caryotype ?',
    'D’une cellule',
    [
      ['D’un gène', 'Un gène est une petite portion d’ADN.'],
      ['D’un organe entier', 'Un organe est fait de nombreuses cellules.'],
      ['D’un chromosome seul', 'Un caryotype réunit tous les chromosomes d’une cellule.'],
    ],
    'Pense à l’endroit où sont les chromosomes.',
    'Souviens-toi qu’un caryotype représente les chromosomes d’une cellule.',
    'Pense à ce qui contient les chromosomes.',
  ),
  lierG(
    'Associe chaque mot à ce qu’il désigne',
    [
      ['Caryotype', 'chromosomes d’une cellule rangés par paires'],
      ['Paire', 'deux chromosomes homologues'],
      ['Chromosome', 'élément du noyau formé d’ADN'],
    ],
    'Commence par le mot le plus familier.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par le mot que tu connais le mieux.',
  ),
];

const ESPECES = ['tarsik', 'vélune', 'brimbo', 'olivane', 'drilou', 'pimbet', 'noryx', 'sabelle'] as const;

/** Caryotype d'une espèce imaginaire : des paires aux chromosomes. */
const enChromosomes: Modele = (rng) => {
  const espece = rng.pick(ESPECES);
  const p = rng.int(3, 15);
  return nombre(
    `Le caryotype du ${espece}, un animal imaginaire, montre ${p} paires de chromosomes. Écris le nombre de chromosomes.`,
    2 * p,
    [
      [p, 'Tu as recopié le nombre de paires. Chaque paire compte deux chromosomes.'],
      [p + 2, 'Il faut multiplier le nombre de paires par deux, pas ajouter deux.'],
    ],
    'Une paire compte deux chromosomes.',
    'Multiplie le nombre de paires par deux.',
    `2 × ${p}`,
    'Cherche combien de chromosomes forment une paire.',
  );
};

const NIVEAU3: readonly Modele[] = [
  saisieG(
    'Écris le mot : représentation des chromosomes d’une cellule, rangés par paires.',
    mot('caryotype', 'caryotypes'),
    [
      ['chromosome', 'Un chromosome est un élément du noyau, pas une représentation.'],
      ['gène', 'Un gène est une portion d’ADN.'],
    ],
    'Pense à une « photo » des chromosomes.',
    'Souviens-toi que cette représentation s’appelle un caryotype.',
    'Pense à la représentation des chromosomes.',
  ),
  enChromosomes,
  trousG(
    'Complète la phrase.',
    ['Un caryotype range les chromosomes par ', '. Le caryotype humain en compte ', '.'],
    [
      ['paires', 'paire'],
      ['23', 'vingt-trois', 'vingt trois'],
    ],
    'Pense à la façon dont les chromosomes vont ensemble.',
    'Rappelle-toi qu’un caryotype humain compte 23 paires.',
    'Lis la phrase en entier avant de répondre.',
  ),
  saisieG(
    'Écris l’adjectif qui désigne les deux chromosomes d’une même paire.',
    mot('homologue', 'homologues'),
    [
      ['voisins', 'Ce mot ne désigne pas le lien entre deux chromosomes d’une paire.'],
      ['séparés', 'Les deux chromosomes d’une paire sont rangés ensemble dans un caryotype.'],
    ],
    'Pense au mot du cours pour deux chromosomes qui vont ensemble.',
    'Souviens-toi que les deux chromosomes d’une paire sont homologues.',
    'Cherche le mot du cours pour les chromosomes d’une paire.',
  ),
  saisieG(
    'Écris le nom de ce qui est rangé par paires dans un caryotype.',
    mot('chromosome', 'chromosomes'),
    [
      ['gène', 'Un gène est une portion d’ADN : on ne le range pas par paires dans un caryotype.'],
      ['cellule', 'La cellule contient les chromosomes.'],
    ],
    'Ils sont dans le noyau.',
    'Souviens-toi qu’un caryotype range les chromosomes par paires.',
    'Pense à ce que contient le noyau.',
  ),
  saisieG(
    'Écris le nombre de paires d’un caryotype humain.',
    ['23', 'vingt-trois', 'vingt trois'],
    [
      ['46', 'Quarante-six est le nombre de chromosomes, pas de paires.'],
      ['2', 'Deux est le nombre de chromosomes d’une paire.'],
    ],
    'Une paire compte deux chromosomes.',
    'Souviens-toi : 23 paires, soit 46 chromosomes.',
    'Rappelle-toi le nombre de l’être humain.',
  ),
];

/** Caryotype d'une espèce imaginaire : des chromosomes aux paires. */
const enPaires: Modele = (rng) => {
  const espece = rng.pick(ESPECES);
  const p = rng.int(4, 20);
  return nombre(
    `Le caryotype du ${espece}, un animal imaginaire, montre ${2 * p} chromosomes. Écris le nombre de paires.`,
    p,
    [
      [2 * p, 'Tu as recopié le nombre de chromosomes. Chaque paire en compte deux.'],
      [4 * p, 'Pour trouver les paires, il faut diviser par deux, pas multiplier.'],
    ],
    'Une paire, ce sont deux chromosomes.',
    'Divise le nombre de chromosomes par deux.',
    `${2 * p} ÷ 2`,
    'Cherche combien de chromosomes forment une paire.',
  );
};

/** Écart de paires avec le caryotype humain (23 paires). */
const ecartPaires: Modele = (rng) => {
  const espece = rng.pick(ESPECES);
  const plus = rng.int(0, 1) === 1;
  const p = plus ? rng.int(24, 40) : rng.int(8, 22);
  return nombre(
    `Le caryotype humain compte 23 paires. Celui du ${espece}, un animal imaginaire, en compte ${p}. Écris combien de paires ${plus ? 'de plus' : 'de moins'} il montre.`,
    Math.abs(p - 23),
    [
      [2 * Math.abs(p - 23), 'Tu as calculé un écart de chromosomes. On demande un écart de paires.'],
      [p + 23, 'On cherche un écart : il faut soustraire, pas additionner.'],
    ],
    'Compare les deux nombres de paires.',
    'Soustrais le plus petit nombre de paires du plus grand.',
    plus ? `${p} − 23` : `23 − ${p}`,
    'Cherche le plus grand des deux nombres.',
  );
};

/** Un nombre de chromosomes peut-il être rangé en paires complètes ? */
const paire: Modele = (rng) => {
  const n = rng.int(40, 51);
  const oui = n % 2 === 0;
  return saisieG(
    `Un caryotype compte ${n} chromosomes. Peut-on tous les ranger en paires complètes ? Écris oui ou non.`,
    oui ? ['oui'] : ['non'],
    [
      [
        oui ? 'non' : 'oui',
        oui
          ? `${n} est un nombre pair : toutes les paires sont complètes.`
          : `${n} est un nombre impair : un chromosome resterait seul.`,
      ],
    ],
    'Une paire compte deux chromosomes.',
    'Compare : un nombre pair se partage en paires, un nombre impair non.',
    'Demande-toi si le nombre se partage en paires.',
  )(rng);
};

const NIVEAU4: readonly Modele[] = [
  enPaires,
  ecartPaires,
  paire,
  lierG(
    'Associe chaque mot à sa description',
    [
      ['Caryotype', 'chromosomes d’une cellule rangés par paires'],
      ['Paire', 'deux chromosomes homologues'],
      ['Chromosome', 'élément du noyau formé d’ADN'],
      ['Noyau', 'partie de la cellule qui contient les chromosomes'],
      ['Cellule', 'point de départ d’un caryotype'],
    ],
    'Commence par les mots dont tu es sûr.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par les mots dont tu es sûr.',
  ),
  trousG(
    'Complète la phrase.',
    ['Un ', ' range les ', ' de la cellule par ', '.'],
    [['caryotype'], ['chromosomes', 'chromosome'], ['paires', 'paire']],
    'Pense à une « photo » de ce que contient le noyau.',
    'Rappelle-toi qu’un caryotype range les chromosomes par paires.',
    'Lis la phrase en entier avant de répondre.',
  ),
  saisieG(
    'Un caryotype humain compte 46 chromosomes. Écris combien de paires on y voit.',
    ['23', 'vingt-trois', 'vingt trois'],
    [
      ['46', 'Tu as recopié le nombre de chromosomes. Une paire en compte deux.'],
      ['92', 'Pour trouver les paires, il faut diviser, pas multiplier.'],
    ],
    'Une paire compte deux chromosomes.',
    'Divise 46 par deux.',
    'Cherche combien de chromosomes forment une paire.',
  ),
];

/** Caryotype avec un groupe de 1 ou de 3 chromosomes : total des chromosomes. */
const groupe: Modele = (rng) => {
  const k = rng.int(1, 23);
  const trois = rng.int(0, 1) === 1;
  const total = trois ? 47 : 45;
  return surDoc(
    'Caryotype d’une cellule (document écrit pour l’exercice)',
    [
      'Le caryotype montre 23 groupes de chromosomes.',
      `Le groupe ${k} compte ${trois ? '3 chromosomes' : '1 seul chromosome'}.`,
      'Chacun des 22 autres groupes compte 2 chromosomes.',
    ],
    () =>
      nombre(
        'Écris le nombre total de chromosomes de cette cellule.',
        total,
        [
          [46, 'Tu as supposé que tous les groupes comptent deux chromosomes : relis le document.'],
          [44, 'Tu as oublié le groupe différent : ajoute ses chromosomes.'],
        ],
        'Compte les 22 groupes de deux, puis ajoute le groupe différent.',
        'Remarque que 22 groupes de deux chromosomes font 44 chromosomes.',
        `22 × 2 = 44, puis 44 ${trois ? '+ 3' : '+ 1'}`,
        'Cherche le groupe qui n’a pas deux chromosomes.',
      ),
  )(rng);
};

/** Trois caryotypes : lequel est celui d'une cellule humaine (23 paires) ? */
const humain: Modele = (rng) => {
  const nombres = rng.shuffle([22, 23, 24] as const);
  const lettres = ['A', 'B', 'C'] as const;
  const lignes = lettres.map((l, i) => `Caryotype ${l} : ${nombres[i]} paires de chromosomes.`);
  const bonne = lettres[nombres.indexOf(23)] ?? 'A';
  return qcmDoc(rng, 'Trois caryotypes', lignes, {
    prompt: 'Quel caryotype peut être celui d’une cellule humaine ?',
    bonne: `Caryotype ${bonne}`,
    fausses: lettres
      .filter((l) => l !== bonne)
      .map((l) => [`Caryotype ${l}`, `Ce caryotype compte ${nombres[lettres.indexOf(l)]} paires, pas 23.`] as const),
    indice: 'Un être humain a 23 paires de chromosomes.',
    pourquoi: 'Compare : un seul caryotype compte exactement 23 paires.',
    regarde: 'Repère le nombre de paires de chaque caryotype.',
  });
};

/** Trois espèces imaginaires : laquelle a plus de chromosomes que l'être humain ? */
const plusQueHumain: Modele = (rng) => {
  const noms = rng.shuffle(ESPECES).slice(0, 3);
  const nombres = rng.shuffle([rng.int(10, 20), 23, rng.int(26, 40)] as const);
  const lignes = noms.map((n, i) => `Le ${n} : ${nombres[i]} paires de chromosomes.`);
  const iBonne = nombres.findIndex((n) => n > 23);
  const iEgal = nombres.indexOf(23);
  return qcmDoc(rng, 'Caryotypes de trois espèces imaginaires', lignes, {
    prompt: 'Une cellule humaine a 46 chromosomes. Quelle espèce a plus de chromosomes que l’être humain ?',
    bonne: `Le ${noms[iBonne] ?? ''}`,
    fausses: noms
      .map(
        (n, i) =>
          [
            `Le ${n}`,
            i === iEgal ? 'Il a autant de paires que l’être humain.' : 'Il a moins de paires que l’être humain.',
          ] as const,
      )
      .filter((_, i) => i !== iBonne),
    indice: 'Compare avec 23 paires.',
    pourquoi: 'Compare chaque nombre de paires avec 23.',
    regarde: 'Compare chaque nombre de paires avec celui de l’être humain.',
  });
};

/** Chromosomes restant à ranger sur un caryotype humain. */
const restant: Modele = (rng) => {
  const deja = rng.int(5, 20);
  const reste = 23 - deja;
  return surDoc(
    'Carnet d’un technicien de laboratoire',
    [`Le caryotype d’une cellule humaine compte 23 paires.`, `J’ai déjà rangé ${deja} paires.`],
    () =>
      nombre(
        'Écris le nombre de chromosomes qu’il reste à ranger.',
        2 * reste,
        [
          [reste, 'Tu as trouvé le nombre de paires restantes. Chaque paire compte deux chromosomes.'],
          [46 - deja, 'Tu as retiré les paires comme si c’étaient des chromosomes.'],
        ],
        'Cherche d’abord combien de paires restent.',
        'Soustrais les paires rangées, puis multiplie par deux.',
        `23 − ${deja} = ${reste}, puis ${reste} × 2`,
        'Cherche le nombre de paires qu’il reste à ranger.',
      ),
  )(rng);
};

const JUSTES = [
  'Un caryotype montre les chromosomes d’une cellule rangés par paires.',
  'Le caryotype humain compte 23 paires de chromosomes.',
  'On peut établir le caryotype d’une espèce.',
  'Les deux chromosomes d’une paire sont dits homologues.',
] as const;
const FAUSSES = [
  'Un caryotype montre les organes d’un être vivant.',
  'Le caryotype humain compte 46 paires de chromosomes.',
  'Dans un caryotype, les chromosomes ne sont pas classés.',
  'Un caryotype est établi à partir d’un seul gène.',
] as const;

/** Trois affirmations dont une est fausse. */
const intrus: Modele = (rng) => {
  const fausse = rng.pick(FAUSSES);
  const justes = rng.shuffle(JUSTES).slice(0, 2);
  const toutes = rng.shuffle([fausse, ...justes]);
  return qcmDoc(
    rng,
    'Trois affirmations d’un élève',
    toutes.map((t, i) => `${i + 1}. ${t}`),
    {
      prompt: 'Quelle affirmation est fausse ?',
      bonne: fausse.replace(/\.$/, ''),
      fausses: justes.map((j) => [j.replace(/\.$/, ''), 'Cette affirmation est exacte.'] as const),
      indice: 'Compare chaque affirmation avec ce que tu sais du caryotype.',
      pourquoi: 'Compare : seule cette affirmation contredit ce que tu as appris.',
      regarde: 'Lis chaque affirmation et demande-toi si elle est exacte.',
    },
  );
};

const NIVEAU5: readonly Modele[] = [groupe, humain, plusQueHumain, restant, intrus];

export const caryotype: Skill = {
  id: 'v3-caryotype',
  title: 'Le caryotype',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'usage',
      text: 'Un caryotype montre les chromosomes d’une cellule, classés par paires.',
      source: CARYOTYPE,
      citation: 'Représentation des chromosomes d’une cellule après classement des paires de chromosomes homologues.',
    },
    {
      type: 'savais-tu',
      text: 'On peut établir le caryotype d’une espèce entière, ou celui d’un seul organisme.',
      source: CARYOTYPE,
      citation: 'Le caryotype d’une espèce, d’un organisme.',
    },
  ],
  lesson: {
    memo: [
      'Un **caryotype** représente les chromosomes d’une cellule, rangés par paires de chromosomes **homologues**.',
      'Le caryotype humain compte 23 paires : 23 × 2 = 46 chromosomes.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Expliquer sur quoi reposent la diversité et la stabilité génétique des individus » ; Dictionnaire de l’Académie française, articles « caryotype » et « chromosome ».`,
    sources: [PROGRAMME, CARYOTYPE, CHROMOSOME],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
