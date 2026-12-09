import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure, Level, QuestionDraft } from '../../types.ts';
import { par, sgn } from '../kit.ts';
import { notion, pt, SENS } from './n03.ts';

/** Lot ma-4e-n03 : demi-tour, translation, propriétés de conservation (5 niveaux). */

interface P {
  x: number;
  y: number;
}

const LIM = 5;
const inGrid = (p: P) => Math.abs(p.x) <= LIM && Math.abs(p.y) <= LIM;
const same = (a: P, b: P) => a.x === b.x && a.y === b.y;
const key = (p: P) => `${p.x};${p.y}`;
type Dot = { name: string; x: number; y: number; color?: 'accent' | 'muted' };
const grid = (points: Dot[], extra = {}) =>
  ({ kind: 'grid', xMin: -LIM, xMax: LIM, yMin: -LIM, yMax: LIM, axes: false, points, ...extra }) as Figure;

/** Coordonnée demandée (abscisse ou ordonnée) tirée au hasard. */
const coord = (rng: Rng) =>
  rng.pick([
    { k: 'x', name: 'l’abscisse' },
    { k: 'y', name: 'l’ordonnée' },
  ] as const);

/** Trois lettres de points candidats, dans un ordre tiré au hasard : la première est la bonne. */
const letters = (rng: Rng): [string, string, string] => {
  const [a = 'P', b = 'Q', c = 'R'] = rng.shuffle(['P', 'Q', 'R']);
  return [a, b, c];
};

/** Quatre propositions d'un QCM de coordonnées : la juste, puis trois erreurs. */
type Four = readonly [string, string, string, string];

/** Une question par niveau (1 à 5). */
type PerLevel = readonly [
  (rng: Rng) => QuestionDraft,
  (rng: Rng) => QuestionDraft,
  (rng: Rng) => QuestionDraft,
  (rng: Rng) => QuestionDraft,
  (rng: Rng) => QuestionDraft,
];
const byLevel =
  (steps: PerLevel) =>
  (rng: Rng, level: Level): QuestionDraft =>
    (steps[level - 1] ?? steps[0])(rng);

// ——— Symétrique par demi-tour ———

interface Turn {
  readonly o: P;
  readonly a: P;
  readonly img: P;
  readonly flipX: P;
  readonly flipY: P;
  readonly dx: number;
  readonly dy: number;
  readonly walk: string;
}

/** Tire un centre O et un point A dont l'image par demi-tour tient dans le quadrillage (niveaux 1 à 3). */
function drawTurn(rng: Rng, level: Level): Turn {
  for (;;) {
    const wide = level === 2 ? 2 : 1;
    const o = { x: rng.int(-wide, wide), y: rng.int(-wide, wide) };
    const a = { x: rng.int(-4, 4), y: rng.int(-4, 4) };
    const aligned = a.x === o.x || a.y === o.y;
    if (same(a, o) || (level < 3 && aligned) || (level === 2 && same(o, { x: 0, y: 0 }))) continue;
    const img = { x: 2 * o.x - a.x, y: 2 * o.y - a.y };
    if (!inGrid(img)) continue;
    const flipX = { x: img.x, y: a.y };
    const flipY = { x: a.x, y: img.y };
    if (level === 2 && new Set([img, flipX, flipY, { x: -a.x, y: -a.y }].map(key)).size < 4) continue;
    const dx = o.x - a.x;
    const dy = o.y - a.y;
    return { o, a, img, flipX, flipY, dx, dy, walk: `${sgn(dx)} en largeur et ${sgn(dy)} en hauteur` };
  }
}

const turn1 = (rng: Rng): QuestionDraft => {
  const { o, a, img, flipX, flipY, walk } = drawTurn(rng, 1);
  const [good, w1, w2] = letters(rng);
  return {
    prompt: 'Le demi-tour de centre O transforme A en A′. Choisis le point qui est A′ sur la figure.',
    figure: grid([
      { name: 'A', ...a, color: 'accent' },
      { name: 'O', ...o, color: 'muted' },
      { name: good, ...img, color: 'muted' },
      { name: w1, ...flipX, color: 'muted' },
      { name: w2, ...flipY, color: 'muted' },
    ]),
    ...choice(rng, good, [
      { label: w1, why: 'Ce point est à la même hauteur que A : le demi-tour change aussi la hauteur.' },
      { label: w2, why: 'Ce point est dans la même colonne que A : le demi-tour change aussi la colonne.' },
    ]),
    hint: 'O doit se trouver exactement au milieu entre A et A′.',
    steps: [
      'Repère le centre O et le point A sur la figure.',
      `Compte le trajet de A à O : ${walk}.`,
      `Reproduis le même trajet depuis O : tu arrives en **${good}**.`,
    ],
    targetSeconds: 25,
  };
};

