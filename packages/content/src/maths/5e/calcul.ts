import { num, traps } from '../../build.ts';
import { add, dec, fmt, mul, r, sub, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Chapter, QuestionDraft } from '../../types.ts';
import { NAMES } from '../kit.ts';
import { notion, SENS } from './n01.ts';

/** Nombre de chiffres après la virgule d'un décimal. */
const decimals = (x: Rational) => fmt(x).split(',')[1]?.length ?? 0;
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

/* ——— Tables ——— */

/** Chemin de calcul « à partir d'un résultat facile » pour retrouver a × b : indice et deux bulles. */
function tableTrick(a: number, b: number): { hint: string; steps: [string, string] } {
  const [big, small] = a >= b ? [a, b] : [b, a];
  if (big === 10 || small === 10) {
    const o = small === 10 ? big : small;
    return {
      hint: 'Pense en dizaines : chaque unité devient une dizaine.',
      steps: [`Pense à ${o} paquets de 10.`, `Compte les dizaines : il y en a ${o}.`],
    };
  }
  if (big === 9 || small === 9) {
    const o = big === 9 ? small : big;
    return {
      hint: `Calcule d’abord ${o} × 10, puis enlève une fois ${o}.`,
      steps: [`Calcule d’abord ${o} × 10 = ${o * 10}.`, `Enlève une fois ${o} : ${o * 10} − ${o} = ${o * 9}.`],
    };
  }
  const part = big > 10 ? 10 : 5;
  if (big > 5) {
    const rest = big - part;
    return {
      hint: `Découpe ${big} en ${part} + ${rest}, puis multiplie chaque morceau par ${small}.`,
      steps: [
        `Décompose ${big} en ${part} + ${rest}.`,
        `Calcule ${small} × ${part} = ${small * part}, puis ajoute ${small} × ${rest} = ${small * rest}.`,
      ],
    };
  }
  return {
    hint: `Compte de ${small} en ${small}, ${big} fois.`,
    steps: [
      `Pars de ${small}.`,
      `Compte de ${small} en ${small} : ${Array.from({ length: big }, (_, i) => small * (i + 1)).join(', ')}.`,
    ],
  };
}

/** Situations du niveau 5 : deux produits à combiner. */
function tablesProblem(rng: Rng): QuestionDraft {
  const name = rng.pick(NAMES);
  const [a, c] = [rng.int(6, 9), rng.int(3, 9)];
  const [b, d] = [rng.int(4, 9), rng.int(3, 6)];
  const form = rng.int(0, 2);
  const first = a * b;
  const second = c * d;
  const value = form === 2 ? first - second : first + second;
  const prompt =
    form === 0
      ? `${name} range ${a} boîtes de ${b} craies et ${c} boîtes de ${d} craies. Calcule le nombre total de craies.`
      : form === 1
        ? `Une salle a ${a} rangées de ${b} chaises et ${c} rangées de ${d} chaises. Calcule le nombre de places.`
        : `${name} a ${a} sachets de ${b} billes, et son voisin ${c} sachets de ${d} billes. Calcule combien de billes ${name} a de plus.`;
  if (form === 2 && value <= 0) return tablesProblem(rng);
  const op = form === 2 ? '−' : '+';
  return {
    prompt,
    answer: num(value),
    traps: traps(r(value), [
      [first, `Tu n’as compté que ${a} × ${b} : il y a un second groupe.`],
      [
        form === 2 ? first + second : a + b + c + d,
        form === 2 ? 'La question demande un écart, pas un total.' : 'Chaque groupe est un produit, pas une somme.',
      ],
    ]),
    hint: 'Calcule chaque groupe avec ta table, puis combine les deux résultats.',
    steps: [
      `Calcule le premier groupe : ${a} × ${b} = ${first}.`,
      `Calcule le second groupe : ${c} × ${d} = ${second}.`,
      `Effectue ${first} ${op} ${second} = **${value}**.`,
    ],
    targetSeconds: 35,
  };
}

