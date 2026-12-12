import { choice, num, traps } from '../../build.ts';
import { add, r, sub } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME } from './donnees.ts';
import { association, ordre, saisie } from './outils.ts';

// ——— Mélanges : séparer, dissoudre, masse conservée (programme du cycle 3) ———

type Technique = 'tamisage' | 'decantation' | 'filtration' | 'evaporation';

const TECHNIQUES: Record<Technique, { nom: string; regle: string; geste: string; accepte: readonly string[] }> = {
  tamisage: {
    nom: 'le tamisage',
    regle: 'des trous laissent passer les petits grains, pas les gros',
    geste: 'On secoue le mélange dans une passoire très fine. Seuls les petits grains passent.',
    accepte: ['tamisage', 'le tamisage', 'un tamisage', 'tamiser'],
  },
  decantation: {
    nom: 'la décantation',
    regle: 'au repos, le solide tombe au fond, puis on verse le liquide',
    geste: 'On laisse le mélange reposer. Le solide tombe au fond, puis on verse doucement le liquide.',
    accepte: [
      'décantation',
      'la décantation',
      'une décantation',
      'decantation',
      'la decantation',
      'décanter',
      'decanter',
    ],
  },
  filtration: {
    nom: 'la filtration',
    regle: 'un papier retient le solide et laisse passer le liquide',
    geste: 'On verse le mélange sur un papier posé dans un entonnoir. Le liquide traverse, le solide reste.',
    accepte: ['filtration', 'la filtration', 'une filtration', 'filtrer', 'filtrage', 'le filtrage'],
  },
  evaporation: {
    nom: 'l’évaporation',
    regle: 'l’eau part en vapeur et le solide dissous reste',
    geste: 'On laisse l’eau partir sous forme de vapeur. Il reste ce qui était dissous.',
    accepte: [
      'évaporation',
      'l’évaporation',
      'une évaporation',
      'evaporation',
      'l’evaporation',
      'évaporer',
      'faire évaporer',
      'evaporer',
    ],
  },
};
const CLES = Object.keys(TECHNIQUES) as Technique[];

/** Mélanges et technique qui convient (une seule possible dans l'énoncé). */
const BESOINS: readonly { besoin: string; technique: Technique; pourquoi: string }[] = [
  {
    besoin: 'séparer du sable fin et de gros graviers',
    technique: 'tamisage',
    pourquoi: 'Observe : il n’y a que des solides, de tailles différentes.',
  },
  {
    besoin: 'séparer de la farine et des billes de verre',
    technique: 'tamisage',
    pourquoi: 'Observe : la farine est très fine, les billes sont grosses.',
  },
  {
    besoin: 'séparer des grains de riz et de la farine',
    technique: 'tamisage',
    pourquoi: 'Observe : la farine est bien plus fine que le riz.',
  },
  {
    besoin: 'récupérer le sel qui est dissous dans de l’eau salée',
    technique: 'evaporation',
    pourquoi: 'Pense au sel dissous : il traverse le papier et ne tombe pas.',
  },
  {
    besoin: 'récupérer le sucre qui est dissous dans de l’eau sucrée',
    technique: 'evaporation',
    pourquoi: 'Pense au sucre dissous : il traverse le papier et ne tombe pas.',
  },
  {
    besoin: 'retenir avec un papier le sable mélangé à de l’eau',
    technique: 'filtration',
    pourquoi: 'Observe : le papier laisse passer l’eau, mais pas le sable.',
  },
  {
    besoin: 'séparer l’eau et la terre en laissant d’abord le mélange reposer',
    technique: 'decantation',
    pourquoi: 'Pense au repos : la terre a le temps de tomber au fond.',
  },
];

const nonAcceptes = (t: Technique) => CLES.filter((x) => x !== t);

