import { num, traps, trueFalse, type Option } from '../../build.ts';
import { add, dec, fmt, mul, r, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Rich } from '../../types.ts';
import { NAMES } from '../kit.ts';
import { notion } from './n01.ts';
import { blank, cloze, list, match, pick, SENS_N04 } from './litteralOutils.ts';
import { nth } from './relatifsOutils.ts';

/* Produire une formule, calculer une expression, tester une égalité. */

/* ——— Produire une formule ——— */

interface Phrase {
  readonly text: (x: string) => string;
  readonly correct: (x: string) => string;
  readonly wrong: (x: string) => readonly Option[];
}

const NUMBERS: readonly Phrase[] = [
  {
    text: (x) => `le double du nombre ${x}`,
    correct: (x) => `2 × ${x}`,
    wrong: (x) => [
      { label: `${x}^2`, why: `${x}^2 est le carré, pas le double.` },
      { label: `${x} + 2`, why: 'Ajouter 2 ne double pas le nombre.' },
    ],
  },
  {
    text: (x) => `le triple du nombre ${x}`,
    correct: (x) => `3 × ${x}`,
    wrong: (x) => [
      { label: `${x}^3`, why: `${x}^3 est le cube, pas le triple.` },
      { label: `${x} + 3`, why: 'Ajouter 3 ne triple pas le nombre.' },
    ],
  },
  {
    text: (x) => `le carré du nombre ${x}`,
    correct: (x) => `${x}^2`,
    wrong: (x) => [
      { label: `2 × ${x}`, why: `2 × ${x} est le double.` },
      { label: `${x} + 2`, why: 'Au carré veut dire multiplié par lui-même.' },
    ],
  },
  {
    text: (x) => `le successeur du nombre entier ${x}`,
    correct: (x) => `${x} + 1`,
    wrong: (x) => [
      { label: `${x} − 1`, why: `${x} − 1 est le prédécesseur, juste avant.` },
      { label: `2 × ${x}`, why: 'Le successeur est l’entier qui suit.' },
    ],
  },
  {
    text: (x) => `le prédécesseur du nombre entier ${x}`,
    correct: (x) => `${x} − 1`,
    wrong: (x) => [
      { label: `${x} + 1`, why: `${x} + 1 est le successeur, juste après.` },
      { label: `1 − ${x}`, why: 'On enlève 1 au nombre, pas le nombre à 1.' },
    ],
  },
];

const SHAPES: readonly { text: string; correct: string; wrong: readonly Option[] }[] = [
  {
    text: 'le périmètre d’un carré de côté c',
    correct: '4 × c',
    wrong: [
      { label: 'c^2', why: 'c^2 est l’aire du carré.' },
      { label: 'c + 4', why: 'Il faut additionner les 4 côtés.' },
      { label: '2 × c', why: 'Un carré a 4 côtés, pas 2.' },
    ],
  },
  {
    text: 'l’aire d’un carré de côté c',
    correct: 'c^2',
    wrong: [
      { label: '4 × c', why: '4 × c est le périmètre.' },
      { label: '2 × c', why: 'L’aire est c × c.' },
      { label: 'c^3', why: 'c^3 a un facteur de trop : l’aire est c × c.' },
    ],
  },
  {
    text: 'l’aire d’un rectangle de côtés a et b',
    correct: 'a × b',
    wrong: [
      { label: '2 × (a + b)', why: 'C’est le périmètre du rectangle.' },
      { label: 'a + b', why: 'L’aire est un produit des deux côtés.' },
      { label: '2 × a × b', why: 'Il n’y a pas à doubler l’aire.' },
    ],
  },
  {
    text: 'le périmètre d’un rectangle de côtés a et b',
    correct: '2 × (a + b)',
    wrong: [
      { label: 'a × b', why: 'C’est l’aire du rectangle.' },
      { label: 'a + b', why: 'Cela ne fait que la moitié du tour.' },
      { label: '4 × (a + b)', why: 'a et b apparaissent chacun deux fois, pas quatre.' },
    ],
  },
  {
    text: 'le périmètre d’un triangle équilatéral de côté t',
    correct: '3 × t',
    wrong: [
      { label: 't^3', why: 't^3 est un produit répété, pas une somme de côtés.' },
      { label: 't + 3', why: 'Il faut additionner les 3 côtés égaux.' },
      { label: '4 × t', why: 'Un triangle a 3 côtés.' },
    ],
  },
  {
    text: 'le périmètre d’un losange de côté t',
    correct: '4 × t',
    wrong: [
      { label: 't^2', why: 't^2 est un produit, pas la somme des côtés.' },
      { label: 't + 4', why: 'Il faut additionner les 4 côtés égaux.' },
      { label: '2 × t', why: 'Un losange a 4 côtés.' },
    ],
  },
];

