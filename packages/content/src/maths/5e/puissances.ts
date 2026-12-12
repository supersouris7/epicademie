import { distinct, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Chapter, QuestionDraft } from '../../types.ts';
import { NAMES } from '../kit.ts';
import { notion } from './n01.ts';
import { match, pick, SENS_N04 } from './litteralOutils.ts';
import { nth } from './relatifsOutils.ts';

/* ───────────────────────── Puissances ───────────────────────── */

const product = (a: number, e: number) => Array.from({ length: e }, () => String(a)).join(' × ');

/* ——— Notation ——— */

function notationEcrire(rng: Rng): QuestionDraft {
  const a = rng.int(4, 12);
  const e = rng.pick([2, 3]);
  const correct = `${a}^${e}`;
  return {
    prompt: `Choisis l’écriture avec un exposant de ${product(a, e)}.`,
    ...pick(
      rng,
      correct,
      [
        { label: `${a} × ${e}`, why: `${a} × ${e} additionne ${e} fois ${a} : ce n’est pas un produit répété.` },
        { label: `${a}^${5 - e}`, why: `Compte les facteurs : le nombre ${a} est écrit ${e} fois.` },
      ],
      3,
    ),
    hint: `Compte combien de fois le nombre ${a} est écrit.`,
    steps: [
      `Compte les facteurs : le nombre ${a} est écrit ${e} fois.`,
      `Écris ${a}, puis ajoute en haut à droite le nombre de facteurs.`,
      `Retiens l’écriture : ${product(a, e)} = **${correct}**.`,
    ],
    targetSeconds: 12,
  };
}

function notationLire(rng: Rng): QuestionDraft {
  const a = rng.int(4, 12);
  const e = rng.pick([2, 3]);
  const correct = product(a, e);
  return {
    prompt: `Choisis le calcul égal à ${a}^${e}.`,
    ...pick(
      rng,
      correct,
      [
        { label: `${a} × ${e}`, why: `L’exposant ${e} compte les facteurs : on ne multiplie pas par ${e}.` },
        // 2 × 2 × 2 × 2 vaut 4^2 : on raccourcit ce distracteur quand a = 4.
        { label: product(e, a === 4 ? 3 : 4), why: `Le nombre répété est ${a}, pas l’exposant ${e}.` },
        { label: product(a, 5 - e), why: `Il faut ${e} facteurs, ni plus ni moins.` },
      ],
      4,
    ),
    hint: 'Le petit chiffre dit combien de facteurs identiques il faut écrire.',
    steps: [
      `Regarde le grand nombre : c’est ${a} qui se répète.`,
      `Regarde l’exposant : il faut ${e} facteurs.`,
      `Écris le produit : **${correct}**.`,
    ],
    targetSeconds: 15,
  };
}

const SMALL_POWERS: readonly (readonly [number, number])[] = [
  [1, 3],
  [2, 3],
  [3, 3],
  [4, 3],
  [5, 3],
  [10, 3],
  [10, 2],
  [3, 2],
];

function notationCalculer(rng: Rng): QuestionDraft {
  const [a, e] = rng.pick(SMALL_POWERS);
  const v = a ** e;
  return {
    prompt: `Calcule ${a}^${e}.`,
    answer: num(v),
    traps: traps(r(v), [
      [a * e, `${a}^${e} n’est pas ${a} × ${e} : écris ${product(a, e)}.`],
      [a + e, 'Le petit chiffre ne s’ajoute pas : il compte les facteurs.'],
    ]),
    hint: 'Écris d’abord le produit en entier, puis calcule de gauche à droite.',
    steps: [
      `Écris le produit : ${a}^${e} = ${product(a, e)}.`,
      e === 3 ? `Calcule en premier ${a} × ${a} = ${a * a}.` : `Calcule ${a} × ${a}.`,
      `Termine le calcul : ${a}^${e} = **${v}**.`,
    ],
    targetSeconds: 20,
  };
}

