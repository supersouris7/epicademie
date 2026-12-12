import { choice, fraction, num, traps } from '../../build.ts';
import { fmt, frac, mul, r } from '../../rational.ts';
import { bossOf, MINUS, sgn } from '../kit.ts';
import { S, C } from './commun.ts';
import { notion, SENS } from './n01.ts';

// ——— Puissances et notation scientifique ———

const exposantNegatif = notion(
  'm3-exposant-negatif',
  'Puissances d’exposant négatif',
  'Définir les puissances d’exposant négatif d’un nombre',
  ['a^(−n) = {1/a^n}. 10^(−3) = {1/1000} = 0,001 ; 2^(−1) = {1/2}.'],
  [SENS.exposantNegatif],
  (rng, level) => {
    if (level === 3) {
      // Base composée : 6^(−2) = {1/36}.
      const a = rng.pick([6, 8, 9, 12]);
      const e = rng.int(2, 3);
      return {
        prompt: `Écris ${a} puissance ${MINUS}${e} sous forme de fraction.`,
        answer: fraction(r(1, a ** e)),
        traps: traps(r(1, a ** e), [
          [r(-(a ** e)), 'Un exposant négatif donne un **inverse**, pas un nombre négatif.'],
          [r(1, a * e), `${a}^${e} n’est pas ${a} × ${e}.`],
        ]),
        hint: `${a} puissance ${MINUS}${e} = {1/${a}^${e}}.`,
        steps: [
          `Calcule ${a}^${e} = ${a ** e}.`,
          `Prends l’inverse de ce nombre : {1/${a ** e}}.`,
          `Conclus : ${a} puissance ${MINUS}${e} = **{1/${a ** e}}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      // Base négative, exposant impair : (−a)^(−3) = −{1/a^3}.
      const a = rng.pick([2, 3, 5, 7, 11, 13]);
      return {
        prompt: `Écris (${MINUS}${a}) puissance ${MINUS}3 sous forme de fraction.`,
        answer: fraction(r(-1, a ** 3)),
        traps: traps(r(-1, a ** 3), [
          [r(1, a ** 3), `Le signe moins se propage : (${MINUS}${a})^3 = ${MINUS}${a ** 3}.`],
          [r(-(a ** 3)), 'Un exposant négatif donne l’inverse, pas l’opposé.'],
        ]),
        hint: `Calcule d’abord (${MINUS}${a})^3, puis prends l’inverse.`,
        steps: [
          `Calcule (${MINUS}${a})^3 = ${MINUS}${a ** 3}.`,
          `Prends l’inverse de ce nombre négatif.`,
          `Conclus : (${MINUS}${a}) puissance ${MINUS}3 = **${frac(r(-1, a ** 3))}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 5) {
      // Contexte : masse d’une bactérie, a × 10^(−n) en écriture décimale.
      const a = rng.int(2, 9);
      const n = rng.int(3, 6);
      return {
        prompt: `La masse d’une bactérie est d’environ ${a} × 10 puissance ${MINUS}${n} g. Écris cette masse en écriture décimale (en g).`,
        answer: num(r(a, 10 ** n)),
        traps: traps(r(a, 10 ** n), [
          [r(a, 10 ** (n + 1)), `10 puissance ${MINUS}${n} décale la virgule de ${n} rangs vers la gauche.`],
          [r(-a, 10 ** n), 'Un exposant négatif ne rend pas le nombre négatif.'],
        ]),
        hint: `Écris ${a} × 10 puissance ${MINUS}${n} = ${a} × {1/10^${n}}, puis décale la virgule.`,
        steps: [
          `Écris ${a} × 10 puissance ${MINUS}${n} = ${a} × {1/${10 ** n}}.`,
          `Avance la virgule de ${n} rangs vers la gauche.`,
          `Conclus : la masse est **${fmt(r(a, 10 ** n))} g**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 1) {
      const n = rng.int(1, 6);
      return {
        prompt: `Écris 10 puissance ${MINUS}${n} en écriture décimale.`,
        answer: num(r(1, 10 ** n)),
        traps: traps(r(1, 10 ** n), [
          [r(-(10 ** n)), 'Un exposant négatif ne donne pas un nombre négatif : c’est un inverse.'],
          [r(1, 10 ** (n + 1)), `Il y a ${n} chiffre${n > 1 ? 's' : ''} après la virgule (le 1 compris).`],
        ]),
        hint: `10 puissance ${MINUS}${n} = {1/10^${n}}.`,
        steps: [
          `Écris 10 puissance ${MINUS}${n} = {1/10^${n}}.`,
          `Calcule 10^${n} = ${10 ** n}.`,
          `Conclus : 10 puissance ${MINUS}${n} = **${fmt(r(1, 10 ** n))}**.`,
        ],
        targetSeconds: 15,
      };
    }
    const a = rng.pick([2, 3, 4, 5]);
    const e = rng.int(1, a === 2 ? 4 : 2);
    return {
      prompt: `Écris ${a} puissance ${MINUS}${e} sous forme de fraction.`,
      answer: fraction(r(1, a ** e)),
      traps: traps(r(1, a ** e), [
        [r(-(a ** e)), 'Un exposant négatif donne un **inverse**, pas un nombre négatif.'],
        [r(1, a * e), `${a}^${e} n’est pas ${a} × ${e}.`],
      ]),
      hint: `${a} puissance ${MINUS}${e} = {1/${a}^${e}}.`,
      steps: [
        `Calcule ${a}^${e} = ${a ** e}.`,
        `Prends l’inverse : {1/${a ** e}}.`,
        `Conclus : ${a} puissance ${MINUS}${e} = **{1/${a ** e}}**.`,
      ],
      targetSeconds: 20,
    };
  },
  { mental: true },
);

const quotientPuissances = notion(
  'm3-quotient-puissances',
  'Multiplier et diviser des puissances',
  'Multiplier et diviser des puissances',
  ['a^m × a^n = a^(m+n) ; a^m ÷ a^n = a^(m−n). 10^5 ÷ 10^2 = 10^3.'],
  [SENS.quotientPuissances],
  (rng, level) => {
    if (level === 2) {
      // Division de puissances de 10, résultat parfois négatif.
      const m = rng.int(2, 5);
      const n = rng.int(1, 8);
      const res = m - n;
      return {
        prompt: `10^${m} ÷ 10^${n} = 10 puissance … : quel est l’exposant ?`,
        answer: num(res),
        traps: traps(r(res), [
          [m + n, 'Pour diviser, on **soustrait** les exposants.'],
          [m * n, 'On ne multiplie pas les exposants.'],
        ]),
        hint: 'Diviser : on soustrait les exposants.',
        steps: [
          `Repère l’opération : c’est une division de puissances de 10.`,
          `Soustrais les exposants : ${m} − ${n} = ${sgn(res)}.`,
          `Conclus : l’exposant est **${sgn(res)}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 3) {
      // Multiplication, base quelconque.
      const a = rng.pick([2, 3, 5]);
      const m = rng.int(2, 6);
      const n = rng.int(1, 4);
      return {
        prompt: `${a}^${m} × ${a}^${n} = ${a} puissance … : quel est l’exposant ?`,
        answer: num(m + n),
        traps: traps(r(m + n), [
          [m * n, 'Pour multiplier, on **additionne** les exposants.'],
          [m - n, 'C’est une multiplication : on additionne, on ne soustrait pas.'],
        ]),
        hint: 'Compte tous les facteurs : il y en a m + n.',
        steps: [
          `Repère la base : c’est ${a}, et l’opération est une multiplication.`,
          `Additionne les exposants : ${m} + ${n} = ${m + n}.`,
          `Conclus : l’exposant est **${m + n}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 4) {
      // Division, base quelconque, exposant négatif.
      const a = rng.pick([2, 3, 5]);
      const m = rng.int(1, 3);
      const n = rng.int(4, 8);
      const res = m - n;
      return {
        prompt: `${a}^${m} ÷ ${a}^${n} = ${a} puissance … : quel est l’exposant ?`,
        answer: num(res),
        traps: traps(r(res), [
          [n - m, `Attention au signe : ${m} − ${n} = ${sgn(res)}.`],
          [m + n, 'Pour diviser, on soustrait les exposants.'],
        ]),
        hint: `Soustrais : ${m} − ${n}.`,
        steps: [
          `Repère l’opération : c’est une division de puissances de ${a}.`,
          `Soustrais les exposants : ${m} − ${n} = ${sgn(res)}.`,
          `Conclus : l’exposant est **${sgn(res)}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 5) {
      // Contexte : population de bactéries multipliée par 2 à chaque période.
      const s = rng.int(3, 5);
      const p = rng.int(2, 4);
      const res = 2 ** (s + p);
      return {
        prompt: `Une population de bactéries est multipliée par 2 toutes les 20 minutes. Au départ, il y a 2^${s} bactéries. Combien y en a-t-il après ${p} périodes de 20 minutes ?`,
        answer: num(res),
        traps: traps(r(res), [
          [2 ** s * p, `Ce n’est pas × ${p} : la population est multipliée par 2 à chaque période.`],
          [s + p, `On additionne les exposants, puis on élève 2 à cette puissance : 2^${s + p} = ${res}.`],
        ]),
        hint: `Chaque période ajoute un facteur 2 : compte les facteurs en tout.`,
        steps: [
          `Repère le nombre de bactéries au départ : 2^${s}.`,
          `Multiplie par 2 à chaque période : 2^${s} × 2^${p}.`,
          `Additionne les exposants : ${s} + ${p} = ${s + p}.`,
          `Conclus : il y a **${res}** bactéries.`,
        ],
        targetSeconds: 45,
      };
    }
    const m = rng.int(3, 6);
    const n = rng.int(1, 3);
    const res = m + n;
    return {
      prompt: `10^${m} × 10^${n} = 10 puissance … : quel est l’exposant ?`,
      answer: num(res),
      traps: traps(r(res), [
        [m * n, 'Pour multiplier, on **additionne** les exposants.'],
        [m - n, 'C’est une multiplication : on additionne, on ne soustrait pas.'],
      ]),
      hint: 'Multiplier : on additionne les exposants.',
      steps: [
        `Repère l’opération : c’est une multiplication de puissances de 10.`,
        `Additionne les exposants : ${m} + ${n} = ${res}.`,
        `Conclus : l’exposant est **${res}**.`,
      ],
      targetSeconds: 15,
    };
  },
  { mental: true },
);

const notationScientifique = notion(
  'm3-notation-scientifique',
  'Notation scientifique',
  'Déterminer la notation scientifique d’un nombre',
  ['Notation scientifique : a × 10^n avec 1 ≤ a < 10. 45 000 = 4,5 × 10^4 ; 0,0032 = 3,2 × 10^(−3).'],
  [SENS.notationScientifique],
  (rng, level) => {
    if (level === 4) {
      // Reconnaître la notation scientifique parmi des écritures proches (petit nombre).
      const digits = rng.int(11, 99);
      const n = -rng.int(2, 6);
      const value = mul(r(digits), r(1, 10 ** (-n + 1)));
      const mantissa = fmt(r(digits, 10));
      const correct = `${mantissa} × 10^${sgn(n)}`;
      return {
        prompt: `Parmi ces écritures, choisis la **notation scientifique** de ${fmt(value)}.`,
        ...choice(rng, correct, [
          {
            label: `${digits} × 10^${sgn(n + 1)}`,
            why: `Le premier facteur doit être entre 1 et 10 : ${digits} ≥ 10.`,
          },
          {
            label: `${fmt(r(digits, 100))} × 10^${sgn(n)}`,
            why: `Le premier facteur doit être au moins 1 : ${fmt(r(digits, 100))} < 1.`,
          },
          {
            label: `${mantissa} × 10^${sgn(n - 1)}`,
            why: `Compte les rangs de la virgule : ${fmt(value)} = ${mantissa} × 10^${sgn(n)}.`,
          },
        ]),
        hint: 'Dans la notation scientifique, le premier facteur est entre 1 et 10.',
        steps: [
          `Repère le nombre : ${fmt(value)}.`,
          `Avance la virgule pour obtenir un nombre entre 1 et 10 : ${mantissa}.`,
          `Conclus : **${correct}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 5) {
      // Conversion km → m en notation scientifique.
      const a = rng.int(2, 9);
      const e = rng.int(5, 9);
      return {
        prompt: `Une distance vaut ${a} × 10^${e} km. Écris-la en mètres : ${a} × 10 puissance … Quel est l’exposant ?`,
        answer: num(e + 3),
        traps: traps(r(e + 3), [
          [e, '1 km = 1 000 m = 10^3 m : ajoute 3 à l’exposant.'],
          [e + 2, '1 km = 10^3 m, pas 10^2 m.'],
        ]),
        hint: 'Convertis d’abord les kilomètres en mètres.',
        steps: [
          `Convertis : 1 km = 1 000 m = 10^3 m.`,
          `Multiplie : 10^${e} × 10^3 = 10^${e + 3}.`,
          `Conclus : l’exposant est **${e + 3}**.`,
        ],
        targetSeconds: 35,
      };
    }
    const digits = rng.int(11, 99);
    const big = level !== 3;
    const n = big ? rng.int(level === 1 ? 2 : 5, level === 1 ? 4 : 9) : -rng.int(2, 6);
    const value = big ? mul(r(digits), r(10 ** (n - 1))) : mul(r(digits), r(1, 10 ** (-n + 1)));
    return {
      prompt: `Écris ${fmt(value)} en notation scientifique : ${fmt(r(digits, 10))} × 10 puissance … Quel est l’exposant ?`,
      answer: num(n),
      traps: traps(r(n), [
        [
          n + (big ? -1 : 1),
          'Compte de combien de rangs la virgule se déplace pour obtenir ' + fmt(r(digits, 10)) + '.',
        ],
        [
          -n,
          big ? 'Un grand nombre : l’exposant est positif.' : 'Un nombre plus petit que 1 : l’exposant est négatif.',
        ],
      ]),
      hint: `De combien de rangs faut-il déplacer la virgule pour passer de ${fmt(r(digits, 10))} à ${fmt(value)} ?`,
      steps: [
        `Repère le nombre : ${fmt(value)}.`,
        `Avance la virgule de ${Math.abs(n)} rangs pour obtenir ${fmt(r(digits, 10))}.`,
        `Conclus : l’exposant est **${sgn(n)}**.`,
      ],
      targetSeconds: 30,
    };
  },
  { mental: true },
);

const problemesPuissances = notion(
  'm3-problemes-scientifique',
  'Problèmes en notation scientifique',
  'Résoudre des problèmes notamment en utilisant la notation scientifique',
  ['Pour multiplier en notation scientifique : (a × 10^m) × (b × 10^n) = (a × b) × 10^(m+n).'],
  [SENS.problemesScientifique],
  (rng, level) => {
    if (level === 2) {
      // Division de nombres en notation scientifique.
      const b = rng.pick([2, 3]);
      const a = b * rng.int(2, 4);
      const m = rng.int(4, 8);
      const n = rng.int(1, 3);
      return {
        prompt: `Calcule (${a} × 10^${m}) ÷ (${b} × 10^${n}). Le résultat s’écrit ${a / b} × 10 puissance … : quel est l’exposant ?`,
        answer: num(m - n),
        traps: traps(r(m - n), [
          [m + n, 'Pour diviser, on soustrait les exposants : ' + `${m} − ${n} = ${m - n}.`],
          [m * n, 'On ne multiplie pas les exposants.'],
        ]),
        hint: 'Divise les premiers facteurs entre eux, puis soustrais les exposants.',
        steps: [
          `Divise les premiers facteurs : ${a} ÷ ${b} = ${a / b}.`,
          `Soustrais les exposants : ${m} − ${n} = ${m - n}.`,
          `Conclus : l’exposant est **${m - n}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      // Produit dont le premier facteur dépasse 10 : il faut réajuster l’exposant.
      const a = rng.pick([4, 6, 8]);
      const b = rng.pick([5, 7]);
      const m = rng.int(3, 6);
      const n = rng.int(2, 5);
      const mantissa = r(a * b, 10);
      return {
        prompt: `Calcule (${a} × 10^${m}) × (${b} × 10^${n}). Le résultat s’écrit ${fmt(mantissa)} × 10 puissance … : quel est l’exposant ?`,
        answer: num(m + n + 1),
        traps: traps(r(m + n + 1), [
          [m + n, `${a} × ${b} = ${a * b} ≥ 10 : décale la virgule et ajoute 1 à l’exposant.`],
        ]),
        hint: `Vérifie le produit des premiers facteurs : ${a} × ${b} = ${a * b}.`,
        steps: [
          `Multiplie les premiers facteurs : ${a} × ${b} = ${a * b} = ${fmt(mantissa)} × 10.`,
          `Additionne les exposants et ajoute 1 : ${m} + ${n} + 1 = ${m + n + 1}.`,
          `Conclus : l’exposant est **${m + n + 1}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      // Contexte : volume de gouttes d’eau.
      const a = rng.int(2, 5);
      const b = rng.int(2, 4);
      const res = a * b * 10;
      return {
        prompt: `Une goutte d’eau a un volume de ${a} × 10 puissance ${MINUS}2 mL. Quel est le volume de ${b} × 10^3 gouttes (en mL) ?`,
        answer: num(res, 'mL'),
        traps: traps(r(res), [
          [a * b, '10 puissance −2 × 10^3 = 10^1 : il reste un facteur 10.'],
          [a * b * 100, `Additionne les exposants : ${MINUS}2 + 3 = 1.`],
        ]),
        hint: 'Multiplie le volume d’une goutte par le nombre de gouttes.',
        steps: [
          `Multiplie les premiers facteurs : ${a} × ${b} = ${a * b}.`,
          `Additionne les exposants : ${MINUS}2 + 3 = 1.`,
          `Conclus : le volume total est **${res} mL**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 5) {
      // Contexte : chaîne de bactéries, longueur totale en notation scientifique.
      const a = rng.int(2, 9);
      const j = rng.int(1, 3);
      const n = 10 ** j;
      return {
        prompt: `Une bactérie mesure ${a} × 10 puissance ${MINUS}6 m. On aligne ${n} bactéries. La longueur totale s’écrit ${a} × 10 puissance … : quel est l’exposant ?`,
        answer: num(j - 6),
        traps: traps(r(j - 6), [
          [-6, `N’oublie pas les ${n} bactéries : ${n} = 10^${j}.`],
          [6 - j, 'Aligner plus de bactéries donne un exposant plus grand, pas plus petit.'],
        ]),
        hint: `Aligner ${n} bactéries multiplie la longueur par ${n} = 10^${j}.`,
        steps: [
          `Repère la longueur d’une bactérie : ${a} × 10 puissance ${MINUS}6 m.`,
          `Multiplie par ${n} = 10^${j} : additionne les exposants ${MINUS}6 + ${j}.`,
          `Conclus : l’exposant est **${sgn(j - 6)}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const a = rng.int(2, 4);
    const m = rng.int(2, 5);
    const b = rng.int(2, 3);
    const n = rng.int(1, 3);
    return {
      prompt: `Calcule (${a} × 10^${m}) × (${b} × 10^${n}). Le résultat s’écrit ${a * b} × 10 puissance … : quel est l’exposant ?`,
      answer: num(m + n),
      traps: traps(r(m + n), [[m * n, 'On additionne les exposants des puissances de 10.']]),
      hint: 'Multiplie les nombres devant, et additionne les exposants.',
      steps: [
        `Multiplie les premiers facteurs : ${a} × ${b} = ${a * b}.`,
        `Additionne les exposants : ${m} + ${n} = ${m + n}.`,
        `Conclus : l’exposant est **${m + n}**.`,
      ],
      targetSeconds: 25,
    };
  },
  { mental: true },
);

export const puissances = C(
  'm3-puissances',
  'nombres',
  'Puissances et notation scientifique',
  [exposantNegatif, quotientPuissances, notationScientifique, problemesPuissances],
  bossOf(
    [
      S(
        'm3-boss-puissances-lumiere',
        'Problème : la lumière du Soleil',
        'Résoudre des problèmes notamment en utilisant la notation scientifique',
        ['Durée = distance ÷ vitesse. La lumière va à environ 3 × 10^5 km/s ; le Soleil est à environ 1,5 × 10^8 km.'],
        () => {
          return {
            prompt:
              'La lumière parcourt environ 3 × 10^5 km par seconde. Le Soleil est à environ 1,5 × 10^8 km de la Terre. Combien de secondes met sa lumière pour nous parvenir ?',
            answer: num(500, 's'),
            traps: traps(r(500), [
              [50, 'Calcule bien les puissances : 10^8 ÷ 10^5 = 10^3.'],
              [r(45, 1), 'Il faut diviser, pas multiplier.'],
            ]),
            hint: 'Divise la distance par la vitesse.',
            steps: [
              '1,5 × 10^8 ÷ (3 × 10^5) = (1,5 ÷ 3) × 10^3 = 0,5 × 10^3.',
              '= **500 s** (un peu plus de 8 minutes).',
            ],
            targetSeconds: 60,
          };
        },
        { advice: 'calculatrice' },
      ),
      S(
        'm3-boss-puissances-cellules',
        'Problème : la taille d’une cellule',
        'Résoudre des problèmes notamment en utilisant la notation scientifique',
        ['1 µm = 10^(−6) m. Combien de cellules de 10 µm alignées sur 1 cm ? 10^(−2) ÷ 10^(−5) = 10^3.'],
        (rng) => {
          const size = rng.pick([10, 20, 50]);
          const count = 10000 / size;
          return {
            prompt: `Une cellule mesure environ ${size} µm (1 µm = 10 puissance ${MINUS}6 m). Combien de cellules peut-on aligner sur 1 cm ?`,
            answer: num(count),
            traps: traps(r(count), [
              [count * 10, '1 cm = 10 000 µm.'],
              [count / 10, '1 cm = 10 000 µm.'],
            ]),
            hint: 'Convertis 1 cm en µm : 1 cm = 10 000 µm.',
            steps: ['1 cm = 10 puissance −2 m = 10 000 µm.', `10 000 ÷ ${size} = **${count}** cellules.`],
            targetSeconds: 60,
          };
        },
        { advice: 'calculatrice' },
      ),
    ],
    [
      S(
        'm3-boss-puissances-piege',
        'Piège : 10^(−2) est-il négatif ?',
        'Définir les puissances d’exposant négatif d’un nombre',
        ['10 puissance −2 = 0,01 : un exposant négatif donne un nombre **positif** plus petit que 1.'],
        (rng) => ({
          prompt: '10 puissance −2 est-il un nombre négatif ?',
          ...choice(rng, 'Non, il vaut 0,01', [
            { label: 'Oui, il vaut −100', why: 'L’exposant négatif signifie « inverse » : {1/100}.' },
            { label: 'Oui, il vaut −20', why: '10 puissance −2 = {1/10^2}.' },
          ]),
          hint: '10 puissance −2 = {1/10^2}.',
          steps: ['10 puissance −2 = {1/100}.', '**Non, il vaut 0,01**, un nombre positif.'],
          targetSeconds: 15,
        }),
      ),
    ],
  ),
);
