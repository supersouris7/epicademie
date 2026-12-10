import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import {
  associer,
  compter,
  document,
  ecrit,
  ecritures,
  notion,
  qcm,
  ranger,
  trous,
  type Faux,
} from './nutrition-6e-kit.ts';
import { maj } from './outils.ts';

// ——— Les végétaux produisent leur matière : lumière, eau, sels minéraux, dioxyde de carbone (6e) ———

type Besoin = 'lumiere' | 'eau' | 'sels' | 'co2';

interface Fiche {
  readonly nom: string;
  readonly accepte: readonly string[];
  /** Condition du pot test : la seule différence avec le pot témoin. */
  readonly test: string;
  /** Description courte du pot, pour les associations et les choix. */
  readonly court: string;
  /** Ce que le pot a de particulier, pour décrire un pot privé de deux besoins. */
  readonly privation: string;
  /** Pourquoi ce pot ne reçoit plus ce besoin. */
  readonly observe: string;
  /** Ce que ce besoin apporte au végétal. */
  readonly pourquoi: string;
  /** Plante privée de ce besoin, sans le nommer. */
  readonly scenes: readonly string[];
}

const BESOINS: Record<Besoin, Fiche> = {
  lumiere: {
    nom: 'la lumière',
    accepte: ecritures('lumière', 'la lumière', 'de la lumière', 'de lumière'),
    test: 'placé dans une armoire fermée et noire',
    court: 'pot au noir',
    privation: 'au noir',
    observe: 'dans le noir, la plante ne reçoit plus de lumière',
    pourquoi: 'mal éclairée, une plante s’allonge et sa tige reste fine',
    scenes: [
      'Un pot de haricots reste dans un placard noir. Il a de l’eau, des sels minéraux et de l’air.',
      'On couvre une salade avec une caisse opaque. Elle a de l’eau, des sels minéraux et de l’air.',
    ],
  },
  eau: {
    nom: 'l’eau',
    accepte: ecritures('eau', 'l’eau', 'de l’eau', 'd’eau'),
    test: 'privé de tout arrosage',
    court: 'pot sans arrosage',
    privation: 'sans arrosage',
    observe: 'sans arrosage, la plante ne reçoit plus d’eau',
    pourquoi: 'les racines prennent l’eau que le végétal utilise pour produire sa matière',
    scenes: [
      'Un radis est près de la fenêtre, avec des sels minéraux et de l’air. Sa terre est totalement sèche.',
      'Personne n’a arrosé les lentilles depuis des semaines. Elles ont de la lumière, des sels minéraux et de l’air.',
    ],
  },
  sels: {
    nom: 'les sels minéraux',
    accepte: ecritures(
      'sels minéraux',
      'les sels minéraux',
      'des sels minéraux',
      'de sels minéraux',
      'sel minéral',
      'les sels mineraux',
    ),
    test: 'posé sur du sable lavé et arrosé avec de l’eau pure',
    court: 'sable lavé, eau pure',
    privation: 'sur sable lavé à l’eau pure',
    observe: 'le sable lavé et l’eau pure n’apportent pas de sels minéraux',
    pourquoi: 'les racines prennent les sels minéraux que le végétal utilise',
    scenes: [
      'Des lentilles poussent sur du sable lavé, arrosé à l’eau pure. Elles ont de la lumière et de l’air.',
      'Les racines d’une plante trempent dans de l’eau pure. La plante a de la lumière et de l’air.',
    ],
  },
  co2: {
    nom: 'le dioxyde de carbone',
    accepte: ecritures(
      'dioxyde de carbone',
      'le dioxyde de carbone',
      'du dioxyde de carbone',
      'de dioxyde de carbone',
      'gaz carbonique',
      'le gaz carbonique',
      'du gaz carbonique',
      'CO2',
      'le CO2',
      'du CO2',
      'CO₂',
    ),
    test: 'placé sous une cloche qui retire de l’air le gaz rejeté par la respiration',
    court: 'cloche sans gaz carbonique',
    privation: 'sous cloche sans gaz carbonique',
    observe: 'la cloche retire le gaz carbonique, que nous rejetons en respirant',
    pourquoi: 'le végétal puise le dioxyde de carbone pour fabriquer sa matière',
    scenes: [
      'Une plante a de la lumière, de l’eau et des sels minéraux. Sous sa cloche, on retire le gaz rejeté par la respiration.',
      'Une salade éclairée et arrosée pousse avec des sels minéraux. Son air est privé du gaz que nous rejetons en respirant.',
    ],
  },
};
const CLES = Object.keys(BESOINS) as Besoin[];

