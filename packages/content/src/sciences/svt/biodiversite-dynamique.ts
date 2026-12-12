import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { ECO_BIO } from './donnees-evolution.ts';
import { generer, lierG, mot, qcmDoc, qcmG, saisieG, trousG, type Modele } from './genetique-kit.ts';

// ——— La biodiversité et ses changements (3e) ———

type Niveau = 'milieux' | 'espèces' | 'génétique';

const NOMS: Readonly<Record<Niveau, string>> = {
  milieux: 'La diversité des milieux',
  espèces: 'La diversité des espèces',
  génétique: 'La diversité génétique',
};

/** Ce que l'on compare dans chaque niveau (sert à expliquer l'erreur). */
const RAISON: Readonly<Record<Niveau, string>> = {
  milieux: 'on compare des milieux de vie différents',
  espèces: 'on compte des espèces différentes',
  génétique: 'on compare les gènes d’individus d’une même espèce',
};

const CAS: Readonly<Record<Niveau, readonly string[]>> = {
  milieux: [
    'Un parc réunit une mare, une prairie et un bois.',
    'Sur cette côte, on passe des dunes à un marais, puis à une falaise.',
    'Cette vallée alterne forêt, rivière et pelouse sèche.',
  ],
  espèces: [
    'Dans ce verger vivent des merles, des mésanges, des pics et des geais.',
    'Dans cette mare, on trouve des grenouilles, des tritons et des libellules.',
    'Cette prairie compte des coquelicots, des marguerites et des bleuets.',
  ],
  génétique: [
    'Deux chênes de la même forêt n’ont pas exactement les mêmes gènes.',
    'Les chiens d’une même espèce n’ont pas tous les mêmes gènes.',
    'Dans un même troupeau de moutons, les individus n’ont pas tous les mêmes gènes.',
  ],
};

const NIVEAUX: readonly Niveau[] = ['milieux', 'espèces', 'génétique'];

/** Reconnaître le niveau de biodiversité décrit par une situation (3 ou 4 propositions). */
const niveauQcm =
  (avecNombre: boolean): Modele =>
  (rng) => {
    const cible = rng.pick(NIVEAUX);
    const cas = rng.pick(CAS[cible]);
    const fausses: [string, string][] = NIVEAUX.filter((n) => n !== cible).map((n) => [
      NOMS[n],
      `Ici, ${RAISON[cible]} : ce n’est pas ${NOMS[n].toLowerCase()}.`,
    ]);
    if (avecNombre)
      fausses.push([
        'Le nombre d’individus',
        'Compter les individus ne mesure pas la diversité : mille fleurs d’une même espèce ne font qu’une espèce.',
      ]);
    return qcmG(
      `« ${cas} » Choisis le niveau de biodiversité décrit.`,
      NOMS[cible],
      fausses,
      'Cherche ce que la phrase compare : des milieux, des espèces ou des gènes.',
      `Remarque : ${RAISON[cible]}, donc c’est ${NOMS[cible].toLowerCase()}.`,
      'Lis la phrase et cherche ce qu’elle compare.',
    )(rng);
  };

/** Saisie du niveau de biodiversité décrit (un seul mot attendu). */
const niveauSaisie =
  (avecListe: boolean): Modele =>
  (rng) => {
    const cible = rng.pick(NIVEAUX);
    const cas = rng.pick(CAS[cible]);
    const acceptes: Readonly<Record<Niveau, readonly string[]>> = {
      milieux: ['milieux', 'les milieux', 'des milieux', 'la diversité des milieux', 'milieu'],
      espèces: mot('espèce', 'espèces').concat(['la diversité des espèces', 'diversité des espèces']),
      génétique: ['génétique', 'la génétique', 'diversité génétique', 'la diversité génétique', 'genetique'],
    };
    const autres = NIVEAUX.filter((n) => n !== cible);
    return saisieG(
      `« ${cas} » Écris le niveau de biodiversité décrit${avecListe ? ' : milieux, espèces ou génétique' : ''}.`,
      acceptes[cible],
      autres.map(
        (n) =>
          [
            n,
            `Ici, ${RAISON[cible]} : ce n’est pas la diversité ${n === 'milieux' ? 'des milieux' : n === 'espèces' ? 'des espèces' : 'génétique'}.`,
          ] as const,
      ),
      'Cherche ce que la phrase compare.',
      `Remarque : ${RAISON[cible]}.`,
      'Lis la phrase et cherche ce qu’elle compare.',
    )(rng);
  };

