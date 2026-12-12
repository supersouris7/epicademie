import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Advice, Level, QuestionDraft, Rich, Sens, Skill } from '../../types.ts';
import { bossOf } from '../kit.ts';
import { N, sens } from './complements-outils.ts';
import { S, C, tenth } from './commun.ts';

// ——— Parallélogrammes (lot ma-4e-n04) ———

/**
 * Notion reprise au lot ma-4e-n04 : identifiant conservé, 5 niveaux, version relevée (les énoncés
 * changent), un « sens » et la source du programme de 4e.
 */
const notion = (
  id: string,
  title: string,
  objective: string,
  memo: readonly Rich[],
  why: readonly Sens[],
  generate: (rng: Rng, level: Level) => QuestionDraft,
  advice?: Advice,
): Skill => ({ ...N(id, title, objective, memo, why, generate), version: 2, ...(advice ? { advice } : {}) });

/** Les quatre natures de quadrilatère et leurs propriétés sur les diagonales. */
interface Nature {
  readonly name: string;
  readonly accept: readonly [string, ...string[]];
  readonly rank: number;
  readonly equal: boolean;
  readonly perp: boolean;
  readonly facts: (a: number, b: number) => string;
}

const NATURES: readonly Nature[] = [
  {
    name: 'un parallélogramme',
    accept: ['parallélogramme', 'parallelogramme'],
    rank: 0,
    equal: false,
    perp: false,
    facts: (a, b) =>
      `se coupent en leur milieu, ont des longueurs différentes (${a} cm et ${b} cm), et ne sont pas perpendiculaires`,
  },
  {
    name: 'un rectangle',
    accept: ['rectangle'],
    rank: 1,
    equal: true,
    perp: false,
    facts: (a) => `se coupent en leur milieu, ont la même longueur (${a} cm), et ne sont pas perpendiculaires`,
  },
  {
    name: 'un losange',
    accept: ['losange'],
    rank: 1,
    equal: false,
    perp: true,
    facts: (a, b) =>
      `se coupent en leur milieu, ont des longueurs différentes (${a} cm et ${b} cm), et sont perpendiculaires`,
  },
  {
    name: 'un carré',
    accept: ['carré', 'carre'],
    rank: 2,
    equal: true,
    perp: true,
    facts: (a) => `se coupent en leur milieu, ont la même longueur (${a} cm), et sont perpendiculaires`,
  },
];

