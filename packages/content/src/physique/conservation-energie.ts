import { num, traps } from '../build.ts';
import { r } from '../rational.ts';
import type { Rng } from '../rng.ts';
import { association, saisie } from '../sciences/st/outils.ts';
import type { QuestionDraft, Skill } from '../types.ts';
import { citationEnergie3e, referencesEnergie3e } from './donnees-energie-3e.ts';
import { ecrituresNombre } from './outils-energie.ts';
import { qcm, type Qcm } from './outils-gravitation.ts';

// ——— Conservation de l’énergie : conversions, transferts, bilan (3e) ———

const DECOUVRIR: readonly Qcm[] = [
  {
    question: 'Choisis ce que dit la conservation de l’énergie.',
    bon: 'L’énergie totale d’un système isolé reste constante.',
    faux: [
      ['L’énergie totale d’un système isolé diminue peu à peu.', 'L’énergie ne disparaît pas : elle change de forme.'],
      ['L’énergie totale d’un système isolé augmente toute seule.', 'L’énergie ne se crée pas : elle se conserve.'],
    ],
    repere: 'l’énergie totale d’un système isolé reste constante.',
    demarche: 'Cherche la phrase où la quantité totale d’énergie ne change pas.',
    hint: 'Conserver veut dire garder la même quantité.',
  },
  {
    question: 'Un objet tombe. Choisis ce que devient son énergie de pesanteur.',
    bon: 'Elle est convertie en énergie cinétique.',
    faux: [
      ['Elle disparaît.', 'L’énergie ne disparaît pas : elle est convertie en une autre forme.'],
      [
        'Elle est convertie en énergie chimique.',
        'Quand un objet tombe, sa vitesse augmente : l’énergie devient cinétique.',
      ],
    ],
    repere: 'au cours de la chute d’un objet, son énergie de pesanteur est convertie en énergie cinétique.',
    demarche: 'Pense à ce qui augmente quand un objet tombe : sa vitesse.',
    hint: 'La vitesse d’un objet qui tombe augmente.',
  },
  {
    question: 'Une pile est reliée à un moteur qui tourne. Choisis la conversion d’énergie réalisée.',
    bon: 'de l’énergie chimique en énergie cinétique',
    faux: [
      [
        'de l’énergie cinétique en énergie chimique',
        'C’est l’inverse : la pile fournit de l’énergie chimique, le moteur tourne.',
      ],
      ['de l’énergie lumineuse en énergie thermique', 'Il n’y a ni lumière ni chaleur utile dans ce montage.'],
    ],
    repere: 'dans un moteur alimenté par une pile, de l’énergie chimique est convertie en énergie cinétique.',
    demarche: 'Repère ce que contient la pile, puis ce que fait le moteur.',
    hint: 'La pile contient de l’énergie en réserve ; le moteur se met en mouvement.',
  },
  {
    question: 'Choisis ce qu’est une conversion d’énergie.',
    bon: 'Le passage de l’énergie d’une forme à une autre',
    faux: [
      ['La disparition de l’énergie', 'L’énergie se conserve : elle ne disparaît pas.'],
      [
        'La mesure de l’énergie en joules',
        'Mesurer en joules n’est pas convertir : convertir, c’est changer de forme.',
      ],
    ],
    repere: 'une conversion fait passer l’énergie d’une forme à une autre.',
    demarche: 'Cherche la phrase où l’énergie change de forme.',
    hint: 'Convertir veut dire changer de forme.',
  },
  {
    question: 'Choisis l’unité dans laquelle on compte les énergies d’un bilan énergétique.',
    bon: 'le joule (J)',
    faux: [
      ['le watt (W)', 'Le watt est l’unité de la puissance.'],
      ['le kilogramme (kg)', 'Le kilogramme est l’unité de la masse.'],
    ],
    repere: 'l’unité de l’énergie du Système international est le joule.',
    demarche: 'Cherche l’unité de l’énergie.',
    hint: 'Ce n’est ni l’unité d’une puissance, ni celle d’une masse.',
  },
];

const niveau1 = (rng: Rng): QuestionDraft => qcm(rng, rng.pick(DECOUVRIR));

type Paire = readonly [string, string];

