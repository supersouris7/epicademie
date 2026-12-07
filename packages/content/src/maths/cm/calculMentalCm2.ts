import { choice, distinct, fraction, num, traps } from '../../build.ts';
import { add, dec, fmt, r, rawFrac } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { big, NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { associer, cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Calcul mental » au CM2, 5 niveaux (lot ma-cm2-n02). Programme du cycle 3 (17 avril 2025) : tables,
 * ajouter ou soustraire 8, 9, 18, 19… 98 ou 99, multiplier ou diviser un décimal par 10, 100 ou 1 000,
 * multiplier par 4, 5 ou 8, écriture décimale des fractions usuelles.
 */

/** Écriture d'un nombre donné en `k` décimales. */
const d = (n: number, k: number) => fmt(dec(n, k));

// ——— Tables de multiplication ———

/** Les `n` premiers résultats de la table de `a`. */
const multiples = (a: number, n: number) => Array.from({ length: n }, (_, i) => a * (i + 1)).join(', ');
/** Chemin vers a × b : compter de a en a (jusqu’à 5 fois), sinon partir de a × 5. */
const chemin = (a: number, b: number) =>
  b <= 5
    ? [`Pense à ${a} × ${b} comme à ${b} fois ${a}.`, `Compte de ${a} en ${a} : ${multiples(a, b)}.`]
    : [
        `Pars d’un résultat facile : ${a} × 5 = ${a * 5}.`,
        `Ajoute encore ${b - 5} fois ${a} : ${a * 5} + ${(b - 5) * a} = ${a * b}.`,
      ];

const tableNiveau1 = (rng: Rng): QuestionDraft => {
  const a = rng.pick([2, 3, 4, 5]);
  const b = rng.int(6, 9);
  return {
    prompt: `Combien font ${b} × ${a} ?`,
    ...choice(rng, String(a * b), [
      { label: String(a + b), why: 'C’est une multiplication, pas une addition.' },
      { label: String(a * b + a), why: `Il y a une fois ${a} de trop.` },
    ]),
    hint: `Compte de ${a} en ${a}.`,
    steps: [
      `Lis ${b} × ${a} : c’est ${b} fois ${a}.`,
      `Compte de ${a} en ${a}, ${b} fois : ${multiples(a, b)}.`,
      `Réponds : ${b} × ${a} = **${a * b}**.`,
    ],
    targetSeconds: 8,
  };
};

const tableNiveau2 = (rng: Rng): QuestionDraft => {
  const [a = 6, b = 7] = rng.pick([
    [6, 7],
    [6, 8],
    [6, 9],
    [7, 7],
    [7, 8],
    [7, 9],
    [8, 8],
    [8, 9],
    [9, 9],
  ] as const);
  const p = a * b;
  return {
    prompt: `Combien font ${a} × ${b} ?`,
    ...choice(rng, String(p), [
      { label: String(p + a), why: `Il y a une fois ${a} de trop.` },
      { label: String(p - b), why: `Il manque une fois ${b}.` },
      { label: String(p + 10), why: `Il y a une dizaine de trop : repars d’un calcul sûr, comme ${a} × 5.` },
    ]),
    hint: `Pars de ${a} × 5, puis ajuste.`,
    steps: [...chemin(a, b), `Réponds : ${a} × ${b} = **${p}**.`],
    targetSeconds: 10,
  };
};

const tableNiveau3 = (rng: Rng): QuestionDraft => {
  const a = rng.int(6, 9);
  const b = rng.int(6, 9);
  return {
    prompt: `Calcule ${a} × ${b}.`,
    answer: num(a * b),
    traps: traps(r(a * b), [
      [a + b, 'C’est une multiplication, pas une addition.'],
      [a * (b - 1), `Il manque une fois ${a}.`],
      [a * (b + 1), `Il y a une fois ${a} de trop.`],
    ]),
    hint: `Pars d’un résultat facile, comme ${a} × 5 ou ${a} × 10, puis ajuste.`,
    steps: [...chemin(a, b), `Réponds : ${a} × ${b} = **${a * b}**.`],
    targetSeconds: 8,
  };
};

const tableNiveau4 = (rng: Rng): QuestionDraft => {
  const a = rng.int(6, 9);
  const b = rng.int(6, 9);
  const p = a * b;
  if (rng.int(0, 1) === 0) {
    return {
      prompt: `Calcule ${p} ÷ ${a}.`,
      answer: num(b),
      traps: traps(r(b), [
        [p - a, `Une division cherche combien de fois ${a} tient dans ${p}.`],
        [b + 1, `Vérifie : ${a} × ${b + 1} dépasse ${p}.`],
        [b - 1, `Vérifie : ${a} × ${b - 1} n’atteint pas ${p}.`],
      ]),
      hint: `Récite la table de ${a} jusqu’à trouver ${p}.`,
      steps: [
        `Cherche ${p} dans la table de ${a}.`,
        `Compte de ${a} en ${a} jusqu’à ${p} : ${multiples(a, b)}.`,
        `Réponds : tu as compté ${b} fois, donc ${p} ÷ ${a} = **${b}**.`,
      ],
      targetSeconds: 15,
    };
  }
  return {
    prompt: `Complète : … × ${a} = ${p}`,
    answer: num(b),
    traps: traps(r(b), [
      [p - a, 'On cherche un nombre à multiplier, pas la différence.'],
      [b + 1, `Vérifie : ${a} × ${b + 1} dépasse ${p}.`],
      [b - 1, `Vérifie : ${a} × ${b - 1} n’atteint pas ${p}.`],
    ]),
    hint: `Récite la table de ${a} jusqu’à trouver ${p}.`,
    steps: [
      `Cherche le résultat ${p} dans la table de ${a}.`,
      `Compte de ${a} en ${a} jusqu’à ${p} : ${multiples(a, b)}.`,
      `Réponds : tu as compté ${b} fois, il manque **${b}**.`,
    ],
    targetSeconds: 15,
  };
};

const tableNiveau5 = (rng: Rng): QuestionDraft => {
  const boxes = rng.int(6, 9);
  const per = rng.int(6, 9);
  const given = rng.int(3, 15);
  const total = boxes * per - given;
  return {
    prompt: `${rng.pick(NAMES)} range ${boxes} boîtes de ${per} billes chacune. Puis ${given} billes sont données à un ami. Combien de billes restent ?`,
    answer: num(total),
    traps: traps(r(total), [
      [boxes * per, 'N’oublie pas les billes données à l’ami.'],
      [boxes * per + given, 'Les billes données partent : il faut les enlever.'],
      [boxes + per - given, 'Chaque boîte contient plusieurs billes : il faut multiplier.'],
    ]),
    hint: 'Compte d’abord les billes dans les boîtes.',
    steps: [
      `Calcule les billes dans les boîtes : ${boxes} × ${per} = ${boxes * per}.`,
      `Enlève les billes données : ${boxes * per} − ${given} = ${total}.`,
      `Réponds : il lui reste **${total}** billes.`,
    ],
    targetSeconds: 40,
  };
};

// ——— Ajouter ou soustraire 8, 9, 18, 19… 98, 99 ———

const NEUFS = [29, 39, 49, 59, 69, 79, 89, 99] as const;
const TOUS = [8, 9, 18, 19, 28, 29, 38, 39, 48, 49, 58, 59, 68, 69, 78, 79, 88, 89, 98, 99] as const;
/** Dizaine ronde juste au-dessus et correction à faire. */
const rond = (k: number) => ({ round: k + (k % 10 === 9 ? 1 : 2), corr: k % 10 === 9 ? 1 : 2 });

const neufNiveau1 = (rng: Rng): QuestionDraft => {
  const k = rng.pick([29, 39, 49, 59, 69, 79, 89]);
  const n = rng.int(101, 799);
  const { round } = rond(k);
  return {
    prompt: `Pour calculer ${n} + ${k} de tête, que peux-tu faire ?`,
    ...choice(rng, `Ajouter ${round}, puis enlever 1`, [
      { label: `Ajouter ${round}, puis ajouter 1`, why: `${round} dépasse déjà ${k} : il faut enlever 1.` },
      { label: `Enlever ${round}, puis ajouter 1`, why: 'C’est une addition : le nombre doit grandir.' },
    ]),
    hint: `${k} est tout près de ${round}.`,
    steps: [
      `Cherche la dizaine ronde près de ${k} : c’est ${round}.`,
      `Remarque que ${k}, c’est ${round} moins 1.`,
      `Choisis : **Ajouter ${round}, puis enlever 1**.`,
    ],
    targetSeconds: 15,
  };
};

const neufNiveau2 = (rng: Rng): QuestionDraft => {
  const k = rng.pick(NEUFS);
  const n = rng.int(123, 899);
  const res = n + k;
  return {
    prompt: `Combien font ${n} + ${k} ?`,
    ...choice(rng, String(res), [
      { label: String(res + 1), why: `Tu as ajouté ${k + 1} : il faut encore enlever 1.` },
      { label: String(res + 2), why: 'Après la dizaine ronde, on enlève 1 : on ne l’ajoute pas.' },
      { label: String(res - 10), why: 'Il manque une dizaine.' },
    ]),
    hint: `Ajoute ${k + 1}, puis corrige.`,
    steps: [
      `Remplace ${k} par ${k + 1} : c’est plus facile.`,
      `Calcule : ${n} + ${k + 1} = ${res + 1}.`,
      `Enlève 1, car tu as ajouté 1 de trop : **${res}**.`,
    ],
    targetSeconds: 18,
  };
};

const neufNiveau3 = (rng: Rng): QuestionDraft => {
  const k = rng.pick(TOUS);
  const n = rng.int(101, 899);
  const { round, corr } = rond(k);
  const res = n + k;
  return {
    prompt: `Calcule ${n} + ${k}.`,
    answer: num(res),
    traps: traps(r(res), [
      [n + round, `Tu as ajouté ${round} : il faut enlever ${corr}.`],
      [n + round + corr, `${round} dépasse ${k} : on enlève ${corr}, on ne l’ajoute pas.`],
    ]),
    hint: `Ajoute la dizaine ronde la plus proche de ${k}, puis corrige.`,
    steps: [
      `Remplace ${k} par ${round} : c’est plus facile.`,
      `Calcule : ${n} + ${round} = ${n + round}.`,
      `Enlève ${corr}, car ${round} dépasse ${k} de ${corr}.`,
      `Réponds : ${n} + ${k} = **${res}**.`,
    ],
    targetSeconds: 15,
  };
};

const neufNiveau4 = (rng: Rng): QuestionDraft => {
  const k = rng.pick(TOUS);
  const n = rng.int(1003, 9987);
  const { round, corr } = rond(k);
  const res = n - k;
  return {
    prompt: `Calcule ${big(n)} − ${k}.`,
    answer: num(res),
    traps: traps(r(res), [
      [n - round, `Tu as enlevé ${round}, c’est ${corr} de trop : rajoute ${corr}.`],
      [n - round - corr, `Après avoir enlevé ${round}, on rajoute ${corr} : on ne l’enlève pas.`],
    ]),
    hint: `Enlève la dizaine ronde la plus proche de ${k}, puis corrige.`,
    steps: [
      `Remplace ${k} par ${round} : c’est plus facile.`,
      `Calcule : ${big(n)} − ${round} = ${big(n - round)}.`,
      `Ajoute ${corr}, car tu as enlevé ${corr} de trop.`,
      `Réponds : ${big(n)} − ${k} = **${big(res)}**.`,
    ],
    targetSeconds: 25,
  };
};

const neufNiveau5 = (rng: Rng): QuestionDraft => {
  const [a = 49, b = 59] = distinct(rng, 2, () => rng.pick(TOUS));
  const n = rng.int(200, 950);
  const res = n + a - b;
  return {
    prompt: `${rng.pick(NAMES)} a ${n} points. Le tour suivant rapporte ${a} points. Ensuite, un piège en fait perdre ${b}. Quel est le score final ?`,
    answer: num(res),
    traps: traps(r(res), [
      [n + a + b, `Les ${b} points sont perdus : il faut les enlever.`],
      [n + a, 'Il reste le piège : enlève les points perdus.'],
      [n - a + b, `Les ${a} points sont gagnés : il faut les ajouter.`],
    ]),
    hint: 'Fais un calcul après l’autre : d’abord le gain, puis la perte.',
    steps: [
      `Ajoute les ${a} points gagnés : ${n} + ${a} = ${n + a}.`,
      `Enlève les ${b} points perdus : ${n + a} − ${b} = ${res}.`,
      `Réponds : le score final est **${res}** points.`,
    ],
    targetSeconds: 50,
  };
};

// ——— Multiplier et diviser par 10, 100, 1 000 ———

const PUISSANCES = [10, 100, 1000] as const;
const zeros = (k: number) => String(k).length - 1;
const rangs = (k: number) => `${zeros(k)} rang${k > 10 ? 's' : ''}`;
/** Décimal à `k` décimales (1 ou 2) dont le dernier chiffre n'est pas nul, en 10^k-ièmes. */
const decimal = (rng: Rng, k: 1 | 2) => {
  for (;;) {
    const n = rng.int(11, 10 ** (k + 1) - 1);
    if (n % 10 !== 0) return { n, k };
  }
};

const dixNiveau1 = (rng: Rng): QuestionDraft => {
  const { n } = decimal(rng, 1);
  const x = d(n, 1);
  return {
    prompt: `Combien font ${x} × 10 ?`,
    ...choice(rng, big(n), [
      { label: `${x}0`, why: 'Ajouter un 0 après la virgule ne change pas le nombre : fais monter les chiffres.' },
      { label: d(n, 2), why: 'Multiplier par 10 rend le nombre plus grand, pas plus petit.' },
    ]),
    hint: 'Chaque chiffre monte d’un rang.',
    steps: [
      `Lis ${x} × 10 : chaque chiffre monte d’un rang.`,
      'Efface la virgule : elle se retrouve à la fin du nombre.',
      `Réponds : ${x} × 10 = **${big(n)}**.`,
    ],
    targetSeconds: 10,
  };
};

const dixNiveau2 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const a = decimal(rng, 1);
    const b = decimal(rng, 2);
    const c = decimal(rng, 1);
    const paires = [
      [`${d(a.n, 1)} × 10`, big(a.n)],
      [`${d(a.n, 1)} × 100`, big(a.n * 10)],
      [`${d(b.n, 2)} × 100`, big(b.n)],
      [`${d(c.n, 1)} × 1000`, big(c.n * 100)],
    ] as const;
    if (new Set(paires.map((p) => p[1])).size < 4 || new Set(paires.map((p) => p[0])).size < 4) continue;
    return {
      prompt: `Associe chaque calcul à son résultat : ${paires.map((p) => p[0]).join(' ; ')}.`,
      answer: associer(rng, paires),
      traps: [],
      hint: 'Compte les zéros de 10, 100 ou 1000.',
      steps: [
        'Compte les zéros de 10, de 100 ou de 1 000.',
        'Fais monter chaque chiffre d’autant de rangs.',
        'Mets un 0 dans chaque place vide à droite.',
        `Relie : **${paires.map(([x, y]) => `${x} = ${y}`).join(' ; ')}**.`,
      ],
      targetSeconds: 45,
    };
  }
};