const diagonales = notion(
  'm4-diagonales',
  'Parallélogrammes particuliers et diagonales',
  'Reconnaitre un parallélogramme particulier à partir de ses propriétés caractéristiques, notamment à partir des propriétés de ses diagonales (automatisme)',
  [
    'Des **diagonales** qui ont le même milieu donnent un **parallélogramme**.',
    'Même longueur en plus : un **rectangle**. Perpendiculaires en plus : un **losange**, et les deux : un **carré**.',
  ],
  [
    sens(
      'usage',
      'Des diagonales de même longueur révèlent un rectangle, même sans équerre.',
      'Construire des rectangles sans équerre',
    ),
  ],
  (rng, level) => {
    const a = rng.int(6, 16);
    const b = a - rng.int(1, 4);
    if (level === 1) {
      return {
        prompt: `Les diagonales d’un quadrilatère se coupent en leur milieu, mesurent ${a} cm et ${b} cm. Choisis sa nature.`,
        ...choice(rng, 'un parallélogramme', [
          { label: 'un rectangle', why: 'Sans diagonales de même longueur, on ne peut pas le dire.' },
          { label: 'un losange', why: 'Sans diagonales perpendiculaires, on ne peut pas le dire.' },
        ]),
        hint: 'Le même milieu des diagonales suffit pour un parallélogramme.',
        steps: [
          'Observe : les diagonales ont le même milieu.',
          'Retiens : même milieu donne un parallélogramme.',
          'Conclus : c’est **un parallélogramme**.',
        ],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      const nat = rng.pick(NATURES);
      return {
        prompt: `Les diagonales d’un quadrilatère ${nat.facts(a, b)}. Choisis sa nature la plus précise.`,
        ...choice(
          rng,
          nat.name,
          NATURES.filter((n) => n.name !== nat.name).map((n) => ({
            label: n.name,
            why:
              n.rank < nat.rank
                ? `${n.name} est vrai ici, mais la nature est plus précise.`
                : `Il manque une propriété pour affirmer que c’est ${n.name}.`,
          })),
        ),
        hint: 'Même milieu : parallélogramme. Même longueur : rectangle. Perpendiculaires : losange.',
        steps: [
          'Repère les propriétés données sur les diagonales.',
          'Compare les longueurs, puis regarde si elles sont perpendiculaires.',
          `Conclus : c’est **${nat.name}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      const nat = rng.pick(NATURES);
      return {
        prompt: `ABCD est ${nat.name}. Choisis la bonne affirmation sur ses diagonales.`,
        ...choice(
          rng,
          `Elles ${nat.facts(a, b)}.`,
          NATURES.filter((n) => n.name !== nat.name).map((n) => ({
            label: `Elles ${n.facts(a, b)}.`,
            why: 'Revois les propriétés des diagonales de cette figure.',
          })),
        ),
        hint: 'Revois les propriétés des diagonales de chaque parallélogramme particulier.',
        steps: [
          `Repère la nature : ${nat.name}.`,
          'Retiens ses propriétés sur les diagonales.',
          `Conclus : **elles ${nat.facts(a, b)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    const nat = rng.pick(NATURES);
    const withArticle = nat.accept.flatMap((n) => [n, `un ${n}`, `le ${n}`]);
    const others = NATURES.filter((n) => n.name !== nat.name);
    const base = {
      answer: { kind: 'text' as const, accepted: withArticle },
      traps: others.map((n) => ({
        text: n.accept[0],
        why: `Pour ${n.name}, les diagonales ${n.equal ? 'ont la même longueur' : 'ont des longueurs différentes'} et ${
          n.perp ? 'sont perpendiculaires' : 'ne sont pas perpendiculaires'
        }.`,
      })),
      hint: 'Compare les longueurs des diagonales, puis l’angle entre elles.',
      steps: [
        'Repère les propriétés données sur les diagonales.',
        'Compare les longueurs, puis regarde si elles sont perpendiculaires.',
        `Écris la nature la plus précise : **${nat.accept[0]}**.`,
      ],
    };
    if (level === 4) {
      return {
        prompt: `Les diagonales d’un quadrilatère ${nat.facts(a, b)}. Écris sa nature la plus précise.`,
        ...base,
        targetSeconds: 40,
      };
    }
    const objet = rng.pick([
      'Un cadre de porte',
      'Un vitrail',
      'Une mosaïque',
      'Un cerf-volant',
      'Un panneau de signalisation',
    ]);
    return {
      prompt: `${objet} a la forme d’un quadrilatère dont les diagonales ${nat.facts(a, b)}. Écris sa nature.`,
      ...base,
      targetSeconds: 45,
    };
  },
);

const proprietesParallelogramme = notion(
  'm4-proprietes-parallelogramme',
  'Calculer dans un parallélogramme',
  'Reconnaitre un parallélogramme à l’aide de sa définition ou d’une propriété caractéristique grâce aux codages (automatisme)',
  [
    'Dans un **parallélogramme**, les côtés opposés ont la même longueur et les angles opposés sont égaux.',
    'Deux **angles consécutifs** font 180°.',
  ],
  [
    sens(
      'usage',
      'Dans un parallélogramme, un seul angle connu donne la mesure de tous les autres.',
      'Faire le lien avec les parallélogrammes, les angles',
    ),
  ],
  (rng, level) => {
    let alpha = rng.int(40, 140);
    if (alpha === 90) alpha = 95;
    if (level === 1 || level === 2) {
      const oppose = level === 1;
      const good = oppose ? alpha : 180 - alpha;
      const asked = oppose ? 'C' : 'B';
      const wrong = oppose
        ? [
            { label: `${180 - alpha}°`, why: 'A et C sont opposés : ils sont égaux.' },
            { label: '90°', why: 'Rien n’indique un angle droit ici.' },
          ]
        : [
            { label: `${alpha}°`, why: 'A et B sont consécutifs : leur somme vaut 180°.' },
            { label: '90°', why: 'Rien n’indique un angle droit ici.' },
            { label: `${360 - alpha}°`, why: 'La somme 360° concerne les quatre angles.' },
          ];
      return {
        prompt: `ABCD est un parallélogramme. L’angle A mesure ${alpha}°. Choisis la mesure de l’angle ${asked}.`,
        ...choice(rng, `${good}°`, wrong),
        hint: 'Opposés : égaux. Consécutifs : 180° ensemble.',
        steps: [
          `Repère les sommets A et ${asked} : ils sont ${oppose ? 'opposés' : 'consécutifs'}.`,
          `Retiens : ${oppose ? 'angles opposés égaux' : 'A + B = 180°'}.`,
          `Calcule : l’angle ${asked} mesure **${good}°**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const ask = rng.pick(['C', 'B'] as const);
      const v = ask === 'C' ? alpha : 180 - alpha;
      return {
        prompt: `ABCD est un parallélogramme et l’angle A mesure ${alpha}°. Calcule l’angle ${ask}.`,
        answer: num(v, '°'),
        traps: traps(r(v), [
          [
            ask === 'C' ? 180 - alpha : alpha,
            ask === 'C' ? 'A et C sont opposés : égaux.' : 'A et B sont consécutifs : 180° ensemble.',
          ],
          [360 - v, 'La somme 360° concerne les quatre angles.'],
        ]),
        hint: 'Opposés : égaux. Consécutifs : 180° ensemble.',
        steps: [
          `Repère les sommets A et ${ask} : ils sont ${ask === 'C' ? 'opposés' : 'consécutifs'}.`,
          `Calcule la mesure : ${ask === 'C' ? `angle C = angle A` : `angle B = 180° − angle A`}.`,
          `Écris : angle ${ask} = **${v}°**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      const kind = rng.pick(['cote', 'moitie', 'double'] as const);
      if (kind === 'cote') {
        const n = 2 * rng.int(3, 10);
        return {
          prompt: `ABCD est un parallélogramme. AB = ${n} cm. Calcule CD.`,
          answer: num(n, 'cm'),
          traps: traps(r(n), [
            [2 * n, 'Les côtés opposés ont la même longueur.'],
            [n / 2, 'Pas la moitié : la même longueur.'],
          ]),
          hint: 'Que dit-on des côtés opposés d’un parallélogramme ?',
          steps: [
            'Repère les côtés AB et CD : ils sont opposés.',
            'Retiens : côtés opposés de même longueur.',
            `Recopie la longueur : CD = **${n} cm**.`,
          ],
          targetSeconds: 30,
        };
      }
      const n = rng.int(3, 10);
      if (kind === 'moitie') {
        return {
          prompt: `ABCD est un parallélogramme de centre O. AC = ${2 * n} cm. Calcule AO.`,
          answer: num(n, 'cm'),
          traps: traps(r(n), [
            [2 * n, 'O est le milieu de [AC] : AO = AC ÷ 2.'],
            [r(n, 2), 'AC ÷ 2, pas ÷ 4.'],
          ]),
          hint: 'Les diagonales se coupent en leur milieu.',
          steps: [
            'Repère le centre O : milieu des deux diagonales.',
            `Calcule AO = ${2 * n} ÷ 2.`,
            `Écris : AO = **${n} cm**.`,
          ],
          targetSeconds: 30,
        };
      }
      return {
        prompt: `ABCD est un parallélogramme de centre O. BO = ${n} cm. Calcule BD.`,
        answer: num(2 * n, 'cm'),
        traps: traps(r(2 * n), [
          [n, 'BD = 2 × BO : le double.'],
          [4 * n, 'Pas 4 × BO : le double seulement.'],
        ]),
        hint: 'O est le milieu de [BD].',
        steps: ['Repère le centre O : milieu de [BD].', `Calcule BD = 2 × ${n}.`, `Écris : BD = **${2 * n} cm**.`],
        targetSeconds: 30,
      };
    }
    const [a, b, c] = rng.pick([
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
      [8, 15, 17],
      [9, 12, 15],
    ] as const);
    const objet = rng.pick(['Un carreau de faïence', 'Un cerf-volant', 'Un bijou']);
    return {
      prompt: `${objet} a la forme d’un losange de côté ${c} cm. Une diagonale mesure ${2 * a} cm. Calcule l’autre diagonale.`,
      answer: num(2 * b, 'cm'),
      traps: traps(r(2 * b), [
        [2 * a, 'L’autre diagonale n’est pas forcément égale à la première.'],
        [tenth(2 * Math.sqrt(c * c + a * a)), 'Dans le triangle rectangle formé, on soustrait les carrés.'],
      ]),
      hint: 'Les diagonales d’un losange forment 4 triangles rectangles.',
      steps: [
        `Repère les demi-diagonales : ${a} cm et x cm, à angle droit.`,
        `Calcule x^2 = ${c}^2 − ${a}^2 = ${b * b}.`,
        `Multiplie par 2 : l’autre diagonale = **${2 * b} cm**.`,
      ],
      targetSeconds: 60,
    };
  },
);

export const parallelogrammes = C(
  'm4-parallelogrammes',
  'geometrie',
  'Parallélogrammes',
  [diagonales, proprietesParallelogramme],
  bossOf(
    [
      S(
        'm4-boss-para-cerf-volant',
        'Problème : le cerf-volant losange',
        'Reconnaitre un parallélogramme particulier à partir de ses propriétés caractéristiques',
        ['Les diagonales d’un losange se coupent en leur milieu à angle droit : 4 triangles rectangles.'],
        (rng) => {
          const [a, b, c] = rng.pick([
            [3, 4, 5],
            [6, 8, 10],
            [5, 12, 13],
          ] as const);
          return {
            prompt: `Un cerf-volant a la forme d’un losange dont les diagonales mesurent ${2 * a} dm et ${2 * b} dm. Quelle est la longueur d’un côté ?`,
            answer: num(c, 'dm'),
            traps: traps(r(c), [[a + b, 'Utilise Pythagore dans un des 4 triangles rectangles.']]),
            hint: 'Les demi-diagonales et un côté forment un triangle rectangle.',
            steps: [
              `Demi-diagonales : ${a} dm et ${b} dm, à angle droit.`,
              `côté^2 = ${a * a} + ${b * b} = ${c * c} : côté = **${c} dm**.`,
            ],
            targetSeconds: 60,
          };
        },
        { advice: 'calculatrice' },
      ),
      S(
        'm4-boss-para-cadre',
        'Problème : le cadre bien d’équerre',
        'Construire des rectangles sans équerre',
        ['Un parallélogramme dont les diagonales ont la même longueur est un rectangle.'],
        (rng) => {
          const d1 = rng.int(80, 120);
          const same = rng.int(0, 1) === 1;
          const d2 = same ? d1 : d1 + rng.int(1, 4);
          return {
            prompt: `Un menuisier mesure les diagonales d’un cadre en forme de parallélogramme : ${d1} cm et ${d2} cm. Le cadre est-il rectangle ?`,
            ...choice(
              rng,
              same ? 'Oui' : 'Non',
              [
                {
                  label: same ? 'Non' : 'Oui',
                  why: 'Un parallélogramme est un rectangle exactement quand ses diagonales ont la même longueur.',
                },
              ],
              true,
            ),
            hint: 'Parallélogramme + diagonales de même longueur → ?',
            steps: [
              `Diagonales : ${d1} cm et ${d2} cm, ${same ? 'égales' : 'différentes'}.`,
              `**${same ? 'Oui' : 'Non'}**.`,
            ],
            targetSeconds: 25,
          };
        },
      ),
    ],
    [
      S(
        'm4-boss-para-piege',
        'Piège : le losange est-il un carré ?',
        'Reconnaitre un parallélogramme particulier à partir de ses propriétés caractéristiques',
        ['Un losange a 4 côtés égaux, mais ses angles ne sont pas forcément droits : ce n’est pas toujours un carré.'],
        (rng) => ({
          prompt: 'Un quadrilatère a 4 côtés de même longueur. Est-ce forcément un carré ?',
          ...choice(rng, 'Non, c’est un losange', [
            { label: 'Oui', why: 'Un losange « penché » a 4 côtés égaux sans angle droit.' },
          ]),
          hint: 'Pense à un losange « penché ».',
          steps: [
            '4 côtés égaux : c’est un losange.',
            'Il faut en plus un angle droit pour un carré : **non, c’est un losange**.',
          ],
          targetSeconds: 20,
        }),
      ),
    ],
  ),
);
