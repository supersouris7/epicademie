import { num, traps } from '../build.ts';
import { add, div, fmt, mul, r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { citationGravitation, referencesGravitation } from './donnees-gravitation.ts';
import { LUNE, TERRE, ecritures, qcm, type Qcm } from './outils-gravitation.ts';

// ——— Poids et masse : P = m × g (3e) ———

const DECOUVRIR: readonly Qcm[] = [
  {
    question: 'Choisis l’unité de la masse dans le Système international.',
    bon: 'le kilogramme (kg)',
    faux: [
      ['le newton (N)', 'Le newton est l’unité d’une force, donc du poids. La masse se mesure en kilogrammes.'],
      ['le mètre (m)', 'Le mètre est l’unité d’une longueur.'],
    ],
    repere: 'l’unité de masse du Système international est le kilogramme.',
    demarche: 'Pense à ce que mesure une balance : la masse d’un objet.',
    hint: 'Une masse n’est pas une force et n’est pas une longueur.',
  },
  {
    question: 'Choisis l’unité du poids dans le Système international.',
    bon: 'le newton (N)',
    faux: [
      [
        'le kilogramme (kg)',
        'Le kilogramme est l’unité de la masse. Le poids est une force : son unité est le newton.',
      ],
      ['le mètre par seconde (m/s)', 'Le mètre par seconde est l’unité d’une vitesse.'],
    ],
    repere: 'le poids est une force, et la valeur d’une force s’exprime en newtons.',
    demarche: 'Rappelle-toi à quelle sorte de grandeur appartient le poids.',
    hint: 'Le poids est une force : cherche l’unité des forces.',
  },
  {
    question: 'Choisis l’appareil qui mesure la valeur d’une force, donc d’un poids.',
    bon: 'un dynamomètre',
    faux: [
      ['un thermomètre', 'Le thermomètre mesure une température.'],
      ['un chronomètre', 'Le chronomètre mesure une durée.'],
    ],
    repere: 'un dynamomètre est un appareil destiné à mesurer l’intensité d’une force.',
    demarche: 'Cherche l’appareil fait pour mesurer une force.',
    hint: 'On suspend l’objet à un ressort gradué en newtons.',
  },
  {
    question: 'Choisis ce qu’est le poids d’un objet.',
    bon: 'une force exercée par la Terre sur l’objet',
    faux: [
      ['la quantité de matière de l’objet', 'La quantité de matière est la masse. Le poids est une force.'],
      ['la longueur de l’objet', 'Une longueur se mesure en mètres : ce n’est pas le poids.'],
    ],
    repere: 'le poids est la force d’attraction gravitationnelle exercée par la Terre sur un corps.',
    demarche: 'Cherche la proposition qui parle d’une action de la Terre sur l’objet.',
    hint: 'Le poids se mesure en newtons, comme toutes les forces.',
  },
  {
    question: 'Choisis la relation qui lie le poids P, la masse m et l’intensité de la pesanteur g.',
    bon: 'P = m × g',
    faux: [
      ['P = m + g', 'Le poids n’est pas une somme : il grandit avec la masse, on multiplie par g.'],
      ['P = m ÷ g', 'Le poids augmente avec la masse : on multiplie par g, on ne divise pas.'],
    ],
    repere: 'la force de pesanteur s’écrit P = m × g.',
    demarche: 'Pense au poids : plus la masse est grande, plus il est grand.',
    hint: 'Le poids grandit quand la masse grandit : quelle opération fait grandir ?',
  },
  {
    question: 'Choisis la grandeur qui s’exprime en kilogrammes.',
    bon: 'la masse',
    faux: [
      ['le poids', 'Le poids est une force : il s’exprime en newtons.'],
      ['la vitesse', 'Une vitesse s’exprime en mètres par seconde ou en kilomètres par heure.'],
    ],
    repere: 'la masse se mesure en kilogrammes, le poids en newtons.',
    demarche: 'Repère l’unité demandée : le kilogramme.',
    hint: 'Une balance de cuisine affiche cette grandeur.',
  },
  {
    question: 'Choisis ce qui exerce le poids d’un objet posé sur la Terre.',
    bon: 'la Terre, qui attire l’objet',
    faux: [
      [
        'le sol, qui pousse l’objet',
        'Le sol pousse l’objet vers le haut. Le poids, lui, est l’attraction de la Terre.',
      ],
      ['l’air, qui appuie sur l’objet', 'L’air n’est pas la cause du poids : c’est l’attraction de la Terre.'],
    ],
    repere: 'le poids est la force d’attraction gravitationnelle exercée par la Terre sur un corps.',
    demarche: 'Demande-toi qui attire l’objet vers le bas.',
    hint: 'Pense à l’action à distance qui fait tomber un objet lâché.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => qcm(rng, rng.pick(DECOUVRIR));

const OBJETS_VOYAGE = ['un astronaute', 'un robot d’exploration', 'une valise', 'un sac de matériel'] as const;

/** Choisir la phrase juste quand l’objet change d’astre : la masse reste, le poids suit g. */
const niveau2Voyage = (rng: Rng): QuestionDraft => {
  const objet = rng.pick(OBJETS_VOYAGE);
  const lune = rng.int(0, 1) === 0;
  const arrivee = lune
    ? 'la Lune, où g est plus faible que sur la Terre'
    : 'une planète imaginaire, où g est plus grand que sur la Terre';
  const verbe = lune ? 'diminue' : 'augmente';
  const bon = `Sa masse ne change pas, son poids ${verbe}.`;
  const faux: [string, string][] = [
    [
      `Sa masse ${verbe}, son poids ne change pas.`,
      'La masse est la quantité de matière : elle ne change pas quand on change d’astre.',
    ],
    [
      `Sa masse et son poids ${verbe}nt.`,
      'La masse ne change pas : seul le poids dépend de l’astre, car il dépend de g.',
    ],
    ['Sa masse et son poids ne changent pas.', 'Le poids est égal à m × g : si g change, le poids change.'],
  ];
  return qcm(
    rng,
    {
      question: `${objet.charAt(0).toUpperCase()}${objet.slice(1)} quitte la Terre pour ${arrivee}. Choisis la phrase juste.`,
      bon,
      faux,
      repere: 'la masse ne dépend pas de l’astre, alors que le poids P = m × g dépend de g.',
      demarche: 'Compare g sur les deux astres, puis demande-toi ce qui dépend de g.',
      hint: 'Une seule de ces deux grandeurs contient g dans son calcul.',
    },
    45,
  );
};

/** Reconnaître quelle valeur peut être un poids ou une masse selon son unité. */
const niveau2Valeur = (rng: Rng): QuestionDraft => {
  const v = rng.pick([12, 25, 40, 60, 150]);
  const poids = rng.int(0, 1) === 0;
  const nom = poids ? 'd’un poids' : 'd’une masse';
  const bon = poids ? `${v * 10} N` : `${v} kg`;
  const faux: [string, string][] = poids
    ? [
        [`${v} kg`, 'Le kilogramme est l’unité de la masse, pas du poids.'],
        [`${v} m/s`, 'Le mètre par seconde est l’unité d’une vitesse.'],
        [`${v} s`, 'La seconde est l’unité d’une durée.'],
      ]
    : [
        [`${v * 10} N`, 'Le newton est l’unité d’une force, donc du poids, pas de la masse.'],
        [`${v} m/s`, 'Le mètre par seconde est l’unité d’une vitesse.'],
        [`${v} s`, 'La seconde est l’unité d’une durée.'],
      ];
  return qcm(
    rng,
    {
      question: `Choisis la valeur qui peut être celle ${nom}.`,
      bon,
      faux,
      repere: poids ? 'le poids est une force : il s’écrit en newtons.' : 'la masse s’écrit en kilogrammes.',
      demarche: 'Regarde l’unité de chaque proposition, pas le nombre.',
      hint: `Cherche l’unité qui convient à ${poids ? 'une force' : 'une quantité de matière'}.`,
    },
    30,
  );
};

const niveau2Association = (rng: Rng): QuestionDraft => {
  const unites = rng.int(0, 1) === 0;
  const paires: readonly (readonly [string, string])[] = unites
    ? [
        ['la masse', 'le kilogramme (kg)'],
        ['le poids', 'le newton (N)'],
        ['l’intensité de la pesanteur g', 'le newton par kilogramme (N/kg)'],
      ]
    : [
        ['la masse', 'la lettre m'],
        ['le poids', 'la lettre P'],
        ['l’intensité de la pesanteur', 'la lettre g'],
      ];
  return {
    prompt: unites ? 'Associe chaque grandeur à son unité.' : 'Associe chaque grandeur à sa lettre dans P = m × g.',
    answer: association(rng, paires),
    hint: unites
      ? 'Dans P = m × g, la masse est en kg et le poids en N : déduis l’unité de g.'
      : 'Dans P = m × g, P est le poids et m la masse.',
    steps: [
      'Repère les trois grandeurs de la relation P = m × g.',
      unites
        ? 'La masse est en kg et le poids en N. Pour g, divise : N ÷ kg donne des N/kg.'
        : 'Retiens : P est le poids, m la masse, g l’intensité de la pesanteur.',
      unites
        ? 'Conclus : **masse en kg ; poids en N ; g en N/kg**.'
        : 'Conclus : **masse : m ; poids : P ; intensité de la pesanteur : g**.',
    ],
    targetSeconds: 45,
  };
};

const niveau2 = (rng: Rng): QuestionDraft =>
  [niveau2Voyage, niveau2Valeur, niveau2Association][rng.int(0, 2)]?.(rng) ?? niveau2Voyage(rng);

interface Objet {
  readonly phrase: string;
  readonly masses: readonly number[];
}

/** Masses en kg, toutes multiples de 5 : le poids sur la Lune reste un nombre entier. */
const OBJETS: readonly Objet[] = [
  { phrase: 'Un cartable', masses: [5, 10] },
  { phrase: 'Un sac de pommes de terre', masses: [5, 10, 15, 20] },
  { phrase: 'Un vélo', masses: [10, 15] },
  { phrase: 'Une valise', masses: [10, 15, 20, 25] },
  { phrase: 'Un seau rempli d’eau', masses: [5, 10] },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  const m = rng.pick(o.masses);
  const astre = rng.pick([TERRE, LUNE]);
  const p = mul(r(m), astre.g);
  return {
    prompt: `${o.phrase} a une masse de ${m} kg. ${astre.lieu.charAt(0).toUpperCase()}${astre.lieu.slice(1)}, g = ${astre.gTexte} N/kg. Calcule son poids, en N.`,
    answer: num(p, 'N'),
    traps: traps(p, [
      [m, 'Ce nombre est la masse en kg. Pour le poids, multiplie la masse par g.'],
      [add(r(m), astre.g), 'On ne les additionne pas : P = m × g, c’est un produit.'],
      [div(r(m), astre.g), 'On ne divise pas : P = m × g, c’est un produit.'],
    ]),
    hint: 'Écris la relation P = m × g, puis remplace m et g par leurs valeurs.',
    steps: [
      'Repère la masse m en kg et l’intensité de la pesanteur g dans l’énoncé.',
      'Écris la relation : P = m × g.',
      `Remplace : P = ${m} × ${astre.gTexte} = **${fmt(p)} N**.`,
    ],
    targetSeconds: 45,
  };
};

interface Petit {
  readonly phrase: string;
  /** Masses en grammes, multiples de 100 : le poids reste un nombre entier de newtons. */
  readonly grammes: readonly number[];
}

const PETITS: readonly Petit[] = [
  { phrase: 'Une pomme', grammes: [100, 200, 300] },
  { phrase: 'Une boîte de conserve', grammes: [400, 500, 600] },
  { phrase: 'Un paquet de riz', grammes: [500, 800] },
  { phrase: 'Un téléphone', grammes: [100, 200] },
  { phrase: 'Un livre', grammes: [300, 700] },
];

/** Masse en grammes : il faut la convertir en kilogrammes avant de multiplier par g. */
const niveau4Conversion = (rng: Rng): QuestionDraft => {
  const o = rng.pick(PETITS);
  const gr = rng.pick(o.grammes);
  const kg = r(gr, 1000);
  const p = mul(kg, TERRE.g);
  return {
    prompt: `${o.phrase} a une masse de ${gr} g. Sur la Terre, g = 10 N/kg. Calcule son poids, en N.`,
    answer: num(p, 'N'),
    traps: traps(p, [
      [gr * 10, 'Tu as multiplié des grammes par g. Convertis d’abord la masse en kilogrammes.'],
      [gr, 'Ce nombre est la masse en grammes, pas le poids.'],
      [mul(kg, r(1)), 'C’est la masse en kg : il reste à multiplier par g.'],
    ]),
    hint: 'La relation P = m × g demande une masse en kilogrammes : convertis d’abord.',
    steps: [
      `Convertis la masse en kg : ${gr} g = ${fmt(kg)} kg (1 kg = 1 000 g).`,
      'Écris la relation : P = m × g.',
      `Remplace : P = ${fmt(kg)} × 10 = **${fmt(p)} N**.`,
    ],
    targetSeconds: 60,
  };
};

/** Un dynamomètre indique le poids : retrouver la masse. */
const niveau4Inverse = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  const m = rng.pick(o.masses);
  const astre = rng.pick([TERRE, LUNE]);
  const p = mul(r(m), astre.g);
  return {
    prompt: `Un dynamomètre indique ${fmt(p)} N pour un objet suspendu ${astre.lieu}, où g = ${astre.gTexte} N/kg. Calcule la masse de cet objet, en kg.`,
    answer: num(m, 'kg'),
    traps: traps(r(m), [
      [mul(p, astre.g), 'On ne multiplie pas : P = m × g, donc m = P ÷ g.'],
      [p, 'Ce nombre est le poids en N. Pour la masse, divise par g.'],
    ]),
    hint: 'Dans P = m × g, la masse est le nombre qui, multiplié par g, donne P.',
    steps: [
      'Repère le poids P et l’intensité de la pesanteur g dans l’énoncé.',
      'Déduis la masse : m = P ÷ g.',
      `Remplace : m = ${fmt(p)} ÷ ${astre.gTexte} = **${m} kg**.`,
    ],
    targetSeconds: 60,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => (rng.int(0, 1) === 0 ? niveau4Conversion(rng) : niveau4Inverse(rng));

interface Mission {
  /** « de l’astronaute » : complète « Masse … ». */
  readonly de: string;
  /** « de son équipement » : complète « Masse … ». */
  readonly ajout: string;
  readonly masses: readonly number[];
  readonly ajouts: readonly number[];
}

const MISSIONS: readonly Mission[] = [
  { de: 'de l’astronaute', ajout: 'de son équipement', masses: [70, 75, 80], ajouts: [25, 30, 35] },
  { de: 'du robot d’exploration', ajout: 'des échantillons rapportés', masses: [160, 180, 200], ajouts: [15, 20, 25] },
  { de: 'du rover', ajout: 'de sa charge scientifique', masses: [140, 150, 170], ajouts: [30, 35, 40] },
];

/** Format brevet : document, plusieurs étapes, masse conservée et poids sur deux astres. */
const niveau5 = (rng: Rng): QuestionDraft => {
  const mi = rng.pick(MISSIONS);
  const base = rng.pick(mi.masses);
  const ajout = rng.pick(mi.ajouts);
  const total = base + ajout;
  const pTerre = total * 10;
  const pLune = (total * 8) / 5;
  return {
    prompt: 'Lis le document. Complète les phrases avec des nombres.',
    figure: {
      kind: 'document',
      title: 'Une mission sur la Lune',
      lines: [
        `Masse ${mi.de} : ${base} kg. Masse ${mi.ajout} : ${ajout} kg.`,
        'Intensité de la pesanteur : g = 10 N/kg sur la Terre ; g = 1,6 N/kg sur la Lune.',
        'Le tout est envoyé de la Terre vers la Lune.',
      ],
    },
    answer: {
      kind: 'cloze',
      parts: [
        'Sur la Lune, la masse totale est de ',
        ' kg. Son poids sur la Terre est de ',
        ' N. Son poids sur la Lune est de ',
        ' N.',
      ],
      blanks: [
        { mode: 'text', accepted: ecritures(total, 'kg') },
        { mode: 'text', accepted: ecritures(pTerre, 'N') },
        { mode: 'text', accepted: ecritures(pLune, 'N') },
      ],
    },
    hint: 'Additionne d’abord les masses. La masse ne dépend pas de l’astre ; le poids, si.',
    steps: [
      `Additionne les masses : ${base} + ${ajout} = ${total} kg. La masse ne change pas sur la Lune.`,
      `Calcule le poids sur la Terre : P = ${total} × 10 = ${pTerre} N.`,
      `Calcule le poids sur la Lune : P = ${total} × 1,6 = **${pLune} N**.`,
    ],
    targetSeconds: 120,
  };
};

export const poidsMasse: Skill = {
  id: 'p3-poids-masse',
  title: 'Poids et masse : P = m × g',
  levels: 5,
  version: 1,
  advice: 'calculatrice',
  sens: [
    {
      type: 'savais-tu',
      text: 'Dans la vie de tous les jours, on confond souvent masse et poids, mais ce n’est pas la même chose.',
      ...citationGravitation('masse-poids'),
    },
    {
      type: 'usage',
      text: 'Un dynamomètre sert à mesurer l’intensité d’une force, comme le poids d’un objet suspendu.',
      ...citationGravitation('dynamometre'),
    },
  ],
  lesson: {
    memo: [
      'La **masse** (en kilogrammes) mesure la quantité de matière ; le **poids** (en **newtons**) est la force d’attraction que la Terre exerce sur l’objet.',
      'P = m × g, avec g l’intensité de la **pesanteur** en N/kg ; avec 3 kg et g = 10 N/kg, on trouve P = 30 N.',
      'Sur la Lune, la masse ne change pas, mais le poids change, car g change.',
    ],
    ...referencesGravitation(
      'pesanteur-programme',
      'poids-masse-programme',
      'fin-cycle',
      'unite-masse',
      'masse-definition',
      'masse-poids',
      'poids-produit',
      'poids',
      'newton',
      'dynamometre',
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
