import { choice, nonZero, num, traps } from '../../build.ts';
import { add, fmt, r, sub, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Chapter, Figure, Level, QuestionDraft, Trap } from '../../types.ts';
import { sens } from './audit.ts';
import { pickChoice, type Candidate } from './fractionsOutils.ts';
import { nth, skill } from './relatifsOutils.ts';

/* ───────────────────────── Repérage (lot ma-5e-n05) ───────────────────────── */

const cases = (n: number) => `${n} case${Math.abs(n) > 1 ? 's' : ''}`;
const coord = (x: number, y: number) => `(${fmt(x)} ; ${fmt(y)})`;

/* ——— Lire une abscisse décimale ——— */

/** Nombres de cases par unité : demi-unités, quarts, cinquièmes et dixièmes (tous décimaux). */
const PER_UNIT = [2, 4, 5, 10] as const;
const UNITS = [
  { place: 'Sur la piste de saut en longueur graduée en mètres,', unit: 'm', what: 'le 1er saut', other: 'le 2e saut' },
  { place: 'Sur la jauge d’un bidon graduée en litres,', unit: 'L', what: 'le niveau avant', other: 'le niveau après' },
  {
    place: 'Sur la route d’une balade à vélo graduée en kilomètres,',
    unit: 'km',
    what: 'le départ',
    other: 'l’arrivée',
  },
] as const;

const lineFigure = (start: number, units: number, perUnit: number, points: readonly [string, Rational][]): Figure => ({
  kind: 'numberLine',
  min: start,
  max: start + units,
  subdivisions: perUnit,
  labels: Array.from({ length: units + 1 }, (_, i) => start + i),
  points: points.map(([name, at]) => ({ name, at: at.n / at.d })),
});

/** Rang d'une case dans l'unité (jamais sur un nombre écrit) : 1 à perUnit − 1, ou jusqu'à 2 × perUnit − 1. */
function slot(rng: Rng, perUnit: number, units: number): number {
  let k = rng.int(1, units * perUnit - 1);
  while (k % perUnit === 0) k = rng.int(1, units * perUnit - 1);
  return k;
}

function readingSteps(start: number, perUnit: number, k: number, value: Rational): string[] {
  const whole = Math.floor(k / perUnit);
  const rest = k % perUnit;
  const caseValue = r(1, perUnit);
  return [
    `Compte les cases entre ${start} et ${start + 1} : il y en a ${perUnit}.`,
    `Calcule la valeur d’une case : 1 ÷ ${perUnit} = ${fmt(caseValue)}.`,
    `Pars de ${start + whole} et avance de ${cases(rest)} : ${start + whole} + ${rest} × ${fmt(caseValue)}.`,
    `Lis l’abscisse du point : **${fmt(value)}**.`,
  ];
}

function abscisse12(rng: Rng, level: 1 | 2): QuestionDraft {
  const perUnit = level === 1 ? 10 : rng.pick(PER_UNIT);
  const start = rng.int(0, 8);
  const k = slot(rng, perUnit, 1);
  const value = r(start * perUnit + k, perUnit);
  const candidates: Candidate[] = [
    [
      fmt(r(start * 10 + k, 10)),
      r(start * 10 + k, 10),
      `Ici une case vaut ${fmt(r(1, perUnit))} : il y a ${perUnit} cases entre ${start} et ${start + 1}.`,
    ],
    [
      fmt(r((start + 1) * perUnit - k, perUnit)),
      r((start + 1) * perUnit - k, perUnit),
      `Tu as compté depuis ${start + 1}. Pars du nombre écrit à gauche du point, ${start}.`,
    ],
    [
      fmt(r(start * perUnit + k + 1, perUnit)),
      r(start * perUnit + k + 1, perUnit),
      `Tu as compté une case de trop : ne compte pas le trait de ${start}.`,
    ],
    [
      fmt(r(start * perUnit + k - 1, perUnit)),
      r(start * perUnit + k - 1, perUnit),
      `Tu as compté une case de moins : A est à ${cases(k)} de ${start}.`,
    ],
    [fmt(r(k, perUnit)), r(k, perUnit), `N’oublie pas la partie entière : A est après ${start}.`],
    [
      fmt(r(k)),
      r(k),
      `Tu as donné le nombre de cases. L’abscisse est un nombre de la droite : elle commence à ${start}.`,
    ],
  ];
  return {
    prompt:
      level === 1
        ? 'Choisis l’abscisse du point **A**.'
        : 'Parmi ces quatre nombres, choisis l’abscisse du point **A**.',
    figure: lineFigure(start, 1, perUnit, [['A', value]]),
    ...pickChoice(rng, fmt(value), value, candidates, level === 1 ? 3 : 4),
    hint: `Compte les cases entre ${start} et ${start + 1} : combien vaut une case ?`,
    steps: readingSteps(start, perUnit, k, value),
    targetSeconds: level === 1 ? 20 : 25,
  };
}