const tables = notion(
  'm5-tables',
  'Tables de multiplication',
  'Entretenir la connaissance et l’utilisation des tables de multiplication',
  [
    'Retourne la multiplication si c’est plus facile : 7 × 8 = 8 × 7.',
    'Si tu bloques, pars d’un résultat connu : 9 × 7 = 10 × 7 − 7 = 63.',
  ],
  [SENS.memoire],
  (rng, level) => {
    if (level === 5) return tablesProblem(rng);
    const pool = level === 1 ? [2, 3, 4, 5, 10] : level === 2 ? [6, 7, 8, 9] : [6, 7, 8, 9, 11, 12];
    const a = rng.pick(pool);
    const b = rng.int(level === 1 ? 2 : 3, level >= 3 ? 12 : 10);
    const p = a * b;
    if (level === 4 || (level === 3 && rng.next() < 0.5)) {
      const divide = level === 4 && rng.next() < 0.5;
      return {
        prompt: divide
          ? `Calcule ${p} ÷ ${a}.`
          : level === 4
            ? `Complète : … × ${a} = ${p}`
            : `Complète : ${a} × … = ${p}`,
        answer: num(b),
        traps: traps(r(b), [
          [p - a, `Tu as soustrait ${a} à ${p}. Il faut chercher dans la table de ${a}.`],
          [b + 1, `${a} × ${b + 1} = ${a * (b + 1)} : c’est une ligne trop loin.`],
          [b - 1, `${a} × ${b - 1} = ${a * (b - 1)} : c’est une ligne trop tôt.`],
        ]),
        hint: `Cherche ${p} dans la table de ${a}.`,
        steps: [
          `Cherche combien de fois ${a} donne ${p}.`,
          `Pars d’un repère : ${a} × 5 = ${a * 5}, puis avance ou recule de ${a} en ${a}.`,
          `Vérifie : ${a} × ${b} = ${p}. Écris **${b}**.`,
        ],
        targetSeconds: level === 4 ? 10 : 8,
      };
    }
    const trick = tableTrick(a, b);
    return {
      prompt: `Calcule ${a} × ${b}.`,
      answer: num(p),
      traps: traps(r(p), [
        [a + b, `Tu as additionné ${a} et ${b} au lieu de les multiplier.`],
        [a * (b - 1), `${a} × ${b - 1} = ${a * (b - 1)} : c’est une ligne trop tôt dans la table.`],
        [a * (b + 1), `${a} × ${b + 1} = ${a * (b + 1)} : c’est une ligne trop loin dans la table.`],
      ]),
      hint: trick.hint,
      steps: [...trick.steps, `Écris le résultat : ${a} × ${b} = **${p}**.`],
      targetSeconds: 6,
    };
  },
  { mental: true },
);

/* ——— Division euclidienne ——— */

const PACKS = [
  { things: 'œufs', box: 'boîtes', full: 'complètes', one: 'une boîte' },
  { things: 'photos', box: 'pages', full: 'complètes', one: 'une page' },
  { things: 'joueurs', box: 'équipes', full: 'complètes', one: 'une équipe' },
  { things: 'biscuits', box: 'sachets', full: 'complets', one: 'un sachet' },
  { things: 'livres', box: 'cartons', full: 'complets', one: 'un carton' },
] as const;

