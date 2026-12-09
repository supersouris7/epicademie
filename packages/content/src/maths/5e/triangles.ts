import { choice, num, traps } from '../../build.ts';
import { add, fmt, mul, r, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Chapter, Figure, Level, QuestionDraft, Skill } from '../../types.ts';
import { sens } from './audit.ts';
import { TRIPLES } from './commun.ts';
import { notion } from './n01.ts';
import { pickChoice } from './fractionsOutils.ts';

/* ───────────────────────── Triangles (lot ma-5e-n06) ───────────────────────── */

/* ——— Somme des angles d'un triangle ——— */

/** Triangle (sommets A, B, C) à partir de deux angles en B et C, base BC horizontale. */
function triangleFromAngles(b: number, c: number) {
  const rad = Math.PI / 180;
  const base = 10;
  const ta = Math.tan(b * rad);
  const tc = Math.tan(c * rad);
  const x = (base * tc) / (ta + tc);
  const y = x * ta;
  return [
    { name: 'A', x, y },
    { name: 'B', x: 0, y: 0 },
    { name: 'C', x: base, y: 0 },
  ];
}

const VERTEX = ['A', 'B', 'C'] as const;

/** Deux angles connus (B et C) dont la somme n'est pas 90° (sinon deux propositions seraient égales). */
function twoAngles(rng: Rng): [number, number] {
  let b = rng.int(25, 80);
  let c = rng.int(25, 80);
  while (b + c === 90) {
    b = rng.int(25, 80);
    c = rng.int(25, 80);
  }
  return [b, c];
}

function thirdChoice(rng: Rng, level: 1 | 2): QuestionDraft {
  if (level === 1) {
    const [b, c] = twoAngles(rng);
    const a = 180 - b - c;
    return {
      prompt: 'Choisis la mesure de l’angle en A.',
      figure: { kind: 'polygon', vertices: triangleFromAngles(b, c), angleLabels: ['?', `${b}°`, `${c}°`] },
      ...pickChoice(
        rng,
        `${a}°`,
        r(a),
        [
          [
            `${b + c}°`,
            r(b + c),
            `${b}° + ${c}° = ${b + c}° : c’est la somme des deux angles connus, pas l’angle cherché.`,
          ],
          [`${360 - b - c}°`, r(360 - b - c), 'La somme des angles d’un triangle vaut 180°, pas 360°.'],
        ],
        3,
      ),
      hint: 'Les trois angles d’un triangle font 180° en tout. Combien manque-t-il ?',
      steps: [
        `Repère les deux angles connus : ${b}° et ${c}°.`,
        `Additionne-les : ${b}° + ${c}° = ${b + c}°. Retiens que les trois angles font 180°.`,
        `Calcule ce qui manque : 180° − ${b + c}° = **${a}°**.`,
      ],
      targetSeconds: 20,
    };
  }
  let b = rng.int(20, 70);
  while (b === 45) b = rng.int(20, 70);
  const c = 90 - b;
  return {
    prompt: `ABC est rectangle en A. L’angle en B mesure ${b}°. Choisis la mesure de l’angle en C.`,
    figure: {
      kind: 'polygon',
      vertices: triangleFromAngles(b, c),
      angleLabels: [null, `${b}°`, '?'],
      rightAngles: [0],
    },
    ...pickChoice(
      rng,
      `${c}°`,
      r(c),
      [
        [`${180 - b}°`, r(180 - b), 'Tu as oublié l’angle droit : B et C se partagent 90°, pas 180°.'],
        [`${b}°`, r(b), 'Le triangle n’est pas dit isocèle : B et C ne sont pas égaux en général.'],
        [`${90 + b}°`, r(90 + b), `Il faut soustraire : 180° − 90° − ${b}°.`],
      ],
      4,
    ),
    hint: 'Un angle droit mesure 90°. Les trois angles font 180° : que reste-t-il pour B et C ensemble ?',
    steps: [
      'Repère l’angle droit en A : il mesure 90°.',
      'Calcule ce qui reste pour B et C ensemble : 180° − 90° = 90°.',
      `Calcule C : 90° − ${b}° = **${c}°**.`,
    ],
    targetSeconds: 25,
  };
}

/** Saisie : un angle manquant, à une place variable (niveau 3). */
function thirdInput(rng: Rng): QuestionDraft {
  const known = rng.shuffle([0, 1, 2]);
  const missing = known[0] ?? 0;
  const [b, c] = twoAngles(rng);
  const measures = [180 - b - c, b, c];
  const given = [1, 2, 0].filter((i) => i !== missing);
  const [p, q] = given.map((i) => measures[i] ?? 0) as [number, number];
  // Les angles B et C fixent le tracé ; l'angle cherché est celui du sommet `missing`.
  const labels = measures.map((m, i) => (i === missing ? '?' : `${m}°`));
  const v = measures[missing] ?? 0;
  const name = VERTEX[missing];
  return {
    prompt: `Calcule la mesure de l’angle en ${name} (en °).`,
    figure: { kind: 'polygon', vertices: triangleFromAngles(b, c), angleLabels: labels },
    answer: num(v, '°'),
    traps: traps(r(v), [
      [p + q, `${p}° + ${q}° = ${p + q}° : c’est la somme des deux angles connus.`],
      [360 - p - q, 'La somme des angles d’un triangle vaut 180°, pas 360°.'],
    ]),
    hint: 'Les trois angles d’un triangle font 180° en tout. Combien manque-t-il ?',
    steps: [
      `Repère les deux angles connus : ${p}° et ${q}°.`,
      `Additionne-les : ${p}° + ${q}° = ${p + q}°.`,
      `Calcule l’angle en ${name} : 180° − ${p + q}° = **${v}°**.`,
    ],
    targetSeconds: 25,
  };
}

