import { fraction, nonZero, num, traps } from '../../build.ts';
import { gcd, r } from '../../rational.ts';
import { MINUS, NAMES, par, sgn } from '../kit.ts';
import { notion, qcm, sens } from './n01-outils.ts';

/* Lot ma-4e-n01 : multiplier et diviser des relatifs (programme de 4e, 5 niveaux). */

const same = (a: number, b: number) => a < 0 === b < 0;
const signWord = (a: number, b: number) => (same(a, b) ? 'Même signe' : 'Signes contraires');
const sign = (n: number) => (n > 0 ? 'positif' : 'négatif');

// ——— Multiplier des relatifs ———

export const produitRelatifs = notion(
  'm4-produit-relatifs',
  'Multiplier des relatifs',
  'Multiplier deux nombres relatifs : d’abord dans le cas où un seul des facteurs est négatif, puis, grâce à la distributivité, dans le cas où les deux facteurs sont négatifs',
  [
    'Deux facteurs de même signe ont un produit positif ; de signes contraires, un produit négatif.',
    'Exemple : (−3) × (−4) = 12 et (−3) × 4 = −12. Avec plusieurs facteurs, compte les signes « − » : pair → +, impair → −.',
  ],
  [
    sens(
      'histoire',
      'Brahmagupta utilisait des nombres négatifs vers l’an 600 ; on les contestait encore au XVIIe siècle.',
      'Premières apparitions des nombres négatifs avec Brahmagupta (600), dont l’existence était toujours niée au XVIIe siècle.',
    ),
  ],
  (rng, level) => {
    if (level === 1) {
      const q = qcm(rng, 3, () => {
        const a = rng.int(2, 9);
        const b = rng.int(2, 9);
        const x = rng.pick([-a, a]);
        const y = x < 0 ? b : -b;
        const res = x * y;
        return {
          a,
          b,
          x,
          y,
          res,
          good: sgn(res),
          wrong: [
            { label: sgn(-res), why: 'Signes contraires : le produit est négatif.' },
            { label: sgn(-(a + b)), why: 'C’est une multiplication, pas une addition.' },
          ],
        };
      });
      const { a, b, x, y, res } = q.data;
      return {
        prompt: `Choisis le résultat de ${par(x)} × ${par(y)}.`,
        answer: q.answer,
        traps: q.traps,
        hint: 'Regarde les signes des deux facteurs : sont-ils pareils ou contraires ?',
        steps: [
          'Regarde les signes : un seul facteur est négatif.',
          'Signes contraires : le produit est négatif.',
          `Calcule ${a} × ${b} = ${a * b}. Conclus : **${sgn(res)}**.`,
        ],
        targetSeconds: 12,
      };
    }
    if (level === 2) {
      const q = qcm(rng, 4, () => {
        const x = nonZero(rng, -9, 9);
        const y = nonZero(rng, -9, 9);
        const res = x * y;
        return {
          x,
          y,
          res,
          good: sgn(res),
          wrong: [
            { label: sgn(-res), why: `${signWord(x, y)} : le produit est ${sign(res)}.` },
            { label: sgn(x + y), why: 'C’est une multiplication, pas une addition.' },
            { label: sgn(-(Math.abs(x) + Math.abs(y))), why: 'Multiplie les distances à zéro, ne les ajoute pas.' },
          ],
        };
      });
      const { x, y, res } = q.data;
      return {
        prompt: `Choisis le résultat de ${par(x)} × ${par(y)}.`,
        answer: q.answer,
        traps: q.traps,
        hint: 'Même signe → positif ; signes contraires → négatif.',
        steps: [
          `Regarde les signes : ${same(x, y) ? 'les deux facteurs ont le même signe' : 'les deux facteurs ont des signes contraires'}.`,
          `Le produit est donc ${sign(res)}.`,
          `Calcule ${Math.abs(x)} × ${Math.abs(y)} = ${Math.abs(res)}. Conclus : **${sgn(res)}**.`,
        ],
        targetSeconds: 15,
      };
    }
    if (level === 3) {
      const x = nonZero(rng, -9, 9);
      const y = nonZero(rng, -9, 9);
      const res = x * y;
      return {
        prompt: `Calcule ${par(x)} × ${par(y)}.`,
        answer: num(res),
        traps: traps(r(res), [
          [-res, `${signWord(x, y)} : le produit est ${sign(res)}.`],
          [x + y, 'C’est une multiplication, pas une addition.'],
        ]),
        hint: 'Même signe → positif ; signes contraires → négatif.',
        steps: [
          `Regarde les signes : ${same(x, y) ? 'même signe' : 'signes contraires'}.`,
          `Le résultat est ${sign(res)}.`,
          `Calcule ${Math.abs(x)} × ${Math.abs(y)} = ${Math.abs(res)}. Conclus : **${sgn(res)}**.`,
        ],
        targetSeconds: 12,
      };
    }
    if (level === 4) {
      const count = rng.pick([3, 4]);
      const xs = Array.from({ length: count }, () => nonZero(rng, -5, 5));
      const res = xs.reduce((p, x) => p * x, 1);
      const negs = xs.filter((x) => x < 0).length;
      return {
        prompt: `Calcule ${xs.map(par).join(' × ')}.`,
        answer: num(res),
        traps: traps(r(res), [
          [
            -res,
            `Il y a ${negs} facteur${negs > 1 ? 's' : ''} négatif${negs > 1 ? 's' : ''} : ${negs % 2 === 0 ? 'nombre pair → positif' : 'nombre impair → négatif'}.`,
          ],
          [xs.reduce((s, x) => s + x, 0), 'C’est une multiplication, pas une addition.'],
        ]),
        hint: 'Compte les facteurs négatifs : pair → positif, impair → négatif.',
        steps: [
          `Compte les facteurs négatifs : il y en a ${negs}.`,
          `${negs} est ${negs % 2 === 0 ? 'pair' : 'impair'} : le résultat est ${sign(res)}.`,
          `Calcule ${xs.map((x) => Math.abs(x)).join(' × ')} = ${Math.abs(res)}. Conclus : **${sgn(res)}**.`,
        ],
        targetSeconds: 30,
      };
    }
    const a = rng.int(2, 9);
    const n = rng.int(2, 9);
    const who = rng.pick(NAMES);
    const kind = rng.pick(['ajoute', 'efface', 'baisse'] as const);
    const res = kind === 'efface' ? a * n : -a * n;
    const prompts = {
      ajoute: `${who} note ${n} dettes de ${a} € chacune dans son carnet. De combien le solde varie-t-il, en euros ?`,
      efface: `${who} efface ${n} dettes de ${a} € chacune de son carnet. De combien le solde varie-t-il, en euros ?`,
      baisse: `La température baisse de ${a} °C chaque heure pendant ${n} h. Quelle est la variation totale, en °C ?`,
    };
    const calc = {
      ajoute: `${n} × (${MINUS}${a})`,
      efface: `(${MINUS}${n}) × (${MINUS}${a})`,
      baisse: `${n} × (${MINUS}${a})`,
    };
    return {
      prompt: prompts[kind],
      answer: num(res),
      traps: traps(r(res), [
        [
          -res,
          kind === 'efface'
            ? 'Effacer une dette fait monter le solde.'
            : 'Une dette ou une baisse fait varier de façon négative.',
        ],
        [res < 0 ? -(n + a) : n + a, 'On multiplie le nombre de dettes ou d’heures par la valeur de chacune.'],
      ]),
      hint: `Traduis la situation par un produit : ${kind === 'efface' ? 'effacer, c’est un nombre négatif de dettes' : 'une dette ou une baisse vaut un nombre négatif'}.`,
      steps: [
        `Écris le produit : ${calc[kind]}.`,
        `${kind === 'efface' ? 'Deux facteurs négatifs' : 'Un seul facteur négatif'} : le résultat est ${sign(res)}.`,
        `Calcule ${n} × ${a} = ${n * a}. Conclus : **${sgn(res)}**.`,
      ],
      targetSeconds: 40,
    };
  },
);