const BASES: readonly (readonly [number, number])[] = [
  ...Array.from({ length: 9 }, (_, i) => [i + 4, 2] as const),
  [2, 3],
  [3, 3],
  [4, 3],
  [5, 3],
  [10, 3],
];

function notationReconnaitre(rng: Rng): QuestionDraft {
  const [a, e] = rng.pick(BASES);
  const v = a ** e;
  const word = e === 2 ? 'carré' : 'cube';
  return {
    prompt: `Écris le nombre entier qui complète : ${v} = …^${e}.`,
    answer: num(a),
    traps: traps(r(a), [
      [r(v, e), `Diviser par ${e} ne convient pas : on cherche un nombre répété dans un produit.`],
      [v * e, `Ici on cherche le nombre répété, plus petit que ${v}.`],
    ]),
    hint: `Cherche un nombre qui, écrit ${e} fois dans un produit, donne ${v}.`,
    steps: [
      `Repère l’exposant ${e} : on cherche un ${word}.`,
      `Essaie des nombres : ${product(a - 1, e)} = ${(a - 1) ** e}, c’est trop petit.`,
      `Vérifie le suivant : ${product(a, e)} = ${v}, donc le nombre est **${a}**.`,
    ],
    targetSeconds: 35,
  };
}

const BLOCKS = [
  { e: 3, text: (a: number) => `Une pile forme un cube : ${a} dés de long, ${a} de large, ${a} de haut.`, unit: 'dés' },
  {
    e: 3,
    text: (a: number) => `Une caisse contient ${a} rangées de ${a} savons sur ${a} étages.`,
    unit: 'savons',
  },
  {
    e: 2,
    text: (a: number) => `Une salle de spectacle a ${a} rangées de ${a} sièges.`,
    unit: 'sièges',
  },
  { e: 2, text: (a: number) => `Un potager carré a ${a} lignes de ${a} salades.`, unit: 'salades' },
  { e: 2, text: (a: number) => `Une grille de jeu a ${a} lignes de ${a} cases.`, unit: 'cases' },
] as const;

function notationContexte(rng: Rng): QuestionDraft {
  const b = rng.pick(BLOCKS);
  const a = b.e === 3 ? rng.pick([3, 4, 5, 10]) : rng.int(5, 12);
  const v = a ** b.e;
  const name = rng.pick(NAMES);
  return {
    prompt: `${b.text(a)} ${name} veut le nombre total de ${b.unit}. Calcule-le.`,
    answer: num(v),
    traps: traps(r(v), [
      [a * b.e, `${a} × ${b.e} ne compte pas tout : les rangées se multiplient entre elles.`],
      [a ** (b.e === 3 ? 2 : 3), `Vérifie le nombre de facteurs : il en faut ${b.e}, tous égaux à ${a}.`],
    ]),
    hint: 'Écris le total comme un produit de nombres égaux.',
    steps: [
      `Écris le produit des rangements : ${product(a, b.e)}.`,
      `Note-le avec un exposant : ${a}^${b.e}.`,
      `Calcule le total : **${v}** ${b.unit}.`,
    ],
    targetSeconds: 40,
  };
}

const notation = notion(
  'm5-puissances-notation',
  'Carré et cube : notation',
  'Découvrir la notion de puissance d’un nombre et sa notation dans le cas du carré et du cube. Connaitre le cube de 10. Savoir écrire un nombre sous la forme d’une puissance 2 ou 3',
  [
    'Une **puissance** est un produit répété : 5^3 = 5 × 5 × 5, et non 5 × 3.',
    'Le petit chiffre est l’**exposant** : 2 se lit « au carré », 3 se lit « au cube ».',
    'À connaître : 10^3 = 1 000.',
  ],
  [SENS_N04.repetitions],
  (rng, level) =>
    nth([notationEcrire, notationLire, notationCalculer, notationReconnaitre, notationContexte], level - 1)(rng),
  { mental: true },
);

/* ——— Carrés de 0 à 12 ——— */

const squareSteps = (a: number) => [
  `Écris le produit : ${a}^2 = ${a} × ${a}.`,
  'Utilise ta table de multiplication, sans multiplier par 2.',
  `Retiens le résultat : ${a}^2 = **${a * a}**.`,
];

