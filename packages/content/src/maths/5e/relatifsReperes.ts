import { choice, distinct, num, traps } from '../../build.ts';
import { abs, add, cmp, dec, fmt, neg, r, sub, toNumber, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Rich } from '../../types.ts';
import { sgn } from '../kit.ts';
import { sens } from './audit.ts';
import { skill, relative, capital, isNegative, orderOf, nth } from './relatifsOutils.ts';

/* Opposé et valeur absolue, droite graduée, comparaison. */

/* ——— Opposé, valeur absolue, signe ——— */

function vocab1(rng: Rng): QuestionDraft {
  const x = relative(rng, 0, 20);
  const o = neg(x);
  return {
    prompt: `Choisis l’**opposé** de ${fmt(x)}.`,
    ...choice(rng, fmt(o), [
      { label: fmt(x), why: 'C’est le nombre de départ : son opposé est de l’autre côté de zéro.' },
      { label: '0', why: 'Zéro est au milieu : l’opposé reste à la même distance de zéro.' },
    ]),
    hint: 'Imagine un miroir posé sur le zéro.',
    steps: [
      `Regarde le côté de ${fmt(x)} : il est ${isNegative(x) ? 'à gauche' : 'à droite'} de zéro.`,
      `Compte sa distance à zéro : ${fmt(abs(x))}.`,
      `Pars de zéro vers l’autre côté, à la même distance : **${fmt(o)}**.`,
    ],
    targetSeconds: 10,
  };
}

function vocab2(rng: Rng): QuestionDraft {
  const x = relative(rng, 1, 12);
  const a = abs(x);
  const negative = isNegative(x);
  const kind = rng.pick(['oppose', 'absolue', 'signe'] as const);
  const opposite = `Son opposé est ${fmt(neg(x))}.`;
  const distance = `Sa valeur absolue est ${fmt(a)}.`;
  const sign = `Il est strictement ${negative ? 'négatif' : 'positif'}.`;
  const good = { oppose: opposite, absolue: distance, signe: sign }[kind];
  return {
    prompt: `Choisis la phrase vraie sur le nombre ${fmt(x)}.`,
    ...choice(rng, good, [
      { label: `Son opposé est ${fmt(x)}.`, why: 'L’opposé change le signe du nombre.' },
      { label: `Sa valeur absolue est ${fmt(neg(a))}.`, why: 'Une distance à zéro n’est jamais négative.' },
      {
        label: `Il est strictement ${negative ? 'positif' : 'négatif'}.`,
        why: `Regarde son signe : ${fmt(x)} est ${negative ? 'plus petit' : 'plus grand'} que zéro.`,
      },
    ]),
    hint: 'Teste chaque phrase : signe, miroir, puis distance à zéro.',
    steps: [
      `Regarde le signe : ${fmt(x)} est ${negative ? 'plus petit' : 'plus grand'} que zéro.`,
      `Cherche son opposé, de l’autre côté de zéro : ${fmt(neg(x))}.`,
      `Mesure sa distance à zéro : ${fmt(a)}.`,
      `Choisis la phrase qui respecte ces trois points : **${good}**`,
    ],
    targetSeconds: 20,
  };
}

function vocab3(rng: Rng): QuestionDraft {
  const x = relative(rng, 1, 50);
  if (rng.next() < 0.5) {
    const o = neg(x);
    return {
      prompt: `Écris l’**opposé** de ${fmt(x)}.`,
      answer: num(o),
      traps: traps(o, [[x, 'L’opposé change le signe du nombre.']]),
      hint: 'La distance à zéro reste la même. Qu’est-ce qui change ?',
      steps: [`Repère le signe de ${fmt(x)}.`, 'Garde la même distance à zéro.', `Mets l’autre signe : **${fmt(o)}**.`],
      targetSeconds: 10,
    };
  }
  const a = abs(x);
  return {
    prompt: `Écris la **valeur absolue** de ${fmt(x)}.`,
    answer: num(a),
    traps: traps(a, [
      [neg(a), 'La valeur absolue est une distance à zéro : elle n’est jamais négative.'],
      [r(0), 'Zéro est le point de départ : compte la distance jusqu’au nombre.'],
    ]),
    hint: 'Pense à une distance entre le nombre et zéro.',
    steps: [
      `Place ${fmt(x)} sur une droite, par rapport à zéro.`,
      'Mesure la distance, sans tenir compte du côté.',
      `Écris cette distance : **${fmt(a)}**.`,
    ],
    targetSeconds: 10,
  };
}