const PILE_MOTEUR: Paire = ['une pile reliée à un moteur', 'énergie chimique → énergie cinétique'];
const CHUTE: Paire = ['un objet qui tombe', 'énergie de pesanteur → énergie cinétique'];
const LAMPE: Paire = ['une lampe électrique', 'énergie électrique → énergie lumineuse'];
const RADIATEUR: Paire = ['un radiateur électrique', 'énergie électrique → énergie thermique'];
const EOLIENNE: Paire = ['une éolienne', 'énergie du vent → énergie électrique'];

const PAIRES: readonly Paire[] = [PILE_MOTEUR, CHUTE, LAMPE, RADIATEUR, EOLIENNE];

const TRIPLES: readonly { readonly prompt: string; readonly paires: readonly Paire[] }[] = [
  {
    prompt: 'Associe chaque dispositif de la vie courante à la conversion d’énergie qu’il réalise.',
    paires: [LAMPE, RADIATEUR, EOLIENNE],
  },
  {
    prompt: 'Associe chaque situation à la conversion d’énergie qui s’y produit.',
    paires: [PILE_MOTEUR, CHUTE, LAMPE],
  },
];

const niveau2Association = (rng: Rng): QuestionDraft => {
  const t = rng.pick(TRIPLES);
  return {
    prompt: t.prompt,
    answer: association(rng, t.paires),
    hint: 'Pour chaque dispositif, cherche l’énergie qui arrive, puis celle qui sort.',
    steps: [
      'Lis le dispositif et demande-toi quelle énergie il reçoit.',
      'Repère ensuite quelle énergie il fournit : mouvement, lumière, chaleur ou électricité.',
      `Associe chaque dispositif à sa conversion : ${t.paires.map(([a, b]) => `${a} → **${b}**`).join(' ; ')}.`,
    ],
    targetSeconds: 60,
  };
};

interface Utile {
  readonly objet: string;
  readonly utile: string;
  readonly autres: readonly [string, string];
}

const UTILES: readonly Utile[] = [
  { objet: 'une lampe', utile: 'lumineuse', autres: ['cinétique', 'chimique'] },
  { objet: 'un ventilateur', utile: 'cinétique', autres: ['lumineuse', 'chimique'] },
  { objet: 'un radiateur', utile: 'thermique', autres: ['lumineuse', 'cinétique'] },
];

/** Forme d’énergie utile d’un appareil : toutes les formes ne sont pas également utilisables. */
const niveau2Utile = (rng: Rng): QuestionDraft => {
  const u = rng.pick(UTILES);
  return qcm(
    rng,
    {
      question: `Choisis la forme d’énergie que l’on cherche à obtenir avec ${u.objet} électrique.`,
      bon: `l’énergie ${u.utile}`,
      faux: u.autres.map(
        (a) => [`l’énergie ${a}`, `Ce n’est pas la forme d’énergie recherchée avec ${u.objet}.`] as const,
      ),
      repere: 'on utilise un appareil pour obtenir une forme d’énergie précise, comme la lumière ou le mouvement.',
      demarche: `Demande-toi à quoi sert ${u.objet} dans la vie courante.`,
      hint: 'Pense à ce que tu constates quand l’appareil fonctionne.',
    },
    40,
  );
};

/** Les énergies reçue et utile sont connues : le reste ne disparaît pas. */
const niveau2Reste = (rng: Rng): QuestionDraft => {
  const e = rng.pick([10, 20, 50, 100]);
  const u = e / rng.pick([5, 10]);
  return qcm(
    rng,
    {
      question: `Une lampe reçoit ${e} J d’énergie électrique et émet ${u} J de lumière. Elle chauffe. Choisis la phrase juste.`,
      bon: `Les ${e - u} J restants sont convertis en énergie thermique.`,
      faux: [
        [`Les ${e - u} J restants disparaissent.`, 'L’énergie ne disparaît pas : elle est convertie en chaleur.'],
        [
          `L’énergie totale diminue de ${e - u} J.`,
          'L’énergie totale se conserve : une partie change seulement de forme.',
        ],
      ],
      repere: 'l’énergie se conserve : la partie qui n’est pas utile change de forme.',
      demarche: 'Calcule ce qui reste en retirant l’énergie lumineuse de l’énergie reçue.',
      hint: 'Rien ne disparaît : cherche où est passée l’énergie qui n’est pas lumineuse.',
    },
    50,
  );
};