const turn2 = (rng: Rng): QuestionDraft => {
  const { o, a, img, flipX, flipY, dx, dy, walk } = drawTurn(rng, 2);
  const [good, e1, e2, e3]: Four = [pt(img.x, img.y), pt(flipX.x, flipX.y), pt(flipY.x, flipY.y), pt(-a.x, -a.y)];
  const oneOnly = 'Une seule coordonnée est retournée : le demi-tour change les deux.';
  return {
    prompt: `Dans le repère, A est en ${pt(a.x, a.y)} et O en ${pt(o.x, o.y)}. Choisis les coordonnées de A′, symétrique de A par demi-tour de centre O.`,
    figure: grid(
      [
        { name: 'A', ...a, color: 'accent' },
        { name: 'O', ...o, color: 'muted' },
      ],
      { axes: true },
    ),
    ...choice(rng, good, [
      { label: e1, why: oneOnly },
      { label: e2, why: oneOnly },
      { label: e3, why: 'Le centre est O, pas l’origine du repère.' },
    ]),
    hint: 'Le milieu de [AA′] est O : de A à O, on avance d’un trajet, puis on le refait.',
    steps: [
      `Calcule le trajet de A à O : ${walk}.`,
      `Ajoute ce trajet aux coordonnées de O : ${sgn(o.x)} + ${par(dx)} et ${sgn(o.y)} + ${par(dy)}.`,
      `Note le résultat : A′ est en **${good}**.`,
    ],
    targetSeconds: 30,
  };
};

const turn3 = (rng: Rng): QuestionDraft => {
  const { o, a, img, flipX, flipY, walk } = drawTurn(rng, 3);
  const both = 'Le demi-tour inverse les deux directions, pas seulement une.';
  return {
    prompt: 'Touche le quadrillage pour placer A′, le symétrique de A par demi-tour de centre O.',
    figure: grid(
      [
        { name: 'A', ...a, color: 'accent' },
        { name: 'O', ...o, color: 'muted' },
      ],
      { pick: true },
    ),
    answer: { kind: 'point', ...img },
    traps: [
      { point: flipX, why: both },
      { point: flipY, why: both },
      { point: { x: -a.x, y: -a.y }, why: 'Le centre est O, pas l’origine du repère.' },
    ].filter((t) => !same(t.point, img)),
    hint: 'Compte le trajet de A jusqu’à O, puis refais-le une deuxième fois à partir de O.',
    steps: [
      `Compte le trajet de A à O : ${walk}.`,
      'Reproduis le même trajet à partir de O.',
      'Touche le nœud où tu arrives : c’est A′.',
    ],
    targetSeconds: 30,
  };
};

const turn4 = (rng: Rng): QuestionDraft => {
  const o = { x: rng.int(-5, 5), y: rng.int(-5, 5) };
  let a = { x: rng.int(-8, 8), y: rng.int(-8, 8) };
  while (a.x === o.x || a.y === o.y) a = { x: rng.int(-8, 8), y: rng.int(-8, 8) };
  const c = coord(rng);
  const img = 2 * o[c.k] - a[c.k];
  const d = o[c.k] - a[c.k];
  return {
    prompt: `Un demi-tour de centre O ${pt(o.x, o.y)} transforme A ${pt(a.x, a.y)} en A′. Calcule ${c.name} de A′.`,
    answer: num(img),
    traps: traps(r(img), [
      [-a[c.k], 'Le centre est O, pas l’origine du repère.'],
      [d, 'C’est seulement le trajet de A à O : il faut le refaire à partir de O.'],
      [a[c.k], 'Le demi-tour change cette coordonnée.'],
    ]),
    hint: 'O est le milieu de [AA′] : calcule le trajet de A à O, puis refais-le depuis O.',
    steps: [
      `Calcule le trajet de A à O sur ${c.name} : ${sgn(o[c.k])} − ${par(a[c.k])} = ${sgn(d)}.`,
      `Ajoute ce trajet à ${c.name} de O : ${sgn(o[c.k])} + ${par(d)}.`,
      `Note le résultat : **${sgn(img)}**.`,
    ],
    targetSeconds: 40,
  };
};

