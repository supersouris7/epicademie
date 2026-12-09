import { choice, num, traps } from '../../build.ts';
import { fmt, r } from '../../rational.ts';
import { bossOf } from '../kit.ts';
import { S, C } from './commun.ts';
import { SENS, notion } from './n02.ts';

// ——— Racine carrée ———

/** Surfaces carrées du niveau 3 : objet, unité d’aire et unité de longueur. */
const SURFACES = [
  { obj: 'Une photo carrée', area: 'cm^2', unit: 'cm' },
  { obj: 'Un tapis carré', area: 'm^2', unit: 'm' },
  { obj: 'Un terrain de jeu carré', area: 'm^2', unit: 'm' },
  { obj: 'Une dalle carrée', area: 'cm^2', unit: 'cm' },
  { obj: 'Un écran carré', area: 'cm^2', unit: 'cm' },
] as const;

/** Enclos carrés du niveau 5 : l’objet et la clôture à acheter. */
const ENCLOS = [
  { obj: 'Un potager carré', what: 'un grillage' },
  { obj: 'Un enclos à poules carré', what: 'une clôture' },
  { obj: 'Un bac à sable carré', what: 'une bordure en bois' },
] as const;

/** Petits carrés à ranger (niveau 5 de l’encadrement). */
const PIECES = ['dalles carrées', 'cartes à jouer', 'carreaux de mosaïque', 'pavés carrés'] as const;