const niveau2 = (rng: Rng): QuestionDraft =>
  [niveau2Association, niveau2Utile, niveau2Reste][rng.int(0, 2)]?.(rng) ?? niveau2Association(rng);

interface Appareil {
  readonly nom: string;
  readonly pronom: 'Il' | 'Elle';
  readonly forme: string;
  /** Couples [énergie reçue, énergie utile] en J. */
  readonly bilans: readonly (readonly [number, number])[];
}

const APPAREILS: readonly Appareil[] = [
  {
    nom: 'Une ampoule à incandescence',
    pronom: 'Elle',
    forme: 'énergie lumineuse',
    bilans: [
      [100, 5],
      [60, 3],
      [40, 2],
    ],
  },
  {
    nom: 'Une lampe à LED',
    pronom: 'Elle',
    forme: 'énergie lumineuse',
    bilans: [
      [10, 3],
      [12, 4],
      [8, 2],
    ],
  },
  {
    nom: 'Un ventilateur',
    pronom: 'Il',
    forme: 'énergie cinétique',
    bilans: [
      [50, 30],
      [80, 50],
      [100, 70],
    ],
  },
  {
    nom: 'Une perceuse',
    pronom: 'Elle',
    forme: 'énergie cinétique',
    bilans: [
      [200, 140],
      [300, 210],
      [400, 280],
    ],
  },
];

/** Bilan à une sortie utile : le reste est converti en énergie thermique. */
const niveau3 = (rng: Rng): QuestionDraft => {
  const a = rng.pick(APPAREILS);
  const [e, u] = rng.pick(a.bilans);
  const th = e - u;
  return {
    prompt: `${a.nom} reçoit ${e} J d’énergie électrique. ${a.pronom} en convertit ${u} J en ${a.forme} et le reste en énergie thermique. Calcule l’énergie thermique, en J.`,
    answer: num(th, 'J'),
    traps: traps(r(th), [
      [u, 'Ce nombre est l’énergie utile, pas l’énergie thermique.'],
      [e + u, 'On ne les additionne pas : l’énergie thermique est ce qui reste de l’énergie reçue.'],
      [e, 'Ce nombre est l’énergie reçue en tout, pas seulement la partie thermique.'],
    ]),
    hint: 'L’énergie totale se conserve : l’énergie reçue est égale à la somme des énergies converties.',
    steps: [
      'Repère l’énergie reçue et l’énergie utile dans l’énoncé.',
      'Rappelle-toi : l’énergie se conserve, donc reçue = utile + thermique.',
      `Calcule : énergie thermique = ${e} − ${u} = **${th} J**.`,
    ],
    targetSeconds: 50,
  };
};

/** Énergie reçue en kilojoules : la convertir en joules. */
const niveau4Kilojoules = (rng: Rng): QuestionDraft => {
  const kj = rng.pick([1, 2, 3]);
  const u = rng.pick([300, 600, 700, 900]);
  const th = kj * 1000 - u;
  const objet = rng.pick(['Un moteur de volet roulant', 'Un moteur de portail', 'Un moteur de trottinette']);
  return {
    prompt: `${objet} reçoit ${kj} kJ d’énergie électrique et fournit ${u} J d’énergie cinétique. Le reste est converti en énergie thermique. Calcule l’énergie thermique, en J.`,
    answer: num(th, 'J'),
    traps: traps(r(th), [
      [kj - u, 'Tu as soustrait des kJ et des J. Convertis d’abord les kJ en J.'],
      [kj * 1000 + u, 'On soustrait l’énergie utile : l’énergie thermique est ce qui reste.'],
    ]),
    hint: 'Convertis les kJ en J avant de soustraire : 1 kJ = 1 000 J.',
    steps: [
      `Convertis l’énergie reçue : ${kj} kJ = ${kj * 1000} J.`,
      'Rappelle-toi : l’énergie se conserve, donc reçue = utile + thermique.',
      `Calcule : énergie thermique = ${kj * 1000} − ${u} = **${th} J**.`,
    ],
    targetSeconds: 70,
  };
};

const JOUETS = ['Une voiture télécommandée', 'Un robot jouet', 'Un train électrique'];

