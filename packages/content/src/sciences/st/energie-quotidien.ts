import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, ordre, saisie } from './outils.ts';

// ——— Énergie et vie quotidienne : conversions simples et usages (programme du cycle 3) ———

type Forme = 'pesanteur' | 'cinétique' | 'électrique';
const NOM: Record<Forme, string> = {
  pesanteur: 'énergie de pesanteur',
  cinétique: 'énergie cinétique',
  électrique: 'énergie électrique',
};
const FORMES = Object.keys(NOM) as Forme[];

interface Conversion {
  readonly de: Forme;
  readonly vers: Forme;
  readonly scene: string;
  readonly phrase: string;
}

const CONVERSIONS: readonly Conversion[] = [
  {
    de: 'pesanteur',
    vers: 'cinétique',
    scene: 'Une bille tombe du haut d’une table.',
    phrase: 'Pendant la chute, l’énergie de pesanteur est convertie en énergie cinétique.',
  },
  {
    de: 'pesanteur',
    vers: 'cinétique',
    scene: 'L’eau d’une chute tombe sur la roue d’un moulin à eau et la fait tourner.',
    phrase: 'L’eau qui tombe perd de l’altitude : son énergie de pesanteur est convertie en énergie cinétique.',
  },
  {
    de: 'pesanteur',
    vers: 'cinétique',
    scene: 'Un enfant se laisse glisser du haut d’un toboggan.',
    phrase: 'En descendant, il perd de l’altitude et gagne du mouvement.',
  },
  {
    de: 'cinétique',
    vers: 'électrique',
    scene: 'Le vent fait tourner une éolienne qui produit du courant.',
    phrase: 'Le mouvement des pales est converti en énergie électrique.',
  },
  {
    de: 'cinétique',
    vers: 'électrique',
    scene: 'L’eau qui dévale un tuyau fait tourner la turbine d’une centrale hydro-électrique, qui produit du courant.',
    phrase: 'Le mouvement de la turbine est converti en énergie électrique.',
  },
];

const texteConv = (c: Conversion) => `${NOM[c.de]} → ${NOM[c.vers]}`;
const TOUTES: readonly string[] = [
  'énergie de pesanteur → énergie cinétique',
  'énergie cinétique → énergie électrique',
  'énergie cinétique → énergie de pesanteur',
  'énergie électrique → énergie de pesanteur',
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CONVERSIONS);
  const { answer, traps } = choice(
    rng,
    NOM[c.vers],
    FORMES.filter((f) => f !== c.vers).map((f) => ({
      label: NOM[f],
      why:
        f === c.de
          ? 'C’est l’énergie de départ : elle est convertie en une autre forme.'
          : `Ce n’est pas l’${NOM[f]} : ${c.phrase.replace(/^./, (m) => m.toLowerCase())}`,
    })),
  );
  return {
    prompt: `${c.scene} Au départ, il y a de l’${NOM[c.de]}. En quelle forme est-elle convertie ?`,
    answer,
    traps,
    hint: 'Regarde ce que fait l’objet à la fin de la scène.',
    steps: [
      'Lis la scène et repère la forme de départ.',
      `Regarde : ${c.phrase}`,
      `Écris la forme d’arrivée : **${NOM[c.vers]}**.`,
    ],
    targetSeconds: 25,
  };
};