const tryFive = (answer: string): Rich[] => [
  'Essaie avec un vrai nombre à la place de la lettre, par exemple 5.',
  'Compare : l’expression doit donner le résultat attendu pour ce nombre.',
  `Retiens l’expression **${answer}**.`,
];

function formuleNombre(rng: Rng): QuestionDraft {
  const p = rng.pick(NUMBERS);
  const x = rng.pick(['x', 'n', 'a']);
  return {
    prompt: `Choisis l’expression qui donne ${p.text(x)}.`,
    ...pick(rng, p.correct(x), p.wrong(x), 3),
    hint: 'Essaie avec un nombre simple à la place de la lettre.',
    steps: tryFive(p.correct(x)),
    targetSeconds: 15,
  };
}

function formuleFigure(rng: Rng): QuestionDraft {
  const s = rng.pick(SHAPES);
  return {
    prompt: `Choisis l’expression qui donne ${s.text}.`,
    ...pick(rng, s.correct, s.wrong, 4),
    hint: 'Demande-toi si tu cherches le tour ou la surface.',
    steps: [
      'Repère ce qu’on cherche : le tour de la figure ou sa surface.',
      'Dessine la figure et note la lettre sur chaque côté.',
      `Écris le calcul : **${s.correct}**.`,
    ],
    targetSeconds: 25,
  };
}

const PRICES = [
  { many: 'places de concert', fee: 'de frais de réservation' },
  { many: 'tee-shirts', fee: 'de livraison' },
  { many: 'entrées au parc', fee: 'de parking' },
  { many: 'livres', fee: 'd’emballage cadeau' },
  { many: 'séances d’escalade', fee: 'd’inscription' },
] as const;

function formulePrix(rng: Rng): QuestionDraft {
  const p = rng.pick(PRICES);
  const k = rng.int(6, 15);
  const f = rng.int(2, 5);
  return {
    prompt: `On achète n ${p.many} à ${k} € l’unité, plus ${f} € ${p.fee}, payés une seule fois. Complète le prix total en euros.`,
    answer: cloze(['Prix = ', ' × n + ', ''], [blank(k), blank(f)]),
    hint: 'Quel montant se répète n fois ? Lequel n’est payé qu’une fois ?',
    steps: [
      `Repère le montant répété : ${k} € pour chacun des n achats.`,
      `Ajoute le montant payé une seule fois : ${f} €.`,
      `Écris la formule : **${k} × n + ${f}**.`,
    ],
    targetSeconds: 40,
  };
}

function formuleSubtile(rng: Rng): QuestionDraft {
  const k = rng.int(2, 9);
  const m = rng.int(2, 5);
  const cases = [
    {
      text: `le produit de ${m} par la somme de n et ${k}`,
      a: m,
      b: m * k,
      how: `Multiplie n et ${k} par ${m}.`,
    },
    { text: `la somme de l’entier n et de son successeur`, a: 2, b: 1, how: 'Additionne n et n + 1.' },
    { text: `la somme de n, de n et de ${k}`, a: 2, b: k, how: `Regroupe les deux n, puis ajoute ${k}.` },
    {
      text: `le périmètre d’un rectangle de côtés n et ${k}`,
      a: 2,
      b: 2 * k,
      how: `Additionne n, ${k}, n et ${k}.`,
    },
    {
      text: `la somme de ${m} fois l’entier n et du successeur de ${k}`,
      a: m,
      b: k + 1,
      how: `Calcule le successeur de ${k} : ${k + 1}.`,
    },
  ] as const;
  const c = rng.pick(cases);
  return {
    prompt: `Complète l’expression réduite qui donne ${c.text}.`,
    answer: cloze(['', ' × n + ', ''], [blank(c.a), blank(c.b)]),
    hint: 'Écris d’abord le calcul tel que la phrase le dit.',
    steps: ['Écris le calcul dans l’ordre de la phrase.', c.how, `Écris le résultat : **${c.a} × n + ${c.b}**.`],
    targetSeconds: 60,
  };
}

