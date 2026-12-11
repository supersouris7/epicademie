import { num, traps } from '../build.ts';
import { div, fmt, r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { citationEnergie3e, referencesEnergie3e } from './donnees-energie-3e.ts';
import { ecrituresNombre } from './outils-energie.ts';
import { qcm, type Qcm } from './outils-gravitation.ts';

// ——— Énergie électrique : E = P × t (3e) ———

const DECOUVRIR: readonly Qcm[] = [
  {
    question: 'Choisis la relation entre l’énergie E, la puissance P et la durée t.',
    bon: 'E = P × t',
    faux: [
      ['E = P + t', 'L’énergie n’est pas une somme : elle est proportionnelle à la durée, on multiplie.'],
      ['E = P ÷ t', 'Plus l’appareil fonctionne longtemps, plus l’énergie augmente : on multiplie par t.'],
    ],
    repere: 'l’énergie consommée vaut E = P × t.',
    demarche: 'Pense à ce qui se passe quand on laisse un appareil allumé plus longtemps.',
    hint: 'L’énergie grandit quand la durée grandit.',
  },
  {
    question: 'Choisis l’unité de l’énergie électrique dans le Système international.',
    bon: 'le joule (J)',
    faux: [
      ['le watt (W)', 'Le watt est l’unité de la puissance, pas de l’énergie.'],
      ['le volt (V)', 'Le volt est l’unité de la tension.'],
    ],
    repere: 'l’unité de l’énergie est le joule, de symbole J.',
    demarche: 'Cherche l’unité réservée à l’énergie.',
    hint: 'Ce n’est ni l’unité d’une puissance, ni celle d’une tension.',
  },
  {
    question: 'Une lampe reste allumée plus longtemps. Choisis ce qui arrive à l’énergie électrique qu’elle consomme.',
    bon: 'Elle augmente.',
    faux: [
      ['Elle diminue.', 'E = P × t : si t augmente, E augmente aussi.'],
      ['Elle ne change pas.', 'La durée figure dans E = P × t : si elle change, l’énergie change.'],
    ],
    repere: 'dans E = P × t, l’énergie grandit avec la durée.',
    demarche: 'Regarde comment E dépend de t dans la relation.',
    hint: 'Allumer plus longtemps consomme plus.',
  },
  {
    question: 'Choisis l’unité de la durée t quand E s’exprime en joules et P en watts.',
    bon: 'la seconde (s)',
    faux: [
      ['l’heure (h)', 'Avec des joules et des watts, la durée doit être en secondes.'],
      ['la minute (min)', 'Avec des joules et des watts, la durée doit être en secondes.'],
    ],
    repere: 'un watt est un joule par seconde, donc la durée se compte en secondes.',
    demarche: 'Repère les unités imposées : joules pour E, watts pour P.',
    hint: 'L’unité de temps du Système international est la seconde.',
  },
  {
    question: 'Choisis ce que vaut une puissance de 1 W.',
    bon: 'Un joule par seconde',
    faux: [
      ['Un joule', 'Un joule est une énergie : il manque la durée.'],
      ['Une seconde par joule', 'Le sens est inversé : c’est des joules par seconde.'],
    ],
    repere: 'le watt correspond à une énergie de un joule par seconde.',
    demarche: 'Pense à la puissance : de l’énergie rapportée à une durée.',
    hint: 'Pense à l’unité de l’énergie et à l’unité de la durée.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => qcm(rng, rng.pick(DECOUVRIR));

const APPAREILS2 = ['Une lampe', 'Un ventilateur', 'Un chargeur', 'Un grille-pain'] as const;

/** Comparer l’énergie consommée : même puissance et durées différentes, ou l’inverse. */
const niveau2Comparer = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(APPAREILS2);
  const parDuree = rng.int(0, 1) === 0;
  const a = rng.pick([2, 3, 4]);
  const b = a + rng.pick([2, 3, 4]);
  const donnee = parDuree
    ? `Deux ${nom.toLowerCase().replace(/^une? /, '')}s ont la même puissance. L’un fonctionne ${a} h, l’autre ${b} h.`
    : `Deux appareils fonctionnent pendant la même durée. Leurs puissances sont de ${a * 10} W et de ${b * 10} W.`;
  const bon = parDuree
    ? 'Celui qui fonctionne le plus longtemps consomme le plus d’énergie.'
    : 'Celui qui a la plus grande puissance consomme le plus d’énergie.';
  return qcm(
    rng,
    {
      question: `${donnee} Choisis la phrase juste.`,
      bon,
      faux: [
        [
          parDuree
            ? 'Celui qui fonctionne le moins longtemps consomme le plus d’énergie.'
            : 'Celui qui a la plus petite puissance consomme le plus d’énergie.',
          'Dans E = P × t, l’énergie grandit avec P et avec t.',
        ],
        [
          'Les deux consomment la même énergie.',
          parDuree
            ? 'Les puissances sont égales, mais pas les durées : l’énergie dépend aussi de la durée.'
            : 'Les durées sont égales, mais pas les puissances : l’énergie dépend aussi de la puissance.',
        ],
      ],
      repere: 'l’énergie E = P × t grandit avec la puissance et avec la durée.',
      demarche: 'Repère la grandeur qui change entre les deux appareils : P ou t.',
      hint: 'Dans E = P × t, regarde laquelle des deux grandeurs change.',
    },
    45,
  );
};

const niveau2Valeur = (rng: Rng): QuestionDraft => {
  const v = rng.pick([60, 300, 900, 4500]);
  return qcm(
    rng,
    {
      question: 'Choisis la valeur qui peut être celle d’une énergie électrique.',
      bon: `${v} J`,
      faux: [
        [`${v} W`, 'Le watt est l’unité d’une puissance.'],
        [`${v} V`, 'Le volt est l’unité d’une tension.'],
        [`${v} s`, 'La seconde est l’unité d’une durée.'],
      ],
      repere: 'une énergie s’exprime en joules.',
      demarche: 'Regarde l’unité de chaque proposition, pas le nombre.',
      hint: 'Cherche l’unité de l’énergie.',
    },
    30,
  );
};

const niveau2Association = (rng: Rng): QuestionDraft => ({
  prompt: 'Associe chaque grandeur de la relation E = P × t à son unité.',
  answer: association(rng, [
    ['l’énergie E', 'le joule (J)'],
    ['la puissance P', 'le watt (W)'],
    ['la durée t', 'la seconde (s)'],
  ]),
  hint: 'Un watt est un joule par seconde : cela aide à retrouver l’unité de la durée.',
  steps: [
    'Repère les trois grandeurs de la relation : E, P et t.',
    'Rappelle-toi : l’énergie se mesure en joules et la puissance en watts.',
    'Conclus : **E en J ; P en W ; t en s**.',
  ],
  targetSeconds: 45,
});

const niveau2 = (rng: Rng): QuestionDraft =>
  [niveau2Comparer, niveau2Valeur, niveau2Association][rng.int(0, 2)]?.(rng) ?? niveau2Comparer(rng);

interface Appareil {
  readonly nom: string;
  readonly puissances: readonly number[];
  readonly durees: readonly number[];
}

const APPAREILS: readonly Appareil[] = [
  { nom: 'Une lampe de bureau', puissances: [10, 20, 40], durees: [10, 30, 60] },
  { nom: 'Un chargeur de téléphone', puissances: [5, 10, 20], durees: [20, 60, 100] },
  { nom: 'Un ventilateur', puissances: [30, 50, 60], durees: [10, 20, 30] },
  { nom: 'Un sèche-cheveux', puissances: [1000, 1500, 2000], durees: [10, 20, 30] },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const a = rng.pick(APPAREILS);
  const p = rng.pick(a.puissances);
  const t = rng.pick(a.durees);
  const e = p * t;
  return {
    prompt: `${a.nom} a une puissance de ${fmt(r(p))} W. L’appareil fonctionne pendant ${t} s. Calcule l’énergie électrique consommée, en J.`,
    answer: num(e, 'J'),
    traps: traps(r(e), [
      [p + t, 'On n’additionne pas : E = P × t, c’est un produit.'],
      [div(r(p), r(t)), 'On ne divise pas : E = P × t, c’est un produit.'],
    ]),
    hint: 'Écris la relation E = P × t, puis remplace P et t par leurs valeurs.',
    steps: [
      'Repère la puissance P en watts et la durée t en secondes.',
      'Écris la relation : E = P × t.',
      `Remplace : E = ${fmt(r(p))} × ${t} = **${fmt(r(e))} J**.`,
    ],
    targetSeconds: 50,
  };
};

const PUISSANCES4 = [
  { nom: 'Une lampe', p: [20, 40, 60] },
  { nom: 'Un ventilateur', p: [30, 50, 60] },
  { nom: 'Un fer à repasser', p: [1000, 1500, 2000] },
  { nom: 'Un radiateur', p: [500, 1000, 1500] },
] as const;

/** Durée en minutes : la convertir en secondes. */
const niveau4Minutes = (rng: Rng): QuestionDraft => {
  const a = rng.pick(PUISSANCES4);
  const p = rng.pick(a.p);
  const min = rng.pick([2, 3, 5, 10, 15]);
  const e = p * min * 60;
  return {
    prompt: `${a.nom} de ${fmt(r(p))} W fonctionne pendant ${min} min. Calcule l’énergie électrique consommée, en J.`,
    answer: num(e, 'J'),
    traps: traps(r(e), [
      [p * min, 'Tu as gardé les minutes. Convertis d’abord la durée en secondes.'],
      [p * min * 100, 'Une minute vaut 60 secondes, pas 100.'],
    ]),
    hint: 'La relation demande une durée en secondes : 1 min = 60 s.',
    steps: [
      `Convertis la durée : ${min} min = ${min} × 60 = ${min * 60} s.`,
      'Écris la relation : E = P × t.',
      `Remplace : E = ${fmt(r(p))} × ${min * 60} = **${fmt(r(e))} J**.`,
    ],
    targetSeconds: 70,
  };
};

const PETITES = [
  { nom: 'Une lampe de chevet', p: [10, 20, 40] },
  { nom: 'Un chargeur', p: [5, 10, 15] },
  { nom: 'Une box internet', p: [10, 15, 20] },
] as const;

/** Durée en heures : 1 h = 3 600 s. */
const niveau4Heures = (rng: Rng): QuestionDraft => {
  const a = rng.pick(PETITES);
  const p = rng.pick(a.p);
  const h = rng.pick([1, 2, 3]);
  const e = p * h * 3600;
  return {
    prompt: `${a.nom} de ${p} W fonctionne pendant ${h} h (1 h = 3 600 s). Calcule l’énergie électrique consommée, en J.`,
    answer: num(e, 'J'),
    traps: traps(r(e), [
      [p * h, 'Tu as gardé les heures. Convertis d’abord la durée en secondes.'],
      [p * h * 60, 'Une heure vaut 3 600 secondes, pas 60.'],
    ]),
    hint: 'La relation demande une durée en secondes : 1 h = 3 600 s.',
    steps: [
      `Convertis la durée : ${h} h = ${h} × 3 600 = ${fmt(r(h * 3600))} s.`,
      'Écris la relation : E = P × t.',
      `Remplace : E = ${p} × ${fmt(r(h * 3600))} = **${fmt(r(e))} J**.`,
    ],
    targetSeconds: 70,
  };
};

/** Retrouver la durée à partir de l’énergie et de la puissance. */
const niveau4Duree = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(['Un ventilateur', 'Une lampe', 'Un chargeur', 'Une radio']);
  const p = rng.pick([10, 20, 50, 100]);
  const t = rng.pick([30, 60, 90, 120]);
  const e = p * t;
  return {
    prompt: `${nom} de ${p} W a consommé ${fmt(r(e))} J d’énergie électrique. Calcule la durée de fonctionnement, en s.`,
    answer: num(t, 's'),
    traps: traps(r(t), [
      [e * p, 'On ne multiplie pas : E = P × t, donc t = E ÷ P.'],
      [e - p, 'On ne soustrait pas : t est le nombre qui, multiplié par P, donne E.'],
    ]),
    hint: 'Dans E = P × t, la durée est le nombre qui, multiplié par P, donne E.',
    steps: [
      'Repère l’énergie E et la puissance P dans l’énoncé.',
      'Déduis la durée : t = E ÷ P.',
      `Remplace : t = ${fmt(r(e))} ÷ ${p} = **${t} s**.`,
    ],
    targetSeconds: 65,
  };
};

/** Retrouver la puissance à partir de l’énergie et de la durée. */
const niveau4Puissance = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(['Une bouilloire', 'Un radiateur', 'Un grille-pain', 'Un four']);
  const p = rng.pick([500, 800, 1000, 1500, 2000]);
  const t = rng.pick([30, 60, 90, 120]);
  const e = p * t;
  return {
    prompt: `${nom} a consommé ${fmt(r(e))} J en ${t} s. Calcule sa puissance, en W.`,
    answer: num(p, 'W'),
    traps: traps(r(p), [
      [e * t, 'On ne multiplie pas : E = P × t, donc P = E ÷ t.'],
      [e - t, 'On ne soustrait pas : P est le nombre qui, multiplié par t, donne E.'],
    ]),
    hint: 'Dans E = P × t, la puissance est le nombre qui, multiplié par t, donne E.',
    steps: [
      'Repère l’énergie E et la durée t dans l’énoncé.',
      'Déduis la puissance : P = E ÷ t.',
      `Remplace : P = ${fmt(r(e))} ÷ ${t} = **${fmt(r(p))} W**.`,
    ],
    targetSeconds: 65,
  };
};