function carresDecouvrir(rng: Rng): QuestionDraft {
  const a = rng.int(3, 9);
  return {
    prompt: `Choisis la valeur de ${a}^2.`,
    ...pick(
      rng,
      String(a * a),
      [
        { label: String(2 * a), why: `${2 * a} est le double de ${a}, pas son carré.` },
        { label: String(a + 2), why: `Le petit 2 ne s’ajoute pas : ${a}^2 = ${a} × ${a}.` },
      ],
      3,
    ),
    hint: 'Au carré veut dire : le nombre multiplié par lui-même.',
    steps: squareSteps(a),
    targetSeconds: 10,
  };
}

function carresAssocier(rng: Rng): QuestionDraft {
  const values = distinct(rng, 3, () => rng.int(2, 12));
  return {
    prompt: `Associe chaque carré à sa valeur : ${values.map((a) => `${a}^2`).join(', ')}.`,
    answer: match(
      rng,
      values.map((a) => [`${a}^2`, String(a * a)] as const),
    ),
    hint: 'Pour chaque carré, multiplie le nombre par lui-même.',
    steps: [
      'Écris chaque carré comme un produit de deux nombres égaux.',
      `Calcule-les : ${values.map((a) => `${a} × ${a} = ${a * a}`).join(' ; ')}.`,
      `Relie chaque carré à son résultat : **${values.map((a) => `${a}^2 = ${a * a}`).join(', ')}**.`,
    ],
    targetSeconds: 30,
  };
}

function carresCalculer(rng: Rng): QuestionDraft {
  const a = rng.int(0, 12);
  return {
    prompt: `Calcule ${a}^2.`,
    answer: num(a * a),
    traps: traps(r(a * a), [
      [2 * a, `${a}^2 = ${a} × ${a}, pas ${a} × 2.`],
      [a + 2, 'Le petit 2 compte les facteurs, il ne s’ajoute pas.'],
    ]),
    hint: 'Multiplie le nombre par lui-même.',
    steps: squareSteps(a),
    targetSeconds: 8,
  };
}

function carresRetrouver(rng: Rng): QuestionDraft {
  const a = rng.int(4, 12);
  const v = a * a;
  return {
    prompt: `Écris le nombre entier positif dont le carré est ${v}.`,
    answer: num(a),
    traps: traps(r(a), [
      [r(v, 2), 'La moitié ne convient pas : on cherche un nombre multiplié par lui-même.'],
      [v * v, `Tu as calculé le carré de ${v} : on cherche le chemin inverse.`],
    ]),
    hint: 'Récite les carrés connus jusqu’à trouver le bon.',
    steps: [
      `Cherche un nombre qui, multiplié par lui-même, donne ${v}.`,
      `Compare avec les carrés connus : ${a - 1}^2 = ${(a - 1) ** 2}, c’est trop petit.`,
      `Vérifie : ${a} × ${a} = ${v}, donc le nombre est **${a}**.`,
    ],
    targetSeconds: 20,
  };
}

const FRAMES = [
  { thing: 'Un tapis carré', edge: 'une frange' },
  { thing: 'Un potager carré', edge: 'une clôture' },
  { thing: 'Une affiche carrée', edge: 'un ruban' },
  { thing: 'Un bac à sable carré', edge: 'une bordure' },
] as const;

function carresContexte(rng: Rng): QuestionDraft {
  const f = rng.pick(FRAMES);
  const a = rng.int(3, 12);
  const area = a * a;
  const unit = f.thing.startsWith('Un potager') ? 'm' : 'dm';
  return {
    prompt: `${f.thing} a une aire de ${area} ${unit}². On pose ${f.edge} tout autour. Calcule sa longueur en ${unit}.`,
    answer: num(4 * a, unit),
    traps: traps(r(4 * a), [
      [a, 'C’est la longueur d’un seul côté : fais le tour complet.'],
      [r(area, 4), 'On ne partage pas l’aire en 4 : cherche d’abord le côté.'],
    ]),
    hint: 'Trouve d’abord le côté : quel nombre au carré donne l’aire ?',
    steps: [
      `Cherche le côté : ${a} × ${a} = ${area}, donc le côté mesure ${a} ${unit}.`,
      'Compte les 4 côtés du carré.',
      `Calcule le tour : 4 × ${a} = **${4 * a} ${unit}**.`,
    ],
    targetSeconds: 50,
  };
}

