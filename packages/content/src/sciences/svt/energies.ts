import type { Rng } from '../../rng.ts';
import type { Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { ECO_ENR, FOSSILE_ACADEMIE, RENOUVELABLE } from './donnees-climat.ts';
import { generer, lierG, ordreG, qcmDoc, qcmG, saisieG, surDoc, trousG, type Modele } from './genetique-kit.ts';
import { ecrire, surDocument } from './nutrition-kit.ts';

// ——— Les sources d’énergie (3e) ———

/** Énergies renouvelables : [nom, ce qui les alimente, installation]. */
const RENOUVELABLES = [
  ['l’énergie du vent', 'le vent', 'une éolienne'],
  ['l’énergie solaire', 'la lumière du Soleil', 'un panneau photovoltaïque'],
  ['l’énergie des chutes d’eau', 'l’eau qui tombe', 'un barrage hydraulique'],
] as const;

/** Énergies fossiles. */
const FOSSILES = ['le pétrole', 'le gaz naturel', 'le charbon'] as const;

const maj = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const NIVEAU1: readonly Modele[] = [
  (rng) => {
    const [bonne] = rng.shuffle(RENOUVELABLES);
    const [f1, f2] = rng.shuffle(FOSSILES);
    return qcmG(
      'Choisis une énergie renouvelable.',
      maj(bonne?.[0] ?? ''),
      [
        [maj(f1 ?? ''), `${maj(f1 ?? '')} est une énergie fossile : son stock diminue quand on l’utilise.`],
        [maj(f2 ?? ''), `${maj(f2 ?? '')} est une énergie fossile : son stock diminue quand on l’utilise.`],
      ],
      'Pense à ce qui ne s’épuise pas à l’échelle humaine.',
      'Souviens-toi que le Soleil, le vent et l’eau fournissent des énergies renouvelables.',
      'Cherche ce qui ne se brûle pas.',
    )(rng);
  },
  (rng) => {
    const [bonne] = rng.shuffle(FOSSILES);
    const [r1, r2] = rng.shuffle(RENOUVELABLES);
    return qcmG(
      'Choisis une énergie fossile.',
      maj(bonne ?? ''),
      [
        [maj(r1?.[0] ?? ''), `${maj(r1?.[0] ?? '')} est une énergie renouvelable.`],
        [maj(r2?.[0] ?? ''), `${maj(r2?.[0] ?? '')} est une énergie renouvelable.`],
      ],
      'Pense à un combustible formé sous terre.',
      'Souviens-toi que le pétrole, le gaz naturel et le charbon sont des énergies fossiles.',
      'Cherche ce qui se brûle et vient du sous-sol.',
    )(rng);
  },
  qcmG(
    'Choisis ce que produit une éolienne.',
    'De l’électricité, grâce au vent',
    [
      ['Du pétrole, grâce au vent', 'Une éolienne ne fabrique pas de pétrole : elle convertit l’énergie du vent.'],
      ['De la chaleur, en brûlant du bois', 'Une éolienne ne brûle rien.'],
    ],
    'Pense à ce qui fait tourner les pales.',
    'Souviens-toi que les éoliennes convertissent l’énergie du vent en énergie électrique.',
    'Pense à ce qui fait tourner les pales.',
  ),
  qcmG(
    'Choisis ce que récupèrent les cellules photovoltaïques.',
    'La lumière du Soleil',
    [
      ['Le vent', 'Le vent fait tourner une éolienne, pas une cellule photovoltaïque.'],
      ['La chaleur du sous-sol', 'La chaleur du sous-sol relève de la géothermie.'],
    ],
    'Pense à un panneau sur un toit.',
    'Souviens-toi que les cellules photovoltaïques convertissent la lumière du Soleil en électricité.',
    'Pense à un panneau sur un toit.',
  ),
  qcmG(
    'Choisis le mot qui désigne la répartition des sources d’énergie utilisées par un pays.',
    'Le mix énergétique',
    [
      ['Le gisement', 'Un gisement est une accumulation de minerais ou de pétrole, pas une répartition.'],
      ['Le climat', 'Le climat est une moyenne des conditions météorologiques.'],
    ],
    'Pense à un mélange de plusieurs sources.',
    'Souviens-toi qu’un pays utilise plusieurs sources : c’est son mix énergétique.',
    'Pense à un mélange de plusieurs sources.',
  ),
  qcmG(
    'Choisis la source d’énergie de la géothermie.',
    'La chaleur de la Terre',
    [
      ['Le vent', 'Le vent alimente les éoliennes.'],
      ['La lumière du Soleil', 'La lumière du Soleil alimente les panneaux solaires.'],
    ],
    'Pense à ce qu’il y a sous nos pieds.',
    'Souviens-toi que la géothermie produit de la chaleur à partir de la chaleur de la Terre.',
    'Pense à ce qui chauffe le sous-sol.',
  ),
];

const NIVEAU2: readonly Modele[] = [
  qcmG(
    'Pourquoi le pétrole est-il une énergie non renouvelable ?',
    'Son stock diminue quand on l’utilise et il se forme très lentement',
    [
      ['Parce qu’il pollue', 'Une énergie peut polluer sans être non renouvelable : ce n’est pas le critère.'],
      ['Parce qu’il est trop cher', 'Le prix ne dit rien sur le renouvellement de la ressource.'],
      [
        'Parce qu’il se reforme aussi vite qu’on l’utilise',
        'C’est l’inverse : une ressource qui se reforme aussi vite est renouvelable.',
      ],
    ],
    'Compare la vitesse de formation et la vitesse d’utilisation.',
    'Retiens que le pétrole est formé très lentement alors que son stock diminue.',
    'Compare la vitesse de formation et la vitesse d’utilisation.',
  ),
  lierG(
    'Associe chaque installation à ce qui l’alimente',
    [
      ['Éolienne', 'le vent'],
      ['Panneau photovoltaïque', 'la lumière du Soleil'],
      ['Barrage hydraulique', 'l’eau qui tombe'],
    ],
    'Commence par l’installation que tu connais le mieux.',
    'Souviens-toi de ce que chaque installation convertit en énergie.',
    'Commence par l’installation que tu connais le mieux.',
  ),
  (rng) => {
    const [bonne] = rng.shuffle(FOSSILES);
    const [r1, r2, r3] = rng.shuffle(RENOUVELABLES);
    return qcmG(
      'Parmi ces sources, laquelle n’est pas renouvelable ?',
      maj(bonne ?? ''),
      [r1, r2, r3].map((r) => [maj(r?.[0] ?? ''), `${maj(r?.[0] ?? '')} est une énergie renouvelable.`] as const),
      'Cherche la source qui se brûle.',
      'Souviens-toi que les énergies fossiles ne se reconstituent pas à l’échelle humaine.',
      'Cherche la source qui se brûle.',
    )(rng);
  },
  qcmG(
    'Quel avantage les énergies renouvelables ont-elles pour le climat ?',
    'Elles permettent de réduire les émissions de gaz à effet de serre',
    [
      [
        'Elles produisent toujours la même quantité d’énergie',
        'Le vent et le Soleil varient : leur production varie aussi.',
      ],
      [
        'Elles augmentent l’effet de serre',
        'Elles émettent peu de gaz à effet de serre, au contraire des énergies fossiles.',
      ],
      ['Elles fabriquent du pétrole', 'Elles n’ont aucun rapport avec la formation du pétrole.'],
    ],
    'Pense à ce que les énergies fossiles libèrent en brûlant.',
    'Souviens-toi que les énergies renouvelables émettent peu de gaz à effet de serre.',
    'Pense à ce que libère une combustion.',
  ),
  qcmG(
    'Pourquoi le solaire photovoltaïque ne peut-il pas fournir seul l’électricité la nuit ?',
    'Il ne produit qu’en journée',
    [
      ['Il produit surtout la nuit', 'Une cellule photovoltaïque a besoin de la lumière du Soleil.'],
      ['Il fonctionne avec du gaz', 'Un panneau solaire n’utilise aucun gaz.'],
      ['Il ne produit que l’hiver', 'Il produit aussi en été, même davantage.'],
    ],
    'Pense à ce dont a besoin une cellule photovoltaïque.',
    'Souviens-toi que le solaire photovoltaïque a besoin de la lumière du Soleil.',
    'Pense à ce dont a besoin la cellule.',
  ),
];

/** Source d’énergie à saisir pour une installation. */
const INSTALLATIONS = [
  {
    nom: 'une éolienne',
    reponses: ['vent', 'le vent', 'énergie du vent', 'l’énergie du vent', 'eolien', 'éolien'],
    faux: [
      ['soleil', 'Le Soleil alimente un panneau, pas une éolienne.'],
      ['eau', 'L’eau alimente un barrage, pas une éolienne.'],
    ],
  },
  {
    nom: 'un panneau photovoltaïque',
    reponses: [
      'soleil',
      'le soleil',
      'lumière du soleil',
      'la lumière du soleil',
      'énergie solaire',
      'l’énergie solaire',
      'lumière',
    ],
    faux: [
      ['vent', 'Le vent alimente une éolienne, pas un panneau.'],
      ['eau', 'L’eau alimente un barrage, pas un panneau.'],
    ],
  },
  {
    nom: 'un barrage hydraulique',
    reponses: [
      'eau',
      'l’eau',
      'chute d’eau',
      'chutes d’eau',
      'les chutes d’eau',
      'eau qui tombe',
      'l’eau qui tombe',
      'énergie hydraulique',
    ],
    faux: [
      ['vent', 'Le vent alimente une éolienne, pas un barrage.'],
      ['soleil', 'Le Soleil alimente un panneau, pas un barrage.'],
    ],
  },
] as const;

const NIVEAU3: readonly Modele[] = [
  (rng) => {
    const i = rng.pick(INSTALLATIONS);
    return saisieG(
      `Écris la source d’énergie qui fait fonctionner ${i.nom}.`,
      i.reponses,
      i.faux,
      'Pense à ce que convertit cette installation.',
      'Retiens que chaque installation convertit une source renouvelable en électricité.',
      'Pense à ce que convertit cette installation.',
    )(rng);
  },
  saisieG(
    'Écris le mot qui désigne la répartition des sources d’énergie d’un pays : le … énergétique.',
    [
      'mix',
      'mix énergétique',
      'le mix',
      'le mix énergétique',
      'bouquet',
      'bouquet énergétique',
      'le bouquet énergétique',
    ],
    [
      ['gisement', 'Un gisement est une accumulation de minerais ou de pétrole, pas une répartition.'],
      ['climat', 'Le climat est une moyenne de conditions météorologiques.'],
    ],
    'Pense à un mélange de plusieurs sources.',
    'Retiens que la répartition des sources d’énergie d’un pays est son mix énergétique.',
    'Pense à un mélange de plusieurs sources.',
  ),
  trousG(
    'Complète la phrase.',
    ['Le pétrole, le gaz naturel et le charbon sont des énergies ', ' ; le vent et le Soleil sont des énergies ', '.'],
    [
      ['fossiles', 'fossile', 'non renouvelables', 'non renouvelable'],
      ['renouvelables', 'renouvelable'],
    ],
    'Pense à ce qui se reforme très lentement et à ce qui ne s’épuise pas.',
    'Souviens-toi que le pétrole, le gaz et le charbon sont fossiles. Le vent et le Soleil sont renouvelables.',
    'Lis la phrase en entier avant de répondre.',
  ),
  ordreG(
    'Range ces étapes de l’utilisation d’une énergie fossile.',
    [
      'Des restes d’êtres vivants sont enfouis sous terre',
      'Ils se transforment très lentement en pétrole, en gaz ou en charbon',
      'On extrait ce combustible du sous-sol',
      'On le brûle et du dioxyde de carbone est libéré',
    ],
    'Commence par la formation du combustible.',
    'Suis le fil : enfouissement, transformation, extraction, puis combustion.',
    'Commence par la formation du combustible.',
  ),
  saisieG(
    'Écris le nom de l’énergie renouvelable qui produit de la chaleur à partir de la chaleur de la Terre.',
    ['géothermie', 'la géothermie', 'geothermie', 'énergie géothermique', 'l’énergie géothermique'],
    [
      ['solaire', 'L’énergie solaire utilise la lumière du Soleil.'],
      ['éolien', 'L’éolien utilise le vent.'],
    ],
    'Pense à ce qui est sous nos pieds.',
    'Retiens que la géothermie utilise la chaleur de la Terre.',
    'Pense au sous-sol.',
  ),
];

const NIVEAU4: readonly Modele[] = [
  saisieG(
    'Écris l’adjectif qui qualifie l’énergie solaire, à la différence du pétrole et du gaz naturel.',
    ['renouvelable', 'renouvelables', 'énergie renouvelable', 'une énergie renouvelable'],
    [['fossile', 'Le pétrole et le gaz naturel sont fossiles ; l’énergie solaire est le contraire.']],
    'Pense à ce qui ne s’épuise pas.',
    'Retiens que l’énergie solaire est renouvelable alors que le pétrole et le gaz sont fossiles.',
    'Pense à ce qui ne s’épuise pas.',
  ),
  saisieG(
    'Écris le mot qui complète : le bois-énergie est renouvelable si la forêt est gérée de façon … .',
    ['durable', 'durablement', 'raisonnée', 'raisonnable', 'responsable', 'soutenable'],
    [
      ['rapide', 'Une gestion rapide épuise la forêt : elle ne la renouvelle pas.'],
      ['intensive', 'Une exploitation intensive épuise la forêt : elle ne la renouvelle pas.'],
    ],
    'Pense à une forêt qui doit rester en bon état.',
    'Souviens-toi que le bois-énergie est renouvelable si la forêt est gérée de façon durable.',
    'Pense à une forêt qui doit rester en bon état.',
  ),
  saisieG(
    'Écris l’adjectif qui qualifie la production d’une éolienne, qui dépend du niveau de vent.',
    [
      'variable',
      'variables',
      'intermittente',
      'intermittent',
      'irrégulière',
      'irrégulier',
      'aléatoire',
      'fluctuante',
      'fluctuant',
      'changeante',
      'changeant',
      'instable',
    ],
    [['constante', 'Le vent change : la production d’une éolienne change aussi.']],
    'Pense à un vent qui n’est pas toujours le même.',
    'Retiens que la production d’une éolienne varie avec le vent.',
    'Pense à un vent qui change.',
  ),
  lierG(
    'Associe chaque installation ou source à ce qui l’alimente',
    [
      ['Éolienne', 'le vent'],
      ['Cellule photovoltaïque', 'la lumière du Soleil'],
      ['Barrage hydraulique', 'les chutes d’eau'],
      ['Géothermie', 'la chaleur de la Terre'],
      ['Centrale à charbon', 'le charbon'],
    ],
    'Commence par les installations dont tu es sûr.',
    'Souviens-toi de ce que chaque installation convertit en énergie.',
    'Commence par celles dont tu es sûr.',
  ),
  saisieG(
    'Écris le nom du combustible fossile qui est une roche formée de débris de végétaux carbonisés.',
    ['charbon', 'le charbon', 'houille', 'la houille', 'lignite', 'le lignite', 'anthracite', 'l’anthracite'],
    [
      ['pétrole', 'Le pétrole est un hydrocarbure liquide, pas une roche.'],
      ['gaz naturel', 'Le gaz naturel est un gaz, pas une roche.'],
    ],
    'Pense à la roche que l’on brûle dans certaines centrales.',
    'Retiens que le charbon est une roche fossile formée par la carbonisation de débris végétaux.',
    'Pense à la roche que l’on brûle.',
  ),
];

/** Île fictive : part des énergies renouvelables dans la production d’électricité. */
const bouquet: Modele = (rng: Rng) => {
  const solaire = rng.pick([10, 15, 20, 25] as const);
  const vent = rng.pick([5, 10, 15] as const);
  const fioul = rng.pick([20, 25, 30] as const);
  const charbon = 100 - solaire - vent - fioul;
  const ile = rng.pick(['Kermor', 'Valmeri', 'Orcade'] as const);
  const renouvelable = solaire + vent;
  const base = ecrire(
    'Écris, en pourcentage, la part de l’électricité produite à partir d’énergies renouvelables.',
    [`${renouvelable}`, `${renouvelable} %`, `${renouvelable}%`],
    [
      [`${solaire}`, 'Tu n’as compté que le solaire : le vent est aussi renouvelable.'],
      [`${100 - renouvelable}`, 'Tu as compté les énergies fossiles : on cherche les renouvelables.'],
    ],
    'Repère les sources renouvelables dans le document.',
    'Additionne les sources renouvelables.',
  )(rng);
  return surDocument(
    `L’électricité de l’île de ${ile}`,
    [
      `Charbon : ${charbon} %.`,
      `Fioul (dérivé du pétrole) : ${fioul} %.`,
      `Solaire : ${solaire} %.`,
      `Éolien : ${vent} %.`,
    ],
    {
      ...base,
      steps: [
        'Cherche les sources renouvelables : le solaire et l’éolien.',
        `Additionne leurs parts : ${solaire} + ${vent}.`,
        `Retiens : **${renouvelable} %**.`,
      ],
    },
  );
};

/** Deux projets pour produire de l’électricité : lequel émet le moins de dioxyde de carbone ? */
const projets: Modele = (rng: Rng) => {
  const [fossile, verbe] = rng.pick([
    ['une centrale qui brûle du gaz naturel', 'brûle du gaz naturel'],
    ['une centrale qui brûle du charbon', 'brûle du charbon'],
    ['une centrale qui brûle du fioul', 'brûle du fioul, un dérivé du pétrole'],
  ] as const);
  const [renouvelable, ressource] = rng.pick([
    ['un parc d’éoliennes', 'le vent'],
    ['une centrale solaire photovoltaïque', 'la lumière du Soleil'],
    ['un barrage hydraulique', 'l’eau qui tombe'],
  ] as const);
  const ordre = rng.pick([true, false]);
  const [a, b] = ordre ? [renouvelable, fossile] : [fossile, renouvelable];
  return qcmDoc(
    rng,
    'Un choix pour une commune',
    [
      'Une commune doit choisir comment produire son électricité.',
      `Projet A : ${a}. Projet B : ${b}.`,
      `Le projet « ${fossile} » ${verbe} ; le projet « ${renouvelable} » utilise ${ressource}.`,
    ],
    {
      prompt: 'Choisis le projet qui émet le moins de gaz à effet de serre.',
      bonne: `${ordre ? 'A' : 'B'} : ${renouvelable}, car ${ressource} est une énergie renouvelable`,
      fausses: [
        [`${ordre ? 'B' : 'A'} : ${fossile}`, 'Brûler un combustible fossile libère du dioxyde de carbone.'],
        ['Les deux projets émettent autant', 'Le projet qui brûle un combustible libère plus de dioxyde de carbone.'],
      ],
      indice: 'Cherche le projet qui ne brûle rien.',
      pourquoi: 'Compare : une combustion libère du dioxyde de carbone, une énergie renouvelable en émet peu.',
      regarde: 'Lis ce que fait chaque projet.',
    },
  );
};

/** Dépendance aux importations. */
const independance: Modele = (rng: Rng) => {
  const [pays, combustible] = rng.pick([
    ['Un pays sans pétrole', 'son pétrole'],
    ['Un pays sans gaz', 'son gaz naturel'],
    ['Un pays sans charbon', 'son charbon'],
  ] as const);
  return qcmDoc(
    rng,
    'Un pays qui importe son énergie',
    [`${pays} importe presque tout ${combustible}.`, 'Il a beaucoup de vent et de soleil sur son territoire.'],
    {
      prompt: 'Choisis l’avantage que ce pays peut tirer des énergies renouvelables.',
      bonne: 'Produire de l’énergie avec des ressources locales plutôt que de l’importer',
      fausses: [
        [
          'Avoir une production toujours constante, quelle que soit la météo',
          'Le vent et le Soleil varient : la production varie aussi.',
        ],
        ['Importer plus de combustibles fossiles', 'Les énergies renouvelables permettent d’en importer moins.'],
      ],
      indice: 'Cherche ce que le pays a sur son territoire.',
      pourquoi: 'Souviens-toi que le vent et le Soleil sont des ressources locales : on évite d’importer.',
      regarde: 'Lis ce que le pays importe et ce qu’il possède.',
    },
  );
};

const NIVEAU5: readonly Modele[] = [
  bouquet,
  projets,
  independance,
  surDoc(
    'Deux élèves comparent des sources d’énergie',
    [
      'Zoé : « Une éolienne produit toujours la même quantité d’électricité. »',
      'Malik : « Le gaz naturel est une énergie renouvelable. »',
    ],
    qcmG(
      'Choisis la réponse juste.',
      'Les deux affirmations sont fausses',
      [
        ['Zoé a raison et Malik a tort', 'La production d’une éolienne varie avec le vent.'],
        ['Malik a raison et Zoé a tort', 'Le gaz naturel est une énergie fossile.'],
        ['Les deux affirmations sont justes', 'Aucune n’est juste.'],
      ],
      'Vérifie chaque affirmation l’une après l’autre.',
      'Retiens que le vent varie et que le gaz naturel est fossile.',
      'Vérifie chaque affirmation l’une après l’autre.',
    ),
  ),
];

export const energies: Skill = {
  id: 'v3-energies',
  title: 'Énergies fossiles et renouvelables',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'La France importe presque tout son pétrole, son gaz naturel et son charbon.',
      source: ECO_ENR,
      citation:
        'la France importe 98,5 % de son pétrole, 98 % de son gaz naturel, 100 % de son charbon et 100 % de l’uranium',
    },
    {
      type: 'metier',
      text: 'Fabriquer, installer et entretenir des éoliennes ou des panneaux solaires sont des métiers.',
      source: ECO_ENR,
      citation:
        'Les entreprises françaises peuvent se positionner sur des métiers variés : fabrication, installation, pilotage et entretien des équipements',
    },
  ],
  lesson: {
    memo: [
      'Les **énergies fossiles** (pétrole, gaz naturel, charbon) viennent de matières vivantes enfouies : leur stock diminue et leur combustion libère du dioxyde de carbone.',
      'Les **énergies renouvelables** (Soleil, vent, eau, chaleur de la Terre) ne s’épuisent pas et émettent peu de polluants.',
      'Un pays combine plusieurs sources : c’est son **mix énergétique**.',
    ],
    source: `Programme du cycle 4 (BOEN n° 31 du 30 juillet 2020) : « énergies renouvelables, traitement des eaux, transports non polluants, gestion des déchets, aménagements urbains, optimisation énergétique » ; ministère chargé de la transition écologique, « Les énergies renouvelables » ; Dictionnaire de l’Académie française, articles « fossile » et « renouvelable ».`,
    sources: [PROGRAMME, ECO_ENR, FOSSILE_ACADEMIE, RENOUVELABLE, 'academie-charbon'],
  },
  generate: generer([NIVEAU1, NIVEAU2, NIVEAU3, NIVEAU4, NIVEAU5]),
};