function formuleAssocier(rng: Rng): QuestionDraft {
  const k = rng.int(6, 12);
  const f = rng.int(2, 5);
  const name = rng.pick(NAMES);
  const situation = rng.pick([
    {
      item: 'billet',
      once: 'de frais',
    },
    { item: 'bracelet', once: 'de port' },
    { item: 'badge', once: 'de préparation' },
  ]);
  const rows: [string, string][] = [
    [`n ${situation.item}s à ${k} €, plus ${f} € ${situation.once} en une fois`, `${k} × n + ${f}`],
    [`n ${situation.item}s à ${k} €, plus ${f} € ${situation.once} par ${situation.item}`, `(${k} + ${f}) × n`],
    [`n ${situation.item}s à ${k} €, moins une remise de ${f} € sur le total`, `${k} × n − ${f}`],
    [`n ${situation.item}s à ${k} €, avec ${f} € de remise sur chacun`, `(${k} − ${f}) × n`],
  ];
  return {
    prompt: `${name} compare des offres de ${situation.item}s à ${k} € l’unité, avec ${f} € en plus ou en moins. Associe chaque offre à son prix.`,
    answer: match(rng, rows),
    hint: 'Pour chaque offre : le montant en plus ou en moins compte une fois, ou n fois ?',
    steps: [
      'Regarde si le supplément ou la remise vaut une fois ou pour chaque objet.',
      'Mets des parenthèses quand le prix d’un objet change avant de multiplier.',
      `Relie les ajouts à **${k} × n + ${f}** et **(${k} + ${f}) × n**, puis les remises avec « − ».`,
    ],
    targetSeconds: 90,
  };
}

export const formules = notion(
  'm5-formules',
  'Produire une formule',
  'Produire des formules (double, triple, carré, successeur, prédécesseur, aire, périmètre, etc.)',
  [
    'Une **formule** dit comment calculer avec une lettre qui remplace n’importe quel nombre.',
    'Teste-la avec 5 : le double de n est 2 × n, car il donne 10.',
  ],
  [SENS_N04.lettres],
  (rng, level) => nth([formuleNombre, formuleFigure, formulePrix, formuleSubtile, formuleAssocier], level - 1)(rng),
);

/* ——— Calculer une expression littérale ——— */

const HIDDEN = (k: number) => `${k}x veut dire ${k} × x.`;

function substitutionSimple(rng: Rng, level: 1 | 2): QuestionDraft {
  const k = rng.int(3, 9);
  const x = rng.int(3, 9);
  const b = level === 1 ? 0 : rng.int(2, 15);
  const v = k * x + b;
  const e = level === 1 ? `${k}x` : `${k}x + ${b}`;
  const wrong: Option[] = [
    { label: String(Number(`${k}${x}`) + b), why: `${HIDDEN(k)} On ne colle pas les chiffres.` },
    { label: String(k + x + b), why: `${HIDDEN(k)} Ce n’est pas une addition.` },
    { label: String(k * (x + b)), why: 'La multiplication passe avant l’addition.' },
    { label: String(k * x + k), why: `${HIDDEN(k)} Calcule seulement ce produit, puis ce qui suit.` },
    { label: String(k * x + b + k), why: `Compte ${x} fois ${k}, pas une fois de plus.` },
  ];
  return {
    prompt: `Choisis la valeur de ${e} quand x = ${x}.`,
    ...pick(rng, String(v), wrong, level === 1 ? 3 : 4),
    hint: 'Un signe × est caché entre le nombre et la lettre.',
    steps: [
      `Écris le signe caché : ${k}x = ${k} × x.`,
      `Remplace x par ${x} : ${k} × ${x}${b ? ` + ${b}` : ''}.`,
      `Calcule : **${v}**.`,
    ],
    targetSeconds: 20,
  };
}