const SCENES: readonly { scene: string; t: Technique }[] = [
  { scene: 'On secoue du sable et des graviers dans une grille à petits trous.', t: 'tamisage' },
  { scene: 'On secoue de la farine et des billes dans une passoire très fine.', t: 'tamisage' },
  { scene: 'On verse de l’eau et du sable dans un papier à café.', t: 'filtration' },
  { scene: 'Le café traverse un papier : la poudre reste dessus.', t: 'filtration' },
  { scene: 'On laisse de l’eau salée au soleil : l’eau disparaît, le sel reste.', t: 'evaporation' },
  { scene: 'On chauffe de l’eau sucrée jusqu’à ce que l’eau soit partie.', t: 'evaporation' },
  { scene: 'Un verre d’eau terreuse reste immobile, puis on verse l’eau du dessus.', t: 'decantation' },
  { scene: 'Au fond d’un seau, la boue se dépose : on verse doucement l’eau.', t: 'decantation' },
];

const explications = (t: Technique) =>
  nonAcceptes(t).map((x) => ({
    label: TECHNIQUES[x].nom,
    why: `Ce n’est pas ${TECHNIQUES[x].nom} : ${TECHNIQUES[x].regle}.`,
  }));

const etapes = (premiere: string, t: Technique) => [
  premiere,
  `Observe : ${TECHNIQUES[t].regle}.`,
  `Choisis : **${TECHNIQUES[t].nom}**.`,
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const cas = rng.pick(SCENES);
  const { answer, traps: tr } = choice(rng, TECHNIQUES[cas.t].nom, rng.shuffle(explications(cas.t)).slice(0, 2));
  return {
    prompt: `${cas.scene} Choisis la technique de séparation.`,
    answer,
    traps: tr,
    hint: 'Regarde le geste : des trous, un papier, du repos ou de la chaleur ?',
    steps: etapes('Regarde bien le geste de la scène.', cas.t),
    targetSeconds: 20,
  };
};

const MELANGES_N2: Record<Technique, readonly string[]> = {
  tamisage: ['du sable fin et de gros graviers', 'de la farine et des billes de verre'],
  evaporation: ['de l’eau salée', 'de l’eau sucrée'],
  decantation: ['de l’eau et de la terre', 'de l’eau et de petits cailloux'],
  filtration: ['de l’eau et du sable', 'de l’eau et de la craie en poudre'],
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const t = rng.pick(CLES);
  const mel = rng.pick(MELANGES_N2[t]);
  const { answer, traps: tr } = choice(rng, TECHNIQUES[t].nom, explications(t));
  return {
    prompt: `Mélange : ${mel}. ${TECHNIQUES[t].geste} Choisis le nom de cette technique.`,
    answer,
    traps: tr,
    hint: 'Chaque technique a son geste. Lequel reconnais-tu ?',
    steps: etapes('Compare le geste décrit avec chaque technique.', t),
    targetSeconds: 25,
  };
};

