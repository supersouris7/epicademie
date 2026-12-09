import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Chapter, Level, QuestionDraft, Skill } from '../../types.ts';
import { sens } from './audit.ts';
import { notion } from './n01.ts';

/* ───────────────────────── Angles (lot ma-5e-n06) ───────────────────────── */

/* ——— Vocabulaire des angles ——— */

type Kind = 'nul' | 'aigu' | 'droit' | 'obtus' | 'plat' | 'plein';

/** Ce que dit le nom d'un angle (explication d'une proposition fausse). */
const MEANING: Readonly<Record<Kind, string>> = {
  nul: 'Un angle nul mesure 0°.',
  aigu: 'Un angle aigu mesure moins de 90°.',
  droit: 'Un angle droit mesure exactement 90°.',
  obtus: 'Un angle obtus mesure entre 90° et 180°.',
  plat: 'Un angle plat mesure exactement 180°.',
  plein: 'Un angle plein fait un tour complet : 360°.',
};

function measureOf(rng: Rng, kind: Kind, edge = false): number {
  switch (kind) {
    case 'nul':
      return 0;
    case 'aigu':
      return edge ? rng.pick([rng.int(1, 10), rng.int(80, 89)]) : rng.int(10, 80);
    case 'droit':
      return 90;
    case 'obtus':
      return edge ? rng.pick([rng.int(91, 100), rng.int(170, 179)]) : rng.int(100, 170);
    case 'plat':
      return 180;
    case 'plein':
      return 360;
  }
}

/** Nom d'un angle de mesure donnée : « Un angle de 135° est… ». */
function nameOfMeasure(rng: Rng, level: 1 | 2): QuestionDraft {
  const kinds: readonly Kind[] = ['aigu', 'droit', 'obtus', 'plat'];
  const kind = rng.pick(kinds);
  const m = measureOf(rng, kind, level === 2);
  const wrong = rng.shuffle(kinds.filter((k) => k !== kind)).slice(0, level === 1 ? 2 : 3);
  const where =
    kind === 'aigu'
      ? `${m}° est plus petit que 90°.`
      : kind === 'obtus'
        ? `${m}° est plus grand que 90° et plus petit que 180°.`
        : `${m}° est la mesure d’un angle ${kind}.`;
  return {
    prompt: `Choisis le nom d’un angle de ${m}°.`,
    ...choice(
      rng,
      kind,
      wrong.map((k) => ({ label: k, why: `${MEANING[k]} Ici, l’angle mesure ${m}°.` })),
    ),
    hint: 'Compare avec le coin d’une feuille (90°) et avec une ligne droite (180°).',
    steps: [
      'Repère les angles de référence : le coin d’une feuille fait 90°, une ligne droite fait 180°.',
      `Compare ${m}° avec 90° puis avec 180° : ${where}`,
      `Conclus : un angle de ${m}° est **${kind}**.`,
    ],
    targetSeconds: 15,
  };
}

const RELATIONS = [
  {
    name: 'adjacents',
    text: 'deux angles qui ont le même sommet et un côté commun, sans se chevaucher',
    why: 'Adjacents : côte à côte, avec un côté commun.',
  },
  {
    name: 'opposés par le sommet',
    text: 'deux angles qui se font face quand deux droites se coupent',
    why: 'Opposés par le sommet : face à face au croisement de deux droites.',
  },
  {
    name: 'supplémentaires',
    text: 'deux angles dont la somme des mesures vaut 180°',
    why: 'Supplémentaires : la somme des mesures vaut 180°.',
  },
  {
    name: 'complémentaires',
    text: 'deux angles dont la somme des mesures vaut 90°',
    why: 'Complémentaires : la somme des mesures vaut 90°.',
  },
] as const;

function nameOfRelation(rng: Rng): QuestionDraft {
  // Complémentaires n'est que distracteur : jamais la bonne réponse.
  const right = rng.pick(RELATIONS.slice(0, 3));
  return {
    prompt: `Choisis le mot qui décrit : « ${right.text} ».`,
    ...choice(
      rng,
      right.name,
      RELATIONS.filter((x) => x.name !== right.name).map((x) => ({
        label: x.name,
        why: `${x.why} Ce n’est pas la description donnée.`,
      })),
    ),
    hint: 'Cherche dans la description : une somme, un côté commun, ou deux angles face à face ?',
    steps: [
      'Lis la description et repère l’idée clé : une somme, un côté commun, ou un face-à-face.',
      `Rappelle-toi : ${right.why.charAt(0).toLowerCase()}${right.why.slice(1)}`,
      `Choisis le mot : **${right.name}**.`,
    ],
    targetSeconds: 20,
  };
}