function substitutionProduire(rng: Rng): QuestionDraft {
  const k = rng.int(3, 9);
  const x = rng.int(3, 12);
  const b = rng.int(1, k);
  const minus = rng.next() < 0.5;
  const op = minus ? '−' : '+';
  const v = minus ? k * x - b : k * x + b;
  return {
    prompt: `Calcule ${k}x ${op} ${b} quand x = ${x}.`,
    answer: num(v),
    traps: traps(r(v), [
      [k * (minus ? x - b : x + b), 'La multiplication passe avant l’addition ou la soustraction.'],
      [Number(`${k}${x}`) + (minus ? -b : b), `${HIDDEN(k)} On ne colle pas les chiffres.`],
    ]),
    hint: 'Remplace x, puis multiplie en premier.',
    steps: [
      `Remplace x par ${x} : ${k} × ${x} ${op} ${b}.`,
      `Multiplie d’abord : ${k} × ${x} = ${k * x}.`,
      `Termine : ${k * x} ${op} ${b} = **${v}**.`,
    ],
    targetSeconds: 30,
  };
}

function substitutionPieges(rng: Rng): QuestionDraft {
  const k = rng.int(3, 9);
  const x: Rational = dec(rng.int(1, 8) * 10 + rng.pick([2, 4, 5, 6, 8]), 1);
  const c = rng.int(1, 5);
  const inside = add(x, r(c));
  const v = mul(r(k), inside);
  return {
    prompt: `Calcule ${k}(x + ${c}) quand x = ${fmt(x)}.`,
    answer: num(v),
    traps: traps(v, [
      [add(mul(r(k), x), r(c)), `${k} multiplie toute la parenthèse, pas seulement x.`],
      [add(r(k), inside), `Un × est caché entre ${k} et la parenthèse.`],
    ]),
    hint: 'Un signe × est caché devant la parenthèse.',
    steps: [
      `Remplace x par ${fmt(x)} : ${k} × (${fmt(x)} + ${c}).`,
      `Calcule la parenthèse : ${fmt(x)} + ${c} = ${fmt(inside)}.`,
      `Multiplie : ${k} × ${fmt(inside)} = **${fmt(v)}**.`,
    ],
    targetSeconds: 45,
  };
}

const MODELS = [
  { thing: 'Une course en taxi', one: 'd’un kilomètre', a: 'le nombre de kilomètres', b: 'le prix de départ' },
  { thing: 'Une location de kayak', one: 'd’une heure', a: 'le nombre d’heures', b: 'le prix du gilet' },
  { thing: 'Une impression d’affiches', one: 'd’une affiche', a: 'le nombre d’affiches', b: 'le prix de l’envoi' },
] as const;

function substitutionContexte(rng: Rng): QuestionDraft {
  const m = rng.pick(MODELS);
  // Prix décimal : le niveau 5 garde la difficulté du niveau 4 et ajoute le contexte.
  const p = dec(rng.pick([15, 25, 35, 45]), 1);
  const n = rng.int(5, 15);
  const f = rng.int(3, 9);
  const product = mul(p, r(n));
  const v = add(product, r(f));
  return {
    prompt: `${m.thing} coûte p × n + f euros : p = prix ${m.one}, n = ${m.a}, f = ${m.b}. Calcule le coût si p = ${fmt(p)}, n = ${n} et f = ${f}.`,
    answer: num(v, '€'),
    traps: traps(v, [
      [mul(p, r(n + f)), 'Le montant f est payé une seule fois : ne le multiplie pas.'],
      [add(p, r(n + f)), 'Le prix p se multiplie par le nombre n.'],
    ]),
    hint: 'Écris la formule en remplaçant chaque lettre par son nombre.',
    steps: [
      `Remplace les lettres : ${fmt(p)} × ${n} + ${f}.`,
      `Multiplie d’abord : ${fmt(p)} × ${n} = ${fmt(product)}.`,
      `Ajoute : ${fmt(product)} + ${f} = **${fmt(v)} €**.`,
    ],
    targetSeconds: 50,
  };
}

