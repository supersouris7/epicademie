import type { Rng } from '../../rng.ts';
import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { FOSSILE, TOUS_PARENTS } from './donnees-evolution.ts';
import { generer, lierG, mot, ordreG, qcmDoc, qcmG, saisieG, surDoc, trousG, type Modele } from './genetique-kit.ts';

// ——— L'histoire du vivant (3e) ———

const NIVEAU1: readonly Modele[] = [
  qcmG(
    'Choisis ce qu’est un fossile.',
    'Une trace d’un être vivant conservée dans une roche',
    [
      ['Un être vivant d’aujourd’hui', 'Un fossile est une trace d’un être vivant, conservée dans les roches.'],
      ['Un minéral précieux', 'Un fossile n’est pas un minéral : c’est la trace d’un être vivant.'],
    ],
    'Pense à une ammonite dans une roche.',
    'Souviens-toi qu’un fossile est une trace d’être vivant conservée dans une roche.',
    'Pense à ce qu’on trouve dans les couches de roches.',
  ),
  qcmG(
    'Choisis la science qui étudie les êtres vivants des temps géologiques.',
    'La paléontologie',
    [
      ['La météorologie', 'La météorologie étudie le temps qu’il fait.'],
      ['La génétique', 'La génétique étudie les gènes, pas les êtres vivants du passé.'],
    ],
    'Pense aux fossiles.',
    'Retiens que la paléontologie étudie les êtres vivants du passé, connus par leurs fossiles.',
    'Pense au mot « fossile ».',
  ),
  qcmG(
    'À la fin du Crétacé, il y a environ 66 millions d’années, que s’est-il passé ?',
    'Une extinction brutale',
    [
      ['La Terre s’est formée', 'La Terre est bien plus ancienne : 4,5 milliards d’années.'],
      [
        'L’apparition des premiers êtres vivants',
        'Les premiers êtres vivants sont apparus bien plus tôt : on les connaît par des fossiles très anciens.',
      ],
    ],
    'Pense à la disparition des dinosaures.',
    'Souviens-toi qu’une extinction brutale a marqué la fin du Crétacé.',
    'Pense à ce qui est arrivé à de nombreuses espèces.',
  ),
  qcmG(
    'Complète la phrase : les fossiles montrent que…',
    'des espèces ont disparu au cours du temps',
    [
      ['les espèces n’ont jamais changé', 'Des fossiles d’espèces disparues existent : le vivant change.'],
      ['toutes les espèces du passé vivent encore', 'Des espèces sont connues seulement par leurs fossiles.'],
    ],
    'Pense aux espèces qu’on ne voit plus.',
    'Retiens que des espèces apparaissent et disparaissent au cours du temps.',
    'Pense aux espèces connues par leurs fossiles seulement.',
  ),
  qcmG(
    'Où trouve-t-on des fossiles ?',
    'Dans les couches de roches sédimentaires',
    [
      ['Dans le magma d’un volcan', 'Le magma est brûlant : il détruit les restes d’êtres vivants.'],
      [
        'Dans les nuages',
        'Les nuages sont faits de gouttelettes d’eau : ils ne conservent aucune trace d’êtres vivants.',
      ],
    ],
    'Pense aux couches de roches en falaise.',
    'Retiens que les fossiles se trouvent dans les couches sédimentaires.',
    'Pense aux couches de roches.',
  ),
  qcmG(
    'Le cœlacanthe est un « fossile vivant ». Que signifie cette expression ?',
    'Un animal d’un groupe autrefois important, presque totalement éteint',
    [
      ['Un fossile qui bouge encore dans sa roche', 'Un fossile est une trace : il ne bouge pas.'],
      [
        'Un animal mort depuis quelques jours',
        'L’expression parle d’un groupe presque éteint, pas d’un animal mort récemment.',
      ],
    ],
    'Pense à un groupe d’animaux presque disparu.',
    'Retiens qu’un fossile vivant est un animal d’un groupe presque totalement éteint.',
    'Pense à l’exemple du cœlacanthe.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  qcmG(
    'Quelle est la plus importante extinction connue ?',
    'Celle de la fin de l’ère primaire, il y a 252 millions d’années',
    [
      [
        'Celle de la fin du Crétacé, il y a environ 66 millions d’années',
        'Elle fut brutale, mais la plus importante a eu lieu à la fin de l’ère primaire.',
      ],
      ['Aucune : il n’y a jamais eu d’extinction', 'Des fossiles montrent que des espèces ont disparu.'],
      ['Toutes ont touché le même nombre d’espèces', 'La plus importante a rayé 90 % des espèces existantes.'],
    ],
    'Pense à la fin de l’ère primaire.',
    'Souviens-toi que 90 % des espèces ont disparu à la fin de l’ère primaire.',
    'Pense à l’extinction qui a rayé 90 % des espèces.',
  ),
  qcmG(
    'Combien de crises majeures ont eu lieu pendant les 540 derniers millions d’années ?',
    'Cinq',
    [
      ['Une seule', 'Les roches montrent plusieurs crises majeures.'],
      ['Dix', 'On compte cinq crises majeures sur cette période.'],
      ['Aucune', 'Les crises sont lues dans les fossiles : il y en a eu cinq majeures.'],
    ],
    'Pense au nombre de crises relevées dans les fossiles.',
    'Retiens qu’il y a eu cinq crises majeures sur les 540 derniers millions d’années.',
    'Pense au nombre de crises.',
  ),
  qcmG(
    'À quoi sert la paléontologie ?',
    'À étudier des êtres vivants disparus grâce à leurs fossiles',
    [
      ['À prévoir la météo', 'Prévoir la météo relève de la météorologie.'],
      ['À mesurer la vitesse du vent', 'Mesurer le vent n’a pas de lien avec les fossiles.'],
      ['À soigner une maladie', 'Soigner relève de la médecine.'],
    ],
    'Pense aux êtres vivants du passé.',
    'Retiens que la paléontologie étudie les êtres vivants des temps géologiques.',
    'Pense au mot « fossile ».',
  ),
  qcmG(
    'Sur quoi repose la division des temps géologiques ?',
    'Sur les formes de vie fossiles des couches de roches',
    [
      ['Sur la couleur des roches', 'La couleur ne sert pas à découper les temps géologiques.'],
      ['Sur la hauteur des montagnes', 'La hauteur des montagnes ne sert pas à découper les temps géologiques.'],
      ['Sur le nombre de volcans actifs', 'Les volcans ne servent pas à découper les temps géologiques.'],
    ],
    'Pense à ce que contiennent les couches de roches.',
    'Souviens-toi que les subdivisions reposent sur les formes de vie fossiles de chaque couche.',
    'Pense aux fossiles d’une couche.',
  ),
  qcmG(
    'Comment connaît-on les premiers organismes vivants sur Terre ?',
    'Par leurs traces fossiles',
    [
      ['Par des photographies', 'La photographie n’existait pas : seuls les fossiles en gardent la trace.'],
      ['Par des témoignages écrits', 'Il n’existe aucun écrit de cette époque.'],
      ['Par l’observation directe', 'On ne peut pas les observer directement : ils ont disparu.'],
    ],
    'Pense à ce que conservent les roches.',
    'Retiens que les premiers organismes sont connus par leurs traces fossiles.',
    'Pense aux roches.',
  ),
  lierG(
    'Associe chaque événement à sa date',
    [
      ['Limite entre Précambrien et ère primaire', '540 millions d’années'],
      ['Fin de l’ère primaire', '252 millions d’années'],
      ['Fin du Crétacé', '66 millions d’années'],
    ],
    'Commence par la date la plus récente.',
    'Rappelle-toi la frise : 540, 252, puis 66 millions d’années.',
    'Commence par la date que tu connais le mieux.',
  ),
];

