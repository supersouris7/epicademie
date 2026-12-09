import { choice, num, traps, trueFalse } from '../../build.ts';
import { dec, div, fmt, mul, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Chapter, Level, QuestionDraft } from '../../types.ts';
import { NAMES } from '../kit.ts';
import { notion, SENS } from './n01.ts';

/* ——— Priorités opératoires ——— */

/** Niveau 4 : cas où l'on doit aller de gauche à droite, ou combiner parenthèses et priorités. */
function leftToRight(rng: Rng): QuestionDraft {
  const c = rng.int(2, 6);
  const b = rng.int(2, 6);
  const form = rng.int(0, 2);
  if (form === 0) {
    const q = rng.int(3, 9);
    const a = q * b;
    const value = q * c;
    return {
      prompt: `Calcule ${a} ÷ ${b} × ${c}.`,
      answer: num(value),
      traps: traps(r(value), [
        [r(a, b * c), 'Entre ÷ et ×, aucune n’est prioritaire : va de gauche à droite.'],
        [a * b * c, 'Le premier signe est une division.'],
      ]),
      hint: 'Les deux opérations ont le même rang : dans quel sens avancer ?',
      steps: [
        'Repère ÷ et × : elles ont le même rang.',
        `Calcule de gauche à droite : ${a} ÷ ${b} = ${q}.`,
        `Termine : ${q} × ${c} = **${value}**.`,
      ],
      targetSeconds: 30,
    };
  }
  if (form === 1) {
    const a = rng.int(20, 60);
    const value = a - b + c;
    return {
      prompt: `Calcule ${a} − ${b} + ${c}.`,
      answer: num(value),
      traps: traps(r(value), [
        [a - b - c, `Le + ${c} reste une addition : il n’est pas enlevé.`],
        [a + b + c, `On commence par enlever ${b}.`],
      ]),
      hint: 'Entre − et +, avance dans l’ordre d’écriture.',
      steps: [
        'Repère − et + : ils ont le même rang.',
        `Calcule d’abord à gauche : ${a} − ${b} = ${a - b}.`,
        `Ajoute ensuite : ${a - b} + ${c} = **${value}**.`,
      ],
      targetSeconds: 25,
    };
  }
  const d = rng.int(2, 5);
  const inner = b + c * d;
  const a = rng.int(2, 5);
  const value = a * inner - d;
  return {
    prompt: `Calcule ${a} × (${b} + ${c} × ${d}) − ${d}.`,
    answer: num(value),
    traps: traps(r(value), [
      [a * (b + c) * d - d, 'Dans la parenthèse aussi, la multiplication passe avant.'],
      [a * b + c * d - d, `Le ${a} multiplie toute la parenthèse.`],
    ]),
    hint: 'Commence dans la parenthèse, et respecte les priorités à l’intérieur.',
    steps: [
      `Calcule dans la parenthèse : ${c} × ${d} = ${c * d}, puis ${b} + ${c * d} = ${inner}.`,
      `Multiplie ensuite : ${a} × ${inner} = ${a * inner}.`,
      `Soustrais à la fin : ${a * inner} − ${d} = **${value}**.`,
    ],
    targetSeconds: 45,
  };
}

function prioritiesProblem(rng: Rng): QuestionDraft {
  const name = rng.pick(NAMES);
  const [first, second] = rng.pick([
    ['cahiers', 'stylos'],
    ['places adultes', 'places enfants'],
    ['sandwichs', 'jus'],
    ['romans', 'mangas'],
  ] as const);
  const [n, p, m, q] = [rng.int(2, 5), rng.int(3, 9), rng.int(2, 5), rng.int(2, 6)];
  const spent = n * p + m * q;
  const bill = rng.pick([80, 90, 100]);
  const value = bill - spent;
  return {
    prompt: `${name} a ${bill} € et achète ${n} ${first} à ${p} € l’unité, puis ${m} ${second} à ${q} € l’unité. Calcule l’argent restant (en €).`,
    answer: num(value),
    traps: traps(r(value), [
      [bill - n * p + m * q, 'Les deux achats sont à enlever : regroupe-les.'],
      [spent, 'C’est la dépense : la question demande ce qui reste.'],
      [bill - (n * p + m) * q, `Le prix ${q} € ne concerne que les ${second}.`],
    ]),
    hint: 'Écris un seul calcul : l’argent de départ, moins toute la dépense.',
    steps: [
      `Écris le calcul : ${bill} − (${n} × ${p} + ${m} × ${q}).`,
      `Calcule les produits : ${n * p} et ${m * q}, puis ajoute : ${spent}.`,
      `Soustrais : ${bill} − ${spent} = **${value}**.`,
    ],
    targetSeconds: 60,
  };
}