/** Triangles particuliers, sans figure (niveau 4). */
function particular(rng: Rng): QuestionDraft {
  const kind = rng.pick(['sommet', 'base', 'rectangle-isocele', 'equilateral', 'jumeau'] as const);
  if (kind === 'sommet') {
    const base = rng.int(25, 80);
    const apex = 180 - 2 * base;
    return {
      prompt: `ABC est isocèle en A et l’angle en A mesure ${apex}°. Calcule la mesure de l’angle en B (en °).`,
      answer: num(base, '°'),
      traps: traps(r(base), [
        [180 - apex, `Les deux angles à la base se partagent ${180 - apex}° : chacun vaut la moitié.`],
        [apex, 'L’angle en B est un angle de la base, pas celui du sommet.'],
      ]),
      hint: 'Isocèle en A : les angles en B et C sont égaux. Combien de degrés se partagent-ils ?',
      steps: [
        'Retiens : isocèle en A, donc les angles en B et C sont égaux.',
        `Calcule ce qui reste pour B et C : 180° − ${apex}° = ${180 - apex}°.`,
        `Partage en deux : ${180 - apex} ÷ 2 = **${base}°**.`,
      ],
      targetSeconds: 30,
    };
  }
  if (kind === 'base') {
    const base = rng.int(25, 80);
    const apex = 180 - 2 * base;
    return {
      prompt: `ABC est isocèle en A et l’angle en B mesure ${base}°. Calcule la mesure de l’angle en A (en °).`,
      answer: num(apex, '°'),
      traps: traps(r(apex), [
        [180 - base, `L’angle en C mesure aussi ${base}° : enlève-le aussi.`],
        [base, 'L’angle en A est celui du sommet : il est différent de ceux de la base.'],
      ]),
      hint: 'Isocèle en A : l’angle en C est égal à l’angle en B. Puis les trois angles font 180°.',
      steps: [
        `Retiens : isocèle en A, donc l’angle en C mesure aussi ${base}°.`,
        `Additionne B et C : ${base}° + ${base}° = ${2 * base}°.`,
        `Calcule A : 180° − ${2 * base}° = **${apex}°**.`,
      ],
      targetSeconds: 30,
    };
  }
  if (kind === 'rectangle-isocele') {
    return {
      prompt: 'ABC est rectangle et isocèle en A. Calcule la mesure de l’angle en B (en °).',
      answer: num(45, '°'),
      traps: traps(r(45), [
        [90, 'Il y a déjà un angle droit en A : les deux autres angles se partagent 90°.'],
        [60, 'Un triangle à trois angles de 60° est équilatéral, pas rectangle.'],
      ]),
      hint: 'L’angle en A mesure 90°. Les angles en B et C sont égaux : combien de degrés se partagent-ils ?',
      steps: [
        'Retiens : rectangle en A, donc l’angle en A mesure 90°.',
        'Calcule ce qui reste pour B et C : 180° − 90° = 90°.',
        'Partage en deux, car B et C sont égaux : 90 ÷ 2 = **45°**.',
      ],
      targetSeconds: 25,
    };
  }
  if (kind === 'equilateral') {
    return {
      prompt: 'ABC est un triangle équilatéral. Calcule la mesure de son angle en A (en °).',
      answer: num(60, '°'),
      traps: traps(r(60), [
        [90, 'Un triangle équilatéral n’a pas d’angle droit.'],
        [180, '180° est la somme des trois angles, pas un seul angle.'],
      ]),
      hint: 'Dans un triangle équilatéral, les trois angles sont égaux. Ils font 180° à eux trois.',
      steps: [
        'Retiens : équilatéral, donc les trois angles sont égaux.',
        'Partage la somme des angles en trois : 180 ÷ 3.',
        'Écris le résultat : **60°**.',
      ],
      targetSeconds: 20,
    };
  }
  const base = rng.int(25, 80);
  return {
    prompt: `ABC est isocèle en A et l’angle en B mesure ${base}°. Calcule la mesure de l’angle en C (en °).`,
    answer: num(base, '°'),
    traps: traps(r(base), [
      [180 - 2 * base, 'Ce serait l’angle en A. On te demande l’angle en C.'],
      [180 - base, 'Ce nombre n’est pas un angle du triangle : C est le jumeau de B.'],
    ]),
    hint: 'Isocèle en A : quels sont les deux angles jumeaux ?',
    steps: [
      'Retiens : isocèle en A, donc les angles en B et C sont jumeaux.',
      'Observe que B et C sont les angles à la base.',
      `Écris la mesure de C : **${base}°**.`,
    ],
    targetSeconds: 20,
  };
}

