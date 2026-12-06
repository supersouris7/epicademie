import type { Rng } from '../../rng.ts';
import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { SELECTION } from './donnees-evolution.ts';
import { generer, lierG, mot, ordreG, qcmDoc, qcmG, saisieG, surDoc, trousG, type Modele } from './genetique-kit.ts';

// ——— La sélection naturelle (3e) ———

type Cle = 'a' | 'b';

interface Situation {
  readonly nom: string;
  readonly quels: string;
  /** Prédateur ou animal qui exerce la contrainte (au pluriel, minuscules). */
  readonly acteur: string;
  readonly verbe: string;
  readonly heredite: string;
  /** Les deux caractères : formes acceptées (pluriel d'abord) et lieu où chacun est avantagé. */
  readonly a: readonly string[];
  readonly b: readonly string[];
  readonly fondA: string;
  readonly fondB: string;
}

const SITUATIONS: readonly Situation[] = [
  {
    nom: 'coléoptères',
    quels: 'quels',
    acteur: 'des oiseaux',
    verbe: 'repèrent',
    heredite: 'La couleur est un caractère héréditaire.',
    a: ['verts', 'vert'],
    b: ['bruns', 'brun'],
    fondA: 'Sur des feuilles vertes',
    fondB: 'Sur un sol brun',
  },
  {
    nom: 'lézards',
    quels: 'quels',
    acteur: 'des rapaces',
    verbe: 'repèrent',
    heredite: 'La couleur de la peau est un caractère héréditaire.',
    a: ['clairs', 'clair'],
    b: ['foncés', 'foncé'],
    fondA: 'Sur un sol de sable clair',
    fondB: 'Sur un sol de roche sombre',
  },
  {
    nom: 'poissons',
    quels: 'quels',
    acteur: 'des brochets',
    verbe: 'attrapent',
    heredite: 'La vitesse de nage dépend des gènes.',
    a: ['rapides', 'rapide'],
    b: ['lents', 'lent'],
    fondA: '',
    fondB: '',
  },
  {
    nom: 'papillons',
    quels: 'quels',
    acteur: 'des oiseaux',
    verbe: 'repèrent',
    heredite: 'La couleur des ailes est un caractère héréditaire.',
    a: ['clairs', 'clair'],
    b: ['sombres', 'sombre'],
    fondA: 'Sur un tronc couvert de lichen clair',
    fondB: 'Sur un tronc sombre',
  },
];

const maj = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Choisit une situation et le caractère avantagé (le « gagnant »). */
const tirer = (rng: Rng) => {
  const s = rng.pick(SITUATIONS);
  const gagnantCle: Cle = rng.pick(['a', 'b'] as const);
  const perdantCle: Cle = gagnantCle === 'a' ? 'b' : 'a';
  return {
    s,
    gagnant: s[gagnantCle],
    perdant: s[perdantCle],
    fondGagnant: gagnantCle === 'a' ? s.fondA : s.fondB,
    fondPerdant: gagnantCle === 'a' ? s.fondB : s.fondA,
  };
};

type Tirage = ReturnType<typeof tirer>;

const adj = (t: readonly string[]) => t[0] ?? '';
const groupe = (s: Situation, t: readonly string[]) => `les ${s.nom} ${adj(t)}`;

/** Réponses acceptées pour un caractère : adjectif seul, au singulier, avec son nom. */
const formes = (s: Situation, t: readonly string[]): string[] => [
  ...t,
  ...t.map((x) => `les ${x}`),
  ...t.map((x) => `${s.nom} ${x}`),
  ...t.map((x) => `les ${s.nom} ${x}`),
];

/** La contrainte du milieu : l'avantage de `gagnant`, dit par son contraire (les perdants sont plus visibles ou attrapés). */
const contrainte = (x: Tirage, inverse = false): string => {
  const [avantage, perte] = inverse ? [x.perdant, x.gagnant] : [x.gagnant, x.perdant];
  const fond = inverse ? x.fondPerdant : x.fondGagnant;
  const sujet = fond ? `${fond}, ${x.s.acteur}` : maj(x.s.acteur);
  return `${sujet} ${x.s.verbe} plus facilement ${groupe(x.s, perte)} que ${groupe(x.s, avantage)}.`;
};