const carres = notion(
  'm5-carres',
  'Carrés de 0 à 12',
  'Connaitre les carrés des entiers de 0 à 12',
  [
    'Le carré d’un nombre, c’est ce nombre multiplié par lui-même : 7^2 = 7 × 7 = 49.',
    'À connaître de 0 à 12 : 0, 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144.',
  ],
  [SENS_N04.cote],
  (rng, level) =>
    nth([carresDecouvrir, carresAssocier, carresCalculer, carresRetrouver, carresContexte], level - 1)(rng),
  { mental: true },
);

/* ——— Calculs avec des puissances ——— */

const FIRST = 'La puissance ne porte que sur le nombre juste devant elle.';

function prioritesSimple(rng: Rng, level: 1 | 2): QuestionDraft {
  const a = rng.int(2, 9);
  const b = rng.int(3, 6);
  const op = level === 1 ? '+' : '×';
  const v = level === 1 ? a + b * b : a * b * b;
  const together = level === 1 ? (a + b) ** 2 : (a * b) ** 2;
  const doubled = level === 1 ? a + 2 * b : a * 2 * b;
  const other = level === 1 ? a * b * b : a + b * b;
  return {
    prompt: `Choisis la valeur de ${a} ${op} ${b}^2.`,
    ...pick(
      rng,
      String(v),
      [
        { label: String(together), why: FIRST },
        { label: String(doubled), why: `${b}^2 = ${b} × ${b}, pas ${b} × 2.` },
        { label: String(other), why: `Garde l’opération écrite devant ${b}^2 : « ${op} ».` },
      ],
      level === 1 ? 3 : 4,
    ),
    hint: 'Calcule le carré en premier, puis le reste.',
    steps: [
      `Calcule d’abord le carré : ${b}^2 = ${b * b}.`,
      `Remplace dans le calcul : ${a} ${op} ${b * b}.`,
      `Termine : **${v}**.`,
    ],
    targetSeconds: 20,
  };
}

function prioritesProduire(rng: Rng): QuestionDraft {
  const a = rng.int(2, 5);
  const b = rng.int(2, 7);
  const c = rng.int(1, 7);
  const v = a * b * b - c;
  return {
    prompt: `Calcule ${a} × ${b}^2 − ${c}.`,
    answer: num(v),
    traps: traps(r(v), [
      [(a * b) ** 2 - c, FIRST],
      [a * 2 * b - c, `${b}^2 = ${b} × ${b}, pas ${b} × 2.`],
    ]),
    hint: 'Ordre : la puissance, puis la multiplication, puis la soustraction.',
    steps: [
      `Calcule d’abord la puissance : ${b}^2 = ${b * b}.`,
      `Multiplie ensuite : ${a} × ${b * b} = ${a * b * b}.`,
      `Soustrais à la fin : ${a * b * b} − ${c} = **${v}**.`,
    ],
    targetSeconds: 30,
  };
}