const OBJETS = ['panneau triangulaire', 'fanion', 'pignon de toit', 'voile de bateau'] as const;

/** Angle extérieur : somme des deux angles non adjacents (niveau 5). */
function exterior(rng: Rng): QuestionDraft {
  const obj = rng.pick(OBJETS);
  if (rng.next() < 0.5) {
    const x = rng.int(30, 80);
    const y = rng.int(30, 80);
    const z = 180 - x - y;
    const v = x + y;
    const tri = triangleFromAngles(y, z);
    const figure: Figure = {
      kind: 'polygon',
      vertices: tri,
      angleLabels: [`${x}°`, `${y}°`, null],
      extra: [{ from: { x: 10, y: 0 }, to: { x: 14, y: 0 } }],
    };
    return {
      prompt: `Sur le plan d’un ${obj} ABC, l’angle en A mesure ${x}° et l’angle en B ${y}°. On prolonge [BC] au-delà de C jusqu’en D. Calcule la mesure de l’angle ACD (en °).`,
      figure,
      answer: num(v, '°'),
      traps: traps(r(v), [
        [z, 'C’est l’angle intérieur ACB. L’angle ACD est son supplémentaire.'],
        [180 - y, 'Tu as oublié l’angle en A : ACD est le supplémentaire de ACB.'],
      ]),
      hint: 'Calcule d’abord l’angle ACB. Les angles ACB et ACD forment une ligne droite.',
      steps: [
        `Calcule l’angle ACB : 180° − ${x}° − ${y}° = ${z}°.`,
        `Observe que ACB et ACD forment une ligne droite : ils font 180° ensemble.`,
        `Calcule ACD : 180° − ${z}° = **${v}°**.`,
      ],
      targetSeconds: 50,
    };
  }
  const base = rng.int(30, 75);
  const apex = 180 - 2 * base;
  const v = 180 - base;
  const tri = triangleFromAngles(base, base);
  return {
    prompt: `Sur le plan d’un ${obj}, ABC est isocèle en A et l’angle en A mesure ${apex}°. On prolonge [BC] au-delà de C jusqu’en D. Calcule la mesure de l’angle ACD (en °).`,
    figure: {
      kind: 'polygon',
      vertices: tri,
      angleLabels: [`${apex}°`, null, null],
      ticks: [1, 0, 1],
      extra: [{ from: { x: 10, y: 0 }, to: { x: 14, y: 0 } }],
    },
    answer: num(v, '°'),
    traps: traps(r(v), [
      [base, 'C’est l’angle intérieur ACB. L’angle ACD est son supplémentaire.'],
      [180 - apex, 'Ce sont les deux angles de la base ensemble, pas un seul.'],
    ]),
    hint: 'Isocèle en A : calcule d’abord l’angle ACB, puis son supplémentaire.',
    steps: [
      `Calcule l’angle ACB, égal à l’angle en B : (180° − ${apex}°) ÷ 2 = ${base}°.`,
      'Observe que ACB et ACD forment une ligne droite : ils font 180° ensemble.',
      `Calcule ACD : 180° − ${base}° = **${v}°**.`,
    ],
    targetSeconds: 50,
  };
}

const somme: Skill = notion(
  'm5-triangle-angles',
  'Somme des angles d’un triangle',
  'Connaitre la somme des angles d’un triangle et savoir la démontrer. Construire des triangles à partir de données partielles',
  [
    'Dans un triangle, les trois angles font toujours 180° : l’angle qui manque vaut 180° − la somme des deux autres.',
    'Un triangle **isocèle** a deux angles égaux (à la base) ; un triangle **équilatéral** a trois angles de 60°.',
  ],
  [
    sens(
      'usage',
      'La somme des angles d’un triangle se démontre : tu apprends à le prouver.',
      'Connaitre la somme des angles d’un triangle et savoir la démontrer',
    ),
  ],
  (rng, level: Level) => {
    switch (level) {
      case 1:
        return thirdChoice(rng, 1);
      case 2:
        return thirdChoice(rng, 2);
      case 3:
        return thirdInput(rng);
      case 4:
        return particular(rng);
      default:
        return exterior(rng);
    }
  },
  { advice: 'brouillon' },
);

/* ——— Aire d'un triangle ——— */

interface Tri {
  readonly b: number;
  /** Hauteur. */
  readonly h: Rational;
  /** Côté oblique AB, ou rien. */
  readonly side: Rational | null;
  /** Abscisse du pied de la hauteur (négative : hors de la base). */
  readonly foot: number;
}

const area = (t: Tri) => mul(mul(r(t.b), t.h), r(1, 2));

function triangleFigure(t: Tri, unit: string): Figure {
  const hv = t.h.n / t.h.d;
  const foot = { x: t.foot, y: 0 };
  return {
    kind: 'polygon',
    vertices: [
      { name: 'A', x: t.foot, y: hv },
      { name: 'B', x: 0, y: 0 },
      { name: 'C', x: t.b, y: 0 },
    ],
    sideLabels: [t.side ? `${fmt(t.side)} ${unit}` : null, `${t.b} ${unit}`, null],
    extra: [
      { from: { x: t.foot, y: hv }, to: foot, label: `${fmt(t.h)} ${unit}`, rightAngleAtEnd: true },
      ...(t.foot < 0 ? [{ from: { x: 0, y: 0 }, to: foot }] : []),
    ],
  };
}