const dixNiveau3 = (rng: Rng): QuestionDraft => {
  const k = rng.pick(PUISSANCES);
  const { n, k: dc } = decimal(rng, rng.pick([1, 2] as const));
  const x = d(n, dc);
  const res = dec(n * k, dc);
  return {
    prompt: `Calcule ${x} × ${big(k)}.`,
    answer: num(res),
    traps: traps(res, [
      [dec(n * k, dc + 1), `Compte bien : × ${big(k)} fait monter les chiffres de ${rangs(k)}.`],
      [dec((n * k) / 10, dc), `Compte bien : × ${big(k)} fait monter les chiffres de ${rangs(k)}.`],
      [add(dec(n, dc), r(k)), 'C’est une multiplication, pas une addition.'],
    ]),
    hint: `Les chiffres montent de ${rangs(k)}.`,
    steps: [
      `Compte les zéros de ${big(k)} : il y en a ${zeros(k)}.`,
      `Fais monter chaque chiffre de ${x} de ${rangs(k)}.`,
      'Mets un 0 dans chaque place vide à droite.',
      `Réponds : ${x} × ${big(k)} = **${fmt(res)}**.`,
    ],
    targetSeconds: 15,
  };
};

const dixNiveau4 = (rng: Rng): QuestionDraft => {
  const k = rng.pick(PUISSANCES);
  if (rng.int(0, 1) === 0) {
    let n = rng.int(12, 9999);
    if (n % 10 === 0) n += 1;
    const res = dec(n, zeros(k));
    return {
      prompt: `Calcule ${big(n)} ÷ ${big(k)}.`,
      answer: num(res),
      traps: traps(res, [
        [dec(n, zeros(k) + 1), `Compte bien : ÷ ${big(k)} fait descendre les chiffres de ${rangs(k)}.`],
        [dec(n, Math.max(zeros(k) - 1, 0)), `Compte bien : ÷ ${big(k)} fait descendre les chiffres de ${rangs(k)}.`],
        [r(n * k), 'Diviser rend le nombre plus petit, pas plus grand.'],
      ]),
      hint: `Les chiffres descendent de ${rangs(k)}.`,
      steps: [
        `Compte les zéros de ${big(k)} : il y en a ${zeros(k)}.`,
        `Fais descendre chaque chiffre de ${big(n)} de ${rangs(k)}.`,
        'Mets un 0 devant la virgule si besoin.',
        `Réponds : ${big(n)} ÷ ${big(k)} = **${fmt(res)}**.`,
      ],
      targetSeconds: 25,
    };
  }
  const { n, k: dc } = decimal(rng, rng.pick([1, 2] as const));
  const x = d(n, dc);
  return {
    prompt: `Complète : ${x} × … = ${fmt(dec(n * k, dc))}`,
    answer: num(k),
    traps: traps(r(k), [
      [k * 10, 'Un zéro de trop : compare les deux nombres rang par rang.'],
      [k / 10, 'Il manque un zéro : compare les deux nombres rang par rang.'],
    ]),
    hint: 'De combien de rangs les chiffres sont-ils montés ?',
    steps: [
      `Compare ${x} et ${fmt(dec(n * k, dc))}, rang par rang.`,
      `Compte les rangs montés par les chiffres : ${zeros(k)}.`,
      `Écris 1 suivi d’autant de zéros : **${big(k)}**.`,
    ],
    targetSeconds: 30,
  };
};

