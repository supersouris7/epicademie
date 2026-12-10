import { choice, num, traps, trueFalse } from '../../build.ts';
import { dec, fmt, r } from '../../rational.ts';
import { big, NAMES } from '../kit.ts';
import { N, sens } from './complements-outils.ts';

/**
 * Notions ajoutées par l’audit de la 3e (ma-3e-audit), domaine « proportionnalité » :
 * objectifs du programme du cycle 4 en vigueur absents des chapitres existants, en 5 niveaux.
 */

/* ——— Distance réelle et échelle ——— */

const echelleCarte = N(
  'm3-echelle-carte',
  'Distance réelle et échelle',
  'Calculer la distance réelle entre deux villes, connaissant la distance entre ces villes sur une carte routière dont l’échelle est connue (automatisme)',
  [
    'À l’**échelle** {1/n}, 1 cm sur la carte représente n cm dans la réalité.',
    'Convertis en km avant de conclure : 100 000 cm = 1 km.',
  ],
  sens(
    'usage',
    'Tu lis les distances sur une carte routière ou sur le plan d’une maquette.',
    'Calculer la distance réelle entre deux villes, connaissant la distance entre ces villes sur une carte routière dont l’échelle est connue',
  ),
  (rng, level) => {
    const kmFmt = (x: number) => `${fmt(dec(Math.round(x * 10), 1))} km`;
    if (level === 1) {
      const n = rng.pick([50000, 100000, 200000]);
      const km = n / 100000;
      return {
        prompt: `Sur une carte à l’échelle {1/${n}}, que représentent 1 cm dans la réalité ? Choisis la bonne distance.`,
        ...choice(rng, kmFmt(km), [
          { label: kmFmt(km * 10), why: 'Vérifie les zéros : 100 000 cm = 1 km.' },
          { label: kmFmt(km / 10), why: 'Vérifie les zéros : 100 000 cm = 1 km.' },
        ]),
        hint: 'Multiplie les cm par le nombre de l’échelle, puis convertis.',
        steps: [
          `Multiplie : 1 cm × ${big(n)} = ${big(n)} cm dans la réalité.`,
          `Convertis : ${big(n)} cm = ${kmFmt(km)}.`,
          `Conclus : 1 cm représente **${kmFmt(km)}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const n = rng.pick([50000, 100000, 250000]);
      const d = rng.int(2, 9);
      const km = (d * n) / 100000;
      return {
        prompt: `Sur une carte au 1/${n}, deux villes sont distantes de ${d} cm. Quelle distance réelle (en km) les sépare ? Choisis.`,
        ...choice(rng, kmFmt(km), [
          { label: kmFmt(km * 10), why: 'Vérifie la conversion : 100 000 cm = 1 km.' },
          { label: kmFmt(km / 10), why: 'Vérifie la conversion : 100 000 cm = 1 km.' },
          { label: `${d} km`, why: 'C’est la distance sur la carte, pas dans la réalité.' },
        ]),
        hint: 'Multiplie d’abord les cm par n, puis convertis en km.',
        steps: [
          `Multiplie : ${d} cm × ${big(n)} = ${big(d * n)} cm.`,
          `Convertis en km : ${big(d * n)} ÷ 100 000 = ${kmFmt(km)}.`,
          `Conclus : la distance réelle est **${kmFmt(km)}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 3) {
      const n = rng.pick([100000, 250000, 500000]);
      const d = rng.int(2, 9);
      const km = (d * n) / 100000;
      return {
        prompt: `Sur une carte au 1/${n}, ${rng.pick(NAMES)} mesure ${d} cm entre deux villes. Calcule la distance réelle (en km).`,
        answer: num(dec(Math.round(km * 10), 1), 'km'),
        traps: traps(dec(Math.round(km * 10), 1), [
          [r(d), 'C’est la longueur sur la carte, pas dans la réalité.'],
          [dec(Math.round(km * 1000), 2), 'Vérifie les zéros : 100 000 cm = 1 km.'],
        ]),
        hint: 'Distance réelle = distance sur la carte × n, puis conversion.',
        steps: [
          `Multiplie : ${d} × ${big(n)} = ${big(d * n)} cm.`,
          `Convertis : divise par 100 000 pour avoir des km.`,
          `Conclus : la distance réelle est **${kmFmt(km)}**.`,
        ],
        targetSeconds: 50,
      };
    }
    if (level === 4) {
      const n = rng.pick([25000, 50000, 100000]);
      const km = rng.int(2, 9);
      const cm = (km * 100000) / n;
      return {
        prompt: `Deux villes sont distantes de ${km} km dans la réalité. Sur une carte au 1/${n}, à combien de cm sont-elles ?`,
        answer: num(cm, 'cm'),
        traps: traps(r(cm), [
          [r(km), 'C’est la distance réelle : recalcule avec l’échelle.'],
          [dec(Math.round(cm * 5), 1), 'Vérifie : 1 cm sur la carte vaut n cm en vrai.'],
        ]),
        hint: 'Fais l’opération inverse : divise la distance réelle par n.',
        steps: [
          `Convertis : ${km} km = ${big(km * 100000)} cm.`,
          `Divise par ${big(n)} : ${big(km * 100000)} ÷ ${big(n)} = ${cm}.`,
          `Conclus : les villes sont à **${cm} cm** sur la carte.`,
        ],
        targetSeconds: 55,
      };
    }
    const d = rng.pick([3, 4, 5, 6, 8, 10, 12, 14]);
    const m = (d * 50) / 100;
    return {
      prompt: `Le plan d’une maison est à l’échelle {1/50}. Sur le plan, le salon mesure ${d} cm. Quelle est sa longueur réelle (en m) ?`,
      answer: num(dec(Math.round(m * 10), 1), 'm'),
      traps: traps(dec(Math.round(m * 10), 1), [
        [r(d * 50), 'C’est en cm : convertis en m en divisant par 100.'],
        [r(d * 5), 'À l’échelle {1/50}, on multiplie par 50, pas par 5.'],
      ]),
      hint: 'À l’échelle {1/50}, on multiplie par 50, puis on convertit.',
      steps: [
        `Multiplie : ${d} cm × 50 = ${d * 50} cm dans la réalité.`,
        `Convertis en m : ${d * 50} ÷ 100 = ${m}.`,
        `Conclus : le salon mesure **${m} m** de long.`,
      ],
      targetSeconds: 60,
    };
  },
);

/* ——— Graphique et théorème de Thalès ——— */

const thalesGraphique = N(
  'm3-thales-graphique',
  'Graphique et théorème de Thalès',
  'Relier la représentation graphique d’une situation de proportionnalité avec le théorème de Thalès',
  [
    'Dans une situation de proportionnalité, le graphique est une droite qui passe par l’origine.',
    'Le théorème de Thalès relie justement des longueurs proportionnelles.',
  ],
  sens(
    'usage',
    'Tu reconnais une proportionnalité rien qu’en regardant son graphique.',
    'Relier la représentation graphique d’une situation de proportionnalité avec le théorème de Thalès',
  ),
  (rng, level) => {
    if (level === 1) {
      const k = rng.pick([2, 3, 4, 5, 6, 7]);
      return {
        prompt: `Dans une configuration de Thalès, le graphique de AM en fonction de AB est une droite. Passe-t-elle par l’origine ?`,
        figure: {
          kind: 'chart',
          xLabel: 'AB',
          yLabel: 'AM',
          points: [0, 1, 2, 3].map((i) => ({ x: i, y: k * i })),
          line: true,
        },
        ...trueFalse(true, 'Quand AB = 0, AM = 0 aussi : la droite passe par l’origine.'),
        hint: 'Regarde le point où AB = 0.',
        steps: [
          'Regarde le point du graphique où AB = 0.',
          'Lis son ordonnée : AM vaut 0.',
          'Conclus : la droite passe par **l’origine**.',
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      return {
        prompt: `Un graphique est une droite. Quelle affirmation prouve que c’est une situation de proportionnalité ? Choisis.`,
        ...choice(rng, 'La droite passe par l’origine', [
          { label: 'La droite monte', why: 'Une droite qui monte peut ne pas passer par l’origine.' },
          { label: 'Les points sont alignés', why: 'Alignés, oui : mais la droite peut commencer ailleurs que zéro.' },
        ]),
        hint: 'Une proportionnalité envoie 0 sur 0.',
        steps: [
          'Essaie la valeur x = 0 sur le graphique.',
          'Vérifie la valeur f(0) : elle vaut 0.',
          'Conclus : c’est **une droite passant par l’origine**.',
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      const [ab, am] = rng.pick([
        [2, 3],
        [2, 5],
        [3, 6],
        [4, 10],
        [6, 9],
        [5, 2],
        [4, 6],
        [8, 12],
      ] as const);
      const k = am / ab;
      return {
        prompt: `Dans une configuration de Thalès, AM et AB sont proportionnelles. Le tableau donne des mesures. Donne le coefficient k tel que AM = k × AB.`,
        figure: {
          kind: 'table',
          header: true,
          rows: [
            ['AB (cm)', String(ab), String(2 * ab), String(3 * ab)],
            ['AM (cm)', String(am), String(2 * am), String(3 * am)],
          ],
        },
        answer: num(dec(Math.round(k * 10), 1)),
        traps: traps(dec(Math.round(k * 10), 1), [
          [r(ab), 'C’est une valeur de AB : k = AM ÷ AB.'],
          [r(am), 'C’est une valeur de AM, pas le coefficient.'],
        ]),
        hint: 'Le coefficient, c’est AM divisé par AB.',
        steps: [
          `Choisis une colonne du tableau : AB = ${ab}, AM = ${am}.`,
          `Divise : k = ${am} ÷ ${ab} = ${k}.`,
          `Vérifie avec une autre colonne. Conclus : **k = ${fmt(dec(Math.round(k * 10), 1))}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 4) {
      const k = rng.pick([0.5, 1, 1.5, 2.5, 3.5, 4.5]);
      return {
        prompt: `Ce graphique donne AM en fonction de AB dans une configuration de Thalès. Lis le coefficient de proportionnalité (ordonnée pour AB = 1).`,
        figure: {
          kind: 'chart',
          xLabel: 'AB',
          yLabel: 'AM',
          points: [0, 1, 2, 3, 4].map((i) => ({ x: i, y: k * i })),
          line: true,
        },
        answer: num(dec(Math.round(k * 10), 1)),
        traps: traps(dec(Math.round(k * 10), 1), [
          [dec(Math.round(2 * k * 10), 1), 'C’est l’ordonnée pour AB = 2.'],
          [dec(Math.round(3 * k * 10), 1), 'C’est l’ordonnée pour AB = 3.'],
        ]),
        hint: 'Lis la hauteur du point d’abscisse 1.',
        steps: [
          'Repère le point du graphique où AB = 1.',
          'Lis son ordonnée : AM = k.',
          `Conclus : **k = ${fmt(dec(Math.round(k * 10), 1))}**.`,
        ],
        targetSeconds: 50,
      };
    }
    const [AM, MB, MN] = rng.pick([
      [6, 4, 3],
      [8, 4, 2],
      [9, 6, 3],
      [6, 3, 2],
      [10, 5, 4],
      [8, 8, 4],
      [12, 6, 4],
    ] as const);
    const AB = AM + MB;
    const BC = (MN * AB) / AM;
    return {
      prompt: `Dans une configuration de Thalès (triangles emboîtés), les droites (MN) et (BC) sont parallèles. On a AM = ${AM} cm, MB = ${MB} cm et MN = ${MN} cm. Calcule BC (en cm).`,
      answer: num(BC, 'cm'),
      traps: traps(r(BC), [
        [r((MN * MB) / AM), 'On ne mélange pas les rapports : Thalès dit AM/AB = MN/BC.'],
        [r(AB), 'C’est AB, pas BC.'],
      ]),
      hint: 'Écris le rapport de Thalès, puis résous.',
      steps: [
        'Écris le rapport de Thalès : AM/AB = MN/BC.',
        `Calcule AB : ${AM} + ${MB} = ${AB} cm.`,
        `Résous : ${AM}/${AB} = ${MN}/BC, donc BC = ${MN} × ${AB} ÷ ${AM}. Conclus : **BC = ${BC} cm**.`,
      ],
      targetSeconds: 65,
    };
  },
);

export const COMPLEMENTS_PROPORTIONNALITE = {
  proportionnalite: [echelleCarte, thalesGraphique],
};