/** Triangle de la leçon : pied dans la base (niveaux 1-3) ou hors de la base (niveau 4). */
function triangleOf(rng: Rng, level: Level): Tri {
  if (level === 1) {
    let b = 2 * rng.int(2, 6);
    let h = rng.int(2, 9);
    // Évite les mesures qui rendraient deux propositions égales.
    while ((b - 2) * (h - 2) === 4) {
      b = 2 * rng.int(2, 6);
      h = rng.int(2, 9);
    }
    return { b, h: r(h), side: null, foot: rng.int(1, Math.max(1, b - 1)) };
  }
  const [tf, th, ts] = rng.pick(TRIPLES);
  if (level === 4) {
    const k = rng.pick([r(1), r(1, 2)]);
    return {
      b: rng.int(4, 12),
      h: mul(r(th), k),
      side: mul(r(ts), k),
      foot: -((tf * k.n) / k.d),
    };
  }
  return { b: tf + rng.int(1, 6), h: r(th), side: r(ts), foot: tf };
}

/** Retire un tirage qui ne laisse pas assez de propositions distinctes. */
function retry(draw: () => QuestionDraft): QuestionDraft {
  for (let attempt = 0; attempt < 30; attempt++) {
    try {
      return draw();
    } catch (error) {
      if (!(error instanceof Error) || !error.message.startsWith('Pas assez de propositions')) throw error;
    }
  }
  return draw();
}

function areaFigure(rng: Rng, level: Level): QuestionDraft {
  return retry(() => areaOnce(rng, level));
}

function areaOnce(rng: Rng, level: Level): QuestionDraft {
  const t = triangleOf(rng, level);
  const a = area(t);
  const bh = mul(r(t.b), t.h);
  const slanted = t.side ? mul(mul(r(t.b), t.side), r(1, 2)) : null;
  const common = {
    figure: triangleFigure(t, 'cm'),
    hint: 'Repère la hauteur : c’est le trait en pointillés avec l’angle droit. Puis base × hauteur ÷ 2.',
    steps: [
      `Repère la base (${t.b} cm) et la hauteur (${fmt(t.h)} cm), le pointillé à angle droit.${t.side ? ` Le côté penché (${fmt(t.side)} cm) n’est pas la hauteur.` : ''}`,
      `Calcule le rectangle de même base et de même hauteur : ${t.b} × ${fmt(t.h)} = ${fmt(bh)}.`,
      `Prends la moitié : ${fmt(bh)} ÷ 2 = **${fmt(a)} cm^2**.`,
    ],
    targetSeconds: 30,
  } as const;
  if (level <= 2) {
    const around = mul(r(2), add(r(t.b), t.h));
    const wrong: [string, Rational, string][] = [
      [`${fmt(bh)} cm^2`, bh, 'Il manque la division par 2 : un triangle est la moitié d’un rectangle.'],
      ...(slanted && t.side
        ? ([
            [
              `${fmt(slanted)} cm^2`,
              slanted,
              `Le côté de ${fmt(t.side)} cm n’est pas la hauteur : la hauteur est perpendiculaire à la base.`,
            ],
            [
              `${fmt(mul(r(t.b), t.side))} cm^2`,
              mul(r(t.b), t.side),
              'Le côté penché n’est pas la hauteur, et il manque la division par 2.',
            ],
          ] as [string, Rational, string][])
        : ([
            [
              `${fmt(add(r(t.b), t.h))} cm^2`,
              add(r(t.b), t.h),
              'Une aire se calcule avec un produit, pas avec une somme.',
            ],
          ] as [string, Rational, string][])),
      [`${fmt(around)} cm^2`, around, 'Tu as additionné les longueurs : c’est un périmètre, pas une aire.'],
    ];
    return {
      prompt:
        level === 1
          ? 'Choisis l’aire de ce triangle (en cm^2).'
          : 'Parmi les valeurs proposées, choisis l’aire de ce triangle (en cm^2).',
      ...common,
      ...pickChoice(rng, `${fmt(a)} cm^2`, a, wrong, level === 1 ? 3 : 4),
    };
  }
  return {
    prompt:
      level === 3
        ? 'Calcule l’aire de ce triangle (en cm^2).'
        : 'La hauteur est tracée hors de la base. Calcule l’aire de ce triangle (en cm^2).',
    ...common,
    steps:
      level === 4
        ? [
            common.steps[0],
            'Observe que la hauteur tombe hors de la base, sur son prolongement : la formule ne change pas.',
            common.steps[1],
            common.steps[2],
          ]
        : common.steps,
    answer: num(a, 'cm^2'),
    traps: traps(a, [
      [bh, 'Il manque la division par 2.'],
      ...(slanted && t.side
        ? ([
            [slanted, `Le côté de ${fmt(t.side)} cm n’est pas la hauteur : la hauteur est perpendiculaire à la base.`],
          ] as [Rational, string][])
        : []),
    ]),
  };
}

