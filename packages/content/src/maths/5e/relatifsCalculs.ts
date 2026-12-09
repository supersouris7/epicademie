import { choice, num, traps } from '../../build.ts';
import { abs, add, cmp, fmt, fmtSigned, neg, r, sub, toNumber, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft, Rich } from '../../types.ts';
import { NAMES } from '../kit.ts';
import { sens } from './audit.ts';
import { skill, relative, counted, isNegative, total, nth } from './relatifsOutils.ts';

/* Additions, soustractions et enchaînements. */

/* ——— Additionner deux relatifs ——— */

function additionSteps(a: Rational, b: Rational): Rich[] {
  const s = add(a, b);
  const expression = `${fmtSigned(a)} + ${fmtSigned(b)}`;
  if (isNegative(a) === isNegative(b)) {
    return [
      `Regarde les signes : les deux sont ${isNegative(a) ? 'négatifs' : 'positifs'}.`,
      `Additionne les distances à zéro : ${fmt(abs(a))} + ${fmt(abs(b))} = ${fmt(abs(s))}.`,
      `Garde le signe commun : ${expression} = **${fmt(s)}**.`,
    ];
  }
  const [big, small] = cmp(abs(a), abs(b)) >= 0 ? [a, b] : [b, a];
  return [
    'Regarde les signes : ils sont contraires.',
    `Soustrais les distances à zéro : ${fmt(abs(big))} − ${fmt(abs(small))} = ${fmt(abs(s))}.`,
    s.n === 0
      ? `Conclus : deux opposés se compensent. ${expression} = **0**.`
      : `Prends le signe de ${fmtSigned(big)}, le plus loin de zéro : **${fmt(s)}**.`,
  ];
}

const additionTraps = (a: Rational, b: Rational): [Rational, Rich][] => {
  const same = isNegative(a) === isNegative(b);
  const s = add(a, b);
  return [
    [
      neg(s),
      same
        ? 'Le signe est faux : les deux nombres ont le même signe, garde-le.'
        : 'Le signe est faux : regarde le nombre le plus loin de zéro.',
    ],
    same
      ? [sub(abs(a), abs(b)), 'Les signes sont les mêmes : additionne les distances à zéro.']
      : [add(abs(a), abs(b)), 'Les signes sont contraires : soustrais les distances à zéro.'],
    [neg(add(abs(a), abs(b))), 'Vérifie les deux signes avant de choisir l’opération.'],
  ];
};

const ADDITION_HINT = 'Les deux nombres ont-ils le même signe ?';

/** Addition de deux relatifs à saisir. */
const addInput = (a: Rational, b: Rational, targetSeconds: number): QuestionDraft => ({
  prompt: `Calcule ${fmtSigned(a)} + ${fmtSigned(b)}.`,
  answer: num(add(a, b)),
  traps: traps(add(a, b), additionTraps(a, b)),
  hint: ADDITION_HINT,
  steps: additionSteps(a, b),
  targetSeconds,
});

function addition1(rng: Rng): QuestionDraft {
  if (rng.next() < 0.25) {
    const n = rng.int(2, 20);
    const m = rng.int(2, 20);
    const good = `${n} + (−${m})`;
    return {
      prompt: `Choisis la bonne écriture pour ajouter −${m} à ${n}.`,
      ...choice(rng, good, [
        { label: `${n} + −${m}`, why: 'Deux signes se suivent : les parenthèses sont indispensables.' },
        { label: `(−${n}) + ${m}`, why: `Le signe − appartient à ${m}, pas à ${n}.` },
      ]),
      hint: 'Deux signes ne doivent pas se toucher.',
      steps: [
        `Repère le nombre ajouté : −${m}.`,
        `Entoure-le de parenthèses : (−${m}).`,
        `Écris l’addition : **${good}**.`,
      ],
      targetSeconds: 15,
    };
  }
  const sign = rng.next() < 0.5 ? -1 : 1;
  const a = r(sign * rng.int(2, 12));
  const b = r(sign * rng.int(2, 12));
  const s = add(a, b);
  return {
    prompt: `Choisis le résultat de ${fmtSigned(a)} + ${fmtSigned(b)}.`,
    ...choice(rng, fmt(s), [
      { label: fmt(neg(s)), why: 'Les deux nombres ont le même signe : garde-le.' },
      { label: fmt(sub(a, b)), why: 'Même signe : additionne les distances à zéro.' },
    ]),
    hint: 'Imagine deux gains, ou deux pertes, qui s’ajoutent.',
    steps: additionSteps(a, b),
    targetSeconds: 12,
  };
}