const NIVEAU3: readonly Modele[] = [
  saisieG(
    'Écris le mot : trace d’un être vivant conservée dans une roche.',
    mot('fossile', 'fossiles'),
    [
      ['minéral', 'Un minéral n’est pas une trace d’être vivant.'],
      ['roche', 'La roche contient le fossile, mais elle n’est pas la trace.'],
    ],
    'Pense à l’ammonite des musées.',
    'Retiens qu’une trace d’être vivant dans une roche s’appelle un fossile.',
    'Pense à ce qu’on trouve dans les roches.',
  ),
  saisieG(
    'Écris le nom de la science qui étudie les êtres vivants du passé grâce à leurs fossiles.',
    mot('paléontologie'),
    [
      ['météorologie', 'La météorologie étudie le temps qu’il fait.'],
      ['génétique', 'La génétique étudie les gènes.'],
    ],
    'Son nom commence par « paléo ».',
    'Retiens que cette science s’appelle la paléontologie.',
    'Pense au mot « fossile ».',
  ),
  trousG(
    'Complète la phrase sur la plus importante extinction connue.',
    ['Il y a ', ' millions d’années, à la fin de l’ère primaire, ', ' % des espèces ont disparu.'],
    [['252'], ['90', 'quatre-vingt-dix']],
    'Pense à la fin de l’ère primaire.',
    'Retiens : 252 millions d’années et 90 % des espèces.',
    'Lis la phrase en entier avant de répondre.',
  ),
  ordreG(
    'Range ces événements du plus ancien au plus récent.',
    [
      'Limite entre Précambrien et ère primaire',
      'Extinction de la fin de l’ère primaire',
      'Extinction de la fin du Crétacé',
    ],
    'Commence par la plus grande valeur en millions d’années.',
    'Rappelle-toi : 540, 252, puis 66 millions d’années ; plus le nombre est grand, plus c’est ancien.',
    'Compare les nombres de millions d’années.',
  ),
  saisieG(
    'Écris le mot : disparition d’une espèce.',
    mot('extinction', 'extinctions'),
    [
      ['mutation', 'Une mutation change l’ADN, elle ne fait pas disparaître une espèce.'],
      ['fossile', 'Un fossile est une trace, pas la disparition.'],
    ],
    'Pense à une espèce qu’on ne verra plus.',
    'Retiens que la disparition d’une espèce s’appelle une extinction.',
    'Pense au mot « éteint ».',
  ),
  trousG(
    'Complète la phrase.',
    ['Une espèce connue seulement par ses fossiles est une espèce ', '.'],
    [['disparue', 'éteinte', 'eteinte', 'disparues', 'éteintes']],
    'Pense à une espèce qu’on ne rencontre plus.',
    'Retiens qu’une espèce connue seulement par ses fossiles a disparu.',
    'Lis la phrase en entier avant de répondre.',
  ),
];