const priorites = notion(
  'm5-priorites',
  'Priorités opératoires',
  'Connaitre et utiliser les priorités opératoires',
  [
    'Respecte les **priorités** : les parenthèses, puis × et ÷, enfin + et −.',
    'À rang égal, calcule de gauche à droite.',
    'Exemple : 5 + 3 × 4 = 5 + 12 = 17.',
  ],
  [SENS.machine],
  (rng, level) => {
    if (level === 4) return leftToRight(rng);
    if (level === 5) return prioritiesProblem(rng);
    const a = rng.int(2, 12);
    const b = rng.int(2, 9);
    const c = rng.int(2, 9);
    if (level === 1) {
      const minus = rng.next() < 0.4;
      const A = minus ? b * c + rng.int(1, 20) : a;
      const value = minus ? A - b * c : A + b * c;
      const op = minus ? '−' : '+';
      return {
        prompt: `Calcule ${A} ${op} ${b} × ${c}.`,
        answer: num(value),
        traps: traps(r(value), [
          [minus ? (A - b) * c : (A + b) * c, 'Tu as calculé de gauche à droite : la multiplication passe avant.'],
          [A + b + c, 'Le signe × demande une multiplication, pas une addition.'],
        ]),
        hint: `Quelle opération passe en premier : ${op} ou × ?`,
        steps: [
          `Repère les signes ${op} et ×.`,
          `Calcule d’abord le produit : ${b} × ${c} = ${b * c}.`,
          `Termine : ${A} ${op} ${b * c} = **${value}**.`,
        ],
      };
    }
    if (level === 2) {
      const form = rng.int(0, 1);
      if (form === 0) {
        const value = (a + b) * c;
        return {
          prompt: `Calcule (${a} + ${b}) × ${c}.`,
          answer: num(value),
          traps: traps(r(value), [
            [a + b * c, 'Les parenthèses passent avant la multiplication.'],
            [a * c + b, `Le ${c} multiplie toute la parenthèse.`],
          ]),
          hint: 'Les parenthèses passent avant tout le reste.',
          steps: [
            'Repère la parenthèse : elle passe en premier.',
            `Calcule-la : ${a} + ${b} = ${a + b}.`,
            `Multiplie : ${a + b} × ${c} = **${value}**.`,
          ],
        };
      }
      const A = b + c + rng.int(5, 30);
      const value = A - (b + c);
      return {
        prompt: `Calcule ${A} − (${b} + ${c}).`,
        answer: num(value),
        traps: traps(r(value), [
          [A - b + c, `Il faut enlever toute la parenthèse, donc aussi ${c}.`],
          [A + b + c, 'Le signe devant la parenthèse est une soustraction.'],
        ]),
        hint: `Calcule d’abord ce qu’il faut enlever à ${A}.`,
        steps: [
          `Calcule la parenthèse : ${b} + ${c} = ${b + c}.`,
          `Enlève ce total à ${A}.`,
          `Écris le résultat : ${A} − ${b + c} = **${value}**.`,
        ],
      };
    }
    const e = rng.int(2, 6);
    const d = e * rng.int(2, 9);
    const start = a + b * c < d / e ? d : a;
    const value = start + b * c - d / e;
    return {
      prompt: `Calcule ${start} + ${b} × ${c} − ${d} ÷ ${e}.`,
      answer: num(value),
      traps: traps(r(value), [
        [r((start + b) * c - d, e), 'Tu as calculé de gauche à droite : × et ÷ passent avant.'],
        [r(start + b * c - d, e), 'La division ne porte que sur le nombre juste avant le signe ÷.'],
      ]),
      hint: 'Repère d’abord le × et le ÷.',
      steps: [
        `Calcule le produit : ${b} × ${c} = ${b * c}.`,
        `Calcule le quotient : ${d} ÷ ${e} = ${d / e}.`,
        `Termine de gauche à droite : ${start} + ${b * c} − ${d / e} = **${value}**.`,
      ],
      targetSeconds: 30,
    };
  },
  { mental: true, advice: 'brouillon' },
);

/* ——— Somme, produit, termes, facteurs ——— */

const NAMES_OF = ['une somme', 'une différence', 'un produit', 'un quotient'] as const;
const RESULT_WORD = ['somme', 'différence', 'produit', 'quotient'] as const;
const nameOf = (kind: number): string => NAMES_OF[kind] ?? '';
const wordOf = (kind: number): string => RESULT_WORD[kind] ?? '';
const nameSteps = (expr: string, op: string, name: string): string[] => [
  `Cherche dans ${expr} l’opération à faire en dernier.`,
  `Repère que c’est le signe ${op}.`,
  `Nomme le calcul d’après ce signe : **${name}**.`,
];

function lastOperation(rng: Rng): { expr: string; kind: number; op: string } {
  const [a, b, c, d] = [rng.int(6, 12), rng.int(2, 5), rng.int(6, 12), rng.int(2, 5)];
  return rng.pick([
    { expr: `(${a} + ${b}) × (${c} − ${d})`, kind: 2, op: '×' },
    { expr: `${a} × ${b} + ${c} × ${d}`, kind: 0, op: '+' },
    { expr: `${a} × (${b} + ${c}) − ${d}`, kind: 1, op: '−' },
    { expr: `(${a * d} + ${b * d}) ÷ ${d}`, kind: 3, op: '÷' },
    { expr: `${a * d} − ${b * d} ÷ ${d}`, kind: 1, op: '−' },
    { expr: `${a} + ${b * d} ÷ ${d}`, kind: 0, op: '+' },
  ]);
}