function addition2(rng: Rng): QuestionDraft {
  const a = r(rng.int(2, 15) * (rng.next() < 0.5 ? -1 : 1));
  let b = r(rng.int(2, 15) * (isNegative(a) ? 1 : -1));
  while (cmp(abs(a), abs(b)) === 0) b = r(rng.int(2, 15) * (isNegative(a) ? 1 : -1));
  const s = add(a, b);
  const sum = add(abs(a), abs(b));
  return {
    prompt: `Choisis le résultat de ${fmtSigned(a)} + ${fmtSigned(b)}.`,
    ...choice(rng, fmt(s), [
      { label: fmt(neg(s)), why: 'Prends le signe du nombre le plus loin de zéro.' },
      { label: fmt(sum), why: 'Les signes sont contraires : les distances se soustraient.' },
      { label: fmt(neg(sum)), why: 'Les signes sont contraires : les distances se soustraient.' },
    ]),
    hint: ADDITION_HINT,
    steps: additionSteps(a, b),
    targetSeconds: 15,
  };
}

function addition3(rng: Rng): QuestionDraft {
  return addInput(relative(rng, 1, 20), relative(rng, 1, 20), 20);
}

function addition4(rng: Rng): QuestionDraft {
  // Nombres de décimales différentes : l'alignement de la virgule devient le piège.
  const a = relative(rng, 2, 20);
  const b = relative(rng, 1, 20);
  const [x, y] = rng.next() < 0.5 ? [a, b] : [b, a];
  return addInput(x, y, 35);
}

function addition5(rng: Rng): QuestionDraft {
  const a = relative(rng, 1, 9);
  let b = relative(rng, 1, 9);
  while (cmp(a, neg(b)) === 0) b = relative(rng, 1, 9);
  const s = add(a, b);
  const told = (v: Rational, down: string, up: string) => `${isNegative(v) ? down : up} de ${fmt(abs(v))}`;
  const story = rng.pick([
    {
      prompt: `La température ${told(a, 'baisse', 'monte')} °C, puis ${told(b, 'baisse', 'monte')} °C.`,
      unit: '°C',
      what: 'la variation totale',
    },
    {
      prompt: `Un drone ${told(a, 'descend', 'monte')} m, puis ${told(b, 'descend', 'monte')} m.`,
      unit: 'm',
      what: 'son déplacement total',
    },
    {
      prompt: `Le niveau d’un bassin ${told(a, 'baisse', 'monte')} cm, puis ${told(b, 'baisse', 'monte')} cm.`,
      unit: 'cm',
      what: 'la variation totale',
    },
  ]);
  return {
    prompt: `${story.prompt} Écris ${story.what} par un nombre relatif (en ${story.unit}).`,
    answer: num(s, story.unit),
    traps: traps(s, additionTraps(a, b)),
    hint: 'Écris une montée avec +, une baisse avec −.',
    steps: [
      `Traduis les deux changements : ${fmtSigned(a)} puis ${fmtSigned(b)}.`,
      `Écris l’addition : ${fmtSigned(a)} + ${fmtSigned(b)}.`,
      isNegative(a) === isNegative(b)
        ? `Additionne les distances et garde le signe : **${fmt(s)}**.`
        : `Soustrais les distances et garde le signe du plus loin : **${fmt(s)}**.`,
    ],
    targetSeconds: 40,
  };
}

export const addition = skill(
  'm5-relatifs-addition',
  'Additionner deux relatifs',
  'Additionner deux nombres décimaux relatifs. Connaitre et justifier les situations dans lesquelles des parenthèses sont indispensables au sens des écritures',
  [
    'Même signe : additionne les distances à zéro et garde ce signe, comme (−4) + (−3) = −7.',
    'Signes contraires : soustrais les distances et garde le signe du plus loin de zéro.',
    'Les parenthèses évitent que deux signes se suivent.',
  ],
  sens(
    'histoire',
    'Vers l’an 600, le savant Brahmagupta utilisait déjà des nombres négatifs.',
    'Premières apparitions des nombres négatifs avec Brahmagupta (600)',
  ),
  (rng, level) => {
    if (level === 1) return addition1(rng);
    if (level === 2) return addition2(rng);
    if (level === 3) return addition3(rng);
    if (level === 4) return addition4(rng);
    return addition5(rng);
  },
  { mental: true },
);

/* ——— Soustraire deux relatifs ——— */

const subtractionSteps = (a: Rational, b: Rational): Rich[] => [
  `Cherche l’opposé du nombre soustrait : ${fmtSigned(neg(b))}.`,
  `Remplace la soustraction par une addition : ${fmtSigned(a)} + ${fmtSigned(neg(b))}.`,
  `Calcule cette addition : **${fmt(sub(a, b))}**.`,
];