const PLANTES = ['de haricot', 'de radis', 'de lentilles', 'de salade', 'de blé', 'de tomate'] as const;

const pourquoi = (b: Besoin) => `Ici, rien ne change pour ${BESOINS[b].nom} : relis la seule différence.`;

/** Intrus du niveau 1 : ce dont un végétal n’a pas besoin pour produire sa matière. */
const INTRUS: readonly Faux[] = [
  ['de la viande à manger', 'Un végétal ne mange pas d’autres êtres vivants pour produire sa matière.'],
  ['une obscurité totale', 'C’est l’inverse : un végétal a besoin de lumière.'],
  ['des morceaux de pain', 'Un végétal n’avale pas d’aliments : il fabrique sa matière.'],
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const b = rng.pick(CLES);
  const plante = rng.pick(['Un végétal', 'Un plant de maïs', 'Un rosier', 'Une jeune pousse de blé']);
  return qcm(rng, {
    prompt: `${plante} grandit : il produit de la matière. Choisis ce dont il a besoin pour cela.`,
    bon: BESOINS[b].nom,
    faux: rng.shuffle(INTRUS).slice(0, 2),
    hint: 'Un végétal ne se nourrit pas comme un animal.',
    pas: [`Retiens : ${BESOINS[b].pourquoi}.`, 'Écarte tout ce qu’un animal mangerait et tout ce qui prive la plante.'],
  });
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const trois = rng.shuffle(CLES).slice(0, 3);
    return associer(rng, {
      prompt: `Associe chaque besoin au pot qui permet de le tester : ${trois.map((b) => BESOINS[b].nom).join(' ; ')}.`,
      paires: trois.map((b) => [BESOINS[b].nom, BESOINS[b].court] as const),
      hint: 'Pour chaque pot, cherche ce qu’on lui enlève.',
      pas: [
        'Retiens : pour tester un besoin, on en prive un seul pot.',
        'Observe chaque pot, puis relie-le à ce qu’il ne reçoit plus.',
      ],
    });
  }
  const b = rng.pick(CLES);
  const plante = rng.pick(PLANTES);
  return qcm(rng, {
    prompt: `Deux pots ${plante}. Le pot témoin a tout. L’autre est ${BESOINS[b].test}. Quel besoin teste-t-on ?`,
    bon: BESOINS[b].nom,
    faux: CLES.filter((x) => x !== b).map((x): Faux => [BESOINS[x].nom, pourquoi(x)]),
    hint: 'Une seule chose change entre les deux pots.',
    pas: [`Observe : ${BESOINS[b].observe}.`, `Retiens : ${BESOINS[b].pourquoi}.`],
  });
};

const PROTOCOLE = (b: Besoin) => [
  'Préparer deux pots de la même plante',
  `Changer un seul facteur : ${BESOINS[b].nom}`,
  'Attendre plusieurs semaines',
  'Peser les plantes et comparer',
];

