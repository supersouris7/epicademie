import { distinct, fraction, num, traps } from '../../build.ts';
import { add, cmp, dec, div, fmt, mul, r, rawFrac, sub } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { DECIMAUX, FRACTIONS } from '../sens-faits.ts';
import { NAMES } from '../kit.ts';
import { sens } from './audit.ts';
import { nth, orderOf, skill } from './relatifsOutils.ts';
import { pickChoice, type Candidate, type Frac } from './fractionsOutils.ts';

/* Écriture décimale, quotient et droite graduée. */

/* ——— Fractions et écriture décimale ——— */

/** Fractions simples citées par le programme. */
const SIMPLE: readonly Frac[] = [
  [1, 2],
  [1, 4],
  [3, 4],
  [3, 2],
  [4, 2],
  [5, 2],
  [1, 10],
  [100, 100],
  [7, 1],
];
/** Autres fractions à écriture décimale courte. */
const MORE: readonly Frac[] = [...SIMPLE, [1, 5], [2, 5], [3, 5], [6, 5], [7, 10], [13, 10], [9, 4], [7, 2]];

const bar = (n: number, d: number) => `Lis la barre comme une division : ${rawFrac(n, d)}, c’est ${n} ÷ ${d}.`;

function decimales12(rng: Rng, level: 1 | 2): QuestionDraft {
  const [n, d] = rng.pick(level === 1 ? SIMPLE : MORE.filter(([a, b]) => b !== 1 && a !== b));
  const v = r(n, d);
  if (level === 1) {
    const glued = dec(Number(`${n}${d}`), String(d).length);
    return {
      prompt: `Choisis l’écriture décimale de ${rawFrac(n, d)}.`,
      ...pickChoice(
        rng,
        fmt(v),
        v,
        [
          [fmt(glued), glued, `La barre n’est pas une virgule : calcule ${n} ÷ ${d}.`],
          [fmt(mul(v, r(10))), mul(v, r(10)), 'C’est 10 fois trop grand.'],
          [fmt(div(v, r(10))), div(v, r(10)), 'C’est 10 fois trop petit.'],
          [fmt(add(v, r(1))), add(v, r(1)), 'Il y a une unité de trop.'],
        ],
        3,
      ),
      hint: 'La barre de fraction veut dire « divisé par ».',
      steps: [
        bar(n, d),
        d === 1 ? 'Garde le même nombre : diviser par 1 ne change rien.' : `Partage ${n} en ${d} parts égales.`,
        `Choisis le résultat : **${fmt(v)}**.`,
      ],
      targetSeconds: 15,
    };
  }
  const correct = rawFrac(n, d);
  const flipped = r(d, n);
  const tenth = div(v, r(10));
  return {
    prompt: `Choisis la fraction égale à ${fmt(v)}.`,
    ...pickChoice(
      rng,
      correct,
      v,
      [
        [rawFrac(d, n), flipped, `${rawFrac(d, n)}, c’est ${d} ÷ ${n} : les deux nombres sont inversés.`],
        [rawFrac(n, d * 10), tenth, `${rawFrac(n, d * 10)} est 10 fois plus petit.`],
        [rawFrac(n * 10, d), mul(v, r(10)), `${rawFrac(n * 10, d)} est 10 fois plus grand.`],
        [rawFrac(n + d, d), add(v, r(1)), `${rawFrac(n + d, d)} a une unité de trop.`],
        [rawFrac(n, d + 1), r(n, d + 1), `Calcule ${n} ÷ ${d + 1} : tu ne trouves pas ${fmt(v)}.`],
      ],
      4,
    ),
    hint: 'Teste chaque fraction : divise le haut par le bas.',
    steps: [
      'Divise le nombre du haut par celui du bas, pour chaque fraction.',
      `Calcule par exemple ${n} ÷ ${d} = ${fmt(v)}.`,
      `Choisis la fraction : **${correct}**.`,
    ],
    targetSeconds: 25,
  };
}