/** Mesure de l'autre angle, selon la relation (niveau 3). */
function otherAngle(rng: Rng): QuestionDraft {
  const kind = rng.pick(['opp', 'supp', 'plat', 'droit'] as const);
  const a = kind === 'droit' ? rng.int(10, 80) : rng.int(20, 160);
  const v = kind === 'opp' ? a : kind === 'droit' ? 90 - a : 180 - a;
  const text = {
    opp: `Deux angles sont opposés par le sommet. L’un mesure ${a}°. Combien mesure l’autre ?`,
    supp: `Deux angles sont supplémentaires. L’un mesure ${a}°. Combien mesure l’autre ?`,
    plat: `Deux angles adjacents forment un angle plat. L’un mesure ${a}°. Combien mesure l’autre ?`,
    droit: `Deux angles adjacents forment un angle droit. L’un mesure ${a}°. Combien mesure l’autre ?`,
  }[kind];
  const rule = {
    opp: 'Retiens : des angles opposés par le sommet se font face et ont la même mesure.',
    supp: 'Retiens : des angles supplémentaires ont une somme de 180°.',
    plat: 'Retiens : deux angles qui forment une ligne droite font 180° ensemble.',
    droit: 'Retiens : deux angles qui forment un coin de feuille font 90° ensemble.',
  }[kind];
  const wrong: [number, string][] =
    kind === 'opp'
      ? [[180 - a, 'Des angles opposés par le sommet ont la **même** mesure.']]
      : [
          kind === 'droit'
            ? [180 - a, 'Ici, les deux angles forment un coin de feuille : leur somme vaut 90°, pas 180°.']
            : [90 - a, 'Ici, les deux angles forment une ligne droite : leur somme vaut 180°, pas 90°.'],
          [a, 'Les deux angles ne sont pas égaux : leur somme est fixée.'],
        ];
  return {
    prompt: text,
    answer: num(v, '°'),
    traps: traps(
      r(v),
      wrong.filter(([w]) => w > 0),
    ),
    hint:
      kind === 'opp'
        ? 'Imagine un X : les deux angles face à face sont-ils différents ?'
        : 'Ensemble, les deux angles forment un angle connu. Combien mesure-t-il ?',
    steps:
      kind === 'opp'
        ? [rule, 'Vérifie : un X a deux paires d’angles égaux, face à face.', `Écris la même mesure : **${v}°**.`]
        : [
            rule,
            `Calcule ${kind === 'droit' ? 90 : 180}° − ${a}° pour trouver ce qui manque.`,
            `Écris le résultat : **${v}°**.`,
          ],
    targetSeconds: 20,
  };
}

/** Deux droites sécantes : angle adjacent puis angle opposé, ou nature de l'angle supplémentaire. */
function crossing(rng: Rng): QuestionDraft {
  if (rng.next() < 0.5) {
    const a = rng.int(20, 160);
    const b = 180 - a;
    return {
      prompt: `Deux droites se coupent en O. L’angle a mesure ${a}°. L’angle b est adjacent à a, et l’angle c est opposé par le sommet à b. Combien mesure c ?`,
      answer: num(b, '°'),
      traps: traps(r(b), [[a, 'c est opposé à b, pas à a : il a la mesure de b.']]),
      hint: 'Trouve d’abord b : a et b forment une ligne droite. Que vaut alors c ?',
      steps: [
        'Dessine deux droites qui se coupent : a et b sont côte à côte sur une ligne droite.',
        `Calcule b : 180° − ${a}° = ${b}°.`,
        `Observe que c est face à b : même mesure, donc c = ${b}°.`,
        `Écris le résultat : **${b}°**.`,
      ],
      targetSeconds: 35,
    };
  }
  const a = rng.pick([rng.int(15, 85), 90, rng.int(95, 165)]);
  const nature = a < 90 ? 'obtus' : a === 90 ? 'droit' : 'aigu';
  return {
    prompt: `Un angle mesure ${a}°. Écris la nature (aigu, droit ou obtus) de son angle supplémentaire.`,
    answer: { kind: 'text', accepted: [nature, `angle ${nature}`, `un angle ${nature}`] },
    traps: [
      ...(['aigu', 'droit', 'obtus'] as const)
        .filter((k) => k !== nature)
        .map((k) => ({
          text: k,
          why:
            k === 'aigu'
              ? `L’angle supplémentaire mesure ${180 - a}° : il n’est pas plus petit que 90°.`
              : k === 'droit'
                ? `L’angle supplémentaire mesure ${180 - a}° : ce n’est pas 90°.`
                : `L’angle supplémentaire mesure ${180 - a}° : il n’est pas entre 90° et 180°.`,
        })),
    ],
    hint: 'Calcule d’abord la mesure de l’angle supplémentaire, puis compare-la avec 90°.',
    steps: [
      `Calcule l’angle supplémentaire : 180° − ${a}° = ${180 - a}°.`,
      `Compare ${180 - a}° avec 90°.`,
      `Écris la nature : **${nature}**.`,
    ],
    targetSeconds: 25,
  };
}

