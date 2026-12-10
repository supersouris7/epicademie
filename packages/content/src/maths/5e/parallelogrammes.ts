import { choice, num, traps } from '../../build.ts';
import { add, dec, fmt, mul, r, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Chapter, Figure, Level, QuestionDraft, Skill } from '../../types.ts';
import { sens } from './audit.ts';
import { TRIPLES } from './commun.ts';
import { pickChoice } from './fractionsOutils.ts';
import { notion } from './n01.ts';

/* ───────────────────────── Parallélogrammes (lot ma-5e-n06) ───────────────────────── */

/* ——— Propriétés des parallélogrammes ——— */

/** Vraies pour tout parallélogramme. */
const ALWAYS = [
  'Ses côtés opposés sont parallèles.',
  'Ses côtés opposés ont la même longueur.',
  'Ses diagonales se coupent en leur milieu.',
] as const;
/** Fausses en général : propriétés d'un parallélogramme particulier. */
const SPECIAL = [
  ['Ses quatre angles sont droits.', 'C’est une propriété du rectangle, pas de tous les parallélogrammes.'],
  ['Ses quatre côtés ont la même longueur.', 'C’est une propriété du losange, pas de tous les parallélogrammes.'],
  ['Ses diagonales ont la même longueur.', 'C’est une propriété du rectangle, pas de tous les parallélogrammes.'],
  ['Ses diagonales sont perpendiculaires.', 'C’est une propriété du losange, pas de tous les parallélogrammes.'],
] as const;

function propertyChoice(rng: Rng): QuestionDraft {
  const right = rng.pick(ALWAYS);
  const wrong = rng.shuffle(SPECIAL).slice(0, 2);
  return {
    prompt: 'Choisis la propriété vraie pour tous les parallélogrammes.',
    ...choice(
      rng,
      right,
      wrong.map(([label, why]) => ({ label, why })),
    ),
    hint: 'Pense à un parallélogramme penché, sans angle droit : quelle propriété reste vraie ?',
    steps: [
      'Imagine un parallélogramme penché : il n’a ni angle droit, ni quatre côtés égaux.',
      'Élimine les propriétés qui ne sont vraies que pour un rectangle ou un losange.',
      `Garde la propriété qui reste toujours vraie : **${right}**`,
    ],
    targetSeconds: 20,
  };
}

const NATURES = [
  { name: 'un parallélogramme', rank: 0, text: 'se coupent en leur milieu' },
  { name: 'un rectangle', rank: 1, text: 'se coupent en leur milieu et ont la même longueur' },
  { name: 'un losange', rank: 1, text: 'se coupent en leur milieu et sont perpendiculaires' },
  {
    name: 'un carré',
    rank: 2,
    text: 'se coupent en leur milieu, ont la même longueur et sont perpendiculaires',
  },
] as const;

function nearestName(rng: Rng): QuestionDraft {
  const c = rng.pick(NATURES);
  return {
    prompt: `Les diagonales d’un quadrilatère ${c.text}. Choisis son nom le plus précis.`,
    ...choice(
      rng,
      c.name,
      NATURES.filter((x) => x.name !== c.name).map((x) => ({
        label: x.name,
        why:
          x.rank < c.rank
            ? `${x.name.charAt(0).toUpperCase()}${x.name.slice(1)} est vrai, mais pas le plus précis : une autre propriété est donnée.`
            : `Il manque une propriété pour affirmer que c’est ${x.name}.`,
      })),
    ),
    hint: 'Milieu commun : parallélogramme. Même longueur : rectangle. En croix : losange. Les deux : carré.',
    steps: [
      'Repère la propriété de base : des diagonales qui se coupent en leur milieu donnent un parallélogramme.',
      c.rank === 0
        ? 'Observe qu’aucune autre propriété n’est donnée : on ne peut pas dire plus.'
        : c.name === 'un rectangle'
          ? 'Ajoute « même longueur » : c’est la marque du rectangle.'
          : c.name === 'un losange'
            ? 'Ajoute « perpendiculaires » : c’est la marque du losange.'
            : 'Ajoute « même longueur » (rectangle) et « perpendiculaires » (losange) : les deux à la fois.',
      `Écris le nom le plus précis : **${c.name}**.`,
    ],
    targetSeconds: 30,
  };
}