function vocab4(rng: Rng): QuestionDraft {
  const x = relative(rng, 1, 30);
  const a = abs(x);
  const kind = rng.pick(['double', 'opposeAbsolue', 'retrouve'] as const);
  if (kind === 'double') {
    return {
      prompt: `Écris l’opposé de l’opposé de ${fmt(x)}.`,
      answer: num(x),
      traps: traps(x, [
        [neg(x), 'Tu n’as pris l’opposé qu’une fois : il faut le faire deux fois.'],
        [r(0), 'Prendre l’opposé n’enlève pas la distance à zéro.'],
      ]),
      hint: 'Avance étape par étape : un miroir, puis encore un miroir.',
      steps: [
        `Prends d’abord l’opposé de ${fmt(x)} : ${fmt(neg(x))}.`,
        `Prends ensuite l’opposé de ${fmt(neg(x))}.`,
        `Écris le nombre obtenu : **${fmt(x)}**.`,
      ],
      targetSeconds: 15,
    };
  }
  if (kind === 'opposeAbsolue') {
    return {
      prompt: `Écris l’opposé de la valeur absolue de ${fmt(x)}.`,
      answer: num(neg(a)),
      traps: traps(neg(a), [
        [a, 'C’est la valeur absolue : prends ensuite son opposé.'],
        [r(0), 'La valeur absolue n’est pas zéro ici : prends son opposé.'],
      ]),
      hint: 'Fais les deux transformations dans le bon ordre.',
      steps: [
        `Cherche d’abord la valeur absolue de ${fmt(x)} : ${fmt(a)}.`,
        `Prends ensuite l’opposé de ${fmt(a)}.`,
        `Écris le résultat : **${fmt(neg(a))}**.`,
      ],
      targetSeconds: 15,
    };
  }
  const negativeWanted = rng.next() < 0.5;
  const answer = negativeWanted ? neg(a) : a;
  return {
    prompt: `Un nombre strictement ${negativeWanted ? 'négatif' : 'positif'} a pour valeur absolue ${fmt(a)}. Écris ce nombre.`,
    answer: num(answer),
    traps: traps(answer, [
      [neg(answer), `On veut un nombre strictement ${negativeWanted ? 'négatif' : 'positif'} : vérifie son signe.`],
      [r(0), 'Zéro n’est ni strictement positif ni strictement négatif.'],
    ]),
    hint: 'Deux nombres sont à cette distance de zéro. Lequel a le bon signe ?',
    steps: [
      `Cherche les nombres à la distance ${fmt(a)} de zéro.`,
      `Repère les deux possibles : ${fmt(a)} et ${fmt(neg(a))}.`,
      `Garde le nombre strictement ${negativeWanted ? 'négatif' : 'positif'} : **${fmt(answer)}**.`,
    ],
    targetSeconds: 20,
  };
}

