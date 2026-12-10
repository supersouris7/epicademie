import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { association, saisie } from './outils.ts';
import { references } from './donnees-mouvement-signaux.ts';

// ——— Ombre propre et ombre portée (programme du cycle 3, CM1 : matériaux opaques et lumière) ———

const niveau1 = (rng: Rng): QuestionDraft => {
  const { answer, traps } = choice(rng, 'un objet opaque qui bloque la lumière', [
    { label: 'un objet transparent', why: 'Un objet transparent laisse passer la lumière : il ne fait pas d’ombre.' },
    {
      label: 'la source de lumière elle-même',
      why: 'La lampe ou le Soleil produisent la lumière : ils ne la bloquent pas.',
    },
  ]);
  return {
    prompt: 'Choisis la bonne réponse. Qu’est-ce qui crée une ombre ?',
    answer,
    traps,
    hint: 'Pense à ce qui se passe quand tu mets ta main devant une lampe.',
    steps: [
      'Une ombre apparaît quand la lumière est arrêtée.',
      'Seul un objet opaque arrête la lumière.',
      'Réponse : **un objet opaque qui bloque la lumière**.',
    ],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const { answer, traps } = choice(rng, 'sur le mur, derrière la figurine', [
    {
      label: 'sur la figurine, du côté de la lampe',
      why: 'Cette partie éclairée de la figurine n’est pas une ombre : c’est le côté qui reçoit la lumière.',
    },
    { label: 'sur la lampe', why: 'La lampe est la source de lumière : elle ne projette pas d’ombre.' },
  ]);
  return {
    prompt: 'Une lampe éclaire une figurine placée devant un mur. Où vois-tu l’ombre de la figurine sur le mur ?',
    answer,
    traps,
    hint: 'L’ombre se projette à l’opposé de la source de lumière.',
    steps: [
      'La lampe envoie sa lumière sur la figurine.',
      'De l’autre côté de la figurine, la lumière est bloquée : une ombre se forme sur le mur.',
      'L’ombre est **sur le mur, derrière la figurine**.',
    ],
    targetSeconds: 30,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const paires: readonly (readonly [string, string])[] = [
    ['L’ombre propre', 'la partie de l’objet qui ne reçoit pas la lumière'],
    ['L’ombre portée', 'l’ombre projetée derrière l’objet, sur le mur ou le sol'],
    ['La source de lumière', 'la lampe ou le Soleil'],
  ];
  return {
    prompt: 'Associe chaque mot à sa définition.',
    answer: association(rng, paires),
    hint: 'L’ombre propre reste sur l’objet ; l’ombre portée part derrière lui.',
    steps: [
      'L’ombre propre, c’est le côté de l’objet tourné à l’opposé de la lumière.',
      'L’ombre portée, c’est la tache sombre derrière l’objet, sur le mur ou le sol.',
      'Chaque mot est relié à **sa** définition.',
    ],
    targetSeconds: 45,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  const cas = rng.pick([
    {
      q: 'Écris le nom : la tache sombre projetée sur le mur derrière un objet s’appelle l’…',
      bon: ['ombre portée', 'l’ombre portée', 'une ombre portée'],
      e: [['ombre propre', 'L’ombre propre reste sur l’objet lui-même, pas sur le mur.']] as const,
    },
    {
      q: 'Écris le nom : la partie de l’objet qui ne reçoit pas la lumière s’appelle l’…',
      bon: ['ombre propre', 'l’ombre propre', 'une ombre propre'],
      e: [['ombre portée', 'L’ombre portée est projetée derrière l’objet, sur un mur ou le sol.']] as const,
    },
  ]);
  const { answer, traps } = saisie(cas.bon, cas.e);
  return {
    prompt: cas.q,
    answer,
    traps,
    hint: 'Demande-toi : l’ombre est-elle sur l’objet ou derrière lui ?',
    steps: [
      'Deux mots à retenir : ombre propre (sur l’objet) et ombre portée (derrière).',
      'Ici, la définition correspond à l’un des deux.',
      `Réponse : **${cas.bon[0]}**.`,
    ],
    targetSeconds: 35,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const fig = {
    kind: 'document' as const,
    title: 'L’expérience de la classe',
    lines: [
      'Une lampe est allumée sur la table.',
      'Une figurine opaque est placée entre la lampe et le mur.',
      'On observe une tache sombre sur le mur, derrière la figurine, et le côté de la figurine opposé à la lampe est sombre.',
    ],
  };
  const t = rng.int(0, 1);
  if (t === 0) {
    const { answer, traps } = choice(rng, 'l’ombre portée', [
      {
        label: 'l’ombre propre',
        why: 'Le texte dit que la tache est sur le mur, derrière la figurine : c’est l’ombre portée.',
      },
      { label: 'aucune ombre', why: 'Le texte décrit bien une tache sombre sur le mur.' },
    ]);
    return {
      prompt: 'Lis le texte. Comment s’appelle la tache sombre sur le mur ?',
      figure: fig,
      answer,
      traps,
      hint: 'Relis la troisième ligne du texte.',
      steps: [
        'La tache sombre est sur le mur, derrière la figurine.',
        'Une ombre projetée derrière l’objet s’appelle **l’ombre portée**.',
      ],
      targetSeconds: 40,
    };
  }
  const { answer, traps } = choice(rng, 'l’ombre propre', [
    {
      label: 'l’ombre portée',
      why: 'Le côté sombre est sur la figurine elle-même : c’est l’ombre propre, pas celle du mur.',
    },
    { label: 'aucune ombre', why: 'Le texte dit que le côté de la figurine opposé à la lampe est sombre.' },
  ]);
  return {
    prompt: 'Lis le texte. Comment s’appelle la partie sombre de la figurine elle-même ?',
    figure: fig,
    answer,
    traps,
    hint: 'Ici, l’ombre reste sur l’objet : elle n’est pas projetée derrière.',
    steps: [
      'Le côté de la figurine opposé à la lampe ne reçoit pas de lumière.',
      'Cette partie sombre de l’objet s’appelle **l’ombre propre**.',
    ],
    targetSeconds: 40,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const ombres: Skill = {
  id: 'pcm1-ombres',
  title: 'Ombre propre et ombre portée',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Un objet **opaque** placé devant une lumière crée une **ombre**. L’**ombre propre**, c’est la partie de l’objet qui ne reçoit pas la lumière. L’**ombre portée**, c’est l’ombre projetée derrière l’objet, sur le mur ou le sol.',
    ],
    ...references('materiaux-lumiere', 'ombre-def', 'ombre-figure', 'ombre-portee'),
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'Le soir, les grands arbres font de longues ombres sur les murs.',
      source: 'cnrtl-ombre',
      citation:
        'Figure sombre projetée par un corps qui intercepte la lumière, et reproduisant plus ou moins exactement le contour de ce corps.',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