const ESPECES = ['Orvax', 'Telmia', 'Sarnos', 'Vildra', 'Kopyr', 'Neluma'] as const;

interface Couches {
  readonly lignes: readonly string[];
  readonly p: string;
  readonly q: string;
  readonly r: string;
  readonly s: string;
}

const AGES = [
  [300, 250, 200, 150],
  [420, 360, 300, 250],
  [250, 200, 150, 100],
] as const;

/** Espèces fossiles de quatre couches (de la plus ancienne à la plus récente) ; p : couches 1-2 ; q : 1-4 ; r : 2-4 ; s : 4. */
const couches = (rng: Rng, n: 3 | 4): Couches => {
  const [p = '', q = '', r = '', s = ''] = rng.shuffle([...ESPECES]);
  const ages = rng.pick(AGES);
  const contenu =
    n === 4
      ? [
          [p, q],
          [p, q, r],
          [q, r],
          [q, r, s],
        ]
      : [
          [p, q],
          [p, q, r],
          [q, r],
        ];
  const lignes = [
    'Les couches sont données de la plus ancienne à la plus récente.',
    ...contenu.map(
      (esp, i) => `Couche ${i + 1} (il y a ${ages[i] ?? 0} millions d’années) : ${rng.shuffle(esp).join(', ')}.`,
    ),
  ];
  return { lignes, p, q, r, s };
};

const TITRE_COUCHES = 'Fossiles trouvés dans des couches de roches';

/** Trois couches : quelle espèce a disparu avant les autres, ou est présente partout. */
const couches3 =
  (question: 'disparue' | 'partout' | 'absente'): Modele =>
  (rng) => {
    const c = couches(rng, 3);
    const cas = {
      disparue: {
        prompt: 'Écris le nom de l’espèce qui a disparu avant les autres.',
        bonne: c.p,
        autres: [c.q, c.r],
        why: 'Elle est encore présente dans la couche la plus récente.',
        pourquoi: 'Remarque que cette espèce est la seule absente de la couche la plus récente.',
      },
      partout: {
        prompt: 'Écris le nom de l’espèce présente dans toutes les couches.',
        bonne: c.q,
        autres: [c.p, c.r],
        why: 'Elle manque dans au moins une couche.',
        pourquoi: 'Remarque que cette espèce figure dans chaque couche.',
      },
      absente: {
        prompt: 'Écris le nom de l’espèce absente de la couche la plus ancienne.',
        bonne: c.r,
        autres: [c.p, c.q],
        why: 'Elle est déjà présente dans la couche la plus ancienne.',
        pourquoi: 'Remarque que cette espèce apparaît seulement à la deuxième couche.',
      },
    }[question];
    return surDoc(
      TITRE_COUCHES,
      c.lignes,
      saisieG(
        cas.prompt,
        [cas.bonne, cas.bonne.toLowerCase()],
        cas.autres.map((a) => [a, `${a} : ${cas.why}`] as const),
        'Compare les espèces d’une couche à l’autre.',
        cas.pourquoi,
        'Lis les espèces de chaque couche, de la plus ancienne à la plus récente.',
      ),
    )(rng);
  };