const depart = (x: Tirage): string =>
  `Au départ, des ${x.s.nom} ${adj(x.s.a)} et des ${x.s.nom} ${adj(x.s.b)} vivent ensemble.`;

const TITRE = 'Une population observée sur plusieurs générations';

/** Question sur une situation tirée au sort. */
const sur =
  (fabrique: (x: Tirage, rng: Rng) => Modele): Modele =>
  (rng) => {
    const x = tirer(rng);
    return fabrique(x, rng)(rng);
  };

const NIVEAU1: readonly Modele[] = [
  qcmG(
    'Choisis ce que fait la sélection naturelle.',
    'Elle favorise la survie et la reproduction de certains individus',
    [
      [
        'Elle choisit les individus à reproduire, comme un éleveur',
        'Un éleveur opère une sélection artificielle, pas naturelle.',
      ],
      [
        'Elle fait changer les gènes de chaque individu qui en a besoin',
        'Les différences existent déjà dans la population : un individu ne change pas ses gènes par besoin.',
      ],
    ],
    'Pense aux individus qui survivent et ont des petits.',
    'Souviens-toi que la sélection favorise la survie et la reproduction de certains individus.',
    'Pense aux mots « survie » et « reproduction ».',
  ),
  qcmG(
    'Choisis qui a décrit la sélection naturelle.',
    'Darwin',
    [
      ['Pasteur', 'Ce n’est pas lui qui a décrit la sélection naturelle.'],
      ['Mendel', 'Ce n’est pas lui qui a décrit la sélection naturelle.'],
    ],
    'Il a écrit « De l’origine des espèces » en 1859.',
    'Retiens que la sélection naturelle a été décrite par Darwin.',
    'Pense à l’auteur de « De l’origine des espèces ».',
  ),
  qcmG(
    'Un éleveur ne garde, pour la reproduction, que les vaches qui donnent le plus de lait. De quelle sélection s’agit-il ?',
    'D’une sélection artificielle',
    [
      ['D’une sélection naturelle', 'Ici, c’est un être humain qui choisit : la sélection est artificielle.'],
      ['D’une mutation', 'Une mutation est un changement de l’ADN, pas un choix des individus.'],
    ],
    'Cherche qui choisit les animaux qui se reproduisent.',
    'Souviens-toi que la sélection opérée par l’être humain est artificielle.',
    'Pense à qui fait le choix.',
  ),
  qcmG(
    'Choisis ce que la sélection naturelle trie.',
    'Les caractères héréditaires des individus',
    [
      [
        'Les caractères acquis pendant la vie, comme des muscles développés',
        'La sélection porte sur des caractères héréditaires, portés par les gènes.',
      ],
      ['Les milieux de vie', 'La sélection trie des individus d’une population, pas des milieux.'],
    ],
    'Pense à ce qui se transmet par les gènes.',
    'Souviens-toi que la sélection porte sur des caractères héréditaires.',
    'Pense au mot « héréditaire ».',
  ),
  sur((x) =>
    qcmDoc2(x, {
      prompt: `Après de nombreuses générations, ${x.s.quels} ${x.s.nom} seront les plus nombreux ?`,
      bonne: adj(x.gagnant),
      fausses: [
        [adj(x.perdant), 'Ils sont plus souvent pris : moins nombreux à survivre et à se reproduire.'],
        ['Autant des deux sortes', 'Un caractère est avantagé : il devient plus fréquent.'],
      ],
    }),
  ),
  sur((x) =>
    qcmDoc2(x, {
      prompt: `${maj(x.s.quels)} ${x.s.nom} survivent le mieux ?`,
      bonne: adj(x.gagnant),
      fausses: [
        [adj(x.perdant), 'Ce sont eux qui sont le plus facilement pris.'],
        ['Tous survivent pareil', 'La contrainte du milieu favorise un caractère.'],
      ],
    }),
  ),
];

/** Question à choix sur la situation, avec le document de la situation. */
function qcmDoc2(
  x: Tirage,
  q: { prompt: string; bonne: string; fausses: readonly (readonly [string, string])[] },
): Modele {
  return (rng) =>
    qcmDoc(rng, TITRE, [depart(x), contrainte(x), x.s.heredite], {
      ...q,
      indice: 'Cherche le caractère le moins souvent pris.',
      pourquoi: 'Remarque que l’autre caractère est plus souvent pris : le premier survit et se reproduit plus.',
      regarde: 'Lis ce qui arrive à chaque sorte.',
    });
}

