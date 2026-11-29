import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import {
  associer,
  compter,
  document,
  ecrit,
  ecritures,
  notion,
  qcm,
  ranger,
  trous,
  type Faux,
} from './nutrition-6e-kit.ts';
import { maj } from './outils.ts';

// ——— Les végétaux produisent leur matière : lumière, eau, sels minéraux, dioxyde de carbone (6e) ———

type Besoin = 'lumiere' | 'eau' | 'sels' | 'co2';

interface Fiche {
  readonly nom: string;
  readonly accepte: readonly string[];
  /** Condition du pot test : la seule différence avec le pot témoin. */
  readonly test: string;
  /** Description courte, pour les associations. */
  readonly court: string;
  /** Plante privée de ce besoin, sans le nommer. */
  readonly scenes: readonly string[];
}

const BESOINS: Record<Besoin, Fiche> = {
  lumiere: {
    nom: 'la lumière',
    accepte: ecritures('lumière', 'la lumière', 'de la lumière', 'de lumière'),
    test: 'placé dans une armoire fermée et noire',
    court: 'pot au noir',
    scenes: [
      'Un pot de haricots reste dans un placard noir. Il a de l’eau, des sels minéraux et de l’air.',
      'On couvre une salade avec une caisse opaque. Elle a de l’eau, des sels minéraux et de l’air.',
    ],
  },
  eau: {
    nom: 'l’eau',
    accepte: ecritures('eau', 'l’eau', 'de l’eau', 'd’eau'),
    test: 'privé de tout arrosage',
    court: 'pot sans arrosage',
    scenes: [
      'Un radis est près de la fenêtre, avec des sels minéraux et de l’air. Sa terre est totalement sèche.',
      'Personne n’a arrosé les lentilles depuis des semaines. Elles ont de la lumière, des sels minéraux et de l’air.',
    ],
  },
  sels: {
    nom: 'les sels minéraux',
    accepte: ecritures(
      'sels minéraux',
      'les sels minéraux',
      'des sels minéraux',
      'de sels minéraux',
      'sel minéral',
      'les sels mineraux',
    ),
    test: 'posé sur du sable lavé et arrosé avec de l’eau pure',
    court: 'sable lavé et eau pure',
    scenes: [
      'Des lentilles poussent sur du sable lavé, arrosé à l’eau pure. Elles ont de la lumière et de l’air.',
      'Les racines d’une plante trempent dans de l’eau pure. La plante a de la lumière et de l’air.',
    ],
  },
  co2: {
    nom: 'le dioxyde de carbone',
    accepte: ecritures(
      'dioxyde de carbone',
      'le dioxyde de carbone',
      'du dioxyde de carbone',
      'de dioxyde de carbone',
      'gaz carbonique',
      'le gaz carbonique',
      'du gaz carbonique',
      'CO2',
      'le CO2',
      'du CO2',
      'CO₂',
    ),
    test: 'placé sous une cloche qui retire de l’air le gaz rejeté par la respiration',
    court: 'cloche sans un gaz',
    scenes: [
      'Une plante a de la lumière, de l’eau et des sels minéraux. Sous sa cloche, on retire le gaz rejeté par la respiration.',
      'Une salade éclairée et arrosée pousse avec des sels minéraux. Son air est privé du gaz que nous rejetons en respirant.',
    ],
  },
};
const CLES = Object.keys(BESOINS) as Besoin[];

const PLANTES = ['de haricot', 'de radis', 'de lentilles', 'de salade', 'de blé', 'de tomate'] as const;

const pourquoi = (b: Besoin) => `Ici, rien ne change pour ${BESOINS[b].nom} : relis la seule différence.`;

/** Intrus du niveau 1 : ce dont un végétal n’a pas besoin pour produire sa matière. */
const INTRUS: readonly Faux[] = [
  ['de la viande à manger', 'Un végétal ne mange pas d’autres êtres vivants pour produire sa matière.'],
  ['une obscurité totale', 'C’est l’inverse : un végétal a besoin de lumière.'],
  ['des morceaux de pain', 'Un végétal n’avale pas d’aliments : il fabrique sa matière.'],
];

