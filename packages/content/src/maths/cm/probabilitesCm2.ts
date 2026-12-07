import { choice, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import type { Contexte } from './contexte.ts';
import { at, cinqNiveaux, fixe, parNiveau } from './niveaux.ts';
import { comparerN1, issesN1 } from './probabilitesCm1.ts';

/**
 * « Le hasard et les chances » au CM2, 5 niveaux (lot ma-cm2-n06). Programme du cycle 3 (17 avril 2025) :
 * issues d'une expérience et issues qui réalisent un évènement, « a chances sur b » en situation
 * d'équiprobabilité, comparer des probabilités, indépendance lors d'une répétition. Pas de probabilité écrite en
 * fraction, en décimal ou en pourcentage (6e). Les deux épreuves sont dans « Deux épreuves » (audit du CM2).
 */

const suite = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const pgcd = (a: number, b: number): number => (b === 0 ? a : pgcd(b, a % b));
const liste = (l: readonly number[]) =>
  l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} et ${at(l, l.length - 1)}`;
const chances = (a: number, b: number) => `${a} chance${a > 1 ? 's' : ''} sur ${b}`;

interface Evenement {
  readonly texte: string;
  readonly ok: (x: number) => boolean;
}
const pair: Evenement = { texte: 'un nombre pair', ok: (x) => x % 2 === 0 };
const impair: Evenement = { texte: 'un nombre impair', ok: (x) => x % 2 === 1 };
const plusQue = (k: number): Evenement => ({ texte: `un nombre plus grand que ${k}`, ok: (x) => x > k });
const moinsQue = (k: number): Evenement => ({ texte: `un nombre plus petit que ${k}`, ok: (x) => x < k });
const auMoins = (k: number): Evenement => ({ texte: `au moins ${k}`, ok: (x) => x >= k });
const multiple = (k: number): Evenement => ({ texte: `un multiple de ${k}`, ok: (x) => x % k === 0 });

const FACES = suite(1, 6);
const DE: readonly Evenement[] = [
  pair,
  impair,
  plusQue(2),
  plusQue(3),
  plusQue(4),
  moinsQue(3),
  moinsQue(5),
  multiple(3),
  auMoins(5),
];

// ——— Les issues qui réalisent un évènement ———

const issuesN2 = (rng: Rng): QuestionDraft => {
  const e = rng.pick(DE);
  const bon = FACES.filter(e.ok);
  const autres = [
    [FACES.filter((x) => !e.ok(x)), 'Ce sont les issues qui ne conviennent pas.'],
    [bon.slice(0, -1), 'Il manque une issue qui convient.'],
    [FACES, 'Ce sont toutes les issues du dé. Garde seulement celles qui conviennent.'],
    [bon.slice(1), 'Il manque une issue qui convient.'],
  ] as const;
  const vus = new Set([liste(bon)]);
  const faux = autres
    .filter(([l]) => l.length > 0 && !vus.has(liste(l)) && vus.add(liste(l)))
    .slice(0, 3)
    .map(([l, why]) => ({ label: liste(l), why }));
  return {
    prompt: `On lance un dé à 6 faces. Choisis les issues qui donnent « ${e.texte} ».`,
    ...choice(rng, liste(bon), faux),
    hint: 'Vérifie les faces une par une.',
    steps: [
      'Écris les faces du dé : de 1 à 6.',
      `Vérifie chaque face : est-ce ${e.texte} ?`,
      `Choisis les faces gardées : **${liste(bon)}**.`,
    ],
    targetSeconds: 30,
  };
};

/** Compte les jetons numérotés de `a` à `b` qui conviennent. */
function compte(a: number, b: number, e: Evenement, prompt: string, piege: readonly [number, string]): QuestionDraft {
  const bon = suite(a, b).filter(e.ok);
  const n = bon.length;
  return {
    prompt,
    answer: { kind: 'number', value: r(n) },
    traps: traps(
      r(n),
      [
        piege,
        [b - a + 1, 'C’est le nombre total d’issues. Garde seulement celles qui conviennent.'],
        [b - a + 1 - n, 'Tu as compté les numéros qui ne conviennent pas.'],
      ].filter((t): t is [number, string] => (t[0] as number) >= 0),
    ),
    hint: 'Écris les numéros, puis garde ceux qui conviennent.',
    steps: [
      `Écris les numéros, de ${a} à ${b}.`,
      `Garde ceux qui donnent « ${e.texte} » : ${liste(bon)}.`,
      `Compte-les : **${n}**.`,
    ],
    targetSeconds: 45,
  };
}

const issuesN3 = (rng: Rng): QuestionDraft => {
  const b = rng.int(10, 16);
  const e = rng.pick([pair, impair, multiple(3), multiple(4), plusQue(rng.int(4, 7)), moinsQue(rng.int(5, 8))]);
  const n = suite(1, b).filter(e.ok).length;
  return compte(1, b, e, `On tire un jeton numéroté de 1 à ${b}. Combien d’issues donnent « ${e.texte} » ?`, [
    n + 1,
    'Tu as compté un jeton de trop : vérifie chaque numéro.',
  ]);
};

const issuesN4 = (rng: Rng): QuestionDraft => {
  const a = rng.int(3, 9);
  const b = a + rng.int(8, 12);
  const k = rng.int(a + 2, b - 2);
  const strict = rng.int(0, 1) === 0;
  const e = strict ? plusQue(k) : auMoins(k);
  const n = suite(a, b).filter(e.ok).length;
  return compte(
    a,
    b,
    e,
    `Des jetons sont numérotés de ${a} à ${b}. On en tire un. Combien d’issues donnent « ${e.texte} » ?`,
    [
      strict ? n + 1 : n - 1,
      strict ? `« Plus grand que ${k} » ne compte pas ${k}.` : `« Au moins ${k} » compte aussi ${k}.`,
    ],
  );
};

const issuesN5 = (rng: Rng): QuestionDraft => {
  const b = rng.int(16, 30);
  const k = rng.int(4, 11);
  const premier = rng.pick([pair, impair, multiple(3)]);
  const e: Evenement = {
    texte: `${premier.texte} plus grand que ${k}`,
    ok: (x) => premier.ok(x) && x > k,
  };
  const seul = suite(1, b).filter(premier.ok).length;
  return compte(
    1,
    b,
    e,
    `À la tombola, les tickets vont de 1 à ${b}. On gagne avec ${e.texte}. Combien de tickets gagnent ?`,
    [seul, `Il faut aussi que le nombre soit plus grand que ${k}.`],
  );
};

// ——— a chances sur b ———

const SACS = [
  { un: 'une boule', pl: 'boules', f: true },
  { un: 'une bille', pl: 'billes', f: true },
  { un: 'un jeton', pl: 'jetons', f: false },
  { un: 'un cube', pl: 'cubes', f: false },
] as const;
type Sac = (typeof SACS)[number];
const tous = (o: Sac) => `${o.f ? 'toutes' : 'tous'} les ${o.pl}`;
const COULEURS = ['rouge', 'bleu', 'vert', 'noir'] as const;
type Couleur = (typeof COULEURS)[number];
const FEMININ: Record<Couleur, string> = { rouge: 'rouge', bleu: 'bleue', vert: 'verte', noir: 'noire' };
const teinte = (c: Couleur, o: Sac) => (o.f ? FEMININ[c] : c);
/** « 1 bille verte », « 3 cubes verts ». */
const lot = (n: number, c: Couleur, o: Sac) =>
  `${n} ${n > 1 ? o.pl : o.pl.slice(0, -1)} ${teinte(c, o)}${n > 1 ? 's' : ''}`;

const chancesN1 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(SACS);
  const [c1 = 'rouge', c2 = 'bleu'] = rng.shuffle(COULEURS);
  const a = rng.int(1, 3);
  const autre = a + rng.int(1, 4);
  const b = a + autre;
  return {
    prompt: `Un sac contient ${lot(a, c1, o)} et ${lot(autre, c2, o)}. On tire au hasard. Choisis les chances d’obtenir ${o.un} ${teinte(c1, o)}.`,
    ...choice(rng, chances(a, b), [
      { label: chances(a, autre), why: 'Après « sur », écris le total, pas l’autre couleur.' },
      { label: chances(autre, b), why: 'Ce sont les chances de l’autre couleur.' },
    ]),
    hint: 'Compte les bonnes issues, puis toutes les issues.',
    steps: [
      `Compte les ${o.pl} qui conviennent : ${a}.`,
      `Compte ${tous(o)} : ${a} + ${autre} = ${b}.`,
      `Choisis la réponse : **${chances(a, b)}**.`,
    ],
    targetSeconds: 25,
  };
};

const chancesN2 = (rng: Rng): QuestionDraft => {
  const e = rng.pick(DE);
  const a = FACES.filter(e.ok).length;
  const faux = [
    [6 - a, 'Ce sont les issues qui ne conviennent pas.'],
    [1, 'Compte toutes les faces qui conviennent, pas une seule.'],
    [a + 1, 'Tu as compté une face de trop.'],
    [a - 1, 'Tu as oublié une face qui convient.'],
    [a + 2, 'Vérifie chaque face une par une.'],
  ] as const;
  const vus = new Set<number>([a]);
  return {
    prompt: `On lance un dé à 6 faces. Choisis les chances d’obtenir « ${e.texte} ».`,
    ...choice(
      rng,
      chances(a, 6),
      faux
        .filter(([v]) => v > 0 && v <= 6 && !vus.has(v) && vus.add(v))
        .slice(0, 3)
        .map(([v, why]) => ({ label: chances(v, 6), why })),
    ),
    hint: 'Cherche les faces qui conviennent.',
    steps: [
      `Cherche les faces qui conviennent : ${liste(FACES.filter(e.ok))}.`,
      'Compte toutes les faces du dé : 6.',
      `Choisis la réponse : **${chances(a, 6)}**.`,
    ],
    targetSeconds: 35,
  };
};

const chancesN3 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(SACS);
  const [c1 = 'rouge', c2 = 'bleu'] = rng.shuffle(COULEURS);
  const a = rng.int(2, 8);
  const autre = rng.int(2, 9);
  const b = a + autre;
  return {
    prompt: `Un sac contient ${lot(a, c1, o)} et ${lot(autre, c2, o)}. Complète : il y a … chances sur ${b} de tirer ${o.un} ${teinte(c1, o)}.`,
    answer: { kind: 'number', value: r(a) },
    traps: traps(r(a), [
      [autre, `Ce sont les ${o.pl} de l’autre couleur.`],
      [b, 'C’est le total. Compte seulement la couleur demandée.'],
      [1, 'Chaque objet de la bonne couleur est une issue qui convient.'],
    ]),
    hint: `Combien de ${o.pl} conviennent ?`,
    steps: [
      `Repère la couleur demandée : ${teinte(c1, o)}.`,
      `Compte les ${o.pl} de cette couleur.`,
      `Écris ce nombre : **${a}** chances sur ${b}.`,
    ],
    targetSeconds: 30,
  };
};

/** Réponse « a chances sur b » à deux trous ; `a` et `b` sans diviseur commun, pour une seule écriture attendue. */
const deuxTrous = (a: number, b: number) =>
  ({
    kind: 'cloze',
    parts: ['Il y a ', ' chance(s) sur ', '.'],
    blanks: [
      { mode: 'text', accepted: [String(a)] },
      { mode: 'text', accepted: [String(b)] },
    ],
  }) as const;

const chancesN4 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(SACS);
  const [c1 = 'rouge', c2 = 'bleu', c3 = 'vert'] = rng.shuffle(COULEURS);
  let n: number[];
  let a: number;
  let b: number;
  do {
    n = [rng.int(1, 6), rng.int(2, 6), rng.int(2, 6)];
    b = n.reduce((x, y) => x + y, 0);
    a = b - at(n, 0);
  } while (pgcd(a, b) !== 1);
  const [x = 1, y = 2, z = 2] = n;
  return {
    prompt: `Un sac contient ${lot(x, c1, o)}, ${lot(y, c2, o)} et ${lot(z, c3, o)}. Complète les chances de ne pas tirer ${o.un} ${teinte(c1, o)}.`,
    answer: deuxTrous(a, b),
    hint: `« Ne pas tirer ${teinte(c1, o)} » : quelles couleurs conviennent ?`,
    steps: [
      `Additionne les deux autres couleurs : ${y} + ${z} = ${a}.`,
      `Compte ${tous(o)} : ${x} + ${a} = ${b}.`,
      `Complète : **${a} sur ${b}**.`,
    ],
    targetSeconds: 60,
  };
};

const JEUX = ['Au jeu de la kermesse', 'À la loterie de l’école', 'Au jeu du stand', 'À la tombola du club'];

const chancesN5 = (rng: Rng): QuestionDraft => {
  const jeu = rng.pick(JEUX);
  let b: number;
  let e: Evenement;
  let bon: number[];
  do {
    b = rng.int(7, 25);
    e = rng.pick([multiple(3), multiple(4), multiple(5), pair, plusQue(rng.int(3, 6))]);
    bon = suite(1, b).filter(e.ok);
  } while (pgcd(bon.length, b) !== 1);
  const a = bon.length;
  return {
    prompt: `${jeu}, on tire un numéro de 1 à ${b}. On gagne avec « ${e.texte} ». Complète les chances de gagner.`,
    answer: deuxTrous(a, b),
    hint: 'Écris les numéros gagnants, puis compte tous les numéros.',
    steps: [
      `Écris les numéros gagnants : ${liste(bon)}.`,
      `Compte-les : ${a}. Compte tous les numéros : ${b}.`,
      `Complète : **${a} sur ${b}**.`,
    ],
    targetSeconds: 75,
  };
};

// ——— Comparer des chances ———

const comparerN2 = (rng: Rng): QuestionDraft => {
  // Un évènement par nombre de faces favorables : le plus probable est unique.
  const tous6 = [
    { texte: 'obtenir 6', n: 1 },
    { texte: 'obtenir plus de 4', n: 2 },
    { texte: 'obtenir un nombre pair', n: 3 },
    { texte: 'obtenir moins de 5', n: 4 },
    { texte: 'obtenir plus de 1', n: 5 },
  ];
  // La bonne réponse change : quatre faces ou cinq.
  const bon = at(tous6, rng.int(3, 4));
  const parNombre = rng.shuffle([bon, ...rng.shuffle(tous6.filter((x) => x.n < bon.n)).slice(0, 3)]);
  return {
    prompt: 'On lance un dé à 6 faces. Choisis l’évènement qui a le plus de chances.',
    ...choice(
      rng,
      bon.texte,
      parNombre
        .filter((x) => x.texte !== bon.texte)
        .map((x) => ({
          label: x.texte,
          why: `« ${x.texte} » : ${chances(x.n, 6)}. Un autre évènement en a davantage.`,
        })),
    ),
    hint: 'Compte les faces qui conviennent pour chaque évènement.',
    steps: [
      'Compte les faces qui conviennent à chaque évènement.',
      `Compare ces nombres : ${parNombre.map((x) => x.n).join(', ')} faces sur 6.`,
      `Choisis le plus grand : **${bon.texte}**.`,
    ],
    targetSeconds: 35,
  };
};

const comparerN3 = (rng: Rng): QuestionDraft => {
  const couleurs = rng.shuffle(COULEURS).slice(0, 3);
  let n: number[];
  do n = [rng.int(1, 8), rng.int(1, 8), rng.int(1, 8)];
  while (new Set(n).size !== 3 || (at(n, 0) < at(n, 1) && at(n, 1) < at(n, 2)));
  const total = n.reduce((a, b) => a + b, 0);
  const ordre = [0, 1, 2].sort((i, j) => at(n, i) - at(n, j));
  return {
    prompt: `Une roue a ${total} secteurs égaux : ${couleurs.map((c, i) => `${at(n, i)} ${c}${at(n, i) > 1 ? 's' : ''}`).join(', ')}. Range les couleurs, de la moins probable à la plus probable.`,
    answer: { kind: 'order', items: couleurs, correct: ordre },
    hint: 'Plus une couleur a de secteurs, plus elle a de chances.',
    steps: [
      'Compte les secteurs de chaque couleur.',
      'Compare : moins de secteurs, moins de chances.',
      `Range-les : **${ordre.map((i) => at(couleurs, i)).join(', ')}**.`,
    ],
    targetSeconds: 40,
  };
};

const comparerN4 = (rng: Rng): QuestionDraft => {
  const n = rng.int(3, 9);
  if (rng.int(0, 1) === 0) {
    const [sorti, autre] = rng.shuffle(['pile', 'face']);
    const bon = 'Pile et face ont autant de chances';
    const options = [
      bon,
      `${autre === 'pile' ? 'Pile' : 'Face'} a plus de chances`,
      `${sorti === 'pile' ? 'Pile' : 'Face'} a plus de chances`,
    ];
    return {
      prompt: `Une pièce équilibrée vient de tomber ${n} fois de suite sur ${sorti}. On la relance. Choisis la phrase vraie.`,
      ...choice(rng, bon, [
        { label: at(options, 1), why: 'La pièce ne « se souvient » pas des lancers d’avant.' },
        { label: at(options, 2), why: 'La pièce ne « se souvient » pas des lancers d’avant.' },
      ]),
      hint: 'La pièce se souvient-elle des lancers d’avant ?',
      steps: [
        'Rappelle-toi : la pièce ne se souvient de rien.',
        'Regarde seulement le nouveau lancer : deux issues égales.',
        `Choisis la phrase : **${bon}**.`,
      ],
      targetSeconds: 35,
    };
  }
  const face = rng.int(1, 6);
  const sorti = rng.int(0, 1) === 0;
  const bon = chances(1, 6);
  return {
    prompt: `Avec un dé à 6 faces, le ${face} ${sorti ? `est sorti ${n} fois de suite` : `n’est pas sorti en ${n} lancers`}. On relance. Choisis les chances d’obtenir ${face}.`,
    ...choice(rng, bon, [
      { label: 'Plus de 1 chance sur 6', why: 'Le dé ne « se souvient » pas des lancers d’avant.' },
      { label: 'Moins de 1 chance sur 6', why: 'Le dé ne « se souvient » pas des lancers d’avant.' },
      { label: chances(1, 2), why: 'Obtenir ou non : deux cas, mais ils n’ont pas autant de chances.' },
    ]),
    hint: 'Le dé se souvient-il des lancers d’avant ?',
    steps: [
      'Rappelle-toi : le dé ne se souvient de rien.',
      'Regarde seulement le nouveau lancer : 6 faces égales.',
      `Choisis la réponse : **${bon}**.`,
    ],
    targetSeconds: 40,
  };
};

const comparerN5 = (rng: Rng): QuestionDraft => {
  const cas = rng.int(0, 2);
  let a: [number, number];
  let b: [number, number];
  let bon: 'A' | 'B' | 'pareil';
  let raison: string;
  let conseil: string;
  if (cas === 0) {
    // Tout est doublé ou triplé : mêmes chances.
    const g = rng.int(2, 4);
    const t = g + rng.int(1, 4);
    const k = rng.int(2, 3);
    a = [g, t];
    b = [g * k, t * k];
    bon = 'pareil';
    raison = `D’un sac à l’autre, tout est multiplié par ${k} : mêmes chances.`;
    conseil = `Remarque que tout est multiplié par ${k}.`;
  } else if (cas === 1) {
    // Moins de gagnants, mais plus de la moitié.
    const g = rng.int(3, 5);
    const t = 2 * g - 1;
    const g2 = g + rng.int(1, 3);
    a = [g, t];
    b = [g2, 2 * g2 + rng.int(2, 6)];
    bon = 'A';
    raison = 'Un seul sac a plus de la moitié de billets gagnants.';
    conseil = 'Compare chaque sac à la moitié de ses billets.';
  } else {
    // Même nombre de gagnants, totaux différents.
    const g = rng.int(2, 5);
    const t = g + rng.int(1, 4);
    a = [g, t];
    b = [g, t + rng.int(2, 6)];
    bon = 'A';
    raison = 'Mêmes gagnants : le plus petit total donne plus de chances.';
    conseil = 'Remarque les mêmes gagnants, puis compare les totaux.';
  }
  const inverse = rng.int(0, 1) === 0;
  const [A, B] = inverse ? [b, a] : [a, b];
  const juste = bon === 'pareil' ? 'C’est pareil' : inverse ? 'Le sac B' : 'Le sac A';
  return {
    prompt: `Au stand, le sac A a ${A[0]} billets gagnants sur ${A[1]}. Le sac B en a ${B[0]} sur ${B[1]}. Choisis le sac qui donne le plus de chances.`,
    ...fixe(['Le sac A', 'Le sac B', 'C’est pareil'], juste, () => raison),
    hint: 'Compare la part des gagnants, pas seulement leur nombre.',
    steps: [
      `Regarde les deux sacs : ${A[0]} sur ${A[1]}, ${B[0]} sur ${B[1]}.`,
      conseil,
      `Choisis la réponse : **${juste}**.`,
    ],
    targetSeconds: 60,
  };
};

/** Les trois notions du chapitre « Le hasard et les chances » du CM2, avec les identifiants d'origine. */
export function probabilitesCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('issues'),
      'Les issues possibles',
      'Identifier toutes les issues réalisant un évènement dans une expérience aléatoire simple',
      [
        'Une **issue** est un résultat possible.',
        'Pour un évènement, garde les issues qui conviennent.',
        'Exemple : avec un dé, « pair » correspond à 2, 4 et 6.',
      ],
      parNiveau([issesN1, issuesN2, issuesN3, issuesN4, issuesN5]),
    ),
    N(
      id('chances'),
      'a chances sur b',
      'Dans une situation d’équiprobabilité, lors d’une expérience aléatoire simple, exprimer la probabilité d’un évènement sous la forme « a chances sur b »',
      [
        'On dit « a chances sur b » quand les issues ont les mêmes chances.',
        'a compte les issues qui conviennent, b compte toutes les issues.',
        'Exemple : « pair » avec un dé, 3 chances sur 6.',
      ],
      parNiveau([chancesN1, chancesN2, chancesN3, chancesN4, chancesN5]),
    ),
    N(
      id('comparer-chances'),
      'Comparer des chances',
      'Comparer des probabilités dans des cas simples',
      [
        'Sur un même total, plus d’issues gagnantes donnent plus de chances.',
        'Si les totaux changent, regarde la part des gagnants, par exemple la moitié.',
        'Un dé ne « se souvient » pas du lancer d’avant.',
      ],
      parNiveau([comparerN1, comparerN2, comparerN3, comparerN4, comparerN5]),
    ),
  ];
}
