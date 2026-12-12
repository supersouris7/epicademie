import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { PROGRAMME_2026 } from './donnees.ts';
import { association, ordre, saisie } from './outils.ts';

// ——— Les besoins des végétaux : eau, lumière, sels minéraux, expériences (programme du CM1, 2026) ———

type Besoin = 'eau' | 'lumiere' | 'sels';

interface Fiche {
  readonly nom: string;
  readonly accepte: readonly string[];
  /** Scènes où la plante manque de ce besoin seulement. */
  readonly scenes: readonly string[];
  /** Pot témoin puis pot test : une seule différence. */
  readonly temoin: string;
  readonly test: string;
}

const BESOINS: Record<Besoin, Fiche> = {
  eau: {
    nom: 'd’eau',
    accepte: [
      'eau',
      'l’eau',
      'de l’eau',
      'd’eau',
      'besoin d’eau',
      'le besoin d’eau',
      'un besoin d’eau',
      'besoin en eau',
      'le besoin en eau',
      'arrosage',
      'l’arrosage',
    ],
    scenes: [
      'Personne n’a arrosé la plante depuis des semaines. La terre est toute sèche.',
      'Le radis est au soleil, dans une terre avec des sels minéraux. Mais on oublie toujours de l’arroser.',
    ],
    temoin: 'arrosé chaque semaine',
    test: 'jamais arrosé',
  },
  lumiere: {
    nom: 'de lumière',
    accepte: ['lumière', 'lumiere'].flatMap((l) => [
      l,
      `la ${l}`,
      `de la ${l}`,
      `de ${l}`,
      `besoin de ${l}`,
      `le besoin de ${l}`,
      `un besoin de ${l}`,
      `besoin en ${l}`,
      `le besoin en ${l}`,
      `${l} du soleil`,
      `la ${l} du soleil`,
      `de la ${l} du soleil`,
    ]),
    scenes: [
      'La plante est arrosée, mais on l’a enfermée dans un placard tout noir.',
      'On a posé un grand carton qui fait tout noir sur le haricot bien arrosé.',
    ],
    temoin: 'posé près de la fenêtre',
    test: 'enfermé dans un placard noir',
  },
  sels: {
    nom: 'de sels minéraux',
    accepte: [
      'sels minéraux',
      'les sels minéraux',
      'des sels minéraux',
      'de sels minéraux',
      'sel minéral',
      'sels mineraux',
      'les sels mineraux',
      'des sels mineraux',
      'de sels mineraux',
      'sel mineral',
      'minéraux',
      'les minéraux',
      'des minéraux',
      'mineraux',
      'les mineraux',
      'besoin de sels minéraux',
      'le besoin de sels minéraux',
      'besoin en sels minéraux',
      'le besoin en sels minéraux',
      'besoin de sels mineraux',
      'le besoin de sels mineraux',
      'besoin en sels mineraux',
      'le besoin en sels mineraux',
    ],
    scenes: [
      'La plante pousse dans du sable lavé, sans sels minéraux. Elle a de la lumière et de l’eau pure.',
      'Les racines trempent dans de l’eau pure, qui ne contient rien d’autre. La plante est près de la fenêtre.',
    ],
    temoin: 'arrosé avec de l’eau et des sels minéraux',
    test: 'arrosé avec de l’eau pure',
  },
};
const CLES = Object.keys(BESOINS) as Besoin[];

/**
 * Autre besoin que l’on peut changer en même temps. L’eau et les sels ne vont jamais ensemble : sur sable, les sels
 * n’arrivent que par l’arrosage, donc ne plus arroser changerait deux choses.
 */
const compatibles = (b: Besoin): readonly Besoin[] => (b === 'lumiere' ? ['eau', 'sels'] : ['lumiere']);

/** Quand les sels sont testés, la terre fausserait l’expérience : elle en apporte. Même support partout. */
const SABLE = 'le même sable lavé, sans sels minéraux';
const support = (b: Besoin, ...autres: readonly Besoin[]) => {
  if (b === 'sels') return ` Chaque pot contient ${SABLE}.`;
  // Sels changés dans un autre pot seulement : le témoin doit en recevoir.
  return autres.includes('sels')
    ? ` Chaque pot contient ${SABLE}. L’eau d’arrosage contient des sels minéraux, sauf si l’on écrit « eau pure ».`
    : '';
};

