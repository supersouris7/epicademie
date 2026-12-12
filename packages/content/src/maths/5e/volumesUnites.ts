import { num, traps } from '../../build.ts';
import { dec, div, fmt, mul, r, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft, Trap } from '../../types.ts';
import { NOMBRES } from '../sens-faits.ts';
import { pickChoice, type Candidate } from './fractionsOutils.ts';
import { nth, skill } from './relatifsOutils.ts';

/* ——— Unités de volume et de contenance ——— */

/** `p` : exposant de dix qui range les unités (1 L = 1 dm^3 = 10^6 de l'unité p = 0 ; 1 mL = 1 cm^3). */
const UNITS = [
  { u: 'm^3', p: 9 },
  { u: 'dm^3', p: 6 },
  { u: 'cm^3', p: 3 },
  { u: 'L', p: 6 },
  { u: 'cL', p: 4 },
  { u: 'mL', p: 3 },
] as const;
type Unit = (typeof UNITS)[number];
const named = (names: readonly string[]) => UNITS.filter((u) => names.includes(u.u));

const POOL = {
  1: named(['L', 'cL', 'mL']),
  2: named(['L', 'mL', 'dm^3', 'cm^3']),
  3: named(['L', 'cL', 'mL', 'dm^3', 'cm^3']),
  4: UNITS,
} as const;

const convert = (x: Rational, from: Unit, to: Unit): Rational => {
  const power = from.p - to.p;
  return power >= 0 ? mul(x, r(10 ** power)) : div(x, r(10 ** -power));
};

function steps(x: Rational, from: Unit, to: Unit, result: Rational): string[] {
  const power = from.p - to.p;
  return [
    `Place ${fmt(x)} dans le tableau : le chiffre des unités va dans la colonne ${from.u}.`,
    power > 0
      ? `Observe : ${to.u} est une unité plus petite que ${from.u}, donc le nombre devient ${fmt(10 ** power)} fois plus grand.`
      : power < 0
        ? `Observe : ${to.u} est une unité plus grande que ${from.u}, donc le nombre devient ${fmt(10 ** -power)} fois plus petit.`
        : `Observe : ${from.u} et ${to.u} désignent le même volume, donc le nombre ne change pas.`,
    `Lis le nombre jusqu’à la colonne ${to.u}${power > 0 ? ' et complète les cases vides par des 0' : ''}.`,
    `Écris le résultat : ${fmt(x)} ${from.u} = **${fmt(result)} ${to.u}**.`,
  ];
}

const WRONG_WAY = (power: number) =>
  power >= 0
    ? 'Mauvais sens : vers une unité plus petite, le nombre devient plus grand.'
    : 'Mauvais sens : vers une unité plus grande, le nombre devient plus petit.';

function pair(rng: Rng, pool: readonly Unit[], draw: () => Rational, need?: string) {
  let from: Unit = nth(pool, 0);
  let to: Unit = nth(pool, 1);
  let x = r(1);
  let result = r(1);
  // On évite les résultats peu réalistes (plus de 4 décimales ou plus de 10 millions).
  for (let guard = 0; guard < 80; guard++) {
    [from, to] = rng.shuffle([...pool]).slice(0, 2) as [Unit, Unit];
    x = draw();
    result = convert(x, from, to);
    if (need && from.u !== need && to.u !== need) continue;
    if (10 ** 4 % result.d === 0 && result.n / result.d < 1e7) break;
  }
  return { from, to, x, result };
}

const HINT = (x: Rational, from: Unit) =>
  `Utilise le tableau de conversion : place le chiffre des unités de ${fmt(x)} sous ${from.u}.`;

function qcm(rng: Rng, level: 1 | 2): QuestionDraft {
  const { from, to, x, result } = pair(rng, POOL[level], () => r(rng.int(1, 9)));
  const power = from.p - to.p;
  const wrongWay = power >= 0 ? div(x, r(10 ** power)) : mul(x, r(10 ** -power));
  const options: Candidate[] = [
    [fmt(wrongWay), wrongWay, WRONG_WAY(power)],
    [
      fmt(mul(result, r(10))),
      mul(result, r(10)),
      'Ce nombre est 10 fois trop grand : compte bien les colonnes du tableau.',
    ],
    [
      fmt(div(result, r(10))),
      div(result, r(10)),
      'Ce nombre est 10 fois trop petit : compte bien les colonnes du tableau.',
    ],
    [
      fmt(mul(result, r(100))),
      mul(result, r(100)),
      'Ce nombre est 100 fois trop grand : compte bien les colonnes du tableau.',
    ],
  ];
  return {
    prompt: `Complète : ${fmt(x)} ${from.u} = … ${to.u}`,
    ...pickChoice(rng, fmt(result), result, options, level === 1 ? 3 : 4),
    hint: HINT(x, from),
    demo: { kind: 'conversion', table: 'volume', value: x, from: from.u, to: to.u },
    steps: steps(x, from, to, result),
    targetSeconds: level === 1 ? 20 : 25,
  };
}

function saisie(rng: Rng, level: 3 | 4): QuestionDraft {
  const { from, to, x, result } = pair(
    rng,
    POOL[level],
    () => dec(rng.int(11, 99), 1),
    level === 4 ? 'm^3' : undefined,
  );
  const power = from.p - to.p;
  const t: Trap[] = traps(result, [
    [power >= 0 ? div(x, r(10 ** power)) : mul(x, r(10 ** -power)), WRONG_WAY(power)],
    ...(from.u.includes('^3') && to.u.includes('^3')
      ? [
          [
            power >= 0 ? mul(x, r(10 ** (power / 3))) : div(x, r(10 ** (-power / 3))),
            'Pour les volumes, on multiplie par 1 000 (et non 10) d’une unité à la suivante.',
          ] as const,
        ]
      : []),
  ]);
  return {
    prompt: `Complète : ${fmt(x)} ${from.u} = … ${to.u}`,
    answer: num(result, to.u),
    traps: t,
    hint: HINT(x, from),
    demo: { kind: 'conversion', table: 'volume', value: x, from: from.u, to: to.u },
    steps: steps(x, from, to, result),
    targetSeconds: level === 3 ? 30 : 40,
  };
}