const NIVEAU2: readonly Modele[] = [
  sur((x) =>
    qcmDoc2(x, {
      prompt: `Pourquoi ${groupe(x.s, x.gagnant)} deviennent-ils plus nombreux ?`,
      bonne: 'Ils survivent plus souvent, ont plus de petits et leur transmettent leurs gènes',
      fausses: [
        [
          `Les individus ${adj(x.perdant)} deviennent ${adj(x.gagnant)} pendant leur vie`,
          'Un individu ne change pas ses gènes ; les différences existent déjà dans la population.',
        ],
        [
          `Ils choisissent d’avoir plus de petits`,
          'La sélection naturelle ne résulte d’aucune intention : ils survivent mieux, donc ont plus de petits.',
        ],
        ['Leurs prédateurs disparaissent', 'Le texte dit que la contrainte du milieu continue.'],
      ],
    }),
  ),
  qcmG(
    'Quelle est la différence entre sélection naturelle et sélection artificielle ?',
    'Dans la sélection artificielle, c’est l’être humain qui choisit les individus',
    [
      [
        'La sélection naturelle est opérée par l’être humain',
        'C’est l’inverse : la sélection naturelle résulte du milieu.',
      ],
      ['La sélection artificielle n’existe que chez les plantes', 'L’élevage d’animaux en est aussi un exemple.'],
      ['Il n’y a aucune différence', 'Le choix est fait par l’être humain dans un cas, par le milieu dans l’autre.'],
    ],
    'Cherche qui opère le choix des individus.',
    'Souviens-toi que la sélection artificielle est opérée par l’être humain.',
    'Pense à qui choisit dans chaque cas.',
  ),
  qcmG(
    'Pourquoi la sélection naturelle ne trie-t-elle pas les muscles développés par l’entraînement ?',
    'Ce caractère n’est pas héréditaire : il n’est pas porté par les gènes',
    [
      [
        'Les muscles ne servent à rien pour survivre',
        'La question ne porte pas sur l’utilité, mais sur la transmission.',
      ],
      [
        'Le milieu ne s’intéresse qu’aux animaux faibles',
        'Le milieu ne choisit pas les faibles : certains caractères favorisent la survie et la reproduction.',
      ],
      ['Elle trie seulement les caractères des plantes', 'Elle s’applique à tous les êtres vivants.'],
    ],
    'Pense à ce qui se transmet aux petits.',
    'Souviens-toi que la sélection porte sur des caractères héréditaires.',
    'Pense au mot « héréditaire ».',
  ),
  qcmG(
    'Parmi ces individus d’une même population, lesquels transmettent le plus leurs gènes ?',
    'Ceux qui survivent et se reproduisent le plus',
    [
      ['Ceux qui sont les plus gros', 'Ce qui compte, c’est de survivre et de se reproduire, pas la taille.'],
      ['Ceux qui vivent le plus longtemps sans petits', 'Sans petits, aucun gène n’est transmis.'],
      ['Tous de la même façon', 'Les individus qui ont plus de petits transmettent plus leurs gènes.'],
    ],
    'Pense à ce que reçoivent les petits.',
    'Souviens-toi que la sélection favorise la survie et la reproduction.',
    'Pense aux petits.',
  ),
  lierG(
    'Associe chaque mot à ce qu’il désigne',
    [
      ['Sélection naturelle', 'tri par le milieu'],
      ['Sélection artificielle', 'tri par l’être humain'],
      ['Mutation', 'changement de l’ADN d’un gène'],
    ],
    'Commence par le mot le plus familier.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par le mot que tu connais le mieux.',
  ),
  sur((x) =>
    qcmDoc2(x, {
      prompt: `Après de nombreuses générations, ${x.s.quels} ${x.s.nom} seront les moins nombreux ?`,
      bonne: adj(x.perdant),
      fausses: [
        [adj(x.gagnant), 'Ce sont eux qui survivent le mieux : ils deviennent plus nombreux.'],
        ['Autant des deux sortes', 'Un caractère est défavorisé : il devient moins fréquent.'],
        ['Aucune sorte ne reste', 'Les ' + x.s.nom + ' qui survivent se reproduisent : la population continue.'],
      ],
    }),
  ),
];

