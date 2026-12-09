import { fraction, num, traps } from '../../build.ts';
import { add, cmp, eq, fmt, frac, lcm, mul, r, rawFrac, sub, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft, Skill } from '../../types.ts';
import { NAMES } from '../kit.ts';
import { FRACTIONS } from '../sens-faits.ts';
import { skill } from './relatifsOutils.ts';
import { pickChoice, randomFrac, show, value, type Candidate, type Frac } from './fractionsOutils.ts';

/* Additionner, soustraire, prendre une fraction d'un nombre, problèmes. */

/* ——— Additionner et soustraire ——— */

/** Opérandes selon le niveau : même bas (1), bas multiples (2 et 3), bas quelconques ou entier (4). */
function operands(rng: Rng, level: Level, minus: boolean): [Frac, Frac] {
  let a: Frac = [1, 2];
  let b: Frac = [1, 2];
  while (eq(value(a), value(b))) {
    if (level === 1) {
      const d = rng.int(3, 12);
      a = [rng.int(1, d - 1), d];
      b = [rng.int(1, d - 1), d];
    } else if (level <= 3) {
      const d = rng.int(2, 7);
      a = randomFrac(rng, [d], d);
      b = randomFrac(rng, [d * rng.int(2, 3)]);
      if (rng.next() < 0.5) [a, b] = [b, a];
    } else if (rng.next() < 0.3) {
      a = [rng.int(1, 4), 1];
      const d = rng.int(3, 9);
      b = randomFrac(rng, [d], d - 1);
    } else {
      a = randomFrac(rng, [2, 3, 4, 5, 6]);
      b = randomFrac(rng, [3, 4, 5, 7]);
      while (b[1] === a[1]) b = randomFrac(rng, [3, 4, 5, 7]);
    }
  }
  if (minus && cmp(value(a), value(b)) < 0) [a, b] = [b, a];
  return [a, b];
}

function commonDen(a: Frac, b: Frac, minus: boolean) {
  const den = lcm(a[1], b[1]);
  const a2 = a[0] * (den / a[1]);
  const b2 = b[0] * (den / b[1]);
  return { den, a2, b2, top: minus ? a2 - b2 : a2 + b2 };
}

/** Erreurs typiques : opérer aussi sur les nombres du bas, oublier de transformer, confondre les opérations. */
function mistakes(a: Frac, b: Frac, minus: boolean): [Rational, string][] {
  const sign = minus ? -1 : 1;
  const rule = minus ? 'On ne soustrait pas' : 'On n’additionne pas';
  const out: [Rational, string][] = [];
  if (a[1] + sign * b[1] !== 0) out.push([r(a[0] + sign * b[0], a[1] + sign * b[1]), `${rule} les nombres du bas.`]);
  if (a[1] !== b[1])
    out.push([r(a[0] + sign * b[0], Math.max(a[1], b[1])), 'Transforme d’abord les deux fractions : même bas.']);
  out.push([
    minus ? add(value(a), value(b)) : sub(value(a), value(b)),
    `Regarde le signe : il faut ${minus ? 'soustraire' : 'additionner'}.`,
  ]);
  return out;
}

function calcSteps(a: Frac, b: Frac, minus: boolean): string[] {
  const { den, a2, b2, top } = commonDen(a, b, minus);
  const op = minus ? '−' : '+';
  const verb = minus ? 'Soustrais' : 'Ajoute';
  const result = r(top, den);
  const raw = rawFrac(top, den);
  const simpler = raw === frac(result) ? '' : ` (ou **${frac(result)}**)`;
  return [
    a[1] === b[1]
      ? `Regarde le bas : ${den} des deux côtés, les parts ont la même taille.`
      : `Écris les deux nombres avec ${den} en bas : ${rawFrac(a2, den)} et ${rawFrac(b2, den)}.`,
    `${verb} les nombres du haut : ${a2} ${op} ${b2} = ${top}.`,
    `Garde ${den} en bas : **${raw}**${simpler}.`,
  ];
}

function calcHint(a: Frac, b: Frac): string {
  if (a[1] === b[1]) return 'Les parts ont la même taille : ne change pas le nombre du bas.';
  if (a[1] === 1 || b[1] === 1) return 'Écris le nombre entier en fraction, avec le même bas que l’autre.';
  return `Cherche un nombre présent dans les tables de ${a[1]} et de ${b[1]}.`;
}