const turn5 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const o = { x: rng.int(-6, 6), y: rng.int(-6, 6) };
    const a = { x: rng.int(-8, 8), y: rng.int(-8, 8) };
    const img = { x: 2 * o.x - a.x, y: 2 * o.y - a.y };
    if (a.x === o.x || a.y === o.y || Math.abs(img.x) > 9 || Math.abs(img.y) > 9) continue;
    const c = coord(rng);
    const where = rng.pick([
      'Dans un logiciel de géométrie, un demi-tour de centre O envoie',
      'Sur la carte d’un jeu vidéo, un demi-tour autour du point O envoie',
      'Sur le plan d’un jardin, un demi-tour autour du point O envoie',
    ]);
    const total = a[c.k] + img[c.k];
    return {
      prompt: `${where} A ${pt(a.x, a.y)} sur A′ ${pt(img.x, img.y)}. Calcule ${c.name} de O.`,
      answer: num(o[c.k]),
      traps: traps(r(o[c.k]), [
        [total, 'Tu as additionné sans diviser par 2 : O est au milieu de [AA′].'],
        [img[c.k] - a[c.k], 'C’est le trajet de A à A′ : O est à mi-chemin.'],
        [(img[c.k] - a[c.k]) / 2, 'C’est la moitié du trajet : il faut l’ajouter à A.'],
      ]),
      hint: 'O est le milieu de [AA′] : pense à la moyenne des deux coordonnées.',
      steps: [
        'Repère que O est le milieu de [AA′].',
        `Additionne ${c.name} de A et celle de A′ : ${sgn(a[c.k])} + ${par(img[c.k])} = ${sgn(total)}.`,
        `Divise par 2 : **${sgn(o[c.k])}**.`,
      ],
      targetSeconds: 50,
    };
  }
};

export const demiTour = notion(
  'm4-demi-tour',
  'Symétrique par demi-tour',
  'Construire le symétrique d’un point par demi-tour (automatisme)',
  [
    'Le symétrique de A par **demi-tour** de centre O est le point A′ tel que O soit le **milieu** de [AA′].',
    'Pour le trouver, va de A jusqu’à O, puis continue du même déplacement : tu arrives en A′.',
  ],
  [SENS.demiTour, SENS.images],
  byLevel([turn1, turn2, turn3, turn4, turn5]),
);

// ——— Image par une translation ———

interface Slide {
  readonly a: P;
  readonly b: P;
  readonly d: P;
  readonly m: P;
  readonly img: P;
  readonly back: P;
  readonly swap: P;
  readonly way: string;
}

/** Tire une translation (A vers B) et un point M dont l'image tient dans le quadrillage (niveaux 1 à 3). */
function drawSlide(rng: Rng, level: Level): Slide {
  for (;;) {
    const a = { x: rng.int(-4, 2), y: rng.int(-4, 2) };
    const d = { x: rng.int(-3, 3), y: rng.int(-3, 3) };
    const b = { x: a.x + d.x, y: a.y + d.y };
    const m = { x: rng.int(-4, 4), y: rng.int(-4, 4) };
    const img = { x: m.x + d.x, y: m.y + d.y };
    const back = { x: m.x - d.x, y: m.y - d.y };
    const swap = { x: m.x + d.y, y: m.y + d.x };
    const flat = d.x === 0 || d.y === 0 || d.x === d.y;
    if (level < 3 ? flat : same(a, b)) continue;
    if (!inGrid(b) || !inGrid(img) || same(m, a) || same(m, b)) continue;
    if (level === 1 && (!inGrid(back) || !inGrid(swap) || new Set([img, back, swap, a, b, m].map(key)).size < 6))
      continue;
    const four = [img, back, { x: m.x + d.x, y: m.y }, { x: m.x + b.x, y: m.y + b.y }].map(key);
    if (level === 2 && (new Set(four).size < 4 || same(a, { x: 0, y: 0 }))) continue;
    return { a, b, d, m, img, back, swap, way: `${sgn(d.x)} en largeur, ${sgn(d.y)} en hauteur` };
  }
}

