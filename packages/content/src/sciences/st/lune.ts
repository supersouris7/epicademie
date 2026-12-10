import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { association, ordre, saisie } from './outils.ts';
import { references } from './donnees-systeme-solaire.ts';

// ——— La Lune : satellite de la Terre et ses phases (CM1) ———

const PHASES = ['nouvelle lune', 'premier quartier', 'pleine lune', 'dernier quartier'] as const;

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const { answer, traps } = choice(rng, 'le satellite de la Terre', [
      { label: 'une planète', why: 'La Lune tourne autour de la Terre : ce n’est pas une planète.' },
      { label: 'une étoile', why: 'La Lune ne brille pas de sa propre lumière.' },
    ]);
    return {
      prompt: 'Choisis la bonne réponse. Qu’est-ce que la Lune ?',
      answer,
      traps,
      hint: 'Pense à l’astre autour duquel la Lune tourne.',
      steps: [
        'Regarde autour de quelle planète la Lune tourne.',
        'Retiens : la Lune est le satellite de la Terre.',
        'Réponds : **le satellite de la Terre**.',
      ],
      targetSeconds: 25,
    };
  }
  const { answer, traps } = choice(rng, 'du Soleil, qu’elle réfléchit', [
    { label: 'de sa propre lumière', why: 'La Lune ne produit pas de lumière : elle réfléchit celle du Soleil.' },
    { label: 'de la Terre', why: 'La Terre n’émet pas de lumière non plus : c’est le Soleil qui éclaire.' },
  ]);
  return {
    prompt: 'Choisis la bonne réponse. D’où vient la lumière que renvoie la Lune ?',
    answer,
    traps,
    hint: 'La Lune brille la nuit, mais ne produit pas sa propre lumière.',
    steps: [
      'Regarde si la Lune produit de la lumière.',
      'Retiens : elle réfléchit la lumière reçue du Soleil.',
      'Réponds : **du Soleil, qu’elle réfléchit**.',
    ],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires: readonly (readonly [string, string])[] = [
      ['La Lune', 'le satellite de la Terre'],
      ['Sa lumière', 'la lumière du Soleil, réfléchie'],
      ['Une phase', 'un aspect successif de la Lune'],
    ];
    return {
      prompt: 'Associe chaque élément à ce qui lui correspond.',
      answer: association(rng, paires),
      hint: 'Commence par l’élément que tu vois dans le ciel la nuit.',
      steps: [
        'Repère l’astre qui tourne autour de la Terre.',
        'Associe Lune-satellite, lumière-Soleil, phase-aspect.',
        `Réponds : **${paires.map(([a, b]) => `${a} → ${b}`).join(' ; ')}**.`,
      ],
      targetSeconds: 45,
    };
  }
  const { answer, traps } = choice(rng, 'un aspect successif de la Lune', [
    {
      label: 'la partie de la Lune éclairée par la Terre',
      why: 'C’est le Soleil qui éclaire la Lune, pas la Terre.',
    },
    { label: 'un satellite artificiel', why: 'Un satellite artificiel est lancé par l’être humain, pas la Lune.' },
  ]);
  return {
    prompt: 'Choisis la bonne réponse. Qu’est-ce qu’une phase de la Lune ?',
    answer,
    traps,
    hint: 'Observe la Lune plusieurs soirs de suite.',
    steps: [
      'Regarde la définition d’une phase.',
      'Retiens : c’est un aspect successif pour un observateur terrestre.',
      'Réponds : **un aspect successif de la Lune**.',
    ],
    targetSeconds: 40,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => ({
  prompt: 'Range les quatre phases de la Lune dans l’ordre, de la nouvelle lune à la suivante.',
  answer: ordre(rng, [...PHASES]),
  hint: 'Rappelle-toi : après la pleine lune, le disque diminue.',
  steps: [
    'Repère la phase où le disque est entièrement éclairé.',
    'Retiens : nouvelle lune, puis quartiers, puis pleine lune.',
    'Réponds : **nouvelle lune, premier quartier, pleine lune, dernier quartier**.',
  ],
  targetSeconds: 40,
});

const SAISIES: readonly (readonly [string, readonly string[], readonly (readonly [string, string])[], string[]])[] = [
  [
    'Sans propositions. Écris le nom de la phase où la Lune est entièrement éclairée.',
    ['pleine lune', 'la pleine lune', 'pleine Lune', 'la pleine Lune'],
    [
      ['nouvelle lune', 'À la nouvelle lune, la Lune n’est presque pas visible.'],
      ['premier quartier', 'Au premier quartier, seule la moitié du disque est visible.'],
    ],
    [
      'Regarde quand tout le disque de la Lune est éclairé.',
      'Retiens : c’est la pleine lune.',
      'Réponds : **pleine lune**.',
    ],
  ],
  [
    'Sans propositions. Écris le nom de la phase où la Lune n’est presque pas visible.',
    ['nouvelle lune', 'la nouvelle lune'],
    [
      ['pleine lune', 'À la pleine lune, tout le disque est éclairé.'],
      ['dernier quartier', 'Au dernier quartier, la moitié du disque reste visible.'],
    ],
    [
      'Regarde quand le disque de la Lune disparaît presque.',
      'Retiens : c’est la nouvelle lune.',
      'Réponds : **nouvelle lune**.',
    ],
  ],
  [
    'Sans propositions. Écris la phase où la moitié droite du disque est éclairée.',
    ['premier quartier', 'le premier quartier'],
    [
      ['dernier quartier', 'Au dernier quartier, c’est la moitié gauche qui est éclairée.'],
      ['pleine lune', 'À la pleine lune, tout le disque est éclairé.'],
    ],
    [
      'Regarde quelle moitié du disque est éclairée.',
      'Retiens : moitié droite avant la pleine lune, c’est le premier quartier.',
      'Réponds : **premier quartier**.',
    ],
  ],
  [
    'Sans propositions. Écris la phase où la moitié gauche du disque est éclairée.',
    ['dernier quartier', 'le dernier quartier'],
    [
      ['premier quartier', 'Au premier quartier, c’est la moitié droite qui est éclairée.'],
      ['nouvelle lune', 'À la nouvelle lune, le disque n’est presque pas visible.'],
    ],
    [
      'Regarde quelle moitié du disque est éclairée.',
      'Retiens : après la pleine lune, c’est le dernier quartier.',
      'Réponds : **dernier quartier**.',
    ],
  ],
  [
    'Sans propositions. Écris le nom de l’astre autour duquel la Lune tourne.',
    ['terre', 'la terre', 'Terre', 'la Terre'],
    [
      ['soleil', 'C’est la Terre qui tourne autour du Soleil, pas la Lune.'],
      ['planète', 'La Lune n’est pas une planète.'],
    ],
    [
      'Regarde autour de quel astre la Lune tourne.',
      'Retiens : la Lune tourne autour de la Terre.',
      'Réponds : **terre**.',
    ],
  ],
  [
    'Sans propositions. Écris d’où vient la lumière de la Lune.',
    ['du soleil', 'le soleil', 'soleil', 'du Soleil', 'le Soleil'],
    [
      ['de la terre', 'La Terre n’émet pas de lumière.'],
      ['d’elle-même', 'La Lune ne produit pas sa propre lumière.'],
    ],
    ['Regarde si la Lune produit de la lumière.', 'Retiens : elle réfléchit celle du Soleil.', 'Réponds : **soleil**.'],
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
    title: 'Carnet d’observation de la Lune (données de l’exercice)',
    lines: [
      'Jour 1 : la Lune n’est presque pas visible.',
      'Jour 8 : la moitié droite du disque est éclairée.',
      'Jour 15 : le disque entier est éclairé.',
      'Jour 22 : la moitié gauche du disque est éclairée.',
    ],
  };
  const t = rng.int(0, 2);
  if (t === 0) {
    const { answer, traps } = choice(rng, 'la pleine lune', [
      { label: 'la nouvelle lune', why: 'Au jour 1, la Lune n’est presque pas visible : c’est la nouvelle lune.' },
      { label: 'un quartier', why: 'Aux jours 8 et 22, seule la moitié du disque est éclairée.' },
    ]);
    return {
      prompt: 'Lis le document. Choisis la bonne réponse. Quelle phase observe-t-on au jour 15 ?',
      figure,
      answer,
      traps,
      hint: 'Relis la ligne du jour 15.',
      steps: [
        'Relis ce qui est observé au jour 15.',
        'Retiens : le disque entier est éclairé, c’est la pleine lune.',
        'Réponds : **la pleine lune**.',
      ],
      targetSeconds: 45,
    };
  }
  if (t === 1) {
    const { answer, traps } = saisie(
      ['premier quartier', 'le premier quartier'],
      [
        ['dernier quartier', 'Au jour 8, c’est la moitié droite qui est éclairée : premier quartier.'],
        ['pleine lune', 'Au jour 15 seulement, le disque entier est éclairé.'],
      ],
    );
    return {
      prompt: 'Lis le document. Écris la phase observée au jour 8.',
      figure,
      answer,
      traps,
      hint: 'Au jour 8, la moitié droite du disque est éclairée.',
      steps: [
        'Relis la ligne du jour 8.',
        'Retiens : moitié droite avant la pleine lune, c’est le premier quartier.',
        'Réponds : **premier quartier**.',
      ],
      targetSeconds: 45,
    };
  }
  const { answer, traps } = choice(rng, 'le dernier quartier', [
    { label: 'le premier quartier', why: 'Le premier quartier vient avant la pleine lune, pas après.' },
    { label: 'la nouvelle lune', why: 'La nouvelle lune vient après le dernier quartier.' },
  ]);
  return {
    prompt: 'Lis le document. Choisis la bonne réponse. Quelle phase vient juste après la pleine lune ?',
    figure,
    answer,
    traps,
    hint: 'Relis la ligne du jour 22, après le jour 15.',
    steps: [
      'Repère la phase observée après le jour 15.',
      'Retiens : au jour 22, la moitié gauche est éclairée, c’est le dernier quartier.',
      'Réponds : **le dernier quartier**.',
    ],
    targetSeconds: 45,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const lune: Skill = {
  id: 'vcm1-lune',
  title: 'La Lune',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'La **Lune** est le **satellite** de la Terre : elle tourne autour d’elle.',
      'Elle ne produit pas de lumière : elle réfléchit celle du **Soleil**.',
      'Ses **phases** sont ses aspects : nouvelle lune, quartiers, **pleine lune**.',
    ],
    ...references('phases-lune', 'lune-reflechit', 'satellite-def', 'phase-def', 'quartier-def'),
  },
  sens: [
    {
      type: 'usage',
      text: 'Observer les phases de la Lune, c’est suivre le ciel chaque soir.',
      source: 'cycle3-2020',
      citation: 'Observer, schématiser et nommer les phases de la Lune.',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
