import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { association, saisie } from './outils.ts';
import { references } from './donnees-systeme-solaire.ts';

// ——— Le jour et la nuit : la rotation de la Terre (CM1) ———

const niveau1 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const { answer, traps } = choice(rng, 'parce que la Terre tourne sur elle-même', [
      {
        label: 'parce que la Lune cache le Soleil',
        why: 'La Lune est bien trop petite pour cacher le Soleil à toute la Terre en même temps.',
      },
      { label: 'parce que le Soleil s’éteint le soir', why: 'Le Soleil ne s’éteint pas : c’est la Terre qui tourne.' },
    ]);
    return {
      prompt: 'Choisis la bonne réponse. Pourquoi y a-t-il le jour et la nuit ?',
      answer,
      traps,
      hint: 'Pense au mouvement de la Terre sur elle-même.',
      steps: [
        'Regarde comment tourne la Terre.',
        'Retiens : la Terre fait un tour sur elle-même.',
        'Réponds : **parce que la Terre tourne sur elle-même**.',
      ],
      targetSeconds: 25,
    };
  }
  if (t === 1) {
    const { answer, traps } = choice(rng, 'elle est éclairée : c’est le jour', [
      { label: 'elle est dans l’ombre : c’est la nuit', why: 'La face tournée vers le Soleil reçoit sa lumière.' },
      { label: 'elle disparaît', why: 'La Terre ne disparaît pas : elle tourne simplement.' },
    ]);
    return {
      prompt: 'Choisis la bonne réponse. Que devient la face de la Terre tournée vers le Soleil ?',
      answer,
      traps,
      hint: 'Le Soleil éclaire la Terre.',
      steps: [
        'Regarde de quel côté vient la lumière.',
        'Retiens : la face face au Soleil est éclairée.',
        'Réponds : **elle est éclairée : c’est le jour**.',
      ],
      targetSeconds: 25,
    };
  }
  const { answer, traps } = choice(rng, 'de l’axe des pôles', [
    {
      label: 'du Soleil',
      why: 'Autour du Soleil, c’est la révolution : elle dure une année, pas un jour.',
    },
    { label: 'de la Lune', why: 'La Lune tourne autour de la Terre, pas l’inverse.' },
  ]);
  return {
    prompt: 'Choisis la bonne réponse. Autour de quoi la Terre tourne-t-elle sur elle-même ?',
    answer,
    traps,
    hint: 'Regarde la ligne fictive qui traverse la Terre du pôle Nord au pôle Sud.',
    steps: [
      'Regarde l’axe de rotation de la Terre.',
      'Retiens : la rotation se fait par rapport à l’axe des pôles.',
      'Réponds : **de l’axe des pôles**.',
    ],
    targetSeconds: 25,
  };
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires: readonly (readonly [string, string])[] = [
      ['La rotation', 'un tour en un jour (24 h)'],
      ['La face au Soleil', 'éclairée : c’est le jour'],
      ['La face opposée', 'dans l’ombre : c’est la nuit'],
    ];
    return {
      prompt: 'Associe chaque élément à ce qui lui correspond.',
      answer: association(rng, paires),
      hint: 'Commence par la face qui reçoit la lumière.',
      steps: [
        'Repère la face éclairée par le Soleil.',
        'Associe la rotation au jour de 24 heures.',
        `Réponds : **${paires.map(([a, b]) => `${a} → ${b}`).join(' ; ')}**.`,
      ],
      targetSeconds: 45,
    };
  }
  const { answer, traps } = choice(rng, '24 heures', [
    { label: '12 heures', why: '12 heures, c’est la durée d’une demi-rotation seulement.' },
    { label: '365 jours', why: '365 jours, c’est la durée d’une année, pas d’un jour.' },
    { label: '1 heure', why: 'Un tour complet de la Terre sur elle-même dure bien plus longtemps.' },
  ]);
  return {
    prompt: 'Choisis la bonne réponse. Combien de temps dure un jour ?',
    answer,
    traps,
    hint: 'Compte les heures d’un tour complet de la Terre sur elle-même.',
    steps: [
      'Regarde la définition du jour.',
      'Retiens : un jour dure vingt-quatre heures.',
      'Réponds : **24 heures**.',
    ],
    targetSeconds: 40,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const durees = rng.shuffle(['un jour', 'une année', 'un mois']);
  return {
    prompt: 'Complète les deux trous.',
    answer: {
      kind: 'cloze',
      parts: ['La Terre fait un tour sur elle-même en ', '. Ce mouvement s’appelle la ', '.'],
      blanks: [
        { mode: 'list', options: durees, correct: durees.indexOf('un jour') },
        {
          mode: 'text',
          accepted: ['rotation', 'la rotation', 'une rotation', 'mouvement de rotation'],
        },
      ],
    },
    hint: 'Un tour sur elle-même dure 24 heures ; autour du Soleil, ce serait une année.',
    steps: [
      'Regarde la durée d’un tour sur elle-même.',
      'Vérifie : un jour vaut 24 heures, une année vaut 365 jours.',
      'Retiens : ce tour sur soi-même s’appelle la rotation.',
      'Réponds : **un jour**, **rotation**.',
    ],
    targetSeconds: 50,
  };
};