function demo(a: Frac, b: Frac, minus: boolean): Pick<QuestionDraft, 'demo'> {
  const { den, a2, b2 } = commonDen(a, b, minus);
  if (minus || den > 12 || a[1] === 1 || b[1] === 1 || a2 > den || b2 > den) return {};
  return {
    demo: {
      kind: 'fraction',
      parts: [
        { num: a2, den },
        { num: b2, den },
      ],
    },
  };
}

/** Niveaux 1 et 2 : QCM ; niveaux 3 et 4 : saisie. */
function calculation(rng: Rng, level: Level, minus: boolean): QuestionDraft {
  const [a, b] = operands(rng, level, minus);
  const op = minus ? '−' : '+';
  const { den, top } = commonDen(a, b, minus);
  const result = r(top, den);
  const common = { hint: calcHint(a, b), steps: calcSteps(a, b, minus), ...demo(a, b, minus) };
  if (level <= 2) {
    const correct = rawFrac(top, den);
    const candidates: Candidate[] = [
      ...mistakes(a, b, minus).map(([v, why]) => [frac(v), v, why] as const),
      [rawFrac(top, den * 2), r(top, den * 2), 'Le nombre du bas ne doit pas doubler.'],
      [rawFrac(top + 1, den), r(top + 1, den), 'Recompte les parts en haut.'],
      [rawFrac(top + 2, den), r(top + 2, den), 'Recompte les parts en haut.'],
    ];
    // Même bas : la somme des bas se montre telle qu'elle est écrite par l'élève.
    if (!minus)
      candidates.unshift([
        rawFrac(a[0] + b[0], a[1] + b[1]),
        r(a[0] + b[0], a[1] + b[1]),
        'On n’additionne pas les nombres du bas.',
      ]);
    return {
      prompt: `Choisis le résultat de ${show(a)} ${op} ${show(b)}.`,
      ...pickChoice(
        rng,
        correct,
        result,
        candidates.filter(([, v]) => v.n > 0),
        level === 1 ? 3 : 4,
      ),
      ...common,
      targetSeconds: level === 1 ? 20 : 40,
    };
  }
  return {
    prompt: `Calcule ${show(a)} ${op} ${show(b)}.`,
    answer: fraction(result),
    traps: traps(result, mistakes(a, b, minus)),
    ...common,
    targetSeconds: level === 3 ? 40 : 50,
  };
}

/** Deux parts d'un même tout, de bas différents, dont la somme reste inférieure à 1. */
function twoShares(rng: Rng): [Frac, Frac] {
  let a: Frac = [1, 2];
  let b: Frac = [1, 2];
  while (a[1] === b[1] || cmp(add(value(a), value(b)), r(1)) >= 0) {
    const d1 = rng.int(3, 8);
    const d2 = rng.int(3, 8);
    a = randomFrac(rng, [d1], d1 - 1);
    b = randomFrac(rng, [d2], d2 - 1);
  }
  return [a, b];
}

const ADD_STORIES = [
  (n: string, a: string, b: string) =>
    `${n} fait ${a} d’une randonnée le matin, puis ${b} l’après-midi. Calcule la fraction de la randonnée parcourue.`,
  (n: string, a: string, b: string) =>
    `${n} lit ${a} d’un livre lundi, puis ${b} mardi. Calcule la fraction du livre déjà lue.`,
  (n: string, a: string, b: string) =>
    `${n} peint ${a} d’un mur en bleu et ${b} du même mur en vert. Calcule la fraction du mur peinte.`,
  (n: string, a: string, b: string) =>
    `Au jardin, ${n} plante des fraises sur ${a} du terrain et des radis sur ${b}. Calcule la fraction plantée.`,
] as const;

const SUB_STORIES = [
  (n: string, a: string, b: string) =>
    `Une bouteille contient ${a} L d’eau. ${n} en boit ${b} L. Calcule la quantité restante, en litres.`,
  (n: string, a: string, b: string) =>
    `${n} a un ruban de ${a} m et en coupe ${b} m. Calcule la longueur restante, en mètres.`,
  (n: string, a: string, b: string) =>
    `${n} a ${a} kg de farine et en utilise ${b} kg. Calcule la masse restante, en kilogrammes.`,
] as const;

function calculation5(rng: Rng, minus: boolean): QuestionDraft {
  let [a, b] = twoShares(rng);
  while (minus && eq(value(a), value(b))) [a, b] = twoShares(rng);
  if (minus && cmp(value(a), value(b)) < 0) [a, b] = [b, a];
  const story = rng.pick(minus ? SUB_STORIES : ADD_STORIES);
  const result = minus ? sub(value(a), value(b)) : add(value(a), value(b));
  return {
    prompt: story(rng.pick(NAMES), show(a), show(b)),
    answer: fraction(result),
    traps: traps(result, mistakes(a, b, minus)),
    hint: calcHint(a, b),
    steps: [
      minus ? 'Repère le calcul : enlève ce qui est utilisé.' : 'Repère le calcul : ajoute les deux parts.',
      ...calcSteps(a, b, minus),
    ],
    ...demo(a, b, minus),
    targetSeconds: 70,
  };
}

