import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import { lin } from './commun.ts';
import { sgn } from '../kit.ts';
import { N, sens } from './complements-outils.ts';

/**
 * Notions ajoutées par l’audit de la 3e (ma-3e-audit), domaine « fonctions » :
 * objectifs du programme du cycle 4 en vigueur absents des chapitres existants, en 5 niveaux.
 */

/** Droite y = a·x + b tracée sur un graphique cartésien. */
const line = (a: number, b: number, xLabel = 'x', yLabel = 'f(x)') => ({
  kind: 'chart' as const,
  xLabel,
  yLabel,
  points: [0, 1, 2, 3, 4].map((i) => ({ x: i, y: a * i + b })),
  line: true,
});

/* ——— Résoudre graphiquement équations et inéquations ——— */

const resoudreGraphique = N(
  'm3-resoudre-graphique',
  'Résoudre graphiquement équations et inéquations',
  'Résoudre graphiquement des équations et des inéquations linéaires',
  [
    'Résoudre f(x) = a sur un graphique, c’est lire l’**abscisse** des points où la courbe vaut a.',
    'Pour une inéquation, lis tous les x où la courbe dépasse la valeur demandée.',
  ],
  sens(
    'usage',
    'Tu lis des solutions d’équations directement sur un graphique.',
    'Résoudre graphiquement des équations et des inéquations linéaires',
  ),
  (rng, level) => {
    if (level === 1) {
      const a = rng.pick([1, 2, 3]);
      const x0 = rng.int(2, 4);
      const b = -a * x0;
      return {
        prompt: `Ce graphique représente f. Lis la solution de f(x) = 0 : l’abscisse où la droite coupe l’axe des abscisses. Choisis.`,
        figure: line(a, b),
        ...choice(rng, String(x0), [
          { label: sgn(-x0), why: 'Le point est de l’autre côté de zéro : vérifie le signe.' },
          { label: String(-b), why: `C’est ${-b}, l’ordonnée à l’origine, pas l’abscisse cherchée.` },
          { label: String(2 * x0), why: 'Relis le graphique au niveau y = 0.' },
        ]),
        hint: 'Cherche où la droite coupe l’axe horizontal.',
        steps: [
          'Repère l’axe des abscisses : c’est la droite y = 0.',
          'Trouve le point où la courbe le coupe.',
          `Lis son abscisse. Conclus : la solution est **x = ${x0}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 2) {
      const a = rng.pick([1, 2]);
      const x = rng.int(2, 6);
      const b = rng.int(-3, 3);
      const v = a * x + b;
      return {
        prompt: `Sur ce graphique de f, résous f(x) = ${v} : lis l’abscisse du point d’ordonnée ${v}. Choisis.`,
        figure: line(a, b),
        ...choice(rng, String(x), [
          { label: String(x + 1), why: `En x = ${x + 1}, f vaut ${a * (x + 1) + b}, pas ${v}.` },
          { label: String(x - 1), why: `En x = ${x - 1}, f vaut ${a * (x - 1) + b}, pas ${v}.` },
          { label: String(v), why: 'Ceci est la valeur de f, pas l’abscisse cherchée.' },
        ]),
        hint: `Trace la droite horizontale y = ${v} et lis le croisement.`,
        steps: [
          `Repère la hauteur y = ${v} sur l’axe vertical.`,
          'Suis la droite horizontale jusqu’à la courbe.',
          `Lis l’abscisse du point trouvé. Conclus : **x = ${x}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 3) {
      const a = rng.pick([1, 2, 3]);
      const x0 = rng.int(2, 5);
      const b = -a * x0;
      return {
        prompt: `Ce graphique représente f. Donne la solution de f(x) = 0 lue sur le graphique.`,
        figure: line(a, b),
        answer: num(x0),
        traps: traps(r(x0), [
          [r(b), 'C’est l’ordonnée à l’origine, pas l’abscisse du point sur l’axe.'],
          [r(-x0), 'Vérifie le signe : où la droite coupe-t-elle l’axe horizontal ?'],
        ]),
        hint: 'La solution de f(x) = 0 est sur l’axe des abscisses.',
        steps: [
          'Repère le point où la courbe coupe l’axe horizontal.',
          'Lis son abscisse.',
          `Conclus : la solution est **x = ${x0}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 4) {
      const a = rng.pick([1, 2]);
      const x0 = rng.int(2, 6);
      const b = rng.int(-4, 2);
      const v = a * x0 + b;
      return {
        prompt: `Sur ce graphique de f, résous f(x) ⩾ ${v}. Donne la plus petite valeur entière de x solution.`,
        figure: line(a, b),
        answer: num(x0),
        traps: traps(r(x0), [
          [r(v), 'Ceci est une valeur de f, pas de x.'],
          [r(x0 - 1), `En x = ${x0 - 1}, la courbe vaut ${a * (x0 - 1) + b}, sous ${v}.`],
        ]),
        hint: `Lis tous les points de la courbe au-dessus de la hauteur ${v}.`,
        steps: [
          `Repère la hauteur y = ${v} et la zone au-dessus.`,
          `Repère où la courbe passe au-dessus : à partir de x = ${x0}.`,
          `Conclus : la plus petite valeur entière est **x = ${x0}**.`,
        ],
        targetSeconds: 55,
      };
    }
    const tarif = rng.pick([2, 3, 4]);
    const base = rng.pick([5, 10, 15]);
    const n = rng.int(3, 8);
    const v = tarif * n + base;
    return {
      prompt: `Ce graphique donne le prix P(x) (en €) d’un abonnement selon le nombre x de séances. Résous P(x) = ${v}. Donne x.`,
      figure: line(tarif, base, 'séances', 'prix (€)'),
      answer: num(n),
      traps: traps(r(n), [
        [r(v), 'C’est le prix, pas le nombre de séances.'],
        [r(base), 'C’est le prix de base, pour x = 0.'],
      ]),
      hint: `Cherche le point de la droite à la hauteur ${v}.`,
      steps: [
        `Repère la hauteur prix = ${v} €.`,
        'Lis l’abscisse du point de la droite à cette hauteur.',
        `Vérifie : ${base} + ${tarif} × ${n} = ${v}. Conclus : **x = ${n}** séances.`,
      ],
      targetSeconds: 60,
    };
  },
);

/* ——— Les représentations d’une fonction ——— */

const representationsFonction = N(
  'm3-representations-fonction',
  'Les représentations d’une fonction',
  'Utiliser les différentes représentations d’une fonction',
  [
    'Une même fonction se représente par une formule, un tableau de valeurs ou une **courbe**.',
    'Passe de l’une à l’autre pour trouver une image ou un antécédent.',
  ],
  sens(
    'usage',
    'Une formule, un tableau, un graphique : trois façons de dire la même chose.',
    'Utiliser les différentes représentations d’une fonction',
  ),
  (rng, level) => {
    if (level === 1) {
      const REPR = [
        ['la formule', 'f(x) = 2x + 1'],
        ['le tableau de valeurs', 'x vaut 0, 1, 2 et f(x) vaut 1, 3, 5'],
        ['le graphique', 'une droite passant par (0 ; 1), (1 ; 3) et (2 ; 5)'],
        ['une image', 'f(4) = 9'],
      ] as const;
      const names = REPR.map((rep) => rep[0]);
      let shown = rng.shuffle(names);
      while (shown.every((k, i) => k === names[i])) shown = rng.shuffle(names);
      return {
        prompt: `Associe chaque exemple à sa représentation de la fonction f.`,
        answer: {
          kind: 'match',
          left: REPR.map((rep) => rep[1]),
          right: shown,
          pairs: REPR.map((rep) => shown.indexOf(rep[0])),
        },
        traps: [],
        hint: 'Cherche ce qui commence par « f(x) = », ce qui est un tableau, et ce qui est dessiné.',
        steps: [
          'Repère l’expression « f(x) = 2x + 1 » : c’est la formule.',
          'Repère les deux lignes de nombres : c’est le tableau de valeurs.',
          'Repère le calcul f(4) = 9 : c’est une image.',
          'Associe chaque exemple : **formule, tableau, graphique, image**.',
        ],
        targetSeconds: 40,
      };
    }
    if (level === 2) {
      const a = rng.pick([2, 3]);
      const b = rng.pick([1, 2]);
      return {
        prompt: `Ce tableau de valeurs peut venir de quelle formule ? Choisis.`,
        figure: {
          kind: 'table',
          header: true,
          rows: [
            ['x', '0', '1', '2', '3'],
            ['f(x)', String(b), String(a + b), String(2 * a + b), String(3 * a + b)],
          ],
        },
        ...choice(rng, `f(x) = ${lin(a, b)}`, [
          { label: `f(x) = ${lin(a, -b)}`, why: `Pour x = 0, le tableau donne ${b}, pas −${b}.` },
          { label: `f(x) = ${lin(b, a)}`, why: 'Vérifie avec x = 1 et x = 2.' },
          { label: `f(x) = ${lin(a, 0)}`, why: `Il manque la valeur de départ : f(0) = ${b}.` },
        ]),
        hint: 'Lis f(0) dans le tableau, puis le pas entre deux valeurs.',
        steps: [
          `Lis f(0) : ${b}.`,
          `Calcule le pas : de x = 0 à x = 1, f augmente de ${a}.`,
          `Conclus : la formule est **f(x) = ${lin(a, b)}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 3) {
      const a = rng.pick([2, 3, 4]);
      const b = rng.pick([-3, -2, 1, 2]);
      const x = rng.int(3, 9);
      const y = a * x + b;
      return {
        prompt: `f(x) = ${lin(a, b)}. Complète le tableau de valeurs : f(${x}) = ?`,
        answer: num(y),
        traps: traps(r(y), [
          [r(a * x - b), 'Le signe de b est inversé : relis la formule.'],
          [r(a * (x + b)), 'Calcule a × x d’abord : la parenthèse n’est pas dans la formule.'],
        ]),
        hint: 'Remplace x par le nombre demandé dans la formule.',
        steps: [
          `Remplace x par ${x} dans ${lin(a, b)}.`,
          `Calcule : ${a} × ${x} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${y}.`,
          `Conclus : **f(${x}) = ${y}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 4) {
      const a = rng.pick([2, 3]);
      const b = rng.pick([1, 2]);
      const x = rng.int(4, 9);
      const y = a * x + b;
      return {
        prompt: `Le graphique de f est une droite passant par (0 ; ${b}) et (2 ; ${2 * a + b}). f est linéaire. Donne f(${x}).`,
        figure: line(a, b),
        answer: num(y),
        traps: traps(r(y), [
          [r(2 * a + b), `C’est f(2), pas f(${x}).`],
          [r(b), 'C’est f(0).'],
          [r(a), 'C’est le coefficient directeur, pas l’image.'],
        ]),
        hint: 'Retrouve d’abord le coefficient de la droite sur le graphique.',
        steps: [
          `Calcule le coefficient : de (0 ; ${b}) à (2 ; ${2 * a + b}), f augmente de ${2 * a} pour 2.`,
          `Écris la formule : f(x) = ${lin(a, b)}.`,
          `Calcule f(${x}) : **${y}**.`,
        ],
        targetSeconds: 55,
      };
    }
    const tarif = rng.pick([3, 4, 5]);
    const n = rng.int(5, 12);
    return {
      prompt: `Le prix d’un club de sport est proportionnel au nombre de séances : le graphique est une droite passant par l’origine et par (4 ; ${4 * tarif}). Donne le prix de ${n} séances (en €).`,
      figure: {
        kind: 'chart',
        xLabel: 'séances',
        yLabel: 'prix (€)',
        points: [0, 1, 2, 3, 4].map((i) => ({ x: i, y: tarif * i })),
        line: true,
      },
      answer: num(tarif * n, '€'),
      traps: traps(r(tarif * n), [
        [r(4 * tarif), 'C’est le prix de 4 séances.'],
        [r(n), 'C’est le nombre de séances, pas le prix.'],
      ]),
      hint: 'Le coefficient de proportionnalité se lit sur le point (4 ; prix).',
      steps: [
        `Calcule le prix d’une séance : ${4 * tarif} ÷ 4 = ${tarif} €.`,
        `Multiplie par ${n} : ${tarif} × ${n} = ${tarif * n}.`,
        `Conclus : le prix est **${tarif * n} €**.`,
      ],
      targetSeconds: 60,
    };
  },
);

export const COMPLEMENTS_FONCTIONS = {
  fonctions: [resoudreGraphique, representationsFonction],
};