const PHRASES: readonly {
  sujet: string;
  parts: readonly string[];
  trous: readonly (readonly string[])[];
  pas: [string, string];
}[] = [
  {
    sujet: 'sur les racines',
    pas: [
      'Retiens : les racines fixent le végétal dans le sol.',
      'Retiens : elles l’alimentent aussi en eau et en sels minéraux.',
    ],
    parts: ['Dans le sol, les racines prennent l’', ' et les sels ', '.'],
    trous: [['eau'], ecritures('minéraux')],
  },
  {
    sujet: 'sur la lumière et le gaz',
    pas: [
      'Retiens : le végétal fabrique sa matière sous l’action de la lumière.',
      'Retiens : il utilise de l’eau, des sels minéraux et du dioxyde de carbone.',
    ],
    parts: ['Un végétal a besoin d’eau, de sels minéraux, de ', ' et de dioxyde de ', '.'],
    trous: [ecritures('lumière'), ['carbone']],
  },
  {
    sujet: 'sur la matière du végétal',
    pas: [
      'Retiens : le végétal puise dans son milieu de quoi fabriquer sa matière.',
      'Retiens : l’eau, les sels minéraux et le dioxyde de carbone sont ces ressources.',
    ],
    parts: ['Le végétal produit sa matière à partir d’eau, de sels ', ' et de dioxyde de ', '.'],
    trous: [ecritures('minéraux'), ['carbone']],
  },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const b = rng.pick(CLES);
    return ecrit({
      prompt: `${rng.pick(BESOINS[b].scenes)} Écris ce qui lui manque.`,
      accepte:
        b === 'eau'
          ? [...BESOINS.eau.accepte, ...ecritures('arrosage', 'l’arrosage', 'un arrosage', 'd’arrosage')]
          : BESOINS[b].accepte,
      faux: [
        ...CLES.filter((x) => x !== b).map((x): Faux => [BESOINS[x].accepte[0] ?? '', pourquoi(x)]),
        ...(b === 'lumiere'
          ? ['le soleil', 'du soleil', 'soleil'].map((s): Faux => [
              s,
              'Le Soleil est un astre : écris ce que la plante reçoit de lui.',
            ])
          : []),
        ...(b === 'sels'
          ? ['sel', 'du sel'].map((s): Faux => [s, 'Ici, il ne s’agit pas du sel de cuisine : précise de quels sels.'])
          : []),
        ...(b === 'co2'
          ? ['oxygène', 'de l’oxygène'].map((s): Faux => [
              s,
              'En respirant, nous prenons de l’oxygène : cherche le gaz que nous rejetons.',
            ])
          : []),
      ],
      hint: 'Passe en revue les quatre besoins du mémo.',
      pas: [`Retiens : ${BESOINS[b].pourquoi}.`, 'Cherche le besoin absent parmi les ressources de la plante.'],
    });
  }
  if (t === 1) {
    const { sujet, pas, ...phrase } = rng.pick(PHRASES);
    return trous({
      prompt: `Complète la phrase ${sujet} (besoins des végétaux).`,
      ...phrase,
      hint: 'Relis le mémo : il cite les quatre besoins.',
      pas,
    });
  }
  const b = rng.pick(CLES);
  return ranger(rng, {
    prompt: `Range les étapes d’une expérience sur ${BESOINS[b].nom}, de la première à la dernière.`,
    enOrdre: PROTOCOLE(b),
    hint: 'On prépare avant de changer, et on conclut à la fin.',
    pas: [
      'Retiens : des pots semblables, avec un seul changement, montrent l’effet de ce facteur.',
      'Place la comparaison après l’attente, car la plante met du temps à grandir.',
    ],
  });
};