const ROUTES = [
  { place: 'Deux routes se croisent à un carrefour', thing: 'routes' },
  { place: 'Deux sentiers se croisent dans un parc', thing: 'sentiers' },
  { place: 'Deux pistes de ski se croisent', thing: 'pistes' },
  { place: 'Deux pistes cyclables se croisent', thing: 'pistes' },
] as const;

function crossroads(rng: Rng): QuestionDraft {
  const ctx = rng.pick(ROUTES);
  const a = rng.int(25, 80);
  const sum = rng.next() < 0.5;
  const obtus = 180 - a;
  const v = sum ? 2 * obtus : obtus - a;
  return {
    prompt: sum
      ? `${ctx.place} : le plus petit angle entre les ${ctx.thing} mesure ${a}°. Calcule la somme des deux angles obtus (en °).`
      : `${ctx.place} : le plus petit angle entre les ${ctx.thing} mesure ${a}°. Calcule la différence entre un angle obtus et un angle aigu (en °).`,
    answer: num(v, '°'),
    traps: traps(
      r(v),
      sum
        ? [
            [obtus, 'Il y a **deux** angles obtus : ajoute-les.'],
            [2 * a, 'Ce sont les angles aigus ; on te demande les angles obtus.'],
          ]
        : [
            [obtus, 'Il faut soustraire l’angle aigu.'],
            [a + obtus, 'Fais la différence, pas la somme.'],
          ],
    ),
    hint: 'Au croisement, deux angles voisins forment une ligne droite. Quelle est la mesure de l’angle obtus ?',
    steps: [
      `Dessine le croisement : les angles voisins font ensemble 180°. L’angle obtus mesure 180° − ${a}° = ${obtus}°.`,
      'Observe que les angles opposés par le sommet sont égaux : il y a deux angles obtus et deux angles aigus.',
      sum ? `Calcule ${obtus} + ${obtus}.` : `Calcule ${obtus} − ${a}.`,
      `Écris le résultat : **${v}°**.`,
    ],
    targetSeconds: 40,
  };
}

const vocab: Skill = notion(
  'm5-angles-vocab',
  'Vocabulaire des angles',
  'Reconnaitre et citer sur une configuration géométrique des angles : angle plein, plat, nul, droit ; angles opposés par le sommet, adjacents, supplémentaires, aigus, obtus',
  [
    'Un **angle nul** mesure 0°, un **angle droit** 90°, un **angle plat** 180° et un **angle plein** 360° (un tour complet).',
    'Un angle **aigu** mesure moins de 90° ; un angle **obtus** mesure entre 90° et 180°.',
    'Deux **angles supplémentaires** font 180° ; deux **angles opposés par le sommet** (en X) ont la même mesure.',
  ],
  [
    sens(
      'savais-tu',
      'Ton équerre a pour angles 30°, 60° et 90°, ou bien 45°, 45° et 90°.',
      'Connaitre les mesures des angles de l’équerre dont dispose l’élève (30° 60° 90° ou 45° 45° 90°)',
    ),
  ],
  (rng, level: Level) => {
    switch (level) {
      case 1:
        return nameOfMeasure(rng, 1);
      case 2:
        return rng.next() < 0.5 ? nameOfMeasure(rng, 2) : nameOfRelation(rng);
      case 3:
        return otherAngle(rng);
      case 4:
        return crossing(rng);
      default:
        return crossroads(rng);
    }
  },
);

/* ——— Angles et droites parallèles ——— */

/**
 * Position d'un angle (0-7) : 0 à 3 au croisement du haut, 4 à 7 au croisement du bas. Dans chaque croisement :
 * 0 en haut à droite, 1 en haut à gauche, 2 en bas à gauche, 3 en bas à droite (comme le tracé de la figure).
 */