function vocab5(rng: Rng): QuestionDraft {
  const kind = rng.pick(['altitude', 'releves'] as const);
  if (kind === 'altitude') {
    const h = dec(rng.int(11, 95), 1);
    const [low, high] = rng.pick([
      ['un poisson', 'un oiseau'],
      ['un plongeur', 'un drone'],
      ['une épave', 'un phare'],
      ['un sous-marin', 'un cerf-volant'],
    ] as const);
    const askHigh = rng.next() < 0.5;
    const given = askHigh ? neg(h) : h;
    const answer = neg(given);
    return {
      prompt: `Le niveau de la mer est à l’altitude 0. ${capital(askHigh ? low : high)} est à l’altitude ${fmt(given)} m. ${capital(askHigh ? high : low)} est à l’altitude opposée. Écris cette altitude (en m).`,
      answer: num(answer, 'm'),
      traps: traps(answer, [
        [given, 'L’altitude opposée est de l’autre côté du niveau de la mer.'],
        [r(0), 'L’altitude 0 est la surface : reste à la même distance que le premier.'],
      ]),
      hint: 'La surface de la mer sert de miroir.',
      steps: [
        `Repère la distance à la surface : ${fmt(h)} m.`,
        `Change de côté : passe ${askHigh ? 'au-dessus' : 'au-dessous'} de la mer.`,
        `Écris l’altitude avec son signe : **${fmt(answer)}** m.`,
      ],
      targetSeconds: 25,
    };
  }
  const cold = neg(r(rng.int(9, 18)));
  const mild = r(rng.int(1, 8));
  let slight = neg(r(rng.int(1, 8)));
  while (cmp(abs(slight), mild) === 0) slight = neg(r(rng.int(1, 8)));
  const values = rng.shuffle([cold, mild, slight]);
  const farthest = rng.next() < 0.5;
  const near = cmp(abs(mild), abs(slight)) <= 0 ? mild : slight;
  const target = farthest ? cold : near;
  return {
    prompt: `Trois températures : ${values.map(fmt).join(' °C ; ')} °C. Écris celle dont la valeur absolue est la plus ${farthest ? 'grande' : 'petite'} (en °C).`,
    answer: num(target, '°C'),
    traps: traps(target, [
      [abs(target), 'On demande la température elle-même : garde son signe.'],
      [farthest ? mild : cold, 'Compare les distances à zéro, sans regarder le signe.'],
    ]),
    hint: 'Calcule la distance à zéro de chaque température.',
    steps: [
      `Calcule les valeurs absolues : ${values.map((v) => fmt(abs(v))).join(' ; ')}.`,
      `Repère la plus ${farthest ? 'grande' : 'petite'} : ${fmt(abs(target))}.`,
      `Retrouve la température correspondante, avec son signe : **${fmt(target)}** °C.`,
    ],
    targetSeconds: 30,
  };
}

export const vocab = skill(
  'm5-relatifs-vocab',
  'Opposé, valeur absolue, signe',
  'Définir l’opposé et la valeur absolue d’un nombre. Définir la notion de nombre positif, strictement positif, négatif, strictement négatif',
  [
    'L’**opposé** d’un nombre est à la même distance de zéro, de l’autre côté : l’opposé de −7 est 7.',
    'La **valeur absolue** est la distance à zéro : celle de −3,5 est 3,5.',
    'Zéro est positif et négatif, mais ni **strictement** positif, ni strictement négatif.',
  ],
  sens(
    'savais-tu',
    'Les nombres relatifs permettent de faire toutes les soustractions.',
    'Les nombres relatifs sont introduits afin de rendre possible toutes les soustractions',
  ),
  (rng, level) => {
    if (level === 1) return vocab1(rng);
    if (level === 2) return vocab2(rng);
    if (level === 3) return vocab3(rng);
    if (level === 4) return vocab4(rng);
    return vocab5(rng);
  },
  { mental: true },
);

/* ——— Droite graduée ——— */

const NAMES_ON_LINE = ['A', 'B', 'C', 'D'];

/** Valeur d'une graduation, écrite avec le nombre de traits par unité. */
const stepText = (subdivisions: number) => fmt(r(1, subdivisions));

/** Points à des graduations distinctes, assez écartés pour que leurs noms restent lisibles. */
function spread(rng: Rng, count: number, min: number, max: number, sub_: number): Rational[] {
  const ticks = (max - min) * sub_;
  const gap = Math.ceil(ticks / 12);
  const picked: number[] = [];
  while (picked.length < count) {
    const t = rng.int(1, ticks - 1);
    if (t !== -min * sub_ && picked.every((p) => Math.abs(p - t) >= gap)) picked.push(t);
  }
  return picked.map((t) => r(min * sub_ + t, sub_));
}

function numberLine(min: number, max: number, sub_: number, labels: number[], values: readonly Rational[]) {
  return {
    kind: 'numberLine' as const,
    min,
    max,
    subdivisions: sub_,
    labels,
    points: values.map((v, i) => ({ name: NAMES_ON_LINE[i] ?? '?', at: toNumber(v) })),
  };
}