/** Deux formes utiles : retirer les deux avant d’obtenir l’énergie thermique. */
const niveau4DeuxSorties = (rng: Rng): QuestionDraft => {
  const objet = rng.pick(JOUETS);
  const e = rng.pick([100, 150, 200, 300]);
  const a = rng.pick([40, 60, 80]);
  const b = rng.pick([10, 20, 30]);
  const th = e - a - b;
  return {
    prompt: `${objet} reçoit ${e} J d’énergie chimique de sa pile. Ce jouet convertit ${a} J en énergie cinétique et ${b} J en énergie lumineuse. Le reste est converti en énergie thermique. Calcule l’énergie thermique, en J.`,
    answer: num(th, 'J'),
    traps: traps(r(th), [
      [e - a, 'Tu as oublié de retirer aussi l’énergie lumineuse.'],
      [e - b, 'Tu as oublié de retirer aussi l’énergie cinétique.'],
      [a + b, 'Ce nombre est la somme des énergies utiles, pas l’énergie thermique.'],
    ]),
    hint: 'Retire de l’énergie reçue toutes les énergies déjà converties en une forme connue.',
    steps: [
      'Repère l’énergie reçue et les deux énergies utiles.',
      `Additionne les deux énergies utiles : ${a} + ${b} = ${a + b} J.`,
      `Soustrais-les de l’énergie reçue : ${e} − ${a + b} = **${th} J**.`,
    ],
    targetSeconds: 70,
  };
};

/** Un bilan est-il possible ? Les sorties ne peuvent pas dépasser l’énergie reçue. */
const niveau4Possible = (rng: Rng): QuestionDraft => {
  const e = rng.pick([100, 200, 400, 500]);
  const possible = rng.int(0, 1) === 0;
  const s = possible ? e - rng.pick([10, 20, 40]) : e + rng.pick([10, 20, 40]);
  const objet = rng.pick(['Un chargeur', 'Un grille-pain', 'Un sèche-cheveux', 'Une console de jeux']);
  const { answer, traps: pieges } = possible
    ? saisie(
        ['oui', 'oui.', 'possible', 'oui, c’est possible', 'oui c’est possible'],
        [['non', 'La sortie est inférieure à l’énergie reçue : le reste est converti en énergie thermique.']],
      )
    : saisie(
        ['non', 'non.', 'impossible', 'non, c’est impossible', 'non c’est impossible'],
        [['oui', 'L’énergie ne se crée pas : l’appareil ne peut pas restituer plus qu’il ne reçoit.']],
      );
  return {
    prompt: `${objet} reçoit ${e} J d’énergie électrique. L’appareil fournit ${s} J d’énergie utile. Est-ce possible ? Réponds par oui ou non.`,
    answer,
    traps: pieges,
    hint: 'Compare l’énergie fournie à l’énergie reçue : peut-on sortir plus que ce qui est entré ?',
    steps: [
      `Repère l’énergie reçue : ${e} J, et l’énergie fournie : ${s} J.`,
      'Rappelle-toi : l’énergie se conserve, elle ne se crée pas.',
      possible
        ? `Compare : ${s} J est inférieur à ${e} J, donc la réponse est **oui**.`
        : `Compare : ${s} J dépasse ${e} J, donc la réponse est **non**.`,
    ],
    targetSeconds: 55,
  };
};

const niveau4Association = (rng: Rng): QuestionDraft => ({
  prompt: 'Associe chacun des cinq dispositifs à la conversion d’énergie qu’il réalise.',
  answer: association(rng, PAIRES),
  hint: 'Pour chaque dispositif, cherche l’énergie qui arrive, puis celle qui sort.',
  steps: [
    'Lis chaque dispositif et demande-toi quelle énergie il reçoit.',
    'Repère ensuite quelle énergie il fournit : mouvement, lumière, chaleur ou électricité.',
    'Associe chaque dispositif à la flèche qui va de l’énergie reçue à l’énergie fournie.',
  ],
  targetSeconds: 80,
});

const niveau4 = (rng: Rng): QuestionDraft =>
  [niveau4Kilojoules, niveau4DeuxSorties, niveau4Possible, niveau4Association][rng.int(0, 3)]?.(rng) ??
  niveau4Kilojoules(rng);

interface Chaine {
  readonly titre: string;
  readonly entree: (e: number) => string;
  readonly milieu: (y: number) => string;
  readonly sortie: (y: number, z: number) => string;
  readonly premier: string;
  readonly second: string;
}