function lengthOf(rng: Rng): QuestionDraft {
  const kind = rng.pick(['AO', 'BD', 'CD', 'AD'] as const);
  const n = 2 * rng.int(2, 7);
  const facts = {
    AO: [`AC = ${2 * n} cm`, 'AO', n, 'Les diagonales se coupent en leur milieu : O est le milieu de [AC].'],
    BD: [`BO = ${n} cm`, 'BD', 2 * n, 'Les diagonales se coupent en leur milieu : O est le milieu de [BD].'],
    CD: [`AB = ${n} cm`, 'CD', n, 'Les côtés opposés [AB] et [CD] ont la même longueur.'],
    AD: [`BC = ${n} cm`, 'AD', n, 'Les côtés opposés [BC] et [AD] ont la même longueur.'],
  } as const;
  const [given, asked, v, rule] = facts[kind];
  const diag = kind === 'AO' || kind === 'BD';
  return {
    prompt: `ABCD est un parallélogramme${diag ? ' de centre O' : ''}. ${given}. Calcule ${asked} (en cm).`,
    answer: num(v, 'cm'),
    traps: traps(
      r(v),
      diag
        ? [
            [
              kind === 'AO' ? 2 * n : n,
              'Vérifie : O est le milieu, donc la diagonale entière est le double de sa moitié.',
            ],
            [n * n, 'Il s’agit de doubler ou de partager en deux, pas de multiplier par lui-même.'],
          ]
        : [
            [2 * n, 'Les côtés opposés ont la même longueur : pas le double.'],
            [n / 2, 'Les côtés opposés ont la même longueur : pas la moitié.'],
          ],
    ),
    hint: diag
      ? 'Que dit-on des diagonales d’un parallélogramme ?'
      : 'Que dit-on des côtés opposés d’un parallélogramme ?',
    steps: [
      `Repère ce que l’on sait : ${given}.`,
      `Retiens : ${rule.charAt(0).toLowerCase()}${rule.slice(1)}`,
      kind === 'AO'
        ? `Calcule la moitié : ${2 * n} ÷ 2 = **${n} cm**.`
        : kind === 'BD'
          ? `Calcule le double : ${n} × 2 = **${2 * n} cm**.`
          : `Écris la même longueur : **${n} cm**.`,
    ],
    targetSeconds: 25,
  };
}

const CASES = [
  {
    name: 'parallélogramme',
    accepted: ['parallélogramme', 'parallelogramme'],
    facts: (a: number, b: number) =>
      `se coupent en leur milieu, mesurent ${a} cm et ${b} cm, et ne sont pas perpendiculaires`,
    equal: false,
    perpendicular: false,
  },
  {
    name: 'rectangle',
    accepted: ['rectangle'],
    facts: (a: number) =>
      `se coupent en leur milieu, mesurent toutes les deux ${a} cm, et ne sont pas perpendiculaires`,
    equal: true,
    perpendicular: false,
  },
  {
    name: 'losange',
    accepted: ['losange'],
    facts: (a: number, b: number) => `se coupent en leur milieu, mesurent ${a} cm et ${b} cm, et sont perpendiculaires`,
    equal: false,
    perpendicular: true,
  },
  {
    name: 'carré',
    accepted: ['carré', 'carre'],
    facts: (a: number) => `se coupent en leur milieu, mesurent toutes les deux ${a} cm, et sont perpendiculaires`,
    equal: true,
    perpendicular: true,
  },
] as const;