// ——— Diviser des relatifs ———

export const quotientRelatifs = notion(
  'm4-quotient-relatifs',
  'Diviser des relatifs',
  'Diviser deux nombres relatifs',
  [
    'Pour la division, la règle des signes est la même que pour la multiplication : même signe → quotient positif.',
    'Exemple : (−20) ÷ (−4) = 5 et (−20) ÷ 4 = −5. Quand la division ne tombe pas juste, on écrit le quotient en fraction.',
  ],
  [
    sens(
      'usage',
      'Les relatifs décrivent la température, l’altitude ou le temps quand les valeurs passent sous zéro.',
      'Utiliser les nombres relatifs pour représenter des grandeurs observables qui peuvent prendre des valeurs inférieures à zéro (température, temps, altitude, etc.)',
    ),
  ],
  (rng, level) => {
    if (level <= 2) {
      const q = qcm(rng, level === 1 ? 3 : 4, () => {
        const d = level === 1 ? rng.int(2, 9) * rng.pick([-1, 1]) : nonZero(rng, -9, 9);
        const k = rng.int(2, 12);
        const quo = level === 1 ? (d < 0 ? k : -k) : rng.pick([-1, 1]) * k;
        const n = quo * d;
        const wrong = [
          { label: sgn(-quo), why: `${signWord(n, d)} : le quotient est ${sign(quo)}.` },
          { label: sgn(n - d), why: 'C’est une division, pas une soustraction.' },
          { label: sgn(n + d), why: 'C’est une division, pas une addition.' },
        ];
        return { n, d, quo, good: sgn(quo), wrong: wrong.slice(0, level === 1 ? 2 : 3) };
      });
      const { n, d, quo } = q.data;
      return {
        prompt: `Choisis le résultat de ${par(n)} ÷ ${par(d)}.`,
        answer: q.answer,
        traps: q.traps,
        hint: 'Même règle des signes que pour la multiplication.',
        steps: [
          `Regarde les signes : ${same(n, d) ? 'même signe' : 'signes contraires'}.`,
          `Le quotient est donc ${sign(quo)}.`,
          `Calcule ${Math.abs(n)} ÷ ${Math.abs(d)} = ${Math.abs(quo)}. Conclus : **${sgn(quo)}**.`,
        ],
        targetSeconds: 15,
      };
    }
    if (level === 3) {
      const quo = nonZero(rng, -12, 12);
      const d = nonZero(rng, -9, 9);
      const n = quo * d;
      return {
        prompt: `Calcule ${par(n)} ÷ ${par(d)}.`,
        answer: num(quo),
        traps: traps(r(quo), [[-quo, `${signWord(n, d)} : le quotient est ${sign(quo)}.`]]),
        hint: 'Même règle des signes que pour la multiplication.',
        steps: [
          `Regarde les signes : ${same(n, d) ? 'même signe' : 'signes contraires'}.`,
          `Le quotient est ${sign(quo)}.`,
          `Calcule ${Math.abs(n)} ÷ ${Math.abs(d)} = ${Math.abs(quo)}. Conclus : **${sgn(quo)}**.`,
        ],
        targetSeconds: 15,
      };
    }
    if (level === 4) {
      let n = 0;
      let d = 0;
      while (n === 0 || d === 0 || n % d === 0 || gcd(n, d) === 1) {
        n = nonZero(rng, -18, 18);
        d = nonZero(rng, -9, 9);
      }
      const v = r(n, d);
      return {
        prompt: `Écris ${par(n)} ÷ ${par(d)} sous la forme d’une fraction simplifiée.`,
        answer: fraction(v),
        traps: traps(v, [
          [r(-n, d), `${signWord(n, d)} : le quotient est ${sign(v.n)}.`],
          [r(d, n), 'Le nombre qu’on divise va en haut de la fraction.'],
        ]),
        hint: 'Trouve d’abord le signe, puis simplifie la fraction.',
        steps: [
          `Regarde les signes : ${same(n, d) ? 'même signe' : 'signes contraires'}. Le quotient est ${sign(v.n)}.`,
          `Écris ${Math.abs(n)} sur ${Math.abs(d)} : {${Math.abs(n)}/${Math.abs(d)}}.`,
          `Simplifie par ${gcd(n, d)}. Conclus : **${v.n < 0 ? MINUS : ''}{${Math.abs(v.n)}/${v.d}}**.`,
        ],
        targetSeconds: 35,
      };
    }
    const t = rng.int(2, 9);
    const rate = nonZero(rng, -9, 9);
    const start = rng.int(-20, 20);
    const end = start + rate * t;
    const kind = rng.pick(['compte', 'plongeur', 'lac'] as const);
    const prompts = {
      compte: `Le solde d’un compte passe de ${sgn(start)} € à ${sgn(end)} € en ${t} mois, de façon régulière. Calcule la variation par mois, en euros.`,
      plongeur: `Un plongeur passe de l’altitude ${sgn(start)} m à ${sgn(end)} m en ${t} minutes, à vitesse constante. Calcule la variation par minute, en mètres.`,
      lac: `Le niveau d’un lac passe de ${sgn(start)} cm à ${sgn(end)} cm en ${t} semaines, de façon régulière. Calcule la variation par semaine, en cm.`,
    };
    const diff = end - start;
    return {
      prompt: prompts[kind],
      answer: num(rate),
      traps: traps(r(rate), [
        [-rate, 'Regarde le sens : une baisse donne une variation négative, une hausse une variation positive.'],
        [diff, 'Pense à diviser la variation totale par la durée.'],
      ]),
      hint: 'Variation totale = valeur finale − valeur de départ ; puis divise par la durée.',
      steps: [
        `Calcule la variation totale : ${sgn(end)} − ${par(start)} = ${sgn(diff)}.`,
        `Divise par la durée : ${par(diff)} ÷ ${t}.`,
        `Applique la règle des signes. Conclus : **${sgn(rate)}** par unité de temps.`,
      ],
      targetSeconds: 45,
    };
  },
);