function sentenceProblem(rng: Rng): QuestionDraft {
  const name = rng.pick(NAMES);
  const [thing, one, extra] = rng.pick([
    ['places de cinéma', 'une place de cinéma', 'un seau de pop-corn'],
    ['cahiers', 'un cahier', 'une trousse'],
    ['tickets de manège', 'un ticket de manège', 'une gaufre'],
    ['plants de fraisiers', 'un plant de fraisier', 'un arrosoir'],
  ] as const);
  const [n, p, s] = [rng.int(3, 6), rng.int(2, 9), rng.int(7, 15)];
  const plus = rng.next() < 0.5;
  const total = plus ? n * p + s : n * (p + s);
  const expr = plus ? `${n} × ${p} + ${s}` : `${n} × (${p} + ${s})`;
  const good = plus
    ? `la somme du produit de ${n} par ${p} et de ${s}`
    : `le produit de ${n} par la somme de ${p} et ${s}`;
  const story = plus
    ? `${name} achète ${n} ${thing} à ${p} € et ${extra} à ${s} €.`
    : `${n} amis achètent chacun ${one} à ${p} € et ${extra} à ${s} €.`;
  return {
    prompt: `${story} La dépense en euros est ${expr} = ${total}. Choisis la phrase qui nomme ce calcul.`,
    ...choice(rng, good, [
      {
        label: plus
          ? `le produit de ${n} par la somme de ${p} et ${s}`
          : `la somme du produit de ${n} par ${p} et de ${s}`,
        why: 'La dernière opération n’est pas celle-là : regarde les parenthèses.',
      },
      { label: `la somme de ${n}, de ${p} et de ${s}`, why: 'Le calcul contient aussi une multiplication.' },
      { label: `le produit de ${n}, de ${p} et de ${s}`, why: 'Le calcul contient aussi une addition.' },
    ]),
    hint: 'Trouve l’opération faite en dernier, puis nomme les deux nombres qu’elle relie.',
    steps: [
      `Regarde l’ordre de calcul de ${expr}.`,
      plus ? `Repère que l’addition est faite en dernier.` : 'Repère que la multiplication est faite en dernier.',
      `Nomme le calcul : **${good}**.`,
    ],
    targetSeconds: 45,
  };
}