function abscisse34(rng: Rng, level: 3 | 4): QuestionDraft {
  const perUnit = level === 3 ? rng.pick(PER_UNIT) : 20;
  const units = level === 3 ? 2 : 1;
  const start = rng.int(0, level === 3 ? 20 : 12);
  const k = slot(rng, perUnit, units);
  const value = r(start * perUnit + k, perUnit);
  const whole = Math.floor(k / perUnit);
  return {
    prompt: level === 3 ? 'Écris l’abscisse du point **A**.' : 'Écris l’abscisse décimale du point **A**.',
    figure: lineFigure(start, units, perUnit, [['A', value]]),
    answer: num(value),
    traps: traps(value, [
      [r(start * 10 + k, 10), `Ici une case vaut ${fmt(r(1, perUnit))}, pas 0,1 : il y a ${perUnit} cases par unité.`],
      [r(start * perUnit + k + 1, perUnit), 'Ne compte pas le trait de départ : compte seulement les cases.'],
      [
        r((start + 1 + whole) * perUnit - (k % perUnit), perUnit),
        `Pars du nombre écrit à gauche du point, ${start + whole}, et non de celui de droite.`,
      ],
    ]),
    hint: `Compte les cases entre ${start} et ${start + 1} : combien vaut une case ?`,
    steps: readingSteps(start, perUnit, k, value),
    targetSeconds: level === 3 ? 30 : 40,
  };
}

function distance(rng: Rng): QuestionDraft {
  const perUnit = rng.pick(PER_UNIT);
  const start = rng.int(1, 6);
  // A avant B, tous deux dans les deux unités tracées et jamais sur un nombre écrit.
  const free = Array.from({ length: 2 * perUnit - 1 }, (_, i) => i + 1).filter((k) => k % perUnit !== 0);
  const ka = rng.pick(free.slice(0, -1));
  const kb = rng.pick(free.filter((k) => k > ka));
  const a = r(start * perUnit + ka, perUnit);
  const b = r(start * perUnit + kb, perUnit);
  const gap = sub(b, a);
  const c = rng.pick(UNITS);
  const caseValue = r(1, perUnit);
  return {
    prompt: `${c.place} A marque ${c.what} et B marque ${c.other}. Calcule la distance AB, en ${c.unit}.`,
    figure: lineFigure(start, 2, perUnit, [
      ['A', a],
      ['B', b],
    ]),
    answer: num(gap, c.unit),
    traps: traps(gap, [
      [add(a, b), 'La distance AB est l’écart entre les deux abscisses : on soustrait, on n’additionne pas.'],
      [b, 'B donne la position du point, pas la distance : retire l’abscisse de A.'],
      [r(kb - ka, 10), `Une case vaut ${fmt(caseValue)} ici, pas 0,1.`],
    ]),
    hint: `Lis d’abord l’abscisse de A, puis celle de B. Une case vaut 1 ÷ ${perUnit}.`,
    steps: [
      `Calcule la valeur d’une case : 1 ÷ ${perUnit} = ${fmt(caseValue)}.`,
      `Lis les abscisses : A = ${fmt(a)} et B = ${fmt(b)}.`,
      `Soustrais la plus petite à la plus grande : ${fmt(b)} − ${fmt(a)}.`,
      `Écris la distance AB : **${fmt(gap)} ${c.unit}**.`,
    ],
    targetSeconds: 50,
  };
}

const droiteDecimaux = skill(
  'm5-droite-decimaux',
  'Lire une abscisse décimale',
  'Sur une droite graduée : lire l’abscisse d’un point donné ; placer un point d’abscisse donnée',
  [
    'Avant de lire, trouve ce que vaut une case : compte les cases entre deux nombres écrits, pas les traits.',
    'Exemple : 10 cases entre 2 et 3, une case vaut 0,1 ; 5 cases, 0,2 ; 4 cases, 0,25 ; 2 cases, 0,5.',
    'Pars du nombre écrit juste avant le point et avance case par case.',
  ],
  sens(
    'savais-tu',
    'On peut lire une droite graduée en tiers, en quarts, en moitiés ou en dixièmes.',
    'Lire l’abscisse d’un point sur une droite graduée en tiers, en quarts, en moitiés, en dixièmes.',
  ),
  (rng, level) => {
    if (level <= 2) return abscisse12(rng, level as 1 | 2);
    if (level <= 4) return abscisse34(rng, level as 3 | 4);
    return distance(rng);
  },
);