const NIVEAU4: readonly Modele[] = [
  couches3('disparue'),
  couches3('partout'),
  couches3('absente'),
  ordreG(
    'Range ces événements du plus ancien au plus récent.',
    [
      'Apparition de la première cellule',
      'Limite entre Précambrien et ère primaire',
      'Extinction de la fin de l’ère primaire',
      'Extinction de la fin du Crétacé',
    ],
    'Commence par l’origine de la vie.',
    'Rappelle-toi : la première cellule, puis 540, 252 et 66 millions d’années.',
    'Commence par l’origine de la vie.',
  ),
  lierG(
    'Associe chaque mot à sa description',
    [
      ['Fossile', 'trace d’un être vivant dans une roche'],
      ['Paléontologie', 'étude des êtres vivants des temps géologiques'],
      ['Extinction', 'disparition d’une espèce'],
      ['Fossile vivant', 'animal d’un groupe presque éteint, comme le cœlacanthe'],
      ['Fin de l’ère primaire', 'extinction de 90 % des espèces'],
    ],
    'Commence par les mots dont tu es sûr.',
    'Souviens-toi du sens de chaque mot.',
    'Commence par les mots dont tu es sûr.',
  ),
  trousG(
    'Complète la phrase sur les fossiles vivants.',
    ['Un fossile vivant représente un groupe autrefois important, presque totalement ', '.'],
    [['éteint', 'eteint']],
    'Pense à un groupe presque disparu.',
    'Retiens qu’un fossile vivant appartient à un groupe presque éteint.',
    'Lis la phrase en entier avant de répondre.',
  ),
];

/** Quatre couches : quelle espèce, parmi quatre, est apparue en dernier, a disparu en premier ou est présente partout. */
const couches4 =
  (question: 'recente' | 'disparue' | 'partout'): Modele =>
  (rng) => {
    const c = couches(rng, 4);
    const cas = {
      recente: {
        prompt: 'Choisis l’espèce apparue le plus récemment.',
        bonne: c.s,
        why: 'Elle est déjà présente dans une couche plus ancienne.',
        pourquoi: 'Remarque que cette espèce n’est présente que dans la couche la plus récente.',
      },
      disparue: {
        prompt: 'Choisis l’espèce qui a disparu avant toutes les autres.',
        bonne: c.p,
        why: 'Elle est encore présente dans la couche la plus récente.',
        pourquoi: 'Remarque que cette espèce n’est plus présente dès la troisième couche.',
      },
      partout: {
        prompt: 'Choisis l’espèce présente dans toutes les couches.',
        bonne: c.q,
        why: 'Elle manque dans au moins une couche.',
        pourquoi: 'Remarque que cette espèce figure dans chacune des quatre couches.',
      },
    }[question];
    return qcmDoc(rng, TITRE_COUCHES, c.lignes, {
      prompt: cas.prompt,
      bonne: cas.bonne,
      fausses: [c.p, c.q, c.r, c.s].filter((e) => e !== cas.bonne).map((e) => [e, `${e} : ${cas.why}`] as const),
      indice: 'Compare les espèces d’une couche à l’autre.',
      pourquoi: cas.pourquoi,
      regarde: 'Lis les espèces de chaque couche, de la plus ancienne à la plus récente.',
    });
  };