const CHAINES: readonly Chaine[] = [
  {
    titre: 'Un vélo avec dynamo',
    entree: (e) => `Un cycliste fournit ${e} J d’énergie cinétique à la dynamo de son vélo.`,
    milieu: (y) => `La dynamo produit ${y} J d’énergie électrique ; le reste est converti en énergie thermique.`,
    sortie: (y, z) => `La lampe reçoit ${y} J, émet ${z} J de lumière ; le reste est converti en énergie thermique.`,
    premier: 'Dans la dynamo, ',
    second: 'Dans la lampe, ',
  },
  {
    titre: 'Un ventilateur à pile',
    entree: (e) => `Une pile fournit ${e} J d’énergie chimique à un moteur.`,
    milieu: (y) => `La pile délivre ${y} J d’énergie électrique ; le reste est converti en énergie thermique.`,
    sortie: (y, z) =>
      `Le moteur reçoit ${y} J, fournit ${z} J d’énergie cinétique ; le reste est converti en énergie thermique.`,
    premier: 'Dans la pile, ',
    second: 'Dans le moteur, ',
  },
];

/** Format brevet : deux dispositifs à la suite, bilan de chacun puis bilan total. */
const niveau5 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CHAINES);
  const e = rng.pick([200, 300, 400, 500]);
  const d1 = rng.pick([40, 60, 80, 100]);
  const d2 = rng.pick([30, 50, 70, 90].filter((x) => x !== d1));
  const y = e - d1;
  const z = y - d2;
  return {
    prompt: 'Lis le document. Complète les phrases avec des nombres.',
    figure: { kind: 'document', title: c.titre, lines: [c.entree(e), c.milieu(y), c.sortie(y, z)] },
    answer: {
      kind: 'cloze',
      parts: [
        c.premier,
        ` J sont convertis en énergie thermique. ${c.second}`,
        ' J le sont aussi. Au total, ',
        ' J sont convertis en énergie thermique.',
      ],
      blanks: [
        { mode: 'text', accepted: ecrituresNombre(d1, 'J') },
        { mode: 'text', accepted: ecrituresNombre(d2, 'J') },
        { mode: 'text', accepted: ecrituresNombre(d1 + d2, 'J') },
      ],
    },
    hint: 'Pour chaque dispositif, retire l’énergie fournie de l’énergie reçue. Additionne ensuite les deux résultats.',
    steps: [
      `Calcule la chaleur du premier dispositif : ${e} − ${y} = ${d1} J.`,
      `Calcule celle du second : ${y} − ${z} = ${d2} J.`,
      `Additionne les deux : ${d1} + ${d2} = **${d1 + d2} J**.`,
    ],
    targetSeconds: 120,
  };
};

export const conservationEnergie: Skill = {
  id: 'p3-conservation-energie',
  title: 'La conservation de l’énergie',
  levels: 5,
  version: 1,
  advice: 'brouillon',
  sens: [
    {
      type: 'savais-tu',
      text: 'Toutes les formes d’énergie ne sont pas équivalentes ni également utilisables.',
      ...citationEnergie3e('differencier'),
    },
    {
      type: 'usage',
      text: 'La conservation de l’énergie sert à établir le bilan énergétique d’un système simple.',
      ...citationEnergie3e('bilan'),
    },
  ],
  lesson: {
    memo: [
      'L’énergie ne se crée pas et ne disparaît pas : c’est la **conservation de l’énergie** dans un **système isolé**.',
      'Elle change de forme lors d’une **conversion d’énergie** : un objet qui tombe convertit son énergie de pesanteur en énergie cinétique.',
      'Dans un **bilan énergétique**, l’énergie reçue est égale à l’énergie utile plus l’énergie thermique : 100 J reçus et 5 J de lumière donnent 95 J de chaleur.',
    ],
    ...referencesEnergie3e(
      'utiliser-conservation',
      'conservation-programme',
      'conservation-principe',
      'bilan',
      'entrant-sortant',
      'differencier',
      'conversion',
      'chute',
      'moteur-pile',
      'unite-energie',
    ),
  },
  generate: (rng, level) => ([niveau1, niveau2, niveau3, niveau4, niveau5][level - 1] ?? niveau1)(rng),
};