const dixNiveau5 = (rng: Rng): QuestionDraft => {
  // Prix d'un stylo en centièmes : 100 stylos coûtent alors p euros ; prix d'une gomme en dixièmes : 10 gommes, q euros.
  const p = rng.int(11, 299);
  const q = decimal(rng, 1);
  const res = p + q.n;
  return {
    prompt: `Le club achète 100 stylos à ${d(p, 2)} € l’un, et 10 gommes à ${d(q.n, 1)} € l’une. Combien paie le club en tout, en euros ?`,
    answer: num(r(res), '€'),
    traps: traps(r(res), [
      [dec(p * 10 + q.n * 1000, 2), 'Les stylos sont au nombre de 100, les gommes de 10 : ne les échange pas.'],
      [dec(p * 100 + q.n * 10, 2), 'Il y a 10 gommes : il faut calculer ' + d(q.n, 1) + ' × 10.'],
    ]),
    hint: 'Calcule le prix des stylos, puis celui des gommes.',
    steps: [
      `Calcule le prix des stylos : ${d(p, 2)} × 100 = ${big(p)}.`,
      `Calcule le prix des gommes : ${d(q.n, 1)} × 10 = ${big(q.n)}.`,
      `Additionne : ${big(p)} + ${big(q.n)} = **${big(res)}** €.`,
    ],
    targetSeconds: 60,
  };
};