const slide1 = (rng: Rng): QuestionDraft => {
  const { a, b, m, img, back, swap, way } = drawSlide(rng, 1);
  const [good, w1, w2] = letters(rng);
  return {
    prompt: 'La translation transforme A en B. Choisis le point qui est l’image de M.',
    figure: grid(
      [
        { name: 'A', ...a, color: 'muted' },
        { name: 'B', ...b, color: 'muted' },
        { name: 'M', ...m, color: 'accent' },
        { name: good, ...img, color: 'muted' },
        { name: w1, ...back, color: 'muted' },
        { name: w2, ...swap, color: 'muted' },
      ],
      { segments: [['A', 'B']] },
    ),
    ...choice(rng, good, [
      { label: w1, why: 'Ce point est dans le sens contraire : le déplacement va de A vers B.' },
      { label: w2, why: 'Ce point mélange les deux déplacements : la largeur et la hauteur ne s’échangent pas.' },
    ]),
    hint: 'Regarde le trajet de A vers B, puis refais-le à partir de M.',
    steps: [
      'Observe le trajet de A vers B sur la figure.',
      `Compte-le : ${way}.`,
      `Reproduis-le depuis M : tu arrives en **${good}**.`,
    ],
    targetSeconds: 25,
  };
};

const slide2 = (rng: Rng): QuestionDraft => {
  const { a, b, d, m, img, back, way } = drawSlide(rng, 2);
  const [good, e1, e2, e3]: Four = [pt(img.x, img.y), pt(back.x, back.y), pt(m.x + d.x, m.y), pt(m.x + b.x, m.y + b.y)];
  return {
    prompt: `La translation transforme A ${pt(a.x, a.y)} en B ${pt(b.x, b.y)}. Choisis les coordonnées de l’image de M ${pt(m.x, m.y)}.`,
    ...choice(rng, good, [
      { label: e1, why: 'Attention au sens : le déplacement va de A vers B.' },
      { label: e2, why: 'Il manque le déplacement vertical : tous les déplacements comptent.' },
      { label: e3, why: 'Il faut ajouter le déplacement de A vers B, pas les coordonnées de B.' },
    ]),
    hint: 'Calcule d’abord le déplacement de A vers B, puis ajoute-le aux coordonnées de M.',
    steps: [
      `Calcule le déplacement de A vers B : ${way}.`,
      `Ajoute-le à M : ${sgn(m.x)} + ${par(d.x)} et ${sgn(m.y)} + ${par(d.y)}.`,
      `Note le résultat : M′ est en **${good}**.`,
    ],
    targetSeconds: 30,
  };
};

const slide3 = (rng: Rng): QuestionDraft => {
  const { a, b, m, img, back, swap, way } = drawSlide(rng, 3);
  return {
    prompt: 'La translation transforme A en B. Touche le quadrillage pour placer M′, l’image de M.',
    figure: grid(
      [
        { name: 'A', ...a, color: 'muted' },
        { name: 'B', ...b, color: 'muted' },
        { name: 'M', ...m, color: 'accent' },
      ],
      { segments: [['A', 'B']], pick: true },
    ),
    answer: { kind: 'point', ...img },
    traps: [
      { point: back, why: 'Attention au sens : de A vers B.' },
      { point: swap, why: 'La largeur et la hauteur du déplacement ne s’échangent pas.' },
    ].filter((t) => !same(t.point, img)),
    hint: 'Compte le déplacement de A à B (en largeur, en hauteur), et fais le même à partir de M.',
    steps: [
      `Compte le déplacement de A à B : ${way}.`,
      'Reproduis le même déplacement depuis M.',
      'Touche le nœud où tu arrives : c’est M′.',
    ],
    targetSeconds: 30,
  };
};