function decimales3(rng: Rng): QuestionDraft {
  const [n, d] = rng.pick(MORE);
  const v = r(n, d);
  return {
    prompt: `Écris ${rawFrac(n, d)} sous forme décimale.`,
    answer: num(v),
    traps: traps(v, [
      [dec(Number(`${n}${d}`), String(d).length), `La barre n’est pas une virgule : calcule ${n} ÷ ${d}.`],
      [r(d, n), `C’est ${n} ÷ ${d}, pas ${d} ÷ ${n}.`],
    ]),
    hint: 'La barre de fraction veut dire « divisé par ».',
    steps: [bar(n, d), `Calcule la division de ${n} par ${d}.`, `Écris le résultat : **${fmt(v)}**.`],
    targetSeconds: 15,
  };
}

function decimales4(rng: Rng): QuestionDraft {
  const [a, d] = rng.pick([
    [1, 2],
    [1, 4],
    [3, 4],
    [1, 5],
    [2, 5],
    [3, 5],
    [4, 5],
    [3, 10],
    [7, 10],
  ] as const);
  const whole = rng.int(1, 3);
  const v = add(r(whole), r(a, d));
  const kind = rng.pick(['somme', 'pourcent', 'fraction'] as const);
  if (kind === 'somme') {
    return {
      prompt: `Écris ${whole} + ${rawFrac(a, d)} sous forme décimale.`,
      answer: num(v),
      traps: traps(v, [
        [r(whole + a, d), `Calcule d’abord ${rawFrac(a, d)}, puis ajoute ${whole}.`],
        [r(a, d), `N’oublie pas la partie entière ${whole}.`],
      ]),
      hint: 'Transforme d’abord la fraction en nombre à virgule.',
      steps: [bar(a, d), `Calcule : ${a} ÷ ${d} = ${fmt(r(a, d))}.`, `Ajoute ${whole} : **${fmt(v)}**.`],
      targetSeconds: 25,
    };
  }
  const percent = mul(v, r(100));
  if (kind === 'pourcent') {
    return {
      prompt: `Complète : ${fmt(v)} = … % (écris seulement le nombre).`,
      answer: num(percent),
      traps: traps(percent, [
        [v, 'Un pourcentage compte des centièmes : il y en a 100 dans 1 unité.'],
        [mul(v, r(10)), 'C’est le nombre de dixièmes. Compte les centièmes.'],
      ]),
      hint: 'Un pourcentage compte des centièmes.',
      steps: [
        'Pense : 1 unité = 100 centièmes = 100 %.',
        `Multiplie : ${fmt(v)} × 100 = ${fmt(percent)}.`,
        `Écris le nombre : **${fmt(percent)}**.`,
      ],
      targetSeconds: 25,
    };
  }
  return {
    prompt: `Écris ${fmt(percent)} % sous forme de fraction.`,
    answer: fraction(v),
    traps: traps(v, [
      [percent, `Le signe % veut dire « sur 100 » : mets 100 en bas.`],
      [div(v, r(10)), 'Vérifie le nombre du bas : un pourcentage se compte sur 100.'],
    ]),
    hint: 'Le signe % veut dire « sur 100 ».',
    steps: [
      'Lis le signe % comme « centièmes ».',
      `Mets ${fmt(percent)} en haut et 100 en bas.`,
      `Écris : **${rawFrac(percent.n, 100)}** (ou une fraction égale).`,
    ],
    targetSeconds: 25,
  };
}

const GAUGES = [
  ['Quatre batteries identiques sont chargées ainsi.', 'la moins chargée à la plus chargée'],
  ['Quatre gourdes identiques sont remplies ainsi.', 'la moins remplie à la plus remplie'],
  ['Quatre élèves ont fait une part du même trajet.', 'la plus petite part à la plus grande'],
  ['Quatre puzzles identiques sont terminés en partie.', 'celui qui est le moins avancé à celui qui l’est le plus'],
] as const;

function decimales5(rng: Rng): QuestionDraft {
  const [story, direction] = rng.pick(GAUGES);
  const pool = distinct(rng, 4, () => rng.int(2, 19), String).sort((a, b) => a - b);
  // Quatre valeurs en vingtièmes, chacune sous une écriture différente.
  const forms = rng.shuffle(['fraction', 'decimal', 'pourcent', 'fraction'] as const);
  const sorted = pool.map((k, i) => {
    const v = r(k, 20);
    const form = nth(forms, i);
    if (form === 'decimal') return fmt(v);
    if (form === 'pourcent') return `${k * 5} %`;
    return rawFrac(v.n, v.d);
  });
  const answer = orderOf(rng, sorted);
  return {
    prompt: `${story} Range ${answer.items.join(' ; ')}, de ${direction}.`,
    answer,
    hint: 'Écris les quatre valeurs de la même façon avant de ranger.',
    steps: [
      'Transforme chaque valeur en nombre à virgule.',
      `Lis les résultats : ${sorted.map((s, i) => `${s} → ${fmt(r(nth(pool, i), 20))}`).join(' ; ')}.`,
      `Range du plus petit au plus grand : **${sorted.join(' < ')}**.`,
    ],
    targetSeconds: 60,
  };
}

