import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { association, saisie } from './outils.ts';
import { references } from './donnees-mouvement-signaux.ts';

// ——— Transparent, translucide ou opaque (programme du cycle 3, CM1) ———

interface Objet {
  readonly nom: string;
  readonly sorte: 'transparent' | 'translucide' | 'opaque';
  readonly pourquoi: string;
}

const OBJETS: readonly Objet[] = [
  {
    nom: 'une vitre propre',
    sorte: 'transparent',
    pourquoi: 'On voit nettement à travers : la vitre est transparente.',
  },
  { nom: 'un verre d’eau claire', sorte: 'transparent', pourquoi: 'La lumière passe et on voit bien au travers.' },
  { nom: 'un verre dépoli', sorte: 'translucide', pourquoi: 'La lumière passe, mais on voit flou au travers.' },
  {
    nom: 'du papier sulfurisé',
    sorte: 'translucide',
    pourquoi: 'La lumière passe un peu, sans qu’on distingue nettement.',
  },
  {
    nom: 'un rideau fin',
    sorte: 'translucide',
    pourquoi: 'Il laisse passer la lumière, mais on ne voit pas nettement à travers.',
  },
  { nom: 'un mur de briques', sorte: 'opaque', pourquoi: 'La lumière ne passe pas : le mur est opaque.' },
  { nom: 'une boîte en bois', sorte: 'opaque', pourquoi: 'On ne voit rien à travers le bois.' },
  { nom: 'ton cartable fermé', sorte: 'opaque', pourquoi: 'La lumière ne traverse pas le cartable.' },
];

const SORTE = {
  transparent: 'transparent',
  translucide: 'translucide',
  opaque: 'opaque',
} as const;

const AUTRES: Readonly<Record<Objet['sorte'], readonly [Objet['sorte'], Objet['sorte']]>> = {
  transparent: ['translucide', 'opaque'],
  translucide: ['transparent', 'opaque'],
  opaque: ['transparent', 'translucide'],
};