// ——— Multiplier par 4, 5 ou 8 ———

const METHODE: Readonly<Record<number, string>> = {
  4: 'Doubler, puis doubler encore',
  5: 'Multiplier par 10, puis prendre la moitié',
  8: 'Doubler trois fois',
};
/** Calcul de n × k, étape par étape (k = 4, 5 ou 8). */
const etapesFois = (n: number, k: number, unite = 1) => {
  const f = (v: number) => (unite === 1 ? big(v) : d(v, 1));
  return k === 5
    ? [`Calcule d’abord ${f(n)} × 10 = ${f(n * 10)}.`, `Prends la moitié de ${f(n * 10)} : ${f(n * 5)}.`]
    : [
        `Calcule le double de ${f(n)} : ${f(n * 2)}.`,
        `Calcule le double de ${f(n * 2)} : ${f(n * 4)}.`,
        ...(k === 8 ? [`Calcule le double de ${f(n * 4)} : ${f(n * 8)}.`] : []),
      ];
};
/** Le calcul de t dixièmes × k en une seule bulle. */
const methodeDec = (t: number, k: number) =>
  k === 5
    ? `Multiplie ${d(t, 1)} par 10 : ${d(t * 10, 1)}. Prends la moitié : ${d(t * 5, 1)}.`
    : `Calcule le double ${k === 8 ? 'trois' : 'deux'} fois : ${d(t, 1)} → ${d(t * 2, 1)}, puis ${d(t * 4, 1)}${k === 8 ? `, puis ${d(t * 8, 1)}` : ''}.`;
