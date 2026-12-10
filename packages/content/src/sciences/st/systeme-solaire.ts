import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { association, saisie } from './outils.ts';
import { references } from './donnees-systeme-solaire.ts';

// ——— Le système solaire : le Soleil, les planètes, la Lune (CM1) ———

const niveau1 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const { answer, traps } = choice(rng, 'une étoile au centre du système solaire', [
      {
        label: 'une planète',
        why: 'Une planète reçoit sa lumière du Soleil : elle tourne autour de lui, pas l’inverse.',
      },
      {
        label: 'un satellite',
        why: 'Un satellite tourne autour d’une planète, comme la Lune autour de la Terre.',
      },
    ]);
    return {
      prompt: 'Choisis la bonne réponse. Qu’est-ce que le Soleil ?',
      answer,
      traps,
      hint: 'Cherche quel astre brille de sa propre lumière.',
      steps: [
        'Regarde la définition d’une étoile.',
        'Retiens : le Soleil brille de sa propre lumière.',
        'Réponds : **une étoile au centre du système solaire**.',
      ],
      targetSeconds: 25,
    };
  }
  if (t === 1) {
    const { answer, traps } = choice(rng, 'le satellite de la Terre', [
      { label: 'une planète', why: 'La Lune tourne autour de la Terre : ce n’est pas une planète.' },
      {
        label: 'une étoile',
        why: 'La Lune ne brille pas toute seule : elle réfléchit la lumière du Soleil.',
      },
    ]);
    return {
      prompt: 'Choisis la bonne réponse. Qu’est-ce que la Lune ?',
      answer,
      traps,
      hint: 'Pense à l’astre autour duquel la Lune tourne.',
      steps: [
        'Regarde autour de quelle planète la Lune tourne.',
        'Retiens : la Lune tourne autour de la Terre.',
        'Réponds : **le satellite de la Terre**.',
      ],
      targetSeconds: 25,
    };
  }
  const { answer, traps } = choice(rng, 'un astre qui tourne autour du Soleil', [
    {
      label: 'un astre qui tourne autour de la Terre',
      why: 'Seul un satellite, comme la Lune, tourne autour de la Terre.',
    },
    { label: 'une étoile', why: 'Une étoile brille de sa propre lumière, elle ne tourne pas autour du Soleil.' },
  ]);
  return {
    prompt: 'Choisis la bonne réponse. Qu’est-ce qu’une planète ?',
    answer,
    traps,
    hint: 'Rappelle-toi d’où vient la lumière d’une planète.',
    steps: [
      'Relis la définition d’une planète.',
      'Vérifie : une planète se meut autour du Soleil.',
      'Réponds : **un astre qui tourne autour du Soleil**.',
    ],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires: readonly (readonly [string, string])[] = [
      ['Le Soleil', 'une étoile au centre du système solaire'],
      ['Une planète', 'un astre qui tourne autour du Soleil'],
      ['La Lune', 'le satellite de la Terre'],
    ];
    return {
      prompt: 'Associe chaque astre à sa description.',
      answer: association(rng, paires),
      hint: 'Commence par l’astre qui brille tout seul.',
      steps: [
        'Repère l’astre qui produit sa propre lumière.',
        'Associe le Soleil à l’étoile, la Lune au satellite.',
        `Réponds : **${paires.map(([a, b]) => `${a} → ${b}`).join(' ; ')}**.`,
      ],
      targetSeconds: 45,
    };
  }
  const { answer, traps } = choice(rng, 'Le Soleil est une étoile et les planètes tournent autour de lui', [
    { label: 'La Terre est une étoile', why: 'La Terre est une planète : elle reçoit sa lumière du Soleil.' },
    { label: 'Le Soleil tourne autour de la Terre', why: 'C’est la Terre qui tourne autour du Soleil.' },
    { label: 'La Lune est une planète', why: 'La Lune est le satellite de la Terre.' },
  ]);
  return {
    prompt: 'Choisis la phrase juste sur le système solaire.',
    answer,
    traps,
    hint: 'Vérifie le rôle de chaque astre : étoile, planète ou satellite.',
    steps: [
      'Classe les trois astres : Soleil, Terre, Lune.',
      'Retiens : le Soleil est l’étoile centrale.',
      'Réponds : **Le Soleil est une étoile et les planètes tournent autour de lui**.',
    ],
    targetSeconds: 40,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const etoiles = rng.shuffle(['étoile', 'planète', 'satellite']);
  const planetes = rng.shuffle(['étoile', 'planète', 'satellite']);
  const satellites = rng.shuffle(['étoile', 'planète', 'satellite']);
  return {
    prompt: 'Complète le texte avec les bons mots.',
    answer: {
      kind: 'cloze',
      parts: [
        'Le Soleil est une ',
        ', au centre du système solaire. La Terre est une ',
        ' qui tourne autour de lui. La Lune est le ',
        ' de la Terre.',
      ],
      blanks: [
        { mode: 'list', options: etoiles, correct: etoiles.indexOf('étoile') },
        { mode: 'list', options: planetes, correct: planetes.indexOf('planète') },
        { mode: 'list', options: satellites, correct: satellites.indexOf('satellite') },
      ],
    },
    hint: 'Le Soleil brille tout seul ; la Terre tourne autour de lui ; la Lune tourne autour de la Terre.',
    steps: [
      'Repère l’astre qui produit sa propre lumière.',
      'Repère l’astre qui tourne autour du Soleil.',
      'Repère l’astre qui tourne autour de la Terre.',
      'Réponds : **étoile**, **planète**, **satellite**.',
    ],
    targetSeconds: 50,
  };
};