function natureFromData(rng: Rng): QuestionDraft {
  const c = rng.pick(CASES);
  const a = rng.int(6, 16);
  const b = a - rng.int(1, 4);
  const withArticle = c.accepted.flatMap((n) => [n, `un ${n}`, `le ${n}`]);
  return {
    prompt: `Les diagonales d’un quadrilatère ${c.facts(a, b)}. Écris le nom le plus précis de ce quadrilatère.`,
    answer: { kind: 'text', accepted: withArticle },
    traps: CASES.filter((x) => x.name !== c.name).map((x) => ({
      text: x.name,
      why:
        x.equal === c.equal && x.perpendicular === c.perpendicular
          ? 'Vérifie les propriétés données.'
          : `Pour un ${x.name}, il faudrait ${x.equal ? 'des diagonales de même longueur' : 'des diagonales de longueurs différentes'}${x.perpendicular ? ' et perpendiculaires' : ' et non perpendiculaires'}.`,
    })),
    hint: 'Compare les longueurs des diagonales, puis regarde si elles sont perpendiculaires.',
    steps: [
      'Observe les diagonales : se coupent-elles en leur milieu ? Ici oui, donc c’est un parallélogramme.',
      `Compare leurs longueurs : ${c.equal ? 'elles sont égales, c’est la marque du rectangle' : 'elles sont différentes, ce n’est pas un rectangle'}.`,
      `Regarde si elles sont perpendiculaires : ${c.perpendicular ? 'oui, c’est la marque du losange' : 'non, ce n’est pas un losange'}.`,
      `Écris le nom le plus précis : **${c.name}**.`,
    ],
    targetSeconds: 40,
  };
}

function paraContext(rng: Rng): QuestionDraft {
  const kind = rng.pick(['perimetre', 'rectangle', 'losange'] as const);
  if (kind === 'perimetre') {
    const [what, unit] = rng.pick([
      ['Un cadre de photo', 'cm'],
      ['Un portillon', 'cm'],
      ['Un panneau de bois', 'cm'],
    ] as const);
    const ab = rng.int(30, 60);
    const bc = rng.int(15, 28);
    const v = 2 * (ab + bc);
    return {
      prompt: `${what} a la forme d’un parallélogramme ABCD avec AB = ${ab} ${unit} et BC = ${bc} ${unit}. Calcule son périmètre (en ${unit}).`,
      answer: num(v, unit),
      traps: traps(r(v), [
        [ab + bc, 'Il y a quatre côtés : les côtés opposés sont égaux deux à deux.'],
        [ab * bc, 'Un périmètre est une somme de longueurs, pas un produit.'],
      ]),
      hint: 'Dans un parallélogramme, les côtés opposés ont la même longueur. Combien y a-t-il de côtés ?',
      steps: [
        `Retiens : CD = AB = ${ab} ${unit} et AD = BC = ${bc} ${unit}.`,
        `Additionne les quatre côtés : ${ab} + ${bc} + ${ab} + ${bc}.`,
        `Écris le périmètre : **${v} ${unit}**.`,
      ],
      targetSeconds: 40,
    };
  }
  if (kind === 'rectangle') {
    const oa = rng.int(20, 60);
    return {
      prompt: `Un ouvrier monte un portillon ABCD, un parallélogramme dont les diagonales se coupent en O. OA = ${oa} cm. Il veut un rectangle. Calcule la longueur de [BD] (en cm).`,
      answer: num(2 * oa, 'cm'),
      traps: traps(r(2 * oa), [
        [oa, 'OA n’est que la moitié de [AC] : [BD] doit avoir la même longueur que [AC] tout entière.'],
        [4 * oa, 'Les diagonales d’un rectangle ont la même longueur : pas le double de [AC].'],
      ]),
      hint: 'Calcule d’abord AC. Que dit-on des diagonales d’un rectangle ?',
      steps: [
        `Calcule AC : O est le milieu de [AC], donc AC = ${oa} × 2 = ${2 * oa} cm.`,
        'Retiens : les diagonales d’un rectangle ont la même longueur.',
        `Écris la longueur de [BD] : **${2 * oa} cm**.`,
      ],
      targetSeconds: 45,
    };
  }
  const side = rng.int(5, 15);
  return {
    prompt: `Un carreau de faïence a la forme d’un losange de côté ${side} cm. Calcule son périmètre (en cm).`,
    answer: num(4 * side, 'cm'),
    traps: traps(r(4 * side), [
      [2 * side, 'Un losange a quatre côtés, pas deux.'],
      [side * side, 'Un périmètre est une somme de longueurs, pas un produit.'],
    ]),
    hint: 'Un losange a ses quatre côtés de même longueur.',
    steps: [
      'Retiens : un losange a quatre côtés de même longueur.',
      `Compte quatre côtés de ${side} cm : ${side} × 4.`,
      `Écris le périmètre : **${4 * side} cm**.`,
    ],
    targetSeconds: 30,
  };
}

