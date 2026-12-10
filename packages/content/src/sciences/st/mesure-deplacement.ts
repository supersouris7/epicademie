import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { references } from './donnees-mouvement-signaux.ts';

// ——— Mesurer un déplacement : distance (marques) et durée (entre deux instants), conversions (programme du cycle 3, CM1) ———

const niveau1 = (rng: Rng): QuestionDraft => {
  const d = rng.int(3, 9);
  const depart = rng.int(1, 20);
  const arrivee = depart + d;
  const { answer, traps: tr } = choice(rng, `${d} m`, [
    { label: `${arrivee} m`, why: 'C’est la marque d’arrivée, pas la distance : il faut retirer la marque de départ.' },
    {
      label: `${depart + arrivee} m`,
      why: 'On ne les additionne pas : la distance est la différence entre les deux marques.',
    },
  ]);
  return {
    prompt: `Une bille part de la marque ${depart} m et s’arrête à la marque ${arrivee} m sur une piste graduée. Quelle distance a-t-elle parcourue ?`,
    answer,
    traps: tr,
    hint: 'La distance parcourue, c’est la marque d’arrivée moins la marque de départ.',
    steps: [
      'La distance se mesure entre la marque de départ et la marque d’arrivée.',
      `Fais le calcul : ${arrivee} − ${depart}.`,
      `La bille a parcouru **${d} m**.`,
    ],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const d = rng.int(20, 90);
    const depart = rng.int(100, 400);
    const arrivee = depart + d;
    return {
      prompt: `Un robot roule de la marque ${depart} cm à la marque ${arrivee} cm. Quelle distance a-t-il parcourue, en cm ?`,
      answer: num(d, 'cm'),
      traps: traps(r(d), [
        [arrivee, 'C’est la marque d’arrivée : la distance se calcule avec la marque de départ.'],
        [depart + arrivee, 'On ne les additionne pas : c’est une soustraction.'],
      ]),
      hint: 'Enlève la marque de départ de la marque d’arrivée.',
      steps: ['Distance = marque d’arrivée − marque de départ.', `${arrivee} − ${depart}.`, `Distance : **${d} cm**.`],
      targetSeconds: 30,
    };
  }
  const h = rng.pick([9, 11, 14]);
  const m0 = rng.pick([5, 10, 15, 20, 25]);
  const d = rng.int(10, 45);
  return {
    prompt: `Un escargot mécanique part à ${h} h ${String(m0).padStart(2, '0')} et s’arrête à ${h} h ${String(m0 + d).padStart(2, '0')}. Quelle est la durée du trajet, en minutes ?`,
    answer: num(d, 'min'),
    traps: traps(r(d), [
      [m0 + d, 'C’est l’instant d’arrivée, pas la durée : il faut retirer l’instant de départ.'],
      [m0, 'C’est la minute de départ : la durée est l’intervalle entre les deux instants.'],
    ]),
    hint: 'La durée, c’est le temps écoulé entre le départ et l’arrivée.',
    steps: [
      'La durée est l’intervalle entre deux instants : arrivée − départ.',
      `${m0 + d} − ${m0}.`,
      `Durée : **${d} min**.`,
    ],
    targetSeconds: 30,
  };
};

const CONVERSIONS: readonly { v: number; de: string; vers: string; k: number }[] = [
  { v: 3, de: 'km', vers: 'm', k: 1000 },
  { v: 4, de: 'm', vers: 'cm', k: 100 },
  { v: 2, de: 'h', vers: 'min', k: 60 },
  { v: 5, de: 'min', vers: 's', k: 60 },
  { v: 6, de: 'cm', vers: 'mm', k: 10 },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CONVERSIONS);
  const bon = c.v * c.k;
  return {
    prompt: `Convertis : ${c.v} ${c.de} = ? ${c.vers}`,
    answer: num(bon, c.vers),
    traps: traps(r(bon), [
      [c.v, `Il faut multiplier : ${c.v} ${c.de} ne vaut pas ${c.v} ${c.vers}.`],
      [r(c.v, c.k), `1 ${c.de} vaut ${c.k} ${c.vers} : on multiplie, on ne divise pas.`],
    ]),
    hint: `Combien de ${c.vers} y a-t-il dans 1 ${c.de} ?`,
    steps: [`1 ${c.de} = ${c.k} ${c.vers}.`, `${c.v} × ${c.k}.`, `Résultat : **${bon} ${c.vers}**.`],
    targetSeconds: 30,
  };
};