const racineCarree = notion(
  'm4-racine-carree',
  'Racine carrée',
  'Comprendre et connaitre la définition de la racine carrée d’un nombre positif',
  [
    'La **racine carrée** de a, notée √a, est le nombre positif dont le carré vaut a : √49 = 7, car 7^2 = 49.',
    'Les **carrés parfaits** sont les carrés des entiers : 1, 4, 9, 16, 25, 36…',
    'Un carré d’aire 49 cm^2 a un côté de 7 cm.',
  ],
  [SENS.carreAire, SENS.racineDeux],
  (rng, level) => {
    if (level === 1) {
      const n = rng.int(2, 10);
      return {
        prompt: `Choisis la valeur de √${n * n}.`,
        ...choice(rng, String(n), [
          {
            label: fmt(r(n * n, 2)),
            why: `La racine carrée n’est pas la moitié : ${fmt(r(n * n, 2))}^2 n’est pas ${n * n}.`,
          },
          {
            label: String(n * n),
            why: `${n * n} est le nombre sous la racine : cherche celui qui, au carré, le donne.`,
          },
          { label: String(2 * n), why: `${2 * n}^2 = ${4 * n * n}, pas ${n * n}.` },
        ]),
        hint: `Cherche le nombre qui, multiplié par lui-même, donne ${n * n}.`,
        steps: [
          `Regarde le nombre sous la racine : ${n * n}.`,
          'Cherche un nombre qui, multiplié par lui-même, donne ce nombre. Essaie les carrés que tu connais.',
          `Conclus : ${n} × ${n} = ${n * n}, donc √${n * n} = **${n}**.`,
        ],
        targetSeconds: 12,
      };
    }
    if (level === 2) {
      const s = rng.int(4, 12);
      const offsets = rng.shuffle([-3, -2, -1, 1, 2, 3]).slice(0, 3);
      const wrong = offsets.map((o) => {
        const v = s * s + o;
        const lo = Math.floor(Math.sqrt(v));
        return {
          label: String(v),
          why: `${v} est entre ${lo}^2 = ${lo * lo} et ${lo + 1}^2 = ${(lo + 1) ** 2} : ce n’est pas un carré parfait.`,
        };
      });
      return {
        prompt: 'Choisis le nombre dont la racine carrée est un nombre entier.',
        ...choice(rng, String(s * s), wrong),
        hint: 'Cherche le nombre qui s’écrit comme un entier multiplié par lui-même.',
        steps: [
          `Écris les carrés parfaits proches des propositions : ${s - 1}^2 = ${(s - 1) ** 2}, ${s}^2 = ${s * s}, ${s + 1}^2 = ${(s + 1) ** 2}.`,
          'Compare chaque proposition à cette liste de carrés.',
          `Conclus : ${s} × ${s} = ${s * s}, donc la réponse est **${s * s}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const n = rng.int(4, 15);
      const c = rng.pick(SURFACES);
      return {
        prompt: `${c.obj} a une aire de ${n * n} ${c.area}. Quelle est la longueur de son côté ?`,
        answer: num(n, c.unit),
        traps: traps(r(n), [
          [r(n * n, 4), 'Ça, c’est l’aire divisée par 4. Le côté c vérifie c × c = aire.'],
          [r(n * n, 2), 'Le côté n’est pas la moitié de l’aire : il vérifie c × c = aire.'],
        ]),
        hint: 'Le côté multiplié par lui-même donne l’aire.',
        steps: [
          'Écris ce que tu cherches : côté × côté = aire.',
          `Cherche le nombre qui, multiplié par lui-même, donne ${n * n} : c’est √${n * n}.`,
          `Conclus : ${n} × ${n} = ${n * n}, le côté mesure **${n} ${c.unit}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      const variant = rng.int(0, 2);
      if (variant === 0) {
        const n = rng.int(3, 12);
        return {
          prompt: `Un nombre x vérifie √x = ${n}. Calcule x.`,
          answer: num(n * n),
          traps: traps(r(n * n), [
            [2 * n, `Ça, c’est le double de ${n}. Si √x = ${n}, alors ${n}^2 = x.`],
            [r(n, 2), `Ça, c’est la moitié de ${n}. Il faut élever ${n} au carré.`],
          ]),
          hint: 'La racine carrée de x est le nombre dont le carré vaut x.',
          steps: [
            `Rappelle-toi : √x = ${n} veut dire que ${n}^2 = x.`,
            `Calcule le carré de ${n} : ${n} × ${n}.`,
            `Conclus : x = **${n * n}**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (variant === 1) {
        const p = rng.int(2, 9);
        const q = rng.int(2, 9);
        return {
          prompt: `Calcule √${p * p} + √${q * q}.`,
          answer: num(p + q),
          traps: traps(r(p + q), [
            [p * p + q * q, 'Il faut calculer chaque racine : √a n’est pas a.'],
            [p * q, 'Les deux racines s’additionnent ici, elles ne se multiplient pas.'],
          ]),
          hint: 'Calcule chaque racine carrée séparément, puis additionne.',
          steps: [
            `Calcule la première racine : √${p * p} = ${p}.`,
            `Calcule la seconde racine : √${q * q} = ${q}.`,
            `Additionne : ${p} + ${q} = **${p + q}**.`,
          ],
          targetSeconds: 25,
        };
      }
      const a = rng.pick([2, 3, 5, 6, 7, 10, 11, 13, 15, 17, 19, 21]);
      return {
        prompt: `Calcule (√${a})^2.`,
        answer: num(a),
        traps: traps(r(a), [
          [a * a, `Ici, le carré annule la racine : (√${a})^2 = ${a}.`],
          [r(a, 2), 'Élever au carré n’est pas diviser par 2.'],
        ]),
        hint: 'Par définition, le carré de √a est a.',
        steps: [
          `Rappelle-toi : √${a} est le nombre positif dont le carré vaut ${a}.`,
          `Applique la définition : (√${a})^2 est ce carré.`,
          `Conclus : (√${a})^2 = **${a}**.`,
        ],
        targetSeconds: 25,
      };
    }
    const n = rng.int(4, 12);
    const price = rng.pick([3, 4, 5, 6, 8]);
    const c = rng.pick(ENCLOS);
    return {
      prompt: `${c.obj} a une aire de ${n * n} m^2. On entoure son bord avec ${c.what} à ${price} € le mètre. Quel est le prix à payer ?`,
      answer: num(4 * n * price, '€'),
      traps: traps(r(4 * n * price), [
        [n * price, 'Ça, c’est le prix d’un seul côté : le carré a quatre côtés.'],
        [4 * n, 'Ça, c’est la longueur à acheter : il reste à la multiplier par le prix du mètre.'],
      ]),
      hint: 'Trouve d’abord le côté, puis la longueur du bord.',
      steps: [
        `Calcule le côté : √${n * n} = ${n} m.`,
        `Calcule la longueur du bord : 4 × ${n} = ${4 * n} m.`,
        `Multiplie par le prix du mètre : ${4 * n} × ${price} = **${4 * n * price} €**.`,
      ],
      targetSeconds: 50,
    };
  },
  { mental: true },
);

const encadrerRacine = notion(
  'm4-encadrer-racine',
  'Encadrer une racine carrée',
  'Encadrer la racine carrée d’un entier par deux nombres entiers consécutifs',
  [
    'Pour encadrer √50, cherche deux **carrés parfaits** autour de 50 : 7^2 = 49 et 8^2 = 64.',
    'Comme 49 < 50 < 64, on a 7 < √50 < 8 : ce sont deux **entiers consécutifs**.',
  ],
  [SENS.irrationnels, SENS.carreAire],
  (rng, level) => {
    const lo = rng.int(level === 5 ? 4 : 2, level === 5 ? 12 : 11);
    const n = rng.int(lo * lo + 1, (lo + 1) * (lo + 1) - 1);
    const lowSquare = `${lo}^2 = ${lo * lo}`;
    const highSquare = `${lo + 1}^2 = ${(lo + 1) ** 2}`;
    if (level === 1) {
      return {
        prompt: `Choisis les deux entiers consécutifs entre lesquels se trouve √${n}.`,
        ...choice(rng, `${lo} et ${lo + 1}`, [
          { label: `${lo + 1} et ${lo + 2}`, why: `${lo + 1}^2 = ${(lo + 1) ** 2} est déjà plus grand que ${n}.` },
          { label: `${lo - 1} et ${lo}`, why: `${lo}^2 = ${lo * lo} est plus petit que ${n} : √${n} dépasse ${lo}.` },
        ]),
        hint: `Cherche les carrés parfaits juste en dessous et juste au-dessus de ${n}.`,
        steps: [
          `Cherche le plus grand carré parfait inférieur à ${n} : ${lowSquare}.`,
          `Cherche le plus petit carré parfait supérieur à ${n} : ${highSquare}.`,
          `Conclus : ${lo * lo} < ${n} < ${(lo + 1) ** 2}, donc √${n} est entre **${lo} et ${lo + 1}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      return {
        prompt: `Choisis l’encadrement juste de √${n}.`,
        ...choice(rng, `${lo} < √${n} < ${lo + 1}`, [
          {
            label: `${lo + 1} < √${n} < ${lo + 2}`,
            why: `${lo + 1}^2 = ${(lo + 1) ** 2} est déjà plus grand que ${n}.`,
          },
          { label: `${lo - 1} < √${n} < ${lo}`, why: `${lo}^2 = ${lo * lo} est plus petit que ${n}.` },
          {
            label: `${lo * lo} < √${n} < ${(lo + 1) ** 2}`,
            why: `${lo * lo} et ${(lo + 1) ** 2} encadrent ${n}, pas sa racine carrée.`,
          },
        ]),
        hint: `Encadre d’abord ${n} par deux carrés parfaits.`,
        steps: [
          `Encadre ${n} entre deux carrés parfaits : ${lo * lo} < ${n} < ${(lo + 1) ** 2}.`,
          `Prends la racine carrée de chaque nombre : √${lo * lo} = ${lo} et √${(lo + 1) ** 2} = ${lo + 1}.`,
          `Conclus : l’encadrement juste est **${lo} < √${n} < ${lo + 1}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const small = rng.next() < 0.5;
      return {
        prompt: `√${n} est compris entre deux entiers consécutifs. Quel est le plus ${small ? 'petit' : 'grand'} ?`,
        answer: num(small ? lo : lo + 1),
        traps: traps(r(small ? lo : lo + 1), [
          [small ? lo + 1 : lo, 'Relis la question : c’est l’autre entier de l’encadrement.'],
          [Math.floor(n / 2), 'La racine carrée n’est pas la moitié du nombre.'],
        ]),
        hint: `Cherche les carrés parfaits juste en dessous et juste au-dessus de ${n}.`,
        steps: [
          `Cherche un carré parfait juste en dessous de ${n} : ${lowSquare}.`,
          `Cherche un carré parfait juste au-dessus de ${n} : ${highSquare}.`,
          `Conclus : ${lo} < √${n} < ${lo + 1}, le plus ${small ? 'petit' : 'grand'} est **${small ? lo : lo + 1}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 4) {
      if (rng.next() < 0.5) {
        return {
          prompt: `Combien d’entiers n vérifient ${lo} < √n < ${lo + 1} ?`,
          answer: num(2 * lo),
          traps: traps(r(2 * lo), [
            [2 * lo + 1, 'Les bornes sont exclues : les carrés parfaits eux-mêmes ne comptent pas.'],
            [lo, 'Compte tous les entiers entre les deux carrés, pas seulement jusqu’à la racine.'],
          ]),
          hint: 'Écris d’abord l’encadrement de n lui-même, bornes exclues.',
          steps: [
            `Calcule les carrés : ${lo}^2 = ${lo * lo} et ${lo + 1}^2 = ${(lo + 1) ** 2}.`,
            `Écris l’encadrement de n : ${lo * lo} < n < ${(lo + 1) ** 2}.`,
            `Compte les entiers de ${lo * lo + 1} à ${(lo + 1) ** 2 - 1} : il y en a **${2 * lo}**.`,
          ],
          targetSeconds: 40,
        };
      }
      return {
        prompt: `Donne le plus petit entier supérieur à √${n}.`,
        answer: num(lo + 1),
        traps: traps(r(lo + 1), [
          [lo, `${lo} est plus petit que √${n} : cherche un entier plus grand.`],
          [lo + 2, `${lo + 1} suffit déjà : ${lo + 1}^2 = ${(lo + 1) ** 2} dépasse ${n}.`],
        ]),
        hint: `Encadre √${n} entre deux entiers consécutifs, puis choisis le bon.`,
        steps: [
          `Cherche le carré parfait juste en dessous de ${n} : ${lowSquare}.`,
          `Cherche le carré parfait juste au-dessus de ${n} : ${highSquare}.`,
          `Conclus : ${lo} < √${n} < ${lo + 1}, l’entier cherché est **${lo + 1}**.`,
        ],
        targetSeconds: 30,
      };
    }
    const piece = rng.pick(PIECES);
    const left = n - lo * lo;
    return {
      prompt: `On dispose de ${n} ${piece}. On forme le plus grand carré plein possible, sans rien couper. Combien en reste-t-il ?`,
      answer: num(left),
      traps: traps(r(left), [
        [(lo + 1) ** 2 - n, `Ça, c’est le nombre de ${piece} qui manqueraient pour un carré de côté ${lo + 1}.`],
        [lo, `${lo} est le nombre de ${piece} sur un côté, pas le nombre qui reste.`],
      ]),
      hint: 'Cherche d’abord le plus grand carré parfait qui ne dépasse pas le nombre de pièces.',
      steps: [
        `Cherche le plus grand carré parfait inférieur à ${n} : ${lowSquare}.`,
        `Vérifie : ${highSquare} dépasse ${n}, donc le côté est de ${lo} pièces.`,
        `Calcule ce qui reste : ${n} − ${lo * lo} = **${left}**.`,
      ],
      targetSeconds: 50,
    };
  },
  { mental: true },
);

export const racines = C(
  'm4-racines',
  'nombres',
  'Racine carrée',
  [racineCarree, encadrerRacine],
  bossOf(
    [
      S(
        'm4-boss-racines-jardin',
        'Problème : le potager carré',
        'Comprendre et connaitre la définition de la racine carrée d’un nombre positif',
        ['Côté d’un carré = √aire. Périmètre = 4 × côté.'],
        (rng) => {
          const c = rng.int(4, 15);
          return {
            prompt: `Un potager carré a une aire de ${c * c} m^2. Quelle longueur de clôture faut-il pour l’entourer ?`,
            answer: num(4 * c, 'm'),
            traps: traps(r(4 * c), [
              [c, 'Ça, c’est un seul côté.'],
              [4 * c * c, 'Trouve d’abord le côté avec la racine carrée.'],
            ]),
            hint: 'Trouve d’abord le côté : √aire.',
            steps: [`Côté = √${c * c} = ${c} m.`, `Clôture = 4 × ${c} = **${4 * c} m**.`],
            targetSeconds: 40,
          };
        },
      ),
      S(
        'm4-boss-racines-carrelage',
        'Problème : les dalles',
        'Encadrer la racine carrée d’un entier par deux nombres entiers consécutifs',
        ['Pour faire le plus grand carré possible avec n dalles, cherche le plus grand carré parfait ≤ n.'],
        (rng) => {
          const lo = rng.int(4, 12);
          const n = rng.int(lo * lo + 1, (lo + 1) ** 2 - 1);
          return {
            prompt: `Avec ${n} dalles carrées, on veut faire le plus grand carré possible (sans couper de dalle). Combien de dalles aura-t-il sur un côté ?`,
            answer: num(lo),
            traps: traps(r(lo), [
              [lo + 1, `Un carré de ${lo + 1} × ${lo + 1} demande ${(lo + 1) ** 2} dalles : trop.`],
            ]),
            hint: `Cherche le plus grand carré parfait qui ne dépasse pas ${n}.`,
            steps: [`${lo}^2 = ${lo * lo} ≤ ${n} < ${(lo + 1) ** 2}.`, `Le carré aura **${lo}** dalles par côté.`],
            targetSeconds: 45,
          };
        },
      ),
    ],
    [
      S(
        'm4-boss-racines-piege',
        'Piège : la racine d’une somme',
        'Comprendre et connaitre la définition de la racine carrée d’un nombre positif',
        ['√(9 + 16) = √25 = 5, et pas √9 + √16 = 7 !'],
        (rng) => {
          const [a, b, c] = rng.pick([
            [3, 4, 5],
            [6, 8, 10],
            [5, 12, 13],
            [8, 15, 17],
          ] as const);
          return {
            prompt: `Donne la valeur de √(${a * a} + ${b * b}).`,
            answer: num(c),
            traps: traps(r(c), [[a + b, `On ne peut pas « couper » la racine : calcule d’abord ${a * a} + ${b * b}.`]]),
            hint: 'Calcule d’abord ce qu’il y a sous la racine.',
            steps: [`${a * a} + ${b * b} = ${c * c}.`, `√${c * c} = **${c}**.`],
            targetSeconds: 25,
          };
        },
      ),
    ],
  ),
);
