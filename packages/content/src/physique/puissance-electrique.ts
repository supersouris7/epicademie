import { num, traps } from '../build.ts';
import { add, dec, div, fmt, mul, r, type Rational } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { citationEnergie3e, referencesEnergie3e } from './donnees-energie-3e.ts';
import { ecrituresNombre } from './outils-energie.ts';
import { qcm, type Qcm } from './outils-gravitation.ts';

// ——— Puissance électrique : P = U × I (3e) ———

const DECOUVRIR: readonly Qcm[] = [
  {
    question: 'Choisis l’unité de la puissance dans le Système international.',
    bon: 'le watt (W)',
    faux: [
      ['le joule (J)', 'Le joule est l’unité de l’énergie, pas de la puissance.'],
      ['l’ampère (A)', 'L’ampère est l’unité de l’intensité du courant.'],
    ],
    repere: 'l’unité de la puissance est le watt, de symbole W.',
    demarche: 'Cherche l’unité réservée à la puissance.',
    hint: 'Cherche l’unité des lampes et des radiateurs, pas celle d’une énergie.',
  },
  {
    question: 'Choisis la relation qui donne la puissance électrique d’un appareil.',
    bon: 'P = U × I',
    faux: [
      ['P = U + I', 'La puissance n’est pas une somme : on multiplie la tension par l’intensité.'],
      ['P = U ÷ I', 'Diviser U par I donne une résistance, pas une puissance.'],
    ],
    repere: 'la puissance électrique vaut P = U × I.',
    demarche: 'Pense à l’opération qui relie P, U et I.',
    hint: 'La puissance grandit quand U grandit et quand I grandit.',
  },
  {
    question: 'Dans la relation P = U × I, choisis ce que représente la lettre U.',
    bon: 'la tension électrique, en volts',
    faux: [
      ['l’intensité du courant, en ampères', 'L’intensité est la lettre I.'],
      ['l’énergie, en joules', 'L’énergie ne figure pas dans cette relation.'],
    ],
    repere: 'dans P = U × I, U est la tension en volts et I l’intensité en ampères.',
    demarche: 'Cherche la grandeur que l’on mesure avec un voltmètre.',
    hint: 'Pense à l’appareil branché en dérivation aux bornes d’un dipôle.',
  },
  {
    question: 'Dans la relation P = U × I, choisis ce que représente la lettre I.',
    bon: 'l’intensité du courant, en ampères',
    faux: [
      ['la tension électrique, en volts', 'La tension est la lettre U.'],
      ['la puissance, en watts', 'La puissance est la lettre P.'],
    ],
    repere: 'dans P = U × I, I est l’intensité du courant en ampères.',
    demarche: 'Cherche la grandeur que l’on mesure avec un ampèremètre.',
    hint: 'Pense à l’appareil branché en série dans un circuit.',
  },
  {
    question: 'Choisis ce que mesure la puissance d’un appareil électrique.',
    bon: 'l’énergie qu’il transfère en une seconde',
    faux: [
      ['la durée pendant laquelle il fonctionne', 'La durée se mesure en secondes : ce n’est pas la puissance.'],
      ['la masse de l’appareil', 'La masse se mesure en kilogrammes.'],
    ],
    repere: 'la puissance est l’énergie transférée rapportée à une unité de temps ; 1 W correspond à 1 J par seconde.',
    demarche: 'Cherche la phrase qui relie l’énergie à une durée.',
    hint: 'Pense à ce que la puissance relie : une énergie et une durée.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => qcm(rng, rng.pick(DECOUVRIR));

const COMPARAISONS = [
  ['une lampe de 10 W', 'un radiateur de 1 000 W', 'Le radiateur', 'La lampe'],
  ['un chargeur de 5 W', 'un four de 2 000 W', 'Le four', 'Le chargeur'],
  ['un ventilateur de 40 W', 'un fer à repasser de 1 800 W', 'Le fer à repasser', 'Le ventilateur'],
  ['une lampe de poche de 3 W', 'un sèche-cheveux de 1 500 W', 'Le sèche-cheveux', 'La lampe de poche'],
] as const;

/** Comparer la puissance de deux appareils. */
const niveau2Comparer = (rng: Rng): QuestionDraft => {
  const [petit, grand, nomGrand, nomPetit] = rng.pick(COMPARAISONS);
  const inverse = rng.int(0, 1) === 0;
  const [a, b] = inverse ? [grand, petit] : [petit, grand];
  return qcm(
    rng,
    {
      question: `Deux appareils fonctionnent : ${a} et ${b}. Choisis la phrase juste.`,
      bon: `${nomGrand} transfère le plus d’énergie chaque seconde.`,
      faux: [
        [
          `${nomPetit} transfère le plus d’énergie chaque seconde.`,
          'Plus la puissance en watts est grande, plus l’énergie transférée par seconde est grande.',
        ],
        ['Les deux transfèrent la même énergie chaque seconde.', 'Les deux puissances sont différentes.'],
      ],
      repere: 'un appareil de grande puissance transfère beaucoup d’énergie en une seconde.',
      demarche: 'Compare les deux nombres de watts.',
      hint: 'Compare les deux nombres de watts : que mesure la puissance ?',
    },
    40,
  );
};

const niveau2Valeur = (rng: Rng): QuestionDraft => {
  const v = rng.pick([12, 60, 230, 1500]);
  return qcm(
    rng,
    {
      question: 'Choisis la valeur qui peut être celle d’une puissance.',
      bon: `${v} W`,
      faux: [
        [`${v} V`, 'Le volt est l’unité d’une tension.'],
        [`${v} A`, 'L’ampère est l’unité d’une intensité.'],
        [`${v} J`, 'Le joule est l’unité d’une énergie.'],
      ],
      repere: 'une puissance s’exprime en watts.',
      demarche: 'Regarde l’unité de chaque proposition, pas le nombre.',
      hint: 'Cherche l’unité de la puissance.',
    },
    30,
  );
};

const niveau2Association = (rng: Rng): QuestionDraft => ({
  prompt: 'Associe chaque grandeur de la relation P = U × I à son unité.',
  answer: association(rng, [
    ['la puissance P', 'le watt (W)'],
    ['la tension U', 'le volt (V)'],
    ['l’intensité I', 'l’ampère (A)'],
  ]),
  hint: 'Chaque unité porte le nom d’un physicien et son symbole est une majuscule.',
  steps: [
    'Repère les trois grandeurs de la relation : P, U et I.',
    'Rappelle-toi : la tension se mesure en volts et l’intensité en ampères.',
    'Conclus : **P en W ; U en V ; I en A**.',
  ],
  targetSeconds: 45,
});

const niveau2 = (rng: Rng): QuestionDraft =>
  [niveau2Comparer, niveau2Valeur, niveau2Association][rng.int(0, 2)]?.(rng) ?? niveau2Comparer(rng);

interface Appareil {
  readonly nom: string;
  readonly tensions: readonly Rational[];
  readonly intensites: readonly Rational[];
}

const APPAREILS: readonly Appareil[] = [
  { nom: 'Un chargeur de téléphone', tensions: [r(5)], intensites: [r(1), r(2), dec(5, 1)] },
  { nom: 'Une lampe de poche', tensions: [r(6), r(4)], intensites: [dec(5, 1), dec(2, 1)] },
  { nom: 'Un ventilateur de voiture', tensions: [r(12)], intensites: [r(2), r(3), r(4)] },
  { nom: 'Un phare de voiture', tensions: [r(12)], intensites: [r(4), dec(45, 1), r(5)] },
  { nom: 'Un grille-pain', tensions: [r(230)], intensites: [r(3), r(4), r(5)] },
  { nom: 'Un sèche-cheveux', tensions: [r(230)], intensites: [r(5), r(6), r(7)] },
];

/** Un appareil fonctionne sous U et est traversé par I : calculer P. */
const niveau3 = (rng: Rng): QuestionDraft => {
  const a = rng.pick(APPAREILS);
  const u = rng.pick(a.tensions);
  const i = rng.pick(a.intensites);
  const p = mul(u, i);
  return {
    prompt: `${a.nom} fonctionne sous une tension de ${fmt(u)} V. Le courant qui traverse l’appareil a une intensité de ${fmt(i)} A. Calcule sa puissance, en W.`,
    answer: num(p, 'W'),
    traps: traps(p, [
      [add(u, i), 'On n’additionne pas : P = U × I, c’est un produit.'],
      [div(u, i), 'On ne divise pas : P = U × I, c’est un produit.'],
    ]),
    hint: 'Écris la relation P = U × I, puis remplace U et I par leurs valeurs.',
    steps: [
      'Repère la tension U en volts et l’intensité I en ampères.',
      'Écris la relation : P = U × I.',
      `Remplace : P = ${fmt(u)} × ${fmt(i)} = **${fmt(p)} W**.`,
    ],
    targetSeconds: 50,
  };
};

const SECTEUR = [
  { nom: 'Un grille-pain', intensites: [3, 4, 5] },
  { nom: 'Un sèche-cheveux', intensites: [4, 5, 6] },
  { nom: 'Un fer à repasser', intensites: [6, 8] },
  { nom: 'Un aspirateur', intensites: [4, 6, 8] },
] as const;

/** Retrouver l’intensité à partir de la puissance et de la tension. */
const niveau4Intensite = (rng: Rng): QuestionDraft => {
  const a = rng.pick(SECTEUR);
  const i = rng.pick(a.intensites);
  const p = 230 * i;
  return {
    prompt: `${a.nom} de ${fmt(r(p))} W est branché sur une prise de 230 V. Calcule l’intensité du courant qui le traverse, en A.`,
    answer: num(i, 'A'),
    traps: traps(r(i), [
      [r(p * 230), 'On ne multiplie pas : P = U × I, donc I = P ÷ U.'],
      [r(p - 230), 'On ne soustrait pas : I est le nombre qui, multiplié par U, donne P.'],
    ]),
    hint: 'Dans P = U × I, l’intensité est le nombre qui, multiplié par U, donne P.',
    steps: [
      'Repère la puissance P et la tension U dans l’énoncé.',
      'Déduis l’intensité : I = P ÷ U.',
      `Remplace : I = ${fmt(r(p))} ÷ 230 = **${i} A**.`,
    ],
    targetSeconds: 65,
  };
};

const PHARES = ['Un phare de moto', 'Un phare de voiture', 'Un feu de vélo', 'Une lampe de camping-car'];

/** Retrouver la tension à partir de la puissance et de l’intensité. */
const niveau4Tension = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(PHARES);
  const u = rng.pick([6, 12]);
  const i = rng.pick([2, 3, 4, 5]);
  const p = u * i;
  return {
    prompt: `${nom} a une puissance de ${p} W. Le courant qui traverse l’appareil a une intensité de ${i} A. Calcule la tension à ses bornes, en V.`,
    answer: num(u, 'V'),
    traps: traps(r(u), [
      [p * i, 'On ne multiplie pas : P = U × I, donc U = P ÷ I.'],
      [p - i, 'On ne soustrait pas : U est le nombre qui, multiplié par I, donne P.'],
    ]),
    hint: 'Dans P = U × I, la tension est le nombre qui, multiplié par I, donne P.',
    steps: [
      'Repère la puissance P et l’intensité I dans l’énoncé.',
      'Déduis la tension : U = P ÷ I.',
      `Remplace : U = ${p} ÷ ${i} = **${u} V**.`,
    ],
    targetSeconds: 65,
  };
};

const PORTATIFS = ['Une lampe frontale', 'Une radio portative', 'Un jouet à pile', 'Une lampe de bureau à batterie'];

/** Intensité en milliampères : la convertir en ampères. */
const niveau4Milliamperes = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(PORTATIFS);
  const u = rng.pick([3, 4, 6, 9]);
  const ma = rng.pick([100, 200, 250, 500]);
  const i = r(ma, 1000);
  const p = mul(r(u), i);
  return {
    prompt: `${nom} fonctionne sous ${u} V. Le courant qui traverse l’appareil a une intensité de ${ma} mA. Calcule sa puissance, en W.`,
    answer: num(p, 'W'),
    traps: traps(p, [
      [u * ma, 'Tu as gardé les milliampères. Convertis d’abord l’intensité en ampères.'],
      [mul(r(u), r(ma, 100)), 'Pour passer des milliampères aux ampères, divise par 1 000.'],
    ]),
    hint: 'La relation demande des ampères : 1 A = 1 000 mA.',
    steps: [
      `Convertis l’intensité : ${ma} mA = ${fmt(i)} A.`,
      'Écris la relation : P = U × I.',
      `Remplace : P = ${u} × ${fmt(i)} = **${fmt(p)} W**.`,
    ],
    targetSeconds: 65,
  };
};