const subtractionTraps = (a: Rational, b: Rational): [Rational, Rich][] => [
  [add(a, b), `Soustraire ${fmtSigned(b)}, c’est ajouter son opposé ${fmtSigned(neg(b))}.`],
  [neg(sub(a, b)), 'Le signe est faux : vérifie l’ordre des nombres.'],
];

const SUBTRACTION_HINT = 'Transforme la soustraction en addition avec un opposé.';

const subInput = (a: Rational, b: Rational, targetSeconds: number): QuestionDraft => ({
  prompt: `Calcule ${fmtSigned(a)} − ${fmtSigned(b)}.`,
  answer: num(sub(a, b)),
  traps: traps(sub(a, b), subtractionTraps(a, b)),
  hint: SUBTRACTION_HINT,
  steps: subtractionSteps(a, b),
  targetSeconds,
});

function soustraction1(rng: Rng): QuestionDraft {
  const a = relative(rng, 0, 12);
  const b = relative(rng, 0, 12);
  const good = `${fmtSigned(a)} + ${fmtSigned(neg(b))}`;
  return {
    prompt: `Choisis l’addition égale à ${fmtSigned(a)} − ${fmtSigned(b)}.`,
    ...choice(rng, good, [
      { label: `${fmtSigned(a)} + ${fmtSigned(b)}`, why: 'Il faut ajouter l’opposé du second nombre.' },
      { label: `${fmtSigned(neg(a))} + ${fmtSigned(neg(b))}`, why: 'Le premier nombre ne change pas.' },
    ]),
    hint: 'Un seul nombre change de signe. Lequel ?',
    steps: [
      `Garde le premier nombre : ${fmtSigned(a)}.`,
      `Cherche l’opposé de ${fmtSigned(b)} : ${fmtSigned(neg(b))}.`,
      `Écris l’addition : **${good}**.`,
    ],
    targetSeconds: 15,
  };
}

function soustraction2(rng: Rng): QuestionDraft {
  const a = relative(rng, 0, 12);
  let b = relative(rng, 0, 12);
  while (cmp(abs(a), abs(b)) === 0) b = relative(rng, 0, 12);
  const d = sub(a, b);
  const s = add(a, b);
  return {
    prompt: `Choisis le résultat de ${fmtSigned(a)} − ${fmtSigned(b)}.`,
    ...choice(rng, fmt(d), [
      { label: fmt(s), why: 'Tu as additionné le nombre au lieu de son opposé.' },
      { label: fmt(neg(d)), why: 'Le signe est faux : vérifie l’ordre des nombres.' },
      { label: fmt(neg(s)), why: 'Transforme d’abord : seul le second nombre change de signe.' },
    ]),
    hint: SUBTRACTION_HINT,
    steps: subtractionSteps(a, b),
    targetSeconds: 20,
  };
}

function soustraction3(rng: Rng): QuestionDraft {
  return subInput(relative(rng, 1, 20), relative(rng, 1, 20), 25);
}

function soustraction4(rng: Rng): QuestionDraft {
  const a = relative(rng, 1, 20);
  const c = relative(rng, 2, 20);
  const missing = sub(c, a);
  return {
    prompt: `Complète : ${fmtSigned(a)} + … = ${fmtSigned(c)}`,
    answer: num(missing),
    traps: traps(missing, [
      [add(c, a), 'Pour trouver le terme manquant, soustrais le terme connu.'],
      [sub(a, c), 'L’ordre est inversé : pars du résultat, puis enlève le terme connu.'],
    ]),
    hint: 'Comment compléterais-tu 2 + … = 7 ?',
    steps: [
      `Écris la soustraction : ${fmtSigned(c)} − ${fmtSigned(a)}.`,
      `Remplace-la par une addition : ${fmtSigned(c)} + ${fmtSigned(neg(a))}.`,
      `Calcule le terme manquant : **${fmt(missing)}**.`,
    ],
    targetSeconds: 45,
  };
}