const vocabulaire = notion(
  'm5-vocabulaire',
  'Somme, produit, termes, facteurs',
  'Nommer un calcul, distinguer sommes et produits, termes et facteurs',
  [
    'Un calcul porte le nom de sa dernière opération : **somme**, **différence**, **produit** ou **quotient**.',
    'On additionne des **termes** et on multiplie des **facteurs**.',
    'Ainsi, 3 + 4 × 5 est une somme.',
  ],
  [SENS.mots],
  (rng, level) => {
    const a = rng.int(2, 9);
    const b = rng.int(2, 9);
    const c = rng.int(2, 9);
    if (level === 5) return sentenceProblem(rng);
    if (level === 4) {
      const f = lastOperation(rng);
      const word = wordOf(f.kind);
      return {
        prompt: `Écris le nom du calcul ${f.expr}.`,
        answer: {
          kind: 'text',
          // L'accent de « différence » n'est pas la notion travaillée.
          accepted: [...new Set([word, word.replace('é', 'e')])].flatMap((w) => [
            w,
            `un${f.kind < 2 ? 'e' : ''} ${w}`,
            `c’est un${f.kind < 2 ? 'e' : ''} ${w}`,
            `l${f.kind < 2 ? 'a' : 'e'} ${w}`,
          ]),
        },
        traps: RESULT_WORD.filter((w) => w !== word).map((w) => ({
          text: w,
          why: 'Regarde quelle opération tu ferais en tout dernier.',
        })),
        hint: 'Effectue le calcul dans ta tête et arrête-toi à la dernière opération.',
        steps: nameSteps(f.expr, f.op, nameOf(f.kind)),
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const asProduct = rng.next() < 0.5;
      const expr = asProduct ? `${a} × (${b} + ${c})` : `${a} + ${b} × ${c}`;
      const good = asProduct ? `${a} et (${b} + ${c})` : `${a} et ${b} × ${c}`;
      const q = choice(rng, good, [
        { label: `${b} et ${c}`, why: `${b} et ${c} sont à l’intérieur d’un bloc.` },
        {
          label: `${a} et ${b}`,
          why: asProduct ? `${a} multiplie toute la parenthèse.` : `${b} × ${c} forme un bloc.`,
        },
        {
          label: asProduct ? `${a} × ${b} et ${c}` : `${a} + ${b} et ${c}`,
          why: 'Ce découpage ne respecte pas l’ordre de calcul.',
        },
      ]);
      return {
        prompt: `${expr} est ${asProduct ? 'un produit' : 'une somme'}. Choisis ses **${asProduct ? 'facteurs' : 'termes'}**.`,
        ...q,
        hint: 'Repère le bloc qui se calcule en premier : il compte pour un seul nombre.',
        steps: [
          `Calcule d’abord le bloc ${asProduct ? `(${b} + ${c})` : `${b} × ${c}`}.`,
          `Repère les deux éléments que le signe ${asProduct ? '×' : '+'} relie.`,
          `Nomme-les : les ${asProduct ? 'facteurs' : 'termes'} sont **${good}**.`,
        ],
      };
    }
    const forms =
      level === 1
        ? [
            { expr: `${a} + ${b}`, kind: 0, op: '+' },
            { expr: `${a + b} − ${b}`, kind: 1, op: '−' },
            { expr: `${a} × ${b}`, kind: 2, op: '×' },
            { expr: `${a * b} ÷ ${b}`, kind: 3, op: '÷' },
          ]
        : [
            { expr: `${a} + ${b} × ${c}`, kind: 0, op: '+' },
            { expr: `(${a} + ${b}) × ${c}`, kind: 2, op: '×' },
            { expr: `${a} × ${b + 4} − ${c}`, kind: 1, op: '−' },
            { expr: `(${a * c} + ${b * c}) ÷ ${c}`, kind: 3, op: '÷' },
          ];
    const f = rng.pick(forms);
    const name = nameOf(f.kind);
    const others = rng.shuffle(NAMES_OF.filter((_, i) => i !== f.kind)).slice(0, level === 1 ? 2 : 3);
    return {
      prompt: `Choisis le nom du calcul ${f.expr}.`,
      ...choice(
        rng,
        name,
        others.map((label) => ({ label, why: `La dernière opération est ${f.op} : c’est ${name}.` })),
      ),
      hint: 'Quelle opération fais-tu en dernier ?',
      steps: nameSteps(f.expr, f.op, name),
      targetSeconds: 12,
    };
  },
  {},
);

/* ——— Programme de calcul en une expression ——— */

function expressionProblem(rng: Rng): QuestionDraft {
  const name = rng.pick(NAMES);
  const [n, p, s] = [rng.int(2, 6), rng.int(3, 9), rng.int(11, 19)];
  const money = rng.pick([80, 100]);
  const kind = rng.int(0, 2);
  const [text, good, wrong, how] =
    kind === 0
      ? [
          `${name} a ${money} € et achète ${n} livres à ${p} € et un sac à ${s} €. Choisis le calcul de l’argent restant.`,
          `${money} − (${n} × ${p} + ${s})`,
          [`${money} − ${n} × ${p} + ${s}`, `(${money} − ${n}) × ${p} + ${s}`, `${money} − ${n} × (${p} + ${s})`],
          [
            `Écris d’abord toute la dépense : ${n} × ${p} + ${s}.`,
            'Mets-la entre parenthèses pour l’enlever en entier.',
          ],
        ]
      : kind === 1
        ? [
            `${n} amis achètent chacun une entrée à ${p} € et un repas à ${s} €. Choisis le calcul de la dépense totale.`,
            `${n} × (${p} + ${s})`,
            [`${n} × ${p} + ${s}`, `${n} + ${p} × ${s}`, `${n} + ${p} + ${s}`],
            [`Écris ce que paie un ami : ${p} + ${s}.`, `Mets ce prix entre parenthèses, car ${n} amis le paient.`],
          ]
        : [
            `${n} amis partagent à parts égales un repas à ${n * p} € et un cadeau à ${n * s} €. Choisis le calcul de chaque part.`,
            `(${n * p} + ${n * s}) ÷ ${n}`,
            [`${n * p} + ${n * s} ÷ ${n}`, `${n * p} ÷ ${n} + ${n * s}`, `(${n * p} + ${n * s}) × ${n}`],
            [
              `Écris d’abord la dépense totale : ${n * p} + ${n * s}.`,
              'Mets-la entre parenthèses, car on partage tout.',
            ],
          ];
  return {
    prompt: text,
    ...choice(
      rng,
      good,
      wrong.map((label) => ({
        label,
        why: 'Ce calcul ne suit pas l’histoire : vérifie ce que chaque signe regroupe.',
      })),
    ),
    hint: 'Raconte l’histoire en étapes, puis protège par des parenthèses ce qui doit être calculé d’abord.',
    steps: [...how, `Termine le calcul et choisis **${good}**.`],
    targetSeconds: 50,
  };
}

const traduire = notion(
  'm5-traduire',
  'Programme de calcul en une expression',
  'Traduire un problème, une succession donnée d’opérations, un programme de calcul, en une seule expression, en faisant appel ou non à des parenthèses',
  [
    'Écris les étapes dans l’ordre pour obtenir une seule **expression**.',
    'Si une multiplication porte sur tout le calcul précédent, ajoute des **parenthèses**.',
    'Exemple : (5 + 3) × 4.',
  ],
  [SENS.algorithme],
  (rng, level) => {
    if (level === 5) return expressionProblem(rng);
    const x = rng.int(2, 9);
    // `a` diffère de `x` et de `b` : sinon deux expressions seraient justes, ou deux étapes identiques.
    const b = rng.int(2, 6);
    const a = rng.pick([2, 3, 4, 5, 6, 7, 8, 9].filter((v) => v !== x && v !== b));
    const c = rng.int(1, 7);
    if (level === 4) {
      const first = rng.next() < 0.5;
      const less = first ? c : Math.min(c, 3);
      const expr = first ? `(${x} + ${a}) × ${b} − ${less}` : `(${x} × ${b} − ${less}) × ${a}`;
      const ordered = first
        ? [`Choisir ${x}`, `Ajouter ${a}`, `Multiplier par ${b}`, `Soustraire ${less}`]
        : [`Choisir ${x}`, `Multiplier par ${b}`, `Soustraire ${less}`, `Multiplier par ${a}`];
      const mix = rng.pick([
        [3, 2, 0, 1],
        [1, 3, 0, 2],
        [2, 0, 3, 1],
        [3, 0, 1, 2],
      ] as const);
      const items = mix.map((i) => ordered[i] ?? '');
      return {
        prompt: `Range les étapes du programme qui donne ${expr}.`,
        answer: { kind: 'order', items, correct: ordered.map((s) => items.indexOf(s)) },
        hint: 'Commence par le nombre choisi, puis suis l’ordre de calcul.',
        steps: [
          `Repère le nombre de départ : ${x}.`,
          'Suis les priorités : la parenthèse d’abord, puis le reste.',
          `Range ainsi : **${ordered.join(', ')}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 3) {
      const value = (x + a) * b - c;
      return {
        prompt: `Applique ce programme : choisir ${x}, ajouter ${a}, multiplier par ${b}, soustraire ${c}. Écris le résultat.`,
        answer: num(value),
        traps: traps(r(value), [
          [x + a * b - c, `La multiplication par ${b} porte sur tout le résultat précédent.`],
          [(x + a) * (b - c), `Soustrais ${c} à la fin, après la multiplication.`],
        ]),
        hint: 'Fais les étapes une par une.',
        steps: [
          `Ajoute d’abord : ${x} + ${a} = ${x + a}.`,
          `Multiplie ce résultat : ${x + a} × ${b} = ${(x + a) * b}.`,
          `Soustrais enfin : ${(x + a) * b} − ${c} = **${value}**.`,
        ],
        targetSeconds: 30,
      };
    }
    const addFirst = level === 1 || rng.next() < 0.5;
    const good = addFirst ? `(${x} + ${a}) × ${b}` : `${x} × ${b} + ${a}`;
    const wrong = addFirst
      ? [
          { label: `${x} + ${a} × ${b}`, why: `Sans parenthèses, × ${b} ne porte que sur ${a}.` },
          { label: `${x} × ${b} + ${a}`, why: 'L’ordre des étapes n’est pas respecté.' },
          { label: `${x} × ${a} + ${b}`, why: 'Les opérations sont échangées.' },
        ]
      : [
          { label: `${x} × (${b} + ${a})`, why: `On multiplie par ${b} avant d’ajouter ${a}.` },
          { label: `(${x} + ${a}) × ${b}`, why: 'L’ordre des étapes n’est pas respecté.' },
          { label: `${x} + ${b} × ${a}`, why: 'Les opérations sont échangées.' },
        ];
    return {
      prompt: addFirst
        ? `Choisis le calcul du programme : choisir ${x}, ajouter ${a}, puis multiplier par ${b}.`
        : `Choisis le calcul du programme : choisir ${x}, multiplier par ${b}, puis ajouter ${a}.`,
      ...choice(rng, good, level === 1 ? wrong.slice(0, 2) : wrong),
      hint: 'Écris la première étape, puis regarde sur quoi porte la suivante.',
      steps: [
        addFirst ? `Écris la première étape : ${x} + ${a}.` : `Écris la première étape : ${x} × ${b}.`,
        addFirst
          ? `Ajoute des parenthèses, car × ${b} porte sur tout.`
          : `Ajoute ensuite ${a} : la multiplication est déjà prioritaire.`,
        `Choisis **${good}**.`,
      ],
    };
  },
  { advice: 'brouillon' },
);

/* ——— Distributivité ——— */

function distributiveProblem(rng: Rng): QuestionDraft {
  if (rng.next() < 0.5) {
    const price = rng.int(3, 12);
    const first = rng.int(23, 77);
    const second = 100 - first;
    const [thing, unit] = rng.pick([
      ['billets de tombola', 'billet'],
      ['parts de gâteau', 'part'],
      ['plants de tomates', 'plant'],
      ['badges', 'badge'],
    ] as const);
    const value = price * 100;
    return {
      prompt: `Le club vend des ${thing} à ${price} € par ${unit} : ${first} samedi et ${second} dimanche. Calcule astucieusement la recette (en €).`,
      answer: num(value),
      traps: traps(r(value), [
        [price * first, 'Tu n’as compté que le samedi.'],
        [price * first + second, `Le prix de ${price} € vaut aussi pour le dimanche.`],
      ]),
      hint: 'Le même prix s’applique aux deux jours : regroupe d’abord les quantités.',
      steps: [
        `Repère le facteur commun : ${price}.`,
        `Additionne les quantités : ${first} + ${second} = 100.`,
        `Multiplie : ${price} × 100 = **${value}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const n = rng.int(6, 15);
  const [thing, hundred] = rng.pick([
    ['maillots', 20],
    ['dictionnaires', 30],
    ['lampes', 20],
    ['ballons', 10],
  ] as const);
  const price = hundred - 1;
  const value = n * price;
  return {
    prompt: `Une école achète ${n} ${thing} à ${price} € l’unité. Calcule de tête le prix total (en €).`,
    answer: num(value),
    traps: traps(r(value), [
      [n * hundred - 1, `Enlève ${n} fois 1 €, pas une seule fois.`],
      [n * hundred, `Chaque article coûte ${price} €, pas ${hundred} €.`],
    ]),
    hint: `Remarque que ${price} est très proche de ${hundred}.`,
    steps: [
      `Remplace ${price} par ${hundred} − 1.`,
      `Calcule ${n} × ${hundred} = ${n * hundred} et ${n} × 1 = ${n}.`,
      `Soustrais : ${n * hundred} − ${n} = **${value}**.`,
    ],
    targetSeconds: 40,
  };
}

const distributivite = notion(
  'm5-distributivite',
  'Distributivité (calcul astucieux)',
  'Connaitre et utiliser la distributivité simple sur des exemples numériques',
  [
    'La **distributivité** permet de découper : 7 × 102 = 7 × 100 + 7 × 2.',
    'Elle marche avec une soustraction : 9 × 98 = 9 × 100 − 9 × 2.',
    'Dans l’autre sens : 3 × 53 + 3 × 47 = 3 × (53 + 47).',
  ],
  [SENS.lettres],
  (rng, level) => {
    if (level === 5) return distributiveProblem(rng);
    const k = rng.int(3, 9);
    if (level >= 3) {
      const m = level === 3 ? rng.int(3, 25) : dec(rng.int(12, 95), 1);
      const factor = typeof m === 'number' ? r(m) : m;
      const minus = level === 4 && rng.next() < 0.5;
      const total = level === 3 ? 100 : 10;
      const a = minus ? rng.int(total + 2, total + 9) : rng.int(2, total - 2);
      const b = minus ? a - total : total - a;
      const op = minus ? '−' : '+';
      const value = mul(factor, r(total));
      return {
        prompt: `Calcule astucieusement ${fmt(factor)} × ${a} ${op} ${fmt(factor)} × ${b}.`,
        answer: num(value),
        traps: traps(value, [
          [mul(value, r(2)), `Le facteur ${fmt(factor)} ne se compte qu’une fois après regroupement.`],
          [mul(factor, r(minus ? a + b : Math.abs(a - b))), `Garde le signe ${op} entre ${a} et ${b}.`],
        ]),
        hint: `Le nombre ${fmt(factor)} revient deux fois. Que donne ${a} ${op} ${b} ?`,
        steps: [
          `Repère le facteur commun : ${fmt(factor)}.`,
          `Regroupe : ${fmt(factor)} × (${a} ${op} ${b}) = ${fmt(factor)} × ${total}.`,
          `Calcule : ${fmt(factor)} × ${total} = **${fmt(value)}**.`,
        ],
        targetSeconds: 30,
      };
    }
    const small = rng.int(1, level === 1 ? 3 : 4);
    const plus = level === 1 || rng.next() < 0.5;
    const big = plus ? 100 + small : 100 - small;
    const value = k * big;
    const op = plus ? '+' : '−';
    return {
      prompt: `Calcule ${k} × ${big} de tête.`,
      answer: num(value),
      traps: traps(r(value), [
        [plus ? k * 100 + small : k * 100 - small, `Le ${k} multiplie aussi le ${small}.`],
        [plus ? k * 100 - k * small : k * 100 + k * small, `Vérifie le signe : ${big} = 100 ${op} ${small}.`],
      ]),
      hint: `Découpe ${big} autour de 100.`,
      steps: [
        `Remplace ${big} par 100 ${op} ${small}.`,
        `Multiplie chaque morceau : ${k} × 100 = ${k * 100} et ${k} × ${small} = ${k * small}.`,
        `Termine : ${k * 100} ${op} ${k * small} = **${value}**.`,
      ],
      targetSeconds: 25,
    };
  },
  { mental: true },
);

/* ——— Multiples et diviseurs ——— */

const divisorsOf = (n: number) => Array.from({ length: n }, (_, i) => i + 1).filter((d) => n % d === 0);
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));

function multiplesProblem(rng: Rng): QuestionDraft {
  if (rng.next() < 0.5) {
    const [a, b] = rng.pick([
      [4, 6],
      [6, 8],
      [6, 9],
      [8, 12],
      [10, 15],
      [9, 12],
      [12, 15],
      [4, 10],
    ] as const);
    const value = (a * b) / gcd(a, b);
    const [x, y] = rng.pick([
      ['Le bus bleu passe', 'le bus vert'],
      ['Une lampe rouge clignote', 'une lampe verte'],
      ['La cloche du port sonne', 'la sirène'],
    ] as const);
    const unit = x.startsWith('Le bus') ? 'minutes' : 'secondes';
    return {
      prompt: `${x} toutes les ${a} ${unit} et ${y} toutes les ${b} ${unit}. Ils viennent de le faire en même temps. Calcule dans combien de ${unit} cela arrivera de nouveau.`,
      answer: num(value),
      traps: traps(r(value), [
        [a + b, 'Additionner les durées ne donne pas un moment commun.'],
        [a * b, 'Ce moment est commun, mais il en existe un plus tôt.'],
        [gcd(a, b), 'Cherche un multiple commun, pas un diviseur commun.'],
      ]),
      hint: 'Liste les multiples de chaque durée.',
      steps: [
        `Écris les multiples de ${a} jusqu’à ${value}.`,
        `Cherche le premier qui est aussi un multiple de ${b}.`,
        `Écris cette durée : **${value}**.`,
      ],
      targetSeconds: 60,
    };
  }
  const g = rng.pick([3, 4, 5, 6, 7, 8]);
  const [m, n] = rng.pick([
    [3, 4],
    [4, 5],
    [5, 6],
    [3, 5],
    [5, 7],
  ] as const);
  const [x, y] = rng.pick([
    ['roses', 'tulipes'],
    ['billes bleues', 'billes rouges'],
    ['crayons', 'feutres'],
  ] as const);
  return {
    prompt: `On veut former le plus grand nombre de lots identiques avec ${g * m} ${x} et ${g * n} ${y}, sans reste. Calcule le nombre de lots.`,
    answer: num(g),
    traps: traps(r(g), [
      [g * m * n, 'Le nombre de lots doit diviser les deux quantités.'],
      [m, `${m} est le nombre de ${x} par lot, pas le nombre de lots.`],
      [g * (n - m), 'La différence des quantités ne donne pas le nombre de lots.'],
    ]),
    hint: 'Le nombre de lots divise les deux quantités.',
    steps: [
      `Écris les diviseurs de ${g * m}.`,
      `Garde ceux qui divisent aussi ${g * n}.`,
      `Prends le plus grand : **${g}**.`,
    ],
    targetSeconds: 70,
  };
}

const multiples = notion(
  'm5-multiples',
  'Multiples et diviseurs',
  'Utiliser les notions de multiples et diviseurs',
  [
    'Comme 42 = 7 × 6, on dit que 42 est un **multiple** de 7.',
    'On dit aussi que 7 est un **diviseur** de 42.',
    'La division de 42 par 7 tombe juste.',
  ],
  [SENS.fractions, SENS.premiers],
  (rng, level) => {
    if (level === 5) return multiplesProblem(rng);
    if (level === 4) {
      const n = rng.pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60]);
      const list = divisorsOf(n);
      const count = list.length;
      return {
        prompt: `Compte tous les diviseurs entiers positifs de ${n}. Écris leur nombre.`,
        answer: num(count),
        traps: traps(r(count), [
          [count - 2, `N’oublie pas 1 et ${n} : ils divisent aussi ${n}.`],
          [Math.floor(count / 2), 'Chaque multiplication donne deux diviseurs : compte-les tous les deux.'],
          [count - 1, 'Il en manque un : vérifie chaque couple.'],
        ]),
        hint: `Cherche toutes les multiplications qui donnent ${n}, en partant de 1.`,
        steps: [
          `Cherche les couples de produit ${n}, en partant de 1.`,
          `Écris chaque nombre trouvé : ${list.join(', ')}.`,
          `Compte-les : il y en a **${count}**.`,
        ],
        targetSeconds: 50,
      };
    }
    const b = rng.int(3, level === 1 ? 9 : 12);
    if (level === 3) {
      const k = rng.int(3, 9);
      const from = b * k + rng.int(1, b - 1);
      const value = b * (k + 1);
      return {
        prompt: `Écris le plus petit multiple de ${b} supérieur à ${from}.`,
        answer: num(value),
        traps: traps(r(value), [
          [b * k, `${b * k} est un multiple, mais il est plus petit que ${from}.`],
          [from + b, `Ajouter ${b} à ${from} ne donne pas un multiple de ${b}.`],
        ]),
        hint: `Avance dans la table de ${b} jusqu’à dépasser ${from}.`,
        steps: [
          `Lis la table de ${b}.`,
          `Repère ${b} × ${k} = ${b * k}, encore trop petit.`,
          `Prends le suivant : ${b} × ${k + 1} = **${value}**.`,
        ],
        targetSeconds: 20,
      };
    }
    const isTrue = rng.next() < 0.5;
    const k = rng.int(3, 12);
    const a = isTrue ? b * k : b * k + rng.int(1, b - 1);
    const asMultiple = level === 1 || rng.next() < 0.5;
    const statement = asMultiple ? `${a} est un multiple de ${b}.` : `${b} est un diviseur de ${a}.`;
    return {
      prompt: `Vrai ou faux ? ${statement}`,
      ...trueFalse(isTrue, isTrue ? `${a} = ${b} × ${k} : c’est vrai.` : `${a} n’est pas dans la table de ${b}.`),
      hint: `Cherche ${a} dans la table de ${b}.`,
      steps: [
        `Cherche ${a} dans la table de ${b}.`,
        isTrue ? `Repère ${b} × ${k} = ${a}.` : `Compare : ${b} × ${k} = ${b * k} et ${b} × ${k + 1} = ${b * (k + 1)}.`,
        `Conclus : c’est **${isTrue ? 'vrai' : 'faux'}**.`,
      ],
      targetSeconds: 12,
    };
  },
  { mental: true },
);

/* ——— Critères de divisibilité ——— */

const digitSum = (n: number) =>
  String(n)
    .split('')
    .reduce((s, d) => s + Number(d), 0);

/** Derniers chiffres possibles d'un multiple de 2, 5 ou 10. */
const LAST_DIGITS: Readonly<Record<number, string>> = { 2: '0, 2, 4, 6 ou 8', 5: '0 ou 5', 10: '0' };

/**
 * Nombre dont la divisibilité par `d` vaut `isTrue` (3 chiffres, 4 au niveau 3). Niveau 3,
 * critère 9, réponse « faux » : piège « divisible par 3 mais pas par 9 ».
 */
function divisibilityCandidate(rng: Rng, level: Level, d: number, isTrue: boolean): number {
  let n = 0;
  for (let guard = 0; guard < 200; guard++) {
    n = rng.int(level === 3 ? 1000 : 100, level === 3 ? 9999 : 999);
    if (level === 3 && d === 9 && !isTrue && !(n % 3 === 0 && n % 9 !== 0)) continue;
    if ((n % d === 0) === isTrue) break;
  }
  return n;
}

const divisibilite = notion(
  'm5-divisibilite',
  'Critères de divisibilité',
  'Connaitre les critères de divisibilité par 3 et par 9',
  [
    'Les **critères de divisibilité** par 2, 5 et 10 regardent le dernier chiffre.',
    'Pour 3 et 9, additionne les chiffres, puis cherche cette somme dans la table.',
    'Ainsi, 4 + 7 + 1 = 12 : 471 est **divisible** par 3, pas par 9.',
  ],
  [SENS.mental],
  (rng, level) => {
    if (level === 4) {
      const d = rng.pick([3, 9]);
      const hundreds = rng.int(1, 9);
      const units = rng.int(0, 9);
      const other = hundreds + units;
      const digit = (d - (other % d)) % d;
      const shown = `${hundreds}■${units}`;
      return {
        prompt: `Écris le plus petit chiffre qui remplace ■ pour que ${shown} soit divisible par ${d}.`,
        answer: num(digit),
        traps: traps(r(digit), [
          [other % d, 'Il faut compléter la somme jusqu’au multiple suivant, pas garder ce qui dépasse.'],
          // Proposé seulement si c'est encore un chiffre (et il convient alors).
          ...(digit + d <= 9 ? [[digit + d, 'Ce chiffre convient, mais il y en a un plus petit.'] as const] : []),
          [d, 'Ajouter le diviseur lui-même ne donne pas le plus petit chiffre.'],
        ]),
        hint: 'Additionne les chiffres connus, puis cherche ce qui manque.',
        steps: [
          `Additionne les chiffres connus : ${hundreds} + ${units} = ${other}.`,
          `Cherche le plus petit ajout qui donne un multiple de ${d}.`,
          `Vérifie ${other} + ${digit} = ${other + digit}. Écris **${digit}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 5) {
      const d = rng.pick([3, 9]);
      const n = d * rng.int(23, 90) + rng.int(1, d - 1);
      const value = d - (n % d);
      const [things, groups] = rng.pick([
        ['cartes', 'joueurs'],
        ['perles', 'bracelets'],
        ['gommettes', 'tables'],
        ['graines', 'bacs'],
      ] as const);
      return {
        prompt: `On a ${n} ${things} à répartir également entre ${d} ${groups}. Calcule le plus petit nombre de ${things} à ajouter pour qu’il n’en reste aucune.`,
        answer: num(value),
        traps: traps(r(value), [
          [n % d, 'C’est ce qui resterait : cherche ce qui manque pour compléter.'],
          [d, 'Un tour complet de plus n’est pas nécessaire.'],
          [digitSum(n), 'La somme des chiffres sert au test : elle n’est pas la réponse.'],
        ]),
        hint: 'Utilise la somme des chiffres pour voir ce qui manque.',
        steps: [
          `Additionne les chiffres de ${n} : tu trouves ${digitSum(n)}.`,
          `Cherche le multiple de ${d} qui suit cette somme.`,
          `Calcule l’écart : il faut ajouter **${value}**.`,
        ],
        targetSeconds: 50,
      };
    }
    const d = level === 1 ? rng.pick([2, 5, 10]) : rng.pick([3, 9]);
    const isTrue = rng.next() < 0.5;
    const n = divisibilityCandidate(rng, level, d, isTrue);
    const bySum = d === 3 || d === 9;
    const s = digitSum(n);
    const reason = bySum
      ? `${s} ${s % d === 0 ? 'est' : 'n’est pas'} dans la table de ${d}.`
      : `Le dernier chiffre de ${n} est ${n % 10}.`;
    return {
      prompt: `Vrai ou faux ? ${n} est divisible par ${d}.`,
      ...trueFalse(isTrue, reason),
      hint: bySum ? `Additionne les chiffres de ${n}.` : `Regarde le dernier chiffre de ${n}.`,
      steps: bySum
        ? [
            `Additionne les chiffres : ${String(n).split('').join(' + ')} = ${s}.`,
            `Cherche ${s} dans la table de ${d}.`,
            `Conclus : ${reason} C’est **${isTrue ? 'vrai' : 'faux'}**.`,
          ]
        : [
            `Regarde le dernier chiffre de ${n} : ${n % 10}.`,
            `Compare avec les chiffres permis : ${LAST_DIGITS[d] ?? '0'}.`,
            `Conclus : c’est **${isTrue ? 'vrai' : 'faux'}**.`,
          ],
      targetSeconds: 15,
    };
  },
  { mental: true },
);

/* ——— Diviser par un nombre décimal ——— */

const CUTS = [
  { start: 'On découpe un ruban', unit: 'm', into: 'en', pieces: 'morceaux' },
  { start: 'On verse un bidon de jus', unit: 'L', into: 'dans des', pieces: 'gourdes' },
  { start: 'On répartit un sac de terreau', unit: 'kg', into: 'dans des', pieces: 'pots' },
  { start: 'On partage un parcours', unit: 'km', into: 'en', pieces: 'relais' },
] as const;

const divDecimal = notion(
  'm5-division-decimal',
  'Diviser par un nombre décimal',
  'Diviser par un nombre décimal',
  [
    'Multiplie les deux nombres par 10 ou 100 pour rendre entier le **diviseur**.',
    'Le **quotient** ne change pas : 4,2 ÷ 0,6 = 42 ÷ 6 = 7.',
  ],
  [SENS.coherence],
  (rng, level) => {
    const q = level === 3 ? dec(rng.int(11, 95), 1) : r(level >= 4 ? rng.int(4, 24) : rng.int(2, 9));
    const divisor =
      level === 2
        ? dec(rng.int(2, 9), 2)
        : level >= 4
          ? dec(rng.pick([25, 75, 125, 150, 250, 35]), 2)
          : dec(rng.int(2, 9), 1);
    const dividend = mul(q, divisor);
    const shift = divisor.d === 1 || (divisor.n * 10) % divisor.d === 0 ? 10 : 100;
    const bigDividend = mul(dividend, r(shift));
    const bigDivisor = mul(divisor, r(shift));
    const steps = [
      `Multiplie les deux nombres par ${shift}.`,
      `Écris le nouveau calcul : ${fmt(bigDividend)} ÷ ${fmt(bigDivisor)}.`,
      `Cherche combien de fois ${fmt(bigDivisor)} entre dans ${fmt(bigDividend)} : **${fmt(div(dividend, divisor))}**.`,
    ];
    const mistakes = traps(q, [
      [mul(q, r(1, shift)), `Multiplie le dividende et le diviseur par ${shift}, pas un seul.`],
      [mul(q, r(shift)), 'Les deux nombres doivent être multipliés par le même nombre.'],
      [mul(dividend, divisor), 'C’est une division, pas une multiplication.'],
    ]);
    if (level === 5) {
      const cut = rng.pick(CUTS);
      return {
        prompt: `${cut.start} de ${fmt(dividend)} ${cut.unit} ${cut.into} ${cut.pieces} de ${fmt(divisor)} ${cut.unit}. Calcule le nombre de ${cut.pieces}.`,
        answer: num(q),
        traps: mistakes,
        hint: 'Cherche combien de fois la petite quantité entre dans la grande.',
        steps: [`Écris la division : ${fmt(dividend)} ÷ ${fmt(divisor)}.`, ...steps],
        targetSeconds: 50,
      };
    }
    return {
      prompt: `Calcule ${fmt(dividend)} ÷ ${fmt(divisor)}.`,
      answer: num(q),
      traps: mistakes,
      hint: `Transforme ${fmt(divisor)} en nombre entier, sans oublier l’autre nombre.`,
      steps,
      targetSeconds: 30,
    };
  },
  { mental: true, advice: 'brouillon' },
);

export const operations: Chapter = {
  id: 'm5-operations',
  subject: 'maths',
  grade: '5e',
  domain: 'nombres',
  title: 'Opérations et priorités',
  skills: [priorites, vocabulaire, traduire, distributivite, multiples, divisibilite, divDecimal],
};