/* ——— Coordonnées dans un repère ——— */

const grid = (lim: number, points: Extract<Figure, { kind: 'grid' }>['points'], more = {}): Figure => ({
  kind: 'grid',
  xMin: -lim,
  xMax: lim,
  yMin: -lim,
  yMax: lim,
  axes: true,
  points,
  ...more,
});

/** Erreurs typiques d'un placement : coordonnées inversées, signe de l'abscisse, signe de l'ordonnée. */
function pointTraps(x: number, y: number, lim: number): Trap[] {
  const wrong: Trap[] = [
    {
      point: { x: y, y: x },
      why: 'Abscisse et ordonnée inversées : on se déplace d’abord horizontalement (abscisse).',
    },
    { point: { x: -x, y }, why: 'Erreur de signe sur l’abscisse : négatif = à gauche.' },
    { point: { x, y: -y }, why: 'Erreur de signe sur l’ordonnée : négatif = vers le bas.' },
  ];
  return wrong.filter(
    (t) =>
      'point' in t && !(t.point.x === x && t.point.y === y) && Math.abs(t.point.x) <= lim && Math.abs(t.point.y) <= lim,
  );
}

/** Étapes pour placer ou lire un point : horizontal d'abord, puis vertical. */
function walk(x: number, y: number, last: string): string[] {
  return [
    'Pars du centre du repère : c’est l’origine.',
    x === 0
      ? 'Garde la même place à l’horizontale : l’abscisse est 0.'
      : `Avance de ${cases(Math.abs(x))} vers la ${x > 0 ? 'droite' : 'gauche'} (abscisse ${fmt(x)}).`,
    y === 0
      ? 'Garde la même place à la verticale : l’ordonnée est 0.'
      : `${y > 0 ? 'Monte' : 'Descends'} de ${cases(Math.abs(y))} (ordonnée ${fmt(y)}).`,
    last,
  ];
}

function coordonnees12(rng: Rng, level: 1 | 2): QuestionDraft {
  const lim = 5;
  const x = level === 1 ? rng.int(1, lim - 1) : nonZero(rng, -lim, lim);
  let y = level === 1 ? rng.int(1, lim - 1) : nonZero(rng, -lim, lim);
  if (y === x) y = level === 1 ? y + 1 : -y;
  const wrong = [
    { label: coord(y, x), why: 'On écrit d’abord l’abscisse (axe horizontal), puis l’ordonnée.' },
    level === 1
      ? { label: coord(x + 1, y), why: 'Tu as compté une case de trop : on part du centre, qui vaut 0.' }
      : { label: coord(-x, y), why: 'Le signe de l’abscisse est faux : à gauche, c’est négatif.' },
    { label: coord(x, -y), why: 'Le signe de l’ordonnée est faux : vers le bas, c’est négatif.' },
  ];
  const options = level === 1 ? wrong.slice(0, 2) : wrong;
  return {
    prompt:
      level === 1
        ? 'Choisis les coordonnées du point **A**.'
        : 'Parmi ces quatre propositions, choisis les coordonnées du point **A**.',
    figure: grid(lim, [{ name: 'A', x, y, color: 'accent' }]),
    ...choice(rng, coord(x, y), options),
    hint: 'Pars du centre : combien de cases à l’horizontale pour être sous (ou sur) A ? Puis combien à la verticale ?',
    steps: walk(x, y, `Écris les deux nombres, abscisse puis ordonnée : A**${coord(x, y)}**.`),
    targetSeconds: 20,
  };
}

function placer(rng: Rng, level: 3 | 4): QuestionDraft {
  const lim = level === 3 ? 5 : 8;
  let x = nonZero(rng, -lim, lim);
  let y = nonZero(rng, -lim, lim);
  if (level === 4) {
    // Cas moins fréquents : un point sur un axe, une fois sur trois.
    const onAxis = rng.int(0, 2);
    if (onAxis === 0) x = 0;
    if (onAxis === 1) y = 0;
  }
  if (x === y) y = y === 0 ? 1 : -y;
  const wording =
    level === 3 ? `placer le point B${coord(x, y)}` : `placer le point B d’abscisse ${fmt(x)} et d’ordonnée ${fmt(y)}`;
  return {
    prompt: `Touche le quadrillage pour ${wording}.`,
    figure: grid(lim, [], { pick: true }),
    answer: { kind: 'point', x, y },
    traps: pointTraps(x, y, lim),
    hint: `Pars du centre : d’abord ${fmt(x)} à l’horizontale, puis ${fmt(y)} à la verticale. Négatif = gauche ou bas.`,
    steps: walk(x, y, 'Touche le point où tu es arrivé : c’est **le point B, entouré en vert**.'),
    targetSeconds: level === 3 ? 25 : 35,
  };
}