export const decimales = skill(
  'm5-fractions-decimales',
  'Fractions et écriture décimale',
  'Entretenir l’écriture décimale des fractions simples. Écrire un même nombre sous de multiples formes',
  [
    'La barre d’une **fraction** est une division : {3/4} = 3 ÷ 4 = 0,75.',
    'Un même nombre a plusieurs écritures : 1,2 = {12/10} = 1 + {1/5} = 120 %.',
  ],
  DECIMAUX.codage,
  (rng, level) => {
    if (level <= 2) return decimales12(rng, level as 1 | 2);
    if (level === 3) return decimales3(rng);
    if (level === 4) return decimales4(rng);
    return decimales5(rng);
  },
  { mental: true },
);

/* ——— La fraction comme quotient ——— */

/** a (diviseur, 2 à 9) et b non multiple de a. */
function quotientPair(rng: Rng): [number, number] {
  const a = rng.int(2, 9);
  let b = rng.int(2, 14);
  while (b % a === 0) b = rng.int(2, 14);
  return [a, b];
}

function quotient12(rng: Rng, level: 1 | 2): QuestionDraft {
  const [a, b] = quotientPair(rng);
  const q = r(b, a);
  if (level === 2 && rng.next() < 0.5) {
    return {
      prompt: `Choisis le résultat de ${a} × ${rawFrac(b, a)}.`,
      ...pickChoice(
        rng,
        String(b),
        r(b),
        [
          [String(a * b), r(a * b), `Ne multiplie pas ${a} par ${b} : ${rawFrac(b, a)} est déjà divisé par ${a}.`],
          [String(a), r(a), `${a} est le nombre de fois. On retrouve le nombre du haut.`],
          [rawFrac(b, a * a), r(b, a * a), `Ici, on a divisé encore par ${a} au lieu de multiplier.`],
          [rawFrac(b, a), q, `${rawFrac(b, a)} doit encore être pris ${a} fois.`],
          [String(a + b), r(a + b), 'C’est une multiplication, pas une addition.'],
        ],
        4,
      ),
      hint: `Rappelle-toi ce que veut dire ${rawFrac(b, a)}.`,
      steps: [
        `Lis ${rawFrac(b, a)} : c’est le nombre qui, multiplié par ${a}, donne ${b}.`,
        `Multiplie-le par ${a}, comme demandé.`,
        `Choisis le résultat : **${b}**.`,
      ],
      targetSeconds: 15,
    };
  }
  const correct = rawFrac(b, a);
  return {
    prompt: `Choisis le nombre qui complète : ${a} × … = ${b}`,
    ...pickChoice(
      rng,
      correct,
      q,
      (
        [
          [rawFrac(a, b), r(a, b), `${rawFrac(a, b)}, c’est ${a} ÷ ${b} : tu as inversé.`],
          [String(a * b), r(a * b), `Vérifie : ${a} fois ce nombre dépasse ${b}.`],
          [String(b - a), r(b - a), 'C’est une multiplication à trou, pas une addition.'],
          [rawFrac(1, a), r(1, a), `${a} × ${rawFrac(1, a)} donne 1, pas ${b}.`],
          [String(a + b), r(a + b), `Vérifie en multipliant par ${a}.`],
          [rawFrac(b, a + 1), r(b, a + 1), `Vérifie : ${a} fois ce nombre ne donne pas ${b}.`],
        ] satisfies Candidate[]
      ).filter(([, v]) => v.n > 0),
      level === 1 ? 3 : 4,
    ),
    hint: `Pour défaire « fois ${a} », quelle opération faut-il ?`,
    steps: [
      `Cherche le nombre qui, multiplié par ${a}, donne ${b}.`,
      `Divise ${b} par ${a} : ce nombre s’écrit en fraction.`,
      `Choisis **${correct}**.`,
    ],
    targetSeconds: 15,
  };
}