const proprietes: Skill = notion(
  'm5-para-proprietes',
  'Propriétés des parallélogrammes',
  'Connaitre les propriétés caractéristiques des côtés opposés et des diagonales. Définir les parallélogrammes particuliers (rectangle, losange, carré)',
  [
    'Un **parallélogramme** a ses côtés opposés parallèles et de même longueur ; ses **diagonales** se coupent en leur milieu.',
    'Un **rectangle** a en plus des diagonales de même longueur ; un **losange** a en plus des diagonales perpendiculaires.',
    'Un carré a les deux propriétés : c’est à la fois un rectangle et un losange.',
  ],
  [
    sens(
      'usage',
      'Avec les côtés et les diagonales, tu reconnais un parallélogramme et tu peux le construire.',
      'Utiliser une propriété caractéristique sur les diagonales ou les côtés pour les construire ou donner la nature du quadrilatère',
    ),
  ],
  (rng, level: Level) => {
    switch (level) {
      case 1:
        return propertyChoice(rng);
      case 2:
        return nearestName(rng);
      case 3:
        return lengthOf(rng);
      case 4:
        return natureFromData(rng);
      default:
        return paraContext(rng);
    }
  },
);

/* ——— Aire d'un parallélogramme ——— */

interface Para {
  readonly b: number;
  readonly h: Rational;
  readonly side: Rational | null;
  /** Décalage horizontal du côté supérieur (plus grand que b : le pied de la hauteur sort de la base). */
  readonly shift: number;
}

function paraFigure(p: Para): Figure {
  const hv = p.h.n / p.h.d;
  return {
    kind: 'polygon',
    vertices: [
      { name: 'A', x: 0, y: 0 },
      { name: 'B', x: p.b, y: 0 },
      { name: 'C', x: p.b + p.shift, y: hv },
      { name: 'D', x: p.shift, y: hv },
    ],
    sideLabels: [`${p.b} cm`, p.side ? `${fmt(p.side)} cm` : null, null, null],
    extra: [
      { from: { x: p.shift, y: hv }, to: { x: p.shift, y: 0 }, label: `${fmt(p.h)} cm`, rightAngleAtEnd: true },
      ...(p.shift > p.b ? [{ from: { x: p.b, y: 0 }, to: { x: p.shift, y: 0 } }] : []),
    ],
  };
}

