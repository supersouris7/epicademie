import { fmt } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { AnswerSpec, Chapter, Figure, Level, QuestionDraft, Trap } from '../../types.ts';
import { sens } from './audit.ts';
import { nth, skill } from './relatifsOutils.ts';
import { symetrieProprietes } from './symetriesProprietes.ts';

/* ───────────────────────── Symétries (lot ma-5e-n05) ───────────────────────── */

const LIM = 6;
type Node = { readonly x: number; readonly y: number };
type Grid = Extract<Figure, { kind: 'grid' }>;
const same = (a: Node, b: Node) => a.x === b.x && a.y === b.y;
const inGrid = (p: Node) => Math.abs(p.x) <= LIM && Math.abs(p.y) <= LIM;
const coord = (p: Node) => `(${fmt(p.x)} ; ${fmt(p.y)})`;
const count = (n: number) => `${n} carreau${n > 1 ? 'x' : ''}`;

const grid = (axes: boolean, points: Grid['points'], more: Partial<Grid> = {}): Figure => ({
  kind: 'grid',
  xMin: -LIM,
  xMax: LIM,
  yMin: -LIM,
  yMax: LIM,
  axes,
  points,
  ...more,
});

/** Choix entre des points nommés B, C, D… ; les propositions restent dans l'ordre alphabétique. */
function namedChoice(rng: Rng, right: Node, wrong: readonly { point: Node; why: string }[]) {
  const names = ['B', 'C', 'D', 'E'];
  const all = rng.shuffle([{ point: right, why: '' }, ...wrong]);
  const points = all.map((p, i) => ({ name: nth(names, i), x: p.point.x, y: p.point.y }));
  const correct = all.findIndex((p) => same(p.point, right));
  const answer: AnswerSpec = { kind: 'choice', options: points.map((p) => p.name), correct };
  const t: Trap[] = all.flatMap((p, i) => (i === correct ? [] : [{ option: i, why: p.why }]));
  return { points, answer, traps: t };
}

/** Garde les points dans le quadrillage, distincts entre eux et de ceux déjà posés. */
function keep(points: readonly { point: Node; why: string }[], taken: readonly Node[]) {
  const out: { point: Node; why: string }[] = [];
  for (const p of points) {
    if (!inGrid(p.point) || [...taken, ...out.map((o) => o.point)].some((q) => same(q, p.point))) continue;
    out.push(p);
  }
  return out;
}

/* ——— Symétrie axiale ——— */

/** Axe : vertical (x = c), horizontal (y = c) ou diagonale (y = x). */
type AxisKind = 'v' | 'h' | 'd';

function axialImage(kind: AxisKind, c: number, { x, y }: Node): Node {
  if (kind === 'v') return { x: 2 * c - x, y };
  if (kind === 'h') return { x, y: 2 * c - y };
  return { x: y, y: x };
}

function axisSegment(kind: AxisKind, c: number) {
  if (kind === 'v') return { x1: c, y1: -LIM, x2: c, y2: LIM };
  if (kind === 'h') return { x1: -LIM, y1: c, x2: LIM, y2: c };
  return { x1: -LIM, y1: -LIM, x2: LIM, y2: LIM };
}

/** Point de départ : jamais sur l'axe, image dans le quadrillage. */
function axialPoint(rng: Rng, kind: AxisKind, c: number): Node {
  for (;;) {
    const a = { x: rng.int(-LIM + 1, LIM - 1), y: rng.int(-LIM + 1, LIM - 1) };
    const onAxis = kind === 'v' ? a.x === c : kind === 'h' ? a.y === c : a.x === a.y;
    if (!onAxis && inGrid(axialImage(kind, c, a))) return a;
  }
}

/** Mauvaises images classiques d'un point : autre axe, demi-tour, image décalée. */
function axialMistakes(kind: AxisKind, c: number, a: Node) {
  const img = axialImage(kind, c, a);
  const near = kind === 'h' ? { x: img.x + 1, y: img.y } : { x: img.x, y: img.y + 1 };
  return [
    {
      point: { x: -a.x, y: -a.y },
      why: 'Ce point est obtenu par un demi-tour autour du centre du quadrillage : ici on plie le long de l’axe.',
    },
    ...(kind === 'v'
      ? [
          {
            point: { x: a.x, y: -a.y },
            why: 'Ce point est le symétrique de A par rapport à une droite horizontale, pas par rapport à l’axe tracé.',
          },
        ]
      : kind === 'h'
        ? [
            {
              point: { x: -a.x, y: a.y },
              why: 'Ce point est le symétrique de A par rapport à une droite verticale, pas par rapport à l’axe tracé.',
            },
          ]
        : [
            {
              point: { x: -a.y, y: -a.x },
              why: 'Ce point est le symétrique de A par rapport à l’autre diagonale, pas par rapport à l’axe tracé.',
            },
          ]),
    { point: near, why: 'Ce point est presque bon, mais il n’est pas à la même distance de l’axe que A.' },
    {
      point: { x: a.x, y: a.y > 0 ? a.y - 1 : a.y + 1 },
      why: 'Ce point n’est pas de l’autre côté de l’axe : A′ et A sont de part et d’autre.',
    },
  ].filter((m) => !same(m.point, img));
}

