import { choice, num, traps } from '../build.ts';
import { fmt, r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { referencesElectricite, sensElectricite } from './donnees-electricite.ts';

// ——— La loi d'Ohm (4e) ———

const niveau1 = (rng: Rng): QuestionDraft => {
  const cas = rng.pick([
    {
      question: 'Pour un conducteur ohmique, quelle relation est la loi d’Ohm ?',
      bon: 'U = R × I',
      etapes: [
        'Retiens que la tension est proportionnelle à l’intensité.',
        'Cherche l’écriture où la résistance R multiplie l’intensité I.',
      ],
      faux: [
        ['U = R + I', 'La tension s’obtient en multipliant R par I, pas en les additionnant.'],
        ['U = R − I', 'La tension s’obtient en multipliant R par I, pas en les soustrayant.'],
      ],
    },
    {
      question: 'Quelle est l’unité de la résistance électrique ?',
      bon: 'L’ohm (Ω)',
      etapes: ['Repère la grandeur demandée : la résistance R.', 'Écarte les unités de la tension et de l’intensité.'],
      faux: [
        ['L’ampère (A)', 'L’ampère est l’unité de l’intensité.'],
        ['Le volt (V)', 'Le volt est l’unité de la tension.'],
      ],
    },
    {
      question:
        'Dans un circuit en série, on garde le même générateur et on remplace la résistance par une plus grande. Que fait l’intensité ?',
      bon: 'Elle diminue',
      etapes: [
        'Rappelle-toi que la résistance s’oppose au passage du courant.',
        'Imagine un obstacle plus fort sur le chemin du courant.',
      ],
      faux: [
        ['Elle augmente', 'Une plus grande résistance s’oppose davantage au passage du courant.'],
        ['Elle ne change pas', 'La résistance a un effet sur l’intensité.'],
      ],
    },
    {
      question: 'Quel est le symbole de l’ohm ?',
      bon: 'Ω',
      etapes: ['Repère le mot : l’ohm est l’unité de la résistance.', 'Cherche la lettre grecque qui le représente.'],
      faux: [
        ['V', 'V est le symbole du volt.'],
        ['A', 'A est le symbole de l’ampère.'],
      ],
    },
    {
      question: 'Que traduit la résistance d’un dipôle ?',
      bon: 'Son opposition au passage du courant',
      indice: 'Imagine un passage étroit sur le chemin du courant.',
      etapes: ['Pense au sens courant du mot « résister ».', 'Applique ce sens au courant qui traverse le dipôle.'],
      faux: [
        ['La tension fournie par la pile', 'Cette tension se mesure en volts ; elle ne décrit pas le dipôle.'],
        ['La durée de fonctionnement', 'Une durée se mesure en secondes, pas en ohms.'],
      ],
    },
    {
      question: 'Quel dipôle vérifie la loi d’Ohm ?',
      bon: 'Un conducteur ohmique',
      etapes: [
        'Regarde le nom de la loi : elle porte celui d’une unité.',
        'Cherche le dipôle dont le nom vient de cette unité.',
      ],
      faux: [
        ['Un générateur', 'Le générateur fournit la tension ; la loi d’Ohm porte sur un autre dipôle.'],
        ['Un interrupteur ouvert', 'Aucun courant ne traverse un interrupteur ouvert.'],
      ],
    },
  ] as const);
  const { answer, traps: t } = choice(
    rng,
    cas.bon,
    cas.faux.map(([label, why]) => ({ label, why })),
  );
  return {
    prompt: cas.question,
    answer,
    traps: t,
    hint:
      ('indice' in cas ? cas.indice : undefined) ??
      'La résistance s’oppose au passage du courant et relie la tension à l’intensité.',
    steps: [...cas.etapes, `Retiens la réponse : **${cas.bon}**.`],
    targetSeconds: 30,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires = [
      ['U (tension)', 'volt (V)'],
      ['I (intensité)', 'ampère (A)'],
      ['R (résistance)', 'ohm (Ω)'],
    ] as const;
    return {
      prompt: 'Dans la loi d’Ohm U = R × I, associe chaque lettre à son unité.',
      answer: association(rng, paires),
      hint: 'Dis d’abord ce que désigne chaque lettre, puis pense à son appareil de mesure.',
      steps: [
        'Lis les lettres : U est la tension, I l’intensité, R la résistance.',
        'Associe à chaque grandeur l’unité de son appareil de mesure.',
        'Vérifie les paires : **U → volt ; I → ampère ; R → ohm**.',
      ],
      targetSeconds: 45,
    };
  }
  const cherche = rng.pick(['U', 'I', 'R'] as const);
  const bons = { U: 'U = R × I', I: 'I = U ÷ R', R: 'R = U ÷ I' } as const;
  const faux = {
    U: [
      ['U = R ÷ I', 'La tension s’obtient en multipliant R par I, pas en divisant.'],
      ['U = I ÷ R', 'Diviser I par R ne donne pas une tension : multiplie.'],
      ['U = R + I', 'On n’additionne pas des ohms et des ampères.'],
    ],
    I: [
      ['I = U × R', 'R multiplie déjà I : pour isoler I, divise U par R.'],
      ['I = R ÷ U', 'Le quotient est à l’envers : c’est U qu’on divise par R.'],
      ['I = U − R', 'On ne soustrait pas des ohms à des volts.'],
    ],
    R: [
      ['R = U × I', 'I multiplie déjà R : pour isoler R, divise U par I.'],
      ['R = I ÷ U', 'Le quotient est à l’envers : c’est U qu’on divise par I.'],
      ['R = U − I', 'On ne soustrait pas des ampères à des volts.'],
    ],
  } as const;
  const nom = { U: 'la tension U', I: 'l’intensité I', R: 'la résistance R' }[cherche];
  const { answer, traps: t } = choice(
    rng,
    bons[cherche],
    faux[cherche].map(([label, why]) => ({ label, why })),
  );
  return {
    prompt: `Pour un conducteur ohmique, quelle écriture permet de calculer ${nom} ?`,
    answer,
    traps: t,
    hint: 'Pars de la relation entre U, R et I et cherche à laisser la grandeur seule.',
    steps: [
      'Pars de la loi d’Ohm : U = R × I.',
      {
        U: 'Regarde la tension : elle est déjà seule d’un côté.',
        I: 'Divise les deux côtés par R pour laisser I seul.',
        R: 'Divise les deux côtés par I pour laisser R seul.',
      }[cherche],
      `Retiens l’écriture : **${bons[cherche]}**.`,
    ],
    targetSeconds: 45,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const res = rng.pick([5, 10, 15, 20, 25, 50]);
  const i = rng.int(2, 9);
  const u = res * i;
  if (rng.int(0, 1) === 0) {
    return {
      prompt: `Un conducteur ohmique de résistance ${res} Ω est traversé par un courant de ${i} A. Quelle est la tension à ses bornes, en V ?`,
      answer: num(u, 'V'),
      traps: traps(r(u), [
        [res + i, 'U = R × I : on multiplie, on n’additionne pas.'],
        [r(res, i), 'On ne divise pas la résistance par l’intensité pour trouver U.'],
      ]),
      hint: 'Écris la loi d’Ohm, puis remplace chaque lettre par sa valeur.',
      steps: [
        'Écris la loi d’Ohm : U = R × I.',
        `Remplace les lettres : R = ${res} Ω et I = ${i} A.`,
        `Multiplie : U = ${res} × ${i} = **${u} V**.`,
      ],
      targetSeconds: 50,
    };
  }
  return {
    prompt: `On applique ${u} V aux bornes d’un conducteur ohmique de ${res} Ω. Quelle est l’intensité du courant qui le traverse, en A ?`,
    answer: num(i, 'A'),
    traps: traps(r(i), [
      [u * res, 'Pour I, on divise la tension par la résistance : on ne multiplie pas.'],
      [r(res, u), 'I = U ÷ R, et non R ÷ U.'],
      [u - res, 'La loi d’Ohm ne soustrait pas les grandeurs.'],
    ]),
    hint: 'Pars de U = R × I et isole l’intensité.',
    steps: [
      'Écris la loi d’Ohm : U = R × I.',
      'Cherche l’intensité seule : divise la tension par la résistance, I = U ÷ R.',
      `Calcule : I = ${u} ÷ ${res} = **${i} A**.`,
    ],
    targetSeconds: 60,
  };
};

const RESISTANCES = [50, 100, 150, 200, 220, 330, 470] as const;

const niveau4 = (rng: Rng): QuestionDraft => {
  const res = rng.pick(RESISTANCES);
  const ma = rng.pick([10, 20, 30, 40, 50]);
  const u = r(res * ma, 1000);
  if (rng.int(0, 1) === 0) {
    return {
      prompt: `Aux bornes d’un conducteur ohmique, on mesure ${fmt(u)} V quand il est traversé par ${ma} mA. Quelle est sa résistance, en Ω ?`,
      answer: num(res, 'Ω'),
      traps: traps(r(res), [
        [r(res, 1000), 'Convertis les milliampères en ampères avant de diviser.'],
        [r(res * ma * ma, 1_000_000), 'R = U ÷ I : on divise, on ne multiplie pas.'],
        [r(1, res), 'R = U ÷ I, et non I ÷ U.'],
      ]),
      hint: 'Mets l’intensité dans l’unité de la loi d’Ohm, puis isole R.',
      steps: [
        `Convertis d’abord : ${ma} mA = ${fmt(r(ma, 1000))} A.`,
        'Cherche R seule dans la loi d’Ohm : écris R = U ÷ I.',
        `Calcule : R = ${fmt(u)} ÷ ${fmt(r(ma, 1000))} = **${res} Ω**.`,
      ],
      targetSeconds: 90,
    };
  }
  return {
    prompt: `Une tension de ${fmt(u)} V est appliquée à un conducteur ohmique de ${res} Ω. Quelle est l’intensité du courant, en mA ?`,
    answer: num(ma, 'mA'),
    traps: traps(r(ma), [
      [r(ma, 1000), 'Ce résultat est en ampères : la question demande des milliampères.'],
      [r(res * res * ma, 1000), 'I = U ÷ R : on divise, on ne multiplie pas.'],
      [r(ma, 10), '1 A = 1 000 mA.'],
    ]),
    hint: 'Calcule d’abord I en ampères, puis change d’unité.',
    steps: [
      'Cherche I seule dans la loi d’Ohm : écris I = U ÷ R.',
      `Calcule en ampères : I = ${fmt(u)} ÷ ${res} = ${fmt(r(ma, 1000))} A.`,
      `Convertis : ${fmt(r(ma, 1000))} A = **${ma} mA**.`,
    ],
    targetSeconds: 90,
  };
};

const NOMS = ['A', 'B', 'C'] as const;

const niveau5 = (rng: Rng): QuestionDraft => {
  const res = rng.pick([50, 100, 200] as const);
  const ma = rng.pick([20, 30, 40, 50]);
  if (rng.int(0, 1) === 0) {
    const lampe = rng.int(2, 5);
    const uR = r(res * ma, 1000);
    const pile = r(res * ma + lampe * 1000, 1000);
    return {
      prompt: 'Lis le document. Quelle est l’intensité du courant dans le circuit, en mA ?',
      figure: {
        kind: 'document',
        title: 'Montage en série (situation inventée)',
        lines: [
          'La pile, la lampe L et un conducteur ohmique D sont en série.',
          `Tension aux bornes de la pile : ${fmt(pile)} V.`,
          `Tension aux bornes de la lampe L : ${lampe} V.`,
          `Résistance de D : ${res} Ω.`,
        ],
      },
      answer: num(ma, 'mA'),
      traps: traps(r(ma), [
        [
          r(res * ma + lampe * 1000, res),
          'La tension aux bornes de D n’est pas celle de la pile : retire celle de la lampe.',
        ],
        [r(lampe * 1000, res), 'On applique la loi d’Ohm à D avec sa propre tension, pas celle de la lampe.'],
        [r(ma, 1000), 'Ce résultat est en ampères : la question demande des milliampères.'],
      ]),
      hint: 'Cherche d’abord la tension aux bornes de D grâce à la loi des tensions en série.',
      steps: [
        'Écris la loi des tensions en série : U pile = UL + UD.',
        `Soustrais pour trouver la tension de D : ${fmt(pile)} − ${lampe} = ${fmt(uR)} V.`,
        `Applique la loi d’Ohm : I = ${fmt(uR)} ÷ ${res} = ${fmt(r(ma, 1000))} A.`,
        `Convertis en milliampères : **${ma} mA**.`,
      ],
      targetSeconds: 150,
    };
  }
  const ohmique = rng.int(0, 2);
  const courants = [10, 20, 30];
  // Les dipôles non ohmiques : la tension n’est pas proportionnelle à l’intensité.
  const ecarts = rng.shuffle([
    [0, 1, 3],
    [2, 3, 3],
  ]);
  let k = 0;
  const lignes = NOMS.map((n, d) => {
    const ecart = d === ohmique ? [0, 0, 0] : (ecarts[k++] ?? [0, 1, 3]);
    const mesures = courants.map((c, j) => `${fmt(r(res * c + (ecart[j] ?? 0) * 500, 1000))} V pour ${c} mA`);
    return `Dipôle ${n} : ${mesures.join(' ; ')}.`;
  });
  const bon = `Le dipôle ${NOMS[ohmique]}`;
  const { answer, traps: t } = choice(
    rng,
    bon,
    [
      ...NOMS.flatMap((n, d) =>
        d === ohmique
          ? []
          : [{ label: `Le dipôle ${n}`, why: 'Pour ce dipôle, le quotient U ÷ I change d’une mesure à l’autre.' }],
      ),
      { label: 'Aucun des trois', why: `Pour le dipôle ${NOMS[ohmique]}, le quotient U ÷ I reste le même.` },
    ],
    true,
  );
  return {
    prompt: 'Lis les mesures. Quel dipôle se comporte comme un conducteur ohmique ?',
    figure: { kind: 'document', title: 'Mesures (situation inventée)', lines: lignes },
    answer,
    traps: t,
    hint: 'Vérifie si la tension est proportionnelle à l’intensité, mesure après mesure.',
    steps: [
      'Divise chaque tension par l’intensité de la même mesure.',
      'Cherche le dipôle dont ce quotient ne change jamais : sa tension est proportionnelle à l’intensité.',
      `Conclus : sa résistance vaut ${res} Ω, réponds **${bon}**.`,
    ],
    targetSeconds: 150,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const loiOhm: Skill = {
  id: 'p4-loi-ohm',
  title: 'La loi d’Ohm',
  levels: 5,
  version: 3,
  advice: 'brouillon',
  sens: [
    sensElectricite(
      'savais-tu',
      'Une résistance s’oppose au passage du courant, et cela produit un échauffement.',
      'resistance',
    ),
  ],
  lesson: {
    memo: [
      'La **résistance électrique** R, en **ohms** (Ω), mesure l’opposition au passage du courant.',
      'Un **conducteur ohmique** vérifie la loi d’Ohm U = R × I, avec U en volts et I en ampères.',
      'Exemple : 100 Ω et 0,02 A donnent U = 2 V.',
    ],
    ...referencesElectricite(
      'ohm-programme',
      'ohm-relation',
      'resistance',
      'ohm-unite',
      'ohm-bipm',
      'resistance-intensite',
      'loi-mailles',
      'milli',
    ),
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