const astuce = (n: string, k: number) =>
  k === 5 ? `Calcule ${n} × 10, puis prends la moitié.` : `Double ${n}${k === 8 ? ' trois fois' : ' deux fois'}.`;

const quatreNiveau1 = (rng: Rng): QuestionDraft => {
  const k = rng.pick([4, 5, 8]);
  const n = rng.int(13, 45);
  const autres: Readonly<Record<number, readonly [string, string][]>> = {
    4: [
      ['Doubler une seule fois', 'Doubler une fois, c’est multiplier par 2.'],
      ['Ajouter 4', 'Multiplier par 4, ce n’est pas ajouter 4.'],
    ],
    5: [
      ['Multiplier par 10, puis doubler', 'Doubler donnerait × 20 : il faut prendre la moitié.'],
      ['Ajouter 5', 'Multiplier par 5, ce n’est pas ajouter 5.'],
    ],
    8: [
      ['Doubler deux fois', 'Doubler deux fois, c’est multiplier par 4.'],
      ['Ajouter 8', 'Multiplier par 8, ce n’est pas ajouter 8.'],
    ],
  };
  return {
    prompt: `Quelle astuce permet de calculer ${n} × ${k} ?`,
    ...choice(
      rng,
      METHODE[k] ?? '',
      (autres[k] ?? []).map(([label, why]) => ({ label, why })),
    ),
    hint: k === 5 ? '5, c’est la moitié de 10.' : `Combien de fois faut-il doubler pour faire × ${k} ?`,
    steps: [...etapesFois(n, k), `Choisis l’astuce : **${METHODE[k]}**.`],
    targetSeconds: 20,
  };
};

const quatreNiveau2 = (rng: Rng): QuestionDraft => {
  const k = rng.pick([4, 5, 8]);
  const n = rng.int(12, 60);
  const res = n * k;
  return {
    prompt: `Combien font ${n} × ${k} ?`,
    ...choice(rng, String(res), [
      { label: String(res - n), why: `Il manque une fois ${n}.` },
      { label: String(res + n), why: `Il y a une fois ${n} de trop.` },
      { label: String(n + k), why: 'C’est une multiplication, pas une addition.' },
    ]),
    hint: astuce(String(n), k),
    steps: [...etapesFois(n, k), `Réponds : ${n} × ${k} = **${res}**.`],
    targetSeconds: 25,
  };
};

