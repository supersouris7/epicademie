import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { association, ordre, saisie } from './outils.ts';
import { references } from './donnees-systeme-solaire.ts';

// ——— Les saisons : la révolution de la Terre et la durée du jour (CM1) ———

const SAISONS = ['Printemps', 'Été', 'Automne', 'Hiver'] as const;

const niveau1 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const { answer, traps } = choice(rng, 'en été', [
      { label: 'en hiver', why: 'En hiver, les jours sont les plus courts de l’année.' },
      { label: 'au printemps', why: 'Au printemps, les jours rallongent, mais ils sont plus longs en été.' },
    ]);
    return {
      prompt: 'Choisis la bonne réponse. En quelle saison les jours sont-ils les plus longs ?',
      answer,
      traps,
      hint: 'Pense à la saison où le Soleil reste le plus longtemps dans le ciel.',
      steps: [
        'Compare les durées du jour selon les saisons.',
        'Retiens : en été, le Soleil se couche tard.',
        'Réponds : **en été**.',
      ],
      targetSeconds: 25,
    };
  }
  if (t === 1) {
    const { answer, traps } = choice(rng, 'sa révolution autour du Soleil', [
      {
        label: 'sa rotation sur elle-même',
        why: 'La rotation de la Terre dure un jour, soit 24 heures.',
      },
      { label: 'le tour de la Lune autour de la Terre', why: 'La Lune tourne autour de la Terre, pas l’inverse.' },
    ]);
    return {
      prompt: 'Choisis la bonne réponse. Quel mouvement de la Terre dure une année ?',
      answer,
      traps,
      hint: 'Une année dure environ 365 jours.',
      steps: [
        'Regarde la durée de chaque mouvement de la Terre.',
        'Retiens : la rotation dure un jour, la révolution une année.',
        'Réponds : **sa révolution autour du Soleil**.',
      ],
      targetSeconds: 25,
    };
  }
  const { answer, traps } = choice(rng, 'quatre', [
    { label: 'deux', why: 'Printemps, été, automne et hiver font quatre saisons.' },
    { label: 'douze', why: 'Douze, c’est le nombre de mois dans une année.' },
  ]);
  return {
    prompt: 'Choisis la bonne réponse. Combien de saisons compte une année ?',
    answer,
    traps,
    hint: 'Nomme les saisons dans ta tête.',
    steps: ['Compte les saisons de l’année.', 'Retiens : printemps, été, automne, hiver.', 'Réponds : **quatre**.'],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires: readonly (readonly [string, string])[] = [
      ['Printemps', 'les jours rallongent'],
      ['Été', 'les jours sont les plus longs'],
      ['Hiver', 'les jours sont les plus courts'],
    ];
    return {
      prompt: 'Associe chaque saison à sa caractéristique.',
      answer: association(rng, paires),
      hint: 'Commence par la saison où les jours sont les plus longs.',
      steps: [
        'Compare la durée du jour en été et en hiver.',
        'Associe chaque saison à ses jours.',
        `Réponds : **${paires.map(([a, b]) => `${a} → ${b}`).join(' ; ')}**.`,
      ],
      targetSeconds: 45,
    };
  }
  const { answer, traps } = choice(rng, 'parce que le Soleil monte plus ou moins haut dans le ciel', [
    {
      label: 'parce que la Lune cache le Soleil',
      why: 'La Lune ne cache pas le Soleil tous les jours : les saisons durent des mois.',
    },
    {
      label: 'parce que la Terre s’arrête de tourner',
      why: 'La Terre ne s’arrête jamais de tourner sur elle-même.',
    },
  ]);
  return {
    prompt: 'Choisis la bonne réponse. Pourquoi la durée du jour change-t-elle au cours de l’année ?',
    answer,
    traps,
    hint: 'Observe la hauteur du Soleil dans le ciel en juin et en décembre.',
    steps: [
      'Compare la position du Soleil au fil des mois.',
      'Retiens : son inclinaison apparente varie au cours des saisons.',
      'Réponds : **parce que le Soleil monte plus ou moins haut dans le ciel**.',
    ],
    targetSeconds: 45,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => ({
  prompt: 'Range les quatre saisons dans l’ordre de l’année, du 1er janvier à la fin décembre.',
  answer: ordre(rng, [...SAISONS]),
  hint: 'Pense à la saison des grandes vacances.',
  steps: [
    'Repère la saison des vacances d’été.',
    'Retiens : l’année commence au printemps.',
    'Réponds : **Printemps, Été, Automne, Hiver**.',
  ],
  targetSeconds: 40,
});

const SAISIES: readonly (readonly [string, readonly string[], readonly (readonly [string, string])[], string[]])[] = [
  [
    'Sans propositions. Écris le nom de la saison où les jours sont les plus longs.',
    ['été', 'ete', 'l’été', 'l’ete', 'en été', 'en ete'],
    [
      ['hiver', 'En hiver, les jours sont les plus courts de l’année.'],
      ['printemps', 'Au printemps, les jours rallongent mais ne sont pas les plus longs.'],
    ],
    [
      'Compare les durées du jour selon les saisons.',
      'Retiens : c’est en été que le Soleil se couche le plus tard.',
      'Réponds : **été**.',
    ],
  ],
  [
    'Sans propositions. Écris le nom de la saison où les jours sont les plus courts.',
    ['hiver', 'l’hiver', 'en hiver'],
    [
      ['été', 'En été, les jours sont les plus longs.'],
      ['automne', 'En automne, les jours raccourcissent mais restent plus longs qu’en hiver.'],
    ],
    [
      'Compare les durées du jour selon les saisons.',
      'Retiens : c’est en hiver que le Soleil se couche le plus tôt.',
      'Réponds : **hiver**.',
    ],
  ],
  [
    'Sans propositions. Écris le nom du mouvement de la Terre autour du Soleil qui dure une année.',
    ['révolution', 'revolution', 'la révolution', 'une révolution', 'mouvement de révolution'],
    [['rotation', 'La rotation de la Terre dure un jour, pas une année.']],
    [
      'Regarde la durée demandée : une année.',
      'Retiens : le tour autour du Soleil s’appelle la révolution.',
      'Réponds : **révolution**.',
    ],
  ],
  [
    'Sans propositions. Écris la saison qui vient après l’hiver.',
    ['printemps', 'le printemps'],
    [
      ['été', 'Après l’hiver vient le printemps ; l’été vient après le printemps.'],
      ['automne', 'L’automne vient après l’été.'],
    ],
    ['Range les saisons dans l’ordre de l’année.', 'Retiens : hiver, puis printemps.', 'Réponds : **printemps**.'],
  ],
  [
    'Sans propositions. Écris la saison qui vient après l’été.',
    ['automne', 'l’automne'],
    [
      ['hiver', 'Après l’été vient l’automne ; l’hiver vient après l’automne.'],
      ['printemps', 'Le printemps vient avant l’été.'],
    ],
    ['Range les saisons dans l’ordre de l’année.', 'Retiens : été, puis automne.', 'Réponds : **automne**.'],
  ],
  [
    'Sans propositions. Écris combien de saisons compte une année.',
    ['4', 'quatre', '4 saisons', 'quatre saisons'],
    [
      ['12', 'Douze, c’est le nombre de mois dans une année.'],
      ['2', 'Deux, ce sont les saisons des régions tropicales.'],
    ],
    ['Compte les saisons de l’année.', 'Retiens : printemps, été, automne, hiver.', 'Réponds : **quatre**.'],
  ],
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const [prompt, accepte, faux, steps] = rng.pick(SAISIES);
  const { answer, traps } = saisie(accepte, faux);
  return { prompt, answer, traps, hint: 'Relis le mémo de la notion.', steps, targetSeconds: 35 };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const figure = {
    kind: 'document' as const,
    title: 'Relevé des durées du jour (données de l’exercice)',
    lines: [
      '21 mars : le jour dure 12 h.',
      '21 juin : le jour dure 16 h.',
      '23 septembre : le jour dure 12 h.',
      '21 décembre : le jour dure 8 h.',
    ],
  };
  const t = rng.int(0, 2);
  if (t === 0) {
    const { answer, traps } = choice(rng, 'le 21 juin', [
      { label: 'le 21 décembre', why: 'Le 21 décembre, le jour ne dure que 8 h : c’est le plus court.' },
      { label: 'le 21 mars', why: 'Le 21 mars, le jour dure 12 h, comme le 23 septembre.' },
    ]);
    return {
      prompt: 'Lis le document. Choisis la bonne réponse. À quelle date le jour est-il le plus long ?',
      figure,
      answer,
      traps,
      hint: 'Compare les quatre durées du document.',
      steps: [
        'Relis les quatre durées du jour.',
        'Retiens : la plus grande est 16 h, le 21 juin.',
        'Réponds : **le 21 juin**.',
      ],
      targetSeconds: 45,
    };
  }
  if (t === 1) {
    const { answer, traps } = saisie(
      ['été', 'ete', 'l’été', 'l’ete', 'en été', 'en ete'],
      [['hiver', 'Vers le 21 juin, les jours sont les plus longs : c’est l’été, pas l’hiver.']],
    );
    return {
      prompt: 'Lis le document. Écris la saison qui commence vers le 21 juin.',
      figure,
      answer,
      traps,
      hint: 'Le 21 juin est la date où le jour est le plus long.',
      steps: [
        'Repère la date du jour le plus long dans le document.',
        'Retiens : vers le 21 juin commence l’été.',
        'Réponds : **été**.',
      ],
      targetSeconds: 45,
    };
  }
  const { answer, traps } = choice(rng, 'les jours sont plus longs en juin qu’en décembre', [
    {
      label: 'les jours sont plus courts en juin qu’en décembre',
      why: 'Le document indique 16 h en juin et 8 h en décembre.',
    },
    { label: 'le jour dure toujours 12 h', why: 'Le document indique 16 h en juin et 8 h en décembre.' },
  ]);
  return {
    prompt: 'Lis le document. Choisis l’affirmation juste.',
    figure,
    answer,
    traps,
    hint: 'Compare la ligne du 21 juin et celle du 21 décembre.',
    steps: [
      'Relis les durées du 21 juin et du 21 décembre.',
      'Retiens : 16 h en juin contre 8 h en décembre.',
      'Réponds : **les jours sont plus longs en juin qu’en décembre**.',
    ],
    targetSeconds: 45,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const saisons: Skill = {
  id: 'vcm1-saisons',
  title: 'Les saisons',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'La Terre tourne autour du Soleil en une **année** : c’est la **révolution**.',
      'Les durées du jour et de la nuit varient au cours de l’année.',
      'L’année compte quatre **saisons** : printemps, été, automne, hiver.',
    ],
    ...references(
      'saisons-duree-jour',
      'an-revolution',
      'saison-def',
      'revolution-soleil',
      'rotation-revolution-durees',
    ),
  },
  sens: [
    {
      type: 'usage',
      text: 'Les saisons expliquent le temps qu’il fait et la nature autour de toi.',
      source: 'academie-saison',
      citation:
        'caractérisée par certaines conditions climatiques, telles que l’ensoleillement ou la pluviométrie, et par un certain état de la végétation',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
