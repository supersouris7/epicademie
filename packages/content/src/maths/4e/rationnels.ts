import { choice, fraction, num, traps } from '../../build.ts';
import { frac, mul, r, rawFrac, sub } from '../../rational.ts';
import { bossOf } from '../kit.ts';
import { S, C } from './commun.ts';
import {
  simplifier,
  produitFractions,
  inverse,
  diviserFractions,
  fractionDeFraction,
  expressionsFractions,
} from './rationnels-notions.ts';

// ——— Nombres rationnels ———

export const rationnels = C(
  'm4-rationnels',
  'nombres',
  'Nombres rationnels',
  [simplifier, produitFractions, inverse, diviserFractions, fractionDeFraction, expressionsFractions],
  bossOf(
    [
      S(
        'm4-boss-rationnels-bouteilles',
        'Problème : remplir des gourdes',
        'Résoudre des problèmes mobilisant les opérations sur les fractions : addition, soustraction, multiplication, division, inverse',
        ['Combien de gourdes de {1/4} L dans 3 L ? 3 ÷ {1/4} = 3 × 4 = 12.'],
        (rng) => {
          const liters = rng.int(2, 9);
          const g = rng.pick([2, 3, 4, 5]);
          return {
            prompt: `Avec un bidon de ${liters} L, combien peut-on remplir de gourdes de {1/${g}} L ?`,
            answer: num(liters * g),
            traps: traps(r(liters * g), [[r(liters, g), `Diviser par {1/${g}}, c’est multiplier par ${g}.`]]),
            hint: `Combien de fois {1/${g}} dans ${liters} ? Divise par {1/${g}}.`,
            steps: [`${liters} ÷ {1/${g}} = ${liters} × ${g}.`, `= **${liters * g}** gourdes.`],
            targetSeconds: 35,
          };
        },
      ),
      S(
        'm4-boss-rationnels-heritage',
        'Problème : le partage',
        'Résoudre des problèmes mobilisant les opérations sur les fractions',
        ['La moitié du reste : on calcule d’abord le reste, puis on en prend la moitié (on multiplie).'],
        (rng) => {
          const a = rng.pick([3, 4, 5]);
          const rest = sub(r(1), r(1, a));
          const second = mul(r(1, 2), rest);
          return {
            prompt: `Lina prend {1/${a}} d’une pizza. Tao prend la moitié de ce qui reste. Quelle fraction de la pizza Tao prend-il ?`,
            answer: fraction(second),
            traps: traps(second, [[r(1, 2), 'Tao prend la moitié **du reste**, pas de la pizza entière.']]),
            hint: `Calcule d’abord ce qui reste après Lina.`,
            steps: [
              `Reste : 1 − {1/${a}} = ${frac(rest)}.`,
              `La moitié : {1/2} × ${frac(rest)} = **${frac(second)}**.`,
            ],
            targetSeconds: 45,
          };
        },
      ),
    ],
    [
      S(
        'm4-boss-rationnels-piege',
        'Piège : inverse ou opposé ?',
        'Exprimer l’opposé d’un nombre rationnel',
        ['L’opposé de {2/3} est −{2/3} (on change le signe). L’inverse de {2/3} est {3/2} (on retourne).'],
        (rng) => {
          const a = rng.int(2, 7);
          const b = rng.int(a + 1, 9);
          return {
            prompt: `Quel est l’**opposé** de ${rawFrac(a, b)} ?`,
            ...choice(rng, rawFrac(-a, b), [
              { label: rawFrac(b, a), why: 'Ça, c’est l’inverse. L’opposé change seulement le signe.' },
              { label: rawFrac(-b, a), why: 'L’opposé ne retourne pas la fraction.' },
            ]),
            hint: 'Opposé : même distance à zéro, de l’autre côté.',
            steps: [
              'L’opposé change le signe, sans retourner la fraction.',
              `L’opposé de ${rawFrac(a, b)} est **${rawFrac(-a, b)}**.`,
            ],
            targetSeconds: 15,
          };
        },
      ),
    ],
  ),
);