const USAGES = [
  ['le chauffage', 'Un radiateur'],
  ['les transports', 'Une voiture'],
  ['la production d’électricité', 'Une éolienne'],
] as const;

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    return {
      prompt: 'Associe chaque usage de l’énergie à un exemple.',
      answer: association(
        rng,
        USAGES.map(([u, e]) => [u, e] as const),
      ),
      hint: 'Pense à ce que fait chaque objet : chauffer, déplacer, produire du courant.',
      steps: [
        'Lis chaque usage de l’énergie.',
        'Cherche l’objet qui chauffe, déplace ou produit du courant.',
        'Relie chaque usage à **son** exemple.',
      ],
      targetSeconds: 40,
    };
  }
  // La chaîne complète (turbine) a deux conversions vraies : on ne la propose qu'au niveau 1, où le départ est donné.
  const c = rng.pick(CONVERSIONS.slice(0, 4));
  const bonne = texteConv(c);
  const { answer, traps } = choice(
    rng,
    bonne,
    TOUTES.filter((x) => x !== bonne).map((x) => ({ label: x, why: `Ce n’est pas la bonne conversion : ${c.phrase}` })),
  );
  return {
    prompt: `${c.scene} Quelle conversion d’énergie a lieu ?`,
    answer,
    traps,
    hint: 'Cherche d’où part l’énergie et où elle arrive.',
    steps: [
      'Lis la scène et cherche le départ et l’arrivée.',
      `Regarde : ${c.phrase}`,
      `Écris la conversion : **${bonne}**.`,
    ],
    targetSeconds: 30,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    return {
      prompt: 'Complète la phrase sur la chute.',
      answer: {
        kind: 'cloze',
        parts: ['En tombant, un objet perd de l’énergie de ', ' et gagne de l’énergie ', '.'],
        blanks: [
          { mode: 'list', options: ['pesanteur', 'cinétique', 'électrique'], correct: 0 },
          { mode: 'list', options: ['pesanteur', 'cinétique', 'électrique'], correct: 1 },
        ],
      },
      hint: 'Regarde : en tombant, l’objet perd de l’altitude et prend de la vitesse.',
      steps: [
        'Lis la phrase et repère les deux trous.',
        'Regarde : il perd de l’altitude et gagne du mouvement.',
        'Écris : **pesanteur**, puis **cinétique**.',
      ],
      targetSeconds: 30,
    };
  }
  if (t === 1) {
    const juste = [
      'Le vent tourne les pales',
      'L’éolienne produit du courant',
      'Le courant passe dans les fils',
      'La lampe s’allume',
    ];
    return {
      prompt: 'Du vent jusqu’à la lampe, remets la chaîne d’énergie dans l’ordre.',
      answer: ordre(rng, juste),
      hint: 'Pars du vent et finis par la lampe.',
      steps: [
        'Lis les étapes et repère la première.',
        'Suis l’énergie jusqu’à la lampe.',
        `Range tout : **${juste.join(' → ')}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const monte = rng.int(0, 1) === 0;
  const { answer, traps } = saisie(
    monte
      ? ['cinétique', 'énergie cinétique', 'cinetique', 'energie cinetique', 'l’énergie cinétique']
      : ['électrique', 'énergie électrique', 'electrique', 'energie electrique', 'l’énergie électrique'],
    [
      [
        monte ? 'électrique' : 'cinétique',
        'Relis la scène : cherche si l’énergie finale est du mouvement ou du courant.',
      ],
      [
        'pesanteur',
        'L’énergie de pesanteur dépend de l’altitude : ici on cherche la forme d’énergie obtenue à la fin de la scène.',
      ],
    ],
  );
  return {
    prompt: monte
      ? 'Un enfant glisse sur un toboggan. À la fin, il va vite. Quelle forme d’énergie a-t-il gagnée ? Écris son nom.'
      : 'Une éolienne tourne et un câble emporte le courant. Quelle forme d’énergie sort de l’éolienne ? Écris son nom.',
    answer,
    traps,
    hint: monte ? 'Regarde : il va de plus en plus vite.' : 'Regarde : du courant passe dans le câble.',
    steps: [
      'Lis la scène et repère la fin.',
      monte ? 'Regarde : l’enfant bouge de plus en plus vite.' : 'Regarde : du courant passe dans le câble.',
      `Écris la forme : **${monte ? 'cinétique' : 'électrique'}**.`,
    ],
    targetSeconds: 30,
  };
};

const SCENES_ELECTRIQUE: readonly string[] = [
  'Dans une centrale hydro-électrique, l’eau dévale un tuyau et fait tourner une turbine.',
  'Dans un moulin à eau, l’eau qui tombe fait tourner la roue.',
  'Le vent fait tourner une éolienne reliée à un câble.',
];

const SCENES_CHUTE: readonly string[] = ['Une bille tombe du haut d’une table.', 'Un seau descend le long d’un puits.'];

const SCENES_VITESSE: readonly string[] = [
  'Une bille tombe du haut d’une table.',
  'Un ballon roule de plus en plus vite.',
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const scene = rng.pick(SCENES_ELECTRIQUE);
    const { answer, traps } = saisie(
      ['électrique', 'énergie électrique', 'electrique', 'energie electrique', 'l’énergie électrique'],
      [
        [
          'cinétique',
          'Regarde la fin : le mouvement de la turbine ou des pales est converti en courant dans les fils.',
        ],
        [
          'pesanteur',
          'Regarde le début : l’eau en haut a de l’énergie de pesanteur, pas celle produite pour la maison.',
        ],
      ],
    );
    return {
      prompt: `${scene} Quelle forme d’énergie est produite à la fin ? Écris-la en un mot.`,
      answer,
      traps,
      hint: 'Regarde la fin : pour la maison, il faut du courant dans les fils.',
      steps: [
        'Lis la scène et repère la forme du départ.',
        'Regarde : la turbine ou les pales bougent, puis le courant circule.',
        'Écris la forme produite : **électrique**.',
      ],
      targetSeconds: 35,
    };
  }
  const monte = t === 1;
  const scene = rng.pick(monte ? SCENES_CHUTE : SCENES_VITESSE);
  const { answer, traps } = saisie(monte ? ['diminue'] : ['augmente'], [
    [
      monte ? 'augmente' : 'diminue',
      monte
        ? 'Regarde l’altitude : elle baisse quand l’objet tombe, et c’est elle qui décide de l’énergie de pesanteur.'
        : 'Regarde la vitesse : la bille va de plus en plus vite, donc son énergie cinétique augmente.',
    ],
  ]);
  return {
    prompt: monte
      ? `${scene} Pendant la chute, son énergie de pesanteur augmente ou diminue ?`
      : `${scene} Son énergie cinétique augmente ou diminue ?`,
    answer,
    traps,
    hint: monte ? 'Regarde : l’altitude de l’objet baisse.' : 'Regarde : il va de plus en plus vite.',
    steps: [
      monte ? 'Repère l’altitude de l’objet.' : 'Repère la vitesse de l’objet.',
      monte ? 'Regarde : il perd de l’altitude.' : 'Regarde : il prend de la vitesse.',
      `Écris le verbe : **${monte ? 'diminue' : 'augmente'}**.`,
    ],
    targetSeconds: 35,
  };
};

const DOCS: readonly { titre: string; lignes: readonly string[]; q: string; bonne: string; why: string }[] = [
  {
    titre: 'Un moulin à eau',
    lignes: [
      'Un ruisseau descend d’une colline et tombe sur la roue d’un vieux moulin.',
      'La roue tourne et fait avancer la meule qui écrase le blé.',
    ],
    q: 'Quelle conversion d’énergie fait tourner la roue ?',
    bonne: 'énergie de pesanteur → énergie cinétique',
    why: 'L’eau perd de l’altitude en tombant et fait bouger la roue.',
  },
  {
    titre: 'Une éolienne',
    lignes: [
      'Dans la plaine, le vent fait tourner les pales d’une éolienne.',
      'Un câble emporte le courant jusqu’au village.',
    ],
    q: 'Quelle conversion d’énergie a lieu dans l’éolienne ?',
    bonne: 'énergie cinétique → énergie électrique',
    why: 'Le mouvement des pales est converti en courant.',
  },
];

const niveau5 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 2) === 0) {
    const juste = ['énergie de pesanteur', 'énergie cinétique', 'énergie électrique'];
    return {
      prompt: 'Lis le texte. Remets dans l’ordre les formes d’énergie, de l’eau du lac à la lampe.',
      figure: {
        kind: 'document',
        title: 'De l’eau du lac à la lampe',
        lines: [
          'L’eau d’un lac est retenue en haut d’un barrage.',
          'Elle dévale un tuyau et fait tourner une turbine.',
          'Le courant produit voyage dans les fils jusqu’à une lampe.',
        ],
      },
      answer: ordre(rng, juste),
      hint: 'Haut, mouvement, courant.',
      steps: [
        'Lis le texte et repère chaque instant.',
        'Cherche la forme de l’eau en haut, puis en mouvement, puis le courant.',
        `Range tout : **${juste.join(' → ')}**.`,
      ],
      targetSeconds: 50,
    };
  }
  const d = rng.pick(DOCS);
  const { answer, traps } = choice(
    rng,
    d.bonne,
    TOUTES.filter((x) => x !== d.bonne).map((x) => ({ label: x, why: `Ce n’est pas la bonne conversion : ${d.why}` })),
  );
  return {
    prompt: `Lis le texte. ${d.q}`,
    figure: { kind: 'document', title: d.titre, lines: d.lignes },
    answer,
    traps,
    hint: 'Cherche ce qui bouge et ce qui est produit à la fin.',
    steps: [
      'Lis le texte et relève le départ et l’arrivée.',
      `Regarde : ${d.why}`,
      `Écris la conversion : **${d.bonne}**.`,
    ],
    targetSeconds: 45,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const energieQuotidien: Skill = {
  id: 'pcm1-energie-quotidien',
  title: 'L’énergie dans la vie quotidienne',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'L’**énergie** sert à chauffer, à se déplacer, à produire du courant.',
      'Elle change souvent de forme : c’est une **conversion d’énergie**.',
      'Au cours d’une chute, la pesanteur devient du mouvement.',
    ],
    source: `${PROGRAMME} : « au cours de la chute d’un objet, son énergie de pesanteur est convertie en énergie cinétique » ; « conversion d’énergie potentielle en énergie cinétique dans un dispositif mécanique (moulin à eau par exemple) » ; « (chauffage, moyens de transport, production d’électricité, etc.) » ; « Réaliser expérimentalement un dispositif de conversion d’énergie ».`,
    sources: [PROGRAMME],
  },
  sens: [
    {
      type: 'usage',
      text: 'Allumer la lampe ou faire tourner un moulin : l’énergie change de forme à chaque étape.',
      source: PROGRAMME,
      citation: 'au cours de la chute d’un objet, son énergie de pesanteur est convertie en énergie cinétique',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
