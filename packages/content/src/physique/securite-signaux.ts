import { num, traps } from '../build.ts';
import { r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association, ordre, saisie } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { citationSignaux3e, referencesSignaux3e } from './donnees-signaux-3e.ts';
import { ecrituresNombre } from './outils-energie.ts';
import { qcm, type Qcm } from './outils-gravitation.ts';

// ——— Sécurité : risques auditifs (décibels, seuil de 85 dB) et risques des sources lumineuses (laser) (3e) ———
// Les niveaux sonores des exercices sont des données de l’énoncé ; le seuil de 85 dB vient de l’Inserm.

const SEUIL = 85;
const db = (n: number) => `${n} dB`;

const DECOUVRIR: readonly Qcm[] = [
  {
    question: 'Choisis l’unité qui mesure l’intensité d’un son.',
    bon: 'Le décibel (dB)',
    faux: [
      ['Le hertz (Hz)', 'Le hertz mesure la fréquence d’un son, pas son intensité.'],
      ['Le mètre par seconde (m/s)', 'Le mètre par seconde mesure une vitesse.'],
    ],
    repere: 'l’intensité d’un son s’exprime en décibels, de symbole dB.',
    demarche: 'Cherche l’unité qui dit si un son est fort ou faible.',
    hint: 'Cette unité s’écrit avec les lettres « dB ».',
  },
  {
    question: 'Choisis ce que risque une oreille exposée à des sons trop forts.',
    bon: 'Des dégâts qui ne se réparent pas',
    faux: [
      [
        'Rien, car l’oreille se répare toujours',
        'Des niveaux sonores élevés détruisent les cellules de l’oreille de façon irréversible.',
      ],
      [
        'Une simple fatigue qui passe vite',
        'Les dégâts peuvent être définitifs : les cellules détruites ne reviennent pas.',
      ],
    ],
    repere: 'des niveaux sonores élevés détruisent de façon irréversible des cellules de l’oreille interne.',
    demarche: 'Pense à ce qui arrive aux cellules de l’oreille quand le son est très fort.',
    hint: 'Le mot « irréversible » décrit ces dégâts.',
  },
  {
    question: 'Choisis la phrase juste sur les lasers.',
    bon: 'Un laser pointé vers un avion peut mettre le transport aérien en danger.',
    faux: [
      [
        'Un laser est toujours sans danger.',
        'Un laser peut être dangereux : pointé vers un avion, il met le vol en danger.',
      ],
      ['Seul le son présente des risques.', 'Les sources lumineuses comme le laser présentent aussi des risques.'],
    ],
    repere: 'l’utilisation malveillante d’un laser est un danger pour le transport aérien.',
    demarche: 'Repère la phrase qui parle d’un danger réel d’un laser.',
    hint: 'Le laser est une source lumineuse qui demande de la prudence.',
  },
  {
    question: 'Choisis le niveau sonore à partir duquel l’oreille interne peut être détruite pour toujours.',
    bon: '85 dB',
    faux: [
      ['20 dB', 'À 20 dB, le son est très faible : le seuil de risque se situe à 85 dB.'],
      ['10 dB', 'À 10 dB, le son est presque inaudible : le seuil de risque est de 85 dB.'],
    ],
    repere: 'à partir de 85 dB, des structures de l’oreille interne peuvent être irréversiblement détruites.',
    demarche: 'Cherche le seuil à partir duquel le son devient dangereux.',
    hint: 'C’est un nombre bien plus grand que 20.',
  },
  {
    question: 'Un son mesure 100 dB. Choisis la phrase juste.',
    bon: 'Il dépasse le seuil de risque de 85 dB.',
    faux: [
      ['Il est sans danger pour l’oreille.', 'À partir de 85 dB, l’oreille interne peut être détruite pour toujours.'],
      ['Il est trop faible pour être entendu.', '100 dB est un son très fort, bien plus que 85 dB.'],
    ],
    repere: 'à partir de 85 dB, des structures de l’oreille interne peuvent être irréversiblement détruites.',
    demarche: 'Compare 100 dB au seuil de risque.',
    hint: 'Compare ce nombre à celui du seuil de risque.',
  },
  {
    question: 'Choisis la bonne façon de protéger ses oreilles avec un casque audio.',
    bon: 'Baisser le volume',
    faux: [
      [
        'Monter le volume pour couvrir le bruit autour',
        'Un son plus fort augmente le risque de détruire des cellules de l’oreille.',
      ],
      [
        'Écouter le plus fort possible',
        'Des niveaux sonores élevés détruisent les cellules de l’oreille de façon irréversible.',
      ],
    ],
    repere: 'plus le niveau sonore est élevé, plus le risque de dégâts irréversibles est grand.',
    demarche: 'Pense à ce qui diminue le niveau sonore reçu par l’oreille.',
    hint: 'Un réglage du casque permet de le faire.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => qcm(rng, rng.pick(DECOUVRIR));

const SOURCES = ['un casque audio', 'une enceinte', 'un baladeur', 'une salle de concert'] as const;

/** Un niveau sonore au-dessus ou en dessous du seuil de 85 dB, formulation à choisir. */
const niveau2Seuil = (rng: Rng): QuestionDraft => {
  const source = rng.pick(SOURCES);
  const dessus = rng.int(0, 1) === 0;
  const n = dessus ? rng.pick([90, 95, 100, 105, 110]) : rng.pick([45, 55, 65, 70, 75]);
  const bon = dessus ? `Il dépasse le seuil de ${db(SEUIL)}.` : `Il est sous le seuil de ${db(SEUIL)}.`;
  const contraire = dessus ? `Il est sous le seuil de ${db(SEUIL)}.` : `Il dépasse le seuil de ${db(SEUIL)}.`;
  return qcm(
    rng,
    {
      question: `Le niveau sonore mesuré près de ${source} est de ${db(n)}. Choisis la phrase juste.`,
      bon,
      faux: [
        [contraire, `${db(n)} ${dessus ? 'est plus grand' : 'est plus petit'} que ${db(SEUIL)}.`],
        [`Il est égal au seuil de ${db(SEUIL)}.`, `${db(n)} n’est pas égal à ${db(SEUIL)}.`],
        ['On ne peut pas comparer.', 'On compare deux nombres exprimés avec la même unité : le décibel.'],
      ],
      repere: `le seuil de risque pour l’oreille est de ${db(SEUIL)}.`,
      demarche: `Compare ${db(n)} au seuil de risque.`,
      hint: 'Compare les deux nombres, qui sont dans la même unité.',
    },
    40,
  );
};

interface Jeu {
  readonly prompt: string;
  readonly pairs: readonly (readonly [string, string])[];
  readonly hint: string;
  readonly steps: readonly string[];
}

const JEUX: readonly Jeu[] = [
  {
    prompt: 'Associe chaque grandeur ou repère à sa valeur ou à son unité.',
    pairs: [
      ['Intensité d’un son', 'le décibel (dB)'],
      ['Fréquence d’un son', 'le hertz (Hz)'],
      ['Seuil de risque pour l’oreille', '85 dB'],
    ],
    hint: 'Cherche l’unité de chaque grandeur du son : intensité ou fréquence.',
    steps: [
      'Lis chaque grandeur du son.',
      'Rappelle-toi : le décibel mesure l’intensité et le hertz la fréquence.',
      '**Associe chaque grandeur à son unité ou à sa valeur**.',
    ],
  },
  {
    prompt: 'Associe chaque situation à ce qu’elle entraîne.',
    pairs: [
      ['Un son de 100 dB', 'dépasse le seuil de risque'],
      ['Un son de 60 dB', 'est sous le seuil de risque'],
      ['Un laser pointé vers un avion', 'est un danger pour le transport aérien'],
    ],
    hint: 'Compare chaque niveau sonore au seuil de 85 dB, puis pense au laser.',
    steps: [
      'Compare 100 dB et 60 dB au seuil de 85 dB : plus grand ou plus petit ?',
      'Rappelle-toi : un laser pointé vers un avion met le vol en danger.',
      '**Associe chaque situation à ce qu’elle entraîne**.',
    ],
  },
];

const niveau2Association = (rng: Rng): QuestionDraft => {
  const jeu = rng.pick(JEUX);
  return {
    prompt: jeu.prompt,
    answer: association(rng, jeu.pairs),
    hint: jeu.hint,
    steps: [...jeu.steps],
    targetSeconds: 50,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => (rng.int(0, 1) === 0 ? niveau2Seuil(rng) : niveau2Association(rng));

/** Niveau 3 : dépassement du seuil, en dB. */
const niveau3Exces = (rng: Rng): QuestionDraft => {
  const source = rng.pick(SOURCES);
  const n = rng.pick([90, 92, 95, 98, 100, 105, 110]);
  const e = n - SEUIL;
  return {
    prompt: `Le niveau sonore près de ${source} est de ${db(n)}. Calcule de combien il dépasse le seuil de ${db(SEUIL)}, en dB.`,
    answer: num(e, 'dB'),
    traps: traps(r(e), [
      [n + SEUIL, 'On ne fait pas la somme : on cherche l’écart entre les deux niveaux.'],
      [SEUIL - n, 'Le niveau mesuré est plus grand que le seuil : on soustrait le seuil du niveau.'],
    ]),
    hint: 'Cherche l’écart entre le niveau mesuré et le seuil.',
    steps: [
      `Repère le niveau mesuré : ${db(n)}.`,
      `Rappelle-toi le seuil de risque : ${db(SEUIL)}.`,
      `Soustrais : ${n} − ${SEUIL} = **${e} dB**.`,
    ],
    targetSeconds: 40,
  };
};

/** Niveau 3 : écrire oui ou non. */
const LIEUX: readonly (readonly [string, number])[] = [
  ['une bibliothèque', 40],
  ['une conversation', 60],
  ['un aspirateur', 70],
  ['un restaurant bruyant', 80],
  ['une moto', 95],
  ['une salle de concert', 100],
  ['un feu d’artifice', 110],
];

const niveau3Oui = (rng: Rng): QuestionDraft => {
  const [lieu, n] = rng.pick(LIEUX);
  const oui = n >= SEUIL;
  const { answer, traps: t } = saisie(oui ? ['oui'] : ['non'], [
    [
      oui ? 'non' : 'oui',
      oui
        ? `${db(n)} est au-dessus de ${db(SEUIL)} : le risque existe.`
        : `${db(n)} est sous ${db(SEUIL)} : sous le seuil.`,
    ],
  ]);
  return {
    prompt: `Le niveau sonore mesuré pour ${lieu} est de ${db(n)}. Écris « oui » ou « non » : ce niveau dépasse-t-il le seuil de ${db(SEUIL)} ?`,
    answer,
    traps: t,
    hint: 'Compare ce niveau au seuil de risque.',
    steps: [
      `Repère le niveau mesuré : ${db(n)}.`,
      `Compare-le au seuil de ${db(SEUIL)}.`,
      `Écris la réponse : **${oui ? 'oui' : 'non'}**.`,
    ],
    targetSeconds: 35,
  };
};

const ORDRES: readonly (readonly [string, number])[] = [
  ['un murmure', 30],
  ['une conversation', 60],
  ['un aspirateur', 75],
  ['une moto', 95],
  ['un concert', 110],
  ['une bibliothèque calme', 40],
];

const niveau3Ordre = (rng: Rng): QuestionDraft => {
  const choisis = rng
    .shuffle(ORDRES)
    .slice(0, 4)
    .sort((a, b) => a[1] - b[1]);
  return {
    prompt: `Range ces sons du moins fort au plus fort : ${choisis
      .map(([nom]) => nom)
      .sort()
      .join(', ')}.`,
    answer: ordre(
      rng,
      choisis.map(([nom, n]) => `${nom} (${db(n)})`),
    ),
    hint: 'Compare les niveaux en décibels : le plus petit nombre est le son le moins fort.',
    steps: [
      'Repère le nombre de décibels de chaque son.',
      'Cherche le plus petit nombre : c’est le son le moins fort.',
      'Range ensuite les autres **du plus petit nombre au plus grand**.',
    ],
    targetSeconds: 45,
  };
};

const niveau3 = (rng: Rng): QuestionDraft =>
  [niveau3Exces, niveau3Oui, niveau3Ordre][rng.int(0, 2)]?.(rng) ?? niveau3Exces(rng);

/** Niveau 4 : nombre de salles qui dépassent le seuil, sans aide. */
const niveau4Salles = (rng: Rng): QuestionDraft => {
  const lot = Array.from({ length: 3 }, () => (rng.int(0, 1) === 0 ? rng.int(60, 84) : rng.int(86, 110)));
  const nb = lot.filter((n) => n > SEUIL).length;
  return {
    prompt: `Trois relevés : ${lot.map((n) => db(n)).join(', ')}. Écris combien de relevés dépassent le seuil de ${db(SEUIL)}.`,
    answer: num(nb),
    traps: traps(r(nb), [
      [3 - nb, 'Tu as compté les relevés sous le seuil : compte ceux qui le dépassent.'],
      [lot.length, 'Tous les relevés ne dépassent pas forcément le seuil : compare-les un par un.'],
    ]),
    hint: 'Compare chaque relevé au seuil, un par un, puis compte.',
    steps: [
      `Rappelle-toi le seuil : ${db(SEUIL)}.`,
      'Compare chaque relevé au seuil, un par un.',
      `Compte ceux qui dépassent le seuil : **${nb}**.`,
    ],
    targetSeconds: 55,
  };
};

/** Niveau 4 : réduire le niveau pour revenir au seuil. */
const niveau4Baisse = (rng: Rng): QuestionDraft => {
  const source = rng.pick(['un casque', 'une enceinte', 'un baladeur']);
  const n = rng.pick([91, 94, 97, 103, 106]);
  const e = n - SEUIL;
  return {
    prompt: `Tu règles ${source} sur ${db(n)}. Écris de combien de décibels il faut baisser pour revenir au seuil de risque.`,
    answer: num(e, 'dB'),
    traps: traps(r(e), [
      [n, 'Tu as pris tout le niveau : on baisse seulement de l’écart au seuil.'],
      [n + SEUIL, 'On ne fait pas la somme : on cherche l’écart.'],
    ]),
    hint: 'Cherche l’écart entre le niveau réglé et le seuil de risque.',
    steps: [
      `Repère le niveau réglé : ${db(n)}.`,
      `Rappelle-toi le seuil de risque : ${db(SEUIL)}.`,
      `Calcule l’écart : ${n} − ${SEUIL} = **${e} dB**.`,
    ],
    targetSeconds: 55,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => (rng.int(0, 1) === 0 ? niveau4Salles(rng) : niveau4Baisse(rng));

/** Format brevet : deux appareils, lequel dépasse le seuil, de combien, et la conséquence. */
const niveau5 = (rng: Rng): QuestionDraft => {
  const a = rng.pick([
    ['le baladeur', 'l’enceinte'],
    ['le casque', 'la tablette'],
  ] as const);
  const grand = rng.pick([92, 95, 98, 102, 105]);
  const petit = rng.pick([62, 68, 72, 78]);
  const premierDepasse = rng.int(0, 1) === 0;
  const [n1, n2] = premierDepasse ? [grand, petit] : [petit, grand];
  const e = grand - SEUIL;
  return {
    prompt: 'Lis le document. Complète les phrases.',
    figure: {
      kind: 'document',
      title: 'Protéger ses oreilles',
      lines: [
        `Un élève mesure ${db(n1)} avec ${a[0]} et ${db(n2)} avec ${a[1]}.`,
        `Le seuil de risque pour l’oreille interne est de ${db(SEUIL)}.`,
      ],
    },
    answer: {
      kind: 'cloze',
      parts: [
        'L’appareil qui dépasse le seuil est ',
        '. Il le dépasse de ',
        ' dB. Les dégâts sur l’oreille interne peuvent alors être ',
        '.',
      ],
      blanks: [
        { mode: 'list', options: [a[0], a[1]], correct: premierDepasse ? 0 : 1 },
        { mode: 'text', accepted: ecrituresNombre(e, 'dB') },
        { mode: 'list', options: ['irréversibles', 'sans conséquence'], correct: 0 },
      ],
    },
    hint: 'Compare chaque niveau au seuil. Calcule ensuite l’écart pour l’appareil qui le dépasse.',
    steps: [
      `Compare les deux niveaux au seuil de ${db(SEUIL)}.`,
      `Calcule l’écart pour le plus fort : ${grand} − ${SEUIL} = ${e} dB.`,
      'Retiens la conséquence : les dégâts peuvent être **irréversibles**.',
    ],
    targetSeconds: 100,
  };
};

export const securiteSignaux: Skill = {
  id: 'p3-securite-signaux',
  title: 'Sécurité : sons forts et lasers',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'savais-tu',
      text: 'À partir de 85 dB, l’oreille interne peut être détruite pour toujours.',
      ...citationSignaux3e('seuil-85'),
    },
    {
      type: 'savais-tu',
      text: 'Utiliser un laser de façon malveillante est un danger pour les avions.',
      ...citationSignaux3e('laser'),
    },
  ],
  lesson: {
    memo: [
      'L’intensité d’un son se mesure en **décibels** (dB), et à partir de 85 dB l’oreille interne peut être détruite pour toujours.',
      'Un **laser** est une source lumineuse à manier avec précaution, car l’utiliser contre un avion est dangereux.',
      'Un casque réglé sur 90 dB dépasse le seuil de 90 − 85 = 5 dB.',
    ],
    ...referencesSignaux3e(
      'laser-programme',
      'risques-auditifs',
      'decibel',
      'decibel-definition',
      'seuil-85',
      'cellules-ciliees',
      'laser',
      'risque-gestion',
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