const readSteps = (name: string, at: Rational, subdivisions: number): Rich[] => [
  `Compte les intervalles entre 0 et 1 : un trait vaut ${stepText(subdivisions)}.`,
  `Compte les traits de 0 jusqu’à ${name} : il y en a ${Math.abs((at.n * subdivisions) / at.d)}.`,
  `Regarde le côté : ${name} est ${isNegative(at) ? 'à gauche' : 'à droite'} de zéro.`,
  `Écris l’abscisse de ${name} : **${fmt(at)}**.`,
];

function droite1(rng: Rng): QuestionDraft {
  const a = nth(spread(rng, 1, -6, 6, 1), 0);
  const near = isNegative(a) ? sub(a, r(1)) : add(a, r(1));
  return {
    prompt: 'Choisis l’abscisse du point **A**.',
    figure: numberLine(-6, 6, 1, [-1, 0, 1], [a]),
    ...choice(rng, fmt(a), [
      { label: fmt(neg(a)), why: 'Regarde le côté : à gauche de zéro, les nombres sont négatifs.' },
      { label: fmt(near), why: 'Compte les intervalles depuis zéro, pas les traits avec le zéro.' },
    ]),
    hint: 'Pars de zéro et regarde de quel côté se trouve A.',
    steps: readSteps('A', a, 1),
    targetSeconds: 15,
  };
}

function droite2(rng: Rng): QuestionDraft {
  let values = spread(rng, 4, -4, 4, 2);
  // L'opposé du nombre cherché est aussi sur la droite : c'est l'erreur typique à écarter.
  while (values.slice(1).some((v) => cmp(abs(v), abs(nth(values, 0))) === 0)) values = spread(rng, 4, -4, 4, 2);
  const target = nth(values, 0);
  values = [target, neg(target), ...values.slice(1, 3)];
  const shown = values.toSorted(cmp);
  const good = nth(
    NAMES_ON_LINE,
    shown.findIndex((v) => cmp(v, target) === 0),
  );
  return {
    prompt: `Choisis le point d’abscisse **${fmt(target)}**.`,
    figure: numberLine(-4, 4, 2, [-1, 0, 1], shown),
    ...choice(
      rng,
      good,
      shown
        .map((v, i) => ({
          label: nth(NAMES_ON_LINE, i),
          why: `Le point ${NAMES_ON_LINE[i]} a pour abscisse ${fmt(v)}.`,
        }))
        .filter((o) => o.label !== good),
      true,
    ),
    hint: 'Choisis d’abord le bon côté de zéro. Puis compte les traits.',
    steps: [
      `Compte les intervalles entre 0 et 1 : un trait vaut ${stepText(2)}.`,
      `Regarde le signe : va ${isNegative(target) ? 'à gauche' : 'à droite'} de zéro.`,
      `Avance de ${Math.abs((target.n * 2) / target.d)} traits depuis zéro.`,
      `Lis le nom du point : **${good}**.`,
    ],
    targetSeconds: 25,
  };
}

function droite3(rng: Rng): QuestionDraft {
  const per = rng.pick([2, 5]);
  const a = nth(spread(rng, 1, -3, 3, per), 0);
  return {
    prompt: 'Écris l’abscisse du point **A**.',
    figure: numberLine(-3, 3, per, [-1, 0, 1], [a]),
    answer: num(a),
    traps: traps(a, [
      [neg(a), 'Regarde le côté : à gauche de zéro, les nombres sont négatifs.'],
      [r((a.n * per) / a.d), `Un trait vaut ${stepText(per)}, pas 1.`],
    ]),
    hint: 'Combien vaut un petit trait ?',
    steps: readSteps('A', a, per),
    targetSeconds: 25,
  };
}