const MIXTES: readonly { p: string; un: string; bon: number; e: readonly (readonly [number, string])[] }[] = [
  {
    p: '2 h 15 min',
    un: 'min',
    bon: 135,
    e: [
      [215, 'On ne colle pas 2 et 15 : 2 h = 120 min, puis on ajoute 15 min.'],
      [17, 'Il faut convertir les heures en minutes (× 60), pas ajouter 2 et 15.'],
    ],
  },
  {
    p: '3 min 20 s',
    un: 's',
    bon: 200,
    e: [
      [320, 'On ne colle pas 3 et 20 : 3 min = 180 s, puis on ajoute 20 s.'],
      [23, 'Il faut convertir les minutes en secondes (× 60).'],
    ],
  },
  {
    p: '3 m 20 cm',
    un: 'cm',
    bon: 320,
    e: [
      [23, 'Il faut convertir les mètres en centimètres (× 100), pas ajouter 3 et 20.'],
      [3020, 'On ne colle pas 300 et 20 : 3 m = 300 cm, puis on additionne 300 + 20.'],
    ],
  },
  {
    p: '2 km 500 m',
    un: 'm',
    bon: 2500,
    e: [
      [2500 + 2, '2 km = 2 000 m, puis 2 000 + 500 = 2 500 m : on ne rajoute pas 2 à la fin.'],
      [25, '1 km = 1 000 m : 2 km = 2 000 m, pas 20 m.'],
    ],
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    // Distance entre deux marques exprimées en km et m.
    const departKm = rng.int(1, 3);
    const departM = rng.pick([100, 200, 500]);
    const d = rng.int(300, 900);
    const arriveeTot = departKm * 1000 + departM + d;
    const arriveeKm = Math.floor(arriveeTot / 1000);
    const arriveeM = arriveeTot % 1000;
    return {
      prompt: `Une voiture part du panneau « ${departKm} km ${departM} m » et s’arrête au panneau « ${arriveeKm} km ${arriveeM} m ». Quelle distance a-t-elle parcourue, en m ?`,
      answer: num(d, 'm'),
      traps: traps(r(d), [
        [arriveeTot, 'C’est la position d’arrivée, pas la distance : il faut retirer la position de départ.'],
        [
          arriveeTot - (departKm * 1000 + departM) + 1000,
          '1 km = 1 000 m : vérifie la conversion avant de soustraire.',
        ],
      ]),
      hint: 'Convertis les deux panneaux en mètres, puis fais la différence.',
      steps: [
        `Départ : ${departKm} km ${departM} m = ${departKm * 1000 + departM} m. Arrivée : ${arriveeKm} km ${arriveeM} m = ${arriveeTot} m.`,
        `Distance = ${arriveeTot} − ${departKm * 1000 + departM}.`,
        `Distance : **${d} m**.`,
      ],
      targetSeconds: 50,
    };
  }
  const cas = rng.pick(MIXTES);
  return {
    prompt: `Convertis en ${cas.un} : ${cas.p}.`,
    answer: num(cas.bon, cas.un),
    traps: traps(
      r(cas.bon),
      cas.e.map(([v, w]) => [v, w] as const),
    ),
    hint: 'Convertis d’abord la grande unité, puis ajoute la petite.',
    steps: [
      `${cas.p} : on convertit d’abord la grande unité dans la petite.`,
      'Puis on ajoute ce qui reste.',
      `Résultat : **${cas.bon} ${cas.un}**.`,
    ],
    targetSeconds: 45,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const departKm = rng.pick([2, 4, 6]);
  const departM = rng.pick([100, 300, 500]);
  const arriveeKm = departKm + rng.pick([1, 2, 3]);
  const h = rng.pick([8, 10, 15]);
  const m0 = rng.pick([10, 20, 30]);
  const d = rng.int(25, 50);
  const fig = {
    kind: 'document' as const,
    title: 'La sortie vélo de la classe',
    lines: [
      `Les élèves partent à ${h} h ${String(m0).padStart(2, '0')} du panneau « ${departKm} km ${departM} m ».`,
      `Ils s’arrêtent pour le goûter au panneau « ${arriveeKm} km » à ${h} h ${String(m0 + d).padStart(2, '0')}.`,
    ],
  };
  const t = rng.int(0, 1);
  if (t === 0) {
    const bon = (arriveeKm - departKm) * 1000 - departM;
    return {
      prompt: 'Lis le texte. Quelle distance les élèves ont-ils parcourue, en m ?',
      figure: fig,
      answer: num(bon, 'm'),
      traps: traps(r(bon), [
        [arriveeKm * 1000, 'C’est le panneau d’arrivée : il faut encore retirer le panneau de départ.'],
        [bon + departM * 2, 'Le départ est à « km + m » : convertis tout en mètres avant de soustraire.'],
      ]),
      hint: 'Mets les deux panneaux dans la même unité, puis soustrais.',
      steps: [
        `Départ : ${departKm} km ${departM} m = ${departKm * 1000 + departM} m. Arrivée : ${arriveeKm} km = ${arriveeKm * 1000} m.`,
        `Distance = ${arriveeKm * 1000} − ${departKm * 1000 + departM}.`,
        `Distance : **${bon} m**.`,
      ],
      targetSeconds: 55,
    };
  }
  return {
    prompt: 'Lis le texte. Quelle est la durée de la balade, en minutes ?',
    figure: fig,
    answer: num(d, 'min'),
    traps: traps(r(d), [
      [m0 + d, 'C’est l’instant du goûter : la durée se calcule avec l’heure de départ.'],
      [m0, 'C’est la minute de départ : fais arrivée − départ.'],
    ]),
    hint: 'La durée, c’est l’intervalle entre l’heure de départ et l’heure du goûter.',
    steps: [`Départ à ${m0} min, goûter à ${m0 + d} min.`, `Durée = ${m0 + d} − ${m0}.`, `Durée : **${d} min**.`],
    targetSeconds: 45,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const mesurerDeplacement: Skill = {
  id: 'pcm1-mesurer-deplacement',
  title: 'Mesurer un déplacement',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Pour mesurer un **déplacement**, on mesure la **distance** parcourue (entre la marque de départ et la marque d’arrivée) et la **durée** (le temps entre l’instant de départ et l’instant d’arrivée).',
      'Attention aux conversions : 1 km = 1 000 m, 1 m = 100 cm, 1 h = 60 min et 1 min = 60 s.',
    ],
    ...references('mesurer-distance', 'mesurer-duree', 'conversions'),
  },
  sens: [
    {
      type: 'usage',
      text: 'Mesurer un trajet, c’est savoir quelle distance et combien de temps il prend.',
      source: 'cycle3-2020',
      citation: 'Mesurer une distance lors du déplacement d’un objet.',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
