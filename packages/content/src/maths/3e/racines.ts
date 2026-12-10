import { choice, num, traps } from '../../build.ts';
import { fmt, r } from '../../rational.ts';
import { bossOf, MINUS, sgn } from '../kit.ts';
import { N2, sens } from './complements-outils.ts';
import { S, C, tenth } from './commun.ts';

// ——— Racine carrée : x² = a ———

/** Objets carrés du niveau 1 : objet, unité d’aire et unité de longueur. */
const SURFACES = [
  { obj: 'Une dalle carrée', area: 'cm^2', unit: 'cm' },
  { obj: 'Un écran carré', area: 'cm^2', unit: 'cm' },
  { obj: 'Un tapis carré', area: 'm^2', unit: 'm' },
  { obj: 'Une parcelle carrée', area: 'm^2', unit: 'm' },
  { obj: 'Un potager carré', area: 'm^2', unit: 'm' },
] as const;

/** Enclos carrés du niveau 5 : l’objet et la clôture à acheter. */
const ENCLOS = [
  { obj: 'Un potager carré', what: 'un grillage' },
  { obj: 'Un enclos à poules carré', what: 'une clôture' },
  { obj: 'Un bac à sable carré', what: 'une bordure en bois' },
  { obj: 'Une piscine carrée', what: 'une barrière de sécurité' },
] as const;