const experience = (b: Besoin) => `Pot témoin : tout est fourni. Pot test : ${BESOINS[b].test}.`;

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  const b = rng.pick(CLES);
  if (t === 0) {
    const prenom = rng.pick(['Inès', 'Noé', 'Sami', 'Jade']);
    return ecrit({
      prompt: `${prenom} compare deux pots ${rng.pick(PLANTES)}. ${experience(b)} Écris le besoin testé.`,
      accepte: BESOINS[b].accepte,
      faux: CLES.filter((x) => x !== b).map((x): Faux => [BESOINS[x].accepte[0] ?? '', pourquoi(x)]),
      hint: 'Barre tout ce qui est pareil. Que reste-t-il ?',
      pas: [`Observe : ${BESOINS[b].observe}.`, `Retiens : ${BESOINS[b].pourquoi}.`],
    });
  }
  if (t === 1) {
    const autres = rng.shuffle(CLES.filter((k) => k !== b));
    // Un pot sans arrosage ne peut pas être aussi arrosé à l’eau pure.
    const x = autres.find((k) => !([k, b].includes('eau') && [k, b].includes('sels'))) ?? b;
    const y = autres.find((k) => k !== x) ?? b;
    return qcm(rng, {
      prompt: `Le pot témoin reçoit tout. Pour tester ${BESOINS[b].nom}, avec quel pot le comparer ?`,
      bon: `pot ${BESOINS[b].privation}`,
      faux: [
        [
          `pot ${BESOINS[b].privation} et ${BESOINS[x].privation}`,
          'Deux choses changent à la fois : on ne saura pas laquelle a gêné la plante.',
        ],
        [`pot ${BESOINS[y].privation}`, `Ce pot teste ${BESOINS[y].nom}, pas ${BESOINS[b].nom}.`],
        ['pot avec tous les besoins', 'Rien ne change : on ne teste aucun besoin.'],
      ],
      hint: 'Une bonne expérience ne change qu’un seul facteur.',
      pas: [
        `Observe : ${BESOINS[b].observe}.`,
        'Retiens : si une seule chose change, on sait ce qui a gêné la plante.',
      ],
    });
  }
  const paires: readonly (readonly [string, string])[] = [
    ['pot témoin', 'tous les besoins'],
    ...CLES.map((k) => [BESOINS[k].nom, BESOINS[k].court] as const),
  ];
  const ordonnees = rng.shuffle(paires);
  return associer(rng, {
    prompt: `Associe chaque élément à ce qui le décrit : ${ordonnees.map((p) => p[0]).join(' ; ')}.`,
    paires: ordonnees,
    hint: 'Commence par le témoin, puis cherche ce qu’on enlève à chaque pot.',
    pas: [
      'Retiens : le pot témoin reçoit tout, il sert de point de comparaison.',
      'Relie ensuite chaque besoin au seul pot qui en est privé.',
    ],
  });
};

type Teste = Exclude<Besoin, 'eau'>;
const TESTES: readonly Teste[] = ['lumiere', 'sels', 'co2'];