/** Deux extinctions sur une frise : laquelle est la plus ancienne et la plus importante ? */
const frise: Modele = (rng) =>
  qcmDoc(
    rng,
    'Deux extinctions (texte écrit pour l’exercice)',
    [
      'Il y a 252 millions d’années : à la fin de l’ère primaire, 90 % des espèces existantes disparaissent.',
      'Il y a environ 66 millions d’années : une extinction brutale marque la fin du Crétacé.',
    ],
    {
      prompt: 'Choisis la phrase exacte d’après ce document.',
      bonne: 'L’extinction de la fin de l’ère primaire est la plus ancienne : elle a rayé 90 % des espèces',
      fausses: [
        [
          'L’extinction de la fin du Crétacé est la plus ancienne',
          'Plus le nombre de millions d’années est grand, plus l’événement est ancien : 252 est plus ancien que 66.',
        ],
        [
          'Les deux extinctions ont eu lieu à la même époque',
          'Les dates sont très différentes : 252 et 66 millions d’années.',
        ],
        [
          'L’extinction de la fin du Crétacé a rayé 90 % des espèces',
          'Le document attribue les 90 % à la fin de l’ère primaire.',
        ],
      ],
      indice: 'Compare les deux dates, puis lis où se trouvent les 90 %.',
      pourquoi:
        'Compare : 252 millions d’années est plus ancien que 66, et les 90 % concernent la fin de l’ère primaire.',
      regarde: 'Lis les deux lignes et compare les dates.',
    },
  );

const fossileVivant: Modele = (rng) =>
  qcmDoc(
    rng,
    'Extrait d’une fiche de musée (texte écrit pour l’exercice)',
    [
      'Le cœlacanthe est un fossile vivant.',
      'Il appartient à un groupe autrefois important, aujourd’hui presque totalement éteint.',
      'On l’observe encore vivant de nos jours.',
    ],
    {
      prompt: 'Choisis la conclusion que permet ce document.',
      bonne: 'Une espèce peut survivre alors que presque tout son groupe a disparu',
      fausses: [
        ['Le cœlacanthe n’est connu que par ses fossiles', 'Le document dit qu’on l’observe encore vivant.'],
        ['Tous les animaux de son groupe sont encore nombreux', 'Le groupe est presque totalement éteint.'],
        ['Le cœlacanthe est une espèce qui vient d’apparaître', 'Le document décrit un groupe ancien.'],
      ],
      indice: 'Cherche ce que dit la deuxième ligne du groupe.',
      pourquoi: 'Remarque que le groupe est presque éteint, mais que l’espèce est encore vivante.',
      regarde: 'Lis les trois lignes du document.',
    },
  );

const NIVEAU5: readonly Modele[] = [
  couches4('recente'),
  couches4('disparue'),
  couches4('partout'),
  frise,
  fossileVivant,
];

export const histoireVivant: Skill = {
  id: 'v3-histoire-vivant',
  title: 'L’histoire du vivant',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'Tous les êtres vivants, d’hier et d’aujourd’hui, proviennent d’un même ancêtre.',
      source: TOUS_PARENTS,
      citation:
        'Tous les êtres vivants qui existent, ou ont existé, ont un lien de parenté puisqu’ils proviennent d’un même ancêtre',
    },
    {
      type: 'savais-tu',
      text: 'Le cœlacanthe est un « fossile vivant » : son groupe était autrefois important, presque éteint.',
      source: FOSSILE,
      citation: 'Fossile vivant, animal représentant un groupe autrefois important mais presque totalement éteint.',
    },
  ],
  lesson: {
    memo: [
      'Les **fossiles** sont des traces d’êtres vivants dans les roches : la **paléontologie** les étudie pour retracer l’histoire du vivant.',
      'Des espèces disparaissent lors d’une **extinction** : il y a 252 millions d’années, 90 % des espèces ont disparu ; à la fin du Crétacé, il y a 66 millions d’années, une autre extinction a été brutale ; il y a eu cinq crises majeures en 540 millions d’années.',
      'Un « fossile vivant », comme le cœlacanthe, est un animal d’un groupe presque éteint ; le Précambrien, très ancien, s’achève il y a 540 millions d’années.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « Apparition et disparition d’espèces au cours du temps (traces fossiles des premiers organismes vivants sur Terre) » ; CNRS INSU ; BRGM.`,
    sources: [
      PROGRAMME,
      FOSSILE,
      'academie-paleontologie',
      'insu-extinction-primaire',
      'insu-dinosaures',
      'brgm-temps-geologiques',
      'brgm-roches-alpes',
      TOUS_PARENTS,
    ],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