function quotient3(rng: Rng): QuestionDraft {
  const [a, b] = quotientPair(rng);
  const v = r(b, a);
  return {
    prompt: `Complète : ${a} × … = ${b}`,
    answer: fraction(v),
    traps: traps(v, [
      [r(a, b), `C’est ${b} ÷ ${a}, pas ${a} ÷ ${b}.`],
      [r(b - a), 'C’est une multiplication à trou, pas une addition.'],
      [r(a * b), `Ne multiplie pas : cherche ce qui, pris ${a} fois, donne ${b}.`],
    ]),
    hint: `Pour défaire « fois ${a} », quelle opération faut-il ?`,
    steps: [
      `Cherche le nombre qui, multiplié par ${a}, donne ${b}.`,
      `Écris la division ${b} ÷ ${a} : mets ${b} en haut et ${a} en bas.`,
      `Écris : **${rawFrac(b, a)}**.`,
    ],
    targetSeconds: 20,
  };
}

function quotient4(rng: Rng): QuestionDraft {
  const [a, b] = quotientPair(rng);
  const kind = rng.pick(['facteur', 'haut', 'bas'] as const);
  if (kind === 'facteur') {
    return {
      prompt: `Complète : … × ${rawFrac(b, a)} = ${b}`,
      answer: num(a),
      traps: traps(r(a), [
        [r(b), `${b} fois ${rawFrac(b, a)} ne redonne pas ${b}.`],
        [r(a * b), `Le nombre cherché est celui qui « annule » le bas de la fraction.`],
      ]),
      hint: 'Regarde le nombre du bas de la fraction.',
      steps: [
        `Lis ${rawFrac(b, a)} : c’est ${b} divisé par ${a}.`,
        `Multiplie par ${a} pour annuler la division.`,
        `Écris : **${a}**.`,
      ],
      targetSeconds: 20,
    };
  }
  const top = kind === 'haut';
  return {
    prompt: top ? `Complète : ${a} × {…/${a}} = ${b}` : `Complète : ${a} × {${b}/…} = ${b}`,
    answer: num(top ? b : a),
    traps: traps(r(top ? b : a), [
      [r(top ? a : b), 'Tu as échangé le haut et le bas de la fraction.'],
      [r(a * b), 'Ne multiplie pas les deux nombres entre eux.'],
    ]),
    hint: `Une fraction multipliée par son nombre du bas redonne quel nombre ?`,
    steps: [
      'Rappelle-toi : le bas, multiplié par la fraction, redonne le haut.',
      `Compare avec l’égalité : on multiplie par ${a} et on obtient ${b}.`,
      `Écris le nombre qui manque : **${top ? b : a}**.`,
    ],
    targetSeconds: 25,
  };
}

const SHARES = [
  ['un ruban de', 'm', 'morceaux de même longueur', 'la longueur d’un morceau, en mètres'],
  ['une corde de', 'm', 'morceaux de même longueur', 'la longueur d’un morceau, en mètres'],
  ['un bidon de', 'L de jus', 'bouteilles, à parts égales', 'la quantité par bouteille, en litres'],
  ['un sac de', 'kg de terre', 'pots, à parts égales', 'la masse par pot, en kilogrammes'],
] as const;

function quotient5(rng: Rng): QuestionDraft {
  const a = rng.pick([3, 6, 7, 9]);
  let b = rng.int(2, 20);
  while (b % a === 0) b = rng.int(2, 20);
  const [thing, unit, parts, what] = rng.pick(SHARES);
  const name = rng.pick(NAMES);
  const v = r(b, a);
  return {
    prompt: `${name} partage ${thing} ${b} ${unit} en ${a} ${parts}. Écris en fraction ${what}.`,
    answer: fraction(v),
    traps: traps(v, [
      [r(a, b), `On partage ${b} en ${a} : c’est ${b} ÷ ${a}.`],
      [r(b - a), 'Partager, c’est diviser, pas soustraire.'],
    ]),
    hint: 'Quelle opération correspond à un partage en parts égales ?',
    steps: [
      `Repère la quantité à partager (${b}) et le nombre de parts (${a}).`,
      `Écris la division : ${b} ÷ ${a}.`,
      `Garde la fraction exacte : **${rawFrac(b, a)}**.`,
    ],
    targetSeconds: 40,
  };
}