/** Niveaux 4 et 5 : translation donnée par deux points, sans figure. */
function drawFar(rng: Rng) {
  const a = { x: rng.int(-6, 6), y: rng.int(-6, 6) };
  let d = { x: rng.int(-6, 6), y: rng.int(-6, 6) };
  while (d.x === 0 || d.y === 0) d = { x: rng.int(-6, 6), y: rng.int(-6, 6) };
  const b = { x: a.x + d.x, y: a.y + d.y };
  const m = { x: rng.int(-8, 8), y: rng.int(-8, 8) };
  return { a, b, d, m, c: coord(rng) };
}

const slide4 = (rng: Rng): QuestionDraft => {
  const { a, b, d, m, c } = drawFar(rng);
  const good = m[c.k] + d[c.k];
  return {
    prompt: `Une translation transforme A ${pt(a.x, a.y)} en A′ ${pt(b.x, b.y)}. Calcule ${c.name} de M′, image de M ${pt(m.x, m.y)}.`,
    answer: num(good),
    traps: traps(r(good), [
      [m[c.k] - d[c.k], 'Attention au sens : le déplacement va de A vers A′.'],
      [b[c.k], 'C’est l’image de A, pas celle de M.'],
      [m[c.k] + b[c.k], 'Il faut ajouter le déplacement, pas les coordonnées de A′.'],
    ]),
    hint: 'Calcule le déplacement de A vers A′ sur cette coordonnée, puis ajoute-le à celle de M.',
    steps: [
      `Calcule le déplacement sur ${c.name} : ${sgn(b[c.k])} − ${par(a[c.k])} = ${sgn(d[c.k])}.`,
      `Ajoute-le à ${c.name} de M : ${sgn(m[c.k])} + ${par(d[c.k])}.`,
      `Note le résultat : **${sgn(good)}**.`,
    ],
    targetSeconds: 40,
  };
};

const slide5 = (rng: Rng): QuestionDraft => {
  const { a, b, d, m, c } = drawFar(rng);
  const times = rng.int(2, 3);
  const good = m[c.k] + times * d[c.k];
  const who = rng.pick(['Un robot', 'Un personnage de jeu', 'Un drone'] as const);
  return {
    prompt: `${who} subit la translation qui envoie A ${pt(a.x, a.y)} sur B ${pt(b.x, b.y)}. Il la refait ${times} fois de suite depuis M ${pt(m.x, m.y)}. Calcule ${c.name} de sa position finale.`,
    answer: num(good),
    traps: traps(r(good), [
      [m[c.k] + d[c.k], `Il faut refaire le déplacement ${times} fois, pas une seule.`],
      [m[c.k] + times * b[c.k], 'Il faut répéter le déplacement de A vers B, pas les coordonnées de B.'],
      [m[c.k] - times * d[c.k], 'Attention au sens : le déplacement va de A vers B.'],
    ]),
    hint: 'Calcule le déplacement de A vers B, multiplie-le par le nombre de répétitions, puis ajoute-le à M.',
    steps: [
      `Calcule le déplacement sur ${c.name} : ${sgn(b[c.k])} − ${par(a[c.k])} = ${sgn(d[c.k])}.`,
      `Multiplie-le par ${times} : ${times} × ${par(d[c.k])} = ${sgn(times * d[c.k])}.`,
      `Ajoute-le à M : ${sgn(m[c.k])} + ${par(times * d[c.k])} = **${sgn(good)}**.`,
    ],
    targetSeconds: 50,
  };
};

export const translation = notion(
  'm4-translation',
  'Image par une translation',
  'Comprendre l’effet d’une translation',
  [
    'Une **translation** fait glisser toute la figure sans la tourner : chaque point subit le même déplacement.',
    'Si la translation envoie A sur B, l’**image** M′ de M s’obtient en refaisant ce déplacement.',
  ],
  [SENS.translation, SENS.pavage],
  byLevel([slide1, slide2, slide3, slide4, slide5]),
);

// ——— Ce que conservent les transformations ———

const TRANSFORMATIONS = ['translation', 'symétrie axiale', 'symétrie centrale (demi-tour)'] as const;
const COPY = 'Une translation déplace la figure sans la déformer.';