function droite4(rng: Rng): QuestionDraft {
  const per = rng.pick([4, 5, 10]);
  const left = rng.next() < 0.5 ? rng.int(-9, -5) : rng.int(3, 6);
  const right = left + 2;
  let t = rng.int(1, 2 * per - 1);
  while (t % per === 0) t = rng.int(1, 2 * per - 1);
  const a = r(left * per + t, per);
  // Erreur typique : compter la partie décimale dans le mauvais sens depuis l'entier de gauche.
  const unit = left + Math.floor(t / per);
  const rest = r(t % per, per);
  const mirrored = isNegative(a) ? sub(r(unit), rest) : sub(r(unit + 1), rest);
  return {
    prompt: 'Écris l’abscisse du point **A** (zéro n’est pas dessiné).',
    figure: numberLine(left, right, per, [left, left + 1], [a]),
    answer: num(a),
    traps: traps(a, [
      [mirrored, 'Les nombres augmentent toujours vers la droite : compte dans ce sens.'],
      [r(left * 10 + t, 10), `Vérifie la valeur d’un trait : ici, il vaut ${stepText(per)}.`],
      [neg(a), 'Regarde les nombres écrits : ils donnent le signe.'],
    ]),
    hint: 'Pars d’un nombre écrit et avance vers la droite.',
    steps: [
      `Compte les intervalles entre ${sgn(left)} et ${sgn(left + 1)} : un trait vaut ${stepText(per)}.`,
      `Pars de ${sgn(left)} et compte ${t} traits vers la droite.`,
      `Calcule : ${sgn(left)} + ${fmt(r(t, per))}. Écris **${fmt(a)}**.`,
    ],
    targetSeconds: 40,
  };
}

function droite5(rng: Rng): QuestionDraft {
  const per = rng.pick([2, 5]);
  const values = spread(rng, 2, -4, 4, per);
  const [a, b] = [nth(values, 0), nth(values, 1)];
  const kind = rng.pick(['oppose', 'distance', 'basse'] as const);
  const figure = numberLine(-4, 4, per, [-1, 0, 1], values);
  if (kind === 'oppose') {
    const answer = neg(a);
    return {
      prompt: `La droite montre des altitudes en mètres. Un point M est à l’altitude opposée de celle de A. Écris cette altitude (en m).`,
      figure,
      answer: num(answer, 'm'),
      traps: traps(answer, [
        [a, 'C’est l’altitude de A : prends ensuite son opposé.'],
        [abs(a), 'L’opposé change de côté : vérifie le signe.'],
      ]),
      hint: 'Lis d’abord A, puis place son miroir de l’autre côté de zéro.',
      steps: [
        `Compte les traits : un trait vaut ${stepText(per)} m.`,
        `Lis l’altitude de A : ${fmt(a)} m.`,
        `Prends son opposé : **${fmt(answer)}** m.`,
      ],
      targetSeconds: 40,
    };
  }
  if (kind === 'distance') {
    const answer = abs(a);
    return {
      prompt: `La droite montre des températures en °C. Écris la distance entre la température A et zéro (en °C).`,
      figure,
      answer: num(answer, '°C'),
      traps: traps(answer, [
        [neg(answer), 'Une distance n’est jamais négative.'],
        [r((answer.n * per) / answer.d), `Un trait vaut ${stepText(per)} °C, pas 1 °C.`],
      ]),
      hint: 'On te demande une distance, pas la température.',
      steps: [
        `Compte les traits : un trait vaut ${stepText(per)} °C.`,
        `Lis l’abscisse de A : ${fmt(a)}.`,
        `Prends sa valeur absolue : **${fmt(answer)}** °C.`,
      ],
      targetSeconds: 40,
    };
  }
  const low = cmp(a, b) < 0 ? a : b;
  const high = cmp(a, b) < 0 ? b : a;
  return {
    prompt: 'Les points A et B sont deux températures en °C. Écris la température la plus froide (en °C).',
    figure,
    answer: num(low, '°C'),
    traps: traps(low, [
      [high, 'La plus froide est la plus à gauche sur la droite.'],
      [neg(low), 'Regarde le côté de zéro pour choisir le signe.'],
    ]),
    hint: 'Sur cette droite, plus froid veut dire plus à gauche.',
    steps: [
      `Compte les traits : un trait vaut ${stepText(per)} °C.`,
      'Repère le point le plus à gauche : c’est le plus froid.',
      `Lis son abscisse : **${fmt(low)}** °C.`,
    ],
    targetSeconds: 35,
  };
}