function rectangle(rng: Rng): QuestionDraft {
  const lim = 6;
  // Aucun sommet sur un axe : chaque coordonnée garde ses pièges (signe, inversion).
  const side = (): [number, number] => {
    for (;;) {
      const a = rng.int(-5, 1);
      const b = a + rng.int(2, 5);
      if (a !== 0 && b !== 0) return [a, b];
    }
  };
  const [x1, x2] = side();
  const [y1, y2] = side();
  const verts = [
    { x: x1, y: y1 },
    { x: x2, y: y1 },
    { x: x2, y: y2 },
    { x: x1, y: y2 },
  ];
  const names = ['A', 'B', 'C', 'D'] as const;
  const hidden = rng.int(0, 3);
  const at = (i: number) => nth(verts, (i + 4) % 4);
  const target = at(hidden);
  const shown = verts.flatMap((v, i) =>
    i === hidden ? [] : [{ name: nth(names, i), ...v, color: 'accent' as const }],
  );
  const segments = names.flatMap((n, i): [string, string][] =>
    i === hidden || (i + 1) % 4 === hidden ? [] : [[n, nth(names, (i + 1) % 4)]],
  );
  // Voisins : l'un partage l'abscisse du sommet cherché, l'autre son ordonnée.
  const [sameX, sameY] = at(hidden - 1).x === target.x ? [hidden - 1, hidden + 1] : [hidden + 1, hidden - 1];
  const name = nth(names, hidden);
  const extra: Trap[] = [
    {
      point: at(hidden + 2),
      why: 'Ce point est déjà un sommet du rectangle : cherche le quatrième sommet.',
    },
  ];
  return {
    prompt: `ABCD est un rectangle dont les côtés sont parallèles aux axes. Touche le quadrillage pour placer le sommet ${name}.`,
    figure: grid(lim, shown, { segments, pick: true }),
    answer: { kind: 'point', x: target.x, y: target.y },
    traps: [...pointTraps(target.x, target.y, lim), ...extra].filter(
      (t) => 'point' in t && !(t.point.x === target.x && t.point.y === target.y),
    ),
    hint: 'Sur un rectangle aux côtés parallèles aux axes, deux sommets voisins partagent leur abscisse ou leur ordonnée.',
    steps: [
      `Repère les sommets voisins de ${name} : ${names[(sameX + 4) % 4]} et ${names[(sameY + 4) % 4]}.`,
      `Lis l’abscisse de ${names[(sameX + 4) % 4]} : ${fmt(target.x)}. ${name} est sur la même verticale.`,
      `Lis l’ordonnée de ${names[(sameY + 4) % 4]} : ${fmt(target.y)}. ${name} est sur la même horizontale.`,
      `Place le point d’abscisse ${fmt(target.x)} et d’ordonnée ${fmt(target.y)} : **${name}${coord(target.x, target.y)}**.`,
    ],
    targetSeconds: 50,
  };
}

const coordonnees = skill(
  'm5-coordonnees',
  'Coordonnées dans un repère',
  'Dans le plan muni d’un repère orthogonal : lire les coordonnées d’un point donné ; placer un point de coordonnées données',
  [
    'Les coordonnées s’écrivent (**abscisse** ; **ordonnée**) : d’abord l’horizontale, ensuite la verticale.',
    'Pour B(−3 ; 2), pars du centre : 3 cases vers la gauche, puis 2 vers le haut ; négatif = gauche ou bas.',
    'Astuce : on marche dans le couloir avant de prendre l’ascenseur.',
  ],
  sens(
    'usage',
    'Les coordonnées permettent de lire ou de placer n’importe quel point du plan.',
    'Dans le plan muni d’un repère orthogonal : lire les coordonnées d’un point donné ; placer un point de coordonnées données.',
  ),
  (rng, level: Level) => {
    if (level <= 2) return coordonnees12(rng, level as 1 | 2);
    if (level <= 4) return placer(rng, level as 3 | 4);
    return rectangle(rng);
  },
);

export const reperage: Chapter = {
  id: 'm5-reperage',
  subject: 'maths',
  grade: '5e',
  domain: 'geometrie',
  title: 'Repérage',
  skills: [droiteDecimaux, coordonnees],
};