const keep1 = (rng: Rng): QuestionDraft => {
  const kind = rng.pick(['longueur', 'angle', 'aire'] as const);
  if (kind === 'longueur') {
    const v = 2 * rng.int(2, 9);
    return {
      prompt: `Une translation transforme un segment [EF] de ${v} cm en [E′F′]. Choisis la longueur de [E′F′].`,
      ...choice(rng, `${v} cm`, [
        { label: `${2 * v} cm`, why: 'Une translation ne double pas les longueurs : elle les conserve.' },
        { label: `${v / 2} cm`, why: 'Une translation ne réduit pas les longueurs : elle les conserve.' },
      ]),
      hint: COPY,
      steps: [
        'Rappelle-toi : la translation fait glisser le segment sans le déformer.',
        'Compare : [E′F′] est une copie exacte de [EF].',
        `Note la longueur : **${v} cm**.`,
      ],
      targetSeconds: 15,
    };
  }
  if (kind === 'angle') {
    const v = rng.pick([30, 40, 50, 60, 70, 110, 120, 130]);
    return {
      prompt: `Une translation transforme un angle de ${v}° en un angle. Choisis la mesure de l’angle obtenu.`,
      ...choice(rng, `${v}°`, [
        { label: `${180 - v}°`, why: 'Cet angle est supplémentaire du premier : une translation ne le change pas.' },
        { label: `${2 * v}°`, why: 'Une translation ne double pas les angles : elle les conserve.' },
      ]),
      hint: COPY,
      steps: [
        'Rappelle-toi : la translation fait glisser l’angle sans l’ouvrir ni le fermer.',
        'Compare : l’angle obtenu est une copie exacte de l’angle de départ.',
        `Note la mesure : **${v}°**.`,
      ],
      targetSeconds: 15,
    };
  }
  const v = 2 * rng.int(3, 20);
  return {
    prompt: `Une translation transforme un rectangle d’aire ${v} cm^2 en un autre rectangle. Choisis l’aire du rectangle obtenu.`,
    ...choice(rng, `${v} cm^2`, [
      { label: `${2 * v} cm^2`, why: 'Une translation ne double pas les aires : elle les conserve.' },
      { label: `${v / 2} cm^2`, why: 'Une translation ne réduit pas les aires : elle les conserve.' },
    ]),
    hint: COPY,
    steps: [
      'Rappelle-toi : la translation fait glisser le rectangle sans le déformer.',
      'Compare : le rectangle obtenu est une copie exacte du premier.',
      `Note l’aire : **${v} cm^2**.`,
    ],
    targetSeconds: 15,
  };
};

const keep2 = (rng: Rng): QuestionDraft => {
  const t = rng.pick(TRANSFORMATIONS);
  if (rng.int(0, 1) === 1) {
    return {
      prompt: `Deux droites parallèles distinctes ont pour images, par une ${t}, deux droites… Choisis la bonne suite.`,
      ...choice(rng, 'parallèles', [
        {
          label: 'perpendiculaires',
          why: 'Les angles sont conservés : des droites parallèles ne deviennent pas perpendiculaires.',
        },
        { label: 'sécantes', why: 'Le parallélisme est conservé : les images ne se coupent pas.' },
        { label: 'confondues', why: 'Deux droites distinctes ont des images distinctes.' },
      ]),
      hint: 'Le parallélisme est l’une des propriétés conservées.',
      steps: [
        'Rappelle-toi : la transformation conserve le parallélisme.',
        'Applique-le aux deux droites parallèles.',
        'Conclus : leurs images sont **parallèles**.',
      ],
      targetSeconds: 20,
    };
  }
  const kept = rng
    .shuffle([
      'La longueur d’un côté',
      'La mesure d’un angle',
      'L’aire de la figure',
      'Le parallélisme de deux côtés',
      'Le périmètre de la figure',
    ])
    .slice(0, 3);
  return {
    prompt: `Par une ${t}, une figure est déplacée. Choisis la grandeur qui change.`,
    ...choice(
      rng,
      'La position de la figure',
      kept.map((label) => ({ label, why: 'Cette grandeur est conservée : l’image est une copie exacte.' })),
    ),
    hint: 'L’image est une copie exacte : cherche ce qui n’est pas une forme ni une mesure.',
    steps: [
      'Observe les quatre propositions une par une.',
      'Élimine celles qui décrivent la forme ou les mesures : elles sont conservées.',
      'Garde celle qui reste : **la position de la figure**.',
    ],
    targetSeconds: 20,
  };
};

