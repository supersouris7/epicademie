import { choice, num, traps } from '../build.ts';
import { fmt, r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { referencesSignaux } from './donnees-signaux.ts';

// ——— La fréquence d'un son (4e) ———
// Les objets qui vibrent, leurs nombres de vibrations et les durées sont des données de l'exercice.

const hz = (n: number) => `${fmt(r(n))} Hz`;
const OBJETS = [
  'Une corde de guitare',
  'Une lame de métal',
  'La membrane d’un haut-parleur',
  'La branche d’un diapason',
  'La peau d’un tambour',
] as const;

interface Cas {
  readonly question: string;
  readonly bon: string;
  readonly faux: readonly (readonly [string, string])[];
  readonly etapes: readonly [string, string];
  readonly indice: string;
}

const qcm = (rng: Rng, c: Cas, secondes: number): QuestionDraft => {
  const { answer, traps: t } = choice(
    rng,
    c.bon,
    c.faux.map(([label, why]) => ({ label, why })),
  );
  return {
    prompt: c.question,
    answer,
    traps: t,
    hint: c.indice,
    steps: [...c.etapes, `Choisis : **${c.bon}**.`],
    targetSeconds: secondes,
  };
};

const CAS_N1: readonly Cas[] = [
  {
    question: 'Choisis ce que compte la fréquence d’un son.',
    bon: 'le nombre de vibrations par seconde',
    faux: [
      ['la distance parcourue par seconde', 'C’est la vitesse de propagation.'],
      ['la durée totale du son', 'La durée se mesure en secondes : la fréquence compte des vibrations.'],
    ],
    etapes: [
      'Pense au mot « fréquent » : il parle de répétitions.',
      'Regarde ce qui se répète dans un son : la vibration.',
    ],
    indice: 'Quelque chose se répète un certain nombre de fois chaque seconde.',
  },
  {
    question: 'Choisis l’unité de la fréquence.',
    bon: 'le hertz',
    faux: [
      ['le mètre', 'Le mètre mesure une distance.'],
      ['la seconde', 'La seconde mesure une durée.'],
    ],
    etapes: ['Écarte les unités de distance et de durée.', 'Retiens que cette unité porte le nom d’un physicien.'],
    indice: 'Écarte ce qui mesure une longueur ou une durée.',
  },
  {
    question: 'Un son a une fréquence faible. Choisis le mot qui le décrit.',
    bon: 'grave',
    faux: [
      ['aigu', 'Un son aigu a au contraire une fréquence élevée.'],
      ['rapide', '« Rapide » décrit une vitesse : la hauteur d’un son se dit grave ou aigu.'],
    ],
    etapes: ['Pense à la grosse caisse, qui vibre lentement.', 'Associe une fréquence faible à un son bas.'],
    indice: 'Imagine le son d’une grosse caisse.',
  },
  {
    question: 'Un son a une fréquence élevée. Choisis le mot qui le décrit.',
    bon: 'aigu',
    faux: [
      ['grave', 'Un son grave a au contraire une fréquence faible.'],
      ['long', 'La longueur d’un son est une durée, pas une fréquence.'],
    ],
    etapes: ['Pense au sifflet, qui vibre très vite.', 'Associe une fréquence élevée à un son haut perché.'],
    indice: 'Imagine le son d’un sifflet.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) return qcm(rng, rng.pick(CAS_N1), 25);
  const n = rng.int(10, 90) * 10;
  return qcm(
    rng,
    {
      question: `${rng.pick(OBJETS)} effectue ${n} vibrations en une seconde. Choisis sa fréquence.`,
      bon: hz(n),
      faux: [
        [`${n} s`, 'La seconde est une unité de durée : une fréquence s’exprime en hertz.'],
        [`${n} m`, 'Le mètre est une unité de longueur : une fréquence s’exprime en hertz.'],
      ],
      etapes: [
        'Repère la durée : exactement une seconde.',
        'Écris le nombre de vibrations suivi de l’unité de fréquence.',
      ],
      indice: 'La fréquence compte les vibrations d’une seconde et se note dans une unité précise.',
    },
    25,
  );
};

/** Quatre (ou trois) fréquences bien séparées, toutes différentes. */
const tirageFrequences = (rng: Rng, combien: number): number[] =>
  rng.shuffle([50, 80, 120, 200, 300, 450, 600, 900, 1200, 2000, 3500, 5000]).slice(0, combien);

const niveau2 = (rng: Rng): QuestionDraft => {
  const type = rng.int(0, 2);
  if (type < 2) {
    const freqs = tirageFrequences(rng, 4);
    const aigu = type === 0;
    const bonne = aigu ? Math.max(...freqs) : Math.min(...freqs);
    return qcm(
      rng,
      {
        question: `Compare ces sons. Choisis la fréquence du son le plus ${aigu ? 'aigu' : 'grave'}.`,
        bon: hz(bonne),
        faux: freqs
          .filter((f) => f !== bonne)
          .map(
            (f) =>
              [
                hz(f),
                aigu
                  ? 'Un son plus aigu existe dans la liste : cherche la fréquence la plus élevée.'
                  : 'Un son plus grave existe dans la liste : cherche la fréquence la plus faible.',
              ] as const,
          ),
        etapes: [
          'Retiens ceci : plus la fréquence est élevée, plus le son est aigu.',
          `Cherche la fréquence la plus ${aigu ? 'élevée' : 'faible'} de la liste.`,
        ],
        indice: 'Compare les nombres : la hauteur du son suit la fréquence.',
      },
      40,
    );
  }
  const [a = 50, b = 200, c = 900] = tirageFrequences(rng, 3).sort((x, y) => x - y);
  const paires = [
    [hz(a), 'le son le plus grave'],
    [hz(b), 'le son intermédiaire'],
    [hz(c), 'le son le plus aigu'],
  ] as const;
  return {
    prompt: `Compare ${rng.shuffle([a, b, c]).map(hz).join(' ; ')}. Associe chaque fréquence au son entendu, du plus grave au plus aigu.`,
    answer: association(rng, paires),
    hint: 'Range les trois nombres du plus petit au plus grand.',
    steps: [
      'Range les fréquences de la plus faible à la plus élevée.',
      'Associe la plus faible au son grave, la plus élevée au son aigu.',
      `Vérifie : ${hz(a)}, puis ${hz(b)}, puis **${hz(c)}**.`,
    ],
    targetSeconds: 50,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(2, 6);
  const f = rng.int(10, 80) * 10;
  const n = f * t;
  return {
    prompt: `${rng.pick(OBJETS)} effectue ${fmt(r(n))} vibrations en ${t} s, à un rythme régulier. Calcule sa fréquence, en hertz.`,
    answer: num(r(f), 'Hz'),
    traps: traps(r(f), [
      [r(n), 'C’est le nombre total de vibrations : ramène-le à une seule seconde.'],
      [r(n * t), 'La fréquence se compte par seconde : divise par la durée.'],
    ]),
    hint: 'Cherche combien de vibrations ont lieu pendant une seule seconde.',
    steps: [
      'La fréquence compte les vibrations d’une seconde : divise par la durée.',
      `Calcule : ${fmt(r(n))} ÷ ${t}.`,
      `Écris la fréquence : **${hz(f)}**.`,
    ],
    targetSeconds: 50,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  const type = rng.int(0, 3);
  if (type === 0) {
    const f = rng.int(10, 80) * 10;
    const t = rng.int(2, 9);
    const n = f * t;
    return {
      prompt: `${rng.pick(OBJETS)} vibre à ${hz(f)} pendant ${t} s. Calcule le nombre de vibrations effectuées.`,
      answer: num(r(n)),
      traps: traps(r(n), [
        [r(f), 'C’est le nombre de vibrations d’une seule seconde.'],
        [r(f, t), 'Chaque seconde ajoute des vibrations : multiplie par la durée.'],
      ]),
      hint: 'La fréquence donne les vibrations d’une seconde : combien de secondes dure le son ?',
      steps: [
        `Lis la fréquence : ${hz(f)}, soit ${fmt(r(f))} vibrations par seconde.`,
        `Multiplie par la durée : ${fmt(r(f))} × ${t}.`,
        `Écris le nombre : **${fmt(r(n))}** vibrations.`,
      ],
      targetSeconds: 60,
    };
  }
  if (type === 1) {
    const f = rng.int(10, 90) * 10;
    const t = rng.int(2, 9);
    const n = f * t;
    return {
      prompt: `${rng.pick(OBJETS)} vibre à ${hz(f)}. Calcule la durée, en secondes, nécessaire pour effectuer ${fmt(r(n))} vibrations.`,
      answer: num(r(t), 's'),
      traps: traps(r(t), [
        [r(n * f), 'Cherche combien de fois les vibrations d’une seconde tiennent dans le total.'],
        [r(n - f), 'On ne soustrait pas : divise le total par la fréquence.'],
      ]),
      hint: 'Combien de paquets d’une seconde faut-il pour atteindre le total ?',
      steps: [
        `Lis la fréquence : ${fmt(r(f))} vibrations chaque seconde.`,
        `Divise le total par la fréquence : ${fmt(r(n))} ÷ ${fmt(r(f))}.`,
        `Écris la durée : **${t} s**.`,
      ],
      targetSeconds: 70,
    };
  }
  const k = r(rng.int(11, 99), 10);
  const enHz = r(k.n * 1000, k.d);
  const versHz = type === 2;
  const valeur = versHz ? enHz : k;
  return {
    prompt: versHz
      ? `Un son a une fréquence de ${fmt(k)} kHz. Exprime-la en hertz.`
      : `Un son a une fréquence de ${fmt(enHz)} Hz. Exprime-la en kilohertz (kHz).`,
    answer: num(valeur, versHz ? 'Hz' : 'kHz'),
    traps: traps(
      valeur,
      versHz
        ? [
            [r(k.n * 100, k.d), 'Le préfixe kilo vaut 1 000, pas 100.'],
            [r(k.n, k.d * 1000), 'Le hertz est plus petit que le kilohertz : le nombre doit grandir.'],
          ]
        : [
            [r(enHz.n, enHz.d * 100), 'Le préfixe kilo vaut 1 000, pas 100.'],
            [r(enHz.n * 1000, enHz.d), 'Le kilohertz est plus grand que le hertz : le nombre doit diminuer.'],
          ],
    ),
    hint: 'Rappelle-toi la valeur du préfixe kilo.',
    steps: [
      'Rappelle-toi que 1 kHz vaut 1 000 Hz.',
      versHz ? `Multiplie : ${fmt(k)} × 1 000.` : `Divise : ${fmt(enHz)} ÷ 1 000.`,
      `Écris le résultat : **${fmt(valeur)} ${versHz ? 'Hz' : 'kHz'}**.`,
    ],
    targetSeconds: 60,
  };
};

/** Note de référence choisie pour l'exercice. */
const REFERENCE = 440;
const NOMS = ['A', 'B', 'C'] as const;
/** Trois fréquences (grave, moyenne, aiguë) : l'aiguë reste inférieure au double de la grave. */
const TRIOS = [
  [200, 250, 300],
  [200, 300, 350],
  [300, 350, 450],
  [300, 400, 500],
  [400, 500, 600],
  [500, 600, 800],
  [150, 200, 250],
] as const;

const niveau5 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    // Le son qui a le plus de vibrations n'est jamais le plus aigu : il faut calculer chaque fréquence.
    const [grave, moyen, aigu] = rng.pick(TRIOS);
    // Le son le plus grave dure bien plus longtemps : il totalise le plus de vibrations.
    const mesures = rng.shuffle(
      [
        { f: grave, t: rng.int(9, 12) },
        { f: moyen, t: rng.int(3, 4) },
        { f: aigu, t: 2 },
      ].map((m) => ({ ...m, n: m.f * m.t })),
    );
    const bon = `Le son ${NOMS[mesures.findIndex((m) => m.f === aigu)]}`;
    const { answer, traps: t } = choice(
      rng,
      bon,
      mesures.flatMap((m, i) =>
        m.f === aigu
          ? []
          : [
              {
                label: `Le son ${NOMS[i]}`,
                why: `Divise par la durée : ce son vaut ${hz(m.f)}, un autre est plus élevé.`,
              },
            ],
      ),
      true,
    );
    return {
      prompt: 'Lis le relevé. Quel son est le plus aigu ?',
      figure: {
        kind: 'document',
        title: 'Relevé d’un capteur (données de l’exercice)',
        lines: mesures.map((m, i) => `Son ${NOMS[i]} : ${fmt(r(m.n))} vibrations en ${m.t} s.`),
      },
      answer,
      traps: t,
      hint: 'Le plus grand nombre de vibrations ne suffit pas : les durées diffèrent.',
      steps: [
        'Calcule chaque fréquence : divise les vibrations par la durée.',
        `Compare : ${mesures.map((m, i) => `${NOMS[i]} = ${hz(m.f)}`).join(' ; ')}.`,
        `Choisis la fréquence la plus élevée : **${bon.replace('Le son', 'le son')}**.`,
      ],
      targetSeconds: 130,
    };
  }
  const ecart = rng.int(2, 12) * (rng.int(0, 1) === 0 ? -1 : 1);
  const f = REFERENCE + ecart;
  const t = rng.int(2, 5);
  const n = f * t;
  const sens = ecart > 0 ? 'trop aiguë' : 'trop grave';
  const autre = ecart > 0 ? 'trop grave' : 'trop aiguë';
  const abs = Math.abs(ecart);
  const bon = `${sens} de ${abs} Hz`;
  const { answer, traps: pieges } = choice(rng, bon, [
    {
      label: `${autre} de ${abs} Hz`,
      why: 'Une fréquence plus élevée que la référence rend le son plus aigu, et inversement.',
    },
    { label: `${sens} de ${abs * t} Hz`, why: 'Tu as comparé des vibrations totales : calcule d’abord la fréquence.' },
    { label: 'juste', why: 'La fréquence calculée diffère de la référence.' },
  ]);
  return {
    prompt: 'Lis la fiche de l’accordeur. Comment est cette corde par rapport à la référence ?',
    figure: {
      kind: 'document',
      title: 'Accordage (données de l’exercice)',
      lines: [
        `La référence choisie pour cette corde est ${hz(REFERENCE)}.`,
        `Le capteur compte ${fmt(r(n))} vibrations en ${t} s.`,
      ],
    },
    answer,
    traps: pieges,
    hint: 'Calcule la fréquence de la corde avant de la comparer.',
    steps: [
      `Calcule la fréquence : ${fmt(r(n))} ÷ ${t} = ${hz(f)}.`,
      `Compare avec ${hz(REFERENCE)} : l’écart est de ${abs} Hz.`,
      `Choisis : la corde est **${bon}**.`,
    ],
    targetSeconds: 120,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const frequenceNotion: Skill = {
  id: 'p4-frequence',
  title: 'La fréquence d’un son',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'metier',
      text: 'En musique, un son de référence, le diapason, sert à accorder les instruments.',
      source: 'academie-diapason',
      citation: 'Son de référence conventionnel choisi pour déterminer l’accord des instruments.',
    },
    {
      type: 'histoire',
      text: 'Le nom du hertz vient du physicien allemand Heinrich Hertz (1857-1894).',
      source: 'academie-hertz',
      citation: 'Du nom du physicien allemand Heinrich Hertz (1857-1894).',
    },
  ],
  lesson: {
    memo: [
      'La **fréquence** d’un son compte ses vibrations par seconde ; son unité est le **hertz** (Hz), et 1 kHz vaut 1 000 Hz.',
      'Divise le nombre de vibrations par la durée en secondes : 200 vibrations en 2 s donnent 100 Hz.',
      'Une fréquence élevée donne un **son aigu** ; une fréquence faible, un **son grave**.',
    ],
    ...referencesSignaux(
      'son-frequence',
      'maitrise-frequence',
      'frequence-definition',
      'frequence-unite',
      'hertz',
      'hertz-nom',
      'frequence',
      'grave-aigu',
      'kilo',
      'diapason',
    ),
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
