import { distinct, num, traps, type Option } from '../../build.ts';
import { add, dec, fmt, mul, r, sub, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { notion } from './n01.ts';
import { blank, cloze, list, match, pick, SENS_N04 } from './litteralOutils.ts';
import { nth } from './relatifsOutils.ts';

/* Somme ou produit, développer et factoriser, réduire, équations. */

/* ——— Somme ou produit ——— */

interface Form {
  readonly e: string;
  readonly sum: boolean;
}

const sumForms = (a: number, b: number): Form[] => [
  { e: `${a}x + ${b}`, sum: true },
  { e: `x^2 + ${b}`, sum: true },
  { e: `${b} + ${a}x`, sum: true },
  { e: `${a}(x + 1) + ${b}`, sum: true },
];
const productForms = (a: number, b: number): Form[] => [
  { e: `${a}(x + ${b})`, sum: false },
  { e: `(x + ${b}) × ${a}`, sum: false },
  { e: `(x + ${a}) × (x + ${b + 10})`, sum: false },
  { e: `${a} × x^2`, sum: false },
];

const name = (sum: boolean) => (sum ? 'une somme' : 'un produit');
const lastOp = (sum: boolean) => (sum ? '+' : '×');

const natureSteps = (f: Form) => [
  'Imagine un nombre à la place de x et respecte les priorités.',
  `Repère la dernière opération de ${f.e} : c’est « ${lastOp(f.sum)} ».`,
  `Conclus : l’expression est **${name(f.sum)}**.`,
];

function natureReconnaitre(rng: Rng): QuestionDraft {
  const a = rng.int(2, 9);
  const b = rng.int(2, 9);
  const f = rng.next() < 0.5 ? nth(sumForms(a, b), 0) : nth(productForms(a, b), 0);
  const right = f.sum ? 'Une somme' : 'Un produit';
  return {
    prompt: `L’expression ${f.e} est-elle une somme ou un produit ?`,
    ...pick(
      rng,
      right,
      [{ label: f.sum ? 'Un produit' : 'Une somme', why: `La dernière opération est « ${lastOp(f.sum)} ».` }],
      2,
    ),
    hint: 'Quelle opération ferais-tu en dernier ?',
    steps: natureSteps(f),
    targetSeconds: 15,
  };
}

function natureChoisir(rng: Rng): QuestionDraft {
  const a = rng.int(2, 9);
  const b = rng.int(2, 9);
  const wanted = rng.next() < 0.5;
  const good = rng.pick(wanted ? sumForms(a, b) : productForms(a, b));
  const others = rng.shuffle(wanted ? productForms(a, b) : sumForms(a, b));
  return {
    prompt: `Choisis l’expression qui est ${name(wanted)}.`,
    ...pick(
      rng,
      good.e,
      others.map((o) => ({ label: o.e, why: `Dans ${o.e}, on finit par « ${lastOp(o.sum)} ».` })),
      4,
    ),
    hint: 'Pour chaque expression, trouve l’opération faite en dernier.',
    steps: natureSteps(good),
    targetSeconds: 30,
  };
}

function natureCompleter(rng: Rng): QuestionDraft {
  const a = rng.int(2, 9);
  const b = rng.int(2, 9);
  const f = rng.pick([...sumForms(a, b), ...productForms(a, b)]);
  return {
    prompt: `Complète à propos de l’expression ${f.e}.`,
    answer: cloze(
      ['La dernière opération est ', '. C’est ', '.'],
      [list(['+', '×'], lastOp(f.sum)), list(['une somme', 'un produit'], name(f.sum))],
    ),
    hint: 'Fais le calcul avec x = 2 et note la dernière opération.',
    steps: natureSteps(f),
    targetSeconds: 30,
  };
}

function natureDecrire(rng: Rng): QuestionDraft {
  const [a, b] = distinct(rng, 2, () => rng.int(2, 9)) as [number, number];
  const rows: [string, string][] = [
    [`${a}x + ${b}`, `la somme de ${a}x et de ${b}`],
    [`${a}(x + ${b})`, `le produit de ${a} par (x + ${b})`],
    [`${a} + ${b}x`, `la somme de ${a} et de ${b}x`],
    [`(x + ${a}) × ${b}`, `le produit de (x + ${a}) par ${b}`],
  ];
  return {
    prompt: `Associe chaque expression écrite avec ${a} et ${b} à sa description.`,
    answer: match(rng, rows),
    hint: 'Commence par la dernière opération, puis regarde ce qu’elle relie.',
    steps: [
      'Repère la dernière opération de chaque expression.',
      'Nomme les deux morceaux reliés : termes d’une somme, facteurs d’un produit.',
      `Vérifie sur la première : **${nth(rows, 0)[0]}** est ${nth(rows, 0)[1]}.`,
    ],
    targetSeconds: 60,
  };
}

const LOTS = [
  { text: (a: number) => `${a} équipes reçoivent chacune x balles et`, unit: 'plots' },
  { text: (a: number) => `${a} colis contiennent chacun x romans et`, unit: 'albums' },
  { text: (a: number) => `${a} tables ont chacune x assiettes et`, unit: 'bols' },
] as const;

/** Deux écritures du même total, l'une en somme, l'autre en produit : il faut la bonne nature et le bon total. */
function natureContexte(rng: Rng): QuestionDraft {
  // Deux nombres différents : sinon (x + a) × b serait aussi une bonne réponse.
  const [a, b] = distinct(rng, 2, () => rng.int(2, 9)) as [number, number];
  const lot = rng.pick(LOTS);
  const sum = rng.next() < 0.5;
  const product = `${a}(x + ${b})`;
  const developed = `${a}x + ${a * b}`;
  const correct = sum ? developed : product;
  return {
    prompt: `${lot.text(a)} ${b} ${lot.unit}. Choisis le total écrit sous forme d’${name(sum)}.`,
    ...pick(
      rng,
      correct,
      [
        { label: sum ? product : developed, why: `Le total est juste, mais ce n’est pas ${name(sum)}.` },
        { label: `${a}x + ${b}`, why: `Les ${b} ${lot.unit} sont donnés ${a} fois.` },
        { label: `(x + ${a}) × ${b}`, why: `Un lot contient x + ${b} : c’est cela qu’il faut répéter ${a} fois.` },
      ],
      4,
    ),
    hint: 'Vérifie deux choses : le total est-il juste, et quelle est la dernière opération ?',
    steps: [
      `Calcule le total : ${a} fois le contenu x + ${b}.`,
      `Cherche l’écriture dont la dernière opération est « ${lastOp(sum)} ».`,
      `Choisis **${correct}**.`,
    ],
    targetSeconds: 60,
  };
}

export const natureLitterale = notion(
  'm5-nature-litterale',
  'Somme ou produit (expressions)',
  'Déterminer si une expression littérale est une somme ou un produit',
  [
    'La dernière opération donne son nom à l’**expression littérale**.',
    '3x + 2 finit par + : c’est une **somme** ; 5(x + 4) finit par × : c’est un **produit**.',
  ],
  [SENS_N04.demontrer],
  (rng, level) =>
    nth([natureReconnaitre, natureChoisir, natureCompleter, natureDecrire, natureContexte], level - 1)(rng),
);

/* ——— Développer et factoriser ——— */

const developSteps = (k: number, inside: string, left: string, right: string, result: string) => [
  `Multiplie ${k} par chaque terme de la parenthèse ${inside}.`,
  `Calcule les deux produits : ${left} et ${right}.`,
  `Écris la forme développée : **${result}**.`,
];

function developper12(rng: Rng, level: 1 | 2): QuestionDraft {
  const k = rng.int(3, 9);
  const b = rng.int(2, 9);
  const op = level === 2 && rng.next() < 0.5 ? '−' : '+';
  const correct = `${k}x ${op} ${k * b}`;
  const wrong: Option[] = [
    { label: `${k}x ${op} ${b}`, why: `${k} doit aussi multiplier ${b}.` },
    { label: `${k}x ${op} ${k + b}`, why: `${k} × ${b} = ${k * b} : on multiplie, on n’ajoute pas.` },
    { label: `x ${op} ${k * b}`, why: `${k} doit aussi multiplier x.` },
  ];
  return {
    prompt: `Choisis la forme développée de ${k}(x ${op} ${b}).`,
    ...pick(rng, correct, wrong, level === 1 ? 3 : 4),
    hint: 'Le nombre devant la parenthèse multiplie les deux termes.',
    steps: developSteps(k, `(x ${op} ${b})`, `${k} × x = ${k}x`, `${k} × ${b} = ${k * b}`, correct),
    targetSeconds: 20,
  };
}

function developperProduire(rng: Rng): QuestionDraft {
  const k = rng.int(3, 12);
  const b = rng.int(2, 9);
  const op = rng.next() < 0.5 ? '−' : '+';
  return {
    prompt: `Complète pour développer ${k}(x ${op} ${b}).`,
    answer: cloze([`${k}(x ${op} ${b}) = `, `x ${op} `, ''], [blank(k), blank(k * b)]),
    hint: 'Multiplie chaque terme de la parenthèse.',
    steps: developSteps(k, `(x ${op} ${b})`, `${k} × x = ${k}x`, `${k} × ${b} = ${k * b}`, `${k}x ${op} ${k * b}`),
    targetSeconds: 30,
  };
}

function factoriser(rng: Rng): QuestionDraft {
  const k = rng.int(2, 9);
  const b = rng.int(2, 9);
  const op = rng.next() < 0.5 ? '−' : '+';
  const e = `${k}x ${op} ${k * b}`;
  return {
    prompt: `Complète pour factoriser ${e}.`,
    answer: cloze([`${e} = `, ` × (x ${op} `, ')'], [blank(k), blank(b)]),
    hint: 'Cherche le nombre qui multiplie x et qui divise aussi l’autre terme.',
    steps: [
      `Repère le facteur de x : ${k}.`,
      `Décompose l’autre terme : ${k * b} = ${k} × ${b}.`,
      `Place ${k} devant la parenthèse : **${k}(x ${op} ${b})**.`,
    ],
    targetSeconds: 45,
  };
}

function developperContexte(rng: Rng): QuestionDraft {
  const k = rng.int(3, 9);
  const m = rng.int(2, 5);
  const b = rng.int(2, 9);
  const c = rng.pick([
    { who: 'équipes', bags: 'sacs de x balles', extra: 'ballons', what: 'balles et ballons' },
    { who: 'classes', bags: 'paquets de x feuilles', extra: 'affiches', what: 'feuilles et affiches' },
    { who: 'familles', bags: 'sachets de x graines', extra: 'plants', what: 'graines et plants' },
  ]);
  return {
    prompt: `${k} ${c.who} reçoivent chacune ${m} ${c.bags} et ${b} ${c.extra}. Complète le total de ${c.what}.`,
    answer: cloze(['Total = ', 'x + ', ''], [blank(k * m), blank(k * b)]),
    hint: 'Écris d’abord ce que reçoit un seul groupe, puis multiplie.',
    steps: [
      `Écris le total : ${k}(${m}x + ${b}).`,
      `Multiplie chaque terme : ${k} × ${m}x = ${k * m}x et ${k} × ${b} = ${k * b}.`,
      `Écris la forme développée : **${k * m}x + ${k * b}**.`,
    ],
    targetSeconds: 60,
  };
}

export const developper = notion(
  'm5-developper',
  'Développer et factoriser',
  'Exploiter les relations k(a + b) = ka + kb ou k(a – b) = ka – kb pour factoriser, ou développer une expression littérale',
  [
    '**Développer**, c’est distribuer : 3(x + 5) = 3 × x + 3 × 5 = 3x + 15.',
    '**Factoriser**, c’est l’inverse : 4x − 12 = 4(x − 3), car 12 = 4 × 3.',
  ],
  [SENS_N04.problemes],
  (rng, level) => {
    if (level <= 2) return developper12(rng, level as 1 | 2);
    if (level === 3) return developperProduire(rng);
    return level === 4 ? factoriser(rng) : developperContexte(rng);
  },
  { advice: 'brouillon' },
);

/* ——— Réduire ——— */

function reduireDecouvrir(rng: Rng): QuestionDraft {
  const a = rng.int(3, 9);
  const c = rng.int(2, 9);
  const correct = `${a + c}x`;
  return {
    prompt: `Choisis la forme réduite de ${a}x + ${c}x.`,
    ...pick(
      rng,
      correct,
      [
        { label: `${a + c}x^2`, why: 'En additionnant des x, on obtient des x, pas des x^2.' },
        { label: `${a * c}x`, why: `On additionne les quantités ${a} et ${c}, on ne les multiplie pas.` },
      ],
      3,
    ),
    hint: 'Compte combien de x il y a en tout.',
    steps: [
      `Compte les x : ${a} d’un côté, ${c} de l’autre.`,
      `Additionne les quantités : ${a} + ${c} = ${a + c}.`,
      `Écris la forme réduite : **${correct}**.`,
    ],
    targetSeconds: 15,
  };
}

const reduceSteps = (xs: string, constants: string, result: string) => [
  `Regroupe les termes en x : ${xs}.`,
  `Calcule à part les nombres seuls : ${constants}.`,
  `Écris la forme réduite : **${result}**.`,
];

function reduireChoisir(rng: Rng): QuestionDraft {
  const a = rng.int(2, 9);
  const c = rng.int(2, 9);
  const b = rng.int(2, 9);
  // d ≥ 3 : avec b = c = d = 2, il ne resterait pas assez de propositions fausses.
  const d = rng.int(3, 9);
  const correct = `${a + c}x + ${b + d}`;
  return {
    prompt: `Choisis la forme réduite de ${a}x + ${b} + ${c}x + ${d}.`,
    ...pick(
      rng,
      correct,
      [
        { label: `${a + c + b + d}x`, why: 'Les nombres seuls ne sont pas des x.' },
        { label: `${a + c}x^2 + ${b + d}`, why: 'x + x donne 2x, pas x^2.' },
        { label: `${a + b}x + ${c + d}`, why: 'Regroupe les termes qui ont la lettre x.' },
        { label: `${a + c}x + ${b * d}`, why: 'Les nombres seuls s’additionnent ici.' },
      ],
      4,
    ),
    hint: 'Mets ensemble les termes avec x, et ensemble les nombres seuls.',
    steps: reduceSteps(`${a}x + ${c}x = ${a + c}x`, `${b} + ${d} = ${b + d}`, correct),
    targetSeconds: 30,
  };
}

function reduireProduire(rng: Rng): QuestionDraft {
  const a = rng.int(3, 12);
  const c = rng.int(2, 9);
  const b = rng.int(2, 15);
  const d = rng.int(2, 15);
  return {
    prompt: `Complète la forme réduite de ${a}x + ${b} + ${c}x + ${d}.`,
    answer: cloze(['', 'x + ', ''], [blank(a + c), blank(b + d)]),
    hint: 'Deux familles : les termes en x et les nombres seuls.',
    steps: reduceSteps(`${a}x + ${c}x = ${a + c}x`, `${b} + ${d} = ${b + d}`, `${a + c}x + ${b + d}`),
    targetSeconds: 40,
  };
}

function reduireDecimaux(rng: Rng): QuestionDraft {
  const tenth = () => dec(rng.int(2, 9) * 10 + rng.int(1, 9), 1);
  const A = tenth();
  const C = dec(rng.int(11, 19), 1);
  const b = dec(rng.int(101, 199), 1);
  const d = dec(rng.int(11, 99), 1);
  const xs: Rational = sub(A, C);
  const cst = sub(b, d);
  const result = `${fmt(xs)}x + ${fmt(cst)}`;
  return {
    prompt: `Complète la forme réduite de ${fmt(A)}x + ${fmt(b)} − ${fmt(C)}x − ${fmt(d)}.`,
    answer: cloze(['', 'x + ', ''], [blank(xs), blank(cst)]),
    hint: 'Le signe « − » reste collé au terme qu’il précède.',
    steps: reduceSteps(`${fmt(A)}x − ${fmt(C)}x = ${fmt(xs)}x`, `${fmt(b)} − ${fmt(d)} = ${fmt(cst)}`, result),
    targetSeconds: 70,
  };
}

function reduireContexte(rng: Rng): QuestionDraft {
  const a = rng.int(2, 5);
  const b = rng.int(1, 9);
  // c ≤ b : la longueur reste au moins égale à la largeur.
  const c = rng.int(1, b);
  const thing = rng.pick(['Un jardin', 'Un enclos', 'Un terrain', 'Un préau']);
  const xs = 2 * a + 2;
  const cst = 2 * b + 2 * c;
  return {
    prompt: `${thing} rectangulaire a une longueur de ${a}x + ${b} mètres et une largeur de x + ${c} mètres. Complète son périmètre réduit.`,
    answer: cloze(['Périmètre = ', 'x + ', ''], [blank(xs), blank(cst)]),
    hint: 'Un rectangle a deux longueurs et deux largeurs.',
    steps: [
      `Additionne les côtés : ${a}x + ${b} + x + ${c} + ${a}x + ${b} + x + ${c}.`,
      `Regroupe les x, sachant que x = 1x : ${xs}x.`,
      `Ajoute les nombres seuls : **${xs}x + ${cst}**.`,
    ],
    targetSeconds: 90,
  };
}

export const reduire = notion(
  'm5-reduire',
  'Réduire une expression',
  'Réduire une expression littérale de la forme ax + b, où a et b sont des nombres décimaux',
  [
    '**Réduire**, c’est regrouper les termes de même sorte : 2x + 7 + 4x − 3 = 6x + 4.',
    'Les termes en x vont ensemble, les nombres seuls aussi.',
  ],
  [SENS_N04.tableur],
  (rng, level) =>
    nth([reduireDecouvrir, reduireChoisir, reduireProduire, reduireDecimaux, reduireContexte], level - 1)(rng),
  { advice: 'brouillon' },
);

/* ——— Équations ——— */

const inverseAdd = (b: Rational, c: Rational, x: Rational) => [
  `Cherche le nombre qui, augmenté de ${fmt(b)}, donne ${fmt(c)}.`,
  `Fais l’opération inverse : ${fmt(c)} − ${fmt(b)} = ${fmt(x)}.`,
  `Vérifie : ${fmt(x)} + ${fmt(b)} = ${fmt(c)}, donc x = **${fmt(x)}**.`,
];
const inverseTimes = (a: number, c: Rational, x: Rational) => [
  `Cherche le nombre qui, multiplié par ${a}, donne ${fmt(c)}.`,
  `Fais l’opération inverse : ${fmt(c)} ÷ ${a} = ${fmt(x)}.`,
  `Vérifie : ${a} × ${fmt(x)} = ${fmt(c)}, donc x = **${fmt(x)}**.`,
];

function equationAjout(rng: Rng): QuestionDraft {
  const x = rng.int(4, 20);
  const b = rng.int(2, 15);
  const c = x + b;
  return {
    prompt: `Choisis la solution de l’équation x + ${b} = ${c}.`,
    ...pick(
      rng,
      String(x),
      [
        { label: String(c + b), why: `Pour défaire « + ${b} », il faut soustraire ${b}.` },
        { label: String(c), why: `Avec x = ${c}, on obtient ${c + b}, pas ${c}.` },
      ],
      3,
    ),
    hint: 'Quelle opération annule une addition ?',
    steps: inverseAdd(r(b), r(c), r(x)),
    targetSeconds: 20,
  };
}

function equationProduit(rng: Rng): QuestionDraft {
  const a = rng.int(3, 9);
  const x = rng.int(3, 12);
  const c = a * x;
  return {
    prompt: `Choisis la solution de l’équation ${a}x = ${c}.`,
    ...pick(
      rng,
      String(x),
      [
        { label: String(c - a), why: `${a}x veut dire ${a} × x : on divise, on ne soustrait pas.` },
        { label: String(c * a), why: `Pour défaire « × ${a} », il faut diviser par ${a}.` },
        { label: String(c + a), why: `Avec ce nombre, ${a}x ne vaut pas ${c}.` },
      ],
      4,
    ),
    hint: 'Quelle opération annule une multiplication ?',
    steps: inverseTimes(a, r(c), r(x)),
    targetSeconds: 25,
  };
}

function equationProduire(rng: Rng): QuestionDraft {
  if (rng.next() < 0.5) {
    const a = rng.int(3, 9);
    const x = rng.int(4, 15);
    return {
      prompt: `Résous l’équation ${a}x = ${a * x}.`,
      answer: num(x),
      traps: traps(r(x), [
        [a * x - a, `${a}x veut dire ${a} × x : on divise par ${a}.`],
        [a * x * a, `L’inverse de « × ${a} » est « ÷ ${a} ».`],
      ]),
      hint: 'Fais l’opération inverse de la multiplication.',
      steps: inverseTimes(a, r(a * x), r(x)),
      targetSeconds: 25,
    };
  }
  const b = rng.int(11, 49);
  const x = rng.int(11, 60);
  return {
    prompt: `Résous l’équation x + ${b} = ${x + b}.`,
    answer: num(x),
    traps: traps(r(x), [
      [x + 2 * b, `L’inverse de « + ${b} » est « − ${b} ».`],
      [x + b, `Il faut encore enlever ${b}.`],
    ]),
    hint: 'Fais l’opération inverse de l’addition.',
    steps: inverseAdd(r(b), r(x + b), r(x)),
    targetSeconds: 25,
  };
}

function equationDecimaux(rng: Rng): QuestionDraft {
  const x = dec(rng.int(1, 9) * 10 + rng.int(1, 9), 1);
  if (rng.next() < 0.5) {
    const a = rng.int(3, 9);
    const c = mul(r(a), x);
    return {
      prompt: `Résous l’équation ${fmt(c)} = ${a}x.`,
      answer: num(x),
      traps: traps(x, [
        [sub(c, r(a)), `${a}x veut dire ${a} × x : on divise par ${a}.`],
        [mul(c, r(a)), `L’inverse de « × ${a} » est « ÷ ${a} ».`],
      ]),
      hint: 'L’égalité se lit dans les deux sens.',
      steps: inverseTimes(a, c, x),
      targetSeconds: 45,
    };
  }
  const b = dec(rng.int(11, 99) * 10 + rng.int(1, 9), 2);
  const c = add(x, b);
  return {
    prompt: `Résous l’équation ${fmt(b)} + x = ${fmt(c)}.`,
    answer: num(x),
    traps: traps(x, [
      [add(c, b), 'Pour défaire une addition, il faut soustraire.'],
      [c, `Il faut encore enlever ${fmt(b)}.`],
    ]),
    hint: 'L’ordre des termes d’une somme ne change pas le résultat.',
    steps: inverseAdd(b, c, x),
    targetSeconds: 45,
  };
}

const STORIES = [
  {
    times: true,
    text: (a: number, c: number) => `${a} places identiques coûtent ${c} € en tout. Le prix d’une place est x.`,
    unit: '€',
  },
  {
    times: true,
    text: (a: number, c: number) =>
      `${a} cyclistes se relaient sur des distances égales, ${c} km en tout. Un relais mesure x.`,
    unit: 'km',
  },
  {
    times: false,
    text: (b: number, c: number) => `Après avoir gagné ${b} points, une équipe en a ${c}. Elle en avait x.`,
    unit: 'points',
  },
  {
    times: false,
    text: (b: number, c: number) => `Avec ${b} € de plus, Zoé aurait les ${c} € du vélo. La somme actuelle est x.`,
    unit: '€',
  },
] as const;

function equationContexte(rng: Rng): QuestionDraft {
  const s = rng.pick(STORIES);
  const k = s.times ? rng.int(3, 8) : rng.int(15, 60);
  const x = s.times ? rng.int(6, 15) : rng.int(25, 90);
  const c = s.times ? k * x : x + k;
  const equation = s.times ? `${k}x = ${c}` : `x + ${k} = ${c}`;
  return {
    prompt: `${s.text(k, c)} Calcule x.`,
    answer: num(x, s.unit),
    traps: traps(r(x), [
      [s.times ? c - k : c + k, 'Écris l’équation, puis fais l’opération inverse.'],
      [s.times ? c * k : c, s.times ? 'Un seul vaut moins que le total.' : 'C’est le total : il faut retirer l’ajout.'],
    ]),
    hint: 'Écris d’abord une équation avec x.',
    steps: [
      `Écris l’équation : ${equation}.`,
      `Fais l’opération inverse : ${c} ${s.times ? '÷' : '−'} ${k} = ${x}.`,
      `Vérifie dans l’histoire, puis réponds : **${x} ${s.unit}**.`,
    ],
    targetSeconds: 60,
  };
}

export const equations = notion(
  'm5-equations',
  'Équations ax = c et x + b = c',
  'Résoudre des équations du type ax = c ou x + b = c par des méthodes arithmétiques s’appuyant sur les opérations inverses',
  [
    'Résoudre une **équation**, c’est trouver l’**inconnue** qui rend l’égalité vraie.',
    'Utilise l’opération inverse : x + 5 = 12 donne 12 − 5 ; 4x = 28 donne 28 ÷ 4.',
  ],
  [SENS_N04.chose],
  (rng, level) =>
    nth([equationAjout, equationProduit, equationProduire, equationDecimaux, equationContexte], level - 1)(rng),
  { advice: 'brouillon' },
);