function paraOf(rng: Rng, level: Level): Para {
  if (level === 1) {
    let b = rng.int(3, 9);
    let h = rng.int(2, 8);
    // Évite les mesures qui rendraient deux propositions égales.
    while ((b - 2) * (h - 2) === 4) {
      b = rng.int(3, 9);
      h = rng.int(2, 8);
    }
    return { b, h: r(h), side: null, shift: rng.int(1, 3) };
  }
  if (level <= 3) {
    const [tf, th, ts] = rng.pick(TRIPLES.filter(([, th2]) => th2 <= 8));
    return { b: rng.int(level === 2 ? 3 : 4, level === 2 ? 8 : 12), h: r(th), side: r(ts), shift: tf };
  }
  // Niveau 4 : le pied de la hauteur est hors de la base, mesures décimales possibles.
  const choices = TRIPLES.flatMap(([tf, th, ts]) =>
    [r(1), r(1, 2)].map((k) => ({ tf: (tf * k.n) / k.d, h: mul(r(th), k), side: mul(r(ts), k) })),
  ).filter((c) => c.tf >= 3);
  const c = rng.pick(choices);
  return { b: rng.int(2, Math.ceil(c.tf) - 1), h: c.h, side: c.side, shift: c.tf };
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

function paraAreaFigure(rng: Rng, level: Level): QuestionDraft {
  return retry(() => paraAreaOnce(rng, level));
}

function paraAreaOnce(rng: Rng, level: Level): QuestionDraft {
  const p = paraOf(rng, level);
  const a = mul(r(p.b), p.h);
  const half = mul(a, r(1, 2));
  const slanted = p.side ? mul(r(p.b), p.side) : null;
  const common = {
    figure: paraFigure(p),
    hint: 'Imagine qu’on découpe le petit triangle et qu’on le recolle de l’autre côté : quel rectangle obtiens-tu ?',
    steps: [
      'Imagine : on découpe le petit triangle d’un côté et on le recolle de l’autre. Le parallélogramme devient un rectangle.',
      `Repère la base (${p.b} cm) et la hauteur (${fmt(p.h)} cm), le pointillé à angle droit.${p.side ? ` Le côté penché (${fmt(p.side)} cm) n’est pas la hauteur.` : ''}`,
      `Calcule : ${p.b} × ${fmt(p.h)} = **${fmt(a)} cm^2** (pas de ÷ 2 : ce n’est pas un triangle).`,
    ],
    targetSeconds: 30,
  } as const;
  if (level <= 2) {
    const around = mul(r(2), add(r(p.b), p.side ?? p.h));
    const wrong: [string, Rational, string][] = [
      [`${fmt(half)} cm^2`, half, 'Pas de division par 2 : c’est la formule du triangle.'],
      ...(slanted && p.side
        ? ([
            [
              `${fmt(slanted)} cm^2`,
              slanted,
              'Le côté penché n’est pas la hauteur : la hauteur est perpendiculaire à la base.',
            ],
          ] as [string, Rational, string][])
        : ([
            [
              `${fmt(add(r(p.b), p.h))} cm^2`,
              add(r(p.b), p.h),
              'Une aire se calcule avec un produit, pas avec une somme.',
            ],
          ] as [string, Rational, string][])),
      [`${fmt(around)} cm^2`, around, 'Tu as additionné les longueurs : c’est un périmètre, pas une aire.'],
    ];
    return {
      prompt:
        level === 1
          ? 'Choisis l’aire de ce parallélogramme.'
          : 'Parmi les valeurs proposées, choisis l’aire de ce parallélogramme.',
      ...common,
      ...pickChoice(rng, `${fmt(a)} cm^2`, a, wrong, level === 1 ? 3 : 4),
    };
  }
  return {
    prompt:
      level === 3
        ? 'Calcule l’aire de ce parallélogramme (en cm^2).'
        : 'La hauteur est tracée hors de la base. Calcule l’aire de ce parallélogramme (en cm^2).',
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
      [half, 'Pas de division par 2 : c’est la formule du triangle.'],
      ...(slanted
        ? ([[slanted, 'Le côté penché n’est pas la hauteur : la hauteur est perpendiculaire à la base.']] as [
            Rational,
            string,
          ][])
        : []),
    ]),
  };
}