/** « Soleil » au lieu de « lumière » : erreur fréquente, expliquée. */
const soleil = (b: Besoin) =>
  b === 'lumiere'
    ? ['soleil', 'le soleil', 'du soleil', 'de soleil'].map(
        (t) => [t, 'Le Soleil est un astre. La plante a besoin de ce qu’il envoie : écris ce mot.'] as const,
      )
    : [];

const ANIMAL = {
  label: 'de nourriture prise à un animal',
  why: 'Ce sont les animaux qui mangent d’autres êtres vivants. La plante a besoin de lumière, d’eau et de sels minéraux.',
};
const mauvais = (b: Besoin) => ({
  label: BESOINS[b].nom,
  why: `Dans cette situation, la plante ne manque pas ${BESOINS[b].nom} : relis ce qui a changé.`,
});

const qcmBesoin = (rng: Rng, b: Besoin, prompt: string, avecIntrus: boolean): QuestionDraft => {
  const wrong = [...CLES.filter((x) => x !== b).map(mauvais), ...(avecIntrus ? [ANIMAL] : [])];
  const { answer, traps: tr } = choice(rng, BESOINS[b].nom, wrong);
  return {
    prompt,
    answer,
    traps: tr,
    hint: 'Cherche ce que la plante n’a plus.',
    steps: [
      'Lis ce que la plante reçoit.',
      'Cherche la chose qui lui manque.',
      `Choisis la réponse : **${BESOINS[b].nom}**.`,
    ],
    targetSeconds: 25,
  };
};

/** Scènes qui ne nomment pas le manque : pour les questions qui demandent de le trouver. */
const scenesMuettes = (b: Besoin) => BESOINS[b].scenes.filter((s) => b !== 'sels' || !s.includes('sels minéraux'));

const niveau1 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 3) === 0) {
    const { answer, traps: tr } = choice(rng, 'les racines', [
      {
        label: 'les fleurs',
        why: 'Les fleurs ne puisent pas dans le sol. Cherche la partie sous la terre.',
      },
      {
        label: 'les fruits',
        why: 'Les fruits ne puisent pas dans le sol. Cherche la partie sous la terre.',
      },
    ]);
    return {
      prompt: 'Choisis la partie de la plante qui prend l’eau et les sels minéraux dans le sol.',
      answer,
      traps: tr,
      hint: 'C’est la partie souvent cachée sous la terre.',
      steps: [
        'Regarde le bas de la plante.',
        'Cherche la partie qui s’enfonce dans le sol.',
        'Choisis la réponse : **les racines**.',
      ],
      targetSeconds: 20,
    };
  }
  const b = rng.pick(CLES);
  return qcmBesoin(rng, b, `${rng.pick(scenesMuettes(b))} De quoi la plante manque-t-elle ?`, false);
};

/** L’eau et la lumière se testent en terre ; les sels, sur sable lavé. La place du pot test change. */
const experience = (b: Besoin, testEnA: boolean) => {
  const [a, autre] = testEnA ? [BESOINS[b].test, BESOINS[b].temoin] : [BESOINS[b].temoin, BESOINS[b].test];
  return `Même plante dans deux pots${b === 'sels' ? '.' : ', avec la même terre.'}${support(b)} A : ${a}. B : ${autre}.`;
};

const prevision = (rng: Rng, b: Besoin): QuestionDraft => {
  const testEnA = rng.int(0, 1) === 0;
  const [test, temoin] = testEnA ? ['A', 'B'] : ['B', 'A'];
  const bon = `le pot ${test}`;
  const { answer, traps: tr } = choice(rng, bon, [
    { label: `le pot ${temoin}`, why: `Le pot ${temoin} reçoit tout ce qu’il faut : c’est le pot témoin.` },
    {
      label: 'aucun, les deux pareil',
      why: `La plante a besoin ${BESOINS[b].nom} : en enlever change le résultat.`,
    },
  ]);
  return {
    prompt: `${experience(b, testEnA)} Dans quel pot la plante risque-t-elle de pousser le moins bien ?`,
    answer,
    traps: tr,
    hint: 'Cherche le pot à qui il manque quelque chose.',
    steps: ['Compare les deux pots.', 'Cherche ce qui manque à l’un d’eux.', `Choisis : **${bon}**.`],
    targetSeconds: 35,
  };
};