const NIVEAU1: readonly Modele[] = [
  qcmG(
    'Choisis ce que désigne la biodiversité.',
    'La diversité du vivant : milieux, espèces et individus',
    [
      [
        'Le nombre d’animaux d’un zoo',
        'La biodiversité concerne tous les êtres vivants et leurs milieux, pas seulement des animaux.',
      ],
      ['La quantité d’eau d’un lac', 'L’eau n’est pas un être vivant : la biodiversité décrit la diversité du vivant.'],
    ],
    'Pense au mot : « bio » veut dire vie.',
    'Souviens-toi que la biodiversité réunit les milieux, les espèces et les gènes des individus.',
    'Pense au mot « diversité ».',
  ),
  niveauQcm(false),
  niveauQcm(false),
  qcmG(
    'Complète la phrase : au cours du temps, les espèces…',
    'apparaissent et disparaissent',
    [
      ['ne changent jamais', 'Des espèces apparaissent et d’autres disparaissent : le vivant change.'],
      [
        'apparaissent sans jamais disparaître',
        'Des espèces disparaissent aussi : on les connaît parfois par leurs fossiles.',
      ],
    ],
    'Pense aux espèces connues seulement par des fossiles.',
    'Rappelle-toi que le vivant change : des espèces apparaissent et d’autres disparaissent.',
    'Pense aux dinosaures, qui ne vivent plus.',
  ),
  qcmG(
    'Choisis ce qu’est une extinction.',
    'La disparition d’une espèce',
    [
      ['L’apparition d’une nouvelle espèce', 'Une nouvelle espèce qui apparaît n’est pas une extinction.'],
      [
        'Le départ d’une espèce vers un autre milieu',
        'Elle est ailleurs : une extinction est une disparition complète.',
      ],
    ],
    'Pense à une espèce qu’on ne verra plus jamais.',
    'Retiens qu’une extinction est la disparition complète d’une espèce.',
    'Pense au sens du mot « éteint ».',
  ),
  qcmG(
    'Choisis ce qu’est une espèce exotique envahissante.',
    'Une espèce introduite par l’être humain hors de son territoire, qui menace les espèces locales',
    [
      ['Une espèce qui a toujours vécu dans ce milieu', 'Une espèce exotique vient d’ailleurs.'],
      ['Une espèce connue seulement par ses fossiles', 'Une espèce envahissante est bien vivante aujourd’hui.'],
    ],
    'Pense à une espèce arrivée d’ailleurs.',
    'Souviens-toi qu’elle vient d’ailleurs et qu’elle menace les espèces locales.',
    'Pense au mot « envahissante ».',
  ),
];