function axialSteps(kind: AxisKind, c: number, a: Node): string[] {
  const last = 'Touche le point obtenu : c’est **A′, entouré en vert**.';
  if (kind === 'd') {
    const d = Math.abs(a.y - a.x);
    return [
      'Imagine que tu plies la feuille le long de l’axe tracé.',
      'Pars de A et avance en diagonale, tout droit vers l’axe, pour le traverser.',
      `Compte ${count(d)} vers la ${a.y > a.x ? 'droite' : 'gauche'} et ${count(d)} vers le ${a.y > a.x ? 'bas' : 'haut'} : A′ est aussi loin de l’axe que A.`,
      last,
    ];
  }
  const way = kind === 'v' ? 'à l’horizontale' : 'à la verticale';
  const n = Math.abs((kind === 'v' ? a.x : a.y) - c);
  return [
    'Imagine que tu plies la feuille le long de l’axe tracé.',
    `Compte les carreaux de A jusqu’à l’axe, tout droit ${way} : il y en a ${n}.`,
    `Compte autant de carreaux de l’autre côté, sur la même ${kind === 'v' ? 'ligne' : 'colonne'} : ${count(n)}.`,
    last,
  ];
}

const axialHint = (kind: AxisKind) =>
  kind === 'd'
    ? 'Imagine qu’on plie la feuille le long de la diagonale tracée : où A se pose-t-il ? Avance en diagonale vers l’axe.'
    : `Compte les carreaux de A à l’axe, en ligne droite, puis autant de l’autre côté.`;

function axialChoice(rng: Rng, level: 1 | 2): QuestionDraft {
  const kind: AxisKind = level === 1 ? 'v' : rng.pick(['v', 'h'] as const);
  const c = rng.int(-1, 1);
  const a = axialPoint(rng, kind, c);
  const img = axialImage(kind, c, a);
  const wrong = keep(axialMistakes(kind, c, a), [a, img]).slice(0, level === 1 ? 2 : 3);
  if (wrong.length < (level === 1 ? 2 : 3)) return axialChoice(rng, level);
  const q = namedChoice(rng, img, wrong);
  return {
    prompt:
      level === 1
        ? 'Choisis le point symétrique de A par rapport à l’axe tracé.'
        : 'Parmi B, C, D et E, choisis le point symétrique de A par rapport à l’axe tracé.',
    figure: grid(false, [{ name: 'A', ...a, color: 'accent' }, ...q.points], { axis: axisSegment(kind, c) }),
    answer: q.answer,
    traps: q.traps,
    hint: axialHint(kind),
    steps: axialSteps(kind, c, a),
    targetSeconds: level === 1 ? 25 : 35,
  };
}

function axialPick(rng: Rng, level: 3 | 4): QuestionDraft {
  const kind: AxisKind = level === 3 ? rng.pick(['v', 'h'] as const) : 'd';
  const c = kind === 'd' ? 0 : rng.int(-1, 1);
  const a = axialPoint(rng, kind, c);
  const img = axialImage(kind, c, a);
  return {
    prompt:
      level === 3
        ? 'Touche le quadrillage pour placer A′, le symétrique de A par rapport à l’axe tracé.'
        : 'Touche le quadrillage pour placer A′, le symétrique de A par rapport à l’axe en diagonale.',
    figure: grid(false, [{ name: 'A', ...a, color: 'accent' }], { axis: axisSegment(kind, c), pick: true }),
    answer: { kind: 'point', ...img },
    traps: axialMistakes(kind, c, a).filter((m) => inGrid(m.point)),
    hint: axialHint(kind),
    steps: axialSteps(kind, c, a),
    targetSeconds: level === 3 ? 30 : 45,
  };
}