function addSubSkill(id: string, title: string, minus: boolean): Skill {
  const op = minus ? '−' : '+';
  return skill(
    id,
    title,
    'Additionner et soustraire des fractions de dénominateurs quelconques',
    [
      `On ${minus ? 'enlève' : 'ajoute'} des parts de même taille : {5/7} ${op} {1/7} = {${minus ? 4 : 6}/7}.`,
      'Si les nombres du bas sont différents, mets d’abord les fractions au même **dénominateur**.',
    ],
    minus ? FRACTIONS.partage : FRACTIONS.histoire,
    (rng, level) => (level === 5 ? calculation5(rng, minus) : calculation(rng, level, minus)),
    { mental: true },
  );
}

export const addition = addSubSkill('m5-fractions-addition', 'Additionner des fractions', false);
export const soustraction = addSubSkill('m5-fractions-soustraction', 'Soustraire des fractions', true);

/* ——— Prendre une fraction d'un nombre ——— */

const shareSteps = (n: number, d: number, x: number): string[] => {
  const part = r(x, d);
  const result = mul(r(n), part);
  return [
    `Partage ${x} en ${d} parts égales : ${x} ÷ ${d} = ${fmt(part)}.`,
    n === 1 ? 'Prends une seule de ces parts.' : `Prends ${n} parts : ${n} × ${fmt(part)} = ${fmt(result)}.`,
    `Écris le résultat : **${fmt(result)}**.`,
  ];
};

const shareTraps = (n: number, d: number, x: number): [Rational, string][] => [
  [r(x, d), n === 1 ? `Partage bien ${x} en ${d}.` : `C’est une seule part : il en faut ${n}.`],
  [r(x * n), `Pense à partager ${x} en ${d}.`],
  [r(x - d), 'Prendre une fraction n’est pas soustraire.'],
];

function share12(rng: Rng, level: 1 | 2): QuestionDraft {
  const d = rng.int(level === 1 ? 2 : 3, level === 1 ? 5 : 8);
  const n = level === 1 ? 1 : rng.int(2, d - 1);
  const x = rng.int(3, 10) * d;
  const result = r((n * x) / d);
  const candidates: Candidate[] = [
    ...shareTraps(n, d, x).map(([v, why]) => [fmt(v), v, why] as const),
    [fmt(r(x - x / d)), r(x - x / d), 'Tu as enlevé une part au lieu de la prendre.'],
    [fmt(r(x * d)), r(x * d), 'Il faut diviser par le nombre du bas.'],
    [fmt(r(x + d)), r(x + d), 'Prendre une fraction n’est pas ajouter.'],
  ];
  return {
    prompt: `Choisis ${n === 1 ? 'le' : 'les'} ${rawFrac(n, d)} de ${x}.`,
    ...pickChoice(rng, fmt(result), result, candidates, level === 1 ? 3 : 4),
    hint: 'Le nombre du bas dit en combien de parts partager.',
    steps: shareSteps(n, d, x),
    targetSeconds: 20,
  };
}

/** Niveau 3 : résultat entier ; niveau 4 : résultat décimal, fraction parfois plus grande que 1. */
function share34(rng: Rng, level: 3 | 4): QuestionDraft {
  const d = level === 3 ? rng.int(3, 9) : rng.pick([2, 4, 5, 10]);
  let n = level === 3 ? rng.int(2, d - 1) : rng.int(1, d * 2 - 1);
  while (n % d === 0) n = rng.int(1, d * 2 - 1);
  const x = level === 3 ? rng.int(2, 12) * d : rng.int(1, 9) * d + rng.int(1, d - 1);
  const result = mul(r(n, d), r(x));
  return {
    prompt: `Calcule ${n === 1 ? 'le' : 'les'} ${rawFrac(n, d)} de ${x}.`,
    answer: num(result),
    traps: traps(result, shareTraps(n, d, x)),
    hint: 'Partage d’abord, puis prends le nombre de parts demandé.',
    steps: shareSteps(n, d, x),
    targetSeconds: level === 3 ? 25 : 40,
  };
}