function soustraction5(rng: Rng): QuestionDraft {
  const start = relative(rng, 1, 12);
  let end = relative(rng, 1, 12);
  while (cmp(start, end) === 0) end = relative(rng, 1, 12);
  const change = sub(end, start);
  const story = rng.pick([
    {
      text: `La température passe de ${fmt(start)} °C à ${fmt(end)} °C.`,
      unit: '°C',
    },
    { text: `Un robot d’exploration passe de l’altitude ${fmt(start)} m à ${fmt(end)} m.`, unit: 'm' },
    { text: `Par rapport au repère zéro, l’eau d’un bassin passe de ${fmt(start)} cm à ${fmt(end)} cm.`, unit: 'cm' },
  ]);
  return {
    prompt: `${story.text} Calcule la variation : arrivée moins départ (en ${story.unit}).`,
    answer: num(change, story.unit),
    traps: traps(change, [
      [neg(change), 'Calcule bien arrivée moins départ, dans cet ordre.'],
      [add(end, start), 'Il faut soustraire le départ, pas l’ajouter.'],
    ]),
    hint: 'Une variation négative signifie que la valeur a baissé.',
    steps: [
      `Écris arrivée moins départ : ${fmtSigned(end)} − ${fmtSigned(start)}.`,
      `Ajoute l’opposé : ${fmtSigned(end)} + ${fmtSigned(neg(start))}.`,
      `Calcule la variation : **${fmt(change)}**.`,
    ],
    targetSeconds: 45,
  };
}

export const soustraction = skill(
  'm5-relatifs-soustraction',
  'Soustraire deux relatifs',
  'Soustraire deux nombres décimaux relatifs',
  [
    'Soustraire un nombre, c’est ajouter son **opposé**.',
    'Ainsi (+3) − (−5) devient (+3) + (+5), soit 8.',
    'Pour compléter une addition à trou, utilise une soustraction.',
  ],
  sens(
    'usage',
    'S’entraîner à additionner et soustraire prépare à multiplier et diviser les relatifs.',
    'Une pratique routinière de calculs additifs et soustractifs permet de se détacher progressivement des contextes familiers, ce qui est un préalable à une bonne compréhension de la multiplication et de la division',
  ),
  (rng, level) => {
    if (level === 1) return soustraction1(rng);
    if (level === 2) return soustraction2(rng);
    if (level === 3) return soustraction3(rng);
    if (level === 4) return soustraction4(rng);
    return soustraction5(rng);
  },
  { mental: true },
);

/* ——— Enchaîner additions et soustractions ——— */

/** Écriture simplifiée d'une somme : −3 + 7 − 5. */
const simplified = (terms: readonly Rational[]) =>
  terms.map((t, i) => (i === 0 ? fmt(t) : `${isNegative(t) ? '−' : '+'} ${fmt(abs(t))}`)).join(' ');

/** Écriture avec parenthèses ; `wrong` est le résultat obtenu en oubliant les opposés. */
function bracketed(rng: Rng, terms: readonly Rational[]) {
  let text = fmtSigned(nth(terms, 0));
  let wrong = nth(terms, 0);
  terms.slice(1).forEach((t, i) => {
    // Au moins une soustraction : la dernière si aucune n'a été tirée.
    const minus = rng.next() < 0.5 || (i === terms.length - 2 && !text.includes(' − '));
    text += minus ? ` − ${fmtSigned(neg(t))}` : ` + ${fmtSigned(t)}`;
    wrong = minus ? sub(wrong, t) : add(wrong, t);
  });
  return { text, wrong };
}

function groupSteps(terms: readonly Rational[]): Rich[] {
  const gains = terms.filter((t) => !isNegative(t));
  const losses = terms.filter(isNegative);
  const sum = (list: readonly Rational[]) =>
    list.length > 1 ? `${list.map((t) => fmt(abs(t))).join(' + ')} = ${fmt(abs(total(list)))}` : fmt(abs(total(list)));
  return [
    `Regroupe les positifs : ${sum(gains)}. Regroupe les négatifs : ${sum(losses)}.`,
    `Calcule : ${fmt(total(gains))} − ${fmt(abs(total(losses)))} = **${fmt(total(terms))}**.`,
  ];
}

function sommes12(rng: Rng, level: Level): QuestionDraft {
  const terms = Array.from({ length: level === 1 ? 3 : 4 }, () => relative(rng, 0, 10));
  if (!terms.some(isNegative)) terms[1] = neg(nth(terms, 1));
  const s = total(terms);
  const allAdded = total(terms.map(abs));
  const base = {
    steps: ['Regarde le signe placé devant chaque nombre.', ...groupSteps(terms)],
    hint: 'Mets les nombres précédés de + d’un côté, ceux précédés de − de l’autre.',
  };
  if (level === 1) {
    const opposite = s.n === 0 ? add(s, r(2)) : neg(s);
    return {
      ...base,
      prompt: `Choisis le résultat de ${simplified(terms)}.`,
      ...choice(rng, fmt(s), [
        {
          label: fmt(cmp(allAdded, opposite) === 0 ? add(s, r(1)) : allAdded),
          why: 'Les signes − comptent aussi.',
        },
        { label: fmt(opposite), why: 'Compare les positifs et les négatifs avant de choisir le signe.' },
      ]),
      targetSeconds: 25,
    };
  }
  return {
    ...base,
    prompt: `Calcule ${simplified(terms)}.`,
    answer: num(s),
    traps: traps(s, [
      [allAdded, 'Les nombres précédés de − se retirent.'],
      [neg(s), 'Compare les positifs et les négatifs pour trouver le signe.'],
    ]),
    targetSeconds: 30,
  };
}