function prioritesPieges(rng: Rng): QuestionDraft {
  const a = rng.int(2, 5);
  const b = rng.int(1, 4);
  const c = rng.int(2, 9);
  if (rng.next() < 0.5) {
    const v = (a + b) ** 2 - c;
    return {
      prompt: `Calcule (${a} + ${b})^2 − ${c}.`,
      answer: num(v),
      traps: traps(r(v), [
        [a * a + b * b - c, 'Le carré porte sur toute la parenthèse : calcule la somme d’abord.'],
        [(a + b) * 2 - c, 'Au carré veut dire multiplié par lui-même, pas par 2.'],
      ]),
      hint: 'La parenthèse passe avant la puissance.',
      steps: [
        `Calcule la parenthèse : ${a} + ${b} = ${a + b}.`,
        `Mets le résultat au carré : ${a + b}^2 = ${(a + b) ** 2}.`,
        `Soustrais : ${(a + b) ** 2} − ${c} = **${v}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const v = a ** 3 + c * b * b;
  return {
    prompt: `Calcule ${a}^3 + ${c} × ${b}^2.`,
    answer: num(v),
    traps: traps(r(v), [
      [(a ** 3 + c) * b * b, 'La multiplication passe avant l’addition.'],
      [a * 3 + c * b * 2, 'Une puissance est un produit répété, pas un produit par l’exposant.'],
    ]),
    hint: 'Calcule chaque puissance avant tout le reste.',
    steps: [
      `Calcule les puissances : ${a}^3 = ${a ** 3} et ${b}^2 = ${b * b}.`,
      `Multiplie : ${c} × ${b * b} = ${c * b * b}.`,
      `Additionne : ${a ** 3} + ${c * b * b} = **${v}**.`,
    ],
    targetSeconds: 45,
  };
}

const LITERAL_POWERS = [
  {
    letter: 'c',
    exp: 2,
    text: (k: number) => `Pour carreler ${k} balcons carrés de côté c mètres, l’aire en m² est ${k}c^2.`,
    ask: 'l’aire totale en m²',
  },
  {
    letter: 'a',
    exp: 3,
    text: (k: number) => `${k} boîtes cubiques d’arête a dm ont un volume total de ${k}a^3 dm³.`,
    ask: 'ce volume en dm³',
  },
  {
    letter: 'n',
    exp: 2,
    text: (k: number) => `Un jeu distribue ${k}n^2 jetons quand il y a n joueurs.`,
    ask: 'le nombre de jetons',
  },
] as const;

function prioritesContexte(rng: Rng): QuestionDraft {
  const m = rng.pick(LITERAL_POWERS);
  const k = rng.int(2, 6);
  const x = rng.int(2, m.exp === 3 ? 5 : 8);
  const v = k * x ** m.exp;
  return {
    prompt: `${m.text(k)} Calcule ${m.ask} quand ${m.letter} = ${x}.`,
    answer: num(v),
    traps: traps(r(v), [
      [(k * x) ** m.exp, `La puissance porte sur ${m.letter} seulement, pas sur ${k}${m.letter}.`],
      [k * m.exp * x, `${m.letter}^${m.exp} est un produit répété, pas ${m.exp} × ${m.letter}.`],
    ]),
    hint: `Remplace ${m.letter} par son nombre, puis calcule la puissance en premier.`,
    steps: [
      `Remplace ${m.letter} par ${x} : ${k} × ${x}^${m.exp}.`,
      `Calcule la puissance : ${x}^${m.exp} = ${x ** m.exp}.`,
      `Multiplie : ${k} × ${x ** m.exp} = **${v}**.`,
    ],
    targetSeconds: 60,
  };
}

const expressionsPuissances = notion(
  'm5-puissances-expressions',
  'Calculs avec des puissances',
  'Calculer la valeur numérique d’expressions contenant des puissances simples, additions, soustractions et produits. Calculer la valeur d’une expression littérale contenant une puissance simple',
  [
    'Calcule les parenthèses, puis les puissances, puis les produits, enfin les sommes.',
    'Exemple : 2 × 5^2 = 2 × 25 = 50.',
  ],
  [SENS_N04.grandsNombres],
  (rng, level) => {
    if (level <= 2) return prioritesSimple(rng, level as 1 | 2);
    if (level === 3) return prioritesProduire(rng);
    return level === 4 ? prioritesPieges(rng) : prioritesContexte(rng);
  },
  { mental: true, advice: 'brouillon' },
);

export const puissances: Chapter = {
  id: 'm5-puissances',
  subject: 'maths',
  grade: '5e',
  domain: 'nombres',
  title: 'Puissances',
  skills: [notation, carres, expressionsPuissances],
};
