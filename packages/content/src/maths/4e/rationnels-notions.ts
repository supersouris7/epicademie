import { fraction, num, traps } from '../../build.ts';
import { add, dec, div, fmt, frac, gcd, mul, neg, r, rawFrac, sub, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import { NAMES, sgn } from '../kit.ts';
import { notion, properFrac, qcm, sens } from './n01-outils.ts';

/* Lot ma-4e-n01 : nombres rationnels (programme de 4e, 5 niveaux). */

const raw = (x: Rational) => frac(x);
/** Fraction écrite entre parenthèses quand elle est négative : (−{5/9}). */
const par = (n: number, d: number) => (n < 0 ? `(${rawFrac(n, d)})` : rawFrac(n, d));
/** Fraction irréductible quelconque (numérateur de 1 à 9, dénominateur de 2 à 9, différents). */
const anyFrac = (rng: Rng): readonly [number, number] => {
  for (;;) {
    const a = rng.int(1, 9);
    const b = rng.int(2, 9);
    if (a !== b && gcd(a, b) === 1) return [a, b];
  }
};
const inv = (x: Rational) => r(x.d, x.n);
const signed = (rng: Rng) => rng.pick([-1, 1]);

// ——— Simplifier une fraction ———

export const simplifier = notion(
  'm4-simplifier',
  'Simplifier une fraction',
  'Simplifier une fraction',
  [
    'On divise le numérateur et le dénominateur par un même nombre : {12/18} = {6/9} = {2/3}.',
    'Continue jusqu’à obtenir une **fraction irréductible**, qu’on ne peut plus simplifier.',
  ],
  [
    sens(
      'usage',
      'Multiples et diviseurs servent à simplifier les fractions et à résoudre des problèmes.',
      'Les multiples et les diviseurs sont utilisés en lien avec les fractions, mais également dans le cadre de résolution de problèmes',
    ),
  ],
  (rng, level) => {
    const [a, b] = properFrac(rng, 9);
    if (level <= 2) {
      const k = level === 1 ? rng.pick([2, 3, 4, 5, 10]) : rng.pick([4, 6, 8, 9, 12]);
      const p = k % 2 === 0 ? 2 : 3;
      const q = qcm(rng, level === 1 ? 3 : 4, () => ({
        good: rawFrac(a, b),
        wrong: [
          { label: rawFrac(a * k, b), why: 'Il faut diviser aussi le dénominateur, par le même nombre.' },
          { label: rawFrac(a, b * k), why: 'Il faut diviser aussi le numérateur, par le même nombre.' },
          {
            label: rawFrac(a * (k / p), b * (k / p)),
            why: `Cette fraction est égale mais pas irréductible : divise encore par ${k / p}.`,
          },
          { label: rawFrac(b, a), why: 'Simplifier ne retourne pas la fraction.' },
        ].slice(0, level === 1 ? 2 : 3),
      }));
      return {
        prompt:
          level === 1
            ? `Choisis la fraction égale à ${rawFrac(a * k, b * k)} avec des plus petits nombres.`
            : `Choisis la fraction irréductible égale à ${rawFrac(a * k, b * k)}.`,
        answer: q.answer,
        traps: q.traps,
        hint: `Cherche un nombre qui divise ${a * k} et ${b * k}.`,
        steps: [
          `Cherche un nombre qui divise ${a * k} et ${b * k} : ${k} convient.`,
          `Divise le haut et le bas par ${k} : ${a * k} ÷ ${k} = ${a} et ${b * k} ÷ ${k} = ${b}.`,
          `Conclus : **${rawFrac(a, b)}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 5) {
      const k = rng.int(2, Math.max(2, Math.floor(30 / b)));
      const stories = [
        `Dans une classe de ${b * k} élèves, ${a * k} vont au collège à vélo.`,
        `Sur ${b * k} matchs de la saison, une équipe en a gagné ${a * k}.`,
        `Une recette utilise ${a * k} g de chocolat pour ${b * k} g de pâte.`,
      ];
      const asks = [
        'Quelle fraction des élèves vient à vélo',
        'Quelle fraction des matchs a-t-elle gagnée',
        'Quelle fraction de la pâte est du chocolat',
      ];
      const i = rng.int(0, 2);
      const v = r(a, b);
      return {
        prompt: `${stories[i]} ${asks[i]} ? Donne une fraction irréductible.`,
        answer: fraction(v),
        traps: traps(v, [
          [r(a, b * k), 'Divise le haut ET le bas par le même nombre.'],
          [r(b, a), 'La partie va en haut, le total en bas.'],
        ]),
        hint: 'Écris la partie sur le total, puis simplifie.',
        steps: [
          `Écris la partie sur le total : ${rawFrac(a * k, b * k)}.`,
          `Divise le haut et le bas par ${k}.`,
          `Conclus : **${rawFrac(a, b)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    const k = level === 3 ? rng.int(2, 9) : rng.int(5, 14);
    const improper = level === 4 && rng.next() < 0.5;
    const top = improper ? b + a : a;
    const s = level === 4 ? signed(rng) : 1;
    const v = r(s * top, b);
    return {
      prompt: `Simplifie ${rawFrac(s * top * k, b * k)} pour obtenir une fraction irréductible.`,
      answer: fraction(v),
      traps: traps(v, [
        [
          r(s * (top * k - k + 1), b * k - k + 1),
          'On ne soustrait pas : on divise en haut et en bas par le même nombre.',
        ],
        [neg(v), 'Le signe ne change pas quand on simplifie.'],
        [r(b, s * top), 'Simplifier ne retourne pas la fraction.'],
      ]),
      hint: `Cherche un diviseur commun à ${top * k} et ${b * k}.`,
      steps: [
        `Cherche un diviseur commun à ${top * k} et ${b * k} : ${k} convient.`,
        `Divise le haut et le bas par ${k}.`,
        `Vérifie que ${top} et ${b} n’ont plus de diviseur commun. Conclus : **${frac(v)}**.`,
      ],
      targetSeconds: 25,
    };
  },
);

// ——— Multiplier des fractions ———

/** Deux fractions propres dont le produit est irréductible. */
function coprimePair(rng: Rng): readonly [readonly [number, number], readonly [number, number]] {
  for (;;) {
    const x = properFrac(rng, 8);
    const y = properFrac(rng, 8);
    if (gcd(x[0] * y[0], x[1] * y[1]) === 1) return [x, y];
  }
}

export const produitFractions = notion(
  'm4-produit-fractions',
  'Multiplier des fractions',
  'Calculer le produit de nombres rationnels',
  [
    'Pour multiplier deux fractions, on multiplie les numérateurs entre eux et les dénominateurs entre eux : {2/3} × {4/5} = {8/15}.',
    'Le **produit** de deux nombres de signes contraires est négatif. Simplifie le résultat, ou avant de multiplier.',
  ],
  [
    sens(
      'usage',
      'Au collège, on apprend à multiplier et à diviser des fractions, pas seulement à les additionner.',
      'Les opérations sur les fractions sont étendues à la multiplication et à la division.',
    ),
  ],
  (rng, level) => {
    if (level <= 2) {
      const q = qcm(rng, level === 1 ? 3 : 4, () => {
        const [[a, b], [c, d]] = coprimePair(rng);
        const s = level === 1 ? 1 : signed(rng);
        return {
          a,
          b,
          c,
          d,
          s,
          good: rawFrac(s * a * c, b * d),
          wrong: [
            {
              label: rawFrac(s * (a * d + c * b), b * d),
              why: 'Pour multiplier, pas besoin de même dénominateur : haut × haut, bas × bas.',
            },
            { label: rawFrac(s * a * c, b + d), why: 'On multiplie aussi les dénominateurs, on ne les ajoute pas.' },
            { label: rawFrac(-s * a * c, b * d), why: 'Vérifie le signe du produit.' },
          ].slice(0, level === 1 ? 2 : 3),
        };
      });
      const { a, b, c, d, s } = q.data;
      return {
        prompt: `Choisis le résultat de ${rawFrac(s * a, b)} × ${rawFrac(c, d)}.`,
        answer: q.answer,
        traps: q.traps,
        hint: 'Numérateur × numérateur, dénominateur × dénominateur.',
        steps: [
          `Multiplie les numérateurs : ${a} × ${c} = ${a * c}.`,
          `Multiplie les dénominateurs : ${b} × ${d} = ${b * d}.`,
          `Pense au signe. Conclus : **${rawFrac(s * a * c, b * d)}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 5) {
      const [[a, b], [c, d]] = [properFrac(rng, 8), properFrac(rng, 8)];
      const res = mul(r(a, b), r(c, d));
      const kind = rng.pick(['jardin', 'escargot', 'robinet'] as const);
      const prompts = {
        jardin: `Un jardin rectangulaire mesure ${rawFrac(a, b)} m sur ${rawFrac(c, d)} m. Quelle est son aire, en m² ? Donne une fraction simplifiée.`,
        escargot: `Un escargot avance de ${rawFrac(a, b)} m par minute pendant ${rawFrac(c, d)} min. Quelle distance parcourt-il, en m ? Donne une fraction simplifiée.`,
        robinet: `Un robinet débite ${rawFrac(a, b)} L par minute pendant ${rawFrac(c, d)} min. Quel volume coule, en L ? Donne une fraction simplifiée.`,
      };
      return {
        prompt: prompts[kind],
        answer: fraction(res),
        traps: traps(res, [
          [add(r(a, b), r(c, d)), 'La situation se traduit par une multiplication.'],
          [r(a * c, b + d), 'On multiplie aussi les dénominateurs.'],
        ]),
        hint: `${kind === 'jardin' ? 'Aire = longueur × largeur' : 'Quantité = débit ou vitesse × durée'}.`,
        steps: [
          `Écris le produit : ${rawFrac(a, b)} × ${rawFrac(c, d)}.`,
          `Multiplie les numérateurs et les dénominateurs : ${rawFrac(a * c, b * d)}.`,
          `Simplifie si tu peux. Conclus : **${frac(res)}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const [a, b] = anyFrac(rng);
    const [c, d] = anyFrac(rng);
    let sa = 1;
    let sc = 1;
    if (level === 4)
      [sa, sc] = rng.pick([
        [-1, 1],
        [1, -1],
        [-1, -1],
      ] as const);
    const res = mul(r(sa * a, b), r(sc * c, d));
    return {
      prompt: `Calcule ${rawFrac(sa * a, b)} × ${par(sc * c, d)} et donne le résultat simplifié.`,
      answer: fraction(res),
      traps: traps(res, [
        [
          r(sa * a * d + sc * c * b, b * d),
          'Pour multiplier, pas besoin de même dénominateur : haut × haut, bas × bas.',
        ],
        [
          neg(res),
          level === 4
            ? 'Vérifie le signe : même signe → positif, signes contraires → négatif.'
            : 'Deux nombres positifs ont un produit positif.',
        ],
      ]),
      hint: 'Numérateur × numérateur, dénominateur × dénominateur, puis simplifie.',
      steps: [
        `Trouve le signe : le produit est ${res.n < 0 ? 'négatif' : 'positif'}.`,
        `Multiplie : ${rawFrac(sa * a, b)} × ${rawFrac(sc * c, d)} = ${rawFrac(sa * sc * a * c, b * d)}.`,
        `Simplifie. Conclus : **${frac(res)}**.`,
      ],
      targetSeconds: 30,
    };
  },
);

// ——— Inverse d'un nombre ———

export const inverse = notion(
  'm4-inverse',
  'Inverse d’un nombre',
  'Définir l’inverse d’un nombre et connaitre sa notation',
  [
    'L’**inverse** d’un nombre x non nul est le nombre qui, multiplié par x, donne 1. On le note {1/x}.',
    'L’inverse de 5 est {1/5} ; l’inverse de {3/4} est {4/3}. L’inverse garde le signe du nombre.',
  ],
  [
    sens(
      'usage',
      'Les opérations inverses aident à résoudre des équations comme 3x = 12.',
      "Résoudre des équations du type a𝑥 = c ou 𝑥 + b = c par des méthodes arithmétiques s'appuyant sur les opérations inverses.",
    ),
  ],
  (rng, level) => {
    if (level === 1) {
      const n = rng.int(2, 12);
      const q = qcm(rng, 3, () => ({
        good: rawFrac(1, n),
        wrong: [
          { label: sgn(-n), why: `Ça, c’est l’opposé. L’inverse multiplié par ${n} doit donner 1.` },
          { label: String(n), why: `${n} × ${n} ne donne pas 1.` },
        ],
      }));
      return {
        prompt: `Choisis l’inverse de ${n}.`,
        answer: q.answer,
        traps: q.traps,
        hint: `Quel nombre multiplié par ${n} donne 1 ?`,
        steps: [
          `Cherche le nombre qui, multiplié par ${n}, donne 1.`,
          `Teste : ${n} × {1/${n}} = 1.`,
          `Conclus : l’inverse de ${n} est **{1/${n}}**.`,
        ],
        targetSeconds: 12,
      };
    }
    if (level === 2) {
      const q = qcm(rng, 4, () => {
        const [a, b] = properFrac(rng, 9);
        const s = signed(rng);
        const flip = rng.next() < 0.5;
        const [x, y] = flip ? [b, a] : [a, b];
        return {
          x,
          y,
          s,
          good: frac(r(s * y, x)),
          wrong: [
            {
              label: frac(r(-s * x, y)),
              why: 'Ça, c’est l’opposé : on change le signe. L’inverse retourne la fraction.',
            },
            { label: frac(r(-s * y, x)), why: 'L’inverse garde le même signe que le nombre.' },
            { label: frac(r(s * x, y)), why: 'C’est le nombre lui-même : le produit ne vaut pas 1.' },
          ],
        };
      });
      const { x, y, s } = q.data;
      return {
        prompt: `Choisis l’inverse de ${rawFrac(s * x, y)}.`,
        answer: q.answer,
        traps: q.traps,
        hint: 'On retourne la fraction, sans changer le signe.',
        steps: [
          'Retourne la fraction : le haut passe en bas et le bas passe en haut.',
          `Garde le signe : ${s < 0 ? 'il est négatif' : 'il est positif'}.`,
          `Conclus : **${frac(r(s * y, x))}**.`,
        ],
        targetSeconds: 15,
      };
    }
    if (level === 3) {
      const a = rng.int(2, 9);
      let b = rng.int(2, 9);
      if (a === b) b++;
      const v = r(b, a);
      return {
        prompt: `Écris l’inverse de ${rawFrac(a, b)}.`,
        answer: fraction(v),
        traps: traps(v, [
          [r(-a, b), 'Ça, c’est l’opposé : on change le signe. L’inverse retourne la fraction.'],
          [r(a, b), 'C’est le nombre lui-même : retourne la fraction.'],
        ]),
        hint: 'Retourne la fraction.',
        steps: [
          'Retourne la fraction : le numérateur et le dénominateur échangent leur place.',
          `Vérifie : ${rawFrac(a, b)} × ${rawFrac(b, a)} = 1.`,
          `Conclus : **${frac(v)}**.`,
        ],
        targetSeconds: 12,
      };
    }
    if (level === 4) {
      if (rng.next() < 0.5) {
        const [p, q] = rng.pick([
          [5, 1],
          [25, 2],
          [2, 1],
          [125, 3],
          [4, 1],
        ] as const);
        const x = dec(p, q);
        const s = signed(rng);
        const v = r(s * 10 ** q, p);
        return {
          prompt: `Écris l’inverse de ${s < 0 ? '−' : ''}${fmt(x)}.`,
          answer: fraction(v),
          traps: traps(v, [
            [neg(v), 'L’inverse garde le même signe que le nombre.'],
            [r(s, p), `Ne mets pas 1 sur les chiffres : écris d’abord ${fmt(x)} = {${p}/${10 ** q}}, puis retourne.`],
          ]),
          hint: `Écris ${fmt(x)} sous la forme d’une fraction, puis retourne-la.`,
          steps: [
            `Écris ${fmt(x)} en fraction : {${p}/${10 ** q}}.`,
            'Retourne la fraction et garde le signe.',
            `Conclus : **${frac(v)}**.`,
          ],
          targetSeconds: 25,
        };
      }
      const [a, b] = properFrac(rng, 9);
      const flip = rng.next() < 0.5;
      const [x, y] = flip ? [b, a] : [a, b];
      const v = r(-y, x);
      return {
        prompt: `Écris l’inverse de ${rawFrac(-x, y)}.`,
        answer: fraction(v),
        traps: traps(v, [
          [r(y, x), 'L’inverse garde le même signe que le nombre.'],
          [r(x, y), 'C’est l’opposé : l’inverse retourne la fraction.'],
        ]),
        hint: 'Retourne la fraction et garde le signe.',
        steps: [
          'Regarde le signe : le nombre est négatif, son inverse l’est aussi.',
          'Retourne la fraction.',
          `Conclus : **${frac(v)}**.`,
        ],
        targetSeconds: 20,
      };
    }
    const [a, b] = rng.next() < 0.3 ? [rng.int(2, 9), 1] : properFrac(rng, 9);
    const [x, y] = rng.next() < 0.5 && b !== 1 ? [b, a] : [a, b];
    const coef = y === 1 ? String(x) : rawFrac(x, y);
    const v = r(y, x);
    const stories = [
      `Une photocopieuse agrandit chaque longueur en la multipliant par ${coef}. Par quel nombre multiplier pour revenir à la longueur d’origine ?`,
      `Dans un jeu, un bonus multiplie la vitesse d’une voiture par ${coef}. Par quel nombre la multiplier pour retrouver sa vitesse de départ ?`,
      `Pour une fête, on multiplie les quantités d’une recette par ${coef}. Par quel nombre multiplier pour revenir à la recette d’origine ?`,
    ];
    return {
      prompt: rng.pick(stories),
      answer: fraction(v),
      traps: traps(v, [
        [r(-y, x), 'Ça, c’est l’opposé. Il faut un produit égal à 1.'],
        [r(x, y), 'C’est le nombre lui-même : le produit ne vaut pas 1.'],
      ]),
      hint: 'Cherche le nombre qui, multiplié par le coefficient, donne 1.',
      steps: [
        `Pour revenir au départ, il faut un produit égal à 1 : cherche l’inverse de ${coef}.`,
        'Retourne la fraction.',
        `Conclus : **${frac(v)}**.`,
      ],
      targetSeconds: 40,
    };
  },
);

// ——— Diviser des fractions ———

export const diviserFractions = notion(
  'm4-diviser-fractions',
  'Diviser des fractions',
  'Diviser des fractions',
  [
    'Diviser par une fraction, c’est multiplier par son **inverse** : {2/3} ÷ {4/5} = {2/3} × {5/4} = {10/12} = {5/6}.',
    'Le **quotient** de deux nombres de signes contraires est négatif. Simplifie le résultat.',
  ],
  [
    sens(
      'savais-tu',
      'Un nombre rationnel est un quotient de deux entiers, quelle que soit sa façon de l’écrire.',
      'un nombre rationnel est un nombre égal au quotient de deux entiers, sans référence à une écriture particulière',
    ),
  ],
  (rng, level) => {
    if (level <= 2) {
      const q = qcm(rng, level === 1 ? 3 : 4, () => {
        const [a, b] = properFrac(rng, 8);
        const [c, d] = properFrac(rng, 8);
        const x = r(a, b);
        const y = r(c, d);
        if (level === 1) {
          return {
            a,
            b,
            c,
            d,
            good: `${rawFrac(a, b)} × ${rawFrac(d, c)}`,
            wrong: [
              {
                label: `${rawFrac(a, b)} × ${rawFrac(c, d)}`,
                why: 'Il faut multiplier par l’inverse de la 2e fraction, pas par elle-même.',
              },
              { label: `${rawFrac(b, a)} × ${rawFrac(c, d)}`, why: 'C’est la 2e fraction qu’on retourne, pas la 1re.' },
            ],
          };
        }
        return {
          a,
          b,
          c,
          d,
          good: raw(div(x, y)),
          wrong: [
            { label: raw(mul(x, y)), why: 'On multiplie par l’**inverse** de la 2e fraction.' },
            { label: raw(div(y, x)), why: 'C’est la 2e fraction qu’on retourne, pas la 1re.' },
            {
              label: raw(r(b * d, a * c)),
              why: 'Tu as tout retourné : la division n’est pas la multiplication inversée.',
            },
          ],
        };
      });
      const { a, b, c, d } = q.data;
      return {
        prompt:
          level === 1
            ? `Choisis la multiplication égale à ${rawFrac(a, b)} ÷ ${rawFrac(c, d)}.`
            : `Choisis le résultat de ${rawFrac(a, b)} ÷ ${rawFrac(c, d)}.`,
        answer: q.answer,
        traps: q.traps,
        hint: `Remplace « ÷ ${rawFrac(c, d)} » par « × » suivi de l’inverse de ${rawFrac(c, d)}.`,
        steps: [
          `Trouve l’inverse de ${rawFrac(c, d)} : c’est ${rawFrac(d, c)}.`,
          `Remplace la division par une multiplication : ${rawFrac(a, b)} × ${rawFrac(d, c)}.`,
          `${level === 1 ? 'Conclus' : 'Calcule et simplifie. Conclus'} : **${level === 1 ? `${rawFrac(a, b)} × ${rawFrac(d, c)}` : frac(div(r(a, b), r(c, d)))}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 5) {
      const [c, d] = properFrac(rng, 6);
      const m = rng.int(2, 9);
      const total = mul(r(m), r(c, d));
      const kind = rng.pick(['ruban', 'sirop', 'farine'] as const);
      const prompts = {
        ruban: `Un ruban de ${frac(total)} m est coupé en morceaux de ${rawFrac(c, d)} m. Combien de morceaux obtient-on ?`,
        sirop: `Une bouteille contient ${frac(total)} L de sirop. Un verre utilise ${rawFrac(c, d)} L. Combien de verres peut-on servir ?`,
        farine: `Un sac contient ${frac(total)} kg de farine. Un gâteau en demande ${rawFrac(c, d)} kg. Combien de gâteaux peut-on faire ?`,
      };
      return {
        prompt: prompts[kind],
        answer: num(m),
        traps: traps(r(m), [
          [mul(total, r(c, d)), 'On cherche combien de fois la petite quantité tient dans la grande : on divise.'],
          [div(r(c, d), total), 'Divise la grande quantité par la petite, pas l’inverse.'],
        ]),
        hint: 'Combien de fois la petite quantité tient-elle dans la grande ? Divise.',
        steps: [
          `Écris la division : ${frac(total)} ÷ ${rawFrac(c, d)}.`,
          `Multiplie par l’inverse : ${frac(total)} × ${rawFrac(d, c)}.`,
          `Calcule. Conclus : **${m}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const [a, b] = anyFrac(rng);
    const [c, d] = anyFrac(rng);
    let sa = 1;
    let sc = 1;
    if (level === 4)
      [sa, sc] = rng.pick([
        [-1, 1],
        [1, -1],
        [-1, -1],
      ] as const);
    const res = div(r(sa * a, b), r(sc * c, d));
    return {
      prompt: `Calcule ${rawFrac(sa * a, b)} ÷ ${par(sc * c, d)} et donne le résultat simplifié.`,
      answer: fraction(res),
      traps: traps(res, [
        [mul(r(sa * a, b), r(sc * c, d)), 'On multiplie par l’**inverse** de la 2e fraction.'],
        [
          neg(res),
          level === 4
            ? 'Vérifie le signe : même signe → positif, signes contraires → négatif.'
            : 'Deux nombres positifs ont un quotient positif.',
        ],
        [div(r(sc * c, d), r(sa * a, b)), 'C’est la 2e fraction qu’on retourne, pas la 1re.'],
      ]),
      hint: `Remplace « ÷ ${rawFrac(sc * c, d)} » par « × » suivi de l’inverse.`,
      steps: [
        `Trouve l’inverse de ${rawFrac(sc * c, d)} : c’est ${rawFrac(sc * d, c)}.`,
        `Multiplie : ${rawFrac(sa * a, b)} × ${rawFrac(sc * d, c)} = ${rawFrac(sa * sc * a * d, b * c)}.`,
        `Simplifie. Conclus : **${frac(res)}**.`,
      ],
      targetSeconds: 35,
    };
  },
);

// ——— Fraction d'une fraction, d'une quantité ———

export const fractionDeFraction = notion(
  'm4-fraction-de-fraction',
  'Fraction d’une fraction, d’une quantité',
  'Calculer et représenter la fraction d’une fraction, d’un nombre, d’une quantité',
  [
    'Prendre une fraction d’un nombre, c’est multiplier : les {3/4} de 20 = {3/4} × 20 = 15.',
    'Pour une fraction d’une **fraction**, on multiplie aussi : {2/3} de {3/4} = {2/3} × {3/4} = {1/2}.',
  ],
  [
    sens(
      'usage',
      'Une fraction peut aussi servir d’opérateur : on en prend une part d’une quantité.',
      'qui peut être vu comme un nombre, une expression, et aussi comme un opérateur (fraction d’une quantité)',
    ),
  ],
  (rng, level) => {
    const who = rng.pick(NAMES);
    const things = rng.pick(['billes', 'autocollants', 'cartes'] as const);
    if (level <= 2) {
      const q = qcm(rng, level === 1 ? 3 : 4, () => {
        const b = rng.int(3, 8);
        const a = level === 1 ? 1 : rng.int(2, b - 1);
        const unit = rng.int(2, 9);
        const n = b * unit;
        const val = a * unit;
        return {
          a,
          b,
          n,
          unit,
          val,
          good: String(val),
          wrong: [
            {
              label: String(n - b),
              why: 'Prendre une fraction, c’est partager en parts égales : on ne soustrait pas.',
            },
            {
              label: String(n - val),
              why: `Ça, c’est ce qui reste : ${a === 1 ? 'on cherche la part prise' : 'on cherche la part prise, pas le reste'}.`,
            },
            { label: String(unit), why: `Une seule part ne suffit pas : on en prend ${a}.` },
          ].slice(0, level === 1 ? 2 : 3),
        };
      });
      const { a, b, n, unit, val } = q.data;
      return {
        prompt: `${who} a ${n} ${things} et en fait un cadeau : les ${rawFrac(a, b)}. Choisis le nombre de ${things} du cadeau.`,
        answer: q.answer,
        traps: q.traps,
        hint: `Partage ${n} en ${b} parts égales.`,
        steps: [
          `Partage ${n} en ${b} parts égales : ${n} ÷ ${b} = ${unit}.`,
          `${a === 1 ? 'Prends une part' : `Prends ${a} parts`} : ${a} × ${unit} = ${val}.`,
          `Conclus : **${val}** ${things}.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 3) {
      const b = rng.int(3, 9);
      const a = rng.int(2, b - 1);
      const unit = rng.int(2, 12);
      const n = b * unit;
      const val = a * unit;
      return {
        prompt: `${who} a ${n} ${things} et en fait un cadeau : les ${rawFrac(a, b)}. Combien de ${things} y a-t-il dans le cadeau ?`,
        answer: num(val),
        traps: traps(r(val), [
          [unit, `Une seule part ne suffit pas : on en prend ${a}.`],
          [n - val, 'Ça, c’est ce qui reste : on cherche la part donnée.'],
        ]),
        hint: `Calcule ${rawFrac(a, b)} × ${n}, ou partage ${n} en ${b} parts.`,
        steps: [
          `Partage ${n} en ${b} parts égales : ${n} ÷ ${b} = ${unit}.`,
          `Prends ${a} parts : ${a} × ${unit} = ${val}.`,
          `Conclus : **${val}** ${things}.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      const [a, b] = properFrac(rng, 6);
      const [c, d] = properFrac(rng, 8);
      const res = mul(r(a, b), r(c, d));
      const story = rng.pick([
        `${who} a mangé ${rawFrac(c, d)} d’un gâteau ; ${rawFrac(a, b)} de ce morceau était du chocolat. Quelle fraction du gâteau entier est ce chocolat ?`,
        `Il reste ${rawFrac(c, d)} d’un livre à lire. Ce soir, ${who} en lit les ${rawFrac(a, b)}. Quelle fraction du livre entier est lue ce soir ?`,
        `Un jardin est planté à ${rawFrac(c, d)} ; ${rawFrac(a, b)} de la partie plantée est en fleurs. Quelle fraction du jardin est en fleurs ?`,
      ]);
      return {
        prompt: story,
        answer: fraction(res),
        traps: traps(res, [
          [add(r(a, b), r(c, d)), `« ${rawFrac(a, b)} de » se traduit par une multiplication.`],
          [r(a, b), `Ce n’est pas ${rawFrac(a, b)} du tout : c’est ${rawFrac(a, b)} d’une partie.`],
        ]),
        hint: `« ${rawFrac(a, b)} de ${rawFrac(c, d)} » : multiplie.`,
        steps: [
          `Traduis « ${rawFrac(a, b)} de ${rawFrac(c, d)} » par une multiplication.`,
          `Calcule ${rawFrac(a, b)} × ${rawFrac(c, d)} = ${rawFrac(a * c, b * d)}.`,
          `Simplifie. Conclus : **${frac(res)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    const [a, b] = properFrac(rng, 5);
    const [c, d] = properFrac(rng, 6);
    const n = b * d * Math.ceil(20 / (b * d));
    const first = (n * a) / b;
    const res = (first * c) / d;
    const kind = rng.pick(['classe', 'rando', 'livre'] as const);
    const prompts = {
      classe: `Une classe compte ${n} élèves. Les ${rawFrac(a, b)} font du sport, et ${rawFrac(c, d)} de ces sportifs choisissent le foot. Combien d’élèves font du foot ?`,
      rando: `Une randonnée mesure ${n} km. On en fait les ${rawFrac(a, b)} le matin, puis ${rawFrac(c, d)} de cette distance à vélo. Combien de km à vélo ?`,
      livre: `Un livre a ${n} pages. ${who} en a lu les ${rawFrac(a, b)} ; ${rawFrac(c, d)} de ces pages étaient des dessins. Combien de pages de dessins ?`,
    };
    return {
      prompt: prompts[kind],
      answer: num(res),
      traps: traps(r(res), [
        [(n * c) / d, `Le deuxième calcul porte sur les ${first} du premier, pas sur ${n}.`],
        [first, 'Il reste un deuxième calcul à faire : prends la fraction de ce résultat.'],
      ]),
      hint: 'Calcule d’abord la première quantité, puis prends la deuxième fraction de ce résultat.',
      steps: [
        `Premier calcul : ${rawFrac(a, b)} de ${n} = ${first}.`,
        `Deuxième calcul : ${rawFrac(c, d)} de ${first}.`,
        `Calcule. Conclus : **${res}**.`,
      ],
      targetSeconds: 50,
    };
  },
);

// ——— Calculs avec plusieurs opérations ———

/** Fraction propre de dénominateur au plus 6. */
const small = (rng: Rng): Rational => {
  const [a, b] = properFrac(rng, 6);
  return r(a, b);
};

export const expressionsFractions = notion(
  'm4-expressions-fractions',
  'Calculs avec plusieurs opérations',
  'Calculer la valeur d’expressions comportant plusieurs opérations avec des fractions',
  [
    'Les **priorités** valent aussi pour les fractions : parenthèses, puis multiplication et division, puis addition et soustraction.',
    'Exemple : {1/2} + {1/3} × {3/4} = {1/2} + {1/4} = {3/4}.',
  ],
  [
    sens(
      'usage',
      'Les calculs avec des fractions servent à résoudre des problèmes, pas seulement à s’entraîner.',
      'Les situations doivent motiver les apprentissages, mais aussi les nourrir en permanence à travers des problèmes porteurs de sens.',
    ),
  ],
  (rng, level) => {
    if (level === 1) {
      const q = qcm(rng, 3, () => {
        const x = small(rng);
        const y = small(rng);
        const z = small(rng);
        return {
          x,
          y,
          z,
          good: `${raw(y)} × ${raw(z)}`,
          wrong: [
            { label: `${raw(x)} + ${raw(y)}`, why: 'La multiplication passe avant l’addition.' },
            {
              label: `${raw(x)} + ${raw(z)}`,
              why: 'La multiplication passe avant l’addition, et elle porte sur les deux dernières fractions.',
            },
          ],
        };
      });
      const { x, y, z } = q.data;
      return {
        prompt: `Dans ${raw(x)} + ${raw(y)} × ${raw(z)}, quel calcul fais-tu en premier ?`,
        answer: q.answer,
        traps: q.traps,
        hint: 'Quelle opération a la priorité : l’addition ou la multiplication ?',
        steps: [
          'Repère les opérations : une addition et une multiplication.',
          'La multiplication passe avant l’addition.',
          `Conclus : on calcule d’abord **${raw(y)} × ${raw(z)}**.`,
        ],
        targetSeconds: 15,
      };
    }
    if (level === 2) {
      const q = qcm(rng, 4, () => {
        const x = small(rng);
        const y = small(rng);
        const z = small(rng);
        const good = add(x, mul(y, z));
        return {
          x,
          y,
          z,
          good: raw(good),
          wrong: [
            { label: raw(mul(add(x, y), z)), why: 'La multiplication passe avant l’addition.' },
            {
              label: raw(add(add(x, y), z)),
              why: 'Il y a une multiplication : ce n’est pas une addition de trois fractions.',
            },
            { label: raw(sub(x, mul(y, z))), why: 'Le signe entre les deux premiers termes est « + ».' },
          ],
        };
      });
      const { x, y, z } = q.data;
      const prod = mul(y, z);
      return {
        prompt: `Choisis le résultat de ${raw(x)} + ${raw(y)} × ${raw(z)}.`,
        answer: q.answer,
        traps: q.traps,
        hint: 'Calcule d’abord le produit.',
        steps: [
          `Calcule le produit : ${raw(y)} × ${raw(z)} = ${frac(prod)}.`,
          `Ajoute : ${raw(x)} + ${frac(prod)}.`,
          `Simplifie. Conclus : **${frac(add(x, prod))}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      const x = small(rng);
      const y = small(rng);
      const z = small(rng);
      const prod = mul(y, z);
      const res = add(x, prod);
      return {
        prompt: `Calcule ${raw(x)} + ${raw(y)} × ${raw(z)} et donne le résultat simplifié.`,
        answer: fraction(res),
        traps: traps(res, [
          [mul(add(x, y), z), 'La multiplication passe avant l’addition.'],
          [add(add(x, y), z), 'Il y a une multiplication à faire d’abord.'],
        ]),
        hint: 'Calcule d’abord le produit.',
        steps: [
          `Calcule le produit : ${raw(y)} × ${raw(z)} = ${frac(prod)}.`,
          `Ajoute : ${raw(x)} + ${frac(prod)} : mets sur le même dénominateur.`,
          `Simplifie. Conclus : **${frac(res)}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 4) {
      const x = small(rng);
      const y = small(rng);
      const z = small(rng);
      const quo = div(y, z);
      const res = sub(x, quo);
      return {
        prompt: `Calcule ${raw(x)} − ${raw(y)} ÷ ${raw(z)} et donne le résultat simplifié.`,
        answer: fraction(res),
        traps: traps(res, [
          [div(sub(x, y), z), 'La division passe avant la soustraction.'],
          [sub(x, mul(y, z)), 'Pour diviser, on multiplie par l’inverse de la 2e fraction.'],
          [neg(res), 'Vérifie le signe du résultat : c’est x moins le quotient.'],
        ]),
        hint: 'Calcule d’abord la division, en multipliant par l’inverse.',
        steps: [
          `Calcule le quotient : ${raw(y)} ÷ ${raw(z)} = ${raw(y)} × ${raw(inv(z))} = ${frac(quo)}.`,
          `Soustrais : ${raw(x)} − ${frac(quo)} : mets sur le même dénominateur.`,
          `Simplifie. Conclus : **${frac(res)}**.`,
        ],
        targetSeconds: 55,
      };
    }
    const x = small(rng);
    const y = small(rng);
    const z = small(rng);
    if (rng.next() < 0.5) {
      const res = add(sub(x, mul(y, x)), z);
      return {
        prompt: `Une bouteille contient ${raw(x)} L. On boit ${raw(y)} de son contenu, puis on ajoute ${raw(z)} L. Combien de litres contient-elle alors ? Donne une fraction simplifiée.`,
        answer: fraction(res),
        traps: traps(res, [
          [add(sub(x, y), z), `Les ${raw(y)} portent sur le contenu (${raw(x)} L), pas sur 1 L.`],
          [add(x, z), 'On a bu une partie : il faut la retirer.'],
        ]),
        hint: 'Calcule d’abord la quantité bue, puis retire-la et ajoute le reste.',
        steps: [
          `Quantité bue : ${raw(y)} de ${raw(x)} = ${frac(mul(y, x))} L.`,
          `Il reste ${raw(x)} − ${frac(mul(y, x))} = ${frac(sub(x, mul(y, x)))} L.`,
          `Ajoute ${raw(z)} L. Conclus : **${frac(res)}** L.`,
        ],
        targetSeconds: 65,
      };
    }
    const res = add(x, mul(y, sub(r(1), x)));
    return {
      prompt: `Un trajet se fait ${raw(x)} à pied, puis ${raw(y)} du reste en bus. Quelle fraction du trajet est déjà faite ? Donne une fraction simplifiée.`,
      answer: fraction(res),
      traps: traps(res, [
        [add(x, y), `Les ${raw(y)} portent sur le reste du trajet, pas sur le trajet entier.`],
        [mul(y, sub(r(1), x)), 'Il faut aussi compter la partie faite à pied.'],
      ]),
      hint: 'Calcule d’abord le reste du trajet : 1 − la partie à pied.',
      steps: [
        `Reste après la marche : 1 − ${raw(x)} = ${frac(sub(r(1), x))}.`,
        `En bus : ${raw(y)} de ${frac(sub(r(1), x))} = ${frac(mul(y, sub(r(1), x)))}.`,
        `Ajoute la marche. Conclus : **${frac(res)}**.`,
      ],
      targetSeconds: 65,
    };
  },
);