const VOILES = [
  { thing: 'une voile de bateau', unit: 'm' },
  { thing: 'un fanion', unit: 'dm' },
  { thing: 'un pignon de maison', unit: 'm' },
  { thing: 'un panneau de signalisation', unit: 'dm' },
] as const;

function areaProblem(rng: Rng): QuestionDraft {
  const kind = rng.pick(['direct', 'inverse', 'unites'] as const);
  const ctx = rng.pick(VOILES);
  if (kind === 'direct') {
    const b = r(rng.int(21, 79), 10);
    const h = r(2 * rng.int(2, 6));
    const a = mul(mul(b, h), r(1, 2));
    return {
      prompt: `${ctx.thing.charAt(0).toUpperCase()}${ctx.thing.slice(1)} est un triangle de base ${fmt(b)} ${ctx.unit} et de hauteur ${fmt(h)} ${ctx.unit}. Calcule son aire (en ${ctx.unit}^2).`,
      answer: num(a, `${ctx.unit}^2`),
      traps: traps(a, [
        [mul(b, h), 'Tu as calculé l’aire d’un rectangle : le triangle en est la moitié.'],
        [r(Math.round((b.n / b.d + h.n / h.d) * 100), 100), 'Une aire se calcule avec un produit, pas avec une somme.'],
      ]),
      hint: 'Un triangle est la moitié d’un rectangle de même base et de même hauteur.',
      steps: [
        `Repère la base (${fmt(b)} ${ctx.unit}) et la hauteur (${fmt(h)} ${ctx.unit}).`,
        `Multiplie : ${fmt(b)} × ${fmt(h)} = ${fmt(mul(b, h))}.`,
        `Prends la moitié : **${fmt(a)} ${ctx.unit}^2**.`,
      ],
      targetSeconds: 45,
    };
  }
  if (kind === 'inverse') {
    const b = 2 * rng.int(3, 9);
    const h = rng.int(3, 14);
    const a = (b * h) / 2;
    return {
      prompt: `Un triangle a une aire de ${a} cm^2 et une base de ${b} cm. Calcule sa hauteur (en cm).`,
      answer: num(h, 'cm'),
      traps: traps(r(h), [
        [r(a, b), 'Un triangle est la moitié d’un rectangle : double l’aire avant de diviser.'],
        [a - b, 'Une division, pas une soustraction.'],
      ]),
      hint: 'Aire = base × hauteur ÷ 2. Pense à l’opération inverse pour retrouver la hauteur.',
      steps: [
        `Observe : le rectangle de même base a une aire double, soit ${a} × 2 = ${2 * a} cm^2.`,
        `Divise cette aire par la base : ${2 * a} ÷ ${b}.`,
        `Écris la hauteur : **${h} cm**.`,
      ],
      targetSeconds: 50,
    };
  }
  const bcm = 10 * rng.int(4, 15);
  const hm = r(2 * rng.int(6, 14), 10);
  const a = mul(mul(r(bcm, 100), hm), r(1, 2));
  return {
    prompt: `Un triangle a une base de ${bcm} cm et une hauteur de ${fmt(hm)} m. Calcule son aire (en m^2).`,
    answer: num(a, 'm^2'),
    traps: traps(a, [
      [mul(mul(r(bcm), hm), r(1, 2)), 'Mélange d’unités : convertis la base en mètres avant de calculer.'],
      [mul(r(bcm, 100), hm), 'Il manque la division par 2.'],
    ]),
    hint: 'Convertis d’abord la base en mètres : 1 m = 100 cm.',
    steps: [
      `Convertis la base en mètres : ${bcm} cm = ${fmt(r(bcm, 100))} m.`,
      `Multiplie par la hauteur : ${fmt(r(bcm, 100))} × ${fmt(hm)} = ${fmt(mul(r(bcm, 100), hm))}.`,
      `Prends la moitié : **${fmt(a)} m^2**.`,
    ],
    targetSeconds: 60,
  };
}

const aire: Skill = notion(
  'm5-triangle-aire',
  'Aire d’un triangle',
  'Calculer l’aire d’un triangle',
  [
    'Un triangle est la moitié d’un rectangle : aire = base × **hauteur** ÷ 2.',
    'La hauteur fait un angle droit avec la base : un côté penché n’est pas la hauteur !',
  ],
  [
    sens(
      'usage',
      'On fait aussi des preuves avec les aires, en géométrie.',
      'travailler en fil rouge des preuves utilisant les aires',
    ),
  ],
  (rng, level: Level) => (level === 5 ? areaProblem(rng) : areaFigure(rng, level)),
  { advice: 'brouillon' },
);

/* ——— Hauteurs, médianes, médiatrices ——— */

type Line = 'hauteur' | 'médiane' | 'médiatrice';
const LINE_NAMES = ['une hauteur', 'une médiane', 'une médiatrice', 'une bissectrice'] as const;

const WHY_LINE: Readonly<Record<Line, string>> = {
  hauteur: 'Elle part du sommet A et fait un angle droit avec [BC] : c’est une hauteur.',
  médiane: 'Elle relie A au milieu de [BC] (codage) : c’est une médiane.',
  médiatrice: 'Elle coupe [BC] en son milieu avec un angle droit : c’est une médiatrice.',
};