const equationCarre = N2(
  'm3-equation-carre',
  'Résoudre x² = a',
  'Résoudre analytiquement et graphiquement des équations de la forme x² = a',
  [
    'Si a > 0, l’équation x^2 = a admet deux **solutions** : √a et −√a.',
    'Si a = 0, une seule solution (0) ; si a < 0, aucune.',
  ],
  [
    sens(
      'usage',
      'Trouver un côté, une durée ou une vitesse à partir d’un carré, ça sert au brevet.',
      'Résoudre analytiquement et graphiquement des équations de la forme 𝑥2 = a.',
    ),
    sens(
      'histoire',
      'Avant les calculatrices, on extrayait les racines carrées à la main, étape par étape.',
      'Algorithmes d’extraction de racines carrées.',
    ),
  ],
  (rng, level) => {
    if (level === 1) {
      const s = rng.int(2, 12);
      return {
        prompt: `Quelle est la solution positive de x^2 = ${s * s} ?`,
        ...choice(rng, String(s), [
          {
            label: String(s * s),
            why: `${s * s} est le nombre sous la racine : cherche celui qui, au carré, le donne.`,
          },
          { label: String(2 * s), why: `${2 * s}^2 = ${4 * s * s}, pas ${s * s}.` },
        ]),
        hint: `Cherche le nombre qui, multiplié par lui-même, donne ${s * s}.`,
        steps: [
          `Regarde le nombre sous la racine : ${s * s}.`,
          `Cherche un nombre qui, multiplié par lui-même, donne ${s * s} : essaie les carrés que tu connais.`,
          `Conclus : ${s} × ${s} = ${s * s}, la solution positive est **${s}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const s = rng.int(2, 12);
      return {
        prompt: `Quelles sont les solutions de x^2 = ${s * s} ?`,
        ...choice(rng, `${s} et ${MINUS}${s}`, [
          {
            label: `${s} seulement`,
            why: `(${MINUS}${s})^2 = ${s * s} aussi : un nombre et son opposé ont le même carré.`,
          },
          {
            label: `${s * s} et ${MINUS}${s * s}`,
            why: `Cherche les nombres dont le carré vaut ${s * s}, pas ${s * s} lui-même.`,
          },
          { label: `${MINUS}${s} seulement`, why: `${s}^2 = ${s * s} aussi : les deux signes conviennent.` },
        ]),
        hint: 'Un nombre et son opposé ont le même carré.',
        steps: [
          `Cherche les nombres dont le carré vaut ${s * s}.`,
          `Vérifie : ${s}^2 = ${s * s} et (${MINUS}${s})^2 = ${s * s}.`,
          `Conclus : les solutions sont **${s} et ${MINUS}${s}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const a = rng.pick([-rng.int(1, 30), 0, rng.int(1, 12) ** 2]);
      const n = a > 0 ? 2 : a === 0 ? 1 : 0;
      return {
        prompt: `Combien de solutions a l’équation x^2 = ${sgn(a)} ?`,
        answer: num(n),
        traps: traps(r(n), [
          [
            a > 0 ? 1 : a === 0 ? 2 : 1,
            a > 0
              ? `${Math.sqrt(a)} et ${MINUS}${Math.sqrt(a)} conviennent tous les deux.`
              : a === 0
                ? 'Seul 0 a pour carré 0.'
                : 'Un carré n’est jamais négatif.',
          ],
        ]),
        hint: 'Un carré est toujours positif ou nul.',
        steps: [
          `Regarde le signe de ${sgn(a)}.`,
          a > 0
            ? `Cherche les deux nombres dont le carré vaut ${a}.`
            : a === 0
              ? 'Cherche le seul nombre dont le carré vaut 0.'
              : 'Rappelle-toi : un carré est toujours positif ou nul.',
          `Conclus : il y a **${n}** solution${n > 1 ? 's' : ''}.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      const s = rng.int(2, 12);
      return {
        prompt: `Donne la solution négative de x^2 = ${s * s}.`,
        answer: num(-s),
        traps: traps(r(-s), [
          [s, 'C’est la solution positive.'],
          [-(s * s), 'La solution est la racine carrée, avec un signe −.'],
        ]),
        hint: `Quels nombres ont pour carré ${s * s} ?`,
        steps: [
          `Cherche les deux nombres dont le carré vaut ${s * s}.`,
          `Vérifie : ${s}^2 = ${s * s} et (${MINUS}${s})^2 = ${s * s}.`,
          `Conclus : la solution négative est **${MINUS}${s}**.`,
        ],
        targetSeconds: 20,
      };
    }
    const b = rng.int(2, 9);
    const s = rng.int(2, 12);
    const sol1 = s - b;
    const sol2 = -(s + b);
    return {
      prompt: `Quelles sont les solutions de (x + ${b})^2 = ${s * s} ?`,
      ...choice(rng, `${sgn(sol1)} et ${sgn(sol2)}`, [
        {
          label: `${s} et ${MINUS}${s}`,
          why: `Ce sont les solutions de x^2 = ${s * s} : ici, il faut d’abord enlever le + ${b}.`,
        },
        {
          label: `${sgn(s + b)} et ${sgn(b - s)}`,
          why: `x + ${b} = ${s} donne x = ${s} − ${b} : le ${b} change de côté avec le signe opposé.`,
        },
        { label: `${sgn(sol1)} seulement`, why: `x + ${b} peut valoir ${s} ou ${MINUS}${s} : il y a deux solutions.` },
      ]),
      hint: `Pose x + ${b} = ${s} ou x + ${b} = ${MINUS}${s}, puis isole x.`,
      steps: [
        `Pose x + ${b} = ±${s}, car le carré de x + ${b} vaut ${s * s}.`,
        `Soustrais ${b} des deux côtés : x = ${s} − ${b} = ${sgn(sol1)} et x = ${MINUS}${s} − ${b} = ${sgn(sol2)}.`,
        `Conclus : les solutions sont **${sgn(sol1)} et ${sgn(sol2)}**.`,
      ],
      targetSeconds: 45,
    };
  },
  { mental: true },
);

const problemesRacine = N2(
  'm3-problemes-racine',
  'Problèmes avec la racine carrée',
  'Résoudre des problèmes utilisant la racine carrée',
  [
    'Le côté d’un carré se calcule avec la **racine carrée** de son aire : côté = √aire.',
    'Un carré d’aire 50 m^2 a un côté de √50 ≈ 7,1 m.',
  ],
  [
    sens(
      'usage',
      'La racine carrée donne le côté d’un carré dont on connaît l’aire : écran, tapis, potager.',
      'Résoudre des problèmes utilisant la racine carrée.',
    ),
    sens(
      'savais-tu',
      'Les paraboles servent à capter les chaînes de télévision par satellite.',
      'Lien avec les paraboles pour capter les chaines de télévision.',
    ),
  ],
  (rng, level) => {
    if (level === 1) {
      const n = rng.int(3, 12);
      const c = rng.pick(SURFACES);
      return {
        prompt: `${c.obj} a une aire de ${n * n} ${c.area}. Choisis la longueur de son côté.`,
        ...choice(rng, `${n} ${c.unit}`, [
          { label: `${n * n} ${c.unit}`, why: `C’est l’aire, pas le côté : côté × côté = aire.` },
          { label: `${2 * n} ${c.unit}`, why: `${2 * n} × ${2 * n} = ${4 * n * n}, pas ${n * n}.` },
        ]),
        hint: 'Le côté multiplié par lui-même donne l’aire.',
        steps: [
          `Écris ce que tu cherches : côté × côté = ${n * n} ${c.area}.`,
          `Cherche le nombre qui, multiplié par lui-même, donne ${n * n}.`,
          `Conclus : le côté mesure **${n} ${c.unit}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      let a = rng.int(10, 200);
      while (Number.isInteger(Math.sqrt(a))) a++;
      const c = Math.sqrt(a);
      const v = tenth(c);
      return {
        prompt: `Une parcelle carrée a une aire de ${a} m^2. Choisis la longueur de son côté, arrondie au dixième.`,
        ...choice(rng, `${fmt(v)} m`, [
          { label: `${fmt(r(a, 2))} m`, why: 'Le côté n’est pas la moitié de l’aire : côté × côté = aire.' },
          { label: `${fmt(r(a, 4))} m`, why: 'Ce n’est pas le quart de l’aire : prends la racine carrée.' },
          { label: `${a} m`, why: `C’est l’aire ${a} m^2, pas le côté : prends la racine carrée.` },
        ]),
        hint: 'Côté = √aire, arrondi au dixième.',
        steps: [
          `Écris : côté × côté = ${a}, donc côté = √${a}.`,
          `Calcule √${a} à la calculatrice.`,
          `Arrondis au dixième et conclus : le côté mesure environ **${fmt(v)} m**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      let a = rng.int(10, 200);
      while (Number.isInteger(Math.sqrt(a))) a++;
      const c = Math.sqrt(a);
      return {
        prompt: `Une parcelle carrée a une aire de ${a} m^2. Quelle est la longueur de son côté, arrondie au dixième ?`,
        answer: { ...num(tenth(c), 'm'), round: 1 },
        traps: traps(tenth(c), [
          [r(a, 4), 'Ce n’est pas le quart de l’aire : côté × côté = aire.'],
          [r(a, 2), 'Côté × côté = aire : prends la racine carrée.'],
        ]),
        hint: 'Côté = √aire.',
        steps: [
          `Écris : côté × côté = ${a}, donc côté = √${a}.`,
          `Calcule √${a} à la calculatrice.`,
          `Arrondis au dixième et conclus : ≈ **${fmt(tenth(c))} m**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      const c = rng.int(3, 12);
      const d = Math.SQRT2 * c;
      return {
        prompt: `Un carré a un côté de ${c} cm. Quelle est la longueur de sa diagonale, arrondie au dixième ?`,
        answer: { ...num(tenth(d), 'cm'), round: 1 },
        traps: traps(tenth(d), [
          [r(2 * c), 'La diagonale n’est pas le double du côté : utilise Pythagore.'],
          [r(c * c), 'C’est l’aire du carré, pas la diagonale.'],
        ]),
        hint: 'Dans un carré, diagonale² = côté² + côté².',
        steps: [
          `Applique Pythagore dans le triangle formé par la diagonale : diagonale^2 = ${c}^2 + ${c}^2.`,
          `Calcule : ${c}^2 + ${c}^2 = ${2 * c * c}, donc diagonale = √${2 * c * c}.`,
          `Arrondis au dixième et conclus : ≈ **${fmt(tenth(d))} cm**.`,
        ],
        targetSeconds: 40,
      };
    }
    const n = rng.int(4, 12);
    const price = rng.pick([3, 5, 6, 7, 8]);
    const c = rng.pick(ENCLOS);
    return {
      prompt: `${c.obj} a une aire de ${n * n} m^2. On entoure son bord avec ${c.what} à ${price} € le mètre. Quel est le prix à payer ?`,
      answer: num(4 * n * price, '€'),
      traps: traps(r(4 * n * price), [
        [n * price, 'Ça, c’est le prix d’un seul côté : le carré a quatre côtés.'],
        [4 * n, 'Ça, c’est la longueur à acheter : multiplie par le prix du mètre.'],
      ]),
      hint: 'Trouve d’abord le côté, puis la longueur du bord.',
      steps: [
        `Calcule le côté : √${n * n} = ${n} m.`,
        `Calcule la longueur du bord : 4 × ${n} = ${4 * n} m.`,
        `Multiplie par le prix du mètre et conclus : **${4 * n * price} €**.`,
      ],
      targetSeconds: 50,
    };
  },
  { advice: 'calculatrice' },
);

export const racines = C(
  'm3-racines',
  'nombres',
  'Racine carrée et équations x² = a',
  [equationCarre, problemesRacine],
  bossOf(
    [
      S(
        'm3-boss-racines-chute',
        'Problème : la chute d’un objet',
        'Résoudre des problèmes utilisant la racine carrée',
        ['Un objet lâché parcourt environ 5 × t^2 mètres en t secondes. Pour 45 m : t^2 = 9, t = 3 s.'],
        (rng) => {
          const t = rng.int(2, 6);
          const h = 5 * t * t;
          return {
            prompt: `Un caillou lâché d’une hauteur h (en m) met t secondes à tomber, avec h ≈ 5 × t^2. Du haut d’une falaise de ${h} m, combien de secondes met-il ?`,
            answer: num(t, 's'),
            traps: traps(r(t), [
              [r(h, 5), `${h} ÷ 5 = ${h / 5}, c’est t^2 : il reste à prendre la racine.`],
              [r(h, 10), 't^2 = h ÷ 5, puis racine carrée.'],
            ]),
            hint: `t^2 = ${h} ÷ 5.`,
            steps: [`t^2 = ${h} ÷ 5 = ${t * t}.`, `t = √${t * t} = **${t} s**.`],
            targetSeconds: 50,
          };
        },
      ),
      S(
        'm3-boss-racines-tapis',
        'Problème : agrandir un tapis',
        'Résoudre des problèmes utilisant la racine carrée',
        ['Pour doubler l’aire d’un carré, son côté est multiplié par √2 ≈ 1,41.'],
        (rng) => {
          const c = rng.int(2, 9);
          const area = 2 * c * c;
          const side = Math.sqrt(area);
          return {
            prompt: `Un tapis carré de ${c} m de côté. On en veut un autre, carré, d’aire double. Quel sera son côté, arrondi au dixième ?`,
            answer: { ...num(tenth(side), 'm'), round: 1 },
            traps: traps(tenth(side), [[2 * c, 'Doubler le côté multiplie l’aire par 4.']]),
            hint: `Aire voulue : 2 × ${c}^2. Puis côté = √aire.`,
            steps: [`Aire voulue : 2 × ${c * c} = ${area} m^2.`, `Côté = √${area} ≈ **${fmt(tenth(side))} m**.`],
            targetSeconds: 60,
          };
        },
        { advice: 'calculatrice' },
      ),
    ],
    [
      S(
        'm3-boss-racines-piege',
        'Piège : une seule solution ?',
        'Résoudre analytiquement et graphiquement des équations de la forme x² = a',
        ['x^2 = 25 a deux solutions : 5 et −5. Ne pas oublier la négative !'],
        (rng) => {
          const s = rng.int(2, 12);
          return {
            prompt: `Quelles sont les solutions de x^2 = ${s * s} ?`,
            ...choice(rng, `${s} et ${MINUS}${s}`, [
              { label: `${s} seulement`, why: `(${MINUS}${s})^2 = ${s * s} aussi.` },
              { label: `${s * s} et ${MINUS}${s * s}`, why: `Cherche les nombres dont le carré vaut ${s * s}.` },
            ]),
            hint: 'Un nombre et son opposé ont le même carré.',
            steps: [`${s}^2 = ${s * s} et (${MINUS}${s})^2 = ${s * s}.`, `Solutions : **${s} et ${MINUS}${s}**.`],
            targetSeconds: 20,
          };
        },
      ),
    ],
  ),
);