export const droite = skill(
  'm5-relatifs-droite',
  'Relatifs sur une droite graduée',
  'Lire l’abscisse d’un nombre relatif sur une droite graduée et placer un nombre relatif d’abscisse donnée',
  [
    'L’**abscisse** d’un point est le nombre qui le repère sur la droite.',
    'À gauche de zéro elle est négative, à droite elle est positive.',
    'Cherche d’abord ce que vaut une **graduation**, puis compte depuis un nombre écrit.',
  ],
  sens(
    'usage',
    'Les relatifs représentent des températures ou des altitudes plus basses que zéro.',
    'représenter des grandeurs observables qui peuvent prendre des valeurs inférieures à zéro (température, temps, altitude, etc.)',
  ),
  (rng, level) => {
    if (level === 1) return droite1(rng);
    if (level === 2) return droite2(rng);
    if (level === 3) return droite3(rng);
    if (level === 4) return droite4(rng);
    return droite5(rng);
  },
);

/* ——— Comparer et ranger ——— */

const compareSign = (a: Rational, b: Rational) => ['<', '=', '>'][cmp(a, b) + 1] ?? '=';

const PLACES = ['le lac', 'le col', 'la vallée', 'le plateau', 'la forêt', 'le village', 'le refuge', 'le pré'];

const chain = (sorted: readonly Rational[], sign: '<' | '>') => sorted.map(fmt).join(` ${sign} `);

function comparer1(rng: Rng): QuestionDraft {
  const a = relative(rng, 0, 10);
  let b = relative(rng, 0, 10);
  while (cmp(a, b) === 0) b = relative(rng, 0, 10);
  const good = compareSign(a, b);
  return {
    prompt: `Choisis le signe : ${fmt(a)} … ${fmt(b)}`,
    ...choice(
      rng,
      good,
      ['<', '=', '>']
        .filter((s) => s !== good)
        .map((label) => ({
          label,
          why:
            label === '='
              ? 'Ces deux nombres sont à des places différentes sur la droite.'
              : `${fmt(a)} est ${cmp(a, b) < 0 ? 'à gauche' : 'à droite'} de ${fmt(b)} sur la droite graduée.`,
        })),
      true,
    ),
    hint: 'Pense à un thermomètre : quelle température est la plus froide ?',
    steps: [
      `Place ${fmt(a)} et ${fmt(b)} sur une droite graduée.`,
      `Regarde : ${fmt(a)} est ${cmp(a, b) < 0 ? 'à gauche' : 'à droite'} de ${fmt(b)}.`,
      `Écris le signe : **${fmt(a)} ${good} ${fmt(b)}**.`,
    ],
    targetSeconds: 10,
  };
}

function comparer2(rng: Rng): QuestionDraft {
  const askMin = rng.next() < 0.5;
  const negatives = distinct(rng, askMin ? 3 : 2, () => rng.int(1, 15)).map((n) => r(-n));
  const positives = distinct(rng, 4 - negatives.length, () => rng.int(1, 15)).map((n) => r(n));
  const values = rng.shuffle([...negatives, ...positives]);
  const sorted = values.toSorted(cmp);
  const target = askMin ? nth(sorted, 0) : nth(sorted, 3);
  return {
    prompt: `Choisis le nombre le plus **${askMin ? 'petit' : 'grand'}**.`,
    ...choice(
      rng,
      fmt(target),
      values
        .filter((v) => cmp(v, target) !== 0)
        .map((v) => ({
          label: fmt(v),
          why:
            askMin && isNegative(v)
              ? 'Pour des négatifs, le plus loin de zéro est le plus petit.'
              : `${fmt(target)} est plus ${askMin ? 'à gauche' : 'à droite'} sur la droite graduée.`,
        })),
    ),
    hint: `Cherche le nombre le plus à ${askMin ? 'gauche' : 'droite'} sur la droite.`,
    steps: [
      'Sépare les négatifs et les positifs.',
      `Range-les du plus petit au plus grand : ${chain(sorted, '<')}.`,
      `Prends le ${askMin ? 'premier' : 'dernier'} : **${fmt(target)}**.`,
    ],
    targetSeconds: 15,
  };
}