const niveau1 = (rng: Rng): QuestionDraft => {
  const b = rng.pick(CLES);
  const plante = rng.pick(['Un végétal', 'Un plant de maïs', 'Un rosier', 'Une jeune pousse de blé']);
  return qcm(rng, {
    prompt: `${plante} grandit : il produit de la matière. Choisis ce dont il a besoin pour cela.`,
    bon: BESOINS[b].nom,
    faux: rng.shuffle(INTRUS).slice(0, 2),
    hint: 'Un végétal ne se nourrit pas comme un animal.',
    pas: [
      'Pense aux quatre besoins : lumière, eau, sels minéraux et dioxyde de carbone.',
      'Écarte tout ce qu’un animal mangerait et tout ce qui prive la plante.',
    ],
  });
};

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const trois = rng.shuffle(CLES).slice(0, 3);
    return associer(rng, {
      prompt: `Associe chaque besoin au pot qui permet de le tester : ${trois.map((b) => BESOINS[b].nom).join(' ; ')}.`,
      paires: trois.map((b) => [BESOINS[b].nom, BESOINS[b].court] as const),
      hint: 'Pour chaque pot, cherche ce qu’on lui enlève.',
      pas: ['Lis chaque pot et repère ce qui lui manque.', 'Relie le besoin à la seule chose enlevée à la plante.'],
    });
  }
  const b = rng.pick(CLES);
  const plante = rng.pick(PLANTES);
  return qcm(rng, {
    prompt: `Deux pots ${plante}. Le pot témoin a tout. L’autre est ${BESOINS[b].test}. Quel besoin teste-t-on ?`,
    bon: BESOINS[b].nom,
    faux: CLES.filter((x) => x !== b).map((x): Faux => [BESOINS[x].nom, pourquoi(x)]),
    hint: 'Une seule chose change entre les deux pots.',
    pas: ['Compare les deux pots, ligne par ligne.', 'Repère ce que le second pot ne reçoit plus.'],
  });
};

const PROTOCOLE = (b: Besoin) => [
  'Préparer deux pots de la même plante',
  `Changer un seul facteur : ${BESOINS[b].nom}`,
  'Attendre plusieurs semaines',
  'Peser les plantes et comparer',
];

const PHRASES: readonly { sujet: string; parts: readonly string[]; trous: readonly (readonly string[])[] }[] = [
  {
    sujet: 'sur les racines',
    parts: ['Dans le sol, les racines prennent l’', ' et les sels ', '.'],
    trous: [['eau'], ecritures('minéraux')],
  },
  {
    sujet: 'sur la lumière et le gaz',
    parts: ['Un végétal a besoin d’eau, de sels minéraux, de ', ' et de dioxyde de ', '.'],
    trous: [ecritures('lumière'), ['carbone']],
  },
  {
    sujet: 'sur la matière du végétal',
    parts: ['Le végétal produit sa matière à partir d’eau, de sels ', ' et de dioxyde de ', '.'],
    trous: [ecritures('minéraux'), ['carbone']],
  },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  if (t === 0) {
    const b = rng.pick(CLES);
    return ecrit({
      prompt: `${rng.pick(BESOINS[b].scenes)} Écris ce qui lui manque.`,
      accepte: BESOINS[b].accepte,
      faux: [
        ...CLES.filter((x) => x !== b).map((x): Faux => [BESOINS[x].accepte[0] ?? '', pourquoi(x)]),
        ...(b === 'lumiere'
          ? ['le soleil', 'du soleil', 'soleil'].map((s): Faux => [
              s,
              'Le Soleil est un astre : écris ce que la plante reçoit de lui.',
            ])
          : []),
        ...(b === 'sels'
          ? ['sel', 'du sel'].map((s): Faux => [s, 'Ici, il ne s’agit pas du sel de cuisine : précise de quels sels.'])
          : []),
        ...(b === 'co2'
          ? ['oxygène', 'de l’oxygène'].map((s): Faux => [
              s,
              'En respirant, nous prenons de l’oxygène : cherche le gaz que nous rejetons.',
            ])
          : []),
      ],
      hint: 'Passe en revue les quatre besoins du mémo.',
      pas: ['Relève ce que la plante reçoit déjà.', 'Cherche le besoin qui n’est pas cité parmi ses ressources.'],
    });
  }
  if (t === 1) {
    const { sujet, ...phrase } = rng.pick(PHRASES);
    return trous({
      prompt: `Complète la phrase ${sujet} (besoins des végétaux).`,
      ...phrase,
      hint: 'Relis le mémo : il cite les quatre besoins.',
      pas: ['Rappelle-toi les quatre besoins du végétal.', 'Place les mots qui manquent dans la phrase.'],
    });
  }
  const b = rng.pick(CLES);
  return ranger(rng, {
    prompt: `Range les étapes d’une expérience sur ${BESOINS[b].nom}, de la première à la dernière.`,
    enOrdre: PROTOCOLE(b),
    hint: 'On prépare avant de changer, et on conclut à la fin.',
    pas: ['Cherche ce qu’il faut faire avant tout.', 'Place la comparaison après l’attente.'],
  });
};