/** Chaque expérience dit son support et ce que reçoivent ses deux pots : une seule différence. */
const COMPARAISONS: Record<Besoin, string> = {
  eau: 'pot jamais arrosé',
  lumiere: 'pot au placard noir',
  sels: 'sur sable lavé : eau pure, ou eau avec des minéraux',
};

const niveau2 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t < 2) {
    const b = rng.pick(CLES);
    // Pour les sels, nommer le besoin donnerait la réponse : on demande de prévoir le résultat.
    if (t === 1 || b === 'sels') return prevision(rng, b);
    return qcmBesoin(rng, b, `${experience(b, rng.int(0, 1) === 0)} Quel besoin teste-t-on ?`, true);
  }
  const ordreAleatoire = rng.shuffle(CLES);
  return {
    prompt: 'Chaque expérience compare deux pots. Associe chaque expérience au besoin testé.',
    answer: association(
      rng,
      ordreAleatoire.map((b) => [COMPARAISONS[b], `Besoin ${BESOINS[b].nom}`] as const),
    ),
    hint: 'Pour chaque expérience, cherche la seule différence.',
    steps: [
      'Lis une expérience à la fois.',
      'Trouve la seule différence entre ses deux pots.',
      `Relie : ${ordreAleatoire.map((b) => `**${COMPARAISONS[b]}** → Besoin ${BESOINS[b].nom}`).join(' ; ')}.`,
    ],
    targetSeconds: 45,
  };
};

const PROTOCOLE = (b: Besoin) => [
  `Préparer deux pots identiques${b === 'sels' ? ' de sable lavé, sans sels minéraux' : ''}`,
  `Changer une seule chose : un pot ${b === 'eau' ? 'n’est' : 'est'} ${BESOINS[b].test}`,
  'Attendre plusieurs jours en observant',
  'Comparer les deux plantes et conclure',
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  const b = rng.pick(CLES);
  if (t === 0) {
    const etapes = PROTOCOLE(b);
    return {
      prompt: `Teste le besoin ${BESOINS[b].nom} : range les étapes de l’expérience.`,
      answer: ordre(rng, etapes),
      hint: 'Prépare avant de changer, et conclus à la fin.',
      steps: [
        'Cherche ce qu’on fait en premier : les pots.',
        'Place ensuite le changement, puis l’attente.',
        'Termine par : **comparer et conclure**.',
      ],
      targetSeconds: 50,
    };
  }
  if (t === 1) {
    return {
      prompt: 'Complète la phrase sur les racines.',
      answer: {
        kind: 'cloze',
        parts: ['Les racines fixent la plante dans le sol. Elles prennent l’', ' et les sels ', '.'],
        blanks: [
          { mode: 'text', accepted: ['eau'] },
          { mode: 'text', accepted: ['minéraux', 'mineraux'] },
        ],
      },
      hint: 'Que boit la plante ? Quels sels trouve-t-on dans le sol ?',
      steps: [
        'Pense à ce que la plante puise dans le sol.',
        'Trouve d’abord la boisson de la plante.',
        'Écris : **eau** puis **minéraux**.',
      ],
      targetSeconds: 35,
    };
  }
  const { answer, traps: tr } = saisie(BESOINS[b].accepte, [
    ...CLES.filter((x) => x !== b).map((x) => [BESOINS[x].accepte[0] ?? '', mauvais(x).why] as const),
    ...soleil(b),
    ...(b === 'sels'
      ? [
          ['terre', 'La terre porte la plante. Écris ce que les racines devraient y prendre, avec l’eau.'] as const,
          ['engrais', 'Les engrais apportent des sels minéraux. Écris ces deux mots.'] as const,
          ...['sels', 'les sels', 'des sels'].map(
            (t) => [t, 'Précise de quels sels il s’agit : écris deux mots.'] as const,
          ),
        ]
      : []),
  ]);
  return {
    prompt: `${rng.pick(scenesMuettes(b))} Écris ce qui manque à la plante.`,
    answer,
    traps: tr,
    hint: 'Pense aux trois besoins du mémo.',
    steps: [
      'Lis ce que la plante reçoit.',
      'Cherche ce qu’elle ne reçoit pas.',
      `Écris la réponse : **${BESOINS[b].accepte[1]}**.`,
    ],
    targetSeconds: 30,
  };
};

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    // Les pots des sels minéraux les nommeraient dans l’énoncé : en saisie, seuls l’eau et la lumière.
    const b = rng.pick(['eau', 'lumiere'] as const);
    const { answer, traps: tr } = saisie(BESOINS[b].accepte, [
      ...CLES.filter((x) => x !== b).map(
        (x) =>
          [
            BESOINS[x].accepte[0] ?? '',
            `Sur ce point, les deux pots sont pareils : on ne teste pas le besoin ${BESOINS[x].nom}.`,
          ] as const,
      ),
      ...soleil(b),
    ]);
    const plante = rng.pick(['des haricots', 'des radis', 'des lentilles']);
    const testEnA = rng.int(0, 1) === 0;
    const [potA, potB] = testEnA ? [BESOINS[b].test, BESOINS[b].temoin] : [BESOINS[b].temoin, BESOINS[b].test];
    return {
      prompt: `Lina cultive ${plante} dans deux pots, avec la même terre. A : ${potA}. B : ${potB}. Écris le besoin testé.`,
      answer,
      traps: tr,
      hint: 'Barre tout ce qui est pareil. Que reste-t-il ?',
      steps: [
        'Compare les deux pots.',
        'Cherche la seule différence entre A et B.',
        `Écris le besoin : **${BESOINS[b].accepte[1]}**.`,
      ],
      targetSeconds: 50,
    };
  }
  const b = rng.pick(CLES);
  const x = rng.pick(compatibles(b));
  const y = b === 'lumiere' ? x : 'lumiere';
  const bon = `un pot ${BESOINS[b].test}, tout le reste pareil`;
  const { answer, traps: tr } = choice(rng, bon, [
    {
      label: `un pot ${BESOINS[b].test} et ${BESOINS[x].test}`,
      why: 'Deux choses changent à la fois : on ne saura pas laquelle a gêné la plante.',
    },
    {
      label: `un pot ${BESOINS[y].test}, tout le reste pareil`,
      why: `Ce pot teste le besoin ${BESOINS[y].nom}, pas le besoin ${BESOINS[b].nom}.`,
    },
    {
      label: `un pot ${BESOINS[b].temoin}, tout le reste pareil`,
      why: 'Ce pot est identique au pot témoin : rien ne change, on ne teste rien.',
    },
  ]);
  return {
    prompt: `Le pot témoin est ${BESOINS[b].temoin}.${support(b, x)} Choisis le pot qui teste le besoin ${BESOINS[b].nom}.`,
    answer,
    traps: tr,
    hint: 'Une bonne expérience ne change qu’une seule chose.',
    steps: [
      'Compare chaque pot avec le pot témoin.',
      `Garde le pot où seul le besoin ${BESOINS[b].nom} change.`,
      `Choisis : **${bon}**.`,
    ],
    targetSeconds: 60,
  };
};