function lineFigure(rng: Rng, kind: Line): Figure {
  // Jamais au milieu : sinon la hauteur et la médiane issues de A se confondent.
  const ax = rng.pick([2, 3, 4, 6, 7, 8]);
  const ay = rng.int(5, 9);
  const vertices = [
    { name: 'A', x: ax, y: ay },
    { name: 'B', x: 0, y: 0 },
    { name: 'C', x: 10, y: 0 },
  ];
  const extra =
    kind === 'hauteur'
      ? { from: { x: ax, y: ay }, to: { x: ax, y: 0 }, rightAngleAtEnd: true }
      : kind === 'médiane'
        ? { from: { x: ax, y: ay }, to: { x: 5, y: 0 }, midpointOf: [1, 2] as const }
        : {
            from: { x: 5, y: 6 },
            to: { x: 5, y: 0 },
            rightAngleAtEnd: true,
            midpointOf: [1, 2] as const,
            infinite: true,
          };
  return { kind: 'polygon', vertices, extra: [extra] };
}

const LINE_DEF: Readonly<Record<Line, readonly string[]>> = {
  hauteur: [
    'Elle part d’un sommet et fait un angle droit avec le côté opposé.',
    'C’est le segment issu d’un sommet, perpendiculaire au côté opposé.',
  ],
  médiane: [
    'Elle joint un sommet au milieu du côté opposé.',
    'C’est le segment qui relie un sommet au milieu du côté d’en face.',
  ],
  médiatrice: [
    'Elle coupe un côté en son milieu, à angle droit.',
    'C’est la droite perpendiculaire à un côté en son milieu.',
  ],
};

function nameLine(rng: Rng, level: 1 | 2): QuestionDraft {
  const kinds: readonly Line[] = level === 1 ? ['hauteur', 'médiane'] : ['hauteur', 'médiane', 'médiatrice'];
  const kind = rng.pick(kinds);
  const correct = `une ${kind}`;
  const pool = level === 1 ? LINE_NAMES.slice(0, 3) : LINE_NAMES;
  return {
    prompt: 'Choisis le nom de la droite en pointillés.',
    figure: lineFigure(rng, kind),
    ...choice(
      rng,
      correct,
      pool.filter((n) => n !== correct).map((label) => ({ label, why: WHY_LINE[kind] })),
    ),
    hint: 'Regarde les codages : un angle droit (petit carré) ? un milieu (petits traits) ? La droite part-elle d’un sommet ?',
    steps: [
      'Observe les codages : le petit carré marque un angle droit, les petits traits marquent un milieu.',
      kind === 'hauteur'
        ? 'Remarque : la droite part du sommet A et fait un angle droit avec [BC]. Il n’y a pas de milieu.'
        : kind === 'médiane'
          ? 'Remarque : la droite part du sommet A et arrive au milieu de [BC]. Il n’y a pas d’angle droit.'
          : 'Remarque : la droite coupe [BC] en son milieu, avec un angle droit. Elle ne part pas d’un sommet.',
      `Écris le nom : **${correct}**.`,
    ],
    targetSeconds: 20,
  };
}

function matchLines(rng: Rng): QuestionDraft {
  const kinds: Line[] = ['hauteur', 'médiane', 'médiatrice'];
  let shown = rng.shuffle(kinds);
  // Jamais déjà en face : la deuxième colonne n'a pas l'ordre de la première.
  while (shown.every((k, i) => k === kinds[i])) shown = rng.shuffle(kinds);
  return {
    prompt: `Associe chaque description à son nom : ${shown.map((k) => `une ${k}`).join(', ')}.`,
    answer: {
      kind: 'match',
      left: kinds.map((k) => LINE_DEF[k][0] ?? ''),
      right: shown.map((k) => `une ${k}`),
      pairs: kinds.map((k) => shown.indexOf(k)),
    },
    traps: [],
    hint: 'Cherche les mots clés : « angle droit », « milieu », ou les deux à la fois.',
    steps: [
      'Repère dans chaque description les mots « angle droit » et « milieu ».',
      'Associe : angle droit seul = hauteur ; milieu seul = médiane ; les deux = médiatrice.',
      'Vérifie que chaque nom est utilisé une seule fois : **hauteur, médiane, médiatrice**.',
    ],
    targetSeconds: 40,
  };
}