const experience = (b: Besoin) => `Pot témoin : tout est fourni. Pot test : ${BESOINS[b].test}.`;

const niveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.int(0, 2);
  const b = rng.pick(CLES);
  if (t === 0) {
    const prenom = rng.pick(['Inès', 'Noé', 'Sami', 'Jade']);
    return ecrit({
      prompt: `${prenom} compare deux pots ${rng.pick(PLANTES)}. ${experience(b)} Écris le besoin testé.`,
      accepte: BESOINS[b].accepte,
      faux: CLES.filter((x) => x !== b).map((x): Faux => [BESOINS[x].accepte[0] ?? '', pourquoi(x)]),
      hint: 'Barre tout ce qui est pareil. Que reste-t-il ?',
      pas: ['Compare le pot test avec le témoin.', 'Demande-toi ce que le pot test ne reçoit pas.'],
    });
  }
  if (t === 1) {
    const [x, y] = rng.shuffle(CLES.filter((k) => k !== b)) as unknown as [Besoin, Besoin];
    const pot = (k: Besoin) => `un seul changement : ${BESOINS[k].court}`;
    return qcm(rng, {
      prompt: `Le pot témoin reçoit tout. Pour tester ${BESOINS[b].nom}, avec quel pot le comparer ?`,
      bon: pot(b),
      faux: [
        [
          `deux changements : ${BESOINS[b].court} et ${BESOINS[x].court}`,
          'Deux choses changent à la fois : on ne saura pas laquelle a gêné la plante.',
        ],
        [pot(y), `Ce pot teste ${BESOINS[y].nom}, pas ${BESOINS[b].nom}.`],
        ['aucun changement : tous les besoins', 'Rien ne change : on ne teste aucun besoin.'],
      ],
      hint: 'Une bonne expérience ne change qu’un seul facteur.',
      pas: ['Cherche le pot qui diffère du témoin sur un seul point.', 'Vérifie que ce point concerne le bon besoin.'],
    });
  }
  const paires: readonly (readonly [string, string])[] = [
    ['pot témoin', 'tous les besoins'],
    ...CLES.map((k) => [BESOINS[k].nom, BESOINS[k].court] as const),
  ];
  const ordonnees = rng.shuffle(paires);
  return associer(rng, {
    prompt: `Associe chaque élément à ce qui le décrit : ${ordonnees.map((p) => p[0]).join(' ; ')}.`,
    paires: ordonnees,
    hint: 'Commence par le témoin, puis cherche ce qu’on enlève à chaque pot.',
    pas: ['Repère le pot qui reçoit tout.', 'Relie ensuite chaque besoin au pot qui en est privé.'],
  });
};

type Teste = Exclude<Besoin, 'eau'>;
const TESTES: readonly Teste[] = ['lumiere', 'sels', 'co2'];