const NIVEAU2: readonly Modele[] = [
  niveauQcm(true),
  niveauQcm(true),
  qcmG(
    'À la fin de l’ère primaire a eu lieu la plus importante extinction connue. Quelle part des espèces a disparu ?',
    'Environ 90 % des espèces',
    [
      ['Environ 9 % des espèces', 'Neuf pour cent est dix fois trop peu.'],
      ['Environ 50 % des espèces', 'La moitié, c’est encore trop peu : presque toutes ont disparu.'],
      ['Environ 1 % des espèces', 'Un pour cent est bien trop peu pour la plus grande extinction connue.'],
    ],
    'Pense à la plus importante extinction connue.',
    'Souviens-toi que 90 % des espèces ont disparu à la fin de l’ère primaire.',
    'Pense à une extinction massive.',
  ),
  qcmG(
    'Une espèce exotique envahissante arrive dans un étang. Que risquent les espèces locales ?',
    'Elles sont menacées par la nouvelle venue',
    [
      ['Elles se multiplient toutes grâce à elle', 'Une espèce envahissante menace les espèces locales.'],
      ['Rien ne change pour elles', 'Elle accapare des ressources et menace les espèces locales.'],
      ['Elles deviennent forcément plus variées', 'Leur diversité ne grandit pas : certaines reculent.'],
    ],
    'Pense à ce que fait une espèce envahissante.',
    'Rappelle-toi qu’une espèce envahissante menace les espèces locales.',
    'Pense au mot « menace ».',
  ),
  qcmG(
    'Le frelon asiatique, arrivé par erreur en France, menace des espèces locales. Quel terme le décrit ?',
    'Une espèce exotique envahissante',
    [
      [
        'Une espèce protégée',
        'Une espèce protégée est défendue parce qu’elle est rare ; ici, l’espèce menace les espèces locales.',
      ],
      ['Une espèce disparue', 'Le frelon est bien vivant.'],
      ['Un fossile vivant', 'Un fossile vivant est un groupe presque éteint ; ici, l’espèce se répand.'],
    ],
    'Pense à une espèce arrivée d’ailleurs qui se répand.',
    'Souviens-toi qu’elle vient d’ailleurs, se répand et menace les espèces locales.',
    'Pense à l’origine de l’espèce.',
  ),
  lierG(
    'Associe chaque exemple au niveau de biodiversité',
    [
      ['Une haie, une mare et un pré', 'diversité des milieux'],
      ['25 espèces de papillons', 'diversité des espèces'],
      ['Deux chênes aux gènes différents', 'diversité génétique'],
    ],
    'Commence par l’exemple le plus facile.',
    'Rappelle-toi : milieux, espèces, gènes des individus.',
    'Commence par l’exemple le plus facile.',
  ),
];

const NIVEAU3: readonly Modele[] = [
  saisieG(
    'Écris le mot : diversité des milieux, des espèces et des individus.',
    mot('biodiversité'),
    [
      ['écosystème', 'Un écosystème est un milieu et ses êtres vivants, pas toute leur diversité.'],
      ['extinction', 'Une extinction est la disparition d’une espèce.'],
    ],
    'Ce mot commence par « bio ».',
    'Souviens-toi du mot qui réunit milieux, espèces et gènes.',
    'Pense au mot qui commence par « bio ».',
  ),
  trousG(
    'Complète la phrase sur les niveaux de biodiversité.',
    ['La biodiversité comprend la diversité des ', ', celle des espèces et la diversité ', ' des individus.'],
    [['milieux'], ['génétique', 'genetique']],
    'Pense aux trois niveaux étudiés.',
    'Rappelle-toi : milieux, espèces et gènes des individus.',
    'Lis la phrase en entier avant de répondre.',
  ),
  saisieG(
    'Écris le mot : disparition d’une espèce.',
    mot('extinction'),
    [
      ['mutation', 'Une mutation change l’ADN d’un gène, elle ne fait pas disparaître une espèce.'],
      ['évolution', 'L’évolution est un changement des espèces ; leur disparition s’appelle autrement.'],
    ],
    'Pense à une espèce qu’on ne verra plus.',
    'Retiens que la disparition d’une espèce s’appelle une extinction.',
    'Pense au sens du mot « éteint ».',
  ),
  niveauSaisie(true),
  niveauSaisie(true),
  trousG(
    'Complète la phrase.',
    ['Une espèce introduite par l’être humain, qui menace les espèces locales, est une espèce exotique ', '.'],
    [['envahissante', 'envahissantes']],
    'Pense à une espèce qui se répand et prend la place des autres.',
    'Retiens que cette espèce est dite envahissante.',
    'Lis la phrase en entier avant de répondre.',
  ),
  saisieG(
    'Écris le pourcentage d’espèces qui ont disparu lors de la plus importante extinction connue, à la fin de l’ère primaire.',
    ['90', '90 %', '90%', 'environ 90', 'quatre-vingt-dix'],
    [
      ['9', 'Neuf est dix fois trop petit : la grande majorité des espèces a disparu.'],
      ['50', 'La moitié est trop peu : il s’agit de neuf espèces sur dix.'],
    ],
    'Il s’agit de presque toutes les espèces.',
    'Souviens-toi que 90 % des espèces ont disparu.',
    'Pense à neuf espèces sur dix.',
  ),
];