function paraProblem(rng: Rng): QuestionDraft {
  const kind = rng.pick(['inverse', 'unites', 'complexe'] as const);
  if (kind === 'inverse') {
    const b = rng.int(4, 12);
    const h = rng.int(3, 12);
    return {
      prompt: `Un parallélogramme a une aire de ${b * h} cm^2 et une base de ${b} cm. Calcule sa hauteur (en cm).`,
      answer: num(h, 'cm'),
      traps: traps(r(h), [
        [r(h, 2), 'Ici, pas de moitié : l’aire d’un parallélogramme est base × hauteur.'],
        [b * h - b, 'Une division, pas une soustraction.'],
      ]),
      hint: 'Aire = base × hauteur. Quelle opération permet de retrouver un facteur ?',
      steps: [
        'Retiens : aire = base × hauteur, donc hauteur = aire ÷ base.',
        `Divise l’aire par la base : ${b * h} ÷ ${b}.`,
        `Écris la hauteur : **${h} cm**.`,
      ],
      targetSeconds: 45,
    };
  }
  if (kind === 'unites') {
    const bcm = 10 * rng.int(8, 20);
    const hm = r(rng.int(3, 9), 10);
    const a = mul(r(bcm, 100), hm);
    return {
      prompt: `Un parallélogramme a une base de ${bcm} cm et une hauteur de ${fmt(hm)} m. Calcule son aire (en m^2).`,
      answer: num(a, 'm^2'),
      traps: traps(a, [
        [mul(r(bcm), hm), 'Mélange d’unités : convertis la base en mètres avant de calculer.'],
        [mul(a, r(1, 2)), 'Pas de division par 2 : ce n’est pas un triangle.'],
      ]),
      hint: 'Convertis d’abord la base en mètres : 1 m = 100 cm.',
      steps: [
        `Convertis la base en mètres : ${bcm} cm = ${fmt(r(bcm, 100))} m.`,
        `Multiplie par la hauteur : ${fmt(r(bcm, 100))} × ${fmt(hm)}.`,
        `Écris l’aire : **${fmt(a)} m^2**.`,
      ],
      targetSeconds: 55,
    };
  }
  const [lg, la] = [rng.int(5, 9), rng.int(2, 4)];
  const [bb, hh] = [rng.int(3, 6), rng.int(2, 4)];
  const rect = lg * la;
  const para = bb * hh;
  const v = rect + para;
  return {
    prompt: `Un panneau est formé d’un rectangle de ${lg} m sur ${la} m et d’un parallélogramme de base ${bb} m et de hauteur ${hh} m. Calcule l’aire totale (en m^2).`,
    answer: num(v, 'm^2'),
    traps: traps(r(v), [
      [para, 'Il manque l’aire du rectangle : le panneau est formé des deux figures.'],
      [r(2 * rect + para, 2), 'L’aire du parallélogramme est base × hauteur, sans division par 2.'],
    ]),
    hint: 'Calcule l’aire de chaque figure séparément, puis additionne.',
    steps: [
      `Calcule l’aire du rectangle : ${lg} × ${la} = ${rect} m^2.`,
      `Calcule l’aire du parallélogramme : ${bb} × ${hh} = ${para} m^2.`,
      `Additionne les deux aires : ${rect} + ${para} = **${v} m^2**.`,
    ],
    targetSeconds: 60,
  };
}

const aire: Skill = notion(
  'm5-para-aire',
  'Aire d’un parallélogramme',
  'Savoir calculer l’aire d’un parallélogramme et de figures complexes',
  [
    'On découpe le petit triangle d’un côté et on le recolle de l’autre : le parallélogramme devient un rectangle.',
    'Donc aire = base × **hauteur**, sans ÷ 2 ; la hauteur fait un angle droit avec la base, un côté penché n’est pas la hauteur.',
  ],
  [
    sens(
      'usage',
      'Avec l’aire du parallélogramme, tu calcules aussi l’aire de figures plus compliquées.',
      'Savoir calculer l’aire d’un parallélogramme et de figures complexes',
    ),
  ],
  (rng, level: Level) => (level === 5 ? paraProblem(rng) : paraAreaFigure(rng, level)),
  { advice: 'brouillon' },
);

/* ——— Convertir longueurs et aires ——— */

const LENGTH = ['km', 'hm', 'dam', 'm', 'dm', 'cm', 'mm'] as const;

/** `x` converti de `steps` colonnes vers la droite (× base par colonne) ou vers la gauche (÷ base). */
const shift = (x: Rational, base: number, steps: number) =>
  steps >= 0 ? mul(x, r(base ** steps)) : mul(x, r(1, base ** -steps));

const WRONG_WAY = 'Mauvais sens : vers une unité plus petite, le nombre devient plus grand.';

interface Conv {
  readonly x: Rational;
  readonly from: string;
  readonly to: string;
  readonly steps: number;
  readonly area: boolean;
}