/** Situations : un grand récipient, des petits contenants ; le nombre de contenants est un entier. */
function situation(rng: Rng): QuestionDraft {
  const kind = rng.pick(['cuve', 'bouteille', 'flacon'] as const);
  if (kind === 'cuve') {
    const v = dec(rng.int(5, 40), 1);
    const small = rng.pick([10, 20, 25, 50]);
    const litres = mul(v, r(1000));
    const count = div(litres, r(small));
    return {
      prompt: `Une cuve contient ${fmt(v)} m^3 d’eau. On la vide avec des seaux de ${small} L. Calcule le nombre de seaux nécessaires.`,
      answer: num(count),
      traps: traps(count, [
        [div(v, r(small)), 'Les unités ne sont pas les mêmes : convertis d’abord les m^3 en litres.'],
        [div(mul(v, r(100)), r(small)), '1 m^3 = 1 000 dm^3 = 1 000 L, pas 100 L.'],
        [mul(litres, r(small)), 'Pour savoir combien de seaux, on divise le volume total par la contenance d’un seau.'],
      ]),
      hint: 'Convertis d’abord les m^3 en litres : 1 m^3 = 1 000 L. Puis partage en seaux.',
      steps: [
        `Convertis en litres : ${fmt(v)} m^3 = ${fmt(litres)} L.`,
        `Cherche combien de fois ${small} L tient dans ${fmt(litres)} L.`,
        `Divise : ${fmt(litres)} ÷ ${small}.`,
        `Écris le nombre de seaux : **${fmt(count)}**.`,
      ],
      targetSeconds: 60,
    };
  }
  if (kind === 'bouteille') {
    const v = dec(rng.int(5, 30), 1);
    const cl = mul(v, r(100));
    const glass = rng.pick([10, 15, 20, 25, 30, 50].filter((g) => cl.n % g === 0));
    const count = div(cl, r(glass));
    return {
      prompt: `Une bouteille contient ${fmt(v)} L de jus. On remplit des verres de ${glass} cL. Calcule le nombre de verres servis.`,
      answer: num(count),
      traps: traps(count, [
        [div(v, r(glass)), 'Les unités ne sont pas les mêmes : convertis les litres en cL.'],
        [div(mul(v, r(10)), r(glass)), '1 L = 100 cL, pas 10 cL.'],
        [div(mul(v, r(1000)), r(glass)), '1 L = 100 cL, pas 1 000 cL.'],
      ]),
      hint: 'Convertis d’abord les litres en cL : 1 L = 100 cL. Puis partage en verres.',
      steps: [
        `Convertis en cL : ${fmt(v)} L = ${fmt(cl)} cL.`,
        `Cherche combien de fois ${glass} cL tient dans ${fmt(cl)} cL.`,
        `Divise : ${fmt(cl)} ÷ ${glass}.`,
        `Écris le nombre de verres : **${fmt(count)}**.`,
      ],
      targetSeconds: 50,
    };
  }
  const v = dec(rng.int(1, 9), 1);
  const ml = mul(v, r(1000));
  const dose = rng.pick([5, 10, 20, 25, 50]);
  const count = div(ml, r(dose));
  return {
    prompt: `Un flacon de sirop contient ${fmt(v)} L. Chaque dose mesure ${dose} mL. Calcule le nombre de doses dans le flacon.`,
    answer: num(count),
    traps: traps(count, [
      [div(v, r(dose)), 'Les unités ne sont pas les mêmes : convertis les litres en mL.'],
      [div(mul(v, r(100)), r(dose)), '1 L = 1 000 mL, pas 100 mL.'],
      [div(mul(v, r(10_000)), r(dose)), '1 L = 1 000 mL, pas 10 000 mL.'],
    ]),
    hint: 'Convertis d’abord les litres en mL : 1 L = 1 000 mL. Puis partage en doses.',
    steps: [
      `Convertis en mL : ${fmt(v)} L = ${fmt(ml)} mL.`,
      `Cherche combien de fois ${dose} mL tient dans ${fmt(ml)} mL.`,
      `Divise : ${fmt(ml)} ÷ ${dose}.`,
      `Écris le nombre de doses : **${fmt(count)}**.`,
    ],
    targetSeconds: 50,
  };
}

export const conversionsVolume = {
  ...skill(
    'm5-conversions-volume',
    'Unités de volume et de contenance',
    'Connaitre et convertir des unités usuelles (volume et capacité)',
    [
      'Utilise le tableau de conversion : place le chiffre des unités sous l’unité de départ, puis lis jusqu’à l’unité d’arrivée.',
      'À retenir : 1 L = 1 dm^3 et 1 mL = 1 cm^3.',
      'Vers une unité plus petite, le nombre devient plus grand : 1 L = 100 cL = 1 000 mL.',
    ],
    NOMBRES.distances,
    (rng, level: Level) => {
      if (level <= 2) return qcm(rng, level as 1 | 2);
      if (level <= 4) return saisie(rng, level as 3 | 4);
      return situation(rng);
    },
  ),
  tools: ['conversion-volume' as const],
};
