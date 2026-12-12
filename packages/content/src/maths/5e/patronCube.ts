import { choice, num, traps } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft } from '../../types.ts';
import { r } from '../../rational.ts';
import { GEOMETRIE } from '../sens-faits.ts';
import { hasBlock, hasLine5, isCubeNet, NETS, NOT_NETS, size, spin, type Cells } from './patronsOutils.ts';
import { skill } from './relatifsOutils.ts';

/* ——— Patron d'un cube ——— */

type Kind = 'patron' | 'bloc' | 'ligne' | 'autre' | 'moins' | 'plus';

/** Nature d'un dessin : patron, ou la raison simple qui l'en empêche. */
function kindOf(cells: Cells): Kind {
  if (cells.length < 6) return 'moins';
  if (cells.length > 6) return 'plus';
  if (isCubeNet(cells)) return 'patron';
  if (hasBlock(cells)) return 'bloc';
  if (hasLine5(cells)) return 'ligne';
  return 'autre';
}

const POOLS: Readonly<Record<'patron' | 'bloc' | 'ligne' | 'autre', readonly Cells[]>> = {
  patron: NETS,
  bloc: NOT_NETS.filter((c) => kindOf(c) === 'bloc'),
  ligne: NOT_NETS.filter((c) => kindOf(c) === 'ligne'),
  autre: NOT_NETS.filter((c) => kindOf(c) === 'autre'),
};

/** Dessin d'un type donné ; 5 carrés = un carré enlevé au bout d'un patron, 7 = un carré ajouté. */
function draw(rng: Rng, kind: Kind): Cells {
  if (kind === 'moins' || kind === 'plus') {
    const net = spin(rng, rng.pick(NETS));
    if (kind === 'moins') {
      const leaves = net.filter(
        ([x, y]) => net.filter(([a, b]) => Math.abs(a - x) + Math.abs(b - y) === 1).length === 1,
      );
      const gone = rng.pick(leaves);
      return net.filter((c) => c !== gone);
    }
    const free = net
      .flatMap(([x, y]): [number, number][] => [
        [x + 1, y],
        [x - 1, y],
        [x, y + 1],
        [x, y - 1],
      ])
      .filter(([x, y]) => x >= 0 && y >= 0 && !net.some(([a, b]) => a === x && b === y));
    return [...net, rng.pick(free)];
  }
  return spin(rng, rng.pick(POOLS[kind]));
}

const WHY: Readonly<Record<Kind, string>> = {
  patron: 'En pliant, chaque carré recouvre une face différente : c’est un patron.',
  bloc: 'Un bloc de 4 carrés (2 × 2) ne se plie pas en cube : deux carrés se recouvrent.',
  ligne: 'Cinq carrés alignés font plus que le tour du cube : le 5e recouvre le 1er.',
  autre: 'Au pliage, deux carrés arrivent sur la même face : ce n’est pas un patron.',
  moins: 'Un cube a 6 faces : avec moins de 6 carrés, une face reste ouverte.',
  plus: 'Un cube a 6 faces : avec plus de 6 carrés, deux carrés se recouvrent.',
};

const FOLD = [
  'Choisis un carré comme fond, puis relève les autres autour de lui.',
  'Compte les faces recouvertes : chaque carré doit tomber sur une face différente.',
] as const;

function reasonSteps(kind: Kind, count: number): string[] {
  const result =
    kind === 'patron'
      ? 'Conclus : les 6 faces sont fermées, **c’est un patron de cube**.'
      : 'Conclus : ce n’est **pas un patron de cube**.';
  if (kind === 'moins' || kind === 'plus')
    return [
      `Compte les carrés du dessin : il y en a ${count}.`,
      'Rappelle-toi qu’un cube a 6 faces carrées : il faut 6 carrés.',
      `${count < 6 ? 'Il en manque' : 'Il y en a trop'}. ${result}`,
    ];
  if (kind === 'patron') return [FOLD[0], FOLD[1], result];
  if (kind === 'bloc')
    return [
      'Repère les 4 carrés qui forment un grand carré (2 × 2).',
      'Relève-les en pensée : deux carrés tombent au même endroit.',
      result,
    ];
  if (kind === 'ligne')
    return [
      'Repère la rangée de carrés alignés : compte-les.',
      'Imagine la rangée enroulée autour du cube : le 5e carré recouvre le 1er.',
      result,
    ];
  return [FOLD[0], 'Relève les carrés un par un : deux d’entre eux arrivent sur la même face.', result];
}

const OPTION = {
  patron: 'Oui, c’est un patron de cube.',
  bloc: 'Non, car il y a un bloc de 4 carrés (2 × 2).',
  ligne: 'Non, car 5 carrés (ou plus) sont alignés.',
  autre: 'Non : ni bloc 2 × 2 ni 5 alignés, mais deux carrés se recouvrent.',
  moins: 'Non, car il manque des carrés.',
  plus: 'Non, car il y a trop de carrés.',
} as const;

const figure = (cells: Cells) => ({
  kind: 'pattern' as const,
  steps: [cells.map(([x, y]) => [x, y] as [number, number])],
});