const niveau5 = (rng: Rng): QuestionDraft => {
  const b = rng.pick(TESTES);
  const x = rng.pick(TESTES.filter((k) => k !== b));
  const depart = rng.pick([8, 10, 12]);
  const finA = depart + rng.pick([22, 26, 30, 34]);
  const finB = depart + rng.pick([2, 3, 5]);
  const plante = rng.pick(PLANTES);
  const figure = document('Carnet de pesées (expérience inventée)', [
    `Trois pots ${plante}. Au départ, chaque plante a une masse de ${depart} g.`,
    `Pot A : témoin, avec tous les besoins. Après trois semaines : ${finA} g.`,
    `Pot B : ${BESOINS[b].test}, le reste comme A. Après trois semaines : ${finB} g.`,
    `Pot C : ${BESOINS[b].test}, et aussi ${BESOINS[x].test}. Après trois semaines : ${depart + 1} g.`,
  ]);
  const sujet = `Lis le carnet : départ ${depart} g, A ${finA} g, B ${finB} g.`;
  const t = rng.int(0, 3);
  if (t === 0)
    return compter({
      prompt: `${sujet} Pot C, privé de deux besoins : ${depart + 1} g. Quel écart de masse, en grammes, montre l’effet du seul facteur changé en B ?`,
      figure,
      valeur: finA - finB,
      unite: 'g',
      faux: [
        [finA - depart, 'C’est le gain de A : compare-le au pot qui change un seul facteur.'],
        [finA - depart - 1, 'Le pot C change deux facteurs : compare A avec B.'],
        [finA + finB, 'Pour comparer deux pots, on soustrait.'],
      ],
      hint: 'Choisis d’abord les deux pots à comparer.',
      pas: [
        'Retiens : seuls A et B diffèrent par un unique facteur.',
        `Soustrais la masse de B à celle de A, car le départ est identique : ${finA} − ${finB}.`,
      ],
    });
  if (t === 1)
    return qcm(rng, {
      prompt: `${sujet} Un élève dit : « B a grossi, donc ce qu’on lui retire est inutile. » Que répondre ?`,
      figure,
      bon: 'B a gagné bien moins que A : ce besoin compte pour produire la matière',
      faux: [
        ['il a raison : toute masse gagnée prouve que rien ne manque', 'Il faut comparer B avec le témoin A.'],
        ['on ne peut rien comparer entre A et B', 'Un seul facteur change entre A et B : on peut comparer.'],
        ['B a gagné plus que A : ce besoin gêne la plante', 'Relis les masses : B est moins lourde que A.'],
      ],
      hint: 'Compare les deux gains.',
      pas: [
        `Compare les gains : A a gagné ${finA - depart} g et B seulement ${finB - depart} g.`,
        `Retiens : ${BESOINS[b].pourquoi}.`,
      ],
    });
  if (t === 2) {
    const bon = `${maj(BESOINS[b].nom)} : sans ce besoin, la plante produit moins de matière`;
    return qcm(rng, {
      prompt: `${sujet} Que montre la comparaison des pots A et B ?`,
      figure,
      bon,
      faux: [
        ...TESTES.filter((k) => k !== b).map((k): Faux => [
          `${maj(BESOINS[k].nom)} : sans ce besoin, la plante produit moins de matière`,
          pourquoi(k),
        ]),
        ['La plante produit plus de matière quand on la prive', 'La plante B a gagné moins de masse que la plante A.'],
      ],
      hint: 'Cherche la seule différence entre A et B.',
      pas: [`Observe : ${BESOINS[b].observe}.`, 'Compare ensuite les masses gagnées par les pots A et B.'],
    });
  }
  return qcm(rng, {
    prompt: `${sujet} Quelle comparaison ne permet pas de savoir quel facteur a gêné la plante ?`,
    figure,
    bon: 'A et C',
    faux: [
      ['A et B', 'Entre A et B, un seul facteur change : on peut conclure.'],
      ['Aucune comparaison', 'Compte les différences entre A et C : il y en a plus d’une.'],
    ],
    hint: 'Compte les facteurs qui changent entre les pots.',
    pas: [
      'Observe : le pot C change deux facteurs par rapport au témoin A.',
      'Retiens : avec deux changements, on ignore lequel a gêné la plante.',
    ],
  });
};

export const productionVegetale = notion({
  id: 'v6-besoins-vegetaux',
  title: 'Les végétaux produisent leur matière',
  memo: [
    '**Lumière**, eau, **sels minéraux** et **dioxyde de carbone** : le **végétal** en a besoin pour produire sa matière.',
    'Pour tester un besoin, compare un pot témoin et un pot où un seul **facteur** change.',
    'Mal éclairée, une plante s’allonge et sa tige reste fine.',
  ],
  faits: ['besoins-production', 'racine', 'etiolement', 'photosynthese', 'respiration', 'engrais'],
  sens: [
    {
      type: 'usage',
      text: 'On mêle de l’engrais à la terre pour la fertiliser.',
      source: 'academie-engrais',
      citation: "Matière d'origine organique ou chimique que l'on mêle à la terre pour la fertiliser.",
    },
    {
      type: 'savais-tu',
      text: 'Mal éclairée, une plante s’allonge et ne produit qu’une tige grêle, c’est-à-dire très fine.',
      source: 'cnrtl-etiolement',
      citation:
        "Lorsque les plantes ne sont pas suffisamment éclairées, elles s'allongent indéfiniment, en ne produisant qu'une tige grêle",
    },
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