function lineProperty(rng: Rng): QuestionDraft {
  const kind = rng.pick(['nom', 'aire', 'distance'] as const);
  if (kind === 'nom') {
    const k = rng.pick(['hauteur', 'médiane', 'médiatrice'] as const);
    const plain = k.normalize('NFD').replace(/\p{M}/gu, '');
    const accepted = [...new Set([k, `une ${k}`, `la ${k}`, plain, `une ${plain}`, `la ${plain}`])];
    return {
      prompt: `Écris le nom de cette droite remarquable d’un triangle : « ${rng.pick(LINE_DEF[k])} »`,
      answer: { kind: 'text', accepted },
      traps: (['hauteur', 'médiane', 'médiatrice'] as const)
        .filter((x) => x !== k)
        .map((x) => ({ text: x, why: `Une ${x} : ${LINE_DEF[x][0]?.toLowerCase()}` })),
      hint: 'Cherche les mots clés : « angle droit », « milieu », ou les deux à la fois.',
      steps: [
        'Repère les mots clés de la description : angle droit, milieu.',
        `Rappelle-toi : ${LINE_DEF[k][0]?.toLowerCase()}`,
        `Écris le nom : **${k}**.`,
      ],
      targetSeconds: 25,
    };
  }
  if (kind === 'aire') {
    const half = rng.int(6, 48);
    return {
      prompt: `Dans le triangle ABC, M est le milieu de [BC]. L’aire du triangle ABM mesure ${half} cm^2. Calcule l’aire de ABC (en cm^2).`,
      answer: num(2 * half, 'cm^2'),
      traps: traps(r(2 * half), [
        [half, 'ABM n’est qu’une moitié : ABC est le triangle entier.'],
        [half * half, 'Il faut doubler, pas multiplier par lui-même.'],
      ]),
      hint: 'La médiane [AM] partage le triangle en deux triangles de même aire.',
      steps: [
        'Retiens : la médiane [AM] partage ABC en deux triangles de même aire.',
        `Observe que ABM et ACM ont chacun ${half} cm^2.`,
        `Additionne : ${half} + ${half} = **${2 * half} cm^2**.`,
      ],
      targetSeconds: 25,
    };
  }
  const d = 2 * rng.int(2, 6);
  return {
    prompt: `Les trois médiatrices du triangle ABC se coupent en O. OA = ${d} cm. Calcule OC (en cm).`,
    answer: num(d, 'cm'),
    traps: traps(r(d), [
      [2 * d, 'O est à la même distance des trois sommets : pas le double.'],
      [d / 2, 'O est à la même distance des trois sommets : pas la moitié.'],
    ]),
    hint: 'O est le centre du cercle circonscrit : que dire des distances OA, OB et OC ?',
    steps: [
      'Retiens : les médiatrices se coupent au centre du cercle circonscrit.',
      'Observe que O est à la même distance des trois sommets A, B et C.',
      `Écris la distance : OC = OA = **${d} cm**.`,
    ],
    targetSeconds: 25,
  };
}

function particularTriangle(rng: Rng): QuestionDraft {
  const kind = rng.pick(['moitie', 'entier', 'angle', 'equilateral'] as const);
  if (kind === 'moitie') {
    const bc = 2 * rng.int(3, 14);
    return {
      prompt: `ABC est isocèle en A. La hauteur issue de A coupe [BC] en H. BC = ${bc} cm. Calcule BH (en cm).`,
      answer: num(bc / 2, 'cm'),
      traps: traps(r(bc / 2), [
        [bc, 'BC est le côté entier : H est son milieu, donc BH en est la moitié.'],
        [bc * 2, 'BH est plus petit que BC, pas plus grand.'],
      ]),
      hint: 'Dans un triangle isocèle, la hauteur issue du sommet est aussi une médiane.',
      steps: [
        'Retiens : dans un triangle isocèle, la hauteur issue de A est aussi la médiane.',
        'Observe que H est donc le milieu de [BC].',
        `Calcule BH : ${bc} ÷ 2 = **${bc / 2} cm**.`,
      ],
      targetSeconds: 30,
    };
  }
  if (kind === 'entier') {
    const bh = rng.int(3, 14);
    return {
      prompt: `ABC est isocèle en A. La hauteur issue de A coupe [BC] en H. BH = ${bh} cm. Calcule BC (en cm).`,
      answer: num(2 * bh, 'cm'),
      traps: traps(r(2 * bh), [
        [bh, 'BH n’est que la moitié de BC.'],
        [bh * bh, 'Il faut doubler, pas multiplier BH par lui-même.'],
      ]),
      hint: 'Dans un triangle isocèle, la hauteur issue du sommet est aussi une médiane.',
      steps: [
        'Retiens : dans un triangle isocèle, la hauteur issue de A est aussi la médiane.',
        'Observe que H est donc le milieu de [BC].',
        `Calcule BC : ${bh} × 2 = **${2 * bh} cm**.`,
      ],
      targetSeconds: 30,
    };
  }
  if (kind === 'angle') {
    return {
      prompt: 'ABC est isocèle en A. M est le milieu de [BC]. Calcule la mesure de l’angle AMB (en °).',
      answer: num(90, '°'),
      traps: traps(r(90), [
        [60, 'Ce serait un angle de triangle équilatéral : ici, l’angle est AMB.'],
        [180, 'AMB est un angle du triangle ABM, pas un angle plat.'],
      ]),
      hint: 'Dans un triangle isocèle, la médiane issue du sommet est aussi une hauteur.',
      steps: [
        'Retiens : dans un triangle isocèle, la médiane issue de A est aussi la hauteur.',
        'Observe que [AM] est donc perpendiculaire à [BC].',
        'Conclus : l’angle AMB est un angle droit, **90°**.',
      ],
      targetSeconds: 25,
    };
  }
  const side = 2 * rng.int(3, 12);
  return {
    prompt: `ABC est équilatéral, de côté ${side} cm. La médiane issue de A coupe [BC] en M. Calcule BM (en cm).`,
    answer: num(side / 2, 'cm'),
    traps: traps(r(side / 2), [
      [side, 'BM est la moitié du côté [BC], pas le côté entier.'],
      [side * 2, 'BM est plus petit que BC, pas plus grand.'],
    ]),
    hint: 'M est le milieu de [BC] : que vaut la moitié de BC ?',
    steps: [
      'Retiens : une médiane joint un sommet au milieu du côté opposé.',
      'Observe que M est donc le milieu de [BC].',
      `Calcule BM : ${side} ÷ 2 = **${side / 2} cm**.`,
    ],
    targetSeconds: 25,
  };
}