const niveau4 = (rng: Rng): QuestionDraft =>
  [niveau4Minutes, niveau4Heures, niveau4Duree, niveau4Puissance][rng.int(0, 3)]?.(rng) ?? niveau4Minutes(rng);

const APPAREILS5 = [
  { nom: 'un chargeur de téléphone', u: 5, i: 2 },
  { nom: 'un ventilateur de voiture', u: 12, i: 2 },
  { nom: 'un phare de voiture', u: 12, i: 4 },
  { nom: 'une lampe de camping', u: 6, i: 3 },
  { nom: 'un chargeur d’ordinateur', u: 20, i: 3 },
] as const;

/** Format brevet : P = U × I puis E = P × t, avec une durée en minutes. */
const niveau5 = (rng: Rng): QuestionDraft => {
  const a = rng.pick(APPAREILS5);
  const min = rng.pick([10, 20, 30, 45]);
  const p = a.u * a.i;
  const t = min * 60;
  const e = p * t;
  return {
    prompt: 'Lis le document. Complète les phrases avec des nombres.',
    figure: {
      kind: 'document',
      title: 'Une consommation d’énergie électrique',
      lines: [
        `Un élève utilise ${a.nom}. L’appareil fonctionne sous ${a.u} V et le courant qui le traverse est de ${a.i} A.`,
        `L’appareil reste branché pendant ${min} min.`,
        'Relations : P = U × I et E = P × t, avec t en secondes.',
      ],
    },
    answer: {
      kind: 'cloze',
      parts: ['La puissance de l’appareil est de ', ' W. La durée vaut ', ' s. L’énergie consommée est de ', ' J.'],
      blanks: [
        { mode: 'text', accepted: ecrituresNombre(p, 'W') },
        { mode: 'text', accepted: ecrituresNombre(t, 's') },
        { mode: 'text', accepted: ecrituresNombre(e, 'J') },
      ],
    },
    hint: 'Calcule d’abord la puissance avec U et I. Convertis ensuite la durée en secondes.',
    steps: [
      `Calcule la puissance : P = ${a.u} × ${a.i} = ${p} W.`,
      `Convertis la durée : ${min} min = ${min} × 60 = ${t} s.`,
      `Calcule l’énergie : E = ${p} × ${t} = **${fmt(r(e))} J**.`,
    ],
    targetSeconds: 120,
  };
};

export const energieElectrique: Skill = {
  id: 'p3-energie',
  title: 'L’énergie électrique : E = P × t',
  levels: 5,
  version: 2,
  advice: 'calculatrice',
  sens: [
    {
      type: 'usage',
      text: 'Calculer une consommation d’énergie électrique sert dans des situations de la vie courante.',
      ...citationEnergie3e('consommation'),
    },
    {
      type: 'savais-tu',
      text: 'Le calcul de l’énergie consommée aide à penser aux économies d’énergie, par exemple pour l’éclairage et le chauffage.',
      ...citationEnergie3e('economies'),
    },
  ],
  lesson: {
    memo: [
      'L’**énergie électrique** consommée par un appareil dépend de sa **puissance** P et de sa durée de fonctionnement t.',
      'E = P × t, avec E en **joules** (J), P en watts (W) et t en secondes (s).',
      'Un appareil de 8 W qui fonctionne pendant 5 s consomme 8 × 5 = 40 J.',
    ],
    ...referencesEnergie3e(
      'relation-puissance',
      'relation-e-p-t',
      'consommation',
      'economies',
      'unite-energie',
      'unite-puissance',
      'heure-seconde',
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
