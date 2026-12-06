import { num, traps } from '../build.ts';
import { dec, div, fmt, mul, r, type Rational } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { citationEnergie3e, referencesEnergie3e } from './donnees-energie-3e.ts';
import { ecrituresNombre } from './outils-energie.ts';
import { qcm, type Qcm } from './outils-gravitation.ts';

// ——— Énergie cinétique : Ec = ½ × m × v² (3e) ———

/** Ec = ½ × m × v², avec m en kg et v en m/s. */
const cinetique = (m: Rational, v: number): Rational => div(mul(mul(m, r(v)), r(v)), r(2));

const DECOUVRIR: readonly Qcm[] = [
  {
    question: 'Choisis la forme d’énergie liée au mouvement d’un objet.',
    bon: 'l’énergie cinétique',
    faux: [
      ['l’énergie chimique', 'L’énergie chimique est en réserve dans la matière, par exemple dans une pile.'],
      ['l’énergie lumineuse', 'L’énergie lumineuse est transportée par la lumière, pas par un objet qui bouge.'],
    ],
    repere: 'l’énergie cinétique est celle d’un corps en mouvement.',
    demarche: 'Cherche la forme d’énergie qui dépend du mouvement.',
    hint: 'Pense à ce que possède une voiture qui roule.',
  },
  {
    question: 'Choisis l’unité de l’énergie dans le Système international.',
    bon: 'le joule (J)',
    faux: [
      ['le watt (W)', 'Le watt est l’unité de la puissance, pas de l’énergie.'],
      ['le newton (N)', 'Le newton est l’unité d’une force.'],
    ],
    repere: 'l’unité de l’énergie est le joule, de symbole J.',
    demarche: 'Cherche l’unité réservée à l’énergie.',
    hint: 'Ce n’est ni l’unité d’une puissance, ni celle d’une force.',
  },
  {
    question: 'Choisis la relation qui donne l’énergie cinétique.',
    bon: 'Ec = ½ × m × v²',
    faux: [
      ['Ec = m × v', 'Il manque le ½ et la vitesse doit être mise au carré.'],
      ['Ec = ½ × m × v', 'La vitesse doit être mise au carré : v² et non v.'],
    ],
    repere: 'l’énergie cinétique vaut Ec = ½ × m × v², avec m la masse et v la vitesse.',
    demarche: 'Repère la lettre qui porte un carré dans chaque proposition.',
    hint: 'Cherche la relation où la vitesse est multipliée par elle-même.',
  },
  {
    question: 'Choisis l’unité de la vitesse v dans la relation Ec = ½ × m × v².',
    bon: 'le mètre par seconde (m/s)',
    faux: [
      ['le kilogramme (kg)', 'Le kilogramme est l’unité de la masse m.'],
      ['le joule (J)', 'Le joule est l’unité de l’énergie Ec.'],
    ],
    repere: 'dans Ec = ½ × m × v², la vitesse s’exprime en m/s.',
    demarche: 'Pense à ce que mesure v : une distance par seconde.',
    hint: 'Une vitesse se mesure en distance par durée.',
  },
  {
    question: 'Choisis l’unité de la masse m dans la relation Ec = ½ × m × v².',
    bon: 'le kilogramme (kg)',
    faux: [
      ['le mètre par seconde (m/s)', 'Le mètre par seconde est l’unité de la vitesse v.'],
      ['le joule (J)', 'Le joule est l’unité de l’énergie Ec.'],
    ],
    repere: 'le kilogramme est l’unité de masse du Système international.',
    demarche: 'Pense à la grandeur que mesure une balance.',
    hint: 'La masse se lit sur une balance.',
  },
  {
    question: 'Choisis ce que vaut l’énergie cinétique d’un objet immobile.',
    bon: 'zéro, car sa vitesse est nulle',
    faux: [
      ['sa masse en joules', 'La masse ne donne pas l’énergie cinétique : il faut aussi la vitesse.'],
      ['la plus grande valeur possible', 'Sans mouvement, il n’y a pas d’énergie cinétique.'],
    ],
    repere: 'dans Ec = ½ × m × v², une vitesse nulle donne une énergie cinétique nulle.',
    demarche: 'Remplace v par zéro dans la relation.',
    hint: 'Immobile veut dire que v vaut 0.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => qcm(rng, rng.pick(DECOUVRIR));

interface Couple {
  readonly couple: string;
  readonly rapide: string;
  readonly lent: string;
  readonly lourd: string;
  readonly leger: string;
}

const COUPLES: readonly Couple[] = [
  {
    couple: 'Deux cyclistes',
    rapide: 'Le cycliste le plus rapide',
    lent: 'Le cycliste le plus lent',
    lourd: 'Le cycliste le plus lourd',
    leger: 'Le cycliste le plus léger',
  },
  {
    couple: 'Deux camions',
    rapide: 'Le camion le plus rapide',
    lent: 'Le camion le plus lent',
    lourd: 'Le camion le plus lourd',
    leger: 'Le camion le plus léger',
  },
  {
    couple: 'Deux balles de tennis',
    rapide: 'La balle la plus rapide',
    lent: 'La balle la plus lente',
    lourd: 'La balle la plus lourde',
    leger: 'La balle la plus légère',
  },
  {
    couple: 'Deux trottinettes',
    rapide: 'La trottinette la plus rapide',
    lent: 'La trottinette la plus lente',
    lourd: 'La trottinette la plus lourde',
    leger: 'La trottinette la plus légère',
  },
];

/** Comparer deux objets : même masse (vitesses différentes) ou même vitesse (masses différentes). */
const niveau2Comparer = (rng: Rng): QuestionDraft => {
  const c = rng.pick(COUPLES);
  const parVitesse = rng.int(0, 1) === 0;
  const a = rng.pick([2, 3, 4, 5]);
  const b = a + rng.pick([2, 3, 4]);
  const donnee = parVitesse
    ? `${c.couple} ont la même masse. L’un roule à ${a} m/s, l’autre à ${b} m/s.`
    : `${c.couple} vont à la même vitesse. L’un a une masse de ${a * 10} kg, l’autre de ${b * 10} kg.`;
  const bon = `${parVitesse ? c.rapide : c.lourd} a la plus grande énergie cinétique.`;
  const faux: [string, string][] = parVitesse
    ? [
        [
          `${c.lent} a la plus grande énergie cinétique.`,
          'Plus la vitesse est grande, plus l’énergie cinétique est grande.',
        ],
        [
          'Les deux ont la même énergie cinétique.',
          'La masse est la même, mais pas la vitesse : l’énergie cinétique dépend aussi de la vitesse.',
        ],
      ]
    : [
        [
          `${c.leger} a la plus grande énergie cinétique.`,
          'À vitesse égale, plus la masse est grande, plus l’énergie cinétique est grande.',
        ],
        [
          'Les deux ont la même énergie cinétique.',
          'La vitesse est la même, mais pas la masse : l’énergie cinétique dépend aussi de la masse.',
        ],
      ];
  return qcm(
    rng,
    {
      question: `${donnee} Choisis la phrase juste.`,
      bon,
      faux,
      repere: 'l’énergie cinétique grandit avec la masse et avec la vitesse.',
      demarche: 'Repère la grandeur qui change entre les deux objets, la masse ou la vitesse.',
      hint: 'Dans Ec = ½ × m × v², regarde laquelle des deux grandeurs change.',
    },
    45,
  );
};

const niveau2Valeur = (rng: Rng): QuestionDraft => {
  const v = rng.pick([20, 45, 60, 150, 800]);
  return qcm(
    rng,
    {
      question: 'Choisis la valeur qui peut être celle d’une énergie cinétique.',
      bon: `${v} J`,
      faux: [
        [`${v} kg`, 'Le kilogramme est l’unité d’une masse.'],
        [`${v} m/s`, 'Le mètre par seconde est l’unité d’une vitesse.'],
        [`${v} W`, 'Le watt est l’unité d’une puissance, pas d’une énergie.'],
      ],
      repere: 'une énergie, donc une énergie cinétique, s’exprime en joules.',
      demarche: 'Regarde l’unité de chaque proposition, pas le nombre.',
      hint: 'Cherche l’unité de l’énergie.',
    },
    30,
  );
};

const niveau2Association = (rng: Rng): QuestionDraft => ({
  prompt: 'Associe chaque grandeur de la relation Ec = ½ × m × v² à son unité.',
  answer: association(rng, [
    ['l’énergie cinétique Ec', 'le joule (J)'],
    ['la masse m', 'le kilogramme (kg)'],
    ['la vitesse v', 'le mètre par seconde (m/s)'],
  ]),
  hint: 'Pense à ce que mesure chaque grandeur : une énergie, une masse, une vitesse.',
  steps: [
    'Repère les trois grandeurs de la relation : Ec, m et v.',
    'Rappelle-toi : une énergie se mesure en joules, une masse en kilogrammes.',
    'Conclus : **Ec en J ; m en kg ; v en m/s**.',
  ],
  targetSeconds: 45,
});

const niveau2 = (rng: Rng): QuestionDraft =>
  [niveau2Comparer, niveau2Valeur, niveau2Association][rng.int(0, 2)]?.(rng) ?? niveau2Comparer(rng);

interface Mobile {
  readonly phrase: string;
  /** Sujet pluriel (« … et son … ») : « ont », « se déplacent ». */
  readonly pluriel?: true;
  readonly masses: readonly Rational[];
  /** Vitesses en m/s. */
  readonly vitesses: readonly number[];
}

const MOBILES_CALCUL: readonly Mobile[] = [
  { phrase: 'Un cycliste et son vélo', pluriel: true, masses: [r(60), r(70), r(80)], vitesses: [4, 5, 6, 8] },
  { phrase: 'Un chariot de supermarché plein', masses: [r(20), r(30), r(40)], vitesses: [2, 3, 4] },
  { phrase: 'Une moto et son pilote', pluriel: true, masses: [r(200), r(250)], vitesses: [10, 15, 20] },
  { phrase: 'Un ballon de football', masses: [dec(4, 1), dec(5, 1)], vitesses: [10, 20] },
  { phrase: 'Une boule de pétanque', masses: [dec(7, 1), dec(8, 1)], vitesses: [5, 8, 10] },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(MOBILES_CALCUL);
  const m = rng.pick(o.masses);
  const v = rng.pick(o.vitesses);
  const ec = cinetique(m, v);
  return {
    prompt: `${o.phrase} ${o.pluriel ? 'ont une masse totale' : 'a une masse'} de ${fmt(m)} kg et ${o.pluriel ? 'se déplacent' : 'se déplace'} à ${v} m/s. Calcule l’énergie cinétique, en J.`,
    answer: num(ec, 'J'),
    traps: traps(ec, [
      [mul(m, r(v * v)), 'Tu as oublié le ½ : l’énergie cinétique vaut la moitié de m × v².'],
      [div(mul(m, r(v)), r(2)), 'La vitesse doit être mise au carré : v² = v × v.'],
      [mul(m, r(v)), 'Il manque le ½ et le carré de la vitesse.'],
    ]),
    hint: 'Écris la relation Ec = ½ × m × v², puis remplace m et v par leurs valeurs.',
    steps: [
      'Repère la masse m en kg et la vitesse v en m/s dans l’énoncé.',
      `Calcule le carré de la vitesse : ${v}² = ${v} × ${v} = ${v * v}.`,
      `Remplace : Ec = ½ × ${fmt(m)} × ${v * v} = **${fmt(ec)} J**.`,
    ],
    targetSeconds: 60,
  };
};

const VEHICULES = [
  { phrase: 'Un scooter et son conducteur', ont: 'ont', roulent: 'roulent', masses: [140, 160, 180, 200] },
  { phrase: 'Un cycliste et son vélo', ont: 'ont', roulent: 'roulent', masses: [60, 70, 80, 90] },
  { phrase: 'Un petit camion de livraison', ont: 'a', roulent: 'roule', masses: [1000, 1500, 2000] },
] as const;

/** Vitesse en km/h : 1 m/s = 3,6 km/h, donnée dans l’énoncé. */
const niveau4Kmh = (rng: Rng): QuestionDraft => {
  const o = rng.pick(VEHICULES);
  const m = rng.pick(o.masses);
  const kmh = rng.pick([18, 36, 54, 72]);
  const v = (kmh * 5) / 18;
  const ec = cinetique(r(m), v);
  return {
    prompt: `${o.phrase} ${o.ont} une masse de ${m} kg et ${o.roulent} à ${kmh} km/h (1 m/s = 3,6 km/h). Calcule l’énergie cinétique, en J.`,
    answer: num(ec, 'J'),
    traps: traps(ec, [
      [cinetique(r(m), kmh), 'Tu as utilisé des km/h. Convertis d’abord la vitesse en m/s.'],
      [mul(r(m), r(v * v)), 'Tu as oublié le ½ dans la relation.'],
      [div(mul(r(m), r(v)), r(2)), 'La vitesse doit être mise au carré.'],
    ]),
    hint: 'La relation demande une vitesse en m/s : convertis avant de calculer.',
    steps: [
      `Convertis la vitesse : ${kmh} km/h ÷ 3,6 = ${v} m/s.`,
      'Écris la relation : Ec = ½ × m × v².',
      `Remplace : Ec = ½ × ${m} × ${v}² = **${fmt(ec)} J**.`,
    ],
    targetSeconds: 75,
  };
};

const PETITS = [
  { phrase: 'Un ballon de handball', grammes: [300, 400, 500] },
  { phrase: 'Une balle de tennis', grammes: [60, 100, 200] },
  { phrase: 'Une pomme lancée', grammes: [200, 300, 400] },
] as const;

/** Masse en grammes : la convertir en kilogrammes avant de calculer. */
const niveau4Grammes = (rng: Rng): QuestionDraft => {
  const o = rng.pick(PETITS);
  const g = rng.pick(o.grammes);
  const v = rng.pick([4, 6, 10, 20]);
  const kg = r(g, 1000);
  const ec = cinetique(kg, v);
  return {
    prompt: `${o.phrase} a une masse de ${g} g et se déplace à ${v} m/s. Calcule son énergie cinétique, en J.`,
    answer: num(ec, 'J'),
    traps: traps(ec, [
      [cinetique(r(g), v), 'Tu as gardé la masse en grammes. Convertis-la d’abord en kilogrammes.'],
      [mul(kg, r(v * v)), 'Tu as oublié le ½ dans la relation.'],
      [div(mul(kg, r(v)), r(2)), 'La vitesse doit être mise au carré.'],
    ]),
    hint: 'La masse doit être en kilogrammes : 1 kg = 1 000 g.',
    steps: [
      `Convertis la masse : ${g} g = ${fmt(kg)} kg.`,
      'Écris la relation : Ec = ½ × m × v².',
      `Remplace : Ec = ½ × ${fmt(kg)} × ${v}² = **${fmt(ec)} J**.`,
    ],
    targetSeconds: 75,
  };
};

/** Effet d’un changement de vitesse (et de masse) sur l’énergie cinétique. */
const niveau4Facteur = (rng: Rng): QuestionDraft => {
  const k = rng.pick([2, 3, 4]);
  const avecMasse = rng.int(0, 1) === 0;
  const a = rng.pick([2, 3]);
  const facteur = avecMasse ? a * k * k : k * k;
  const changement = avecMasse
    ? `La masse d’un mobile est multipliée par ${a} et sa vitesse est multipliée par ${k}.`
    : `La vitesse d’un mobile est multipliée par ${k}, sa masse ne change pas.`;
  return {
    prompt: `${changement} Par quel nombre son énergie cinétique est-elle multipliée ?`,
    answer: num(facteur),
    traps: traps(r(facteur), [
      [avecMasse ? a * k : k, 'Tu as oublié que la vitesse est au carré : multiplier v par k multiplie v² par k × k.'],
      [
        avecMasse ? a + k * k : 2 * k,
        'On multiplie les effets : la masse agit par un facteur, la vitesse par son carré.',
      ],
    ]),
    hint: 'Dans Ec = ½ × m × v², la masse est seule, la vitesse est au carré.',
    steps: [
      avecMasse
        ? `Repère les facteurs : m est multipliée par ${a} et v par ${k}.`
        : `Repère le facteur : v est multipliée par ${k}.`,
      `Calcule l’effet sur v² : (${k} × v)² = ${k * k} × v².`,
      avecMasse
        ? `Multiplie les effets : ${a} × ${k * k} = **${facteur}**.`
        : `Conclus : l’énergie cinétique est multipliée par **${facteur}**.`,
    ],
    targetSeconds: 60,
  };
};

/** Retrouver la masse à partir de l’énergie cinétique et de la vitesse. */
const niveau4Masse = (rng: Rng): QuestionDraft => {
  const v = rng.pick([2, 4, 5, 10]);
  const m = rng.pick([2, 4, 5, 10, 20]);
  const ec = cinetique(r(m), v);
  return {
    prompt: `Un mobile se déplace à ${v} m/s et son énergie cinétique vaut ${fmt(ec)} J. Calcule sa masse, en kg.`,
    answer: num(m, 'kg'),
    traps: traps(r(m), [
      [div(ec, r(v * v)), 'Tu as oublié le facteur 2 : m = 2 × Ec ÷ v².'],
      [div(mul(ec, r(2)), r(v)), 'La vitesse doit être mise au carré : on divise par v².'],
    ]),
    hint: 'Dans Ec = ½ × m × v², cherche le nombre qui, multiplié par ½ et par v², donne Ec.',
    steps: [
      `Calcule le carré de la vitesse : ${v}² = ${v * v}.`,
      `Déduis la masse : m = 2 × Ec ÷ v² = 2 × ${fmt(ec)} ÷ ${v * v}.`,
      `Conclus : m = **${m} kg**.`,
    ],
    targetSeconds: 75,
  };
};

const niveau4 = (rng: Rng): QuestionDraft =>
  [niveau4Kmh, niveau4Grammes, niveau4Facteur, niveau4Masse][rng.int(0, 3)]?.(rng) ?? niveau4Kmh(rng);

const CONTEXTES5 = [
  { sujet: 'Un scooter et son conducteur', ont: 'ont', roulent: 'Ils roulent', masses: [140, 160, 180, 200] },
  { sujet: 'Une voiture électrique', ont: 'a', roulent: 'Elle roule', masses: [1000, 1200] },
  { sujet: 'Un cycliste et son vélo', ont: 'ont', roulent: 'Ils roulent', masses: [70, 80, 90] },
] as const;

/** Format brevet : document, deux vitesses (la seconde est le double de la première), conversion et comparaison. */
const niveau5 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CONTEXTES5);
  const m = rng.pick(c.masses);
  const kmh1 = rng.pick([18, 36]);
  const kmh2 = kmh1 * 2;
  const v1 = (kmh1 * 5) / 18;
  const v2 = (kmh2 * 5) / 18;
  const ec1 = cinetique(r(m), v1);
  const ec2 = cinetique(r(m), v2);
  return {
    prompt: 'Lis le document. Complète les phrases avec des nombres.',
    figure: {
      kind: 'document',
      title: 'Un trajet à deux vitesses',
      lines: [
        `${c.sujet} ${c.ont} une masse totale de ${m} kg.`,
        `${c.roulent} d’abord à ${kmh1} km/h, puis à ${kmh2} km/h.`,
        'Pour convertir : 1 m/s = 3,6 km/h. Énergie cinétique : Ec = ½ × m × v².',
      ],
    },
    answer: {
      kind: 'cloze',
      parts: [
        `À ${kmh1} km/h, l’énergie cinétique vaut `,
        ` J. À ${kmh2} km/h, elle vaut `,
        ' J. Elle est multipliée par ',
        '.',
      ],
      blanks: [
        { mode: 'text', accepted: ecrituresNombre(ec1, 'J') },
        { mode: 'text', accepted: ecrituresNombre(ec2, 'J') },
        { mode: 'text', accepted: ['4'] },
      ],
    },
    hint: 'Convertis chaque vitesse en m/s avant d’utiliser la relation. Compare ensuite les deux résultats.',
    steps: [
      `Convertis les vitesses : ${kmh1} km/h = ${v1} m/s et ${kmh2} km/h = ${v2} m/s.`,
      `Calcule chaque énergie : ½ × ${m} × ${v1}² = ${fmt(ec1)} J, puis ½ × ${m} × ${v2}² = ${fmt(ec2)} J.`,
      'Divise le second résultat par le premier : la vitesse double, l’énergie est multipliée par **4**.',
    ],
    targetSeconds: 130,
  };
};