const euclide = notion(
  'm5-euclide',
  'Division euclidienne',
  'Déterminer le quotient et le reste dans une division euclidienne, par exemple, savoir que 17 = 3 × 5 + 2',
  [
    'Diviser 17 par 5, c’est faire des paquets de 5 : 17 = 3 × 5 + 2.',
    'Le **quotient** est 3 et le **reste** est 2, toujours plus petit que 5.',
  ],
  [SENS.memoire, SENS.mental],
  (rng, level) => {
    // Niveau 1 : petites tables et le quotient seul ; le reste arrive au niveau 2.
    const b = rng.int(level === 1 ? 2 : 3, level === 1 ? 5 : level === 2 ? 9 : 12);
    const q = rng.int(2, level === 1 ? 5 : level === 2 ? 9 : 12);
    const rest = rng.int(1, b - 1);
    const a = b * q + rest;
    const search = `Cherche dans la table de ${b} le dernier résultat qui ne dépasse pas ${a}.`;
    const found = `Repère ${b} × ${q} = ${b * q} : le suivant, ${b * (q + 1)}, dépasse ${a}.`;
    if (level === 4) {
      return {
        prompt: `Dans une division euclidienne par ${b}, le quotient est ${q} et le reste est ${rest}. Calcule le nombre de départ.`,
        answer: num(a),
        traps: traps(r(a), [
          [b * q, `Tu as oublié d’ajouter le reste ${rest}.`],
          [q * rest + b, `C’est le diviseur ${b} qu’on multiplie par le quotient ${q}.`],
          [b * (q + rest), 'Le reste ne se multiplie pas : il s’ajoute à la fin.'],
        ]),
        hint: 'Reconstitue les paquets complets, puis remets ce qui restait.',
        steps: [
          `Calcule les paquets complets : ${b} × ${q} = ${b * q}.`,
          `Ajoute le reste : ${b * q} + ${rest} = ${a}.`,
          `Écris le nombre de départ : **${a}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 5) {
      const pack = rng.pick(PACKS);
      const ask = rng.pick(['pleines', 'toutes', 'manque'] as const);
      const value = ask === 'pleines' ? q : ask === 'toutes' ? q + 1 : b - rest;
      const intro = `On répartit ${a} ${pack.things} par ${b} dans des ${pack.box}.`;
      const question =
        ask === 'pleines'
          ? `Calcule le nombre de ${pack.box} ${pack.full}.`
          : ask === 'toutes'
            ? `Calcule le nombre de ${pack.box} qu’il faut pour tout placer.`
            : `Calcule combien ${pack.things === 'œufs' ? 'd’' : 'de '}${pack.things} il manque pour remplir ${pack.one} de plus.`;
      return {
        prompt: `${intro} ${question}`,
        answer: num(value),
        traps: traps(r(value), [
          [rest, `${rest} est le reste : ce sont les ${pack.things} en trop.`],
          [
            ask === 'toutes' ? q : q + 1,
            `Relis la question : il reste ${rest} ${pack.things} après les paquets complets.`,
          ],
        ]),
        hint: 'Fais la division, puis relis ce que la question demande vraiment.',
        steps: [
          search,
          `Calcule le reste : ${a} − ${b * q} = ${rest}.`,
          ask === 'pleines'
            ? `Compte seulement les paquets complets : **${q}**.`
            : ask === 'toutes'
              ? `Ajoute ${pack.one} pour le reste : **${q + 1}**.`
              : `Complète le dernier paquet : ${b} − ${rest} = **${b - rest}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const askRest = level > 1 && rng.next() < 0.5;
    return askRest
      ? {
          prompt: `Écris le **reste** de la division euclidienne de ${a} par ${b}.`,
          answer: num(rest),
          traps: traps(r(rest), [
            [q, `${q} est le quotient. Le reste, c’est ce qui dépasse ${b} × ${q}.`],
            [rest + b, `Le reste doit être plus petit que ${b} : fais encore un paquet.`],
          ]),
          hint: search,
          steps: [search, found, `Enlève les paquets : ${a} − ${b * q} = **${rest}**.`],
        }
      : {
          prompt: `Écris le **quotient** de la division euclidienne de ${a} par ${b}.`,
          answer: num(q),
          traps: traps(r(q), [
            [rest, `${rest} est le reste. Le quotient, c’est le nombre de paquets de ${b}.`],
            [q + 1, `${b} × ${q + 1} = ${b * (q + 1)} dépasse ${a} : ce paquet est impossible.`],
          ]),
          hint: search,
          steps: [search, found, `Compte les paquets : le quotient est **${q}**.`],
        };
  },
  { mental: true, advice: 'brouillon', version: 3 },
);

/* ——— Décomposer en produit ——— */

/** Deux entiers a < b (b > 1) : le couple de somme (ou d'écart) donnée est unique. */
const decomposer = notion(
  'm5-decomposer',
  'Décomposer en produit',
  'Utiliser les tables de multiplication pour factoriser des nombres entiers décomposables en produit de deux nombres différents de 1, par exemple, 21 = 3 × 7',
  [
    'Décomposer 21, c’est le retrouver dans une table : 21 = 3 × 7.',
    'Pour compléter 63 = 7 × …, récite la table de 7 jusqu’à 63.',
  ],
  [SENS.memoire],
  (rng, level) => {
    const a = rng.int(level === 1 ? 2 : 3, level === 1 ? 5 : 9);
    if (level >= 4) {
      const gap = rng.int(1, level === 4 ? 6 : 5);
      const small = rng.int(3, 8);
      const large = small + gap;
      const p = small * large;
      const sum = small + large;
      const name = rng.pick(NAMES);
      const thing = rng.pick(['photos', 'timbres', 'carreaux', 'badges', 'plants'] as const);
      const checkOther = `Vérifie : ${small} × ${large} = ${p}`;
      return {
        prompt:
          level === 4
            ? `Deux nombres entiers ont pour produit ${p} et pour somme ${sum}. Écris le plus grand des deux.`
            : `${name} dispose ${p} ${thing} en rectangle. Chaque rangée en compte ${gap} de plus que le nombre de rangées. Calcule le nombre de ${thing} par rangée.`,
        answer: num(large),
        traps: traps(r(large), [
          [small, level === 4 ? `${small} est le plus petit des deux nombres.` : `${small} est le nombre de rangées.`],
          [p - (level === 4 ? sum : gap), 'Ne soustrais pas : cherche deux nombres qui se multiplient.'],
        ]),
        hint: `Écris les façons d’obtenir ${p} avec une multiplication, puis teste chacune.`,
        steps: [
          `Cherche les produits égaux à ${p} dans les tables.`,
          level === 4
            ? `Garde le couple dont la somme vaut ${sum} : ${small} + ${large} = ${sum}.`
            : `Garde le couple dont l’écart vaut ${gap} : ${large} − ${small} = ${gap}.`,
          `${checkOther}. Écris **${large}**.`,
        ],
        targetSeconds: level === 4 ? 35 : 50,
      };
    }
    const b = rng.int(level === 3 ? 6 : 2, level === 3 ? 12 : 9);
    const p = a * b;
    return {
      prompt: `Complète : ${p} = ${a} × …`,
      answer: num(b),
      traps: traps(r(b), [
        [p - a, `Tu as soustrait. Cherche le nombre qui, multiplié par ${a}, donne ${p}.`],
        [b + 1, `${a} × ${b + 1} = ${a * (b + 1)}, pas ${p}.`],
      ]),
      hint: `Récite la table de ${a} jusqu’à tomber sur ${p}.`,
      steps: [
        `Cherche combien de fois ${a} donne ${p}.`,
        `Lis la table de ${a} jusqu’à ${p}.`,
        `Écris le facteur trouvé : ${p} = ${a} × **${b}**.`,
      ],
      targetSeconds: 10,
    };
  },
  { mental: true },
);

/* ——— Produits avec des décimaux ——— */

/** « 6 × 7 = 42, puis la virgule » : bulles communes à tous les niveaux. */
function decimalSteps(left: Rational, right: Rational): [string, string, string] {
  const u = (x: Rational) => x.n * (10 ** decimals(x) / x.d);
  const places = decimals(left) + decimals(right);
  const whole = u(left) * u(right);
  return [
    `Oublie la virgule et calcule ${u(left)} × ${u(right)} = ${whole}.`,
    `Compte les chiffres après la virgule dans les deux nombres : il y en a ${places}.`,
    `Place la virgule dans ${whole}, avec des zéros devant si besoin : **${fmt(mul(left, right))}**.`,
  ];
}

const productTraps = (p: Rational) =>
  traps(p, [
    [mul(p, r(10)), 'La virgule est mal placée : le résultat est 10 fois trop grand.'],
    [mul(p, r(1, 10)), 'La virgule est mal placée : le résultat est 10 fois trop petit.'],
  ]);

function decimalProblem(rng: Rng): QuestionDraft {
  const n = rng.int(3, 9);
  const kind = rng.int(0, 3);
  const name = rng.pick(NAMES);
  const tenth = dec(rng.int(2, 9), 1);
  const [left, right, prompt, unit] =
    kind === 0
      ? [tenth, r(n), `${name} achète ${fmt(tenth)} kg de cerises à ${n} € le kilo. Calcule le prix (en €).`, '€']
      : kind === 1
        ? [r(n), dec(rng.pick([15, 25, 35]), 1), '', 'L']
        : kind === 2
          ? [r(n * 10), dec(rng.int(2, 9), 2), '', '€']
          : [
              tenth,
              r(n),
              `Un tour de piste mesure ${fmt(tenth)} km. ${name} fait ${n} tours. Calcule la distance (en km).`,
              'km',
            ];
  const text =
    kind === 1
      ? `${name} remplit ${n} bidons de ${fmt(right)} L chacun. Calcule la quantité d’eau (en L).`
      : kind === 2
        ? `La classe imprime ${n * 10} pages à ${fmt(right)} € la page. Calcule le coût (en €).`
        : prompt;
  const p = mul(left, right);
  return {
    prompt: text,
    answer: num(p),
    traps: productTraps(p),
    hint: 'Trouve la multiplication, puis vérifie la place de la virgule avec une estimation.',
    steps: decimalSteps(left, right).map((s, i) => (i === 2 ? `${s} Unité : ${unit}.` : s)),
    targetSeconds: 40,
  };
}

const produitsDecimaux = notion(
  'm5-produits-decimaux',
  'Produits avec des décimaux',
  'Savoir calculer des produits en lien avec les tables : 0,6 × 7 ; 40 × 0,03',
  [
    'Oublie d’abord la virgule : pour 0,6 × 7, calcule 6 × 7 = 42.',
    'Remets ensuite un chiffre après la virgule, comme dans 0,6 : le résultat est 4,2.',
  ],
  [SENS.tomates],
  (rng, level) => {
    if (level === 5) return decimalProblem(rng);
    const a = rng.int(2, 9);
    const b = rng.int(2, 9);
    // 1 : 0,b × a ; 2 : 0,0b × a ou a0 × 0,b ; 3 : a0 × 0,0b ou a00 × 0,0b ; 4 : deux décimaux.
    const [left, right]: [Rational, Rational] =
      level === 1
        ? [dec(b, 1), r(a)]
        : level === 2
          ? rng.next() < 0.5
            ? [dec(b, 2), r(a)]
            : [r(a * 10), dec(b, 1)]
          : level === 3
            ? rng.next() < 0.5
              ? [r(a * 10), dec(b, 2)]
              : [r(a * 100), dec(b, 2)]
            : [dec(a, 1), dec(b, rng.int(1, 2))];
    const p = mul(left, right);
    return {
      prompt: `Calcule ${fmt(left)} × ${fmt(right)}.`,
      answer: num(p),
      traps: productTraps(p),
      hint: `Calcule d’abord ${a} × ${b}, puis cherche la place de la virgule.`,
      steps: decimalSteps(left, right),
      targetSeconds: level === 4 ? 25 : 15,
    };
  },
  { mental: true, advice: 'brouillon' },
);

/* ——— × et ÷ par 10, 100, 1 000 ——— */

const BATCHES = [
  {
    many: 'feuilles identiques',
    one: 'une feuille',
    measure: 'ont une épaisseur de',
    unit: 'mm',
    min: 8,
    max: 15,
    places: 2,
    verb: 'l’épaisseur',
  },
  {
    many: 'vis identiques',
    one: 'une vis',
    measure: 'pèsent',
    unit: 'g',
    min: 12,
    max: 95,
    places: 1,
    verb: 'la masse',
  },
  {
    many: 'perles identiques',
    one: 'une perle',
    measure: 'alignées mesurent',
    unit: 'cm',
    min: 4,
    max: 18,
    places: 1,
    verb: 'la longueur',
  },
  {
    many: 'gouttes identiques',
    one: 'une goutte',
    measure: 'ont un volume de',
    unit: 'mL',
    min: 3,
    max: 9,
    places: 2,
    verb: 'le volume',
  },
] as const;

function batchProblem(rng: Rng, p: number): QuestionDraft {
  const zeros = String(p).length - 1;
  const ranks = plural(zeros, 'rang');
  const batch = rng.pick(BATCHES);
  const each = dec(rng.int(batch.min, batch.max), batch.places);
  const total = mul(each, r(p));
  const toOne = rng.next() < 0.5;
  const value = toOne ? each : total;
  return {
    prompt: toOne
      ? `${fmt(p)} ${batch.many} ${batch.measure} ${fmt(total)} ${batch.unit}. Calcule ${batch.verb} pour ${batch.one} (en ${batch.unit}).`
      : `Pour ${batch.one}, ${batch.verb} est de ${fmt(each)} ${batch.unit}. Calcule ${batch.verb} pour ${fmt(p)} ${batch.many} (en ${batch.unit}).`,
    answer: num(value),
    traps: traps(value, [
      [mul(value, r(10)), `Vérifie le décalage : ${fmt(p)} demande ${ranks}.`],
      [toOne ? mul(total, r(p)) : mul(each, r(1, p)), 'Tu es allé dans le mauvais sens : estime la taille attendue.'],
    ]),
    hint: 'Demande-toi si le résultat doit être plus grand ou plus petit que la donnée.',
    steps: [
      toOne ? `Pense « un seul » : divise par ${fmt(p)}.` : `Pense « plusieurs » : multiplie par ${fmt(p)}.`,
      `Fais glisser les chiffres de ${ranks}.`,
      `Écris le résultat avec son unité : **${fmt(value)} ${batch.unit}**.`,
    ],
    targetSeconds: 30,
  };
}

const fois10 = notion(
  'm5-fois-10',
  'Multiplier et diviser par 10, 100, 1 000',
  'Multiplier et diviser par 10, 100, 1 000',
  [
    'Multiplier par 10 donne à chaque chiffre une valeur dix fois plus grande : 2,5 × 10 = 25.',
    'Diviser par 10 fait l’inverse : 25 ÷ 10 = 2,5.',
    'Avec 100, décale de deux rangs ; avec 1 000, de trois rangs.',
  ],
  [SENS.prefixes],
  (rng, level) => {
    const p = rng.pick(level <= 2 ? [10, 100] : [10, 100, 1000]);
    const zeros = String(p).length - 1;
    const ranks = plural(zeros, 'rang');
    if (level === 5) return batchProblem(rng, p);
    const divide = level > 1 && rng.next() < 0.5;
    const x = level === 1 ? r(rng.int(2, 99)) : dec(rng.int(11, 999), level === 2 ? 1 : rng.int(1, 2));
    const result = divide ? mul(x, r(1, p)) : mul(x, r(p));
    const op = divide ? '÷' : '×';
    if (level === 4) {
      const hideOperator = rng.next() < 0.5;
      const value = hideOperator ? r(p) : x;
      return {
        prompt: hideOperator
          ? `Complète : ${fmt(x)} ${op} … = ${fmt(result)}`
          : `Complète : … ${op} ${fmt(p)} = ${fmt(result)}`,
        answer: num(value),
        traps: traps(value, [
          [
            hideOperator ? r(p * 10) : mul(result, r(divide ? 1 : p, divide ? p : 1)),
            'Compte bien les rangs et le sens du décalage.',
          ],
          [hideOperator ? r(p, 10) : mul(value, r(10)), 'Le décalage compte un rang de trop ou de moins : vérifie.'],
        ]),
        hint: 'Compare les deux nombres écrits : de combien de rangs les chiffres ont-ils bougé ?',
        steps: hideOperator
          ? [
              `Compare ${fmt(x)} et ${fmt(result)}.`,
              `Compte le décalage des chiffres : ${ranks}.`,
              `Choisis 10, 100 ou 1000 selon le nombre de rangs : **${fmt(p)}**.`,
            ]
          : [
              `Pars du résultat ${fmt(result)}.`,
              `Fais l’opération inverse : ${divide ? 'multiplie' : 'divise'} par ${fmt(p)}.`,
              `Vérifie et écris : **${fmt(x)}**.`,
            ],
        targetSeconds: 20,
      };
    }
    return {
      prompt: `Calcule ${fmt(x)} ${op} ${fmt(p)}.`,
      answer: num(result),
      traps: traps(result, [
        [
          divide ? mul(x, r(p)) : mul(x, r(1, p)),
          `Mauvais sens : ${divide ? 'diviser rend le nombre plus petit' : 'multiplier rend le nombre plus grand'}.`,
        ],
        [mul(result, r(10)), `Le décalage doit être de ${ranks}, pas un de plus.`],
        [mul(result, r(1, 10)), `Le décalage doit être de ${ranks}, pas un de moins.`],
      ]),
      hint: `Compte les zéros de ${fmt(p)}, puis décide si le nombre grandit ou diminue.`,
      steps: [
        divide ? `Pense « ${fmt(p)} fois plus petit ».` : `Pense « ${fmt(p)} fois plus grand ».`,
        `Fais glisser les chiffres de ${ranks}.`,
        `Écris le résultat : ${fmt(x)} ${op} ${fmt(p)} = **${fmt(result)}**.`,
      ],
      targetSeconds: 12,
    };
  },
  { mental: true },
);

/* ——— Additionner et soustraire des décimaux ——— */

/** Écrit un décimal avec `places` chiffres après la virgule. */
const padded = (x: Rational, places: number) => {
  const text = fmt(x);
  const missing = places - decimals(x);
  return missing > 0 ? `${text}${decimals(x) === 0 ? ',' : ''}${'0'.repeat(missing)}` : text;
};

const ERRANDS = [
  ['un sandwich', 'une salade'],
  ['un cahier', 'un classeur'],
  ['un magazine', 'un livre de poche'],
  ['une trousse', 'une boîte de feutres'],
] as const;

function errandProblem(rng: Rng): QuestionDraft {
  const name = rng.pick(NAMES);
  const [first, second] = rng.pick(ERRANDS);
  const a = dec(rng.int(105, 695), 2);
  const b = dec(rng.int(12, 89), 1);
  const spent = add(a, b);
  const bill = r(rng.pick([20, 50]));
  const value = sub(bill, spent);
  return {
    prompt: `${name} achète ${first} à ${padded(a, 2)} € et ${second} à ${padded(b, 2)} €, puis paie avec ${fmt(bill)} €. Calcule la monnaie rendue (en €).`,
    answer: num(value),
    traps: traps(value, [
      [spent, 'C’est le prix payé : il reste à calculer la monnaie.'],
      [sub(bill, a), 'Tu as oublié le second achat.'],
      [add(bill, spent), 'La monnaie est ce qui reste : soustrais les achats.'],
    ]),
    hint: 'Trouve d’abord le prix des deux achats réunis.',
    steps: [
      `Additionne les achats : ${padded(a, 2)} + ${padded(b, 2)} = ${padded(spent, 2)}.`,
      `Soustrais ce total : ${fmt(bill)} − ${padded(spent, 2)} = ${padded(value, 2)}.`,
      `Écris la monnaie : **${padded(value, 2)} €**.`,
    ],
    targetSeconds: 50,
  };
}

function missingTerm(rng: Rng): QuestionDraft {
  const known = dec(rng.int(105, 495), 2);
  const hidden = dec(rng.int(11, 99), 1);
  const plus = rng.next() < 0.5;
  const total = plus ? add(known, hidden) : sub(add(hidden, known), known);
  const start = add(hidden, known);
  const prompt = plus ? `Complète : ${fmt(known)} + … = ${fmt(total)}` : `Complète : … − ${fmt(known)} = ${fmt(total)}`;
  const value = plus ? hidden : start;
  return {
    prompt,
    answer: num(value),
    traps: traps(value, [
      [
        plus ? add(total, known) : sub(total, known),
        plus
          ? 'Pour compléter une addition à trou, on soustrait.'
          : 'Pour retrouver le nombre de départ, on additionne.',
      ],
      [add(value, r(1)), 'Il y a 1 de trop : vérifie les retenues en refaisant l’opération.'],
    ]),
    hint: 'Quelle opération permet de retrouver le nombre caché ?',
    steps: [
      plus
        ? `Transforme en soustraction : ${fmt(total)} − ${fmt(known)}.`
        : `Transforme en addition : ${fmt(total)} + ${fmt(known)}.`,
      'Aligne les virgules et ajoute les zéros manquants.',
      `Calcule puis vérifie : le nombre cherché est **${fmt(value)}**.`,
    ],
    targetSeconds: 30,
  };
}

const decimauxAdd = notion(
  'm5-decimaux-add',
  'Additionner et soustraire des décimaux',
  'Additionner et soustraire des décimaux, par exemple, 2,7 + 1,4 ; 3,4 – 0,8',
  [
    'Aligne les virgules : les unités sous les unités, les dixièmes sous les dixièmes.',
    'S’il manque un chiffre, ajoute un zéro : 3,8 = 3,80.',
  ],
  [SENS.mental, SENS.coherence],
  (rng, level) => {
    if (level === 5) return errandProblem(rng);
    if (level === 4) return missingTerm(rng);
    const minus = rng.next() < 0.5;
    let a = level === 3 ? dec(rng.int(101, 999), 2) : dec(rng.int(11, 99), 1);
    let b = level === 3 ? dec(rng.int(11, 99), 1) : dec(rng.int(level === 1 ? 1 : 11, level === 1 ? 9 : 99), 1);
    if (minus && a.n * b.d < b.n * a.d) [a, b] = [b, a];
    const result = minus ? sub(a, b) : add(a, b);
    const op = minus ? '−' : '+';
    const places = Math.max(decimals(a), decimals(b));
    const shifted = minus ? sub(a, mul(b, r(1, 10))) : add(a, mul(b, r(1, 10)));
    return {
      prompt: `Calcule ${fmt(a)} ${op} ${fmt(b)}.`,
      answer: num(result),
      traps: traps(result, [
        [shifted, 'Les virgules ne sont pas alignées : place unités sous unités.'],
        [minus ? add(a, b) : sub(a, b), `Attention au signe : c’est une ${minus ? 'soustraction' : 'addition'}.`],
        [add(result, r(1)), 'Il y a 1 de trop : vérifie les retenues.'],
      ]),
      hint: 'Aligne les virgules avant de calculer.',
      steps: [
        `Aligne les virgules : écris ${padded(a, places)} ${op} ${padded(b, places)}.`,
        `${minus ? 'Soustrais' : 'Additionne'} colonne par colonne, en partant de la droite.`,
        `Écris le résultat : ${fmt(a)} ${op} ${fmt(b)} = **${fmt(result)}**.`,
      ],
      targetSeconds: 15,
    };
  },
  { mental: true, advice: 'brouillon' },
);

export const calcul: Chapter = {
  id: 'm5-calcul',
  subject: 'maths',
  grade: '5e',
  domain: 'nombres',
  title: 'Calcul mental',
  skills: [tables, euclide, decomposer, produitsDecimaux, fois10, decimauxAdd],
};