const niveau5 = (rng: Rng): QuestionDraft => {
  const b = rng.pick(TESTES);
  const x = rng.pick(TESTES.filter((k) => k !== b));
  const depart = rng.pick([8, 10, 12]);
  const finA = depart + rng.pick([22, 26, 30, 34]);
  const finB = depart + rng.pick([2, 3, 5]);
  const plante = rng.pick(PLANTES);
  const figure = document('Carnet de pesées (expérience inventée)', [
    `Trois pots ${plante}. Au départ, chaque plante a une masse de ${depart} g.`,
    `Pot A : témoin, avec tous les besoins. Après trois semaines : ${finA} g.`,
    `Pot B : ${BESOINS[b].test}, le reste comme A. Après trois semaines : ${finB} g.`,
    `Pot C : ${BESOINS[b].test}, et aussi ${BESOINS[x].test}. Après trois semaines : ${depart + 1} g.`,
  ]);
  const sujet = `Lis le carnet : départ ${depart} g, A ${finA} g, B ${finB} g.`;
  const t = rng.int(0, 3);
  if (t === 0)
    return compter({
      prompt: `${sujet} Calcule la masse de matière gagnée par la plante A.`,
      figure,
      valeur: finA - depart,
      unite: 'g',
      faux: [
        [finA, 'C’est la masse finale. La matière gagnée est la différence avec le départ.'],
        [finA + depart, 'On cherche ce qui a été ajouté : soustrais la masse de départ.'],
        [finA - finB, 'Tu as comparé avec le pot B : on demande le gain du pot A.'],
      ],
      hint: 'Compare la masse finale à la masse de départ.',
      pas: ['Lis la masse du pot A au départ et à la fin.', 'Soustrais la masse de départ à la masse finale.'],
    });
  if (t === 1)
    return compter({
      prompt: `${sujet} Calcule combien de grammes la plante A a gagnés de plus que la plante B.`,
      figure,
      valeur: finA - finB,
      unite: 'g',
      faux: [
        [finA - depart, 'C’est le gain de A seul : retire ensuite le gain de B.'],
        [finA + finB, 'Pour comparer deux gains, on soustrait.'],
        [finB - depart, 'C’est le gain de B seul : compare-le à celui de A.'],
      ],
      hint: 'Les deux plantes partaient de la même masse.',
      pas: ['Compare les deux masses finales, car le départ est identique.', 'Soustrais la masse de B à celle de A.'],
    });
  if (t === 2) {
    const bon = `${maj(BESOINS[b].nom)} : sans ce besoin, la plante produit moins de matière`;
    return qcm(rng, {
      prompt: `${sujet} Que montre la comparaison des pots A et B ?`,
      figure,
      bon,
      faux: [
        ...TESTES.filter((k) => k !== b).map((k): Faux => [
          `${maj(BESOINS[k].nom)} : sans ce besoin, la plante produit moins de matière`,
          pourquoi(k),
        ]),
        ['La plante produit plus de matière quand on la prive', 'La plante B a gagné moins de masse que la plante A.'],
      ],
      hint: 'Cherche la seule différence entre A et B.',
      pas: ['Repère l’unique différence entre les pots A et B.', 'Compare ensuite les masses gagnées par chacun.'],
    });
  }
  return qcm(rng, {
    prompt: `${sujet} Quelle comparaison ne permet pas de savoir quel facteur a gêné la plante ?`,
    figure,
    bon: 'A et C',
    faux: [
      ['A et B', 'Entre A et B, un seul facteur change : on peut conclure.'],
      ['Aucune comparaison', 'Compte les différences entre A et C : il y en a plus d’une.'],
    ],
    hint: 'Compte les facteurs qui changent entre les pots.',
    pas: ['Compte les différences entre chaque pot et le témoin.', 'Écarte la comparaison qui change deux facteurs.'],
  });
};

export const productionVegetale = notion({
  id: 'v6-besoins-vegetaux',
  title: 'Les végétaux produisent leur matière',
  memo: [
    '**Lumière**, eau, **sels minéraux** et **dioxyde de carbone** : le **végétal** en a besoin pour produire sa matière.',
    'Pour tester un besoin, compare un pot témoin et un pot où un seul **facteur** change.',
    'Mal éclairée, une plante s’allonge et sa tige reste fine.',
  ],
  faits: ['besoins-production', 'racine', 'etiolement', 'photosynthese', 'respiration', 'engrais'],
  sens: [
    {
      type: 'usage',
      text: 'On mêle de l’engrais à la terre pour la fertiliser.',
      source: 'academie-engrais',
      citation: "Matière d'origine organique ou chimique que l'on mêle à la terre pour la fertiliser.",
    },
    {
      type: 'savais-tu',
      text: 'Mal éclairée, une plante s’allonge et ne produit qu’une tige grêle, c’est-à-dire très fine.',
      source: 'cnrtl-etiolement',
      citation:
        "Lorsque les plantes ne sont pas suffisamment éclairées, elles s'allongent indéfiniment, en ne produisant qu'une tige grêle",
    },
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