const niveau4 = (rng: Rng): QuestionDraft =>
  [niveau4Intensite, niveau4Tension, niveau4Milliamperes][rng.int(0, 2)]?.(rng) ?? niveau4Intensite(rng);

/** Appareils du secteur (230 V) dont la puissance est un multiple de 230 W. */
const APPAREILS5 = [
  { nom: 'un grille-pain', p: 920, i: 4 },
  { nom: 'un mixeur', p: 690, i: 3 },
  { nom: 'un sèche-cheveux', p: 1150, i: 5 },
  { nom: 'un four à micro-ondes', p: 1380, i: 6 },
  { nom: 'un fer à repasser', p: 1840, i: 8 },
  { nom: 'une bouilloire', p: 2300, i: 10 },
] as const;

/** Format brevet : deux appareils sur la même prise protégée par un disjoncteur de 16 A. */
const niveau5 = (rng: Rng): QuestionDraft => {
  const candidats = rng
    .shuffle(APPAREILS5)
    .flatMap((a, k, tous) => tous.slice(k + 1).map((b) => [a, b] as const))
    .filter(([a, b]) => a.i + b.i !== 16);
  const [a, b] = candidats[0] ?? [APPAREILS5[0], APPAREILS5[1]];
  const total = a.i + b.i;
  const coupe = total > 16;
  return {
    prompt: 'Lis le document. Complète les phrases.',
    figure: {
      kind: 'document',
      title: 'Deux appareils sur la même prise',
      lines: [
        'La tension de la prise est de 230 V. Un disjoncteur coupe le courant si l’intensité dépasse 16 A.',
        `On branche en même temps ${a.nom} de ${fmt(r(a.p))} W et ${b.nom} de ${fmt(r(b.p))} W.`,
        'Les deux appareils sont en dérivation : les intensités s’additionnent dans la prise.',
      ],
    },
    answer: {
      kind: 'cloze',
      parts: [
        `L’intensité dans ${a.nom} vaut `,
        ` A. Dans ${b.nom}, elle vaut `,
        ' A. Le disjoncteur ',
        ' le courant.',
      ],
      blanks: [
        { mode: 'text', accepted: ecrituresNombre(a.i, 'A') },
        { mode: 'text', accepted: ecrituresNombre(b.i, 'A') },
        { mode: 'list', options: ['coupe', 'ne coupe pas'], correct: coupe ? 0 : 1 },
      ],
    },
    hint: 'Calcule chaque intensité avec I = P ÷ U. Additionne-les, puis compare le total à 16 A.',
    steps: [
      `Calcule les intensités : ${fmt(r(a.p))} ÷ 230 = ${a.i} A et ${fmt(r(b.p))} ÷ 230 = ${b.i} A.`,
      `Additionne-les : ${a.i} + ${b.i} = ${total} A.`,
      `Compare à 16 A : ${total} A ${coupe ? 'dépasse' : 'ne dépasse pas'} 16 A, donc le disjoncteur **${coupe ? 'coupe' : 'ne coupe pas'}** le courant.`,
    ],
    targetSeconds: 130,
  };
};

export const puissanceElectrique: Skill = {
  id: 'p3-puissance',
  title: 'La puissance électrique : P = U × I',
  levels: 5,
  version: 2,
  advice: 'calculatrice',
  sens: [
    {
      type: 'usage',
      text: 'On calcule la puissance électrique d’appareils de la vie courante : automobile, appareils portatifs ou domestiques.',
      ...citationEnergie3e('appareils-vie'),
    },
    {
      type: 'savais-tu',
      text: 'Un watt correspond à une énergie de un joule par seconde.',
      ...citationEnergie3e('unite-puissance'),
    },
  ],
  lesson: {
    memo: [
      'La **puissance** d’un appareil est l’énergie qu’il transfère chaque seconde ; elle s’exprime en **watts** (W).',
      'P = U × I, avec U la **tension électrique** en volts et I l’**intensité du courant** en ampères.',
      'Un appareil sous 12 V traversé par 2 A a une puissance de 12 × 2 = 24 W.',
    ],
    ...referencesEnergie3e(
      'puissance-notion',
      'puissance-ui',
      'puissance-definition',
      'unite-puissance',
      'appareils-vie',
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