const niveau3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const sel = rng.int(0, 1) === 0;
    const juste = sel
      ? [
          'On verse l’eau salée dans une assiette creuse',
          'On pose l’assiette au soleil',
          'L’eau part sous forme de vapeur',
          'Il reste du sel dans l’assiette',
        ]
      : [
          'On verse l’eau terreuse dans un verre',
          'On laisse le verre immobile',
          'La terre tombe au fond du verre',
          'On verse doucement l’eau du dessus',
        ];
    return {
      prompt: sel
        ? 'Pour récupérer le sel d’une eau salée, remets les étapes dans l’ordre.'
        : 'Pour séparer de l’eau et de la terre par décantation, remets les étapes dans l’ordre.',
      answer: ordre(rng, juste),
      hint: sel
        ? 'Commence par mettre l’eau salée quelque part, et finis par ce qui reste.'
        : 'Il faut d’abord attendre que la terre ait le temps de tomber.',
      steps: [
        sel ? 'Commence par mettre l’eau salée dans l’assiette.' : 'Commence par mettre le mélange dans le verre.',
        sel
          ? 'Pense ensuite au soleil : l’eau part en vapeur.'
          : 'Place ensuite le repos : la terre tombe avant qu’on verse.',
        `Range ainsi : **${juste.join(' → ')}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const b = rng.pick(BESOINS);
  const { answer, traps: tr } = saisie(
    TECHNIQUES[b.technique].accepte,
    nonAcceptes(b.technique).flatMap((x) => TECHNIQUES[x].accepte.slice(0, 1).map((m) => [m, b.pourquoi] as const)),
  );
  return {
    prompt: `Quelle technique permet de ${b.besoin} ? Écris son nom.`,
    answer,
    traps: tr,
    hint: 'Y a-t-il un liquide ? Le solide se voit-il encore ?',
    steps: ['Regarde le mélange : y a-t-il un liquide ?', b.pourquoi, `Écris : **${TECHNIQUES[b.technique].nom}**.`],
    targetSeconds: 30,
  };
};

/** Deux séries de descriptions : un même énoncé attend toujours les mêmes paires. */
const SERIES: readonly (readonly (readonly [string, string])[])[] = [
  [
    ['le tamisage', 'Une passoire très fine trie des grains de tailles différentes'],
    ['la décantation', 'Au repos, le solide tombe au fond, puis on verse'],
    ['la filtration', 'Un papier retient le solide et laisse passer le liquide'],
    ['l’évaporation', 'L’eau part en vapeur et le sel reste'],
    ['la dissolution', 'Le sucre disparaît dans l’eau, mais il est toujours là'],
  ],
  [
    ['le tamisage', 'La farine passe par de petits trous, les billes restent'],
    ['la décantation', 'La boue se dépose, on verse doucement l’eau du dessus'],
    ['la filtration', 'La poudre de café reste sur le papier, le café traverse'],
    ['l’évaporation', 'Au soleil, l’eau disparaît d’une assiette et le sel reste'],
    ['la dissolution', 'On remue, et le sel ne se voit plus dans l’eau'],
  ],
];

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const serie = rng.int(0, 1);
    return {
      prompt: `Associe chaque mot à ce qui se passe (série ${serie + 1}).`,
      answer: association(rng, SERIES[serie] ?? []),
      hint: 'Relie d’abord les mots dont tu es sûr. Termine par les autres.',
      steps: [
        'Lis toutes les descriptions avant de relier.',
        'Pense à la dissolution : elle ne sépare rien, elle cache le solide.',
        'Relie par exemple **la filtration** au papier qui retient.',
      ],
      targetSeconds: 60,
    };
  }
  const dissous = rng.pick(['sel', 'sucre']);
  const reste = rng.pick(['sable', 'gravier']);
  return {
    prompt: `On remue du ${dissous} et du ${reste} dans de l’eau. Puis on verse sur un papier filtre. Complète.`,
    answer: {
      kind: 'cloze',
      parts: ['Sur le papier, on retrouve le ', '. Avec l’eau qui traverse, il y a le ', '.'],
      blanks: [
        { mode: 'text', accepted: reste === 'gravier' ? ['gravier', 'graviers'] : ['sable'] },
        { mode: 'text', accepted: [dissous] },
      ],
    },
    hint: 'Quel solide se dissout dans l’eau ? L’autre reste visible.',
    steps: [
      `Cherche le solide qui se dissout dans l’eau : le ${dissous}.`,
      'Pense au papier : il retient le solide qui ne se dissout pas.',
      `Complète : **${reste}** sur le papier, **${dissous}** avec l’eau.`,
    ],
    targetSeconds: 45,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  // Niveau 5 : masse conservée, ou technique à reconnaître dans un récit.
  const type = rng.int(0, 5);
  if (type <= 1) {
    // 30 g de sel au plus pour 100 g d’eau au moins : tout le sel peut se dissoudre.
    const sel = rng.int(1, 3) * 10;
    const eau = rng.int(1, 5) * 100;
    if (type === 0) {
      return {
        prompt: 'Quelle est la masse de l’eau salée obtenue, en g ?',
        figure: {
          kind: 'document',
          title: 'Une expérience',
          lines: [
            `On pèse ${eau} g d’eau.`,
            `On y dissout ${sel} g de sel en remuant.`,
            'Le sel a disparu : on ne le voit plus.',
          ],
        },
        answer: num(eau + sel, 'g'),
        traps: traps(r(eau + sel), [
          [eau, 'Le sel a disparu à la vue, mais il est toujours là : sa masse compte.'],
          [sub(r(eau), r(sel)), 'Le sel ne fait pas perdre de masse : on additionne.'],
        ]),
        hint: 'Quand on mélange, rien ne se perd : la masse totale se conserve.',
        steps: [
          'Rappelle-toi : quand on mélange, la masse totale ne change pas.',
          'Additionne la masse de l’eau et celle du sel.',
          `Calcule : ${eau} + ${sel} = **${eau + sel} g**.`,
        ],
        targetSeconds: 50,
      };
    }
    return {
      prompt: 'Quelle masse de sel récupère-t-on, en g ?',
      figure: {
        kind: 'document',
        title: 'Une expérience',
        lines: [
          `On dissout du sel dans ${eau} g d’eau : l’eau salée pèse ${eau + sel} g.`,
          'On la verse dans une assiette au soleil.',
          'Toute l’eau s’évapore : il reste du sel.',
        ],
      },
      answer: num(sel, 'g'),
      traps: traps(r(sel), [
        [eau + sel, 'Ça, c’est la masse de l’eau salée : l’eau est partie en vapeur.'],
        [add(r(eau), r(eau + sel)), 'On ne les additionne pas : on cherche ce qui reste quand l’eau est partie.'],
      ]),
      hint: 'La masse totale se conserve : l’eau salée = eau + sel.',
      steps: [
        'Rappelle-toi : l’eau salée pèse autant que l’eau et le sel.',
        'Enlève la masse de l’eau à la masse totale.',
        `Calcule : ${eau + sel} − ${eau} = **${sel} g**.`,
      ],
      targetSeconds: 50,
    };
  }
  const recit = [
    {
      t: 'evaporation' as const,
      titre: 'Dans un marais salant',
      lignes: [
        'L’eau de mer entre dans de grands bassins peu profonds.',
        'Le soleil et le vent chauffent l’eau, qui part dans l’air.',
        'Au fond, il reste du sel que l’on ramasse.',
      ],
    },
    {
      t: 'decantation' as const,
      titre: 'Après l’orage',
      lignes: [
        'Un seau d’eau boueuse reste immobile pendant une heure.',
        'La terre est tombée au fond ; l’eau du dessus est plus claire.',
        'On verse doucement cette eau claire dans une bouteille.',
      ],
    },
    {
      t: 'tamisage' as const,
      titre: 'Au jardin',
      lignes: [
        'Un jardinier secoue de la terre sur une grille à trous.',
        'Les cailloux restent sur la grille.',
        'La terre fine tombe en dessous.',
      ],
    },
    {
      t: 'filtration' as const,
      titre: 'En classe',
      lignes: [
        'On verse de l’eau trouble, pleine de sable, dans un entonnoir.',
        'Dans l’entonnoir, il y a un papier à café.',
        'L’eau tombe dans le verre ; le sable reste sur le papier.',
      ],
    },
  ] as const;
  const c = recit[type - 2] ?? recit[0];
  const { answer, traps: tr } = choice(rng, TECHNIQUES[c.t].nom, explications(c.t));
  return {
    prompt: 'Lis le texte. Choisis la technique de séparation utilisée.',
    figure: { kind: 'document', title: c.titre, lines: c.lignes },
    answer,
    traps: tr,
    hint: 'Cherche le geste : des trous, un papier, du repos ou de la chaleur ?',
    steps: etapes('Cherche dans le texte comment on sépare les deux matières.', c.t),
    targetSeconds: 45,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const melanges: Skill = {
  id: 'pcm1-melanges',
  title: 'Les mélanges',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Un **mélange** se sépare par **tamisage** (trous), **décantation** (repos) ou **filtration** (papier).',
      'Certains solides se **dissolvent** dans l’eau : l’**évaporation** permet de les récupérer.',
      'La masse totale ne change pas quand tu mélanges un solide et un liquide.',
    ],
    source: `${PROGRAMME} : « Séparer les constituants d’un mélange de solides ou d’un mélange solide-liquide par tamisage, décantation, filtration » ; « Observer que certains solides peuvent se dissoudre dans l’eau et qu’il est possible de les récupérer par évaporation » ; « la masse totale se conserve lors du mélange d’un solide dans un liquide ».`,
    sources: [PROGRAMME],
  },
  sens: [
    {
      type: 'usage',
      text: 'La séparation par évaporation sert à récolter le sel.',
      source: PROGRAMME,
      citation: 'La séparation par évaporation trouve une application immédiate dans la récolte du sel',
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