export const quotient = skill(
  'm5-fractions-quotient',
  'La fraction comme quotient',
  'Faire vivre la notion de nombre quotient en complétant des multiplications à trou : 3 × … = 7 puis 3 × 7/3 = …',
  ['Le **nombre quotient** {7/3} est le résultat de 7 ÷ 3.', 'Multiplié par 3, il redonne 7 : 3 × {7/3} = 7.'],
  sens(
    'savais-tu',
    'Une fraction est aussi un quotient : elle donne le résultat exact d’une division.',
    'une fraction est le quotient de deux entiers (numérateur et dénominateur), qui peut être vu comme un nombre',
  ),
  (rng, level) => {
    if (level <= 2) return quotient12(rng, level as 1 | 2);
    if (level === 3) return quotient3(rng);
    if (level === 4) return quotient4(rng);
    return quotient5(rng);
  },
  { mental: true },
);

/* ——— Droite graduée ——— */

function line(min: number, max: number, d: number, points: readonly { name: string; at: number }[], labels?: number[]) {
  return {
    kind: 'numberLine' as const,
    min,
    max,
    subdivisions: d,
    labels: labels ?? Array.from({ length: max - min + 1 }, (_, i) => min + i),
    points,
  };
}

/** Numérateur non entier entre min·d et max·d. */
function between(rng: Rng, min: number, max: number, d: number): number {
  let n = rng.int(min * d + 1, max * d - 1);
  while (n % d === 0) n = rng.int(min * d + 1, max * d - 1);
  return n;
}

const readSteps = (n: number, d: number) => [
  `Compte les cases entre 0 et 1 : il y en a ${d}, donc une case vaut ${rawFrac(1, d)}.`,
  `Compte les cases de 0 jusqu’au point A : il y en a ${n}.`,
];

const DROITE_HINT = 'Compte les cases (pas les traits) entre deux entiers voisins.';

function droite1(rng: Rng): QuestionDraft {
  const d = rng.pick([2, 4]);
  const n = between(rng, 0, 3, d);
  const v = r(n, d);
  return {
    prompt: 'Choisis l’**abscisse** du point A.',
    figure: line(0, 3, d, [{ name: 'A', at: n / d }]),
    ...pickChoice(
      rng,
      rawFrac(n, d),
      v,
      [
        [rawFrac(n, 10), r(n, 10), `Ici une case ne vaut pas ${rawFrac(1, 10)}.`],
        [String(n), r(n), 'Tu as compté les cases, mais chaque case est plus petite que 1.'],
        [rawFrac(d, n), r(d, n), 'Le haut compte les cases, le bas leur nombre par unité.'],
        [rawFrac(n + 1, d), r(n + 1, d), 'Recompte à partir de zéro : tu as une case de trop.'],
      ],
      3,
    ),
    hint: DROITE_HINT,
    steps: [...readSteps(n, d), `Choisis **${rawFrac(n, d)}**.`],
    targetSeconds: 20,
  };
}

function droite2(rng: Rng): QuestionDraft {
  const d = rng.pick([3, 4, 5]);
  const spots = distinct(rng, 4, () => between(rng, 0, 3, d), String).sort((a, b) => a - b);
  const names = ['A', 'B', 'C', 'D'];
  const target = rng.int(0, 3);
  const n = nth(spots, target);
  const correct = nth(names, target);
  return {
    prompt: `Choisis le point d’**abscisse** ${rawFrac(n, d)}.`,
    figure: line(
      0,
      3,
      d,
      spots.map((s, i) => ({ name: nth(names, i), at: s / d })),
    ),
    answer: { kind: 'choice', options: names, correct: target },
    traps: names.flatMap((_, i) =>
      i === target
        ? []
        : [{ option: i, why: `Ce point est à ${rawFrac(nth(spots, i), d)} : compte les cases depuis 0.` }],
    ),
    hint: DROITE_HINT,
    steps: [
      `Compte les cases entre 0 et 1 : une case vaut ${rawFrac(1, d)}.`,
      `Pars de 0 et compte ${n} case${n > 1 ? 's' : ''}.`,
      `Choisis le point **${correct}**.`,
    ],
    targetSeconds: 25,
  };
}