const angleAt = (theta: number, p: number) => (p % 2 === 0 ? theta : 180 - theta);
const place = (p: number) =>
  `${p % 4 < 2 ? 'en haut' : 'en bas'} ${p % 4 === 0 || p % 4 === 3 ? 'à droite' : 'à gauche'} du croisement ${p < 4 ? 'du haut' : 'du bas'}`;

type PairName = 'alternes-internes' | 'correspondants' | 'opposés par le sommet';
const EQUAL_PAIRS: readonly { a: number; b: number; name: PairName }[] = [
  { a: 2, b: 4, name: 'alternes-internes' },
  { a: 3, b: 5, name: 'alternes-internes' },
  { a: 0, b: 4, name: 'correspondants' },
  { a: 1, b: 5, name: 'correspondants' },
  { a: 2, b: 6, name: 'correspondants' },
  { a: 3, b: 7, name: 'correspondants' },
  { a: 0, b: 2, name: 'opposés par le sommet' },
  { a: 5, b: 7, name: 'opposés par le sommet' },
];
/** Angles adjacents d'un même croisement : supplémentaires. */
const NEIGHBOURS: readonly (readonly [number, number])[] = [0, 1, 2, 3, 4, 5, 6, 7].map(
  (p) => [p, p % 4 === 3 ? p - 3 : p + 1] as const,
);

const SHAPE: Readonly<Record<PairName, string>> = {
  'alternes-internes': 'sont entre les deux droites, de chaque côté de la sécante : ils dessinent un Z',
  correspondants: 'sont à la même place à chaque croisement, du même côté de la sécante : ils dessinent un F',
  'opposés par le sommet': 'sont au même croisement, face à face, comme les pointes d’un X',
};
/** Ce que dit chaque nom, pour expliquer une proposition fausse. */
const DESC: Readonly<Record<PairName, string>> = {
  'alternes-internes': 'entre les deux droites, de chaque côté de la sécante (un Z)',
  correspondants: 'à la même place à chaque croisement (un F)',
  'opposés par le sommet': 'au même croisement, face à face (un X)',
};

function parallelsName(rng: Rng, level: 1 | 2): QuestionDraft {
  const theta = rng.int(35, 75);
  const pair = rng.pick(level === 1 ? EQUAL_PAIRS.slice(0, 6) : EQUAL_PAIRS);
  const names: PairName[] = ['alternes-internes', 'correspondants', 'opposés par le sommet'];
  return {
    prompt: 'Choisis le nom des angles marqués a et b.',
    figure: {
      kind: 'parallels',
      angle: theta,
      parallel: true,
      marks: [
        { at: pair.a, label: 'a' },
        { at: pair.b, label: 'b' },
      ],
    },
    ...choice(
      rng,
      pair.name,
      names
        .filter((n) => n !== pair.name)
        .map((label) => ({
          label,
          why: `Des angles ${label} sont ${DESC[label]}. Ici, a et b ${SHAPE[pair.name]}.`,
        })),
    ),
    hint: 'Les angles sont-ils entre les deux droites ou dehors ? Du même côté de la sécante ou de chaque côté ?',
    steps: [
      'Observe la place de a et de b par rapport aux deux droites et à la sécante.',
      `Remarque : a et b ${SHAPE[pair.name]}.`,
      `Écris le nom : **${pair.name}**.`,
    ],
    targetSeconds: 15,
  };
}