function comparer3(rng: Rng): QuestionDraft {
  // Deux négatifs au moins : c'est là que l'ordre s'inverse par rapport aux distances à zéro.
  const negatives = distinct(rng, 2, () => neg(abs(relative(rng, 1, 10))), fmt);
  const others = distinct(rng, 2, () => relative(rng, 1, 10), fmt);
  const values = [...negatives, ...others];
  if (new Set(values.map(fmt)).size < 4) return comparer3(rng);
  const sorted = values.toSorted(cmp);
  return {
    prompt: `Range dans l’**ordre croissant** : ${rng.shuffle(sorted).map(fmt).join(' ; ')}.`,
    answer: orderOf(rng, sorted.map(fmt)),
    hint: 'Commence par le nombre le plus à gauche sur la droite graduée.',
    steps: [
      'Sépare les négatifs et les positifs.',
      'Range les négatifs : le plus loin de zéro vient en premier.',
      sorted.every(isNegative)
        ? `Vérifie qu’il n’y a aucun positif, puis écris : **${chain(sorted, '<')}**.`
        : `Ajoute les positifs et écris : **${chain(sorted, '<')}**.`,
    ],
    targetSeconds: 30,
  };
}

function comparer4(rng: Rng): QuestionDraft {
  const unit = rng.int(1, 9);
  const d = rng.int(1, 8);
  // Nombres très proches, à une et deux décimales : −3,4 et −3,35 par exemple.
  const close = [
    r(-(unit * 100 + d * 10), 100),
    r(-(unit * 100 + d * 10 + 5), 100),
    r(-(unit * 100 + d), 100),
    r(unit * 100 + d, 100),
    r(unit * 100 + d * 10, 100),
  ];
  const sorted = close.toSorted(cmp).toReversed();
  return {
    prompt: `Range dans l’**ordre décroissant** : ${rng.shuffle(sorted).map(fmt).join(' ; ')}.`,
    answer: orderOf(rng, sorted.map(fmt)),
    hint: 'Écris tous les nombres avec deux chiffres après la virgule.',
    steps: [
      'Écris deux chiffres après la virgule pour chaque nombre.',
      'Place d’abord les positifs, du plus grand au plus petit.',
      'Range les négatifs : le plus proche de zéro passe avant.',
      `Écris le rangement : **${chain(sorted, '>')}**.`,
    ],
    targetSeconds: 45,
  };
}

function comparer5(rng: Rng): QuestionDraft {
  const places = rng.shuffle(PLACES).slice(0, 5);
  const temps = distinct(
    rng,
    5,
    () => relative(rng, 1, 12),
    (v) => fmt(v),
  );
  const coldFirst = rng.next() < 0.5;
  const ranked = places
    .map((place, i) => ({ place, t: nth(temps, i) }))
    .toSorted((x, y) => (coldFirst ? cmp(x.t, y.t) : cmp(y.t, x.t)));
  return {
    prompt: `Un matin, on relève les températures de cinq lieux. Range les lieux du plus ${coldFirst ? 'froid au plus chaud' : 'chaud au plus froid'}.`,
    figure: {
      kind: 'table',
      header: true,
      rows: [
        ['Lieu', ...places],
        ['°C', ...temps.map(fmt)],
      ],
    },
    answer: orderOf(
      rng,
      ranked.map((x) => x.place),
    ),
    hint: 'Range d’abord les températures, puis écris les lieux.',
    steps: [
      'Lis la température de chaque lieu dans le tableau.',
      `Range les températures : ${chain(
        ranked.map((x) => x.t),
        coldFirst ? '<' : '>',
      )}.`,
      `Remplace chaque température par son lieu : **${ranked.map((x) => x.place).join(', ')}**.`,
    ],
    targetSeconds: 60,
  };
}

export const comparer = skill(
  'm5-relatifs-comparer',
  'Comparer et ranger des relatifs',
  'Comparer et ranger dans l’ordre croissant et décroissant des nombres décimaux relatifs',
  [
    'Sur la droite graduée, le plus grand nombre est le plus à droite.',
    'Un nombre négatif est toujours plus petit qu’un nombre positif.',
    'Ranger dans l’**ordre croissant**, c’est aller du plus petit au plus grand : −8 < −3.',
  ],
  sens(
    'usage',
    'Des températures et des altitudes peuvent descendre sous zéro : les relatifs les décrivent.',
    'des grandeurs observables qui peuvent prendre des valeurs inférieures à zéro (température, temps, altitude, etc.)',
  ),
  (rng, level) => {
    if (level === 1) return comparer1(rng);
    if (level === 2) return comparer2(rng);
    if (level === 3) return comparer3(rng);
    if (level === 4) return comparer4(rng);
    return comparer5(rng);
  },
  { mental: true },
);