const niveau5 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  const b = rng.pick(CLES);
  const x = rng.pick(compatibles(b));
  // La place des trois pots change : témoin, pot test (une différence), pot à deux différences.
  const [temoin, test, double] = rng.shuffle(['A', 'B', 'C']) as [string, string, string];
  const facteurs = CLES.filter((k) => k === b || k === x);
  const pot = (lettre: string, manques: readonly Besoin[], resultat = '') => ({
    lettre,
    ligne: `Pot ${lettre} : ${facteurs.map((f) => BESOINS[f][manques.includes(f) ? 'test' : 'temoin']).join(' ; ')}.${resultat}`,
  });
  const carnet = (pots: readonly { lettre: string; ligne: string }[]) => ({
    kind: 'document' as const,
    title: 'Carnet d’expérience (exemple inventé)',
    lines: [
      `Trois pots avec la même plante.${support(b, x)}`,
      ...[...pots].sort((p, q) => p.lettre.localeCompare(q.lettre)).map((p) => p.ligne),
    ],
  });
  const paire = (p: string, q: string) => [p, q].sort().join(' et ');
  const PAIRES = [paire(temoin, test), paire(temoin, double), paire(test, double)] as const;
  if (t === 0) {
    const bon = PAIRES[0];
    const { answer, traps: tr } = choice(rng, bon, [
      { label: PAIRES[1], why: 'Entre ces deux pots, deux choses changent : on ne saura pas laquelle agit.' },
      { label: PAIRES[2], why: `Entre ces deux pots, le besoin ${BESOINS[b].nom} ne change pas.` },
      { label: 'aucun de ces pots', why: 'Deux pots ne diffèrent que par le point que l’on veut tester.' },
    ]);
    return {
      prompt: `Lis le carnet. Quels pots faut-il comparer pour tester le besoin ${BESOINS[b].nom} ?`,
      figure: carnet([pot(temoin, []), pot(test, [b]), pot(double, [b, x])]),
      answer,
      traps: tr,
      hint: 'Cherche deux pots qui ne diffèrent que par ce besoin.',
      steps: [
        'Compare les pots deux par deux.',
        `Garde la paire où seul le besoin ${BESOINS[b].nom} change.`,
        `Choisis : **${bon}**.`,
      ],
      targetSeconds: 80,
    };
  }
  if (t === 1) {
    const bien = ' Après 15 jours : plante en bonne santé.';
    const mal = ' Après 15 jours : plante en mauvais état.';
    const bon = `La plante a besoin ${BESOINS[b].nom}`;
    const { answer, traps: tr } = choice(rng, bon, [
      ...CLES.filter((k) => k !== b).map((k) => ({
        label: `La plante a besoin ${BESOINS[k].nom}`,
        why: `Aucune paire de pots ne change seulement ce point avec un résultat différent : le carnet ne le montre pas.`,
      })),
      {
        label: 'On ne peut montrer aucun besoin',
        why: 'Deux pots ne diffèrent que par une chose, et leurs résultats sont différents.',
      },
    ]);
    return {
      prompt: 'Lis le carnet. Quel besoin ces résultats permettent-ils de montrer ?',
      figure: carnet([pot(temoin, [], bien), pot(test, [b], mal), pot(double, [b, x], mal)]),
      answer,
      traps: tr,
      hint: 'Cherche deux pots qui ne diffèrent que par une chose, avec des résultats différents.',
      steps: [
        'Compare les pots deux par deux.',
        `Observe les pots ${temoin} et ${test} : une seule chose change.`,
        `Conclus : **${bon}**.`,
      ],
      targetSeconds: 80,
    };
  }
  const bon = PAIRES[1];
  const { answer, traps: tr } = choice(rng, bon, [
    ...[PAIRES[0], PAIRES[2]].map((label) => ({
      label,
      why: `Entre les pots ${label}, une seule chose change. Compte pour les autres pots.`,
    })),
    { label: 'aucun de ces pots', why: 'Compare les pots deux par deux, ligne par ligne.' },
  ]);
  return {
    prompt: 'Lis le carnet. Entre quels pots deux choses changent-elles à la fois ?',
    figure: carnet([pot(temoin, []), pot(test, [b]), pot(double, [b, x])]),
    answer,
    traps: tr,
    hint: 'Compte les différences entre les pots, deux par deux.',
    steps: [
      'Compte les différences pour chaque paire de pots.',
      'Cherche la paire où deux choses changent.',
      `Choisis : **${bon}**.`,
    ],
    targetSeconds: 60,
  };
};