const LIEUX = [
  ['terrain', 'une clôture'],
  ['champ', 'un chemin'],
  ['jardin', 'une haie'],
] as const;

function lineContext(rng: Rng): QuestionDraft {
  if (rng.next() < 0.5) {
    const [lieu, trait] = rng.pick(LIEUX);
    const b = 4 * rng.int(3, 8);
    const h = rng.int(6, 20);
    const v = (b * h) / 4;
    return {
      prompt: `Un ${lieu} triangulaire ABC a une base [BC] de ${b} m et une hauteur de ${h} m. ${trait.charAt(0).toUpperCase()}${trait.slice(1)} joint A au milieu M de [BC]. Calcule l’aire de la parcelle ABM (en m^2).`,
      answer: num(v, 'm^2'),
      traps: traps(r(v), [
        [(b * h) / 2, `C’est l’aire du ${lieu} entier : ABM n’en est qu’une moitié.`],
        [b * h, 'Tu as calculé l’aire d’un rectangle de même base et de même hauteur.'],
      ]),
      hint: 'Calcule d’abord l’aire de ABC, puis rappelle-toi ce que fait une médiane.',
      steps: [
        `Calcule l’aire de ABC : ${b} × ${h} ÷ 2 = ${(b * h) / 2} m^2.`,
        'Retiens : la médiane [AM] partage ABC en deux triangles de même aire.',
        `Calcule la moitié : ${(b * h) / 2} ÷ 2 = **${v} m^2**.`,
      ],
      targetSeconds: 60,
    };
  }
  const place = rng.pick([
    ['trois villages A, B et C', 'une école', 'des villages'],
    ['trois maisons A, B et C', 'un puits', 'des maisons'],
    ['trois antennes A, B et C', 'un pylône', 'des antennes'],
  ] as const);
  return {
    prompt: `On veut placer ${place[1]} à la même distance de ${place[0]}. Écris le nom des droites à tracer dans le triangle ABC pour trouver ce point.`,
    answer: {
      kind: 'text',
      accepted: [
        'médiatrices',
        'les médiatrices',
        'des médiatrices',
        'les trois médiatrices',
        'les médiatrices des côtés',
        'médiatrice',
        'mediatrices',
        'les mediatrices',
      ],
    },
    traps: [
      { text: 'hauteurs', why: 'Les hauteurs se coupent en un point, mais pas à la même distance des trois sommets.' },
      { text: 'médianes', why: 'Les médianes se coupent au centre de gravité, pas à égale distance des sommets.' },
    ],
    hint: 'Le centre du cercle circonscrit est à la même distance des trois sommets. Quelles droites le donnent ?',
    steps: [
      'Repère ce que l’on cherche : un point à la même distance de A, B et C.',
      'Retiens : c’est le centre du cercle circonscrit au triangle.',
      'Écris le nom des droites qui se coupent en ce point : **les médiatrices**.',
    ],
    targetSeconds: 40,
  };
}

const droites: Skill = notion(
  'm5-droites-remarquables',
  'Hauteurs, médianes, médiatrices',
  'Définir et tracer les hauteurs dans un triangle. Définir et tracer les médianes dans un triangle. Connaitre les propriétés des médiatrices et du cercle circonscrit dans le cas de triangles particuliers',
  [
    'Une **hauteur** part d’un sommet et tombe à angle droit sur le côté opposé ; une **médiane d’un triangle** joint un sommet au milieu du côté opposé.',
    'Une **médiatrice** coupe un côté en son milieu, à angle droit ; les trois se coupent au centre du **cercle circonscrit**.',
    'Une médiane partage le triangle en deux triangles de même aire.',
  ],
  [
    sens(
      'savais-tu',
      'Les trois hauteurs d’un triangle se croisent toujours en un même point.',
      'Savoir que les hauteurs d’un triangle sont concourantes',
    ),
  ],
  (rng, level: Level) => {
    switch (level) {
      case 1:
        return nameLine(rng, 1);
      case 2:
        return rng.next() < 0.5 ? nameLine(rng, 2) : matchLines(rng);
      case 3:
        return lineProperty(rng);
      case 4:
        return particularTriangle(rng);
      default:
        return lineContext(rng);
    }
  },
);

export const triangles: Chapter = {
  id: 'm5-triangles',
  subject: 'maths',
  grade: '5e',
  domain: 'geometrie',
  title: 'Triangles',
  skills: [somme, aire, droites],
};