const GROUPS = [
  ['Dans un club de', 'membres', 'viennent à vélo', 'Combien ne viennent pas à vélo ?'],
  ['Dans une boîte de', 'perles', 'sont rouges', 'Combien ne sont pas rouges ?'],
  ['Sur un parking de', 'places', 'sont occupées', 'Combien de places sont libres ?'],
  ['Dans un album de', 'photos', 'montrent des animaux', 'Combien ne montrent pas d’animaux ?'],
] as const;

function share5(rng: Rng): QuestionDraft {
  const d = rng.int(3, 8);
  // Au moins 2 parts : « les {1/6} » ne se dit pas.
  const n = rng.int(2, d - 1);
  const x = rng.int(3, 12) * d;
  const [start, things, state, question] = rng.pick(GROUPS);
  const taken = (n * x) / d;
  const left = x - taken;
  return {
    prompt: `${start} ${x} ${things}, les ${rawFrac(n, d)} ${state}. ${question}`,
    answer: num(left),
    traps: traps(r(left), [
      [taken, 'C’est le groupe cité : on demande les autres.'],
      [x - x / d, `Il faut prendre ${n} parts, pas une seule.`],
      [x - n, 'Calcule d’abord la fraction du nombre.'],
    ]),
    hint: 'Calcule d’abord la fraction du total, puis cherche le reste.',
    steps: [
      `Calcule une part : ${x} ÷ ${d} = ${x / d}.`,
      `Prends ${n} parts : ${n} × ${x / d} = ${taken}.`,
      `Enlève ce groupe du total : ${x} − ${taken} = **${left}**.`,
    ],
    targetSeconds: 60,
  };
}

export const dunNombre = skill(
  'm5-fractions-dun-nombre',
  'Prendre une fraction d’un nombre',
  'Prendre une fraction simple d’un nombre : le 1/3 de 18 ; le 1/4 de 12',
  [
    'Le **dénominateur** dit en combien de parts égales partager le nombre.',
    'Les {2/3} de 18 : une part vaut 18 ÷ 3 = 6, donc deux parts valent 12.',
  ],
  FRACTIONS.quantite,
  (rng, level) => {
    if (level <= 2) return share12(rng, level as 1 | 2);
    if (level <= 4) return share34(rng, level as 3 | 4);
    return share5(rng);
  },
  { mental: true },
);

/* ——— Problèmes ——— */

const WHOLES = [
  ['mange', 'd’une pizza', 'mangée'],
  ['mange', 'd’un gâteau', 'mangée'],
  ['peint', 'd’un mur', 'peinte'],
  ['range', 'd’une bibliothèque', 'rangée'],
  ['arrose', 'd’un potager', 'arrosée'],
] as const;

/** Niveaux 1 à 3 : même bas (total), puis « le reste », puis un bas double de l'autre. */
function problems123(rng: Rng, level: 1 | 2 | 3): QuestionDraft {
  const [first = 'Inès', second = 'Noah'] = rng.shuffle(NAMES);
  const [verb, of, done] = rng.pick(WHOLES);
  const d = rng.pick(level === 3 ? [3, 4, 5] : [5, 6, 8, 10]);
  const k = level === 3 ? 2 : 1;
  const den = d * k;
  const x = rng.int(1, level === 3 ? d - 2 : Math.floor((den - 1) / 2));
  const y = rng.int(1, Math.max(1, den - x * k - 1));
  const x2 = x * k;
  const used = x2 + y;
  const total = r(used, den);
  const askRest = level >= 2;
  const result = askRest ? sub(r(1), total) : total;
  const raw = rawFrac(askRest ? den - used : used, den);
  const simpler = raw === frac(result) ? '' : ` (ou **${frac(result)}**)`;
  return {
    prompt: `${first} ${verb} ${rawFrac(x, d)} ${of}. ${second} en ${verb} ${rawFrac(y, den)}. ${askRest ? 'Quelle fraction reste-t-il ?' : `Quelle fraction est ${done} en tout ?`}`,
    answer: fraction(result),
    traps: traps(result, [
      [r(x + y, d + den), 'On n’additionne pas les nombres du bas.'],
      ...(askRest
        ? ([[total, `Ça, c’est la part déjà ${done}. On demande le reste.`]] as [Rational, string][])
        : ([[sub(r(1), total), 'C’est le reste. On demande le total des deux parts.']] as [Rational, string][])),
    ]),
    hint: askRest
      ? `Ajoute d’abord les deux parts. Puis compare avec le tout, ${rawFrac(den, den)}.`
      : 'Ajoute les deux parts. Les morceaux ont la même taille.',
    demo: {
      kind: 'fraction',
      parts: [
        { num: x2, den },
        { num: y, den },
      ],
    },
    steps: [
      k === 1
        ? 'Regarde le bas : les parts ont la même taille.'
        : `Écris ${rawFrac(x, d)} avec ${den} en bas : ${rawFrac(x2, den)}.`,
      `Ajoute les deux parts : ${x2} + ${y} = ${used}, donc ${rawFrac(used, den)}.`,
      askRest
        ? `Enlève-les du tout : ${rawFrac(den, den)} − ${rawFrac(used, den)} = ${raw}.`
        : `Garde ${den} en bas : la taille des parts ne change pas.`,
      `Écris la réponse : **${raw}**${simpler}.`,
    ],
    targetSeconds: 60,
  };
}