const niveau1 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  const [a, b] = AUTRES[o.sorte];
  const { answer, traps } = choice(rng, SORTE[o.sorte], [
    {
      label: SORTE[a],
      why:
        a === 'opaque'
          ? 'Ici la lumière passe : ce n’est pas opaque.'
          : 'Ici on ne voit pas nettement : ce n’est pas transparent.',
    },
    {
      label: SORTE[b],
      why:
        b === 'opaque'
          ? 'Ici la lumière passe : ce n’est pas opaque.'
          : b === 'translucide'
            ? 'La lumière ne passe presque pas : ce n’est pas translucide.'
            : 'On voit nettement à travers : ce n’est pas transparent.',
    },
  ]);
  return {
    prompt: `Choisis le bon mot. ${o.nom.charAt(0).toUpperCase() + o.nom.slice(1)} laisse-t-il passer la lumière ? Comment est-il ?`,
    answer,
    traps,
    hint: 'Demande-toi : est-ce que je vois nettement à travers ?',
    steps: [
      'Transparent : on voit nettement à travers.',
      'Translucide : la lumière passe, mais on voit flou.',
      'Opaque : la lumière ne passe pas.',
      `Réponse : **${SORTE[o.sorte]}** — ${o.pourquoi}`,
    ],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const paires: readonly (readonly [string, string])[] = [
    ['La vitre propre', 'on voit nettement à travers (transparent)'],
    ['Le verre dépoli', 'on voit flou à travers (translucide)'],
    ['Le mur de briques', 'on ne voit pas à travers (opaque)'],
  ];
  return {
    prompt: 'Associe chaque objet à ce qu’on voit à travers.',
    answer: association(rng, paires),
    hint: 'Pense à la différence entre « nettement », « flou » et « rien du tout ».',
    steps: [
      'Transparent = on voit nettement ; translucide = on voit flou ; opaque = on ne voit rien.',
      'La vitre laisse voir nettement, le verre dépoli laisse voir flou, le mur ne laisse rien voir.',
      'Chaque objet est relié à **son** comportement avec la lumière.',
    ],
    targetSeconds: 45,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  // Cas proches : un objet translucide qu’on confond avec transparent.
  const o = rng.pick(OBJETS.filter((x) => x.sorte === 'translucide'));
  const { answer, traps } = choice(rng, 'translucide', [
    {
      label: 'transparent',
      why: 'Translucide : la lumière passe, mais on ne distingue pas nettement les formes au travers.',
    },
    { label: 'opaque', why: 'Ici la lumière passe quand même un peu : ce n’est pas opaque.' },
  ]);
  return {
    prompt: `Choisis le bon mot. ${o.nom.charAt(0).toUpperCase() + o.nom.slice(1)} laisse passer la lumière, mais on voit flou au travers. Comment est-il ?`,
    answer,
    traps,
    hint: 'La différence entre transparent et translucide, c’est « nettement » ou « flou ».',
    steps: [
      'La lumière passe : l’objet n’est pas opaque.',
      'Mais on voit flou au travers : il n’est pas transparent non plus.',
      'C’est donc un objet **translucide**.',
    ],
    targetSeconds: 30,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  const cas = rng.pick([
    {
      q: 'Écris le mot : un objet à travers lequel on ne voit rien du tout est …',
      bon: ['opaque', 'un objet opaque', 'objet opaque'],
      e: [
        ['transparent', 'Transparent, c’est quand on voit nettement à travers.'],
        ['translucide', 'Translucide, c’est quand la lumière passe mais qu’on voit flou.'],
      ] as const,
    },
    {
      q: 'Écris le mot : un objet à travers lequel on voit nettement est …',
      bon: ['transparent', 'un objet transparent', 'objet transparent'],
      e: [
        ['opaque', 'Opaque, c’est quand la lumière ne passe pas du tout.'],
        ['translucide', 'Translucide, c’est quand on voit flou au travers.'],
      ] as const,
    },
    {
      q: 'Écris le mot : un objet qui laisse passer la lumière mais donne une image floue est …',
      bon: ['translucide', 'un objet translucide', 'objet translucide'],
      e: [
        ['transparent', 'Transparent, c’est quand on voit nettement, pas flou.'],
        ['opaque', 'Opaque, c’est quand on ne voit rien du tout.'],
      ] as const,
    },
  ]);
  const { answer, traps } = saisie(cas.bon, cas.e);
  return {
    prompt: cas.q,
    answer,
    traps,
    hint: 'Pense à trois cas : on voit nettement, on voit flou, on ne voit rien.',
    steps: [
      'Transparent = nettement ; translucide = flou ; opaque = rien.',
      'Ici, la bonne réponse est le mot qui correspond à cette image.',
      `Réponse : **${cas.bon[0]}**.`,
    ],
    targetSeconds: 35,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const fig = {
    kind: 'document' as const,
    title: 'La fenêtre de la classe',
    lines: [
      'La vitre de la fenêtre laisse entrer le soleil : on voit nettement le jardin.',
      'Le rideau fin laisse passer la lumière, mais le jardin paraît flou.',
      'Le mur du fond ne laisse passer aucune lumière.',
    ],
  };
  const t = rng.int(0, 2);
  if (t === 0) {
    const { answer, traps } = choice(rng, 'transparent', [
      { label: 'translucide', why: 'Le texte dit qu’on voit nettement le jardin : ce n’est pas flou.' },
      { label: 'opaque', why: 'La vitre laisse entrer le soleil : elle n’est pas opaque.' },
    ]);
    return {
      prompt: 'Lis le texte. Comment est la vitre de la fenêtre ?',
      figure: fig,
      answer,
      traps,
      hint: 'Relis la première ligne du texte.',
      steps: [
        'Le texte dit que la vitre laisse entrer le soleil et qu’on voit nettement le jardin.',
        'Voir nettement à travers, c’est être **transparent**.',
      ],
      targetSeconds: 40,
    };
  }
  if (t === 1) {
    const { answer, traps } = choice(rng, 'translucide', [
      { label: 'transparent', why: 'Le texte dit que le jardin paraît flou : on ne voit pas nettement.' },
      { label: 'opaque', why: 'Le rideau laisse passer la lumière : il n’est pas opaque.' },
    ]);
    return {
      prompt: 'Lis le texte. Comment est le rideau fin ?',
      figure: fig,
      answer,
      traps,
      hint: 'Relis la deuxième ligne du texte.',
      steps: [
        'Le rideau laisse passer la lumière, mais le jardin paraît flou.',
        'La lumière passe sans image nette : le rideau est **translucide**.',
      ],
      targetSeconds: 40,
    };
  }
  const { answer, traps } = choice(rng, 'opaque', [
    { label: 'transparent', why: 'Le texte dit qu’aucune lumière ne passe à travers le mur.' },
    { label: 'translucide', why: 'Aucune lumière ne passe : le mur ne laisse rien voir, ce n’est pas translucide.' },
  ]);
  return {
    prompt: 'Lis le texte. Comment est le mur du fond ?',
    figure: fig,
    answer,
    traps,
    hint: 'Relis la troisième ligne du texte.',
    steps: ['Le mur ne laisse passer aucune lumière.', 'Rien ne passe : le mur est **opaque**.'],
    targetSeconds: 40,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const materiauxLumiere: Skill = {
  id: 'pcm1-materiaux-lumiere',
  title: 'Transparent, translucide ou opaque',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'Un objet **transparent** laisse passer la lumière : on voit nettement à travers (une vitre). Un objet **translucide** laisse passer la lumière, mais on voit flou (un verre dépoli). Un objet **opaque** ne laisse pas passer la lumière (un mur).',
    ],
    ...references('materiaux-lumiere'),
  },
  sens: [
    {
      type: 'usage',
      text: 'Savoir si un matériau laisse passer la lumière, ça sert à choisir une vitre ou un rideau.',
      source: 'cycle3-2020',
      citation: 'Observer et classer des objets selon qu’ils sont transparents, opaques à la lumière ou translucides.',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
