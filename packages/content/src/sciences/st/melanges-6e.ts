import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { references } from './donnees-6e-matiere.ts';
import { association, maj, ordre, saisie } from './outils.ts';

// ——— Mélanges : liquides non miscibles, composition de l'air, gaz à effet de serre (6e) ———

/** Observations données dans l'énoncé, après agitation puis repos : on conclut à partir de ce qu'on voit. */
const ESSAIS: readonly { liquides: string; miscibles: boolean; vu: string }[] = [
  { liquides: 'de l’eau et de l’huile', miscibles: false, vu: 'on voit deux couches l’une au-dessus de l’autre' },
  { liquides: 'de l’eau et du white-spirit', miscibles: false, vu: 'deux couches se reforment' },
  { liquides: 'de l’eau et de l’essence', miscibles: false, vu: 'on distingue nettement deux liquides superposés' },
  { liquides: 'de l’eau et du sirop', miscibles: true, vu: 'on ne voit qu’un seul liquide, de même couleur partout' },
  { liquides: 'de l’eau et du vinaigre', miscibles: true, vu: 'on ne voit qu’un seul liquide uniforme' },
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const e = rng.pick(ESSAIS);
  const bon = e.miscibles ? 'Ils sont miscibles' : 'Ils ne sont pas miscibles';
  const { answer, traps: t } = choice(rng, bon, [
    {
      label: e.miscibles ? 'Ils ne sont pas miscibles' : 'Ils sont miscibles',
      why: e.miscibles
        ? 'On ne distingue qu’un seul liquide : ils se sont mélangés de façon homogène.'
        : 'Deux couches restent visibles : ils ne se mélangent pas de façon homogène.',
    },
    { label: 'L’un des deux a disparu', why: 'Rien ne disparaît : les deux liquides sont toujours là.' },
  ]);
  return {
    prompt: `On agite ${e.liquides}, puis on laisse reposer : ${e.vu}. Que peut-on dire de ces liquides ?`,
    answer,
    traps: t,
    hint: 'Un mélange homogène a le même aspect partout.',
    steps: [
      'Relis ce qu’on voit après le repos : une seule couche ou deux ?',
      'Rappelle-toi : des liquides miscibles forment un seul liquide, un mélange homogène.',
      `Conclus : **${bon}**.`,
    ],
    targetSeconds: 25,
  };
};

const GAZ_SERRE = ['la vapeur d’eau', 'le dioxyde de carbone', 'le méthane'];
const GAZ_AUTRES = ['l’azote', 'l’oxygène', 'l’argon'];
const PART: readonly (readonly [string, string])[] = [
  ['L’azote', 'environ 78 %'],
  ['L’oxygène', 'environ 21 %'],
  ['L’argon et les gaz rares', 'environ 1 %'],
];