const NIVEAU3: readonly Modele[] = [
  sur((x) =>
    surDoc(
      TITRE,
      [depart(x), contrainte(x), x.s.heredite],
      saisieG(
        `Écris le caractère qui deviendra le plus fréquent chez les ${x.s.nom}.`,
        formes(x.s, x.gagnant),
        [[adj(x.perdant), 'Ce caractère est plus souvent pris : il devient moins fréquent.']],
        'Cherche quels individus survivent le mieux.',
        'Remarque que les individus du caractère avantagé survivent et se reproduisent plus.',
        'Lis ce qui arrive à chaque sorte.',
      ),
    ),
  ),
  sur((x) =>
    surDoc(
      TITRE,
      [depart(x), contrainte(x), x.s.heredite],
      ordreG(
        'Range ces étapes de la sélection naturelle dans l’ordre.',
        [
          'Au départ, des individus aux caractères différents',
          'Une contrainte du milieu s’exerce',
          `Les ${x.s.nom} ${adj(x.gagnant)} survivent mieux`,
          'Leur caractère devient plus fréquent',
        ],
        'Commence par la situation de départ.',
        'Suis le fil : au départ, une contrainte, des survivants, puis un changement de la population.',
        'Commence par la situation de départ.',
      ),
    ),
  ),
  saisieG(
    'Écris le mot : tri des individus par les contraintes du milieu, qui favorise la survie et la reproduction de certains.',
    mot('sélection naturelle'),
    [
      ['sélection artificielle', 'La sélection artificielle est opérée par l’être humain.'],
      ['mutation', 'Une mutation est un changement de l’ADN, pas un tri des individus.'],
    ],
    'Le milieu fait le tri, pas l’être humain.',
    'Retiens le nom de ce tri fait par le milieu.',
    'Pense au tri fait par le milieu.',
  ),
  trousG(
    'Complète la phrase.',
    ['Dans la sélection ', ', c’est l’être humain qui choisit les individus qui se reproduisent.'],
    [['artificielle']],
    'Pense à l’élevage ou à l’agriculture.',
    'Souviens-toi que la sélection opérée par l’être humain est artificielle.',
    'Lis la phrase en entier avant de répondre.',
  ),
  trousG(
    'Complète la phrase sur la transmission.',
    ['La sélection naturelle trie des caractères ', ', c’est-à-dire portés par les ', '.'],
    [
      ['héréditaires', 'héréditaire', 'hereditaires'],
      ['gènes', 'genes', 'gène'],
    ],
    'Pense à ce que les parents transmettent à leurs petits.',
    'Souviens-toi que seuls les caractères héréditaires, portés par les gènes, se transmettent.',
    'Lis la phrase en entier avant de répondre.',
  ),
  saisieG(
    'Écris le nom du savant qui a décrit la sélection naturelle.',
    ['Darwin', 'Charles Darwin'],
    [
      ['Pasteur', 'Ce n’est pas lui qui a décrit la sélection naturelle.'],
      ['Mendel', 'Ce n’est pas lui qui a décrit la sélection naturelle.'],
    ],
    'Il a écrit « De l’origine des espèces ».',
    'Retiens que la sélection naturelle a été décrite par Darwin.',
    'Pense à l’auteur de « De l’origine des espèces ».',
  ),
];