/** Parallèles : que dire de deux angles marqués (égaux ou supplémentaires) ? */
function parallelsLink(rng: Rng): QuestionDraft {
  const theta = rng.int(35, 75);
  const equal = rng.next() < 0.6;
  const [a, b] = equal
    ? (() => {
        const p = rng.pick(EQUAL_PAIRS);
        return [p.a, p.b] as const;
      })()
    : rng.pick(NEIGHBOURS);
  const options = ['Ils sont égaux.', 'Leur somme vaut 180°.', 'Leur somme vaut 90°.', 'On ne peut rien dire.'];
  const right = equal ? 'Ils sont égaux.' : 'Leur somme vaut 180°.';
  return {
    prompt: 'Les droites (d) et (d′) sont parallèles. Choisis ce que l’on peut dire des angles a et b.',
    figure: {
      kind: 'parallels',
      angle: theta,
      parallel: true,
      marks: [
        { at: a, label: 'a' },
        { at: b, label: 'b' },
      ],
    },
    ...choice(
      rng,
      right,
      options
        .filter((o) => o !== right)
        .map((label) => ({
          label,
          why: equal
            ? label.includes('180')
              ? 'a et b ne sont pas voisins sur une ligne droite : avec des droites parallèles, ils sont égaux.'
              : label.includes('90')
                ? 'Aucun coin de feuille ici : avec des droites parallèles, ces angles sont égaux.'
                : 'Les droites sont parallèles : la propriété des angles égaux s’applique.'
            : label.includes('égaux')
              ? 'a et b sont voisins : ils ne sont égaux que si chacun mesure 90°.'
              : label.includes('90')
                ? 'Deux angles voisins sur une ligne droite font 180°, pas 90°.'
                : 'Deux angles voisins sur une ligne droite : leur somme vaut 180°.',
        })),
    ),
    hint: 'Regarde si a et b sont voisins sur une ligne droite, ou à des places qui se correspondent.',
    steps: equal
      ? [
          'Observe la place de a et de b : ils ne sont pas voisins.',
          'Remarque : ils sont alternes-internes, correspondants ou opposés par le sommet.',
          'Retiens : avec des droites parallèles, ces angles sont égaux. Choisis **« Ils sont égaux. »**',
        ]
      : [
          'Observe la place de a et de b : ils sont voisins, au même croisement.',
          'Remarque que a et b forment ensemble une ligne droite.',
          'Retiens : leur somme vaut 180°. Choisis **« Leur somme vaut 180°. »**',
        ],
    targetSeconds: 25,
  };
}

/** Valeur d'un angle égal marqué, niveau 3. */
function parallelsValue(rng: Rng): QuestionDraft {
  const theta = rng.int(35, 75);
  const pair = rng.pick(EQUAL_PAIRS);
  const given = angleAt(theta, pair.a);
  const asked = angleAt(theta, pair.b);
  return {
    prompt: `Les droites (d) et (d′) sont parallèles. L’angle a mesure ${given}°. Calcule la mesure de l’angle b (en °).`,
    figure: {
      kind: 'parallels',
      angle: theta,
      parallel: true,
      marks: [
        { at: pair.a, label: `${given}°` },
        { at: pair.b, label: 'b' },
      ],
    },
    answer: num(asked, '°'),
    traps: traps(r(asked), [[180 - asked, `a et b sont ${pair.name} : ils sont égaux, pas supplémentaires.`]]),
    hint: 'Comment s’appellent les angles a et b ? Que sait-on de ces angles quand les droites sont parallèles ?',
    steps: [
      `Repère la place de a et de b : ce sont des angles ${pair.name}.`,
      pair.name === 'opposés par le sommet'
        ? 'Retiens que des angles opposés par le sommet sont toujours égaux.'
        : `Retiens que des angles ${pair.name} sont égaux quand les droites sont parallèles.`,
      `Écris la mesure de b : **${asked}°**.`,
    ],
    targetSeconds: 25,
  };
}

/** Valeur d'un angle supplémentaire d'un angle correspondant (niveau 4). */
function parallelsChain(rng: Rng): QuestionDraft {
  const theta = rng.int(35, 75);
  const pb = rng.int(0, 7);
  const pm = pb % 4 === 3 ? pb - 3 : pb + 1;
  const pa = pm < 4 ? pm + 4 : pm - 4;
  const given = angleAt(theta, pa);
  const asked = 180 - given;
  return {
    prompt: `Les droites (d) et (d′) sont parallèles. L’angle a mesure ${given}°. Calcule la mesure de l’angle b (en °).`,
    figure: {
      kind: 'parallels',
      angle: theta,
      parallel: true,
      marks: [
        { at: pa, label: `${given}°` },
        { at: pb, label: 'b' },
      ],
    },
    answer: num(asked, '°'),
    traps: traps(
      r(asked),
      [
        [given, 'a et b ne sont pas égaux : il faut passer par un angle voisin de b.'] as const,
        [90 - given, 'Deux angles voisins sur une droite font 180°, pas 90°.'] as const,
      ].filter(([v]) => v > 0),
    ),
    hint: 'Cherche un angle voisin de b qui soit égal à a, puis utilise la ligne droite.',
    steps: [
      `Repère l’angle c ${place(pm)} : il est correspondant à a, donc c = ${given}°.`,
      'Observe que b et c sont voisins : ils forment ensemble une ligne droite de 180°.',
      `Calcule b : 180° − ${given}° = **${asked}°**.`,
    ],
    targetSeconds: 40,
  };
}