const niveau2 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    return {
      prompt: 'Associe chaque gaz à sa part dans l’air sec.',
      answer: association(rng, PART),
      hint: 'Les trois parts font 100 % : cherche le gaz le plus abondant, puis le suivant.',
      steps: [
        'Rappelle-toi : l’air sec est un mélange de plusieurs gaz.',
        'Classe les trois gaz du plus abondant au moins abondant.',
        'Associe ainsi : **azote → environ 78 % ; oxygène → environ 21 % ; argon et gaz rares → environ 1 %**.',
      ],
      targetSeconds: 40,
    };
  }
  if (t === 1) {
    const rang = rng.int(0, 1);
    const bon = rang === 0 ? 'L’azote' : 'L’oxygène';
    const { answer, traps: tr } = choice(
      rng,
      bon,
      ['L’azote', 'L’oxygène', 'L’argon', 'Le dioxyde de carbone']
        .filter((g) => g !== bon)
        .map((g) => ({
          label: g,
          why: `L’air sec contient 78 % d’azote et 21 % d’oxygène : ce n’est pas ${g.toLowerCase()}.`,
        })),
    );
    return {
      prompt: `Quel est le ${rang === 0 ? 'gaz le plus abondant' : 'deuxième gaz le plus abondant'} de l’air sec ?`,
      answer,
      traps: tr,
      hint: 'Compare les pourcentages des gaz de l’air.',
      steps: [
        'Rappelle-toi la composition de l’air sec : 78 % d’azote, 21 % d’oxygène, 1 % d’autres gaz.',
        'Classe les gaz du plus abondant au moins abondant.',
        `Choisis le ${rang === 0 ? 'premier' : 'deuxième'} de la liste : **${bon}**.`,
      ],
      targetSeconds: 25,
    };
  }
  const bon = rng.pick(GAZ_SERRE);
  const { answer, traps: tr } = choice(
    rng,
    maj(bon),
    GAZ_AUTRES.map((g) => ({
      label: maj(g),
      why: 'Ce n’est pas un gaz à effet de serre à connaître : retiens la vapeur d’eau, le dioxyde de carbone et le méthane.',
    })),
  );
  return {
    prompt: 'Lequel de ces gaz contribue à l’effet de serre ?',
    answer,
    traps: tr,
    hint: 'Pense au climat, et à l’eau présente dans l’air.',
    steps: [
      'Rappelle-toi trois gaz à effet de serre : la vapeur d’eau, le dioxyde de carbone et le méthane.',
      'Compare chaque proposition à cette liste.',
      `Choisis celle qui y figure : **${maj(bon)}**.`,
    ],
    targetSeconds: 25,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 3);
  if (t === 0) {
    const { answer, traps: tr } = saisie(
      ['décantation', 'la décantation', 'decantation', 'la decantation', 'décanter', 'decanter'],
      [
        ['filtration', 'Un filtre retient des solides : il ne sépare pas deux liquides en couches.'],
        ['évaporation', 'L’évaporation fait partir un liquide en vapeur : on perdrait ce liquide.'],
        ['tamisage', 'Le tamisage sépare des grains de tailles différentes.'],
      ],
    );
    return {
      prompt:
        'Deux liquides non miscibles forment deux couches. Quel nom porte la technique qui les sépare après repos ?',
      answer,
      traps: tr,
      hint: 'C’est le même nom que pour laisser un solide se déposer au fond d’un liquide.',
      steps: [
        'Lis la situation : deux liquides non miscibles forment deux couches.',
        'Rappelle-toi : on les laisse reposer, puis on sépare les couches.',
        'Écris le nom de la technique : la **décantation**.',
      ],
      targetSeconds: 35,
    };
  }
  if (t === 1) {
    const miscible = rng.int(0, 1) === 0;
    const bon = miscible ? 'miscibles' : 'non miscibles';
    const { answer, traps: tr } = saisie(
      miscible
        ? ['miscibles', 'miscible']
        : ['non miscibles', 'non miscible', 'non-miscibles', 'non-miscible', 'immiscibles', 'immiscible'],
      [
        [
          miscible ? 'non miscibles' : 'miscibles',
          'Regarde si les liquides forment un mélange homogène ou deux couches.',
        ],
      ],
    );
    return {
      prompt: miscible
        ? 'Comment qualifie-t-on deux liquides qui se mélangent de façon homogène ?'
        : 'Comment qualifie-t-on deux liquides qui restent en deux couches après repos ?',
      answer,
      traps: tr,
      hint: 'L’adjectif vient du mot « mélanger ».',
      steps: [
        'Relis la description : le mélange est-il homogène ou en couches ?',
        'Rappelle-toi : miscible veut dire « qui peut se mélanger de façon homogène ».',
        `Écris le mot qui convient : **${bon}**.`,
      ],
      targetSeconds: 30,
    };
  }
  if (t === 2) {
    const azote = rng.int(0, 1) === 0;
    const v = azote ? 78 : 21;
    return {
      prompt: `Quel pourcentage d’${azote ? 'azote' : 'oxygène'} contient l’air sec ?`,
      answer: num(v, '%'),
      traps: traps(r(v), [
        [azote ? 21 : 78, `C’est le pourcentage ${azote ? 'd’oxygène' : 'd’azote'}.`],
        [1, 'C’est la part de l’argon et des gaz rares.'],
      ]),
      hint: 'Les trois parts de l’air sec s’additionnent pour faire 100 %.',
      steps: [
        'Rappelle-toi la composition de l’air sec : 78 % d’azote, 21 % d’oxygène, 1 % d’autres gaz.',
        `Cherche le gaz demandé : ${azote ? 'l’azote' : 'l’oxygène'}.`,
        `Note son pourcentage : **${v} %**.`,
      ],
      targetSeconds: 25,
    };
  }
  return {
    prompt: 'Complète la phrase sur l’air.',
    answer: {
      kind: 'cloze',
      parts: ['L’air est un ', ' de gaz : il contient surtout de l’', ', puis de l’', '.'],
      blanks: [
        { mode: 'list', options: ['mélange', 'liquide', 'solide'], correct: 0 },
        { mode: 'list', options: ['azote', 'oxygène', 'argon'], correct: 0 },
        { mode: 'list', options: ['azote', 'oxygène', 'argon'], correct: 1 },
      ],
    },
    hint: 'Le gaz le plus abondant représente près de quatre cinquièmes de l’air.',
    steps: [
      'Lis la phrase : un mot décrit l’air, deux gaz le composent surtout.',
      'Rappelle-toi : l’air sec contient 78 % d’azote, puis 21 % d’oxygène.',
      'Complète : un **mélange**, surtout de l’**azote**, puis de l’**oxygène**.',
    ],
    targetSeconds: 40,
  };
};