export const substitution = notion(
  'm5-substitution',
  'Calculer une expression littérale',
  'Calculer la valeur d’une expression littérale par substitution',
  [
    'Dans une **expression littérale**, un signe × est caché : 3x veut dire 3 × x.',
    'Pour x = 4, remplace la lettre : 3x + 1 = 3 × 4 + 1 = 13.',
  ],
  [SENS_N04.validation],
  (rng, level) => {
    if (level <= 2) return substitutionSimple(rng, level as 1 | 2);
    if (level === 3) return substitutionProduire(rng);
    return level === 4 ? substitutionPieges(rng) : substitutionContexte(rng);
  },
  { mental: true, advice: 'brouillon' },
);

/* ——— Tester une égalité ——— */

const TRUTH = ['vraie', 'fausse'];

function egaliteSimple(rng: Rng): QuestionDraft {
  const x = rng.int(2, 12);
  const b = rng.int(2, 15);
  const isTrue = rng.next() < 0.5;
  const c = x + b + (isTrue ? 0 : rng.pick([-1, 1, 2]));
  return {
    prompt: `L’égalité x + ${b} = ${c} est-elle vraie quand x = ${x} ?`,
    ...trueFalse(isTrue, `À gauche, ${x} + ${b} = ${x + b} : compare avec ${c}.`),
    hint: 'Remplace x, calcule à gauche, puis compare.',
    steps: [
      `Remplace x par ${x} : ${x} + ${b}.`,
      `Calcule à gauche : ${x + b}.`,
      `Compare avec ${c} : l’égalité est **${isTrue ? 'vraie' : 'fausse'}**.`,
    ],
    targetSeconds: 20,
  };
}

function egaliteChoisir(rng: Rng): QuestionDraft {
  const x = rng.int(2, 9);
  const k = rng.int(2, 6);
  const b = rng.int(1, 9);
  const v = k * x + b;
  const correct = `${k}x + ${b} = ${v}`;
  return {
    prompt: `Choisis l’égalité vraie quand x = ${x}.`,
    ...pick(
      rng,
      correct,
      [
        { label: `${k}x + ${b} = ${k + x + b}`, why: `${k}x veut dire ${k} × x, pas ${k} + x.` },
        { label: `${k}x + ${b} = ${k * (x + b)}`, why: 'La multiplication passe avant l’addition.' },
        { label: `${k}x − ${b} = ${v}`, why: `Ici on enlève ${b} : le résultat est ${k * x - b}.` },
        { label: `${k}x + ${b} = ${v + 1}`, why: `À gauche on trouve ${v}.` },
      ],
      4,
    ),
    hint: 'Teste chaque égalité en remplaçant x.',
    steps: [
      `Remplace x par ${x} dans chaque membre de gauche.`,
      `Calcule : ${k} × ${x} + ${b} = ${v}.`,
      `Garde l’égalité dont les deux côtés sont égaux : **${correct}**.`,
    ],
    targetSeconds: 40,
  };
}

/** Deux membres `ax + b` et `cx + d`, égaux en x une fois sur deux. */
function twoSides(rng: Rng) {
  const a = rng.int(2, 5);
  const c = a + rng.int(1, 3);
  const x = rng.int(3, 9);
  const d = rng.int(1, 6);
  const same = rng.next() < 0.5;
  const b = (c - a) * x + d + (same ? 0 : rng.pick([-2, -1, 1, 2]));
  const left = a * x + b;
  const right = c * x + d;
  return { a, b, c, d, x, left, right, same: left === right };
}