const NIVEAU4: readonly Modele[] = [
  // Le milieu change : le caractère favorisé s'inverse.
  sur((x) =>
    surDoc(
      TITRE,
      [depart(x), contrainte(x), `Plus tard, le milieu change. ${contrainte(x, true)}`, x.s.heredite],
      saisieG(
        `Écris le caractère qui deviendra le plus fréquent après le changement du milieu, chez les ${x.s.nom}.`,
        formes(x.s, x.perdant),
        [[adj(x.gagnant), 'C’était le caractère avantagé avant le changement du milieu, mais il ne l’est plus.']],
        'Lis la dernière contrainte du milieu.',
        'Remarque que la contrainte a changé : le caractère avantagé n’est plus le même.',
        'Lis la dernière contrainte du milieu.',
      ),
    ),
  ),
  sur((x) =>
    surDoc(
      TITRE,
      [depart(x), contrainte(x), `Plus tard, le milieu change. ${contrainte(x, true)}`, x.s.heredite],
      saisieG(
        `Écris le caractère le plus avantagé avant le changement du milieu, chez les ${x.s.nom}.`,
        formes(x.s, x.gagnant),
        [[adj(x.perdant), 'C’est le caractère avantagé après le changement, pas avant.']],
        'Lis la première contrainte du milieu.',
        'Remarque que la première contrainte favorise l’autre caractère.',
        'Lis la première contrainte du milieu.',
      ),
    ),
  ),
  saisieG(
    'Un éleveur ne garde que les brebis qui donnent le plus de laine pour la reproduction. Écris l’adjectif qui qualifie cette sélection.',
    ['artificielle', 'sélection artificielle', 'la sélection artificielle'],
    [['naturelle', 'Ici, l’être humain choisit : le milieu ne fait pas ce tri.']],
    'Cherche qui choisit les brebis.',
    'Souviens-toi que la sélection opérée par l’être humain est artificielle.',
    'Pense à qui fait le choix.',
  ),
  saisieG(
    'Écris le mot : changement de l’ADN d’un gène, qui crée parfois une nouvelle version de ce gène.',
    mot('mutation', 'mutations'),
    [
      ['sélection', 'La sélection trie les individus ; elle ne change pas l’ADN d’un gène.'],
      ['hérédité', 'L’hérédité est la transmission des gènes, pas un changement de l’ADN.'],
    ],
    'Pense à un changement dans l’ADN.',
    'Retiens qu’un changement de l’ADN d’un gène s’appelle une mutation.',
    'Pense au mot « muté ».',
  ),
  lierG(
    'Associe chaque mot à sa description',
    [
      ['Population', 'individus d’une même espèce vivant au même endroit'],
      ['Mutation', 'changement de l’ADN d’un gène'],
      ['Hérédité', 'transmission des gènes aux petits'],
      ['Sélection naturelle', 'tri par le milieu : certains survivent et se reproduisent plus'],
      ['Hasard', 'événement imprévisible, sans intention'],
    ],
    'Commence par les mots dont tu es sûr.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par les mots dont tu es sûr.',
  ),
];

const DESASTRES = [
  ['un incendie', 'brûle'],
  ['une inondation', 'noie'],
  ['un éboulement', 'écrase'],
] as const;

const CULTURES = [
  ['tomates', 'les tomates les plus grosses', 'plus grosses'],
  ['vaches', 'les vaches qui donnent le plus de lait', 'plus laitières'],
  ['pommes', 'les pommes les plus sucrées', 'plus sucrées'],
] as const;

/** Un événement qui élimine au hasard, sans rapport avec le caractère. */
const hasard: Modele = (rng) => {
  const [evenement, verbe] = rng.pick(DESASTRES);
  const [total, survivants, foncesDepart] = rng.pick([
    [40, 8, 4],
    [50, 10, 5],
  ] as const);
  return qcmDoc(
    rng,
    'Une petite population de lézards',
    [
      `Au départ : ${total} lézards, dont ${total - foncesDepart} clairs et ${foncesDepart} foncés.`,
      `${maj(evenement)} ${verbe} ${total - survivants} lézards, sans rapport avec leur couleur.`,
      `Après l’événement : ${survivants} lézards, dont 2 foncés.`,
    ],
    {
      prompt: 'Comment expliquer que la part de lézards foncés ait augmenté ?',
      bonne: 'Par le hasard : l’événement a éliminé les individus sans tenir compte de leur couleur',
      fausses: [
        [
          'Par la sélection naturelle : la couleur foncée donne un avantage',
          'Le texte dit que l’événement n’a aucun rapport avec la couleur.',
        ],
        ['Par la sélection artificielle : un éleveur a choisi', 'Aucun être humain ne choisit dans cette situation.'],
      ],
      indice: 'Cherche si la couleur a joué un rôle dans l’événement.',
      pourquoi: 'Remarque que l’événement a frappé sans rapport avec la couleur : c’est le hasard.',
      regarde: 'Lis ce que dit le texte sur la couleur et l’événement.',
    },
  );
};