const quatreNiveau3 = (rng: Rng): QuestionDraft => {
  const k = rng.pick([4, 5, 8]);
  const n = rng.int(61, 199);
  const res = n * k;
  return {
    prompt: `Calcule ${n} × ${k}.`,
    answer: num(res),
    traps: traps(r(res), [
      [res - n, `Il manque une fois ${n}.`],
      [k === 5 ? n * 10 : n * (k / 2), k === 5 ? 'Il reste à prendre la moitié.' : 'Il manque un doublement.'],
    ]),
    hint: astuce(String(n), k),
    steps: [...etapesFois(n, k), `Réponds : ${n} × ${k} = **${big(res)}**.`],
    targetSeconds: 30,
  };
};

const quatreNiveau4 = (rng: Rng): QuestionDraft => {
  const k = rng.pick([4, 5, 8]);
  let t = rng.int(11, 99);
  if (t % 10 === 0) t += 1;
  const res = t * k;
  const x = d(t, 1);
  return {
    prompt: `Calcule ${x} × ${k}.`,
    answer: num(dec(res, 1)),
    traps: traps(dec(res, 1), [
      [res, 'Tu as oublié la virgule : le résultat est bien plus petit.'],
      [dec(res - t, 1), `Il manque une fois ${x}.`],
      [dec(k === 5 ? t * 10 : t * (k / 2), 1), k === 5 ? 'Il reste à prendre la moitié.' : 'Il manque un doublement.'],
    ]),
    hint: astuce(x, k),
    steps: [...etapesFois(t, k, 10), `Réponds : ${x} × ${k} = **${d(res, 1)}**.`],
    targetSeconds: 40,
  };
};

const quatreNiveau5 = (rng: Rng): QuestionDraft => {
  const k = rng.pick([4, 5, 8]);
  let t = rng.int(12, 59);
  if (t % 10 === 0) t += 1;
  const q = decimal(rng, 1);
  const res = t * k + q.n;
  return {
    prompt: `${rng.pick(NAMES)} achète ${k} carnets à ${d(t, 1)} € l’un et un stylo à ${d(q.n, 1)} €. Combien coûte l’ensemble, en euros ?`,
    answer: num(dec(res, 1), '€'),
    traps: traps(dec(res, 1), [
      [dec(t * k, 1), 'N’oublie pas le stylo.'],
      [dec(t + k + q.n, 1), `Il y a ${k} carnets : il faut multiplier le prix d’un carnet.`],
    ]),
    hint: 'Calcule d’abord le prix des carnets.',
    steps: [
      `Calcule le prix des carnets : ${d(t, 1)} × ${k}.`,
      methodeDec(t, k),
      `Ajoute le stylo : ${d(t * k, 1)} + ${d(q.n, 1)} = ${d(res, 1)}.`,
      `Réponds : l’ensemble coûte **${d(res, 1)} €**.`,
    ],
    targetSeconds: 60,
  };
};

// ——— Fractions usuelles et décimaux ———

/** Fraction usuelle et sa valeur en centièmes. */
const USUELLES = [
  [1, 2, 50],
  [1, 4, 25],
  [3, 4, 75],
  [1, 10, 10],
  [1, 5, 20],
  [2, 5, 40],
  [3, 5, 60],
  [4, 5, 80],
  [1, 100, 1],
  [3, 2, 150],
] as const;
type Usuelle = (typeof USUELLES)[number];
const ecrit = (h: number) => fmt(dec(h, 2));
/** Correction « fraction → nombre à virgule », en passant par les centièmes. */
const explique = ([n, den, h]: Usuelle) => [
  `Regarde le bas : partage 1 unité en ${den} parts égales.`,
  `Compte en centièmes : 100 ÷ ${den} = ${100 / den}, soit ${100 / den} centième${den < 100 ? 's' : ''} par part.`,
  ...(n === 1 ? [] : [`Prends ${n} parts : ${n} × ${100 / den} = ${h} centièmes.`]),
  `Écris avec une virgule : ${rawFrac(n, den)} = **${ecrit(h)}**.`,
];
/** Erreur « le trait devient une virgule » (3/4 lu 3,4). */
const virgule = (n: number, den: number) =>
  den < 10 ? [[dec(n * 10 + den, 1), 'Le trait de fraction ne devient pas une virgule.'] as const] : [];

const usuelleNiveau1 = (rng: Rng): QuestionDraft => {
  const q = rng.pick(USUELLES.filter((u) => [2, 4, 5].includes(u[1]) && u[0] === 1).concat([USUELLES[2]]));
  const [n, den, h] = q;
  return {
    prompt: `Quel nombre à virgule est égal à ${rawFrac(n, den)} ?`,
    ...choice(rng, ecrit(h), [
      { label: `${n},${den}`, why: 'Le trait de fraction ne devient pas une virgule.' },
      { label: `0,${den}`, why: `0,${den}, c’est ${den} dixièmes, pas ${rawFrac(n, den)}.` },
    ]),
    hint: `Imagine une unité partagée en ${den} parts égales.`,
    steps: explique(q),
    targetSeconds: 12,
  };
};