/** Conversion tirée : unités (les aires restent entre m^2 et mm^2) et nombre de colonnes. */
function convOf(rng: Rng, level: Level): Conv {
  const area = level === 2 || level === 4;
  const lo = area || level === 1 ? 3 : 0;
  const span = level <= 2 ? 1 : level === 3 ? rng.pick([2, 3]) : rng.pick([1, 2]);
  const sign = rng.pick([1, -1]);
  let i = rng.int(lo, LENGTH.length - 1);
  while (i + sign * span < lo || i + sign * span > LENGTH.length - 1) i = rng.int(lo, LENGTH.length - 1);
  const j = i + sign * span;
  const x = level === 1 ? dec(rng.int(11, 99), 1) : dec(rng.int(1, 999), level >= 3 ? rng.int(0, 1) : 0);
  const sup = area ? '^2' : '';
  return { x, from: `${LENGTH[i]}${sup}`, to: `${LENGTH[j]}${sup}`, steps: j - i, area };
}

function convDraft(rng: Rng, level: Level): QuestionDraft {
  const c = convOf(rng, level);
  const factor = c.area ? 100 : 10;
  const result = shift(c.x, factor, c.steps);
  const n = Math.abs(c.steps);
  const common = {
    hint: `Utilise le tableau de conversion : place le chiffre des unités de ${fmt(c.x)} sous ${c.from}, puis lis jusqu’à ${c.to}.${c.area ? ' Attention : 2 cases par unité pour les aires !' : ''}`,
    demo: {
      kind: 'conversion',
      table: c.area ? 'aire' : 'longueur',
      value: c.x,
      from: c.from,
      to: c.to,
    },
    steps: [
      `Place ${fmt(c.x)} dans le tableau de conversion : le chiffre des unités va ${c.area ? 'dans la case de droite de la colonne' : 'dans la colonne'} ${c.from}.`,
      `Compte ${n} colonne${n > 1 ? 's' : ''} vers la ${c.steps >= 0 ? 'droite' : 'gauche'}${c.area ? `, soit ${2 * n} cases` : ''} : le nombre devient ${fmt(factor ** n)} fois plus ${c.steps >= 0 ? 'grand' : 'petit'}.`,
      `Lis le nombre dans la colonne ${c.to}${c.steps > 0 ? ' et complète les cases vides par des 0' : ''} : ${fmt(c.x)} ${c.from} = **${fmt(result)} ${c.to}**.`,
    ],
    targetSeconds: level >= 3 ? 40 : 25,
  } as const;
  if (level <= 2) {
    const wrongWay = shift(c.x, factor, -c.steps);
    const linear = shift(c.x, 10, c.steps);
    const candidates: [string, Rational, string][] = c.area
      ? [
          [
            `${fmt(linear)} ${c.to}`,
            linear,
            'Pour les aires, on multiplie (ou divise) par 100 d’une unité à la suivante, pas par 10.',
          ],
          [`${fmt(wrongWay)} ${c.to}`, wrongWay, WRONG_WAY],
          [
            `${fmt(shift(c.x, 10, -c.steps))} ${c.to}`,
            shift(c.x, 10, -c.steps),
            `${WRONG_WAY} Et pour les aires, c’est ×100.`,
          ],
        ]
      : [
          [`${fmt(wrongWay)} ${c.to}`, wrongWay, WRONG_WAY],
          [
            `${fmt(shift(c.x, 10, c.steps * 2))} ${c.to}`,
            shift(c.x, 10, c.steps * 2),
            'Une seule colonne de décalage entre deux unités voisines.',
          ],
        ];
    return {
      prompt: `Choisis le nombre qui complète : ${fmt(c.x)} ${c.from} = … ${c.to}`,
      ...common,
      ...pickChoice(rng, `${fmt(result)} ${c.to}`, result, candidates, level === 1 ? 3 : 4),
    };
  }
  const wrongWay: [Rational, string] = [shift(c.x, factor, -c.steps), WRONG_WAY];
  const linear: [Rational, string] = [
    shift(c.x, 10, c.steps),
    'Pour les aires, on multiplie (ou divise) par 100 d’une unité à la suivante, pas par 10.',
  ];
  return {
    prompt: `Complète : ${fmt(c.x)} ${c.from} = … ${c.to}`,
    ...common,
    answer: num(result, c.to),
    traps: traps(result, c.area ? [linear, wrongWay] : [wrongWay]),
  };
}