const NIVEAU4: readonly Modele[] = [
  niveauSaisie(false),
  niveauSaisie(false),
  lierG(
    'Associe chaque mot à sa description',
    [
      ['Biodiversité', 'diversité des milieux, des espèces et des individus'],
      ['Extinction', 'disparition d’une espèce'],
      ['Diversité génétique', 'différences de gènes entre individus d’une espèce'],
      ['Espèce envahissante', 'espèce introduite qui menace les espèces locales'],
      ['Diversité des milieux', 'variété de mares, de bois et de prairies'],
    ],
    'Commence par les mots dont tu es sûr.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par les mots dont tu es sûr.',
  ),
  trousG(
    'Complète la phrase sur ce qui modifie la biodiversité.',
    ['L’arrivée d’une espèce ', ' ou la ', ' entre organismes peut modifier la biodiversité.'],
    [
      ['envahissante', 'invasive', 'exotique envahissante', 'exotique', 'introduite'],
      ['compétition', 'concurrence'],
    ],
    'Pense à une espèce qui prend la place des autres, et à la lutte pour les ressources.',
    'Rappelle-toi les événements qui modifient la biodiversité.',
    'Lis la phrase en entier avant de répondre.',
  ),
  trousG(
    'Complète la phrase sur la plus importante extinction connue.',
    ['Elle a eu lieu à la fin de l’ère ', ', il y a 252 millions d’années.'],
    [['primaire', 'paléozoïque', 'paleozoique']],
    'Pense à l’ère qui précède l’ère secondaire.',
    'Souviens-toi que cette extinction marque la fin de l’ère primaire.',
    'Pense à l’ordre des ères.',
  ),
  saisieG(
    'Une éruption volcanique de grande ampleur peut modifier la biodiversité. Écris le mot qui désigne la disparition d’espèces qu’elle peut provoquer.',
    mot('extinction', 'extinctions'),
    [
      ['mutation', 'Une mutation est un changement de l’ADN, pas une disparition d’espèces.'],
      ['migration', 'Une migration est un déplacement : l’espèce existe encore ailleurs.'],
    ],
    'Pense à ce qui arrive quand une espèce disparaît complètement.',
    'Retiens que la disparition d’espèces s’appelle une extinction.',
    'Pense au mot « éteint ».',
  ),
];

const LIEUX = [
  ['un étang', 'poissons'],
  ['une île', 'oiseaux'],
  ['une rivière', 'écrevisses'],
  ['un bois', 'coléoptères'],
] as const;

const ILES = [
  ['l’île de Kerlo', 'l’île de Brehan'],
  ['l’île d’Orvane', 'l’île de Salt'],
  ['l’île de Mirel', 'l’île de Tarn'],
] as const;

/** Deux sites : plus d'espèces mais moins d'individus d'un côté. */
const deuxSites: Modele = (rng) => {
  const [a, b] = rng.pick(ILES);
  const especesA = rng.int(14, 22);
  const especesB = especesA - rng.int(4, 8);
  const indA = rng.int(200, 400);
  const indB = indA + rng.int(300, 900);
  return qcmDoc(
    rng,
    'Inventaire d’oiseaux sur deux îles',
    [`${a} : ${especesA} espèces, ${indA} oiseaux en tout.`, `${b} : ${especesB} espèces, ${indB} oiseaux en tout.`],
    {
      prompt: 'Quelle île a la plus grande diversité d’espèces d’oiseaux ?',
      bonne: a,
      fausses: [
        [b, 'Cette île a plus d’oiseaux, mais moins d’espèces : la diversité des espèces se lit dans leur nombre.'],
        ['Les deux ont la même diversité', 'Les nombres d’espèces ne sont pas égaux.'],
      ],
      indice: 'Compare le nombre d’espèces, pas le nombre d’oiseaux.',
      pourquoi: 'Compare les nombres d’espèces : la plus grande valeur donne la plus grande diversité.',
      regarde: 'Repère le nombre d’espèces de chaque île.',
    },
  );
};