export const energieCinetique: Skill = {
  id: 'p3-energie-cinetique',
  title: 'L’énergie cinétique : Ec = ½ × m × v²',
  levels: 5,
  version: 1,
  advice: 'calculatrice',
  sens: [
    {
      type: 'savais-tu',
      text: 'L’énergie cinétique est celle que peut fournir un corps en mouvement, du fait même de ce mouvement.',
      ...citationEnergie3e('cinetique-definition'),
    },
    {
      type: 'usage',
      text: 'Le programme te fait calculer l’énergie cinétique avec la relation Ec = ½ × m × v².',
      ...citationEnergie3e('cinetique-relation'),
    },
  ],
  lesson: {
    memo: [
      'L’**énergie cinétique** est l’énergie d’un objet en mouvement ; elle s’exprime en **joules** (J).',
      'Ec = ½ × m × v², avec m la masse en kg et v la vitesse en m/s ; pour 2 kg à 3 m/s, Ec = ½ × 2 × 9 = 9 J.',
      'La vitesse est au carré : si elle double, l’énergie cinétique est multipliée par 4.',
    ],
    ...referencesEnergie3e(
      'cinetique',
      'cinetique-relation',
      'cinetique-definition',
      'unite-energie',
      'joule',
      'unite-masse-si',
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