const SEPARATION: readonly string[] = [
  'Verser le mélange dans une ampoule à décanter',
  'Laisser reposer',
  'Vérifier que deux couches sont bien visibles',
  'Recueillir chaque liquide dans un récipient différent',
];

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    return {
      prompt: 'Pour séparer deux liquides non miscibles, remets les étapes dans l’ordre.',
      answer: ordre(rng, SEPARATION),
      hint: 'On ne sépare que ce qui a eu le temps de se mettre en couches.',
      steps: [
        'Rappelle-toi : on sépare des couches qui ont eu le temps de se former.',
        'Commence par verser le mélange dans l’ampoule, puis attends.',
        `Mets les étapes dans l’ordre : **${SEPARATION.join(' → ')}**.`,
      ],
      targetSeconds: 50,
    };
  }
  if (t === 1) {
    const paires: readonly (readonly [string, string])[] = [
      ['Mélange homogène', 'On ne distingue pas ses constituants'],
      ['Liquides miscibles', 'Ils peuvent se mélanger de façon homogène'],
      ['Décantation', 'Séparation après un temps de repos'],
      ['Air', 'Mélange gazeux de l’atmosphère'],
      ['Gaz à effet de serre', 'La vapeur d’eau en est un'],
    ];
    return {
      prompt: 'Associe chaque expression à la description qui lui correspond.',
      answer: association(rng, paires),
      hint: 'Repère d’abord les deux expressions qui parlent de gaz.',
      steps: [
        'Lis chaque expression, puis cherche sa description.',
        'Associe d’abord celles dont tu es sûr, puis les autres par élimination.',
        `Vérifie les mélanges et la décantation : **${paires
          .slice(0, 3)
          .map(([a, b]) => `${a} → ${b}`)
          .join(' ; ')}**.`,
        `Vérifie l’air et les gaz à effet de serre : **${paires
          .slice(3)
          .map(([a, b]) => `${a} → ${b}`)
          .join(' ; ')}**.`,
      ],
      targetSeconds: 70,
    };
  }
  const gaz = rng.pick([
    {
      nom: 'méthane',
      source: 'les élevages de ruminants (vaches, moutons…) et les rizières inondées',
      accepte: ['méthane', 'le méthane', 'methane', 'CH4', 'CH₄'],
    },
    {
      nom: 'dioxyde de carbone',
      source: 'la combustion de pétrole et de gaz, et la déforestation (destruction des forêts)',
      accepte: ['dioxyde de carbone', 'le dioxyde de carbone', 'gaz carbonique', 'le gaz carbonique', 'CO2', 'CO₂'],
    },
  ]);
  const { answer, traps: tr } = saisie(gaz.accepte, [
    ['oxygène', 'L’oxygène n’est pas cité parmi les gaz à effet de serre.'],
    ['azote', 'L’azote n’est pas cité parmi les gaz à effet de serre.'],
    [
      gaz.nom === 'méthane' ? 'dioxyde de carbone' : 'méthane',
      `Ce gaz a d’autres sources : cherche celui qui vient ${gaz.nom === 'méthane' ? 'des élevages de ruminants' : 'des combustions'}.`,
    ],
  ]);
  return {
    prompt: `Quel gaz à effet de serre est notamment émis, du fait des activités humaines, par ${gaz.source} ?`,
    answer,
    traps: tr,
    hint: 'Pense aux deux gaz à effet de serre autres que la vapeur d’eau.',
    steps: [
      `Lis l’activité : ${gaz.source}.`,
      'Rappelle-toi les gaz à effet de serre : vapeur d’eau, dioxyde de carbone, méthane.',
      `Relie l’activité à son gaz : le **${gaz.nom}**.`,
    ],
    targetSeconds: 45,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const litres = rng.int(2, 9) * 100;
    const azote = rng.int(0, 1) === 0;
    const part = azote ? 78 : 21;
    const res = (litres * part) / 100;
    return {
      prompt: `Lis le document. Quel volume d’${azote ? 'azote' : 'oxygène'} contient cette quantité d’air, en L ?`,
      figure: {
        kind: 'document',
        title: 'Une réserve d’air (données de l’exercice)',
        lines: [
          `Une réserve contient ${litres} L d’air sec.`,
          'Dans cet exercice, sur 100 L d’air sec : 78 L d’azote, 21 L d’oxygène et 1 L d’autres gaz.',
        ],
      },
      answer: num(res, 'L'),
      traps: traps(r(res), [
        [part, 'C’est la quantité contenue dans 100 L seulement.'],
        [(litres * (azote ? 21 : 78)) / 100, `Tu as pris la part ${azote ? 'de l’oxygène' : 'de l’azote'}.`],
      ]),
      hint: 'La part donnée dans le document vaut pour 100 L d’air.',
      steps: [
        `Compte les paquets de 100 L : ${litres} L = ${litres / 100} fois 100 L.`,
        `Rappelle-toi la part du gaz : ${part} L pour 100 L d’air.`,
        `Calcule ${litres / 100} × ${part} = **${res} L**.`,
      ],
      targetSeconds: 70,
    };
  }
  const masseX = rng.int(7, 9) * 10;
  const masseY = rng.int(10, 12) * 10;
  const xLeger = rng.int(0, 1) === 0;
  const [mx, my] = xLeger ? [masseX, masseY] : [masseY, masseX];
  const haut = xLeger ? 'X' : 'Y';
  const bas = xLeger ? 'Y' : 'X';
  const figure = {
    kind: 'document' as const,
    title: 'Deux liquides (données de l’exercice)',
    lines: [
      'Les liquides X et Y ne sont pas miscibles.',
      `100 mL de X ont une masse de ${mx} g.`,
      `100 mL de Y ont une masse de ${my} g.`,
      'On les verse dans une ampoule à décanter, puis on laisse reposer.',
    ],
  };
  if (t === 1) {
    const bon = `Le liquide ${haut} surnage, le liquide ${bas} est au fond`;
    const { answer, traps: tr } = choice(rng, bon, [
      {
        label: `Le liquide ${bas} surnage, le liquide ${haut} est au fond`,
        why: 'À volume égal, le liquide le plus lourd se place en dessous.',
      },
      { label: 'Les deux liquides forment un mélange homogène', why: 'Le document dit qu’ils ne sont pas miscibles.' },
    ]);
    return {
      prompt: 'Lis le document. Qu’observe-t-on après le repos ?',
      figure,
      answer,
      traps: tr,
      hint: 'Les volumes comparés sont les mêmes : compare les masses.',
      steps: [
        'Compare les masses de 100 mL de X et de 100 mL de Y.',
        `Rappelle-toi : à volume égal, le liquide de plus petite masse surnage. C’est ${haut}.`,
        `Conclus : **${bon}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const { answer, traps: tr } = saisie(
    [bas, `le liquide ${bas}`, `liquide ${bas}`],
    [[haut, 'Ce liquide est le plus léger : il est au-dessus, on ne le recueille pas en premier par le bas.']],
  );
  return {
    prompt: 'Lis le document. On vide l’ampoule par le bas. Quel liquide sort en premier ? Écris X ou Y.',
    figure,
    answer,
    traps: tr,
    hint: 'Trouve d’abord quel liquide est au fond.',
    steps: [
      `Compare les masses de 100 mL : le liquide ${bas} est le plus lourd.`,
      'Rappelle-toi : le liquide le plus lourd est au fond, et l’ampoule se vide par le bas.',
      `Écris le premier liquide recueilli : **${bas}**.`,
    ],
    targetSeconds: 60,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const melangesMatiere: Skill = {
  id: 'p6-melanges',
  title: 'Mélanges : liquides et air',
  levels: 5,
  version: 2,
  sens: [
    {
      type: 'savais-tu',
      text: 'L’air sec contient 78 % d’azote et 21 % d’oxygène.',
      source: 'academie-air',
      citation: 'L’air sec contient 78 % d’azote, 21 % d’oxygène, 1 % d’argon et de gaz rares.',
    },
  ],
  lesson: {
    memo: [
      'Dans un **mélange**, plusieurs corps sont associés ; deux liquides **miscibles** forment un **mélange homogène**, sinon ils restent en couches.',
      'Des liquides non miscibles se séparent par **décantation**, dans une **ampoule à décanter**.',
      'L’air est un mélange gazeux (78 % d’azote, 21 % d’oxygène, 1 % d’autres gaz) ; la vapeur d’eau, le dioxyde de carbone et le méthane contribuent à l’**effet de serre**.',
    ],
    ...references(
      'separation-liquides',
      'decanter',
      'miscible',
      'homogene',
      'melange',
      'position-liquides',
      'surnager',
      'air-programme',
      'air-composition',
      'air-vapeur',
      'serre-naturels',
      'serre-methane',
      'serre-co2',
    ),
  },
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
