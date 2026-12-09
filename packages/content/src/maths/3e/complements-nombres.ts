import { choice, num, traps } from '../../build.ts';
import { add, frac, lcm, mul, r, sub } from '../../rational.ts';
import { NAMES } from '../kit.ts';
import { N, sens } from './complements-outils.ts';

/**
 * Notions ajoutées par l’audit de la 3e (ma-3e-audit), domaine « nombres » :
 * objectifs du programme du cycle 4 en vigueur absents des chapitres existants, en 5 niveaux.
 */

/* ——— Problèmes avec des fractions ——— */

const problemesFractions = N(
  'm3-problemes-fractions',
  'Problèmes avec des fractions',
  'Résoudre des problèmes faisant appel à des fractions',
  [
    'Une fraction d’un nombre, c’est ce nombre partagé en parts égales, dont on prend quelques-unes.',
    'Pour prendre {2/5} d’un nombre, multiplie par 2, puis divise par 5.',
  ],
  sens(
    'usage',
    'Tu calcules la part d’un gâteau, d’une réduction ou d’un temps partagé.',
    'Résoudre des problèmes faisant appel à des fractions',
  ),
  (rng, level) => {
    const name = rng.pick(NAMES);
    if (level === 1) {
      const total = rng.pick([24, 28, 32, 36, 40]);
      const [p, q] = rng.pick([
        [1, 2],
        [3, 4],
        [4, 5],
      ] as const);
      const good = `${total} × {${p}/${q}}`;
      return {
        prompt: `${name} a ${total} billes. Elle en donne les {${p}/${q}} à son frère. Choisis le calcul du nombre de billes données.`,
        ...choice(rng, good, [
          {
            label: `${total} ÷ {${p}/${q}}`,
            why: 'Donner une fraction de quelque chose, c’est multiplier, pas diviser.',
          },
          { label: `${total} − {${p}/${q}}`, why: 'On ne soustrait pas : on prend une part du tout.' },
        ]),
        hint: 'Cherche une part de quelque chose : c’est toujours une multiplication.',
        steps: [
          `Repère le tout : ${total} billes.`,
          `Prends les {${p}/${q}} de ce tout : multiplie ${total} par {${p}/${q}}.`,
          `Conclus : le calcul est **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const total = rng.pick([20, 25, 30, 35, 40]);
      const p = rng.pick([1, 2, 3]);
      const good = (total * p) / 5;
      return {
        prompt: `Les {${p}/5} d’une classe de ${total} élèves portent des lunettes. Combien d’élèves portent des lunettes ?`,
        ...choice(rng, String(good), [
          { label: String(total / 5), why: `C’est {1/5} de la classe : il reste à multiplier par ${p}.` },
          { label: String(total - p), why: 'On ne soustrait pas : on prend une fraction du total.' },
          { label: String(good + 1), why: `Vérifie : ${total} × {${p}/5} = ${good}.` },
        ]),
        hint: 'Calcule d’abord {1/5} de la classe, puis répète.',
        steps: [
          `Calcule {1/5} de ${total} : ${total} ÷ 5 = ${total / 5}.`,
          `Multiplie par ${p} : ${total / 5} × ${p} = ${good}.`,
          `Conclus : il y a **${good}** élèves avec des lunettes.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      const total = rng.pick([64, 80, 96, 112, 120]);
      const p = rng.pick([3, 5, 7]);
      const lu = (total * p) / 8;
      return {
        prompt: `${name} a lu les {${p}/8} d’un livre de ${total} pages. Combien de pages a-t-elle lues ?`,
        answer: num(lu),
        traps: traps(r(lu), [
          [r(total / 8), `C’est {1/8} du livre : il reste à multiplier par ${p}.`],
          [r(total - p), 'On ne soustrait pas : on prend une fraction du total.'],
        ]),
        hint: 'Le livre entier fait 8 parts égales.',
        steps: [
          `Calcule une part : ${total} ÷ 8 = ${total / 8} pages.`,
          `Multiplie par ${p} : ${total / 8} × ${p} = ${lu}.`,
          `Conclus : elle a lu **${lu}** pages.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      const [p1, q1] = rng.pick([
        [1, 4],
        [1, 3],
        [2, 5],
      ] as const);
      const [p2, q2] = rng.pick([
        [1, 3],
        [1, 2],
        [2, 3],
      ] as const);
      const first = r(p1, q1);
      const rest = sub(r(1), first);
      const second = mul(rest, r(p2, q2));
      const choc = sub(r(1), add(first, second));
      return {
        prompt: `Dans une boîte de bonbons, les {${p1}/${q1}} sont au citron. Parmi le reste, les {${p2}/${q2}} sont à la fraise. Le reste est au chocolat. Quelle fraction de la boîte est au chocolat ?`,
        answer: { kind: 'fraction', value: choc },
        traps: traps(choc, [
          [add(first, second), 'C’est la part citron + fraise : le chocolat est le reste.'],
          [mul(first, r(p2, q2)), `C’est le produit {${p1}/${q1}} × {${p2}/${q2}} : la fraise se prend sur le reste.`],
        ]),
        hint: 'Calcule d’abord la part qui reste après le citron.',
        steps: [
          `Enlève la part citron : 1 − {${p1}/${q1}} = ${frac(rest)}.`,
          `Prends les {${p2}/${q2}} de ce reste : ${frac(rest)} × {${p2}/${q2}} = ${frac(second)}.`,
          `Conclus : la fraction au chocolat est **${frac(choc)}**.`,
        ],
        targetSeconds: 55,
      };
    }
    const price = rng.pick([60, 80, 100, 120]);
    const down = rng.next() < 0.5;
    const [p, q] = down
      ? ([1, 4] as const)
      : rng.pick([
          [1, 5],
          [1, 4],
        ] as const);
    const newPrice = down ? price * (1 - p / q) : price * (1 + p / q);
    return {
      prompt: `Un article coûte ${price} €. ${down ? `Il est soldé : son prix diminue de {${p}/${q}}.` : `Son prix augmente de {${p}/${q}}.`} Quel est le nouveau prix (en €) ?`,
      answer: num(newPrice, '€'),
      traps: traps(r(newPrice), [
        [
          r((price * p) / q),
          down ? 'C’est la réduction, pas le nouveau prix.' : 'C’est l’augmentation, pas le nouveau prix.',
        ],
        [r(down ? price * (1 + p / q) : price * (1 - p / q)), 'Vérifie le sens de l’évolution demandée.'],
      ]),
      hint: 'Calcule d’abord la réduction ou l’augmentation en euros.',
      steps: [
        `Calcule {${p}/${q}} de ${price} : ${price} × {${p}/${q}} = ${(price * p) / q} €.`,
        down
          ? `Soustrais cette réduction : ${price} − ${(price * p) / q} = ${newPrice}.`
          : `Ajoute cette augmentation : ${price} + ${(price * p) / q} = ${newPrice}.`,
        `Conclus : le nouveau prix est **${newPrice} €**.`,
      ],
      targetSeconds: 60,
    };
  },
);

/* ——— Dénominateur commun ——— */

const denominateurCommun = N(
  'm3-denominateur-commun',
  'Additionner, soustraire ou comparer des fractions',
  'Trouver un dénominateur commun à deux fractions pour les additionner, les soustraire ou les comparer (automatisme)',
  [
    'Pour additionner deux fractions, mets-les d’abord au même **dénominateur**.',
    'Multiplie le haut et le bas d’une fraction par le même nombre : elle ne change pas.',
  ],
  sens(
    'usage',
    'Tu additionnes des parts de gâteau, des durées ou des quantités de recette.',
    'Trouver un dénominateur commun à deux fractions pour les additionner, les soustraire ou les comparer',
  ),
  (rng, level) => {
    if (level === 1) {
      const [a, b] = rng.pick([
        [2, 3],
        [2, 4],
        [3, 4],
        [2, 5],
        [3, 5],
        [4, 5],
      ] as const);
      const l = lcm(a, b);
      return {
        prompt: `Pour additionner {1/${a}} et {1/${b}}, choisis le plus petit dénominateur commun.`,
        ...choice(rng, String(l), [
          { label: String(a * b), why: `Ça marche, mais ${l} est plus petit.` },
          { label: String(a + b), why: 'Additionner les dénominateurs ne donne pas un dénominateur commun.' },
          { label: String(Math.abs(a - b)), why: 'Ce n’est pas un multiple des deux dénominateurs.' },
        ]),
        hint: 'Cherche un multiple commun aux deux dénominateurs.',
        steps: [
          `Cherche les multiples de ${a} et ceux de ${b}.`,
          `Garde le plus petit commun aux deux listes.`,
          `Conclus : le dénominateur commun est **${l}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const [p, q, s, t] = rng.pick([
        [3, 4, 2, 3],
        [5, 6, 3, 4],
        [7, 10, 2, 3],
        [4, 5, 3, 4],
      ] as const);
      const big = p * t > s * q ? `{${p}/${q}}` : `{${s}/${t}}`;
      const small = big === `{${p}/${q}}` ? `{${s}/${t}}` : `{${p}/${q}}`;
      return {
        prompt: `Compare {${p}/${q}} et {${s}/${t}} : choisis la plus grande fraction.`,
        ...choice(rng, big, [
          { label: small, why: `Au même dénominateur : ${p * t} contre ${s * q} sur ${q * t}.` },
          { label: 'Elles sont égales', why: `${p * t} ≠ ${s * q} sur ${q * t} : elles diffèrent.` },
        ]),
        hint: 'Mets les deux fractions au même dénominateur.',
        steps: [
          `Multiplie {${p}/${q}} par ${t} en haut et en bas : {${p * t}/${q * t}}.`,
          `Multiplie {${s}/${t}} par ${q} en haut et en bas : {${s * q}/${q * t}}.`,
          `Compare ${p * t} et ${s * q} : la plus grande est **${big}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 3) {
      const [p1, q1, p2, q2] = rng.pick([
        [1, 2, 1, 3],
        [1, 4, 1, 6],
        [2, 3, 1, 6],
        [3, 4, 1, 2],
        [1, 2, 1, 4],
        [1, 3, 1, 6],
        [3, 8, 1, 4],
        [2, 5, 3, 10],
      ] as const);
      const res = add(r(p1, q1), r(p2, q2));
      const l = lcm(q1, q2);
      return {
        prompt: `Calcule {${p1}/${q1}} + {${p2}/${q2}}. Écris le résultat sous forme de fraction irréductible.`,
        answer: { kind: 'fraction', value: res },
        traps: traps(res, [
          [r(p1 + p2, q1 + q2), 'On n’additionne pas les numérateurs et les dénominateurs entre eux.'],
          [mul(r(p1, q1), r(p2, q2)), `C’est le produit {${p1}/${q1}} × {${p2}/${q2}}, pas la somme.`],
        ]),
        hint: 'Mets les deux fractions au même dénominateur.',
        steps: [
          `Mets au même dénominateur ${l} : {${p1}/${q1}} = {${(p1 * l) / q1}/${l}}.`,
          `Transforme la seconde aussi : {${p2}/${q2}} = {${(p2 * l) / q2}/${l}}.`,
          `Additionne les hauts : **${frac(res)}**.`,
        ],
        targetSeconds: 50,
      };
    }
    if (level === 4) {
      const [p1, q1, p2, q2] = rng.pick([
        [5, 6, 1, 4],
        [7, 10, 1, 5],
        [3, 4, 1, 6],
        [11, 12, 1, 3],
        [9, 10, 1, 2],
        [5, 8, 1, 4],
        [7, 12, 1, 4],
        [13, 14, 1, 2],
      ] as const);
      const res = sub(r(p1, q1), r(p2, q2));
      const l = lcm(q1, q2);
      return {
        prompt: `Calcule {${p1}/${q1}} − {${p2}/${q2}}. Écris le résultat sous forme de fraction irréductible.`,
        answer: { kind: 'fraction', value: res },
        traps: traps(res, [
          [r(p1 - p2, q1 - q2), 'On ne soustrait pas les numérateurs et les dénominateurs entre eux.'],
          [add(r(p1, q1), r(p2, q2)), 'C’est la somme des deux fractions, pas leur différence.'],
        ]),
        hint: 'Même dénominateur d’abord, puis on soustrait les hauts.',
        steps: [
          `Mets au même dénominateur ${l} : {${p1}/${q1}} = {${(p1 * l) / q1}/${l}}.`,
          `Soustrais les hauts : {${(p1 * l) / q1} − ${(p2 * l) / q2}}/${l}.`,
          `Conclus : le résultat est **${frac(res)}**.`,
        ],
        targetSeconds: 55,
      };
    }
    const [p1, q1, p2, q2] = rng.pick([
      [3, 4, 1, 2],
      [2, 3, 1, 6],
      [1, 2, 1, 4],
      [5, 6, 1, 3],
      [3, 5, 1, 10],
      [4, 5, 1, 10],
      [2, 5, 1, 10],
      [5, 8, 3, 8],
    ] as const);
    const total = add(r(p1, q1), r(p2, q2));
    const l = lcm(q1, q2);
    return {
      prompt: `Pour une recette, il faut {${p1}/${q1}} de litre de lait et {${p2}/${q2}} de litre de crème. Quelle quantité de liquide faut-il en tout (en L) ? Écris une fraction.`,
      answer: { kind: 'fraction', value: total },
      traps: traps(total, [
        [r(p1 + p2, q1 + q2), 'On n’additionne pas en croix : mets au même dénominateur.'],
        [r(p1, q1), 'C’est seulement le lait.'],
      ]),
      hint: 'Deux liquides à additionner : un seul dénominateur.',
      steps: [
        `Mets au même dénominateur ${l} : {${p1}/${q1}} = {${(p1 * l) / q1}/${l}}.`,
        `Transforme la crème aussi : {${p2}/${q2}} = {${(p2 * l) / q2}/${l}}.`,
        `Additionne les hauts : **${frac(total)}** de litre.`,
      ],
      targetSeconds: 60,
    };
  },
);

export const COMPLEMENTS_NOMBRES = { arithmetique: [problemesFractions, denominateurCommun] };
