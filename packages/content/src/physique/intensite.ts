import { choice, num, traps } from '../build.ts';
import { fmt, r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association, saisie } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { referencesElectricite, sensElectricite } from './donnees-electricite.ts';

// ——— L'intensité du courant (4e) ———

const DIPOLES = ['la lampe', 'le moteur', 'la résistance', 'la sonnette'] as const;

const niveau1 = (rng: Rng): QuestionDraft => {
  const cas = rng.pick([
    {
      question: 'Avec quel appareil mesure-t-on l’intensité d’un courant électrique ?',
      bon: 'Un ampèremètre',
      etapes: [
        'Repère la grandeur demandée : l’intensité du courant.',
        'Cherche l’appareil dont le nom rappelle l’unité, l’ampère.',
      ],
      faux: [
        ['Un voltmètre', 'Le voltmètre mesure une tension.'],
        ['Un thermomètre', 'Le thermomètre mesure une température.'],
      ],
    },
    {
      question: 'Quelle est l’unité de l’intensité du courant électrique ?',
      bon: 'L’ampère (A)',
      etapes: [
        'Repère la grandeur demandée : l’intensité du courant.',
        'Pense au nom de l’ampèremètre, qui contient celui de l’unité.',
      ],
      faux: [
        ['Le volt (V)', 'Le volt est l’unité de la tension.'],
        ['La seconde (s)', 'La seconde est une unité de durée.'],
      ],
    },
    {
      question: 'Comment branche-t-on un ampèremètre pour mesurer l’intensité qui traverse un moteur ?',
      bon: 'En série avec le moteur',
      etapes: [
        'Regarde ce qu’on mesure : le courant qui traverse le moteur.',
        'Place donc l’appareil sur le même chemin, à la suite du moteur.',
      ],
      faux: [
        ['En dérivation aux bornes du moteur', 'En dérivation, c’est le branchement du voltmètre.'],
        ['Sans le relier au circuit', 'Le courant à mesurer doit traverser l’appareil.'],
      ],
    },
    {
      question: 'Quel est le symbole de l’ampère ?',
      bon: 'A',
      etapes: [
        'Repère le mot : l’ampère est l’unité de l’intensité.',
        'Prends la première lettre de ce mot, en majuscule.',
      ],
      faux: [
        ['V', 'V est le symbole du volt.'],
        ['Ω', 'Ω est le symbole de l’ohm.'],
      ],
    },
    {
      question: 'Que mesure un ampèremètre ?',
      bon: 'Une intensité',
      etapes: ['Lis le début du nom de l’appareil : « ampère ».', 'Cherche la grandeur qui s’exprime en ampères.'],
      faux: [
        ['Une tension', 'La tension se mesure avec un voltmètre.'],
        ['Une résistance', 'La résistance s’exprime en ohms.'],
      ],
    },
    {
      question: 'Un court-circuit se produit. Que fait l’intensité du courant ?',
      bon: 'Elle augmente',
      indice: 'Pense à ce qui arrive aux fils pendant un court-circuit.',
      etapes: [
        'Rappelle-toi qu’un court-circuit fait chauffer dangereusement les fils.',
        'Cherche comment varie le courant qui provoque cet échauffement.',
      ],
      faux: [
        ['Elle diminue', 'Les fils chauffent parce que le courant devient plus fort.'],
        ['Elle devient nulle', 'Le courant passe toujours, et il devient même très fort.'],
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
      'Pense au nom de la grandeur, de son unité et de son appareil de mesure.',
    steps: [...cas.etapes, `Retiens la réponse : **${cas.bon}**.`],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const d = rng.pick(DIPOLES);
  const trois = [
    ['Ampère (A)', 'Unité de l’intensité'],
    ['Ampèremètre', `Appareil placé en série avec ${d}`],
    ['Voltmètre', `Appareil placé en dérivation aux bornes de ${d}`],
  ] as const;
  return {
    prompt: `On étudie ${d} dans un circuit. Associe chaque mot à sa description.`,
    answer: association(rng, trois),
    hint: 'Un appareil mesure le courant qui le traverse, l’autre compare deux points.',
    steps: [
      'Repère l’unité : l’ampère sert à exprimer l’intensité.',
      `Place l’ampèremètre à la suite de ${d}, sur le même chemin.`,
      `Place le voltmètre entre les deux bornes de ${d}.`,
      `Vérifie les paires : **${trois.map(([a, b]) => `${a} → ${b.toLowerCase()}`).join(' ; ')}**.`,
    ],
    targetSeconds: 50,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const d = rng.pick(DIPOLES);
  if (rng.int(0, 1) === 0) {
    return {
      prompt: `On veut mesurer l’intensité du courant qui traverse ${d}. Complète le protocole.`,
      answer: {
        kind: 'cloze',
        parts: [
          'On branche un ampèremètre en ',
          '. Pour une valeur positive, le courant entre par la borne ',
          ' et sort par la borne COM.',
        ],
        blanks: [
          { mode: 'text', accepted: ['série', 'serie'] },
          { mode: 'list', options: ['V', 'A', 'Ω'], correct: 1 },
        ],
      },
      hint: 'Le courant doit traverser l’appareil ; la borne porte le symbole de l’unité mesurée.',
      steps: [
        `Pense au courant qui passe dans ${d} : il doit aussi traverser l’ampèremètre.`,
        'Cherche la borne qui porte le symbole de l’ampère.',
        'Complète le protocole : en **série**, entrée par la borne **A**.',
      ],
      targetSeconds: 60,
    };
  }
  const i = rng.int(2, 90) * 10;
  const { answer, traps: t } = saisie(
    [
      'intensité',
      'l’intensité',
      'intensite',
      'intensité électrique',
      'l’intensité électrique',
      'intensité du courant',
      'l’intensité du courant',
      'intensité du courant électrique',
      'l’intensité du courant électrique',
    ],
    [
      ['tension', 'La tension se mesure en volts, avec un voltmètre.'],
      ['résistance', 'La résistance s’exprime en ohms.'],
    ],
  );
  return {
    prompt: `Un appareil placé en série avec ${d} affiche ${i} mA. Quelle grandeur électrique mesure-t-il ? Écris son nom.`,
    answer,
    traps: t,
    hint: 'Regarde le symbole de l’unité et la place de l’appareil.',
    steps: [
      'Lis l’unité affichée : mA veut dire milliampère.',
      'Cherche la grandeur qui s’exprime en ampères.',
      'Retiens son nom : l’**intensité** du courant.',
    ],
    targetSeconds: 40,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const ma = rng.int(1, 99) * 10 + rng.pick([0, 5]);
    const versA = rng.int(0, 1) === 0;
    const amperes = r(ma, 1000);
    const valeur = versA ? amperes : r(ma);
    return {
      prompt: versA
        ? `Un ampèremètre affiche ${ma} mA. Exprime cette intensité en ampères.`
        : `Une intensité vaut ${fmt(amperes)} A. Exprime-la en milliampères.`,
      answer: num(valeur, versA ? 'A' : 'mA'),
      traps: traps(
        valeur,
        versA
          ? [
              [r(ma, 100), '« milli » veut dire un millième : on divise par 1 000, pas par 100.'],
              [r(ma * 1000), 'Le milliampère est plus petit que l’ampère : le nombre d’ampères est plus petit.'],
            ]
          : [
              [r(ma, 10), '« milli » veut dire un millième : on multiplie par 1 000, pas par 100.'],
              [r(ma, 1_000_000), 'Le milliampère est plus petit que l’ampère : il en faut davantage.'],
            ],
      ),
      hint: 'Le préfixe « milli » désigne le millième de l’unité.',
      steps: [
        'Retiens l’égalité : 1 A = 1 000 mA.',
        versA
          ? 'Divise par 1 000, car l’ampère est plus grand.'
          : 'Multiplie par 1 000, car le milliampère est plus petit.',
        versA
          ? `Écris le résultat : ${ma} ÷ 1 000 = **${fmt(amperes)} A**.`
          : `Écris le résultat : ${fmt(amperes)} × 1 000 = **${ma} mA**.`,
      ],
      targetSeconds: 60,
    };
  }
  const paires = [
    ['Intensité', 'Se mesure en ampères'],
    ['Tension', 'Se mesure en volts'],
    ['Ampèremètre en série', 'Le courant à mesurer le traverse'],
    ['Court-circuit', 'L’intensité augmente et les conducteurs chauffent dangereusement'],
    ['Circuit ouvert', 'Une interruption empêche le courant de passer'],
  ] as const;
  return {
    prompt: 'Associe chacun des cinq éléments à ce qui le caractérise.',
    answer: association(rng, paires),
    hint: 'Sépare les grandeurs, l’appareil et les deux états anormaux ou coupés du circuit.',
    steps: [
      'Associe d’abord chaque grandeur à son unité.',
      'Repère ensuite l’appareil, puis les deux cas de circuit : court-circuit et circuit ouvert.',
      'Vérifie les grandeurs et l’appareil : **intensité → ampères ; tension → volts ; ampèremètre → traversé par le courant**.',
      'Termine avec les circuits : **court-circuit → fils qui chauffent ; circuit ouvert → courant coupé**.',
    ],
    targetSeconds: 80,
  };
};

const APPAREILS = ['le moteur', 'le ruban de DEL', 'la sonnette', 'le ventilateur'] as const;

const niveau5 = (rng: Rng): QuestionDraft => {
  // Limite en ampères, mesures en milliampères : un seul appareil dépasse la limite.
  const limite = rng.pick([200, 500, 800]);
  const trois = rng.shuffle(APPAREILS).slice(0, 3);
  const coupable = rng.int(0, 2);
  const mesures = trois.map((_, i) => (i === coupable ? limite + rng.int(1, 9) * 10 : limite - rng.int(1, 9) * 10));
  const nom = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
  const bon = nom(trois[coupable] ?? '');
  const { answer, traps: t } = choice(
    rng,
    bon,
    [
      ...trois.flatMap((a, i) =>
        i === coupable ? [] : [{ label: nom(a), why: `${mesures[i]} mA est inférieur à la limite de ${limite} mA.` }],
      ),
      { label: 'Aucun des trois', why: `Convertie, la limite vaut ${limite} mA : l’une des mesures la dépasse.` },
    ],
    true,
  );
  return {
    prompt: 'Lis le document. Pour quel appareil le fil prévu n’est-il pas adapté ?',
    figure: {
      kind: 'document',
      title: 'Montage d’essai (situation inventée)',
      lines: [
        `Le fil utilisé ne doit pas être parcouru par une intensité supérieure à ${fmt(r(limite, 1000))} A.`,
        'Chaque appareil est essayé seul, avec ce fil et un ampèremètre en série.',
        ...trois.map((a, i) => `Avec ${a}, l’ampèremètre affiche ${mesures[i]} mA.`),
      ],
    },
    answer,
    traps: t,
    hint: 'Écris la limite et les mesures dans la même unité avant de comparer.',
    steps: [
      `Convertis la limite : ${fmt(r(limite, 1000))} A, c’est ${limite} mA.`,
      'Compare chaque mesure à cette limite, pour protéger le fil.',
      `Choisis le seul appareil au-dessus de la limite : **${bon}**.`,
    ],
    targetSeconds: 100,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const intensiteNotion: Skill = {
  id: 'p4-intensite',
  title: 'L’intensité du courant',
  levels: 5,
  version: 2,
  sens: [
    sensElectricite(
      'usage',
      'Pour la sécurité, le courant dans un fil électrique ne doit pas dépasser une intensité fixée.',
      'limite-fil',
    ),
  ],
  lesson: {
    memo: [
      'L’**intensité du courant** I se mesure en **ampères** (A), par exemple 250 mA = 0,25 A.',
      'Branche l’**ampèremètre** **en série** : le courant entre par la borne A et sort par COM.',
      'Un **court-circuit** fait augmenter dangereusement cette intensité.',
    ],
    ...referencesElectricite(
      'intensite',
      'ampere',
      'amperemetre',
      'amperemetre-serie',
      'amperemetre-bornes',
      'voltmetre-derivation',
      'milli',
      'limite-fil',
      'court-circuit',
      'securite',
      'circuit-ouvert',
    ),
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