// ——— Enchaîner des opérations ———

export const enchainementRelatifs = notion(
  'm4-enchainement-relatifs',
  'Enchaîner des opérations avec des relatifs',
  'Savoir calculer un enchainement d’opérations avec des nombres relatifs',
  [
    'Dans un enchaînement, respecte les priorités : parenthèses, puis × et ÷, puis + et −.',
    'Applique la règle des signes à chaque étape : 3 + (−2) × 4 = 3 + (−8) = −5.',
  ],
  [
    sens(
      'savais-tu',
      'Les relatifs ont été introduits pour que toutes les soustractions soient possibles.',
      'Les nombres relatifs sont introduits afin de rendre possible toutes les soustractions.',
    ),
  ],
  (rng, level) => {
    if (level === 1) {
      const q = qcm(rng, 3, () => {
        const a = nonZero(rng, -9, 9);
        const b = nonZero(rng, -5, 5);
        const c = nonZero(rng, -5, 5);
        return {
          a,
          b,
          c,
          res: a + b * c,
          good: sgn(a + b * c),
          wrong: [
            { label: sgn((a + b) * c), why: 'La multiplication passe avant l’addition.' },
            { label: sgn(a + b + c), why: 'Il y a une multiplication : ce n’est pas une addition de trois nombres.' },
          ],
        };
      });
      const { a, b, c, res } = q.data;
      return {
        prompt: `Choisis le résultat de ${sgn(a)} + ${par(b)} × ${par(c)}.`,
        answer: q.answer,
        traps: q.traps,
        hint: 'Quelle opération a la priorité : l’addition ou la multiplication ?',
        steps: [
          'Repère la multiplication : elle passe en premier.',
          `Calcule ${par(b)} × ${par(c)} = ${sgn(b * c)}.`,
          `Ajoute : ${sgn(a)} + ${par(b * c)}. Conclus : **${sgn(res)}**.`,
        ],
        targetSeconds: 20,
      };
    }
    const paren = rng.next() < 0.5;
    if (level === 2) {
      const q = qcm(rng, 4, () => {
        const a = nonZero(rng, -9, 9);
        const b = nonZero(rng, -5, 5);
        const c = nonZero(rng, -5, 5);
        const res = paren ? (a + b) * c : a - b * c;
        return {
          a,
          b,
          c,
          res,
          good: sgn(res),
          wrong: paren
            ? [
                { label: sgn(a + b * c), why: 'Les parenthèses passent en premier.' },
                { label: sgn(-res), why: 'Vérifie la règle des signes pour le produit.' },
                { label: sgn(a + b + c), why: 'Il faut multiplier la parenthèse par le dernier facteur.' },
              ]
            : [
                { label: sgn((a - b) * c), why: 'La multiplication passe avant la soustraction.' },
                { label: sgn(a + b * c), why: 'On soustrait le produit : attention au signe de la soustraction.' },
                { label: sgn(a - b + c), why: 'Il y a une multiplication à faire d’abord.' },
              ],
        };
      });
      const { a, b, c, res } = q.data;
      return {
        prompt: paren
          ? `Choisis le résultat de (${sgn(a)} + ${par(b)}) × ${par(c)}.`
          : `Choisis le résultat de ${sgn(a)} − ${par(b)} × ${par(c)}.`,
        answer: q.answer,
        traps: q.traps,
        hint: paren ? 'Calcule d’abord la parenthèse.' : 'La multiplication passe avant la soustraction.',
        steps: paren
          ? [
              `Calcule la parenthèse : ${sgn(a)} + ${par(b)} = ${sgn(a + b)}.`,
              `Multiplie : ${par(a + b)} × ${par(c)}.`,
              `Applique la règle des signes. Conclus : **${sgn(res)}**.`,
            ]
          : [
              `Calcule d’abord le produit : ${par(b)} × ${par(c)} = ${sgn(b * c)}.`,
              `Soustrais : ${sgn(a)} − ${par(b * c)}.`,
              `Soustraire un relatif, c’est ajouter son opposé. Conclus : **${sgn(res)}**.`,
            ],
        targetSeconds: 25,
      };
    }
    const a = nonZero(rng, -9, 9);
    const b = nonZero(rng, -5, 5);
    const c = nonZero(rng, -5, 5);
    if (level === 3) {
      const div = rng.next() < 0.5;
      const k = nonZero(rng, -6, 6);
      const d = nonZero(rng, -5, 5);
      const second = div ? `${par(k * d)} ÷ ${par(d)}` : `${par(b)} × ${par(c)}`;
      const sv = div ? k : b * c;
      const res = a + sv;
      return {
        prompt: `Calcule ${sgn(a)} + ${second}.`,
        answer: num(res),
        traps: traps(r(res), [
          [
            div ? a + k * d : (a + b) * c,
            div ? 'Il faut aussi faire la division.' : 'Fais la multiplication avant l’addition.',
          ],
          [a - sv, 'On ajoute le résultat de l’opération, avec son signe.'],
        ]),
        hint: 'La multiplication et la division passent avant l’addition.',
        steps: [
          `Repère l’opération prioritaire : ${div ? 'la division' : 'la multiplication'}.`,
          `Calcule ${second} = ${sgn(sv)}.`,
          `Ajoute : ${sgn(a)} + ${par(sv)}. Conclus : **${sgn(res)}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      const d = nonZero(rng, -9, 9);
      const res = (a + b) * c - d;
      return {
        prompt: `Calcule (${sgn(a)} + ${par(b)}) × ${par(c)} − ${par(d)}.`,
        answer: num(res),
        traps: traps(r(res), [
          [a + b * c - d, 'Les parenthèses passent en premier.'],
          [
            (a + b) * c + d,
            'Soustraire un nombre négatif revient à ajouter son opposé ; soustraire un positif, à l’enlever.',
          ],
          [(a + b) * (c - d), 'La soustraction se fait après la multiplication.'],
        ]),
        hint: 'Parenthèses, puis multiplication, puis soustraction.',
        steps: [
          `Calcule la parenthèse : ${sgn(a)} + ${par(b)} = ${sgn(a + b)}.`,
          `Multiplie : ${par(a + b)} × ${par(c)} = ${sgn((a + b) * c)}.`,
          `Soustrais : ${sgn((a + b) * c)} − ${par(d)}. Conclus : **${sgn(res)}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const n = rng.int(2, 9);
    const p = rng.int(2, 9);
    const q = rng.int(2, 9);
    const start = rng.int(-15, 15);
    const kind = rng.pick(['compte', 'temperature', 'plongeur'] as const);
    const res = start - n * p + q;
    const prompts = {
      compte: `Le solde d’un compte est de ${sgn(start)} €. On prélève ${p} € par mois pendant ${n} mois, puis on reçoit ${q} €. Quel est le nouveau solde, en euros ?`,
      temperature: `À 6 h, il fait ${sgn(start)} °C. La température baisse de ${p} °C par heure pendant ${n} h, puis remonte de ${q} °C. Quelle température obtient-on, en °C ?`,
      plongeur: `Un plongeur est à l’altitude ${sgn(start)} m. Il descend de ${p} m par minute pendant ${n} min, puis remonte de ${q} m. Quelle est son altitude, en mètres ?`,
    };
    return {
      prompt: prompts[kind],
      answer: num(res),
      traps: traps(r(res), [
        [start + n * p + q, 'Une baisse ou une descente fait varier de façon négative.'],
        [start - p + q, `La baisse se répète ${n} fois : multiplie.`],
        [(start - n) * p + q, 'On multiplie le nombre de répétitions par la baisse, puis on l’ajoute au départ.'],
      ]),
      hint: 'Écris le calcul : départ + répétitions × variation + dernier changement.',
      steps: [
        `Écris le calcul : ${sgn(start)} + ${n} × (${MINUS}${p}) + ${q}.`,
        `Calcule d’abord le produit : ${n} × (${MINUS}${p}) = ${sgn(-n * p)}.`,
        `Additionne : ${sgn(start)} + (${sgn(-n * p)}) + ${q}. Conclus : **${sgn(res)}**.`,
      ],
      targetSeconds: 55,
    };
  },
);

// ——— Vocabulaire du calcul ———

const NATURES = ['Une somme', 'Une différence', 'Un produit', 'Un quotient'] as const;
const NATURE_TEXT: Readonly<Record<string, readonly string[]>> = {
  'Une somme': ['somme', 'une somme', 'la somme'],
  'Une différence': ['différence', 'une différence', 'la différence', 'difference', 'une difference', 'la difference'],
  'Un produit': ['produit', 'un produit', 'le produit'],
  'Un quotient': ['quotient', 'un quotient', 'le quotient'],
};
const OP = { 'Une somme': '+', 'Une différence': '−', 'Un produit': '×', 'Un quotient': '÷' } as const;

export const vocabulaireRelatifs = notion(
  'm4-vocabulaire-calcul',
  'Somme, produit, quotient : la dernière opération',
  'Utiliser le vocabulaire (somme, quotient, etc.) à partir d’un enchainement d’opérations dans un programme de calcul et inversement',
  [
    'La nature d’une expression est donnée par sa dernière opération : (3 + 4) × 5 est un produit ; 3 + 4 × 5 est une somme.',
    'Les mots : somme (+), différence (−), produit (×), quotient (÷).',
  ],
  [
    sens(
      'savais-tu',
      'Le mot quotient désigne le résultat d’une division, mais aussi son écriture.',
      'on appelle quotient le résultat d’une division ou l’expression d’une division',
    ),
  ],
  (rng, level) => {
    const a = nonZero(rng, -9, 9);
    const b = rng.int(2, 9);
    const c = rng.int(2, 9);
    if (level === 1) {
      const nature = rng.pick(NATURES);
      const q = qcm(rng, 3, () => ({
        good: nature,
        wrong: rng
          .shuffle(NATURES.filter((x) => x !== nature))
          .slice(0, 2)
          .map((x) => ({ label: x, why: `Regarde le signe ${OP[nature]} : c’est ${nature.toLowerCase()}.` })),
      }));
      return {
        prompt: `Quelle est la nature de l’expression ${sgn(a)} ${OP[nature]} ${b} ?`,
        answer: q.answer,
        traps: q.traps,
        hint: 'Regarde le seul signe d’opération de l’expression.',
        steps: [
          `Repère le signe d’opération : ${OP[nature]}.`,
          `Le signe ${OP[nature]} correspond à ${nature.toLowerCase()}.`,
          `Conclus : c’est **${nature.toLowerCase()}**.`,
        ],
        targetSeconds: 12,
      };
    }
    const first = {
      mul: 'On multiplie d’abord',
      div: 'On divise d’abord',
      par: 'La parenthèse se calcule d’abord',
      prod: 'Le produit se calcule d’abord',
    };
    const forms =
      level === 2
        ? [
            {
              e: `${sgn(a)} + ${b} × ${c}`,
              n: 'Une somme',
              why: `${first.mul}, puis on additionne : la dernière opération est l’addition.`,
            },
            {
              e: `${sgn(a)} × ${b} − ${c}`,
              n: 'Une différence',
              why: `${first.mul}, puis on soustrait : la dernière opération est la soustraction.`,
            },
            {
              e: `${sgn(a)} − ${b} ÷ ${c}`,
              n: 'Une différence',
              why: `${first.div}, puis on soustrait : la dernière opération est la soustraction.`,
            },
            {
              e: `${sgn(a)} ÷ ${b} + ${c}`,
              n: 'Une somme',
              why: `${first.div}, puis on additionne : la dernière opération est l’addition.`,
            },
          ]
        : [
            {
              e: `(${sgn(a)} + ${b}) × ${c}`,
              n: 'Un produit',
              why: `${first.par}, puis on multiplie : la dernière opération est la multiplication.`,
            },
            {
              e: `(${sgn(a)} − ${b}) ÷ ${c}`,
              n: 'Un quotient',
              why: `${first.par}, puis on divise : la dernière opération est la division.`,
            },
            {
              e: `(${sgn(a)} × ${b}) + ${c}`,
              n: 'Une somme',
              why: `${first.prod}, puis on additionne : la dernière opération est l’addition.`,
            },
            {
              e: `(${sgn(a)} + ${b}) − ${c}`,
              n: 'Une différence',
              why: `${first.par}, puis on soustrait : la dernière opération est la soustraction.`,
            },
          ];
    if (level <= 3) {
      const f = rng.pick(forms);
      const steps = [
        level === 2
          ? 'Repère les priorités : × et ÷ passent avant + et −.'
          : 'Repère les parenthèses et les priorités.',
        f.why,
        `Conclus : c’est **${f.n.toLowerCase()}**.`,
      ];
      if (level === 2) {
        const q = qcm(rng, 4, () => ({
          good: f.n,
          wrong: NATURES.filter((x) => x !== f.n).map((x) => ({
            label: x,
            why: 'Cherche l’opération qu’on fait en dernier, avec les priorités.',
          })),
        }));
        return {
          prompt: `Quelle est la nature de l’expression ${f.e} ?`,
          answer: q.answer,
          traps: q.traps,
          hint: 'Quelle opération fait-on en dernier, avec les priorités ?',
          steps,
          targetSeconds: 20,
        };
      }
      return {
        prompt: `Donne la nature de l’expression ${f.e} (somme, différence, produit ou quotient).`,
        answer: { kind: 'text', accepted: NATURE_TEXT[f.n] ?? [] },
        traps: [],
        hint: 'Quelle opération fait-on en dernier, avec les priorités ?',
        steps,
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      const x = nonZero(rng, -6, 6);
      const y = nonZero(rng, -6, 6);
      const z = nonZero(rng, -4, 4);
      const kind = rng.pick(['produit', 'quotient', 'somme', 'difference'] as const);
      const k = rng.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
      const text = {
        produit: {
          t: `le produit de la somme de ${par(x)} et ${par(y)} par ${par(z)}`,
          e: `(${par(x)} + ${par(y)}) × ${par(z)}`,
          v: (x + y) * z,
        },
        quotient: {
          t: `le quotient de la différence de ${par(x * k + y * k)} et ${par(y * k)} par ${par(k)}`,
          e: `(${par(x * k + y * k)} − ${par(y * k)}) ÷ ${par(k)}`,
          v: x,
        },
        somme: {
          t: `la somme du produit de ${par(x)} par ${par(y)} et de ${par(z)}`,
          e: `${par(x)} × ${par(y)} + ${par(z)}`,
          v: x * y + z,
        },
        difference: {
          t: `la différence du produit de ${par(x)} par ${par(y)} et de ${par(z)}`,
          e: `${par(x)} × ${par(y)} − ${par(z)}`,
          v: x * y - z,
        },
      }[kind];
      const wrongV =
        kind === 'produit'
          ? x + y * z
          : kind === 'quotient'
            ? x * k + y * k - y
            : kind === 'somme'
              ? x * (y + z)
              : x * (y - z);
      return {
        prompt: `Calcule ${text.t}.`,
        answer: num(text.v),
        traps: traps(r(text.v), [
          [wrongV, 'Traduis les mots dans l’ordre : la dernière opération est celle qui est nommée en premier.'],
        ]),
        hint: 'Écris d’abord l’expression, avec des parenthèses si besoin.',
        steps: [
          `Repère l’opération nommée en premier : c’est la dernière à effectuer.`,
          `Écris l’expression : ${text.e}.`,
          `Calcule en respectant les priorités. Conclus : **${sgn(text.v)}**.`,
        ],
        targetSeconds: 50,
      };
    }
    const x = nonZero(rng, -9, 9);
    const div = rng.next() < 0.5;
    const second = rng.pick([-5, -4, -3, -2, 2, 3, 4, 5]);
    const start = div ? second * rng.int(-6, 6) - a : x;
    const mid = start + a;
    const last = nonZero(rng, -9, 9);
    const afterMul = div ? mid / second : mid * second;
    const res = afterMul - last;
    return {
      prompt: `Programme de calcul : choisis ${sgn(start)} ; ajoute ${par(a)} ; ${div ? 'divise le résultat par' : 'multiplie le résultat par'} ${par(second)} ; soustrais ${par(last)}. Quel nombre obtiens-tu ?`,
      answer: num(res),
      traps: traps(r(res), [
        [afterMul + last, 'Soustraire un nombre, c’est enlever sa valeur avec son signe : ajoute son opposé.'],
        [mid - last, 'N’oublie pas l’instruction de multiplication ou de division.'],
      ]),
      hint: 'Suis les instructions une par une, en écrivant le résultat après chacune.',
      steps: [
        `Ajoute ${par(a)} : ${sgn(start)} + ${par(a)} = ${sgn(mid)}.`,
        `${div ? 'Divise' : 'Multiplie'} par ${par(second)} : ${sgn(afterMul)}.`,
        `Soustrais ${par(last)}. La dernière opération du programme est une différence. Conclus : **${sgn(res)}**.`,
      ],
      targetSeconds: 55,
    };
  },
);