const SAISIES: readonly (readonly [string, readonly string[], readonly (readonly [string, string])[], string[]])[] = [
  [
    'Sans propositions. Écris le nom du mouvement de la Terre sur elle-même.',
    ['rotation', 'la rotation', 'une rotation', 'mouvement de rotation'],
    [
      ['révolution', 'La révolution, c’est le tour de la Terre autour du Soleil : il dure une année.'],
      ['orbite', 'L’orbite est le chemin de la Terre autour du Soleil.'],
    ],
    [
      'Regarde la durée du mouvement demandé.',
      'Retiens : un tour sur elle-même s’appelle la rotation.',
      'Réponds : **rotation**.',
    ],
  ],
  [
    'Sans propositions. Écris la durée d’un jour en heures.',
    ['24', '24 h', '24h', '24 heures', 'vingt-quatre heures'],
    [
      ['12 heures', 'Un jour complet dure 24 heures, pas 12.'],
      ['365 jours', '365 jours, c’est une année.'],
    ],
    [
      'Regarde la définition du jour.',
      'Retiens : la rotation de la Terre dure vingt-quatre heures.',
      'Réponds : **24 heures**.',
    ],
  ],
  [
    'Sans propositions. Écris la durée d’une année en jours.',
    ['365', '365 jours', 'environ 365 jours'],
    [
      ['24 heures', '24 heures, c’est la durée d’un jour.'],
      ['12 mois', 'Douze mois, c’est aussi une année, mais la question demande des jours.'],
    ],
    [
      'Regarde la définition de l’année.',
      'Retiens : la révolution dure environ 365 jours.',
      'Réponds : **365 jours**.',
    ],
  ],
  [
    'Sans propositions. Complète : la face tournée vers le Soleil est…',
    ['éclairée', 'eclairée', 'en jour'],
    [
      ['dans l’ombre', 'La face tournée vers le Soleil reçoit sa lumière : elle est éclairée.'],
      ['cachée', 'Rien ne cache le Soleil pour cette face de la Terre.'],
    ],
    [
      'Regarde de quel côté vient la lumière.',
      'Retiens : cette face reçoit la lumière du Soleil.',
      'Réponds : **éclairée**.',
    ],
  ],
  [
    'Sans propositions. Écris le nom de l’astre qui éclaire la Terre le jour.',
    ['soleil', 'le soleil', 'Soleil', 'le Soleil'],
    [
      ['lune', 'La Lune éclaire la nuit, pas le jour.'],
      ['planète', 'Une planète ne produit pas de lumière.'],
    ],
    ['Cherche l’astre qui produit sa propre lumière.', 'Retiens : c’est le Soleil.', 'Réponds : **soleil**.'],
  ],
  [
    'Sans propositions. Autour de quelle ligne la Terre tourne-t-elle sur elle-même ?',
    ['l’axe des pôles', 'axe des pôles', 'l’axe de rotation', 'l’axe'],
    [
      ['du Soleil', 'Autour du Soleil, c’est la révolution : elle dure une année.'],
      ['de la Lune', 'La Lune tourne autour de la Terre, pas l’inverse.'],
    ],
    [
      'Regarde l’axe de rotation de la Terre.',
      'Retiens : la rotation se fait autour de l’axe des pôles.',
      'Réponds : **l’axe des pôles**.',
    ],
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
    title: 'Expérience avec une lampe et une boule (données de l’exercice)',
    lines: [
      'Une lampe allumée représente le Soleil.',
      'Une boule représente la Terre : on la fait tourner lentement sur elle-même.',
      'La moitié de la boule face à la lampe est éclairée ; l’autre est dans l’ombre.',
    ],
  };
  const t = rng.int(0, 2);
  if (t === 0) {
    const { answer, traps } = choice(rng, 'elle est éclairée : c’est le jour', [
      {
        label: 'elle est dans l’ombre : c’est la nuit',
        why: 'C’est la moitié opposée, tournée vers l’ombre, qui connaît la nuit.',
      },
      { label: 'elle fond', why: 'La boule ne fond pas : elle tourne simplement.' },
    ]);
    return {
      prompt: 'Lis le document. Que devient la moitié de la boule face à la lampe ?',
      figure,
      answer,
      traps,
      hint: 'Relis la dernière ligne du document.',
      steps: [
        'Regarde de quel côté vient la lumière de la lampe.',
        'Retiens : la moitié face à la lampe reçoit la lumière.',
        'Réponds : **elle est éclairée : c’est le jour**.',
      ],
      targetSeconds: 45,
    };
  }
  if (t === 1) {
    const { answer, traps } = choice(rng, 'elle est dans l’ombre : c’est la nuit', [
      { label: 'elle est éclairée : c’est le jour', why: 'C’est la moitié face à la lampe qui est éclairée.' },
      { label: 'elle disparaît', why: 'La boule reste visible, simplement dans l’ombre.' },
    ]);
    return {
      prompt: 'Lis le document. Et la moitié de la boule tournée vers l’ombre ?',
      figure,
      answer,
      traps,
      hint: 'La lampe n’éclaire qu’un seul côté de la boule.',
      steps: [
        'Regarde le côté de la boule opposé à la lampe.',
        'Retiens : ce côté ne reçoit pas de lumière.',
        'Réponds : **elle est dans l’ombre : c’est la nuit**.',
      ],
      targetSeconds: 45,
    };
  }
  const { answer, traps } = saisie(
    ['rotation', 'la rotation', 'une rotation', 'mouvement de rotation'],
    [
      ['révolution', 'La révolution, c’est le tour autour du Soleil : ici la boule tourne sur elle-même.'],
      ['orbite', 'L’orbite est le chemin autour d’un autre astre.'],
    ],
  );
  return {
    prompt: 'Lis le document. Écris le nom du mouvement de la boule sur elle-même.',
    figure,
    answer,
    traps,
    hint: 'La boule tourne lentement sur elle-même, comme la Terre.',
    steps: [
      'Regarde le mouvement décrit dans la deuxième ligne.',
      'Retiens : tourner sur soi-même s’appelle la rotation.',
      'Réponds : **rotation**.',
    ],
    targetSeconds: 45,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const jourNuit: Skill = {
  id: 'vcm1-jour-nuit',
  title: 'Le jour et la nuit',
  levels: 5,
  version: 1,
  lesson: {
    memo: [
      'La Terre tourne sur elle-même autour de l’**axe des pôles** : c’est la **rotation**.',
      'Un tour complet dure un **jour** de 24 heures.',
      'La face tournée vers le **Soleil** a jour, l’autre a la **nuit**.',
    ],
    ...references(
      'rotation-revolution-durees',
      'rotation-def',
      'axe-terre',
      'poles-terre',
      'jour-24h',
      'jour-naturel',
      'soleil-centre',
    ),
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'Un jour dure 24 heures parce que la Terre fait un tour sur elle-même.',
      source: 'academie-jour',
      citation:
        'l’intervalle de vingt-quatre heures calculé en se référant à la rotation de la Terre autour de son axe',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
