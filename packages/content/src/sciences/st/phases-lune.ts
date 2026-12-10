import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { association, ordre, saisie } from './outils.ts';
import { references } from './donnees-mouvement-signaux.ts';

// ——— La Lune, satellite de la Terre, et ses phases (programme du cycle 3, CM1) ———

const PHASES = ['nouvelle lune', 'premier quartier', 'pleine lune', 'dernier quartier'] as const;

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const { answer, traps } = choice(rng, 'le satellite de la Terre', [
      { label: 'une planète', why: 'La Lune tourne autour de la Terre : ce n’est pas une planète.' },
      { label: 'une étoile', why: 'La Lune ne brille pas de sa propre lumière : ce n’est pas une étoile.' },
    ]);
    return {
      prompt: 'Choisis la bonne réponse. Qu’est-ce que la Lune ?',
      answer,
      traps,
      hint: 'Pense à l’astre autour duquel la Lune tourne.',
      steps: [
        'La Lune tourne autour de la Terre.',
        'Un astre qui tourne autour d’une planète s’appelle un satellite.',
        'Réponse : **le satellite de la Terre**.',
      ],
      targetSeconds: 25,
    };
  }
  const { answer, traps } = choice(rng, 'du Soleil, qu’elle réfléchit', [
    { label: 'de sa propre lumière', why: 'La Lune ne produit pas de lumière : elle renvoie celle qu’elle reçoit.' },
    { label: 'de la Terre', why: 'La Terre n’émet pas de lumière non plus : c’est le Soleil qui éclaire.' },
  ]);
  return {
    prompt: 'Choisis la bonne réponse. D’où vient la lumière que renvoie la Lune ?',
    answer,
    traps,
    hint: 'La Lune brille la nuit, mais ne produit pas sa propre lumière.',
    steps: [
      'Regarde si la Lune produit de la lumière.',
      'Elle renvoie la lumière reçue du Soleil.',
      'Réponse : **du Soleil, qu’elle réfléchit**.',
    ],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const paires: readonly (readonly [string, string])[] = [
    ['La Lune', 'le satellite de la Terre'],
    ['Sa lumière', 'la lumière du Soleil, réfléchie'],
    ['Une phase', 'un aspect successif de la Lune dans le ciel'],
  ];
  return {
    prompt: 'Associe chaque élément à ce qui lui correspond.',
    answer: association(rng, paires),
    hint: 'Commence par l’astre que tu vois dans le ciel la nuit.',
    steps: [
      'La Lune tourne autour de la Terre : c’est son satellite.',
      'Elle renvoie la lumière du Soleil.',
      'Une phase, c’est un aspect de la Lune qui change au fil des jours.',
      'Chaque élément est relié à **ce qui lui correspond**.',
    ],
    targetSeconds: 45,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => ({
  prompt: 'Range les phases de la Lune dans l’ordre, du début de la lunaison à la suivante.',
  answer: ordre(rng, PHASES),
  hint: 'Commence par la phase où la Lune est entièrement obscurcie.',
  steps: [
    'Nouvelle lune : la Lune est entièrement obscurcie.',
    'Puis le premier quartier, la pleine lune, le dernier quartier.',
    'Ordre : **nouvelle lune, premier quartier, pleine lune, dernier quartier**.',
  ],
  targetSeconds: 50,
});

const niveau4 = (rng: Rng): QuestionDraft => {
  const cas = rng.pick([
    {
      desc: 'La Lune apparaît éclairée tout entière.',
      bon: 'la pleine lune',
      e: [
        {
          label: 'la nouvelle lune',
          why: 'À la nouvelle lune, la Lune est entièrement obscurcie : on ne la voit pas.',
        },
        { label: 'le premier quartier', why: 'Au premier quartier, seule la moitié du disque est visible.' },
      ],
    },
    {
      desc: 'On ne voit pas la Lune dans le ciel : elle est entièrement obscurcie.',
      bon: 'la nouvelle lune',
      e: [
        { label: 'la pleine lune', why: 'À la pleine lune, la Lune apparaît éclairée tout entière.' },
        { label: 'le dernier quartier', why: 'Au dernier quartier, la moitié du disque reste visible.' },
      ],
    },
    {
      desc: 'On voit la moitié du disque de la Lune éclairée, du côté droit, après la nouvelle lune.',
      bon: 'le premier quartier',
      e: [
        {
          label: 'le dernier quartier',
          why: 'Le dernier quartier vient après la pleine lune, et c’est le côté gauche qui est éclairé.',
        },
        { label: 'la pleine lune', why: 'À la pleine lune, tout le disque est éclairé, pas seulement la moitié.' },
      ],
    },
  ]);
  const { answer, traps } = choice(rng, cas.bon, cas.e);
  return {
    prompt: `Choisis la bonne réponse. ${cas.desc} Quelle phase de la Lune est-ce ?`,
    answer,
    traps,
    hint: 'Pense à la forme du disque visible : rien, moitié, tout.',
    steps: [cas.desc, 'Une phase, c’est l’aspect visible de la Lune.', `C’est **${cas.bon}**.`],
    targetSeconds: 35,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const fig = {
    kind: 'document' as const,
    title: 'Le carnet d’observation de Léa',
    lines: [
      'Lundi : la Lune n’est pas visible dans le ciel.',
      'Jeudi : la moitié droite du disque de la Lune est éclairée.',
      'Dimanche suivant : la Lune apparaît éclairée tout entière.',
    ],
  };
  const cas = rng.pick([
    {
      ligne: 'jeudi',
      q: 'Lis le texte. Écris le nom de la phase observée jeudi.',
      bon: ['premier quartier', 'le premier quartier', 'un premier quartier'],
      e: [
        ['pleine lune', 'La pleine lune, c’est quand tout le disque est éclairé : c’était dimanche.'],
        ['nouvelle lune', 'À la nouvelle lune, on ne voit pas la Lune : c’était lundi.'],
      ] as const,
    },
    {
      ligne: 'dimanche',
      q: 'Lis le texte. Écris le nom de la phase observée le dimanche suivant.',
      bon: ['pleine lune', 'la pleine lune', 'une pleine lune'],
      e: [
        ['premier quartier', 'Au premier quartier, seule la moitié du disque est éclairée : c’était jeudi.'],
        ['nouvelle lune', 'À la nouvelle lune, la Lune n’est pas visible : c’était lundi.'],
      ] as const,
    },
  ]);
  const { answer, traps } = saisie(cas.bon, cas.e);
  return {
    prompt: cas.q,
    figure: fig,
    answer,
    traps,
    hint: `Relis la ligne du ${cas.ligne} dans le texte.`,
    steps: [
      `Le ${cas.ligne}, le texte décrit la Lune observée ce jour-là.`,
      'Une phase se reconnaît à la partie éclairée du disque.',
      `Réponse : **${cas.bon[0]}**.`,
    ],
    targetSeconds: 45,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const phasesLune: Skill = {
  id: 'pcm1-phases-lune',
  title: 'Les phases de la Lune',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'La **Lune** est le **satellite** de la Terre : elle ne brille pas, elle réfléchit la lumière du Soleil. Ses **phases** sont les aspects qu’elle présente dans le ciel : nouvelle lune, premier quartier, pleine lune, dernier quartier.',
    ],
    ...references(
      'phases-lune',
      'lune-def',
      'satellite-def',
      'phase-def',
      'quartier-def',
      'pleine-lune-def',
      'nouvelle-lune-def',
    ),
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
