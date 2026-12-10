import { choice, fraction, num, traps } from '../../build.ts';
import { frac, gcd, r } from '../../rational.ts';
import { bossOf } from '../kit.ts';
import { S, C } from './commun.ts';
import { notion, SENS } from './n01.ts';

const PRIMES = [2, 3, 5, 7, 11, 13];

/** Décomposition en facteurs premiers, écrite « 2^2 × 3 × 5 ». */
function factorize(n: number): { text: string; factors: [number, number][] } {
  const factors: [number, number][] = [];
  let m = n;
  for (const p of [2, 3, 5, 7, 11, 13, 17, 19, 23]) {
    let e = 0;
    while (m % p === 0) {
      m /= p;
      e++;
    }
    if (e) factors.push([p, e]);
  }
  if (m > 1) factors.push([m, 1]);
  return { text: factors.map(([p, e]) => (e > 1 ? `${p}^${e}` : String(p))).join(' × '), factors };
}

/** Plus petit k tel que n × k soit un carré parfait : produit des facteurs d’exposant impair. */
function squareMultiplier(n: number): { k: number; odd: number[] } {
  const { factors } = factorize(n);
  const odd = factors.filter(([, e]) => e % 2 === 1).map(([p]) => p);
  return { k: odd.reduce((a, b) => a * b, 1), odd };
}

/** Plus petit diviseur premier de m (m ≥ 2). */
function smallestPrimeDivisor(m: number): number {
  for (const p of [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31]) if (m % p === 0) return p;
  return m;
}

// ——— Multiples, diviseurs, nombres premiers ———