/** Niveau 3 : lire depuis 0 ; niveau 4 : la droite commence à un autre entier. */
function droite34(rng: Rng, level: 3 | 4): QuestionDraft {
  const d = level === 3 ? rng.pick([2, 3, 4, 10]) : rng.pick([3, 4, 6, 10]);
  const min = level === 3 ? 0 : rng.int(2, 6);
  const n = between(rng, min, min + 2, d);
  const v = r(n, d);
  const rest = n - min * d;
  return {
    prompt:
      level === 3
        ? 'Écris en fraction l’**abscisse** du point A.'
        : `La droite commence à ${min}. Écris en fraction l’**abscisse** du point A.`,
    figure: line(min, min + 2, d, [{ name: 'A', at: n / d }]),
    answer: fraction(v),
    traps: traps(v, [
      [r(n, d + 1), `L’unité est partagée en ${d} cases : compte les cases, pas les traits.`],
      level === 3
        ? [r(n, d === 10 ? 100 : 10), `Une case vaut ${rawFrac(1, d)}.`]
        : [r(rest, d), `La droite commence à ${min}, pas à 0 : ajoute ${min}.`],
    ]),
    hint: DROITE_HINT,
    steps:
      level === 3
        ? [...readSteps(n, d), `Écris **${rawFrac(n, d)}**.`]
        : [
            `Compte les cases entre ${min} et ${min + 1} : une case vaut ${rawFrac(1, d)}.`,
            `Compte les cases entre ${min} et A : il y en a ${rest}.`,
            `Écris ${min} avec ${d} en bas : ${min} = ${rawFrac(min * d, d)}.`,
            `Ajoute : ${rawFrac(min * d, d)} + ${rawFrac(rest, d)} = **${rawFrac(n, d)}**.`,
          ],
    targetSeconds: level === 3 ? 20 : 35,
  };
}

const TRACKS = [
  ['La droite montre une piste, en kilomètres. Lina est en A et Hugo en B.', 'la distance entre eux, en km'],
  ['La droite montre un chemin, en kilomètres. La gare est en A, le stade en B.', 'la distance entre les deux, en km'],
  ['La droite montre une planche, en mètres. On la coupe en A et en B.', 'la longueur entre les coupes, en m'],
] as const;

function droite5(rng: Rng): QuestionDraft {
  const d = rng.pick([3, 4, 5, 6, 10]);
  let a = 0;
  let b = 0;
  while (b - a < 2 || (b - a) % d === 0) {
    a = between(rng, 0, 3, d);
    b = between(rng, 0, 3, d);
  }
  const [story, what] = rng.pick(TRACKS);
  const v = sub(r(b, d), r(a, d));
  return {
    prompt: `${story} Écris en fraction ${what}.`,
    figure: line(0, 3, d, [
      { name: 'A', at: a / d },
      { name: 'B', at: b / d },
    ]),
    answer: fraction(v),
    traps: traps(v, [
      [r(b, d), 'C’est l’abscisse de B. La distance part de A.'],
      [r(b - a, 10 === d ? 100 : 10), `Une case vaut ${rawFrac(1, d)}.`],
      ...(cmp(r(a + b, d), v) === 0 ? [] : [[r(a + b, d), 'Une distance se trouve en comptant de A à B.'] as const]),
    ]),
    hint: 'Compte les cases de A jusqu’à B, puis cherche la valeur d’une case.',
    steps: [
      `Compte les cases entre 0 et 1 : une case vaut ${rawFrac(1, d)}.`,
      `Compte les cases de A jusqu’à B : il y en a ${b - a}.`,
      `Écris la distance : **${rawFrac(b - a, d)}**.`,
    ],
    targetSeconds: 50,
  };
}

export const droite = skill(
  'm5-fractions-droite',
  'Fractions sur une droite graduée',
  'Lire l’abscisse d’un point sur une droite graduée en tiers, en quarts, en moitiés, en dixièmes',
  [
    'L’**abscisse** d’un point est le nombre qui le repère sur la droite.',
    'Compte les cases entre 0 et 1, pas les traits : avec 3 cases, une case vaut {1/3}.',
  ],
  FRACTIONS.nombre,
  (rng, level) => {
    if (level === 1) return droite1(rng);
    if (level === 2) return droite2(rng);
    if (level <= 4) return droite34(rng, level as 3 | 4);
    return droite5(rng);
  },
);