const keep3 = (rng: Rng): QuestionDraft => {
  const t = rng.pick(TRANSFORMATIONS);
  const kind = rng.pick(['longueur', 'angle', 'aire'] as const);
  const v = kind === 'longueur' ? rng.int(3, 15) : kind === 'angle' ? rng.int(20, 150) : rng.int(5, 60);
  const unit = kind === 'longueur' ? 'cm' : kind === 'angle' ? '°' : 'cm^2';
  const text =
    kind === 'longueur'
      ? `le segment [EF] de ${v} cm a pour image [E′F′]. Combien mesure [E′F′] ?`
      : kind === 'angle'
        ? `un angle de ${v}° a pour image un angle de combien de degrés ?`
        : `un triangle d’aire ${v} cm^2 a pour image un triangle d’aire… ?`;
  const why =
    kind === 'angle'
      ? 'Les angles sont conservés.'
      : kind === 'aire'
        ? 'Les aires sont conservées.'
        : 'Les longueurs sont conservées.';
  return {
    prompt: `Par une ${t}, ${text}`,
    answer: num(v, unit),
    traps: traps(r(v), [
      [2 * v, 'La mesure n’est pas doublée : l’image est une copie exacte.'],
      kind === 'angle'
        ? [180 - v, 'Ce serait l’angle supplémentaire : l’angle ne change pas.']
        : [v + 10, 'La mesure ne change pas : ne lui ajoute rien.'],
    ]),
    hint: 'L’image par cette transformation est une copie exacte de la figure.',
    steps: [
      'Rappelle-toi ce que conserve la transformation.',
      `Applique-le : ${why.toLowerCase()}`,
      `Note la même mesure : **${unit === '°' ? `${v}°` : `${v} ${unit}`}**.`,
    ],
    targetSeconds: 15,
  };
};

/** Trois côtés d'un triangle possible. */
const triangle = (rng: Rng): [number, number, number] => {
  const a = rng.int(3, 9);
  const b = rng.int(3, 9);
  return [a, b, rng.int(Math.abs(a - b) + 1, a + b - 1)];
};

const keep4 = (rng: Rng): QuestionDraft => {
  const t = rng.pick(TRANSFORMATIONS);
  const kind = rng.pick(['périmètre', 'angle', 'aire'] as const);
  if (kind === 'périmètre') {
    const [a, b, c] = triangle(rng);
    return {
      prompt: `Le triangle ABC a pour côtés ${a} cm, ${b} cm et ${c} cm. Son image par une ${t} est A′B′C′. Calcule le périmètre de A′B′C′.`,
      answer: num(a + b + c, 'cm'),
      traps: traps(r(a + b + c), [
        [a + b, 'Un côté est oublié : le périmètre est la somme des trois côtés.'],
        [2 * (a + b + c), 'Le périmètre de A′B′C′ est le même que celui de ABC : ne les additionne pas.'],
      ]),
      hint: 'Les longueurs sont conservées : A′B′C′ a les mêmes côtés que ABC.',
      steps: [
        'Rappelle-toi : la transformation conserve les longueurs.',
        'Note les trois côtés de A′B′C′ : ils sont égaux à ceux de ABC.',
        `Additionne-les : ${a} + ${b} + ${c} = **${a + b + c} cm**.`,
      ],
      targetSeconds: 30,
    };
  }
  if (kind === 'angle') {
    const x = rng.int(30, 80);
    const y = rng.int(30, 80);
    return {
      prompt: `Dans le triangle ABC, l’angle en A mesure ${x}° et l’angle en B mesure ${y}°. Son image par une ${t} est A′B′C′. Calcule l’angle en C′.`,
      answer: num(180 - x - y, '°'),
      traps: traps(r(180 - x - y), [
        [180 - x, 'Il faut aussi retirer l’angle en B : la somme des trois angles vaut 180°.'],
        [x + y, 'C’est la somme des deux angles connus : retire-la à 180°.'],
      ]),
      hint: 'Les angles sont conservés, et la somme des angles d’un triangle vaut 180°.',
      steps: [
        `Rappelle-toi : A′ mesure ${x}° et B′ mesure ${y}°, car les angles sont conservés.`,
        `Additionne-les : ${x} + ${y} = ${x + y}.`,
        `Soustrais le total à 180° : **${180 - x - y}°**.`,
      ],
      targetSeconds: 40,
    };
  }
  const L = rng.int(4, 12);
  const l = rng.int(2, L - 1);
  return {
    prompt: `Un rectangle de ${L} cm sur ${l} cm a pour image un rectangle par une ${t}. Calcule l’aire de l’image.`,
    answer: num(L * l, 'cm^2'),
    traps: traps(r(L * l), [
      [2 * (L + l), 'Tu as calculé le périmètre : l’aire est longueur × largeur.'],
      [L + l, 'Il faut multiplier la longueur par la largeur.'],
    ]),
    hint: 'L’image est un rectangle de mêmes dimensions.',
    steps: [
      'Rappelle-toi : les longueurs sont conservées, donc l’image a les mêmes dimensions.',
      'Applique la formule de l’aire d’un rectangle : longueur × largeur.',
      `Calcule : ${L} × ${l} = **${L * l} cm^2**.`,
    ],
    targetSeconds: 30,
  };
};