const decomposition = notion(
  'm3-decomposition',
  'Décomposer en facteurs premiers',
  'Factoriser un nombre entier positif : 60 = 2² × 3 × 5 (automatisme)',
  [
    'Un **nombre premier** a exactement deux diviseurs : 1 et lui-même (2, 3, 5, 7, 11, 13…).',
    'Pour décomposer 60 : 60 = 2 × 30 = 2 × 2 × 15 = 2 × 2 × 3 × 5 = 2^2 × 3 × 5.',
  ],
  [SENS.decomposition],
  (rng, level) => {
    if (level === 4) {
      // Facteur répété (exposant ≥ 2) : 60 = 2^2 × 3 × 5.
      const sets: readonly (readonly [number, number][])[] = [
        [
          [2, 2],
          [3, 1],
          [5, 1],
        ],
        [
          [2, 1],
          [3, 2],
          [5, 1],
        ],
        [
          [2, 3],
          [3, 1],
        ],
        [
          [2, 2],
          [3, 2],
        ],
        [
          [2, 1],
          [5, 2],
        ],
        [
          [3, 2],
          [7, 1],
        ],
        [
          [2, 2],
          [7, 1],
        ],
      ];
      const factors = rng.pick(sets);
      const n = factors.reduce((a, [p, e]) => a * p ** e, 1);
      const { text, factors: fs } = factorize(n);
      const lastP = fs[fs.length - 1]?.[0] ?? 2;
      const unsquared = factorize(
        factors.map(([p, e]) => [p, e > 1 ? 1 : e] as [number, number]).reduce((a, [p, e]) => a * p ** e, 1),
      ).text;
      return {
        prompt: `Quelle est la décomposition de ${n} en produit de facteurs premiers ?`,
        ...choice(rng, text, [
          {
            label: unsquared,
            why: `Calcule ce produit : il ne vaut pas ${n} (l’exposant compte les facteurs répétés).`,
          },
          { label: factorize(n * lastP).text, why: `Calcule ce produit : il ne vaut pas ${n}.` },
          { label: `1 × ${text}`, why: '1 n’est pas un nombre premier.' },
        ]),
        hint: 'Divise par 2 tant que tu peux, puis par 3, puis par 5… note les facteurs répétés.',
        steps: [
          `Divise ${n} par 2, puis par 3, puis par 5, tant que c’est possible.`,
          `Écris les facteurs dans l’ordre, avec un exposant pour les facteurs répétés.`,
          `Conclus : ${n} = **${text}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 5) {
      // Carré parfait : k est le produit des facteurs d’exposant impair.
      const n = rng.pick([60, 72, 84, 90, 126, 150]);
      const { text } = factorize(n);
      const { k, odd } = squareMultiplier(n);
      const distinct = factorize(n)
        .factors.map(([p]) => p)
        .reduce((a, b) => a * b, 1);
      return {
        prompt: `Le nombre ${n} se décompose en ${text}. Quel est le plus petit entier k tel que ${n} × k soit un **carré parfait** ?`,
        answer: num(k),
        traps: traps(r(k), [
          [n, `${n} × ${n} est un carré, mais ce n’est pas le plus petit k.`],
          [distinct, 'Vérifie chaque exposant : dans un carré parfait, ils sont tous pairs.'],
        ]),
        hint: 'Dans un carré parfait, tous les exposants de la décomposition sont pairs.',
        steps: [
          `Décompose ${n} : ${text}.`,
          `Repère les facteurs dont l’exposant est impair : ${odd.join(' et ')}.`,
          `Multiplie ces facteurs entre eux : ${odd.join(' × ')} = ${k}.`,
          `Conclus : le plus petit k est **${k}**.`,
        ],
        targetSeconds: 60,
      };
    }
    const k = level === 1 ? 2 : level === 2 ? 3 : 4;
    const ps = Array.from({ length: k }, () => rng.pick(PRIMES.slice(0, level === 3 ? 5 : 3)));
    const n = ps.reduce((a, b) => a * b, 1);
    const { text, factors: fs } = factorize(n);
    const lastP = fs[fs.length - 1]?.[0] ?? 2;
    const wrong1 = fs.length > 1 ? factorize(n * lastP).text : `${n}`;
    const nonPrime = n % 4 === 0 ? `4 × ${n / 4}` : `1 × ${text}`;
    return {
      prompt: `Quelle est la décomposition de ${n} en produit de facteurs premiers ?`,
      ...choice(rng, text, [
        {
          label: wrong1,
          why:
            fs.length > 1
              ? `Calcule ce produit : il ne vaut pas ${n}.`
              : `${n} seul n’est pas un produit de facteurs premiers.`,
        },
        {
          label: nonPrime,
          why: nonPrime.startsWith('1') ? '1 n’est pas un nombre premier.' : '4 n’est pas premier : 4 = 2 × 2.',
        },
      ]),
      hint: 'Divise par 2 tant que tu peux, puis par 3, puis par 5…',
      steps: [
        `Divise ${n} par 2, puis par 3, puis par 5, tant que c’est possible.`,
        `Écris les facteurs dans l’ordre : ${n} = ${ps.sort((a, b) => a - b).join(' × ')}.`,
        `Conclus : ${n} = **${text}**.`,
      ],
      targetSeconds: 40,
    };
  },
  { mental: true },
);

/** Somme des chiffres → nombres premiers à deux chiffres qui la font, et un composé piège (niveau 4). */
const PRIMES_BY_DIGIT_SUM: readonly (readonly [number, readonly string[], number])[] = [
  [8, ['17', '53', '71'], 44],
  [10, ['19', '37', '73'], 91],
  [11, ['29', '47', '83'], 65],
  [13, ['67'], 49],
  [14, ['59'], 68],
  [16, ['79', '97'], 88],
  [17, ['89'], 98],
];

/** Borne → plus petit nombre premier strictement supérieur (niveau 5). */
const NEXT_PRIME: readonly (readonly [number, number])[] = [
  [50, 53],
  [100, 101],
  [150, 151],
  [200, 211],
  [250, 251],
  [300, 307],
];

const premier = notion(
  'm3-premier',
  'Nombre premier ou non ?',
  'Appliquer les critères de divisibilité par 2, 3, 5, 9 (automatisme)',
  [
    'Pour savoir si n est premier, cherche un diviseur parmi 2, 3, 5, 7… Critère de 3 : la somme des chiffres est dans la table de 3.',
  ],
  [SENS.premier],
  (rng, level) => {
    if (level === 4) {
      // Saisie sans propositions : un nombre premier à deux chiffres, somme des chiffres donnée.
      const [sum, accepted, fake] = rng.pick(PRIMES_BY_DIGIT_SUM);
      return {
        prompt: `Écris un nombre premier à deux chiffres dont la somme des chiffres fait ${sum}.`,
        answer: { kind: 'text', accepted },
        traps: [
          {
            text: String(fake),
            why: `${String(fake).split('').join(' + ')} = ${sum}, mais ${fake} = ${smallestPrimeDivisor(fake)} × ${fake / smallestPrimeDivisor(fake)}.`,
          },
          { text: String(fake + 2), why: `Vérifie d’abord la somme des chiffres de ${fake + 2}.` },
        ],
        hint: `Écris tous les nombres à deux chiffres dont la somme des chiffres fait ${sum}, puis élimine les non-premiers.`,
        steps: [
          `Cherche les candidats dont la somme des chiffres fait ${sum}.`,
          `Élimine ceux qui sont divisibles par 2, 3, 5 ou 7.`,
          `Conclus : une réponse possible est **${accepted[0]}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 5) {
      // Plus petit nombre premier strictement supérieur à une borne.
      const [borne, p] = rng.pick(NEXT_PRIME);
      let c1 = borne + 1;
      while (smallestPrimeDivisor(c1) === c1) c1++;
      let c2 = c1 + 1;
      while (smallestPrimeDivisor(c2) === c2) c2++;
      return {
        prompt: `Écris le plus petit nombre premier strictement supérieur à ${borne}.`,
        answer: num(p),
        traps: traps(r(p), [
          [c1, `${c1} = ${smallestPrimeDivisor(c1)} × ${c1 / smallestPrimeDivisor(c1)}.`],
          [c2, `${c2} = ${smallestPrimeDivisor(c2)} × ${c2 / smallestPrimeDivisor(c2)}.`],
        ]),
        hint: `Teste les nombres après ${borne} dans l’ordre, avec les critères de divisibilité.`,
        steps: [
          `Écris les nombres juste après ${borne} : ${borne + 1}, ${borne + 2}…`,
          `Vérifie s’ils sont divisibles par 2, 3, 5, 7… ${p} ne l’est pas.`,
          `Conclus : **${p}** est le plus petit nombre premier supérieur à ${borne}.`,
        ],
        targetSeconds: 40,
      };
    }
    const primes =
      level === 1
        ? [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]
        : level === 2
          ? [31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]
          : [101, 103, 107, 109, 113];
    const composites =
      level === 1
        ? [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25, 26, 27, 28, 30]
        : level === 2
          ? [49, 51, 57, 77, 87, 91, 93, 95, 99]
          : [111, 117, 119, 121, 133, 143, 169];
    const isP = rng.int(0, 1) === 1;
    const n = isP ? rng.pick(primes) : rng.pick(composites);
    const div = isP ? 0 : ([2, 3, 5, 7, 11, 13].find((d) => n % d === 0) ?? 3);
    return {
      prompt: `${n} est-il un nombre premier ?`,
      ...choice(
        rng,
        isP ? 'Oui' : 'Non',
        [
          {
            label: isP ? 'Non' : 'Oui',
            why: isP ? `${n} n’est divisible ni par 2, 3, 5, 7, ni par 11.` : `${n} = ${div} × ${n / div}.`,
          },
        ],
        true,
      ),
      hint: 'Essaie de diviser par 2, 3, 5, 7, 11… (critère de 3 : somme des chiffres).',
      steps: [
        isP ? `Vérifie si ${n} est divisible par 2, 3, 5, 7, 11.` : `Cherche un diviseur de ${n} parmi 2, 3, 5, 7, 11.`,
        isP ? `Vérifie : aucun ne divise ${n}.` : `Trouve un diviseur : ${n} = ${div} × ${n / div}.`,
        `Conclus : **${isP ? 'oui, il est premier' : 'non, il n’est pas premier'}**.`,
      ],
      targetSeconds: 30,
    };
  },
  { mental: true },
);

const irreductible = notion(
  'm3-irreductible',
  'Rendre une fraction irréductible',
  'Rendre irréductible une fraction',
  [
    'On décompose numérateur et dénominateur en facteurs premiers et on simplifie les facteurs communs : {84/90} = {2 × 2 × 3 × 7/2 × 3 × 3 × 5} = {14/15}.',
  ],
  [SENS.irreductible],
  (rng, level) => {
    const maxAB = level === 3 ? 12 : 15;
    const partMoinsQueTout = level >= 4; // dans un contexte, la part reste inférieure au tout
    let a = rng.int(2, maxAB);
    let b = rng.int(2, maxAB);
    while (gcd(a, b) !== 1 || a === b || (partMoinsQueTout && a > b)) {
      a = rng.int(2, maxAB);
      b = rng.int(2, maxAB);
    }
    const k =
      level === 1
        ? rng.pick([6, 8, 9, 10, 12])
        : level === 2
          ? rng.pick([12, 14, 15, 18, 21, 24, 28, 30, 36])
          : level === 3
            ? rng.pick([40, 42, 48, 54, 60])
            : level === 4
              ? rng.pick([12, 18, 24, 30])
              : rng.pick([60, 72, 84, 90, 96, 108]);
    const v = r(a, b);
    if (level === 4) {
      return {
        prompt: `Dans une urne, il y a ${a * k} boules rouges et ${b * k} boules bleues. Écris la fraction des boules rouges sous forme irréductible.`,
        answer: fraction(v),
        traps: traps(v, [
          [r(b, a), 'Vérifie l’ordre : la fraction de rouges, c’est rouges sur bleues, pas l’inverse.'],
          [r(b, a + b), 'C’est la fraction de bleues sur le total des boules.'],
        ]),
        hint: `Décompose ${a * k} et ${b * k} en facteurs premiers.`,
        steps: [
          `Écris la fraction de rouges : {${a * k}/${b * k}}.`,
          `Décompose ${a * k} = ${factorize(a * k).text} et ${b * k} = ${factorize(b * k).text}.`,
          `Simplifie en supprimant ${factorize(k).text} en haut et en bas : **${frac(v)}**.`,
        ],
        targetSeconds: 50,
      };
    }
    if (level === 5) {
      return {
        prompt: `Sur ${b * k} jours d’observation, ${a * k} ont été ensoleillés. Écris la fraction des jours ensoleillés sous forme irréductible.`,
        answer: fraction(v),
        traps: traps(v, [
          [r(b - a, b), 'On demande la fraction des jours ensoleillés, pas des jours gris.'],
          [r(b, a), 'Vérifie l’ordre : ensoleillés sur total, pas l’inverse.'],
        ]),
        hint: `Décompose ${a * k} et ${b * k} en facteurs premiers.`,
        steps: [
          `Écris la fraction des jours ensoleillés : {${a * k}/${b * k}}.`,
          `Décompose ${a * k} = ${factorize(a * k).text} et ${b * k} = ${factorize(b * k).text}.`,
          `Simplifie en supprimant ${factorize(k).text} en haut et en bas : **${frac(v)}**.`,
        ],
        targetSeconds: 60,
      };
    }
    return {
      prompt: `Simplifie la fraction {${a * k}/${b * k}} pour la rendre irréductible.`,
      answer: fraction(v),
      traps: traps(v, [
        [r(b, a), 'Vérifie l’ordre : le numérateur se met en haut, le dénominateur en bas.'],
        [r(a + b, b), `Ce n’est pas une fraction de ${b * k} : vérifie le dénominateur de départ.`],
      ]),
      hint: `Décompose ${a * k} et ${b * k} en facteurs premiers.`,
      steps: [
        `Décompose ${a * k} = ${factorize(a * k).text} et ${b * k} = ${factorize(b * k).text}.`,
        `Repère les facteurs communs : ${factorize(k).text}.`,
        `Simplifie en haut et en bas : **${frac(v)}**.`,
      ],
      targetSeconds: 40,
    };
  },
  { mental: true },
);

export const arithmetique = C(
  'm3-arithmetique',
  'nombres',
  'Nombres premiers et fractions irréductibles',
  [decomposition, premier, irreductible],
  bossOf(
    [
      S(
        'm3-boss-arith-bouquets',
        'Problème : les bouquets identiques',
        'Résoudre des problèmes faisant appel à des fractions',
        ['Le plus grand nombre de bouquets identiques = le plus grand diviseur commun aux deux quantités.'],
        (rng) => {
          const g = rng.pick([4, 6, 8, 9, 12]);
          let a = rng.int(2, 9);
          let b = rng.int(2, 9);
          while (gcd(a, b) !== 1 || a === b) {
            a = rng.int(2, 9);
            b = rng.int(2, 9);
          }
          return {
            prompt: `Une fleuriste a ${g * a} roses et ${g * b} tulipes. Elle veut faire le plus grand nombre possible de bouquets identiques, en utilisant toutes les fleurs. Combien de bouquets ?`,
            answer: num(g),
            traps: traps(r(g), [
              [a + b, `Ça, c’est le nombre de fleurs par bouquet.`],
              [r(g, 2), 'Ce n’est pas le **plus grand** diviseur commun.'],
            ]),
            hint: `Cherche le plus grand nombre qui divise à la fois ${g * a} et ${g * b}.`,
            steps: [
              `Décompose ${g * a} = ${factorize(g * a).text} et ${g * b} = ${factorize(g * b).text}.`,
              `Conclus : plus grand diviseur commun : **${g}** bouquets (${a} roses et ${b} tulipes chacun).`,
            ],
            targetSeconds: 60,
          };
        },
      ),
      S(
        'm3-boss-arith-feux',
        'Problème : les deux phares',
        'Factoriser un nombre entier positif : 60 = 2² × 3 × 5 (automatisme)',
        [
          'Deux phares qui s’allument toutes les 6 s et toutes les 8 s se rallument ensemble au plus petit multiple commun : 24 s.',
        ],
        (rng) => {
          const [a, b] = rng.pick([
            [6, 8],
            [4, 10],
            [6, 9],
            [10, 15],
            [8, 12],
            [12, 18],
          ] as const);
          const l = (a * b) / gcd(a, b);
          return {
            prompt: `Un phare s’allume toutes les ${a} s, un autre toutes les ${b} s. Ils viennent de s’allumer ensemble. Dans combien de secondes se rallumeront-ils ensemble ?`,
            answer: num(l, 's'),
            traps: traps(r(l), [[a * b, `${a * b} marche, mais ce n’est pas le **premier** moment commun.`]]),
            hint: `Cherche le plus petit multiple commun à ${a} et ${b}.`,
            steps: [
              `Cherche les multiples de ${b} : ${b}, ${2 * b}, ${3 * b}… lequel est aussi multiple de ${a} ?`,
              `Conclus : le premier est **${l} s**.`,
            ],
            targetSeconds: 45,
          };
        },
      ),
    ],
    [
      S(
        'm3-boss-arith-piege',
        'Piège : 1 est-il premier ?',
        'Mettre une fraction sous forme irréductible',
        ['1 n’est **pas** premier : il n’a qu’un seul diviseur. 2 est le seul nombre premier pair.'],
        (rng) => {
          const q = rng.pick([
            {
              p: '1 est-il un nombre premier ?',
              a: 'Non',
              w: 'Oui',
              why: 'Un nombre premier a **exactement deux** diviseurs ; 1 n’en a qu’un.',
            },
            {
              p: '2 est-il un nombre premier ?',
              a: 'Oui',
              w: 'Non',
              why: '2 a exactement deux diviseurs : 1 et 2. C’est le seul premier pair.',
            },
            {
              p: '51 est-il un nombre premier ?',
              a: 'Non',
              w: 'Oui',
              why: '5 + 1 = 6 : 51 est divisible par 3 (51 = 3 × 17).',
            },
          ]);
          return {
            prompt: q.p,
            ...choice(rng, q.a, [{ label: q.w, why: q.why }], true),
            hint: 'Un nombre premier a exactement deux diviseurs distincts.',
            steps: [q.why, `Conclus : **${q.a}**.`],
            targetSeconds: 20,
          };
        },
      ),
    ],
  ),
);