/** Une espèce introduite, puis le recul des espèces locales. */
const invasion: Modele = (rng) => {
  const [lieu, groupe] = rng.pick(LIEUX);
  const avant = rng.int(6, 10);
  const perdues = rng.int(2, 4);
  return qcmDoc(
    rng,
    `Relevé dans ${lieu}`,
    [
      `Au départ : ${avant} espèces de ${groupe} locaux.`,
      'Une espèce exotique est introduite par erreur.',
      `Dix ans plus tard : ${avant - perdues} espèces de ${groupe} locaux.`,
    ],
    {
      prompt: 'Choisis la cause la plus probable du recul des espèces locales.',
      bonne: 'La compétition de l’espèce introduite avec les espèces locales',
      fausses: [
        [
          'Une mutation de toutes les espèces locales',
          'Une mutation touche un individu ; elle n’explique pas la disparition de plusieurs espèces.',
        ],
        ['L’apparition de nouvelles espèces locales', 'Le relevé montre moins d’espèces, pas plus.'],
      ],
      indice: 'Cherche l’événement noté entre les deux relevés.',
      pourquoi:
        'Remarque que le recul suit l’arrivée de l’espèce introduite : elle est en compétition avec les autres.',
      regarde: 'Lis ce qui s’est passé entre les deux relevés.',
    },
  );
};

/** Relevé de fossiles en trois couches : extinction, puis diversification. */
const releve: Modele = (rng) => {
  const avant = rng.int(80, 120);
  const pendant = rng.int(8, 20);
  const apres = rng.int(40, 70);
  const [t1, t2, t3] = rng.pick([
    [300, 250, 200],
    [450, 420, 380],
    [260, 240, 220],
  ] as const);
  return qcmDoc(
    rng,
    'Espèces fossiles trouvées dans trois couches de roches',
    [
      `Couche de ${t1} millions d’années : ${avant} espèces.`,
      `Couche de ${t2} millions d’années : ${pendant} espèces.`,
      `Couche de ${t3} millions d’années : ${apres} espèces.`,
    ],
    {
      prompt: 'Que montre ce relevé de fossiles ?',
      bonne: 'Beaucoup d’espèces ont disparu, puis de nouvelles sont apparues',
      fausses: [
        ['La biodiversité est restée stable', 'Les nombres d’espèces changent beaucoup d’une couche à l’autre.'],
        [
          'La biodiversité n’a fait qu’augmenter',
          'Le nombre d’espèces baisse fortement entre les deux premières couches.',
        ],
        ['Toutes les espèces ont disparu', 'La dernière couche contient à nouveau des espèces.'],
      ],
      indice: 'Compare les trois nombres, du plus ancien au plus récent.',
      pourquoi: 'Compare : le nombre chute, puis remonte. Des espèces disparaissent, d’autres apparaissent.',
      regarde: 'Lis les trois nombres, du plus ancien au plus récent.',
    },
  );
};

const NIVEAU5: readonly Modele[] = [deuxSites, invasion, releve];

export const biodiversiteDynamique: Skill = {
  id: 'v3-biodiversite',
  title: 'La biodiversité et ses changements',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'On connaît 1,8 million d’espèces, mais il pourrait y en avoir jusqu’à 100 millions.',
      source: ECO_BIO,
      citation: "1,8 million d'espèces connues pour une diversité réelle estimée jusqu'à 100 millions.",
    },
    {
      type: 'savais-tu',
      text: 'À la fin de l’ère primaire, une extinction a fait disparaître 90 % des espèces de la Terre.',
      source: 'insu-extinction-primaire',
      citation:
        'À la fin de l’ère primaire, il y a 252 millions d’années, la plus importante extinction connue par la Terre rayait de la carte 90 % des espèces alors existantes.',
    },
  ],
  lesson: {
    memo: [
      'La **biodiversité** a trois niveaux : la diversité des milieux, celle des **espèces** et la **diversité génétique** des individus.',
      'Des espèces apparaissent, d’autres disparaissent lors d’une **extinction** : à la fin de l’ère primaire, il y a 252 millions d’années, 90 % des espèces ont disparu.',
      'Une éruption géante ou une **espèce exotique envahissante**, en compétition avec les espèces locales, peut aussi changer la biodiversité.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Relier, comme des processus dynamiques, la diversité génétique et la biodiversité » ; ministère chargé de la transition écologique ; CNRS INSU.`,
    sources: [PROGRAMME, ECO_BIO, 'ecologie-especes-envahissantes', 'insu-extinction-primaire'],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
