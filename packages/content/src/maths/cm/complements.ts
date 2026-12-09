import { choice, distinct, fraction, num, traps } from '../../build.ts';
import { add, dec, fmt, mul, r, rawFrac, sub, toNumber, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { big } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { exactDecimal } from './outils.ts';

/**
 * Lot d'audit du CM1 (ma-cm1-audit) : notions du programme (BO n°16 du 17 avril 2025, CM1) absentes des
 * chapitres existants. Chacune a 5 niveaux (grille de docs/contenus/README.md §1) et cite sa source du registre.
 * Le CM2 reprend les notions communes avec ses propres bornes (nombres jusqu'à 999 999 999, dénominateurs jusqu'à 60)
 * et en ajoute d'autres (complementsCm2.ts).
 */
const PROGRAMME = 'maths-cycle3-2025';

/** Rangs de la numération, de l'unité à la centaine de mille (nom au singulier, au pluriel, valeur). */
const RANGS = [
  { un: 'unité', plus: 'unités', v: 1 },
  { un: 'dizaine', plus: 'dizaines', v: 10 },
  { un: 'centaine', plus: 'centaines', v: 100 },
  { un: 'millier', plus: 'milliers', v: 1000 },
  { un: 'dizaine de mille', plus: 'dizaines de mille', v: 10_000 },
  { un: 'centaine de mille', plus: 'centaines de mille', v: 100_000 },
  { un: 'million', plus: 'millions', v: 1_000_000 },
  { un: 'dizaine de millions', plus: 'dizaines de millions', v: 10_000_000 },
  { un: 'centaine de millions', plus: 'centaines de millions', v: 100_000_000 },
] as const;

const rang = (i: number) => RANGS[i] ?? RANGS[0];
/** Montant en euros avec deux décimales (« 5,50 »). */
const euros = (x: Rational) => toNumber(x).toFixed(2).replace('.', ',');
/** « Une dizaine » / « Un millier » (début de phrase). */
const une = (x: (typeof RANGS)[number]) => `${x.un === 'millier' || x.un === 'million' ? 'Un' : 'Une'} ${x.un}`;
/** « de dizaines » / « d’unités ». */
const de = (w: string) => (/^[aeiouyéè]/.test(w) ? `d’${w}` : `de ${w}`);

/** Nom des paquets quand on multiplie par un nombre entier de dizaines ou de centaines. */
const paquets = (unit: number) => (unit === 10 ? 'dizaines' : 'centaines');

export function buildComplements({ S, id, g }: Contexte): Readonly<Record<string, readonly Skill[]>> {
  const cm2 = g === 'cm2';

  /** Notion à 5 niveaux : ajoute la source du programme et le niveau maximal. */
  const N: typeof S = (sid, title, objective, memo, generate, options) => {
    const s = S(sid, title, objective, memo, generate, options);
    return { ...s, levels: 5, lesson: { ...s.lesson, sources: [PROGRAMME] } };
  };

  // ——— Les nombres entiers : relations entre unités de numération ———

  const unitesNumeration = N(
    id('unites-numeration'),
    'Les unités de numération',
    'Connaître et utiliser les relations entre les unités de numération',
    [
      'Regroupe 10 unités d’un rang : tu obtiens 1 unité du rang suivant.',
      'Par exemple, 10 dizaines font 1 centaine.',
      'Dans 3 400, compte 34 centaines : 3 milliers en donnent 30, plus 4.',
    ],
    (rng, level) => {
      const top = cm2 ? 8 : 5;
      if (level === 1) {
        const i = rng.int(1, top);
        const low = rang(i - 1);
        return {
          prompt: `${une(rang(i))}, c’est combien ${de(low.plus)} ?`,
          ...choice(rng, `10 ${low.plus}`, [
            { label: `100 ${low.plus}`, why: 'Entre deux rangs voisins, on passe de 1 à 10 : pas à 100.' },
            { label: `2 ${low.plus}`, why: 'Dans notre numération, on regroupe par 10, pas par 2.' },
          ]),
          hint: 'Pense au matériel de classe : combien de barres font une plaque ?',
          steps: [
            `Regarde les deux rangs : les ${low.plus}, puis les ${rang(i).plus}.`,
            'Rappelle-toi la règle : on regroupe toujours par 10.',
            `Conclus : ${une(rang(i)).toLowerCase()}, c’est **10 ${low.plus}**.`,
          ],
          targetSeconds: 15,
        };
      }
      if (level === 2) {
        const down = rng.int(2, 3);
        const i = rng.int(down, top);
        const low = rang(i - down);
        const good = 10 ** down;
        return {
          prompt: `${une(rang(i))}, c’est combien ${de(low.plus)} ?`,
          ...choice(
            rng,
            big(good),
            [10, 100, 1000, 10_000]
              .filter((v) => v !== good)
              .map((v) => ({
                label: big(v),
                why:
                  v === 10
                    ? 'Dix, c’est seulement le rang juste en dessous. Ici, il faut descendre de plusieurs rangs.'
                    : `On descend de ${down} rangs et chaque rang multiplie par 10 : ça fait ${big(good)}, pas ${big(v)}.`,
              })),
          ),
          hint: 'Descends rang par rang. Chaque rang vaut 10 fois celui d’en dessous.',
          steps: [
            `Pars du rang des ${rang(i).plus}. Descends de ${down} rangs.`,
            `Multiplie par 10 à chaque rang : ${Array<number>(down).fill(10).join(' × ')} = ${big(good)}.`,
            `Écris la réponse : **${big(good)} ${low.plus}**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        const j = rng.int(1, 3);
        const n = rng.int(1100, cm2 ? 99_999_999 : 99_999);
        const v = rang(j).v;
        const total = Math.floor(n / v);
        const digit = total % 10;
        return {
          prompt: `Dans ${big(n)}, combien y a-t-il de ${rang(j).plus} en tout ?`,
          answer: num(total),
          traps: traps(r(total), [
            [digit, `Ce chiffre n’est que le rang des ${rang(j).plus} : on te demande combien il y en a EN TOUT.`],
            [Math.floor(n / (v * 10)), `Tu as compté des ${rang(j + 1).plus}, pas des ${rang(j).plus}.`],
          ]),
          hint: `Repère le rang des ${rang(j).plus}. Cache les chiffres à sa droite.`,
          steps: [
            `Rappelle-toi : 1 ${rang(j).un} vaut ${big(v)} unités.`,
            `Repère le rang des ${rang(j).plus} dans ${big(n)}. Cache les chiffres à sa droite.`,
            `Lis le nombre qui reste : **${big(total)}** ${rang(j).plus}.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 4) {
        const a = rng.int(1, 9);
        const b = rng.int(10, 19);
        const c = rng.int(1, 9);
        // CM2 : millions + milliers ; CM1 : milliers + centaines.
        const [hi, lo] = cm2 ? [1_000_000, 1000] : [1000, 100];
        const [hiNom, loNom] = cm2 ? ['millions', 'milliers'] : ['milliers', 'centaines'];
        const good = a * hi + b * lo + c;
        return {
          prompt: `Écris en chiffres : ${a} ${hiNom} + ${b} ${loNom} + ${c} unités.`,
          answer: num(good),
          traps: traps(r(good), [
            [a * hi + (b * lo) / 10 + c, `${b} ${loNom}, c’est ${big(b * lo)} (pas ${big((b * lo) / 10)}).`],
            [
              a + b + c,
              cm2
                ? 'Chaque rang a sa valeur : un million vaut 1 000 000, un millier vaut 1 000.'
                : 'Chaque rang a sa valeur : un millier vaut 1 000, une centaine vaut 100.',
            ],
          ]),
          hint: 'Calcule la valeur de chaque paquet, puis ajoute.',
          steps: [
            `Calcule les ${hiNom} : ${a} × ${big(hi)} = ${big(a * hi)}.`,
            `Calcule les ${loNom} : ${b} × ${big(lo)} = ${big(b * lo)}.`,
            `Ajoute le tout : ${big(a * hi)} + ${big(b * lo)} + ${c} = **${big(good)}**.`,
          ],
          targetSeconds: 35,
        };
      }
      const n = rng.int(10_000, cm2 ? 9_999_999 : 99_999);
      if (rng.int(0, 1) === 0) {
        const good = Math.floor(n / 100);
        return {
          prompt: `Une usine range ses vis par boîtes de 10, et 10 boîtes font un carton de 100 vis. Elle a ${big(n)} vis. Combien de cartons complets peut-elle remplir ?`,
          answer: num(good),
          traps: traps(r(good), [
            [Math.floor(n / 1000), 'Ça, ce sont des paquets de 1 000 vis. Un carton en contient 100.'],
            [Math.floor(n / 10), 'Ça, ce sont les boîtes de 10 vis : il faut ensuite les regrouper par 10.'],
          ]),
          hint: 'Cherche combien de centaines il y a dans le nombre de vis.',
          steps: [
            'Calcule le contenu d’un carton : 10 × 10 = 100 vis.',
            `Cherche les centaines dans ${big(n)}. Cache les 2 chiffres de droite.`,
            `Réponds : l’usine remplit **${big(good)} cartons** complets.`,
          ],
          targetSeconds: 45,
        };
      }
      const good = n % 1000;
      return {
        prompt: `Une usine range ses vis par palettes de 1 000 vis. Elle a ${big(n)} vis. Combien de vis restent hors des palettes complètes ?`,
        answer: num(good),
        traps: traps(r(good), [
          [Math.floor(n / 1000), 'Ça, c’est le nombre de palettes complètes, pas les vis qui restent.'],
          [n % 100, 'Une palette contient 1 000 vis : le reste peut aller jusqu’à 999.'],
        ]),
        hint: 'Cherche les palettes complètes, puis retire-les du total.',
        steps: [
          `Repère les milliers dans ${big(n)} : il y en a ${Math.floor(n / 1000)}.`,
          `Enlève ces palettes : ${big(n)} − ${big(n - good)}.`,
          `Lis ce qui reste : **${good} vis**.`,
        ],
        targetSeconds: 45,
      };
    },
    { mental: true },
  );

  // ——— Les fractions : encadrer et repérer ———

  const encadrerFraction = N(
    id('encadrer-fraction'),
    'Encadrer une fraction',
    'Savoir encadrer une fraction par deux nombres entiers consécutifs',
    [
      'Pour **encadrer** {7/4}, regarde le **dénominateur** : 4 quarts font 1 unité.',
      '7 quarts, c’est 1 unité et 3 quarts : {7/4} est entre 1 et 2.',
    ],
    (rng, level) => {
      // Niveau 5 : une recette, donc des quantités réalistes (quarts, cinquièmes ou dixièmes, de 2 à 4 L).
      const d =
        level <= 2
          ? rng.int(2, 6)
          : level === 3
            ? rng.int(3, 12)
            : level === 4
              ? rng.int(11, cm2 ? 60 : 20)
              : rng.pick([4, 5, 10]);
      const k = level === 1 ? rng.int(1, 2) : level === 2 ? rng.int(1, 4) : level === 5 ? rng.int(2, 3) : rng.int(1, 9);
      const rest = rng.int(1, d - 1);
      const n = k * d + rest;
      const f = rawFrac(n, d);
      if (level <= 2) {
        const wrong = [
          {
            label: `entre ${k + 1} et ${k + 2}`,
            why: `Attention : ${f} est plus petit que ${k + 1}, car ${n} < ${(k + 1) * d}.`,
          },
          k >= 2
            ? { label: `entre ${k - 1} et ${k}`, why: `${f} est déjà plus grand que ${k} = ${rawFrac(k * d, d)}.` }
            : { label: `entre 0 et 1`, why: `${f} est plus grand que 1, car ${n} > ${d}.` },
          {
            label: `entre ${k + 2} et ${k + 3}`,
            why: `Beaucoup trop grand : ${k + 1} vaut déjà ${rawFrac((k + 1) * d, d)}.`,
          },
        ];
        return {
          prompt: `${f} est compris entre quels deux entiers consécutifs ?`,
          ...choice(rng, `entre ${k} et ${k + 1}`, level === 1 ? wrong.slice(0, 2) : wrong),
          hint: `Cherche combien de fois ${d} tient dans ${n}.`,
          steps: [
            `Regarde le nombre du bas : 1 unité, c’est ${rawFrac(d, d)}.`,
            `Écris les deux entiers : ${k} = ${rawFrac(k * d, d)} et ${k + 1} = ${rawFrac((k + 1) * d, d)}.`,
            `Compare les nombres du haut : ${k * d} < ${n} < ${(k + 1) * d}.`,
            `Conclus : ${f} est **entre ${k} et ${k + 1}**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 3) {
        return {
          prompt: `Quel est le plus grand nombre entier plus petit que ${f} ?`,
          answer: num(k),
          traps: traps(r(k), [
            [k + 1, `${k + 1} = ${rawFrac((k + 1) * d, d)} est plus GRAND que ${f}.`],
            [rest, `${rest} est le reste de la division de ${n} par ${d}, pas l’entier cherché.`],
          ]),
          hint: `Cherche combien de fois ${d} tient dans ${n}.`,
          steps: [
            `Cherche combien de fois ${d} tient dans ${n}.`,
            `Calcule : ${d} × ${k} = ${d * k}, et il reste ${rest}.`,
            `Écris la fraction autrement : ${f} = ${k} + ${rawFrac(rest, d)}.`,
            `Garde l’entier juste en dessous : **${k}**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 4) {
        return {
          prompt: `Quel est le plus petit nombre entier plus grand que ${f} ?`,
          answer: num(k + 1),
          traps: traps(r(k + 1), [
            [k, `${k} = ${rawFrac(k * d, d)} est plus PETIT que ${f}.`],
            [k + 2, `${k + 2} est trop grand : ${k + 1} suffit déjà pour dépasser ${f}.`],
          ]),
          hint: `Cherche combien de fois ${d} tient dans ${n}. Regarde ensuite ce qui reste.`,
          steps: [
            `Cherche combien de fois ${d} tient dans ${n}.`,
            `Calcule : ${d} × ${k} = ${d * k}, et il reste ${rest}.`,
            `Place la fraction : ${f} est entre ${k} et ${k + 1}.`,
            `Prends l’entier juste au-dessus : **${k + 1}**.`,
          ],
          targetSeconds: 30,
        };
      }
      const what = rng.pick(['de lait', 'de jus de pomme', 'd’eau']);
      return {
        prompt: `Pour une recette, il faut ${f} L ${what}. Chaque bouteille contient 1 L. Combien de bouteilles faut-il ouvrir, au minimum ?`,
        answer: num(k + 1),
        traps: traps(r(k + 1), [
          [
            k,
            `${k} bouteille${k > 1 ? 's' : ''} ne donne${k > 1 ? 'nt' : ''} que ${k} L : il manque ${rawFrac(rest, d)} L.`,
          ],
          [n, `${n} est le numérateur : on ne compte pas ${n} L, mais ${n} parts de ${rawFrac(1, d)} L.`],
        ]),
        hint: 'Cherche entre quels entiers se trouve la fraction.',
        steps: [
          `Cherche combien de fois ${d} tient dans ${n}.`,
          `Écris la quantité autrement : ${f} = ${k} + ${rawFrac(rest, d)}.`,
          `Compare : avec ${k} L, il en manque encore un peu.`,
          `Prends une bouteille de plus : **${k + 1} bouteilles**.`,
        ],
        targetSeconds: 45,
      };
    },
    { mental: true },
  );

  const fractionDroite = N(
    id('fraction-droite'),
    'Repérer une fraction sur une demi-droite graduée',
    'Savoir repérer un point d’une demi-droite graduée par une fraction ou par la somme d’un nombre entier et d’une fraction',
    [
      'Compte les parts égales dans une unité : c’est le **dénominateur**.',
      'Compte les **graduations** depuis 0 : c’est le **numérateur**.',
      'Avec des quarts, place {7/4} à la 7e graduation.',
    ],
    (rng, level) => {
      const d = level <= 2 ? rng.int(2, 5) : rng.int(3, 8);
      const len = level === 1 ? 2 : level === 2 ? 3 : level === 3 ? 3 : 4;
      const line = (points: { name: string; at: number }[]) => ({
        kind: 'numberLine' as const,
        min: 0,
        max: len,
        subdivisions: d,
        labels: Array.from({ length: len + 1 }, (_, i) => i),
        points,
      });
      let n = rng.int(1, len * d - 1);
      while (n % d === 0) n = rng.int(1, len * d - 1);
      const k = Math.floor(n / d);
      if (level <= 2) {
        const wrong = [
          {
            label: rawFrac(d, n),
            why: 'En haut, on met le nombre de graduations depuis 0 ; en bas, le nombre de parts dans UNE unité.',
          },
          {
            label: rawFrac(n, len * d),
            why: `Le dénominateur est le nombre de parts dans une unité (${d}), pas dans toute la droite.`,
          },
          {
            // Pas deux pièges de même valeur : (n − d)/d vaut n/(len × d) quand (n − d) × len = n.
            label: rawFrac(n > d && (n - d) * len !== n ? n - d : n + d, d),
            why: 'Compte toutes les graduations depuis 0 : ni une unité de moins, ni une de plus.',
          },
        ];
        return {
          prompt:
            level === 1
              ? `Chaque unité est coupée en ${d} parts égales. Quelle fraction repère le point A ?`
              : `Quelle fraction repère le point A ?`,
          figure: line([{ name: 'A', at: n / d }]),
          ...choice(rng, rawFrac(n, d), level === 1 ? wrong.slice(0, 2) : wrong),
          hint: 'Compte les parts entre 0 et 1. Compte ensuite les graduations jusqu’à A.',
          steps: [
            `Compte les parts entre 0 et 1 : il y en a ${d}.`,
            `Écris ${d} en bas de la fraction.`,
            `Compte les graduations de 0 jusqu’à A : ${n}.`,
            `Écris ${n} en haut : **${rawFrac(n, d)}**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        return {
          prompt: `Chaque unité est coupée en ${d} parts égales. Le point A est repéré par une fraction de dénominateur ${d}. Quel est son numérateur ?`,
          figure: line([{ name: 'A', at: n / d }]),
          answer: num(n),
          traps: traps(r(n), [
            [n - k * d, `Tu as compté depuis le dernier entier (${k}). Il faut compter depuis 0.`],
            [d, `${d}, c’est le dénominateur (le nombre de parts par unité).`],
          ]),
          hint: 'Compte toutes les graduations depuis 0 jusqu’à A.',
          steps: [
            `Compte les parts dans une unité : il y en a ${d}.`,
            k === 0
              ? 'Pars de 0 : le point A est placé avant le 1.'
              : `Avance de 0 jusqu’au ${k} : cela fait ${k} × ${d} = ${k * d} graduations.`,
            k === 0
              ? `Compte les graduations jusqu’à A : **${n}**.`
              : `Ajoute les graduations jusqu’à A : ${k * d} + ${n - k * d} = **${n}**.`,
          ],
          targetSeconds: 30,
        };
      }
      if (level === 4) {
        return {
          prompt: 'Écris la fraction qui repère le point A.',
          figure: line([{ name: 'A', at: n / d }]),
          answer: fraction(r(n, d)),
          traps: traps(r(n, d), [
            [r(d, n), 'Tu as inversé : en haut, les graduations depuis 0 ; en bas, les parts par unité.'],
            [
              r(n - k * d, d),
              k === 1 ? 'Compte aussi l’unité entière depuis 0.' : `Compte aussi les ${k} unités entières depuis 0.`,
            ],
          ]),
          hint: 'Compte les parts d’une unité, puis les graduations de 0 à A.',
          steps: [
            `Compte les parts dans une unité : ${d}, le nombre du bas.`,
            `Compte les graduations de 0 à A : ${n}, le nombre du haut.`,
            `Écris la fraction : **${rawFrac(n, d)}**.`,
          ],
          targetSeconds: 35,
        };
      }
      let m = rng.int(n + 1, len * d);
      while ((m - n) % d === 0) m = rng.int(n + 1, len * d);
      const gap = r(m - n, d);
      return {
        prompt: `Sur cette demi-droite, quelle fraction mesure la distance de A à B ?`,
        figure: line([
          { name: 'A', at: n / d },
          { name: 'B', at: m / d },
        ]),
        answer: fraction(gap),
        traps: traps(gap, [
          [r(m, d), 'C’est la distance de 0 à B. Pour AB, retire la partie de 0 à A.'],
          [r(m + n, d), 'On soustrait les deux positions, on ne les additionne pas.'],
        ]),
        hint: 'Lis la fraction de A et celle de B. Cherche ensuite l’écart.',
        steps: [
          `Lis le point A : ${rawFrac(n, d)}.`,
          `Lis le point B : ${rawFrac(m, d)}.`,
          `Soustrais les graduations : ${m} − ${n} = ${m - n}.`,
          `Écris la distance : **${rawFrac(m - n, d)}**.`,
        ],
        targetSeconds: 60,
      };
    },
  );

  // ——— Calcul mental ———

  const foisDizaines = N(
    id('fois-dizaines'),
    'Multiplier par des dizaines et des centaines',
    'Multiplier un nombre entier inférieur à 10 par un nombre entier de dizaines ou de centaines',
    [
      'Pour calculer 6 × 40, pense à 4 dizaines : 6 × 4 = 24.',
      'Lis 24 dizaines : le **produit** est 240.',
      'Avec 400, lis 24 centaines : tu trouves 2 400.',
    ],
    (rng, level) => {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      if (level <= 2) {
        const unit = level === 1 ? 10 : rng.pick([10, 100]);
        const good = a * b * unit;
        const wrong = [
          {
            label: big(a * b),
            why: `${a} × ${b} = ${a * b}, mais il reste ${unit === 10 ? 'le zéro des dizaines' : 'les zéros des centaines'} à remettre.`,
          },
          {
            label: big(a * b * unit * 10),
            why: `C’est trop grand : ${a} × ${b} ${paquets(unit)} font ${a * b} ${paquets(unit)}.`,
          },
          { label: big(a * b * (unit === 10 ? 1000 : 10)), why: `Compte bien les zéros de ${b * unit}.` },
        ];
        return {
          prompt: `Combien font ${a} × ${big(b * unit)} ?`,
          ...choice(rng, big(good), level === 1 ? wrong.slice(0, 2) : wrong),
          hint: `Calcule ${a} × ${b}, puis pense aux ${paquets(unit)}.`,
          steps: [
            `Lis ${big(b * unit)} comme ${b} ${paquets(unit)}.`,
            `Calcule avec la table : ${a} × ${b} = ${a * b}.`,
            `Transforme ${a * b} ${paquets(unit)} en nombre : **${big(good)}**.`,
          ],
          targetSeconds: 15,
        };
      }
      if (level === 3) {
        const unit = rng.pick([10, 100]);
        return {
          prompt: `Calcule ${a} × ${big(b * unit)}.`,
          answer: num(a * b * unit),
          traps: traps(r(a * b * unit), [
            [a * b, 'Tu as oublié les zéros.'],
            [a * b * unit * 10, 'Un zéro de trop.'],
          ]),
          hint: `Calcule ${a} × ${b}, puis pense aux ${paquets(unit)}.`,
          steps: [
            `Lis ${big(b * unit)} comme ${b} ${paquets(unit)}.`,
            `Calcule avec la table : ${a} × ${b} = ${a * b}.`,
            `Transforme ${a * b} ${paquets(unit)} en nombre : **${big(a * b * unit)}**.`,
          ],
          targetSeconds: 12,
        };
      }
      if (level === 4) {
        const unit = rng.pick([10, 100]);
        if (rng.int(0, 1) === 0) {
          return {
            prompt: `Complète : ${a} × … = ${big(a * b * unit)}.`,
            answer: num(b * unit),
            traps: traps(r(b * unit), [
              [b, `${a} × ${b} = ${a * b}, il manque les zéros.`],
              [b * unit * 10, 'Trop de zéros.'],
            ]),
            hint: `Cherche d’abord le résultat en ${paquets(unit)}.`,
            steps: [
              `Lis ${big(a * b * unit)} comme ${a * b} ${paquets(unit)}.`,
              `Cherche dans la table de ${a} : ${a} × ${b} = ${a * b}.`,
              `Écris ${b} ${paquets(unit)} en nombre : **${big(b * unit)}**.`,
            ],
            targetSeconds: 25,
          };
        }
        const c = rng.int(2, 9);
        return {
          prompt: `Calcule ${a} × ${big(b * 100 + c * 10)}.`,
          answer: num(a * (b * 100 + c * 10)),
          traps: traps(r(a * (b * 100 + c * 10)), [
            [a * (b * 100 + c), `Le ${c} est au rang des dizaines : ${c} dizaines, pas ${c} unités.`],
            [a * b * 100, `Il faut aussi compter les ${c} dizaines.`],
          ]),
          hint: 'Sépare les centaines et les dizaines, puis ajoute.',
          steps: [
            `Sépare ${big(b * 100 + c * 10)} en ${b * 100} + ${c * 10}.`,
            `Calcule les centaines : ${a} × ${b * 100} = ${big(a * b * 100)}.`,
            `Calcule les dizaines : ${a} × ${c * 10} = ${a * c * 10}.`,
            `Ajoute : ${big(a * b * 100)} + ${a * c * 10} = **${big(a * (b * 100 + c * 10))}**.`,
          ],
          targetSeconds: 25,
        };
      }
      const xy = distinct(rng, 2, () => rng.int(2, 9));
      const [x, y] = [xy[0] ?? 2, xy[1] ?? 3];
      const pq = distinct(rng, 2, () => rng.int(2, 6) * 10);
      const [p, q] = [pq[0] ?? 20, pq[1] ?? 30];
      const total = x * p + y * q;
      return {
        prompt: `Léa a ${x} sachets de ${p} billes et ${y} sachets de ${q} billes. Combien de billes a-t-elle en tout ?`,
        answer: num(total),
        traps: traps(r(total), [
          [x * p, `Tu as oublié les ${y} sachets de ${q} billes.`],
          [(x + y) * (p + q), 'Il ne faut pas mélanger : chaque sorte de sachet a sa multiplication.'],
        ]),
        hint: 'Calcule les billes de chaque sorte de sachets, puis ajoute.',
        steps: [
          `Calcule les billes des sachets de ${p} : ${x} × ${p} = ${x * p}.`,
          `Calcule les billes des sachets de ${q} : ${y} × ${q} = ${y * q}.`,
          `Ajoute : ${x * p} + ${y * q} = **${total} billes**.`,
        ],
        targetSeconds: 50,
      };
    },
    { mental: true },
  );

  /** Niveau 4 : « … × 10 = y » ou « … ÷ 10 = y » (opération inverse). */
  const completerFois10 = (rng: Rng, times: boolean): QuestionDraft => {
    const op = times ? '×' : '÷';
    // « … × 10 = y » ou « … ÷ 10 = y » : on remonte vers le nombre de départ.
    const y = exactDecimal(rng, 2, 99, rng.int(0, 1));
    const start = times ? mul(y, r(1, 10)) : mul(y, r(10));
    return {
      prompt: `Complète : … ${op} 10 = ${fmt(y)}.`,
      answer: num(start),
      traps: traps(start, [
        [
          times ? mul(y, r(10)) : mul(y, r(1, 10)),
          `Tu as refait la même opération : ici, il faut faire l’opération inverse.`,
        ],
      ]),
      hint: 'Fais le contraire : × devient ÷, et ÷ devient ×.',
      steps: [
        `Cherche le nombre de départ : après ${op} 10, il donne ${fmt(y)}.`,
        `Fais l’opération inverse, le contraire : ${fmt(y)} ${times ? '÷' : '×'} 10.`,
        `Écris le nombre trouvé : **${fmt(start)}**.`,
      ],
      targetSeconds: 25,
    };
  };

  /** Niveau 5 de « décimal × 10 » : un problème en contexte (× 10 ou ÷ 10). */
  const contexteFois10 = (rng: Rng): QuestionDraft => {
    if (rng.int(0, 1) === 0) {
      const p = exactDecimal(rng, 2, 9, 2);
      return {
        prompt: `Un ruban mesure ${fmt(p)} m. On met bout à bout 10 rubans identiques. Quelle est la longueur obtenue, en mètres ?`,
        answer: num(mul(p, r(10)), 'm'),
        traps: traps(mul(p, r(10)), [
          [mul(p, r(1, 10)), 'Il y a 10 rubans : la longueur est plus grande, pas plus petite.'],
          [mul(p, r(100)), 'Dix rubans, pas cent : un seul rang de décalage.'],
        ]),
        hint: 'Pense à la longueur de 10 rubans identiques.',
        steps: [
          'Compte les rubans : il y en a 10, donc multiplie par 10.',
          `Fais monter chaque chiffre d’un rang : ${fmt(p)} × 10.`,
          `Écris la longueur : **${fmt(mul(p, r(10)))} m**.`,
        ],
        targetSeconds: 35,
      };
    }
    const total = dec(rng.int(51, 899) * 10, 2);
    return {
      prompt: `10 stylos identiques coûtent ${euros(total)} €. Combien coûte un stylo ?`,
      answer: num(mul(total, r(1, 10)), '€'),
      traps: traps(mul(total, r(1, 10)), [
        [mul(total, r(10)), 'Un stylo coûte moins cher que 10 stylos : on divise.'],
        [mul(total, r(1, 100)), 'Il y a 10 stylos : un seul rang de décalage.'],
      ]),
      hint: 'Pour le prix d’un seul stylo, divise par 10.',
      steps: [
        'Cherche le prix d’un seul stylo : divise par 10.',
        `Fais descendre chaque chiffre d’un rang : ${euros(total)} ÷ 10.`,
        `Écris le prix : **${euros(mul(total, r(1, 10)))} €**.`,
      ],
      targetSeconds: 35,
    };
  };

  const decimalFois10 = N(
    id('decimal-fois-10'),
    'Multiplier ou diviser un décimal par 10',
    'Multiplier un nombre décimal par 10 ; diviser un nombre décimal par 10',
    [
      'Pour multiplier par 10, fais monter chaque chiffre d’un rang : 3,4 × 10 = 34.',
      'Pour diviser par 10, fais-le descendre : 34 ÷ 10 = 3,4.',
      'La virgule reste à sa place : ce sont les chiffres qui bougent.',
    ],
    (rng, level) => {
      const times = level === 1 || rng.int(0, 1) === 0;
      // × 10 : jusqu'à 2 décimales ; ÷ 10 : une décimale au plus (le résultat reste au centième, programme du CM1).
      const x = times
        ? exactDecimal(rng, 1, 99, level === 1 ? 1 : rng.int(1, 2))
        : exactDecimal(rng, 2, 99, rng.int(0, 1));
      const res = times ? mul(x, r(10)) : mul(x, r(1, 10));
      const wrongSame = times ? mul(x, r(1, 10)) : mul(x, r(10));
      const op = times ? '×' : '÷';
      const bouge = [
        `Regarde le signe : ${op} 10.`,
        times
          ? 'Fais monter chaque chiffre d’un rang : les unités deviennent des dizaines.'
          : 'Fais descendre chaque chiffre d’un rang : les unités deviennent des dixièmes.',
      ];
      if (level <= 2) {
        // Propositions au centième au plus (programme du CM1) : on écarte celles qui iraient au millième.
        const candidats: readonly (readonly [Rational, string])[] = [
          [wrongSame, times ? 'Multiplier par 10 rend plus grand.' : 'Diviser par 10 rend plus petit.'],
          [times ? mul(x, r(100)) : mul(x, r(1, 100)), `Un seul rang de décalage pour ${op} 10, pas deux.`],
          [x, `Avec ${op} 10, le nombre change : chaque chiffre change de rang.`],
          times
            ? [add(x, r(10)), 'Tu as ajouté 10. Ici, il faut multiplier par 10.']
            : [mul(x, r(100)), 'Diviser rend plus petit : ce nombre est bien trop grand.'],
        ];
        const wrong = candidats
          .filter(([v]) => 100 % v.d === 0)
          .slice(0, level === 1 ? 2 : 3)
          .map(([v, why]) => ({ label: fmt(v), why }));
        return {
          prompt: `Combien font ${fmt(x)} ${op} 10 ?`,
          ...choice(rng, fmt(res), wrong),
          hint: `Chaque chiffre ${times ? 'monte' : 'descend'} d’un rang.`,
          steps: [...bouge, `Écris le résultat : ${fmt(x)} ${op} 10 = **${fmt(res)}**.`],
          targetSeconds: 15,
        };
      }
      if (level === 3) {
        return {
          prompt: `Calcule ${fmt(x)} ${op} 10.`,
          answer: num(res),
          traps: traps(res, [
            [wrongSame, times ? 'Multiplier rend plus grand.' : 'Diviser rend plus petit.'],
            [times ? mul(x, r(100)) : mul(x, r(1, 100)), `Un seul rang de décalage pour ${op} 10.`],
          ]),
          hint: `Les chiffres ${times ? 'montent' : 'descendent'} d’un rang.`,
          steps: [...bouge, `Écris le résultat : **${fmt(res)}**.`],
          targetSeconds: 12,
        };
      }
      if (level === 4) return completerFois10(rng, times);
      return contexteFois10(rng);
    },
    { mental: true },
  );

  const distributivite = N(
    id('distributivite'),
    'Calculer avec la distributivité',
    'Utiliser la distributivité de la multiplication par rapport à l’addition dans des cas simples',
    [
      'Avec la **distributivité**, pour calculer 7 × 13, découpe 13 en 10 + 3.',
      'Multiplie chaque morceau par 7 : 70 et 21.',
      'La **somme** des deux **produits** donne 91.',
    ],
    (rng, level) => {
      const a = rng.int(3, 9);
      const t = rng.int(1, cm2 ? 7 : 4);
      const u = rng.int(2, 9);
      const b = t * 10 + u;
      if (level === 1) {
        return {
          prompt: `Complète : ${a} × ${b} = ${a} × ${t * 10} + ${a} × …`,
          ...choice(rng, String(u), [
            { label: String(b), why: `${b} est le nombre complet : on a déjà pris ${t * 10}, il reste ${u}.` },
            { label: String(t * 10), why: `${t * 10} est le morceau déjà utilisé : il reste ${u} à multiplier.` },
          ]),
          hint: `Découpe ${b} : un morceau est ${t * 10}, trouve l’autre.`,
          steps: [
            `Sépare ${b} : ${b} = ${t * 10} + ${u}.`,
            `Regarde l’écriture : le morceau ${t * 10} est déjà placé.`,
            `Écris le morceau qui manque : **${u}**.`,
          ],
          targetSeconds: 15,
        };
      }
      if (level === 2) {
        const good = `${a} × ${t * 10} + ${a} × ${u}`;
        // « 5 + 10 × 9 » vaut 95 comme 5 × 19 : ce piège est alors remplacé (une seule bonne réponse).
        const coincide = a + t * 10 * u === a * b;
        return {
          prompt: `Quelle écriture permet de calculer ${a} × ${b} en découpant ${b} en ${t * 10} + ${u} ?`,
          ...choice(rng, good, [
            { label: `${a} × ${t * 10} + ${u}`, why: `Le ${u} doit lui aussi être multiplié par ${a}.` },
            coincide
              ? {
                  label: `${a} + ${t * 10} + ${u}`,
                  why: `Il faut multiplier chaque morceau par ${a}, pas ajouter ${a}.`,
                }
              : { label: `${a} + ${t * 10} × ${u}`, why: `C’est ${b} qu’on découpe, pas ${a}.` },
            {
              label: `${a} × ${t * 10} × ${a} × ${u}`,
              why: 'Les deux morceaux s’ajoutent, ils ne se multiplient pas.',
            },
          ]),
          hint: `Multiplie chaque morceau de ${b} par ${a}.`,
          steps: [
            `Sépare ${b} en ${t * 10} + ${u}.`,
            `Multiplie chaque morceau par ${a}.`,
            `Ajoute les deux résultats : **${good}**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        return {
          prompt: `Calcule ${a} × ${b} en calculant ${a} × ${t * 10} + ${a} × ${u}.`,
          answer: num(a * b),
          traps: traps(r(a * b), [
            [a * t * 10 + u, `Il faut multiplier le ${u} par ${a} aussi.`],
            [a * t * 10, `Il manque le produit ${a} × ${u}.`],
          ]),
          hint: 'Calcule les deux multiplications, puis ajoute.',
          steps: [
            `Calcule le premier morceau : ${a} × ${t * 10} = ${a * t * 10}.`,
            `Calcule le deuxième morceau : ${a} × ${u} = ${a * u}.`,
            `Ajoute : ${a * t * 10} + ${a * u} = **${a * b}**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 4) {
        const b2 = rng.int(12, cm2 ? 99 : 49);
        const pick = b2 % 10 === 0 ? b2 + 1 : b2;
        return {
          prompt: `Calcule ${a} × ${pick}.`,
          answer: num(a * pick),
          traps: traps(r(a * pick), [
            [a * Math.floor(pick / 10) * 10 + (pick % 10), `Le ${pick % 10} aussi doit être multiplié par ${a}.`],
            [a * Math.floor(pick / 10) * 10, `Il manque ${a} × ${pick % 10}.`],
          ]),
          hint: `Découpe ${pick} en dizaines et unités.`,
          steps: [
            `Sépare ${pick} en ${Math.floor(pick / 10) * 10} + ${pick % 10}.`,
            `Calcule ${a} × ${Math.floor(pick / 10) * 10} = ${a * Math.floor(pick / 10) * 10}.`,
            `Calcule ${a} × ${pick % 10} = ${a * (pick % 10)}.`,
            `Ajoute : ${a * Math.floor(pick / 10) * 10} + ${a * (pick % 10)} = **${a * pick}**.`,
          ],
          targetSeconds: 25,
        };
      }
      const pq = distinct(rng, 2, () => rng.int(10, cm2 ? 29 : 19));
      const [p, q] = [pq[0] ?? 12, pq[1] ?? 15];
      const rows = rng.int(3, 9);
      return {
        prompt: `Une salle a ${rows} rangées de ${p} chaises. Une deuxième salle a ${rows} rangées de ${q} chaises. Combien de chaises y a-t-il en tout ?`,
        answer: num(rows * (p + q)),
        traps: traps(r(rows * (p + q)), [
          [rows * p, 'Il manque les chaises de la deuxième salle.'],
          [rows + p + q, 'Chaque rangée compte plusieurs chaises : il faut multiplier.'],
        ]),
        hint: 'Calcule les chaises de chaque salle, puis ajoute.',
        steps: [
          `Calcule la première salle : ${rows} × ${p} = ${rows * p}.`,
          `Calcule la deuxième salle : ${rows} × ${q} = ${rows * q}.`,
          `Ajoute : ${rows * p} + ${rows * q} = **${rows * (p + q)} chaises**.`,
        ],
        targetSeconds: 50,
      };
    },
    { mental: true },
  );

  // ——— Les quatre opérations ———

  const multiplierDecimal = N(
    id('multiplier-decimal'),
    'Multiplier un décimal par un entier inférieur à 10',
    'Poser et effectuer des multiplications d’un nombre décimal par un nombre entier inférieur à 10',
    [
      'Pour calculer 2,35 × 4, lis 235 centièmes.',
      'Calcule 235 × 4 = 940 : tu obtiens 940 centièmes.',
      'Place la virgule : le **produit** est 9,40, soit 9,4.',
    ],
    (rng, level) => {
      const k = rng.int(2, 9);
      const d = level === 1 ? 1 : level === 2 ? rng.int(1, 2) : 2;
      const x = exactDecimal(rng, level <= 2 ? 1 : 2, level <= 2 ? 9 : 49, d);
      const res = mul(x, r(k));
      const rawDigits = Math.round(toNumber(x) * 10 ** d);
      const digits = rawDigits * k;
      const approx = Math.round(toNumber(x));
      const unites = d === 1 ? 'dixièmes' : 'centièmes';
      const poser = [
        `Lis ${fmt(x)} comme ${rawDigits} ${unites}.`,
        `Calcule sans la virgule : ${rawDigits} × ${k} = ${digits}.`,
        `Place la virgule : ${digits} ${unites}, c’est **${fmt(res)}**.`,
      ];
      const wrongPos = mul(res, r(10));
      const wrongPos2 = mul(res, r(1, 10));
      if (level <= 2) {
        // Propositions au centième au plus ; sinon, l'erreur « seule la partie entière est multipliée ».
        const entier = Math.floor(toNumber(x));
        const candidats: readonly (readonly [Rational, string])[] = [
          [wrongPos, 'La virgule n’est pas au bon endroit : compte les chiffres après la virgule du nombre de départ.'],
          [
            wrongPos2,
            `Le résultat est trop petit : estime-le avec des entiers. ${fmt(x)} est proche de ${approx}, et ${approx} × ${k} = ${approx * k} : le résultat doit être de cet ordre.`,
          ],
          [mul(res, r(100)), 'Beaucoup trop grand : compare avec une estimation en entiers.'],
          [
            add(r(entier * k), sub(x, r(entier))),
            'Tu n’as multiplié que la partie entière : multiplie tout le nombre.',
          ],
        ];
        const wrong = candidats
          .filter(([v]) => 100 % v.d === 0)
          .slice(0, level === 1 ? 2 : 3)
          .map(([v, why]) => ({ label: fmt(v), why }));
        return {
          prompt: `Combien font ${fmt(x)} × ${k} ?`,
          ...choice(rng, fmt(res), wrong),
          hint: `Lis ${fmt(x)} en ${unites}, puis multiplie par ${k}.`,
          steps: poser,
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        return {
          prompt: `Pose et calcule ${fmt(x)} × ${k}.`,
          answer: num(res),
          traps: traps(res, [
            [wrongPos, 'La virgule n’est pas au bon endroit : compte les chiffres après la virgule de départ.'],
            [wrongPos2, 'La virgule est trop à gauche.'],
          ]),
          hint: `Lis ${fmt(x)} en ${unites}, puis multiplie par ${k}.`,
          steps: poser,
          targetSeconds: 40,
        };
      }
      if (level === 4) {
        // Plus grand qu'au niveau 3 : de 50 à 199, avec des centièmes.
        const unit = exactDecimal(rng, 50, 199, 2);
        const total = mul(unit, r(k));
        const unitDigits = Math.round(toNumber(unit) * 100);
        // Estimation à la dizaine près : un calcul qui se fait de tête.
        const unitApprox = Math.round(toNumber(unit) / 10) * 10;
        return {
          prompt: `Estime d’abord, puis calcule : ${fmt(unit)} × ${k}. (Réponds avec le résultat exact.)`,
          answer: num(total),
          traps: traps(total, [
            [
              mul(total, r(10)),
              `Estime : ${fmt(unit)} est proche de ${unitApprox}, et ${unitApprox} × ${k} fait environ ${big(unitApprox * k)}. Le résultat doit être de cet ordre.`,
            ],
            [mul(total, r(1, 10)), 'Trop petit : compare avec l’estimation.'],
          ]),
          hint: `Lis ${fmt(unit)} en centièmes, puis multiplie par ${k}.`,
          steps: [
            `Calcule d’abord une estimation : ${unitApprox} × ${k} = ${big(unitApprox * k)}.`,
            `Calcule sans la virgule : ${big(unitDigits)} × ${k} = ${big(unitDigits * k)}.`,
            `Place la virgule : ${big(unitDigits * k)} centièmes, c’est **${fmt(total)}**.`,
          ],
          targetSeconds: 40,
        };
      }
      // 1,99 € au plus : 9 cahiers coûtent toujours moins que le billet.
      const price = exactDecimal(rng, 1, 2, 2);
      const paid = 20;
      const cost = mul(price, r(k));
      const change = sub(r(paid), cost);
      return {
        prompt: `Un cahier coûte ${euros(price)} €. Tao en achète ${k} et donne un billet de ${paid} €. Combien d’argent lui rend-on ?`,
        answer: num(change, '€'),
        traps: traps(change, [
          [cost, `${euros(cost)} € est le prix des cahiers. On demande ce qu’on lui REND : ${paid} − ${euros(cost)}.`],
          [sub(r(paid), price), 'Il achète plusieurs cahiers : il faut d’abord multiplier le prix.'],
        ]),
        hint: `Cherche d’abord le prix des ${k} cahiers.`,
        steps: [
          `Calcule le prix des ${k} cahiers : ${euros(price)} × ${k} = ${euros(cost)} €.`,
          `Regarde le billet donné : il vaut ${paid} €.`,
          `Soustrais : ${paid} − ${euros(cost)} = **${euros(change)} €**.`,
        ],
        targetSeconds: 60,
      };
    },
    { mental: true },
  );

  /** Version à incrémenter quand les énoncés ou les réponses changent (nouvelle relecture). */
  const version = (skill: Skill, n: number): Skill => ({ ...skill, version: n });

  if (cm2) {
    return {
      nombres: [unitesNumeration],
      fractions: [encadrerFraction, fractionDroite],
      'calcul-mental': [distributivite],
    };
  }
  return {
    nombres: [unitesNumeration],
    fractions: [version(encadrerFraction, 2), version(fractionDroite, 2)],
    'calcul-mental': [foisDizaines, version(decimalFois10, 2), version(distributivite, 2)],
    operations: [version(multiplierDecimal, 3)],
  };
}