const usuelleNiveau2 = (rng: Rng): QuestionDraft => {
  const choisies = rng.shuffle([...USUELLES.slice(0, 9)]).slice(0, 4);
  const paires = choisies.map(([n, den, h]) => [rawFrac(n, den), ecrit(h)] as const);
  return {
    prompt: `Associe chaque fraction à son écriture à virgule : ${paires.map((p) => p[0]).join(' ; ')}.`,
    answer: associer(rng, paires),
    traps: [],
    hint: 'Commence par les fractions que tu connais par cœur.',
    steps: [
      'Regarde le bas de chaque fraction : il dit en combien partager.',
      'Calcule en centièmes : 100 divisé par le nombre du bas.',
      'Multiplie ce résultat par le nombre du haut.',
      `Relie : **${paires.map(([f, v]) => `${f} = ${v}`).join(' ; ')}**.`,
    ],
    targetSeconds: 40,
  };
};

const usuelleNiveau3 = (rng: Rng): QuestionDraft => {
  const q = rng.pick(USUELLES);
  const [n, den, h] = q;
  return {
    prompt: `Écris ${rawFrac(n, den)} avec une virgule.`,
    answer: num(dec(h, 2)),
    traps: traps(dec(h, 2), [
      ...virgule(n, den),
      [dec(den, 1), 'Le nombre du bas dit en combien on partage : ce n’est pas la réponse.'],
      [dec(n, 1), `${rawFrac(n, den)} ne veut pas dire ${n} dixième${n > 1 ? 's' : ''} ici.`],
    ]),
    hint:
      n === 1 ? `Imagine 1 unité partagée en ${den} parts égales.` : `Pense à ${rawFrac(1, den)}, puis prends-en ${n}.`,
    steps: explique(q),
    targetSeconds: 15,
  };
};

const usuelleNiveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const [n, den, h] = rng.pick(USUELLES);
    return {
      prompt: `Écris ${ecrit(h)} sous la forme d’une fraction.`,
      answer: fraction(r(n, den)),
      traps: traps(r(n, den), [
        [r(den, n), 'La fraction est à l’envers.'],
        [r(h, 10), 'Regarde le rang du dernier chiffre : dixièmes ou centièmes ?'],
        [r(h, 1000), 'Regarde le rang du dernier chiffre : dixièmes ou centièmes ?'],
      ]),
      hint: 'Lis le nombre en dixièmes ou en centièmes.',
      steps: [
        `Lis ${ecrit(h)} en centièmes : ${h} centième${h > 1 ? 's' : ''}.`,
        `Écris-le sur 100 : ${rawFrac(h, 100)}.`,
        den === 100
          ? 'Remarque que le bas est bien 100.'
          : `Retrouve la fraction connue de même valeur : ${rawFrac(n, den)}.`,
        `Réponds : ${ecrit(h)} = **${rawFrac(n, den)}**.`,
      ],
      targetSeconds: 25,
    };
  }
  const paires = [
    [USUELLES[1], USUELLES[0]],
    [USUELLES[1], USUELLES[4]],
    [USUELLES[0], USUELLES[3]],
    [USUELLES[1], USUELLES[2]],
    [USUELLES[4], USUELLES[5]],
  ] as const;
  const [a, b] = rng.pick(paires);
  const somme = a[2] + b[2];
  return {
    prompt: `Calcule ${rawFrac(a[0], a[1])} + ${rawFrac(b[0], b[1])}. Écris le résultat avec une virgule.`,
    answer: num(dec(somme, 2)),
    traps: traps(dec(somme, 2), [
      [
        dec(a[0] + b[0], 1),
        'On n’additionne pas les nombres du haut : écris d’abord chaque fraction avec une virgule.',
      ],
      [dec(somme + 10, 2), 'Vérifie chaque conversion : chaque fraction se lit en centièmes.'],
    ]),
    hint: 'Écris chaque fraction avec une virgule, puis additionne.',
    steps: [
      `Écris ${rawFrac(a[0], a[1])} avec une virgule : ${ecrit(a[2])}.`,
      `Écris ${rawFrac(b[0], b[1])} avec une virgule : ${ecrit(b[2])}.`,
      `Additionne : ${ecrit(a[2])} + ${ecrit(b[2])} = **${ecrit(somme)}**.`,
    ],
    targetSeconds: 35,
  };
};