const NIVEAUX = [niveau1, niveau2, niveau3, niveau4, niveau5] as const;

export const besoinsVegetaux: Skill = {
  id: 'vcm1-besoins-vegetaux',
  title: 'Les besoins des végétaux',
  levels: 5,
  version: 2,
  lesson: {
    memo: [
      'Un **végétal** fabrique sa matière : il a besoin, entre autres, de lumière, d’eau et de **sels minéraux**.',
      'Ses **racines** prennent l’eau et les sels minéraux dans le sol.',
      'Pour tester un besoin, change une seule chose, puis compare au **pot témoin**.',
    ],
    source: `${PROGRAMME_2026} : « Expérimenter pour identifier les besoins des végétaux et les relier à leur capacité à produire de la matière organique » ; racines, eau et sels minéraux ; plante privée de lumière (« étioler ») : Trésor de la langue française (CNRTL).`,
    sources: [PROGRAMME_2026, 'cnrtl-racine', 'cnrtl-etioler'],
  },
  sens: [
    {
      type: 'savais-tu',
      text: 'En poussant à l’abri de l’air et de la lumière, une plante peut perdre sa couleur !',
      source: 'cnrtl-etioler',
      citation: "Se décolorer, devenir grêle et moins amer en poussant à l'abri de l'air, de la lumière",
    },
  ],
  generate: (rng, level) => (NIVEAUX[level - 1] ?? niveau1)(rng),
};