const keep5 = (rng: Rng): QuestionDraft => {
  const kind = rng.pick(['ruban', 'aire', 'périmètre'] as const);
  if (kind === 'ruban') {
    const [a, b, c] = triangle(rng);
    const n = rng.int(4, 12);
    const tour = a + b + c;
    return {
      prompt: `Un artisan reproduit ${n} fois, par des translations, un motif triangulaire de côtés ${a} cm, ${b} cm et ${c} cm. Il borde chaque motif d’un ruban. Calcule la longueur totale de ruban, en cm.`,
      answer: num(n * tour, 'cm'),
      traps: traps(r(n * tour), [
        [tour, `Il y a ${n} motifs : ce n’est que le ruban d’un motif.`],
        [n * (a + b), 'Un côté est oublié : le tour du motif compte trois côtés.'],
      ]),
      hint: 'Chaque copie a les mêmes côtés que le motif : cherche d’abord le tour d’un motif.',
      steps: [
        'Rappelle-toi : chaque copie garde les mêmes longueurs que le motif.',
        `Calcule le tour d’un motif : ${a} + ${b} + ${c} = ${tour} cm.`,
        `Multiplie par ${n} : **${n * tour} cm**.`,
      ],
      targetSeconds: 50,
    };
  }
  const L = rng.int(4, 12);
  const l = rng.int(2, 5);
  const area = kind === 'aire';
  const good = area ? L * l : 2 * (L + l);
  return {
    prompt: `Un carreau en forme de rectangle de ${L} cm sur ${l} cm subit une translation, puis un demi-tour. Calcule ${area ? 'l’aire' : 'le périmètre'} du carreau obtenu${area ? ', en cm^2' : ', en cm'}.`,
    answer: num(good, area ? 'cm^2' : 'cm'),
    traps: traps(r(good), [
      [area ? 2 * (L + l) : L * l, area ? 'Tu as calculé le périmètre.' : 'Tu as calculé l’aire.'],
      [2 * good, 'Les deux transformations conservent la mesure : ne la double pas.'],
    ]),
    hint: 'Chaque transformation conserve les longueurs, donc le carreau final a les mêmes dimensions.',
    steps: [
      'Rappelle-toi : la translation et le demi-tour conservent les longueurs.',
      'Note les dimensions du carreau final : elles sont celles du départ.',
      area
        ? `Calcule l’aire : ${L} × ${l} = **${good} cm^2**.`
        : `Calcule le périmètre : 2 × (${L} + ${l}) = **${good} cm**.`,
    ],
    targetSeconds: 40,
  };
};

export const conservation = notion(
  'm4-conservation',
  'Ce que conservent les transformations',
  'Connaitre et utiliser les propriétés de conservations des translations',
  [
    'Une translation conserve les longueurs, les angles, les aires et le parallélisme : l’image est une copie exacte.',
    'Seule la position change. Le demi-tour et la symétrie axiale conservent les mêmes grandeurs.',
  ],
  [SENS.conservation, SENS.pavage],
  byLevel([keep1, keep2, keep3, keep4, keep5]),
);