const usuelleNiveau5 = (rng: Rng): QuestionDraft => {
  const [a, b] = rng.shuffle([USUELLES[0], USUELLES[1], USUELLES[2], USUELLES[4], USUELLES[3]]).slice(0, 2) as [
    Usuelle,
    Usuelle,
  ];
  const boit = rng.pick([10, 20, 25, 30]);
  const total = a[2] + b[2];
  if (total <= boit) return usuelleNiveau5(rng);
  const reste = total - boit;
  return {
    prompt: `${rng.pick(NAMES)} verse ${rawFrac(a[0], a[1])} L de jus et ${rawFrac(b[0], b[1])} L d’eau dans un pichet. On boit ensuite ${ecrit(boit)} L. Combien de litres reste-t-il ?`,
    answer: num(dec(reste, 2), 'L'),
    traps: traps(dec(reste, 2), [
      [dec(total, 2), 'N’oublie pas ce qui a été bu.'],
      [dec(total + boit, 2), 'Ce qui est bu part du pichet : il faut l’enlever.'],
      [dec(a[2] + b[2] - 2 * boit > 0 ? total - 2 * boit : total + 10, 2), 'Ce qui est bu s’enlève une seule fois.'],
    ]),
    hint: 'Écris d’abord les fractions avec une virgule, puis calcule.',
    steps: [
      `Écris ${rawFrac(a[0], a[1])} avec une virgule : ${ecrit(a[2])} L.`,
      `Écris ${rawFrac(b[0], b[1])} avec une virgule : ${ecrit(b[2])} L.`,
      `Additionne : ${ecrit(a[2])} + ${ecrit(b[2])} = ${ecrit(total)} L.`,
      `Enlève ce qui est bu : ${ecrit(total)} − ${ecrit(boit)} = **${ecrit(reste)} L**.`,
    ],
    targetSeconds: 70,
  };
};

/** Les cinq notions historiques du chapitre, avec les identifiants d'origine. */
export function calculMentalCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('tables'),
      'Tables de multiplication',
      'Connaître des faits numériques usuels avec des entiers',
      [
        '7 × 8 = 8 × 7 : tu peux retourner une multiplication.',
        'Astuce pour × 9 : fais × 10, puis enlève une fois. 6 × 9 = 60 − 6 = 54.',
      ],
      parNiveau([tableNiveau1, tableNiveau2, tableNiveau3, tableNiveau4, tableNiveau5]),
      { mental: true },
    ),
    N(
      id('ajouter-9'),
      'Ajouter ou soustraire 9, 19, 29…',
      'Ajouter ou soustraire 8, 9, 18, 19, 28, 29, …, 98 ou 99 à un nombre',
      [
        'Pour + 19, ajoute 20, puis enlève 1. Pour + 98, ajoute 100, puis enlève 2.',
        'Pour − 29, enlève 30, puis ajoute 1 : 374 − 29 = 345.',
      ],
      parNiveau([neufNiveau1, neufNiveau2, neufNiveau3, neufNiveau4, neufNiveau5]),
      { mental: true },
    ),
    N(
      id('fois-10'),
      'Multiplier, diviser par 10, 100, 1 000',
      'Multiplier un nombre décimal par 10, 100 ou 1 000 ; Diviser un nombre décimal par 10, 100 ou 1 000',
      [
        '× 10 : chaque **chiffre** monte d’un rang. × 100 : deux rangs ; × 1 000 : trois rangs.',
        '÷ 10, ÷ 100, ÷ 1 000 : les chiffres descendent d’autant de rangs. 4,5 × 100 = 450 ; 450 ÷ 100 = 4,5.',
      ],
      parNiveau([dixNiveau1, dixNiveau2, dixNiveau3, dixNiveau4, dixNiveau5]),
      { mental: true },
    ),
    N(
      id('fois-4-5-8'),
      'Multiplier par 4, 5 ou 8',
      'Multiplier un nombre décimal par 5 ; Calculer le double d’un nombre décimal dans des cas simples',
      [
        '× 4 : prends le **double** du double. × 8 : double trois fois.',
        '× 5 : fais × 10, puis prends la **moitié**. 3,6 × 5 = 36 ÷ 2 = 18.',
      ],
      parNiveau([quatreNiveau1, quatreNiveau2, quatreNiveau3, quatreNiveau4, quatreNiveau5]),
      { mental: true },
    ),
    N(
      id('fractions-usuelles'),
      'Fractions usuelles et décimaux',
      'Connaître l’écriture décimale de fractions usuelles ; Connaître quelques relations entre des fractions usuelles',
      [
        'À savoir par cœur : {1/2} = 0,5 ; {1/4} = 0,25 ; {3/4} = 0,75 ; {1/5} = 0,2 ; {1/10} = 0,1.',
        'Une même quantité peut s’écrire avec une autre **fraction** : un demi, c’est aussi deux quarts.',
      ],
      parNiveau([usuelleNiveau1, usuelleNiveau2, usuelleNiveau3, usuelleNiveau4, usuelleNiveau5]),
      { mental: true },
    ),
  ];
}