const PIECES = [
  ['Une pièce', 'sa surface'],
  ['Une terrasse', 'sa surface'],
  ['Un jardin', 'sa surface'],
] as const;

function convProblem(rng: Rng): QuestionDraft {
  if (rng.next() < 0.5) {
    const [what] = rng.pick(PIECES);
    const a = dec(rng.int(21, 79), 1);
    const b = dec(rng.int(21, 79), 1);
    const m2 = mul(a, b);
    const dm2 = mul(m2, r(100));
    return {
      prompt: `${what} rectangulaire mesure ${fmt(a)} m sur ${fmt(b)} m. Calcule son aire (en dm^2).`,
      answer: num(dm2, 'dm^2'),
      traps: traps(dm2, [
        [m2, 'Tu as calculé l’aire en m^2 : convertis ensuite en dm^2.'],
        [mul(m2, r(10)), 'Pour les aires, on multiplie par 100 d’une unité à la suivante, pas par 10.'],
      ]),
      hint: 'Calcule d’abord l’aire en m^2, puis convertis en dm^2 (2 cases par unité).',
      steps: [
        `Calcule l’aire en m^2 : ${fmt(a)} × ${fmt(b)} = ${fmt(m2)} m^2.`,
        'Repère le passage de m^2 à dm^2 : une colonne vers la droite, donc × 100.',
        `Calcule : ${fmt(m2)} × 100 = **${fmt(dm2)} dm^2**.`,
      ],
      targetSeconds: 60,
    };
  }
  const long = rng.int(2, 4);
  let cm = 5 * rng.int(8, 30);
  while (cm === 100) cm = 5 * rng.int(8, 30);
  const v = mul(r(long), r(cm, 100));
  return {
    prompt: `Un tapis rectangulaire mesure ${long} m sur ${cm} cm. Calcule son aire (en m^2).`,
    answer: num(v, 'm^2'),
    traps: traps(v, [
      [mul(r(long), r(cm)), `Mélange d’unités : convertis les ${cm} cm en mètres avant de multiplier.`],
      [mul(r(long), r(cm, 10)), 'Pour passer de cm à m, on divise par 100, pas par 10.'],
    ]),
    hint: 'Les deux longueurs doivent être dans la même unité avant de multiplier.',
    steps: [
      `Convertis ${cm} cm en mètres : ${cm} ÷ 100 = ${fmt(r(cm, 100))} m.`,
      `Multiplie les deux longueurs en mètres : ${long} × ${fmt(r(cm, 100))}.`,
      `Écris l’aire : **${fmt(v)} m^2**.`,
    ],
    targetSeconds: 60,
  };
}

const conversions: Skill = {
  ...notion(
    'm5-conversions-longueur-aire',
    'Convertir longueurs et aires',
    'Résoudre des problèmes faisant appel à des conversions d’unités de longueur et d’unités d’aires',
    [
      'Place le nombre dans le tableau de conversion : le chiffre des unités va sous l’unité de départ.',
      'Longueurs : 1 colonne = × 10 ; aires : 2 chiffres par colonne = × 100, car 1 dm^2 = 100 cm^2.',
      'Vers une unité plus petite, le nombre devient plus grand.',
    ],
    [
      sens(
        'usage',
        'Convertir les unités te permet de résoudre des problèmes de longueurs et d’aires.',
        'Résoudre des problèmes faisant appel à des conversions d’unités de longueur et d’unités d’aires',
      ),
    ],
    (rng, level: Level) => (level === 5 ? convProblem(rng) : convDraft(rng, level)),
  ),
  tools: ['conversion-longueur', 'conversion-aire'],
};

export const parallelogrammes: Chapter = {
  id: 'm5-parallelogrammes',
  subject: 'maths',
  grade: '5e',
  domain: 'geometrie',
  title: 'Parallélogrammes',
  skills: [proprietes, aire, conversions],
};
