import { choice, num, traps } from '../build.ts';
import { fmt, r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { referencesSignaux } from './donnees-signaux.ts';

// ——— La vitesse de la lumière et du son (4e) ———
// Les distances, les durées et les vitesses dans les solides ou les liquides sont des données de l'exercice.

/** Valeurs approchées utilisées dans les calculs : lumière dans le vide (km/s), son dans l'air (m/s). */
export const LUMIERE_KM_S = 300_000;
export const SON_M_S = 340;
const DONNEE_SON = `On prend ${SON_M_S} m/s pour la vitesse du son dans l’air.`;
const DONNEE_LUMIERE = `On prend ${fmt(r(LUMIERE_KM_S))} km/s pour la vitesse de la lumière dans le vide.`;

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

const ECLAIR_AVANT = 'Retiens que la lumière se propage bien plus vite que le son.';
/** Deux signaux partent au même instant ; l'élève dit ce qui lui parvient en premier. */
const SCENES: readonly (readonly [string, string, string])[] = [
  ['Pendant un orage, un éclair tombe au loin.', 'la lueur de l’éclair', 'le bruit du tonnerre'],
  ['Un feu d’artifice éclate loin de toi.', 'la lueur de la fusée', 'le bruit de l’explosion'],
  ['Au loin, un ouvrier frappe un piquet avec un marteau.', 'l’image du choc', 'le bruit du choc'],
  ['À l’autre bout du stade, un musicien frappe un tambour.', 'l’image du geste', 'le son du tambour'],
  ['Sur une colline lointaine, un canon de spectacle tire à blanc.', 'la lueur du tir', 'le bruit du tir'],
];

const CAS_N1: readonly Cas[] = [
  {
    question: 'Choisis la valeur approchée de la vitesse de la lumière dans le vide.',
    bon: '300 000 km/s',
    faux: [
      ['340 m/s', 'C’est environ la vitesse du son dans l’air.'],
      ['300 km/h', 'Cette valeur convient à un train rapide, pas à la lumière.'],
    ],
    etapes: [
      'Pense au signal le plus rapide du cours.',
      'Compare les unités : la lumière se compte en km par seconde.',
    ],
    indice: 'Cherche une valeur immense, exprimée par seconde.',
  },
  {
    question: 'Choisis la valeur approchée de la vitesse du son dans l’air.',
    bon: '340 m/s',
    faux: [
      ['300 000 km/s', 'C’est la vitesse de la lumière dans le vide.'],
      ['3 m/s', 'Cette valeur convient à une personne qui court : le son va beaucoup plus vite.'],
    ],
    etapes: [
      'Pense au temps qui sépare l’éclair du tonnerre.',
      'Compare : le son met quelques secondes pour faire un kilomètre.',
    ],
    indice: 'Pense à un orage lointain : le tonnerre met un moment à arriver.',
  },
  {
    question: 'Compare la lumière dans le vide et le son dans l’air. Lequel se propage le plus vite ?',
    bon: 'la lumière',
    faux: [
      ['le son', 'Le son parcourt environ 340 m par seconde : la lumière fait bien plus de chemin.'],
      ['les deux vont à la même vitesse', 'À l’orage, l’éclair se voit avant le tonnerre : les vitesses diffèrent.'],
    ],
    etapes: ['Rappelle-toi ce que tu perçois d’abord pendant un orage.', ECLAIR_AVANT],
    indice: 'Pense à l’orage : tu vois avant d’entendre.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) return qcm(rng, rng.pick(CAS_N1), 25);
  const [scene, vu, entendu] = rng.pick(SCENES);
  return qcm(
    rng,
    {
      question: `${scene} Choisis ce qui te parvient en premier.`,
      bon: vu,
      faux: [
        [entendu, 'Le son voyage beaucoup moins vite que la lumière : il arrive après.'],
        ['les deux au même instant', 'Les deux partent ensemble, mais ils ne vont pas à la même vitesse.'],
      ],
      etapes: ['Repère les deux signaux : une lumière et un son.', ECLAIR_AVANT],
      indice: 'Demande-toi quel signal voyage le plus vite.',
    },
    25,
  );
};

const RELATIONS: readonly (readonly [string, string])[] = [
  ['la distance d', 'v × t'],
  ['la durée t', 'd ÷ v'],
  ['la vitesse v', 'd ÷ t'],
];

const CAS_N2: readonly Cas[] = [
  {
    question: 'Tu vois un coup de marteau au loin avant de l’entendre. Choisis l’explication.',
    bon: 'la lumière se propage beaucoup plus vite que le son',
    faux: [
      ['le son part après la lumière', 'Les deux signaux partent au moment du choc.'],
      ['le son suit un trajet bien plus long', 'Les deux signaux relient le même marteau à tes sens.'],
      ['la lumière n’a besoin d’aucune durée', 'La lumière met une durée, mais elle est ici minuscule.'],
    ],
    etapes: [
      'Compare le départ des deux signaux : ils partent ensemble.',
      'Compare ensuite leurs vitesses de propagation.',
    ],
    indice: 'Les deux signaux partent ensemble : cherche ce qui les différencie en route.',
  },
  {
    question: 'Compare la lumière et le son sur un trajet de 1 km. Choisis la phrase juste.',
    bon: 'la lumière met moins de temps que le son pour le parcourir',
    faux: [
      ['le son met moins de temps que la lumière', 'C’est l’inverse : le son est bien plus lent.'],
      ['les deux mettent la même durée', 'Des vitesses différentes donnent des durées différentes.'],
      ['le son le parcourt en moins d’une seconde', 'À 340 m par seconde, 1 km demande près de 3 s.'],
    ],
    etapes: ['Compare les vitesses : 300 000 km/s et 340 m/s.', 'Pense qu’un signal plus rapide met moins de temps.'],
    indice: 'À distance égale, le signal rapide met la plus petite durée.',
  },
  {
    question: 'Choisis l’unité qui convient pour exprimer une vitesse de propagation.',
    bon: 'le mètre par seconde (m/s)',
    faux: [
      ['le mètre (m)', 'Le mètre mesure une distance.'],
      ['la seconde (s)', 'La seconde mesure une durée.'],
      ['le hertz (Hz)', 'Le hertz mesure une fréquence.'],
    ],
    etapes: [
      'Pense à la définition : une distance parcourue par unité de temps.',
      'Associe une unité de distance et une unité de durée.',
    ],
    indice: 'Une vitesse combine une distance et une durée.',
  },
];

const niveau2 = (rng: Rng): QuestionDraft => {
  const type = rng.int(0, 3);
  if (type === 0) return qcm(rng, rng.pick(CAS_N2), 40);
  if (type === 1) {
    const signal = rng.pick(['un signal lumineux', 'un son', 'un signal sonore', 'un éclat de lumière']);
    return {
      prompt: `Pour ${signal}, associe chaque grandeur au calcul qui la donne.`,
      answer: association(rng, RELATIONS),
      hint: 'Pars de la relation qui donne la distance, puis isole les autres grandeurs.',
      steps: [
        'Pars de la relation : distance = vitesse × durée.',
        'Divise la distance par la vitesse pour trouver la durée.',
        'Divise la distance par la durée pour trouver la **vitesse**.',
      ],
      targetSeconds: 50,
    };
  }
  const rapide = type === 2;
  const t = rng.int(2, 9);
  const bon = rapide ? `${fmt(r(LUMIERE_KM_S * t))} km` : `${fmt(r(SON_M_S * t))} m`;
  return qcm(
    rng,
    {
      question: `${rapide ? DONNEE_LUMIERE : DONNEE_SON} Choisis la distance parcourue par ${rapide ? 'la lumière' : 'le son'} en ${t} s.`,
      bon,
      faux: rapide
        ? [
            [`${fmt(r(LUMIERE_KM_S))} km`, 'C’est le chemin d’une seule seconde.'],
            [`${fmt(r(LUMIERE_KM_S + t))} km`, 'Chaque seconde ajoute le même chemin : on multiplie.'],
            [`${fmt(r(SON_M_S * t))} m`, 'Ce calcul utilise la vitesse du son.'],
          ]
        : [
            [`${fmt(r(SON_M_S))} m`, 'C’est le chemin d’une seule seconde.'],
            [`${fmt(r(SON_M_S + t))} m`, 'Chaque seconde ajoute le même chemin : on multiplie.'],
            [`${fmt(r(LUMIERE_KM_S * t))} km`, 'Ce calcul utilise la vitesse de la lumière.'],
          ],
      etapes: ['Repère la vitesse donnée et la durée.', 'Multiplie la vitesse par la durée.'],
      indice: 'Chaque seconde ajoute la même distance.',
    },
    45,
  );
};

const EMETTEURS = ['une cloche', 'un sifflet', 'une sirène', 'un tambour', 'un klaxon', 'une corne de brume'] as const;
const ENGINS = ['une sonde', 'un satellite', 'un vaisseau', 'une station spatiale', 'un télescope spatial'] as const;

const niveau3 = (rng: Rng): QuestionDraft => {
  const type = rng.int(0, 2);
  const t = rng.int(2, 15);
  if (type === 0) {
    const d = SON_M_S * t;
    return {
      prompt: `${DONNEE_SON} Tu entends ${rng.pick(EMETTEURS)} ${t} s après l’émission du son. Calcule la distance qui vous sépare, en mètres.`,
      answer: num(r(d), 'm'),
      traps: traps(r(d), [
        [r(SON_M_S + t), 'Chaque seconde ajoute la même distance : on multiplie.'],
        [r(SON_M_S, t), 'La distance grandit avec la durée : multiplie au lieu de diviser.'],
      ]),
      hint: 'Utilise la relation entre distance, vitesse et durée.',
      steps: [
        'Écris la relation : d = v × t.',
        `Remplace : d = ${SON_M_S} × ${t}.`,
        `Écris la distance : **${fmt(r(d))} m**.`,
      ],
      targetSeconds: 50,
    };
  }
  const d = LUMIERE_KM_S * t;
  if (type === 1) {
    return {
      prompt: `${DONNEE_LUMIERE} Un signal lumineux envoyé par ${rng.pick(ENGINS)} voyage ${t} s dans le vide. Calcule la distance parcourue, en km.`,
      answer: num(r(d), 'km'),
      traps: traps(r(d), [
        [r(SON_M_S * t), 'Tu as utilisé la vitesse du son : ici le signal est lumineux.'],
        [r(LUMIERE_KM_S + t), 'Chaque seconde ajoute la même distance : on multiplie.'],
      ]),
      hint: 'Repère la vitesse du signal, puis multiplie.',
      steps: [
        'Écris la relation : d = v × t.',
        `Remplace : d = ${fmt(r(LUMIERE_KM_S))} × ${t}.`,
        `Écris la distance : **${fmt(r(d))} km**.`,
      ],
      targetSeconds: 60,
    };
  }
  return {
    prompt: `${DONNEE_LUMIERE} Un signal lumineux parcourt ${fmt(r(d))} km dans le vide. Calcule la durée du trajet, en secondes.`,
    answer: num(r(t), 's'),
    traps: traps(r(t), [
      [r(d - LUMIERE_KM_S), 'On ne soustrait pas : divise la distance par la vitesse.'],
      [r(d, SON_M_S), 'Tu as utilisé la vitesse du son : ici le signal est lumineux.'],
    ]),
    hint: 'Cherche combien de fois le chemin d’une seconde tient dans la distance.',
    steps: [
      'Écris la relation : t = d ÷ v.',
      `Remplace : t = ${fmt(r(d))} ÷ ${fmt(r(LUMIERE_KM_S))}.`,
      `Écris la durée : **${t} s**.`,
    ],
    targetSeconds: 60,
  };
};

/** Milieux et vitesses de l'exercice (m/s) : des données annoncées, pas des faits. */
const MILIEUX: readonly (readonly [string, number])[] = [
  ['dans un tube rempli d’eau', 1500],
  ['dans une barre d’acier', 5100],
  ['dans une poutre de bois', 3600],
  ['dans un tuyau rempli de gaz', 260],
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const type = rng.int(0, 2);
  if (type === 0) {
    const t = rng.int(2, 15);
    const km = r(SON_M_S * t, 1000);
    return {
      prompt: `${DONNEE_SON} Un son est émis à ${fmt(km)} km de toi. Calcule la durée de son trajet jusqu’à toi, en secondes.`,
      answer: num(r(t), 's'),
      traps: traps(r(t), [
        [r(t, 1000), 'Convertis d’abord les kilomètres en mètres : la vitesse est en m/s.'],
        [r(SON_M_S * t * SON_M_S), 'Pour une durée, divise la distance par la vitesse.'],
      ]),
      hint: 'Les unités de distance doivent être les mêmes dans la donnée et dans la vitesse.',
      steps: [
        `Convertis : ${fmt(km)} km = ${fmt(r(SON_M_S * t))} m.`,
        `Divise la distance par la vitesse : ${fmt(r(SON_M_S * t))} ÷ ${SON_M_S}.`,
        `Écris la durée : **${t} s**.`,
      ],
      targetSeconds: 75,
    };
  }
  if (type === 1) {
    const [milieu, v] = rng.pick(MILIEUX);
    const t = rng.int(2, 9);
    const d = v * t;
    return {
      prompt: `Mesure (données de l’exercice) : ${milieu}, un son parcourt ${fmt(r(d))} m en ${t} s. Calcule sa vitesse, en m/s.`,
      answer: num(r(v), 'm/s'),
      traps: traps(r(v), [
        [r(d * t), 'Une vitesse est la distance de chaque seconde : divise par la durée.'],
        [r(SON_M_S), 'La valeur de l’air ne s’applique pas à un autre milieu : calcule avec la mesure.'],
      ]),
      hint: 'Cherche la distance parcourue en une seule seconde.',
      steps: [
        'Écris la relation : v = d ÷ t.',
        `Remplace : v = ${fmt(r(d))} ÷ ${t}.`,
        `Écris la vitesse : **${fmt(r(v))} m/s**.`,
      ],
      targetSeconds: 70,
    };
  }
  const kms = r(rng.int(11, 59), 10);
  const ms = r(kms.n * 1000, kms.d);
  return {
    prompt: `Mesure (données de l’exercice) : dans un solide, un son se propage à ${fmt(kms)} km/s. Exprime cette vitesse en m/s.`,
    answer: num(ms, 'm/s'),
    traps: traps(ms, [
      [r(kms.n * 100, kms.d), 'Un kilomètre vaut 1 000 m, pas 100 m.'],
      [r(kms.n, kms.d * 1000), 'Le mètre est plus petit que le kilomètre : le nombre doit grandir.'],
    ]),
    hint: 'Combien de mètres y a-t-il dans un kilomètre ?',
    steps: [
      'Rappelle-toi que 1 km vaut 1 000 m.',
      `Multiplie : ${fmt(kms)} × 1 000.`,
      `Écris la vitesse : **${fmt(ms)} m/s**.`,
    ],
    targetSeconds: 60,
  };
};

const LIEUX = ['dans une vallée', 'près d’un lac', 'sur une plaine', 'sur une longue plage'] as const;

const niveau5 = (rng: Rng): QuestionDraft => {
  const type = rng.int(0, 2);
  if (type === 0) {
    const t = rng.int(3, 20);
    const km = r(SON_M_S * t, 1000);
    return {
      prompt: 'Lis les notes. À quelle distance, en kilomètres, l’éclair a-t-il eu lieu ?',
      figure: {
        kind: 'document',
        title: 'Notes d’observation (données de l’exercice)',
        lines: [
          `L’éclair est vu à 21 h ${rng.int(10, 59)}.`,
          `Le tonnerre est entendu ${t} s plus tard.`,
          DONNEE_SON,
          DONNEE_LUMIERE,
        ],
      },
      answer: num(km, 'km'),
      traps: traps(km, [
        [r(SON_M_S * t), 'Ce nombre est en mètres : convertis-le en kilomètres.'],
        [r(LUMIERE_KM_S * t), 'La durée mesurée est celle du son : la lumière arrive presque aussitôt.'],
      ]),
      hint: 'Choisis la vitesse du signal qui met tout ce temps à venir.',
      steps: [
        'Utilise le son : la lumière arrive presque aussitôt.',
        `Calcule : ${SON_M_S} × ${t} = ${fmt(r(SON_M_S * t))} m.`,
        `Convertis en kilomètres : **${fmt(km)} km**.`,
      ],
      targetSeconds: 100,
    };
  }
  if (type === 1) {
    const n = rng.int(1, 8);
    const d = 1020 * n;
    const air = r(d, SON_M_S);
    const rail = r(d, 5100);
    const ecart = r(14 * n, 5);
    return {
      prompt: 'Lis la fiche. Calcule l’écart, en secondes, entre les arrivées des deux sons.',
      figure: {
        kind: 'document',
        title: 'Expérience (données de l’exercice)',
        lines: [
          `Un coup est donné sur un long rail, à ${fmt(r(d))} m d’un micro.`,
          'Un son arrive par le rail, à 5 100 m/s.',
          `L’autre arrive par l’air, à ${SON_M_S} m/s.`,
        ],
      },
      answer: num(ecart, 's'),
      traps: traps(ecart, [
        [air, 'C’est la durée dans l’air seule : retire la durée dans le rail.'],
        [rail, 'C’est la durée dans le rail seule : compare-la à celle dans l’air.'],
        [r(d, 5100 - SON_M_S), 'On ne soustrait pas les vitesses : calcule d’abord chaque durée.'],
      ]),
      hint: 'Calcule une durée par chemin, puis compare-les.',
      steps: [
        `Calcule la durée dans l’air : ${fmt(r(d))} ÷ ${SON_M_S} = ${fmt(air)} s.`,
        `Calcule la durée dans le rail : ${fmt(r(d))} ÷ 5 100 = ${fmt(rail)} s.`,
        `Soustrais les deux durées : **${fmt(ecart)} s**.`,
      ],
      targetSeconds: 130,
    };
  }
  const k = rng.int(1, 6);
  const d = 170 * k;
  const t = r(k, 2);
  const km = r(d, 1000);
  return {
    prompt: 'Lis le compte rendu. Combien de secondes après avoir vu la fumée le juge entend-il le signal ?',
    figure: {
      kind: 'document',
      title: `Départ d’une course ${rng.pick(LIEUX)} (données de l’exercice)`,
      lines: [
        `La personne qui donne le départ est à ${fmt(km)} km du juge.`,
        'Son pistolet produit au même instant un bruit et une fumée.',
        'La lumière venue de la fumée atteint le juge presque aussitôt.',
        DONNEE_SON,
      ],
    },
    answer: num(t, 's'),
    traps: traps(t, [
      [r(t.n, t.d * 1000), 'Convertis d’abord les kilomètres en mètres : la vitesse est en m/s.'],
      [r(d * SON_M_S), 'Pour une durée, divise la distance par la vitesse.'],
      [r(d, LUMIERE_KM_S), 'Le retard vient du son : prends sa vitesse, pas celle de la lumière.'],
      [r(k), 'Le son va seulement du pistolet au juge : ne compte pas de trajet retour.'],
    ]),
    hint: 'La fumée se voit presque aussitôt : seul le son prend du temps.',
    steps: [
      'Repère le signal en retard : c’est le son.',
      `Convertis la distance : ${fmt(km)} km = ${fmt(r(d))} m.`,
      `Divise la distance par la vitesse : ${fmt(r(d))} ÷ ${SON_M_S}.`,
      `Écris la durée : **${fmt(t)} s**.`,
    ],
    targetSeconds: 100,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const vitessesSignaux: Skill = {
  id: 'p4-vitesses-signaux',
  title: 'La vitesse de la lumière et du son',
  levels: 5,
  version: 1,
  sens: [
    {
      type: 'usage',
      text: 'Le temps entre l’éclair et le tonnerre permet d’estimer la distance d’un orage.',
      source: 'cnrtl-propagation',
      citation:
        'l’estimation de la distance d’un orage par le temps écoulé entre la vision de l’éclair et le bruit du tonnerre',
    },
    {
      type: 'savais-tu',
      text: 'La lumière file à environ 300 000 km/s dans le vide ; le son fait 344 m/s dans l’air.',
      source: 'academie-propagation',
      citation:
        'La vitesse de propagation du son dans l’air est de 344 m/s, celle de la lumière dans le vide d’environ 300 000 km/s.',
    },
  ],
  lesson: {
    memo: [
      'La **vitesse de propagation** de la lumière dans le **vide** est d’environ 300 000 km/s ; celle du son dans l’air, environ 340 m/s.',
      'La lumière est donc bien plus rapide : pendant un orage, tu vois l’éclair avant d’entendre le tonnerre.',
      'Calcule avec distance = vitesse × durée, en accordant les unités : des mètres avec des mètres par seconde.',
    ],
    ...referencesSignaux(
      'signaux-attendus',
      'vitesse-programme',
      'son-distance',
      'relation-programme',
      'lumiere-vide',
      'vitesse-lumiere',
      'vitesse-son',
      'orage',
    ),
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