function egaliteDeuxMembres(rng: Rng): QuestionDraft {
  const { a, b, c, d, x, left, right, same } = twoSides(rng);
  const truth = same ? 'vraie' : 'fausse';
  return {
    prompt: `Teste l’égalité ${a}x + ${b} = ${c}x + ${d} quand x = ${x}. Complète.`,
    answer: cloze(
      ['À gauche : ', '. À droite : ', '. L’égalité est ', '.'],
      [blank(left), blank(right), list(TRUTH, truth)],
    ),
    hint: 'Calcule les deux côtés séparément, puis compare.',
    steps: [
      `Calcule à gauche : ${a} × ${x} + ${b} = ${left}.`,
      `Calcule à droite : ${c} × ${x} + ${d} = ${right}.`,
      `Compare : l’égalité est **${truth}**.`,
    ],
    targetSeconds: 50,
  };
}

function egaliteChercher(rng: Rng): QuestionDraft {
  const x = rng.int(3, 8);
  const k = rng.int(2, 4);
  const b = rng.int(1, 6);
  const m = k + 1;
  const d = m * x - k * (x + b);
  const right = d === 0 ? `${m}x` : d < 0 ? `${m}x + ${-d}` : `${m}x − ${d}`;
  const wrong = [x - 1, x + 1, x + 2, x - 2].map((v) => ({
    label: String(v),
    why: `Avec ${v} : à gauche ${k * (v + b)}, à droite ${m * v - d}. Ce n’est pas égal.`,
  }));
  return {
    prompt: `Choisis la valeur de x qui rend vraie l’égalité ${k}(x + ${b}) = ${right}.`,
    ...pick(rng, String(x), wrong, 4),
    hint: 'Essaie les propositions une par une dans les deux côtés.',
    steps: [
      'Essaie chaque nombre proposé à la place de x, des deux côtés.',
      `Avec ${x}, calcule à gauche : ${k} × (${x} + ${b}) = ${k * (x + b)}.`,
      `Vérifie à droite : on trouve aussi ${k * (x + b)}, donc x = **${x}**.`,
    ],
    targetSeconds: 90,
  };
}

const CLUBS = [
  { what: 'séances de piscine', offer: 'formule' },
  { what: 'trajets de bus', offer: 'carte' },
  { what: 'parties de bowling', offer: 'formule' },
] as const;

function egaliteContexte(rng: Rng): QuestionDraft {
  const club = rng.pick(CLUBS);
  const { a, b, c, d, x, left, right, same } = twoSides(rng);
  const verdict = same ? 'le même' : 'différent';
  return {
    prompt: `Pour x ${club.what}, la ${club.offer} A coûte ${a}x + ${b} € et la ${club.offer} B ${c}x + ${d} €. Calcule les deux prix avec x = ${x}.`,
    answer: cloze(
      ['Prix A : ', ' €. Prix B : ', ' €. Le prix est ', '.'],
      [blank(left), blank(right), list(['le même', 'différent'], verdict)],
    ),
    hint: 'Calcule chaque prix avec le même x.',
    steps: [
      `Calcule la ${club.offer} A : ${a} × ${x} + ${b} = ${left} €.`,
      `Calcule la ${club.offer} B : ${c} × ${x} + ${d} = ${right} €.`,
      `Compare les deux montants : le prix est **${verdict}**.`,
    ],
    targetSeconds: 75,
  };
}

export const testerEgalite = notion(
  'm5-tester-egalite',
  'Tester une égalité',
  'Tester si une égalité entre expressions algébriques comportant une variable est vraie ou fausse',
  [
    'Pour tester une **égalité**, remplace la lettre par le même nombre des deux côtés.',
    'Calcule chaque côté à part : s’ils donnent le même nombre, l’égalité est vraie.',
  ],
  [SENS_N04.egal],
  (rng, level) =>
    nth([egaliteSimple, egaliteChoisir, egaliteDeuxMembres, egaliteChercher, egaliteContexte], level - 1)(rng),
);