/** Un agriculteur ou un éleveur choisit : sélection artificielle. */
const artificielle: Modele = (rng) => {
  const [nom, choix, resultat] = rng.pick(CULTURES);
  const annees = rng.pick([15, 20, 30] as const);
  return qcmDoc(
    rng,
    'Une exploitation agricole',
    [
      `Chaque année, un exploitant ne garde que ${choix} pour la reproduction.`,
      `Après ${annees} ans, les ${nom} de sa ferme sont ${resultat}.`,
    ],
    {
      prompt: 'Quelle sélection explique ce changement ?',
      bonne: 'La sélection artificielle, opérée par l’exploitant',
      fausses: [
        ['La sélection naturelle, opérée par le milieu', 'Ici, c’est l’exploitant, un être humain, qui choisit.'],
        ['Le hasard seul', 'Le choix de l’exploitant est voulu : il n’est pas dû au hasard.'],
      ],
      indice: 'Cherche qui choisit les individus qui se reproduisent.',
      pourquoi: 'Remarque que c’est un être humain qui choisit : la sélection est artificielle.',
      regarde: 'Lis qui choisit les individus qui se reproduisent.',
    },
  );
};

/** Relevés avant et après : quelle explication est compatible ? */
const releves: Modele = (rng) => {
  const x = tirer(rng);
  const apres = rng.int(60, 80);
  return qcmDoc(
    rng,
    TITRE,
    [
      depart(x),
      contrainte(x),
      `${x.s.heredite} Aucun être humain n’intervient.`,
      `Départ : 50 ${x.s.nom} ${adj(x.s.a)} et 50 ${x.s.nom} ${adj(x.s.b)}.`,
      `Après dix générations : ${apres} ${x.s.nom} ${adj(x.gagnant)} et ${100 - apres} ${x.s.nom} ${adj(x.perdant)}.`,
    ],
    {
      prompt: 'Choisis l’explication qui correspond à ces relevés.',
      bonne: `Les ${x.s.nom} ${adj(x.gagnant)} survivent mieux : ils ont plus de petits qui héritent de leur caractère`,
      fausses: [
        [
          `Les ${x.s.nom} ${adj(x.perdant)} sont devenus ${adj(x.gagnant)} pour échapper à ${x.s.acteur}`,
          'Un individu ne change pas ses gènes par besoin : les différences existent déjà.',
        ],
        [`Un éleveur a gardé les ${x.s.nom} ${adj(x.gagnant)}`, 'Le texte dit qu’aucun être humain n’intervient.'],
      ],
      indice: 'Cherche une explication qui n’oublie ni la survie, ni la transmission.',
      pourquoi: 'Compare : seul l’avantage d’un caractère héréditaire explique les nombres du relevé.',
      regarde: 'Compare les relevés de départ et d’arrivée.',
    },
  );
};

const NIVEAU5: readonly Modele[] = [releves, hasard, artificielle];

export const selectionNaturelle: Skill = {
  id: 'v3-selection-naturelle',
  title: 'La sélection naturelle',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'histoire',
      text: 'Darwin a décrit la sélection naturelle, un moteur de l’évolution des espèces.',
      source: SELECTION,
      citation: 'La sélection naturelle, décrite par Darwin, est un moteur de l’évolution des espèces.',
    },
    {
      type: 'savais-tu',
      text: 'La sélection artificielle est la base de l’élevage et de l’agriculture.',
      source: SELECTION,
      citation: 'La sélection artificielle est la base de l’élevage et de l’agriculture.',
    },
  ],
  lesson: {
    memo: [
      'Dans une **population**, les individus n’ont pas tous les mêmes gènes ; une **mutation** crée parfois une nouvelle version d’un gène.',
      'La **sélection naturelle**, décrite par Darwin, favorise les individus aux caractères héréditaires (transmis par les gènes) adaptés au milieu : ils deviennent plus fréquents.',
      'Le **hasard** joue aussi ; si l’être humain choisit lui-même les individus, c’est la sélection artificielle.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Maintien des formes aptes à se reproduire, hasard, sélection naturelle » ; Dictionnaire de l’Académie française, articles « sélection », « hasard » et « mutation ».`,
    sources: [PROGRAMME, SELECTION, 'academie-hasard', 'academie-mutation', 'academie-espece'],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