function sommes34(rng: Rng, level: Level): QuestionDraft {
  const decimals = level === 3 ? 0 : 1;
  const terms = Array.from({ length: 4 }, () => relative(rng, decimals, 10));
  // Niveau 4 : deux termes opposés à repérer, dans un enchaînement de cinq nombres décimaux.
  if (level === 4) terms.splice(rng.int(1, 4), 0, neg(nth(terms, 0)));
  const s = total(terms);
  const { text, wrong } = bracketed(rng, terms);
  return {
    prompt: `Calcule ${text}.`,
    answer: num(s),
    traps: traps(s, [
      [wrong, 'Soustraire un nombre, c’est ajouter son opposé : revois les parenthèses.'],
      [neg(s), 'Compare les positifs et les négatifs pour trouver le signe.'],
    ]),
    hint:
      level === 3
        ? 'Enlève d’abord les parenthèses.'
        : 'Après les parenthèses, cherche deux nombres opposés qui se compensent.',
    steps: [`Simplifie les parenthèses : ${simplified(terms)}.`, ...groupSteps(terms)],
    targetSeconds: level === 3 ? 40 : 60,
  };
}

function sommes5(rng: Rng): QuestionDraft {
  const name = rng.pick(NAMES);
  const start = relative(rng, 0, 8);
  const moves = Array.from({ length: 3 }, () => relative(rng, 0, 9));
  const s = total([start, ...moves]);
  const place = rng.pick([
    {
      intro: `Dans un jeu vidéo, un ascenseur magique part de l’étage ${fmt(start)}.`,
      subject: 'Il',
      up: 'monte de',
      down: 'descend de',
      word: 'étage',
      end: 'son étage d’arrivée',
      unit: '',
    },
    {
      intro: `Dans un jeu, ${name} part de ${counted(toNumber(start), 'point')}.`,
      subject: name,
      up: 'gagne',
      down: 'perd',
      word: 'point',
      end: 'son score final',
      unit: 'points',
    },
    {
      intro: `Un matin, il fait ${fmt(start)} °C.`,
      subject: 'La température',
      up: 'monte de',
      down: 'baisse de',
      word: '',
      end: 'la température finale',
      unit: '°C',
    },
  ]);
  const told = moves.map((m) => {
    const size = toNumber(abs(m));
    return `${isNegative(m) ? place.down : place.up} ${place.word ? counted(size, place.word) : `${size} °C`}`;
  });
  const what = `${place.subject} ${told.join(', puis ')}.`;
  return {
    prompt: `${place.intro} ${what} Écris ${place.end}.`,
    answer: num(s, place.unit || undefined),
    traps: traps(s, [
      [total(moves), 'N’oublie pas la valeur de départ.'],
      [add(start, total(moves.map(abs))), 'Une descente ou une perte s’écrit avec un signe −.'],
    ]),
    hint: 'Écris tout le trajet en une seule somme, avec le départ.',
    steps: [`Écris la somme : ${simplified([start, ...moves])}.`, ...groupSteps([start, ...moves])],
    targetSeconds: 60,
  };
}

export const sommes = skill(
  'm5-relatifs-sommes',
  'Enchaîner additions et soustractions',
  'Additionner plusieurs nombres décimaux relatifs. Simplifier l’écriture de sommes comportant des parenthèses. Enchainer additions et soustractions de décimaux relatifs',
  [
    'Simplifie les parenthèses : + (−3) devient − 3, et − (−2) devient + 2.',
    'Regroupe ensuite les positifs d’un côté, les négatifs de l’autre.',
    'Dans −3 + 7 − 5 + 2, tu obtiens 9 − 8, soit 1.',
  ],
  sens(
    'histoire',
    'Au XVIIe siècle, l’existence des nombres négatifs était encore niée.',
    'des nombres négatifs avec Brahmagupta (600), dont l’existence était toujours niée au XVIIe siècle',
  ),
  (rng, level) => {
    if (level <= 2) return sommes12(rng, level);
    if (level === 3 || level === 4) return sommes34(rng, level);
    return sommes5(rng);
  },
  { mental: true, version: 3 },
);