function reconnaitre(rng: Rng, level: 1 | 2): QuestionDraft {
  const kinds: readonly Kind[] =
    level === 1 ? ['patron', 'patron', 'moins', 'plus'] : ['patron', 'patron', 'bloc', 'ligne', 'autre'];
  const kind = rng.pick(kinds);
  const cells = draw(rng, kind);
  const shown: readonly Kind[] = level === 1 ? ['patron', 'moins', 'plus'] : ['patron', 'bloc', 'ligne', 'autre'];
  return {
    prompt:
      level === 1
        ? 'Choisis la bonne réponse : ce dessin est-il un patron de cube ?'
        : 'Choisis l’affirmation exacte sur ce dessin : est-ce un patron de cube ?',
    figure: figure(cells),
    ...choice(
      rng,
      OPTION[kind],
      shown.filter((k) => k !== kind).map((k) => ({ label: OPTION[k], why: WHY[kind] })),
    ),
    hint: 'Choisis un carré comme fond du cube et imagine qu’on relève les autres autour : tout se ferme-t-il sans chevauchement ?',
    steps: reasonSteps(kind, cells.length),
    targetSeconds: level === 1 ? 20 : 30,
  };
}

function completer(rng: Rng): QuestionDraft {
  const kind = rng.pick<Kind>(['patron', 'patron', 'bloc', 'ligne', 'autre', 'moins', 'plus']);
  const cells = draw(rng, kind);
  const yes = kind === 'patron';
  return {
    prompt: 'Complète la phrase sur ce dessin.',
    figure: figure(cells),
    answer: {
      kind: 'cloze',
      parts: ['Ce dessin compte ', ' carrés. ', ' patron de cube.'],
      blanks: [
        { mode: 'text', accepted: [String(cells.length)] },
        { mode: 'list', options: ['C’est un', 'Ce n’est pas un'], correct: yes ? 0 : 1 },
      ],
    },
    traps: [],
    hint: 'Compte les carrés, puis imagine le pliage autour d’un carré posé à plat.',
    steps: reasonSteps(kind, cells.length),
    targetSeconds: 35,
  };
}

function arete(rng: Rng): QuestionDraft {
  const cells = spin(rng, rng.pick(NETS));
  const { cols, rows } = size(cells);
  const a = rng.int(2, 9);
  const width = a * cols;
  const height = a * rows;
  return {
    prompt: `Ce patron d’un cube mesure ${width} cm de large et ${height} cm de haut. Écris l’arête du cube, en cm.`,
    figure: figure(cells),
    answer: num(a, 'cm'),
    traps: traps(r(a), [
      [r(width, rows), 'Tu as divisé la largeur par le nombre de lignes : divise-la par le nombre de colonnes.'],
      [r(height, cols), 'Tu as divisé la hauteur par le nombre de colonnes : divise-la par le nombre de lignes.'],
      [r(width, 6), 'Le patron compte 6 carrés, mais ils ne sont pas tous alignés sur une même rangée.'],
    ]),
    hint: 'Compte les carrés sur une rangée horizontale, de gauche à droite : combien de côtés de carré dans la largeur ?',
    steps: [
      `Compte les colonnes de carrés : il y en a ${cols}, donc ${cols} côtés dans la largeur.`,
      `Divise la largeur par ce nombre : ${width} ÷ ${cols}.`,
      `Vérifie avec la hauteur : ${rows} côtés × l’arête doit donner ${height} cm.`,
      `Écris l’arête du cube : **${a} cm**.`,
    ],
    targetSeconds: 45,
  };
}

const OBJECTS = [
  'Pour fabriquer un dé géant, on découpe ce patron dans du carton.',
  'Pour fabriquer une boîte cadeau cubique, on découpe ce patron dans du papier épais.',
  'Pour fabriquer un cube de rangement, on découpe ce patron dans une plaque de mousse.',
] as const;

function aireCarton(rng: Rng): QuestionDraft {
  const cells = spin(rng, rng.pick(NETS));
  const a = rng.int(2, 12);
  const total = 6 * a * a;
  return {
    prompt: `${rng.pick(OBJECTS)} L’arête du cube mesure ${a} cm. Calcule l’aire du patron, en cm^2.`,
    figure: figure(cells),
    answer: num(total, 'cm^2'),
    traps: traps(r(total), [
      [a * a, 'Un carré a pour aire a × a, mais le patron en compte 6.'],
      [a ** 3, 'a × a × a est un volume, pas une aire.'],
      [4 * a * a, 'Le patron compte 6 carrés, pas 4 : il y a aussi le dessus et le dessous.'],
    ]),
    hint: 'Compte les carrés du patron : chacun est une face du cube.',
    steps: [
      'Compte les carrés du patron : il y en a 6, un par face.',
      `Calcule l’aire d’une face : ${a} × ${a} = ${a * a} cm^2.`,
      `Multiplie par 6 : 6 × ${a * a}.`,
      `Écris l’aire du patron : **${total} cm^2**.`,
    ],
    targetSeconds: 50,
  };
}

export const patronCube = skill(
  'm5-patron-cube',
  'Patron d’un cube',
  'Reconnaitre un patron d’un cube',
  [
    'Un **patron**, c’est le cube déplié à plat : 6 carrés qui, en pliant, ferment les 6 faces.',
    'Imagine le pliage : un carré est le fond, les autres se relèvent autour.',
    'Un bloc de 4 carrés (2 × 2) ou 5 carrés alignés ne marchent jamais : deux carrés se recouvrent.',
  ],
  GEOMETRIE.espace,
  (rng, level: Level) => {
    if (level <= 2) return reconnaitre(rng, level as 1 | 2);
    if (level === 3) return completer(rng);
    return level === 4 ? arete(rng) : aireCarton(rng);
  },
);