const WORKS = [
  { who: 'Un menuisier', pro: 'Il', what: 'deux planches (d) et (d′) d’une étagère', cut: 'une troisième planche' },
  { who: 'Un électricien', pro: 'Il', what: 'deux câbles (d) et (d′)', cut: 'une barre' },
  { who: 'Une architecte', pro: 'Elle', what: 'deux murs (d) et (d′) sur un plan', cut: 'une troisième ligne' },
  { who: 'Un jardinier', pro: 'Il', what: 'deux rangs (d) et (d′) de poireaux', cut: 'une ficelle' },
] as const;

/** Réciproque dans une situation : les angles mesurés sont-ils égaux ? */
function parallelsConverse(rng: Rng): QuestionDraft {
  const w = rng.pick(WORKS);
  const name = rng.pick(['alternes-internes', 'correspondants'] as const);
  const x = rng.int(40, 80);
  const kind = rng.pick(['egal', 'proche', 'supplementaires'] as const);
  const y = kind === 'egal' ? x : kind === 'proche' ? x + rng.pick([-3, -2, 2, 3]) : 180 - x;
  const yes = kind === 'egal';
  const options = ['Oui, elles sont parallèles.', 'Non, elles ne sont pas parallèles.', 'On ne peut pas savoir.'];
  const right = yes ? 'Oui, elles sont parallèles.' : 'Non, elles ne sont pas parallèles.';
  const place1 =
    name === 'alternes-internes'
      ? 'ils sont entre les deux droites, de chaque côté de la sécante'
      : 'ils sont à la même place à chaque croisement';
  return {
    prompt: `${w.who} contrôle ${w.what}. ${w.cut.charAt(0).toUpperCase()}${w.cut.slice(1)} les coupe. ${w.pro} mesure deux angles ${name} : ${x}° et ${y}°. Choisis la bonne conclusion.`,
    figure: {
      kind: 'parallels',
      angle: x,
      parallel: true,
      marks:
        name === 'alternes-internes'
          ? [
              { at: 2, label: `${x}°` },
              { at: 4, label: `${y}°` },
            ]
          : [
              { at: 0, label: `${x}°` },
              { at: 4, label: `${y}°` },
            ],
    },
    ...choice(
      rng,
      right,
      options
        .filter((o) => o !== right)
        .map((label) => ({
          label,
          why: yes
            ? `Les angles ${name} sont égaux (${x}° et ${y}°) : les droites sont parallèles.`
            : label.startsWith('Oui')
              ? `${x}° et ${y}° ne sont pas égaux : les droites ne sont pas parallèles, même si le dessin le laisse croire.`
              : 'Les mesures suffisent : des angles égaux prouvent le parallélisme, des angles différents le réfutent.',
        })),
    ),
    hint: `Compare seulement les deux mesures : des angles ${name} égaux caractérisent des droites parallèles.`,
    steps: [
      `Observe les deux angles : ${place1}.`,
      `Compare les mesures : ${x}° et ${y}°${yes ? ' sont égaux' : ' sont différents'}.`,
      yes
        ? 'Conclus : des angles égaux, donc **les droites sont parallèles**.'
        : 'Conclus : des angles différents, donc **les droites ne sont pas parallèles**.',
    ],
    targetSeconds: 35,
  };
}

const paralleles: Skill = notion(
  'm5-angles-paralleles',
  'Angles et droites parallèles',
  'Caractériser le parallélisme par les angles : angles alternes internes, angles correspondants',
  [
    'Deux droites coupées par une **sécante** forment des angles **alternes-internes** (un Z) et **correspondants** (un F).',
    'Si les droites sont parallèles, ces angles sont égaux. Et s’ils sont égaux, les droites sont parallèles !',
  ],
  [
    sens(
      'histoire',
      'Après ce chapitre, tu peux découvrir les Éléments d’Euclide, un livre de géométrie (Livre I).',
      'Éléments d’Euclide (Livre I, proposition 27 ou 28)',
    ),
  ],
  (rng, level: Level) => {
    switch (level) {
      case 1:
        return parallelsName(rng, 1);
      case 2:
        return parallelsLink(rng);
      case 3:
        return parallelsValue(rng);
      case 4:
        return parallelsChain(rng);
      default:
        return parallelsConverse(rng);
    }
  },
);

export const angles: Chapter = {
  id: 'm5-angles',
  subject: 'maths',
  grade: '5e',
  domain: 'geometrie',
  title: 'Angles',
  skills: [vocab, paralleles],
};