function problem4(rng: Rng): QuestionDraft {
  const [a, b] = twoShares(rng);
  const [first = 'Inès', second = 'Noah'] = rng.shuffle(NAMES);
  const [verb, of, done] = rng.pick(WHOLES);
  const { den, a2, b2, top } = commonDen(a, b, false);
  const result = r(den - top, den);
  return {
    prompt: `${first} ${verb} ${show(a)} ${of}. ${second} en ${verb} ${show(b)}. Quelle fraction reste-t-il ?`,
    answer: fraction(result),
    traps: traps(result, [
      [r(top, den), `Ça, c’est la part déjà ${done}. On demande le reste.`],
      [sub(r(1), r(a[0] + b[0], a[1] + b[1])), 'On n’additionne pas les nombres du bas.'],
    ]),
    hint: 'Mets les deux parts au même dénominateur avant de les ajouter.',
    steps: [
      `Écris les deux parts avec ${den} en bas : ${rawFrac(a2, den)} et ${rawFrac(b2, den)}.`,
      `Ajoute-les : ${a2} + ${b2} = ${top}, donc ${rawFrac(top, den)}.`,
      `Enlève-les du tout : ${rawFrac(den, den)} − ${rawFrac(top, den)} = **${rawFrac(den - top, den)}**.`,
    ],
    targetSeconds: 90,
  };
}

const COLLECTIONS = [
  ['une boîte de', 'biscuits', 'mange', 'de biscuits'],
  ['un paquet de', 'cartes', 'prend', 'de cartes'],
  ['un sachet de', 'billes', 'prend', 'de billes'],
  ['une planche de', 'autocollants', 'utilise', 'd’autocollants'],
] as const;

function problem5(rng: Rng): QuestionDraft {
  const [a, b] = twoShares(rng);
  const { den, a2, b2 } = commonDen(a, b, false);
  const x = den * rng.int(1, den > 20 ? 2 : 4);
  const [box, things, verb, ofThings] = rng.pick(COLLECTIONS);
  const [first = 'Inès', second = 'Noah'] = rng.shuffle(NAMES);
  const one = (a2 * x) / den;
  const two = (b2 * x) / den;
  const left = x - one - two;
  return {
    prompt: `Dans ${box} ${x} ${things}, ${first} en ${verb} ${show(a)} et ${second} ${show(b)}. Combien reste-t-il ${ofThings} ?`,
    answer: num(left),
    traps: traps(r(left), [
      [one + two, 'C’est ce qui est déjà pris : on demande le reste.'],
      [x - one, `N’oublie pas la part de ${second}.`],
      [x - a[0] - b[0], 'Calcule d’abord chaque fraction du total.'],
    ]),
    hint: 'Calcule le nombre pris par chacune des deux personnes.',
    steps: [
      `Calcule la part de ${first} : ${show(a)} de ${x} = ${one}.`,
      `Calcule la part de ${second} : ${show(b)} de ${x} = ${two}.`,
      `Enlève les deux parts : ${x} − ${one} − ${two} = **${left}**.`,
    ],
    targetSeconds: 100,
  };
}

export const problemes = skill(
  'm5-fractions-problemes',
  'Problèmes avec des fractions',
  'Résoudre des problèmes avec des additions et soustractions de fractions',
  [
    'Le tout vaut 1 : coupé en 8 parts, c’est la **fraction** {8/8}.',
    'Si on prend {1/8} puis {3/8}, il reste {8/8} − {4/8} = {4/8}.',
  ],
  FRACTIONS.mesure,
  (rng, level) => {
    if (level <= 3) return problems123(rng, level as 1 | 2 | 3);
    if (level === 4) return problem4(rng);
    return problem5(rng);
  },
  { version: 3 },
);