function axialRepere(rng: Rng): QuestionDraft {
  const kind = rng.pick(['v', 'h', 'd'] as const);
  const c = kind === 'd' ? 0 : rng.int(-1, 1);
  const a = axialPoint(rng, kind, c);
  const img = axialImage(kind, c, a);
  const n = kind === 'd' ? Math.abs(a.y - a.x) : Math.abs((kind === 'v' ? a.x : a.y) - c);
  return {
    prompt: `Dans ce repère, A a pour coordonnées ${coord(a)}. Touche le quadrillage pour placer son symétrique A′ par rapport à l’axe tracé.`,
    figure: grid(true, [], { axis: axisSegment(kind, c), pick: true }),
    answer: { kind: 'point', ...img },
    traps: axialMistakes(kind, c, a).filter((m) => inGrid(m.point)),
    hint: `Repère d’abord A grâce à ses coordonnées. ${axialHint(kind)}`,
    steps: [
      `Place A dans le repère : ${fmt(a.x)} à l’horizontale, ${fmt(a.y)} à la verticale.`,
      kind === 'd'
        ? `Avance en diagonale vers l’axe et traverse-le : ${count(n)} vers un côté, ${count(n)} vers l’autre.`
        : `Compte les carreaux de A à l’axe : ${n}. Compte autant de l’autre côté.`,
      `Lis les coordonnées du point obtenu : ${coord(img)}.`,
      `Touche ce point : c’est **A′${coord(img)}**.`,
    ],
    targetSeconds: 60,
  };
}

const symetrieAxiale = skill(
  'm5-symetrie-axiale',
  'Symétrie axiale sur quadrillage',
  'Reconnaitre et construire le symétrique d’une figure par symétrie axiale, dont l’axe est vertical, horizontal, ou en diagonale sur quadrillage',
  [
    'La **symétrie axiale** est un pliage le long de l’**axe de symétrie** : A′ est l’endroit où A se pose.',
    'Compte les carreaux de A jusqu’à l’axe, tout droit, puis le même nombre de l’autre côté.',
    'Avec un axe en diagonale, avance en diagonale vers l’axe, d’autant de pas de chaque côté.',
  ],
  sens(
    'savais-tu',
    'On retrouve des symétries dans la nature : flocons, alvéoles d’abeilles, fleurs.',
    'Lien avec les formes vues dans la nature : flocon, alvéoles d’abeilles, fleurs.',
  ),
  (rng, level: Level) => {
    if (level <= 2) return axialChoice(rng, level as 1 | 2);
    if (level <= 4) return axialPick(rng, level as 3 | 4);
    return axialRepere(rng);
  },
);

/* ——— Symétrie centrale (demi-tour) ——— */

/** Écart A → O non nul, tel que A, O et A′ restent dans le quadrillage. */
function offset(rng: Rng, o: Node, max: number, aligned: boolean): Node {
  for (;;) {
    const dx = rng.int(-max, max);
    const dy = rng.int(-max, max);
    const isAligned = dx === 0 || dy === 0;
    if ((dx === 0 && dy === 0) || isAligned !== aligned) continue;
    if (inGrid({ x: o.x + dx, y: o.y + dy }) && inGrid({ x: o.x - dx, y: o.y - dy })) return { x: dx, y: dy };
  }
}

function centralMistakes(o: Node, a: Node, image: Node) {
  const dx = image.x - o.x;
  const dy = image.y - o.y;
  return [
    {
      point: { x: 2 * o.x - a.x, y: a.y },
      why: 'Ce point est le symétrique de A par rapport à une droite verticale passant par O, pas un demi-tour.',
    },
    {
      point: { x: a.x, y: 2 * o.y - a.y },
      why: 'Ce point est le symétrique de A par rapport à une droite horizontale passant par O, pas un demi-tour.',
    },
    {
      point: {
        x: o.x + Math.sign(dx) * Math.ceil(Math.abs(dx) / 2),
        y: o.y + Math.sign(dy) * Math.ceil(Math.abs(dy) / 2),
      },
      why: 'Ce point est trop près : A′ doit être aussi loin de O que A.',
    },
    {
      point: { x: o.x + dx + 1, y: o.y + dy },
      why: 'Ce point est presque bon, mais décalé : O doit être pile au milieu de [AA′].',
    },
  ].filter((m) => !same(m.point, image) && !same(m.point, a));
}

function centralSteps(dx: number, dy: number): string[] {
  const way = (n: number, pos: string, neg: string) => (n === 0 ? '' : `${count(Math.abs(n))} ${n > 0 ? pos : neg}`);
  const trip = [way(dx, 'vers la droite', 'vers la gauche'), way(dy, 'vers le haut', 'vers le bas')]
    .filter(Boolean)
    .join(' et ');
  return [
    `Compte le trajet de A jusqu’à O : ${trip}.`,
    `Fais exactement le même trajet à partir de O : ${trip}.`,
    'Touche le point d’arrivée : c’est **A′, entouré en vert**. O est pile au milieu de A et A′.',
  ];
}

const centralHint = 'Compte le trajet de A à O, puis fais le même trajet à partir de O.';