const SAISIES: readonly (readonly [string, readonly string[], readonly (readonly [string, string])[], string[]])[] = [
  [
    'Sans propositions. Écris le nom de l’astre qui tourne autour du Soleil.',
    ['planète', 'planete', 'une planète', 'la planète'],
    [
      ['étoile', 'Une étoile brille de sa propre lumière : elle ne tourne pas autour du Soleil.'],
      ['satellite', 'Un satellite tourne autour d’une planète, pas directement autour du Soleil.'],
    ],
    [
      'Relis la définition d’une planète.',
      'Vérifie : elle se meut autour du Soleil sur son orbite.',
      'Réponds : **planète**.',
    ],
  ],
  [
    'Sans propositions. Écris le nom du satellite naturel de la Terre.',
    ['lune', 'la lune', 'Lune', 'la Lune'],
    [
      ['planète', 'La Lune n’est pas une planète : elle tourne autour de la Terre.'],
      ['étoile', 'La Lune ne brille pas toute seule : elle réfléchit la lumière du Soleil.'],
    ],
    [
      'Regarde quel astre tourne autour de la Terre.',
      'Retiens : la Lune est le satellite de la Terre.',
      'Réponds : **lune**.',
    ],
  ],
  [
    'Sans propositions. Écris le nom de l’étoile au centre du système solaire.',
    ['soleil', 'le soleil', 'Soleil', 'le Soleil'],
    [
      ['planète', 'Une planète reçoit sa lumière du Soleil : elle n’est pas au centre.'],
      ['lune', 'La Lune est le satellite de la Terre.'],
    ],
    [
      'Cherche l’astre qui brille de sa propre lumière.',
      'Vérifie : c’est le centre du système solaire.',
      'Réponds : **soleil**.',
    ],
  ],
  [
    'Sans propositions. Écris le nom du chemin suivi par la Terre autour du Soleil.',
    ['orbite', 'l’orbite', 'son orbite'],
    [
      ['rotation', 'La rotation, c’est le tour de la Terre sur elle-même.'],
      ['révolution', 'La révolution, c’est le mouvement complet autour du Soleil.'],
    ],
    ['Relis la définition d’une orbite.', 'Retiens : c’est la trajectoire autour d’un astre.', 'Réponds : **orbite**.'],
  ],
  [
    'Sans propositions. Écris le mot qui désigne tout corps céleste.',
    ['astre', 'un astre', 'l’astre'],
    [
      ['planète', 'Une planète n’est qu’un seul type d’astre.'],
      ['étoile', 'Une étoile n’est qu’un seul type d’astre.'],
    ],
    ['Relis la définition d’astre.', 'Vérifie : étoile, planète et satellite sont des astres.', 'Réponds : **astre**.'],
  ],
  [
    'Sans propositions. Écris le nom de la planète sur laquelle nous vivons.',
    ['terre', 'la terre', 'Terre', 'la Terre'],
    [
      ['lune', 'La Lune tourne autour de la Terre.'],
      ['soleil', 'Le Soleil est une étoile, pas une planète.'],
    ],
    ['Cherche la planète habitée par les humains.', 'Retiens : c’est la Terre.', 'Réponds : **terre**.'],
  ],
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const [prompt, accepte, faux, steps] = rng.pick(SAISIES);
  const { answer, traps } = saisie(accepte, faux);
  return { prompt, answer, traps, hint: 'Cherche dans le glossaire le mot demandé.', steps, targetSeconds: 35 };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const figure = {
    kind: 'document' as const,
    title: 'Maquette du système solaire (données de l’exercice)',
    lines: [
      'Au centre de la maquette, une grosse boule jaune représente le Soleil.',
      'Autour, plusieurs boules représentent les planètes : elles tournent autour du Soleil.',
      'Une petite boule grise tourne autour de la boule bleue : c’est la Lune.',
    ],
  };
  const t = rng.int(0, 2);
  if (t === 0) {
    const { answer, traps } = choice(rng, 'la grosse boule jaune au centre', [
      { label: 'la petite boule grise', why: 'La petite boule grise, c’est la Lune : elle tourne autour de la Terre.' },
      { label: 'la boule bleue', why: 'La boule bleue, c’est la Terre : une planète tourne autour du Soleil.' },
    ]);
    return {
      prompt: 'Lis le document. Choisis la bonne réponse. Quelle boule représente le Soleil ?',
      figure,
      answer,
      traps,
      hint: 'Relis la première ligne du document.',
      steps: [
        'Lis la ligne qui décrit le centre de la maquette.',
        'Retiens : la grosse boule jaune au centre est le Soleil.',
        'Réponds : **la grosse boule jaune au centre**.',
      ],
      targetSeconds: 45,
    };
  }
  if (t === 1) {
    const { answer, traps } = saisie(
      ['soleil', 'le soleil', 'Soleil', 'le Soleil'],
      [
        ['terre', 'La Terre est une planète : elle tourne autour du Soleil, elle n’est pas au centre.'],
        ['lune', 'La Lune est le satellite de la Terre.'],
      ],
    );
    return {
      prompt: 'Lis le document. Écris le nom de l’astre qui est au centre de la maquette.',
      figure,
      answer,
      traps,
      hint: 'Cherche l’astre autour duquel toutes les boules tournent.',
      steps: [
        'Observe autour de quelle boule les autres tournent.',
        'Retiens : toutes les planètes tournent autour du Soleil.',
        'Réponds : **soleil**.',
      ],
      targetSeconds: 45,
    };
  }
  const { answer, traps } = choice(rng, 'la Lune, satellite de la Terre', [
    { label: 'le Soleil', why: 'Le Soleil est au centre : ce n’est pas la petite boule grise.' },
    {
      label: 'une planète',
      why: 'La petite boule grise tourne autour de la boule bleue : c’est un satellite, pas une planète.',
    },
  ]);
  return {
    prompt: 'Lis le document. Choisis la bonne réponse. Que représente la petite boule grise ?',
    figure,
    answer,
    traps,
    hint: 'Regarde autour de quelle boule tourne la petite boule grise.',
    steps: [
      'Repère la boule autour de laquelle tourne la boule grise.',
      'Retiens : elle tourne autour de la Terre, c’est la Lune.',
      'Réponds : **la Lune, satellite de la Terre**.',
    ],
    targetSeconds: 45,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const systemeSolaire: Skill = {
  id: 'vcm1-systeme-solaire',
  title: 'Le système solaire',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Le **système solaire**, c’est le **Soleil** et les **astres** qui tournent autour.',
      'Le Soleil est une **étoile** ; la **Terre**, une **planète** sur son **orbite**.',
      'La **Lune** est le **satellite** de la Terre.',
    ],
    ...references(
      'situer-terre',
      'soleil-centre',
      'etoile-def',
      'planete-def',
      'planete-lumiere',
      'astre-def',
      'orbite-def',
      'lune-reflechit',
      'satellite-def',
    ),
  },
  sens: [
    {
      type: 'usage',
      text: 'Savoir situer la Terre, c’est comprendre le ciel que tu vois chaque jour.',
      source: 'cycle3-2020',
      citation: 'Situer la terre dans le système solaire.',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