function centralChoice(rng: Rng, level: 1 | 2): QuestionDraft {
  const o = { x: rng.int(-1, 1), y: rng.int(-1, 1) };
  const d = offset(rng, o, 4, false);
  const a = { x: o.x - d.x, y: o.y - d.y };
  const img = { x: o.x + d.x, y: o.y + d.y };
  const wrong = keep(centralMistakes(o, a, img), [a, o, img]).slice(0, level === 1 ? 2 : 3);
  if (wrong.length < (level === 1 ? 2 : 3)) return centralChoice(rng, level);
  const q = namedChoice(rng, img, wrong);
  return {
    prompt:
      level === 1
        ? 'Choisis le point symétrique de A par rapport au point O.'
        : 'Parmi B, C, D et E, choisis le point symétrique de A par rapport au point O.',
    figure: grid(false, [{ name: 'A', ...a, color: 'accent' }, { name: 'O', ...o, color: 'muted' }, ...q.points]),
    answer: q.answer,
    traps: q.traps,
    hint: centralHint,
    steps: centralSteps(d.x, d.y),
    targetSeconds: level === 1 ? 25 : 35,
  };
}

function centralPick(rng: Rng, level: 3 | 4): QuestionDraft {
  const o = { x: rng.int(-1, 1), y: rng.int(-1, 1) };
  const d = offset(rng, o, level === 3 ? 4 : 5, level === 4 && rng.int(0, 2) === 0);
  const a = { x: o.x - d.x, y: o.y - d.y };
  const img = { x: o.x + d.x, y: o.y + d.y };
  return {
    prompt:
      level === 3
        ? 'Touche le quadrillage pour placer A′, le symétrique de A par rapport au point O.'
        : 'Touche le quadrillage pour placer le symétrique A′ du point A par rapport au point O.',
    figure: grid(
      false,
      [
        { name: 'A', ...a, color: 'accent' },
        { name: 'O', ...o, color: 'muted' },
      ],
      { pick: true },
    ),
    answer: { kind: 'point', ...img },
    traps: centralMistakes(o, a, img).filter((m) => inGrid(m.point)),
    hint: centralHint,
    steps: centralSteps(d.x, d.y),
    targetSeconds: level === 3 ? 30 : 40,
  };
}

function centralRepere(rng: Rng): QuestionDraft {
  const o = { x: rng.int(-2, 2), y: rng.int(-2, 2) };
  const d = offset(rng, o, 4, false);
  const a = { x: o.x - d.x, y: o.y - d.y };
  const img = { x: o.x + d.x, y: o.y + d.y };
  return {
    prompt: `Dans ce repère, A a pour coordonnées ${coord(a)} et O a pour coordonnées ${coord(o)}. Touche le quadrillage pour placer le symétrique A′ de A par rapport à O.`,
    figure: grid(true, [], { pick: true }),
    answer: { kind: 'point', ...img },
    traps: [
      {
        point: { x: -a.x, y: -a.y },
        why: 'Ce point est le symétrique de A par rapport à l’origine du repère, pas par rapport à O.',
      },
      ...centralMistakes(o, a, img),
    ].filter((m) => inGrid(m.point) && !same(m.point, img)),
    hint: 'Place A et O grâce à leurs coordonnées. Compte le trajet de A à O, puis refais-le à partir de O.',
    steps: [
      `Place A et O dans le repère, grâce à leurs coordonnées.`,
      ...centralSteps(d.x, d.y).slice(0, 2),
      `Touche le point d’arrivée, de coordonnées ${coord(img)} : c’est **A′${coord(img)}**.`,
    ],
    targetSeconds: 60,
  };
}

const symetrieCentrale = skill(
  'm5-symetrie-centrale',
  'Symétrie centrale (demi-tour)',
  'Définir le demi-tour, ou symétrie centrale',
  [
    'La **symétrie centrale** est un **demi-tour** autour du point O : O est le milieu de [AA′].',
    'Sur quadrillage, compte le trajet de A jusqu’à O, puis refais le même trajet à partir de O.',
    'Exemple : si A est à 2 carreaux à gauche et 3 en bas de O, A′ est à 2 à droite et 3 en haut.',
  ],
  sens(
    'histoire',
    'Les rosaces et les pavages du Moyen Âge reposent sur des symétries.',
    'Rosaces et pavages dans l’art du Moyen Âge.',
  ),
  (rng, level: Level) => {
    if (level <= 2) return centralChoice(rng, level as 1 | 2);
    if (level <= 4) return centralPick(rng, level as 3 | 4);
    return centralRepere(rng);
  },
);

export const symetries: Chapter = {
  id: 'm5-symetries',
  subject: 'maths',
  grade: '5e',
  domain: 'geometrie',
  title: 'Symétries',
  skills: [symetrieAxiale, symetrieCentrale, symetrieProprietes],
};
