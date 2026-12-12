import { num, traps } from '../../build.ts';
import { dec, fmt, mul, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft } from '../../types.ts';
import { pickChoice, type Candidate } from './fractionsOutils.ts';
import { sens } from './audit.ts';
import { skill } from './relatifsOutils.ts';

/* ——— Propriétés de la symétrie centrale ——— */

const KEEP = 'Un demi-tour ne déforme pas la figure : il la retourne seulement.';

const TRUE_STATEMENTS = [
  { t: 'Une symétrie centrale conserve les longueurs.', why: KEEP },
  { t: 'Une symétrie centrale conserve les mesures des angles.', why: KEEP },
  { t: 'Une symétrie centrale conserve les aires.', why: KEEP },
  {
    t: 'Le centre O est le milieu du segment [MM′].',
    why: 'C’est la définition du symétrique d’un point par rapport à un point.',
  },
  { t: 'Un point et son symétrique sont à la même distance du centre.', why: 'Le centre est le milieu de [MM′].' },
  {
    t: 'L’image d’une droite qui ne passe pas par le centre est une droite parallèle.',
    why: 'Un demi-tour retourne la droite sans changer sa direction.',
  },
] as const;

const FALSE_STATEMENTS = [
  { t: 'Une symétrie centrale double les longueurs.', why: 'Elle conserve les longueurs : rien n’est agrandi.' },
  { t: 'Une symétrie centrale change les mesures des angles.', why: 'Elle conserve les mesures des angles.' },
  { t: 'Une symétrie centrale double les aires.', why: 'Elle conserve les aires.' },
  {
    t: 'Le centre O est une extrémité du segment [MM′].',
    why: 'Le centre est le milieu du segment [MM′], pas une extrémité.',
  },
  {
    t: 'Un point et son symétrique sont à des distances différentes du centre.',
    why: 'Le centre est le milieu de [MM′] : les deux distances sont égales.',
  },
  {
    t: 'L’image d’une droite qui ne passe pas par le centre lui est perpendiculaire.',
    why: 'Elle lui est parallèle : un demi-tour ne change pas la direction.',
  },
] as const;

function longueur(rng: Rng): QuestionDraft {
  const l = dec(2 * rng.int(8, 48), 1);
  const label = (v: ReturnType<typeof r>) => `${fmt(v)} cm`;
  const wrong: Candidate[] = [
    [label(mul(l, r(2))), mul(l, r(2)), 'Une symétrie centrale conserve les longueurs : on ne double pas.'],
    [
      label(mul(l, r(1, 2))),
      mul(l, r(1, 2)),
      'Une symétrie centrale conserve les longueurs : on ne prend pas la moitié.',
    ],
    [label(mul(l, r(1, 10))), mul(l, r(1, 10)), 'Une symétrie centrale conserve les longueurs : rien ne rétrécit.'],
  ];
  return {
    prompt: `Le segment [AB] mesure ${fmt(l)} cm. [A′B′] est son symétrique par rapport à un point O. Choisis la longueur de [A′B′].`,
    ...pickChoice(rng, label(l), l, wrong, 3),
    hint: 'Quand on fait tourner un dessin d’un demi-tour, est-ce qu’il s’agrandit ?',
    steps: [
      'Imagine le segment [AB] qui fait un demi-tour autour de O.',
      'Observe : il tourne sans s’étirer ni se raccourcir.',
      `Retiens que A′B′ = AB, donc la longueur est **${fmt(l)} cm**.`,
    ],
    targetSeconds: 15,
  };
}

function affirmation(rng: Rng): QuestionDraft {
  const good = rng.pick(TRUE_STATEMENTS);
  const bad = rng.shuffle(FALSE_STATEMENTS).slice(0, 3);
  const options = rng.shuffle([good.t, ...bad.map((b) => b.t)]);
  return {
    prompt: 'Choisis l’affirmation vraie sur une symétrie centrale.',
    answer: { kind: 'choice', options, correct: options.indexOf(good.t) },
    traps: bad.map((b) => ({ option: options.indexOf(b.t), why: b.why })),
    hint: 'Imagine un dessin qu’on fait tourner d’un demi-tour sur la table : qu’est-ce qui change, qu’est-ce qui reste pareil ?',
    steps: [
      'Imagine un dessin qu’on fait tourner d’un demi-tour sur la table.',
      'Observe : le dessin est retourné, mais pas déformé.',
      `Lis les quatre phrases une à une et garde celle qui respecte ça : **${good.t}**`,
    ],
    targetSeconds: 30,
  };
}

/** Une grandeur conservée : longueur, angle, aire ou distance au centre. */
function conserve(rng: Rng): QuestionDraft {
  const kind = rng.pick(['longueur', 'angle', 'aire', 'centre'] as const);
  if (kind === 'angle') {
    const a = rng.int(25, 155);
    return {
      prompt: `L’angle ABC mesure ${a}°. A′B′C′ est son symétrique par rapport à un point O. Écris la mesure de l’angle A′B′C′, en degrés.`,
      answer: num(a, '°'),
      traps: traps(r(a), [
        [2 * a, 'Une symétrie centrale conserve les angles : on ne double pas.'],
        [180 - a, 'Les angles sont conservés : ne cherche pas le supplément.'],
      ]),
      hint: 'Un demi-tour déforme-t-il les angles ?',
      steps: [
        'Imagine l’angle ABC qui fait un demi-tour autour de O.',
        'Observe : il est retourné, mais son ouverture ne change pas.',
        `Retiens que les angles sont conservés : l’angle A′B′C′ mesure **${a}°**.`,
      ],
      targetSeconds: 15,
    };
  }
  if (kind === 'aire') {
    const area = rng.int(6, 60);
    return {
      prompt: `Le triangle ABC a pour aire ${area} cm^2. A′B′C′ est son symétrique par rapport à un point O. Écris l’aire de A′B′C′, en cm^2.`,
      answer: num(area, 'cm^2'),
      traps: traps(r(area), [
        [2 * area, 'Une symétrie centrale conserve les aires : on ne double pas.'],
        [area * area, 'Les aires sont conservées : ne mets pas au carré.'],
      ]),
      hint: 'Un demi-tour change-t-il la taille d’une figure ?',
      steps: [
        'Imagine le triangle ABC qui fait un demi-tour autour de O.',
        'Observe : il est retourné, mais il garde la même taille.',
        `Retiens que les aires sont conservées : A′B′C′ a pour aire **${area} cm^2**.`,
      ],
      targetSeconds: 15,
    };
  }
  if (kind === 'centre') {
    const d = dec(2 * rng.int(8, 40), 1);
    return {
      prompt: `A′ est le symétrique de A par rapport à O. On a OA = ${fmt(d)} cm. Écris la longueur OA′, en cm.`,
      answer: num(d, 'cm'),
      traps: traps(d, [
        [mul(d, r(2)), 'O est le milieu de [AA′] : OA′ est égal à OA, pas à AA′.'],
        [mul(d, r(1, 2)), 'O est le milieu de [AA′] : OA′ est égal à OA, pas à sa moitié.'],
      ]),
      hint: 'O est le milieu de [AA′] : que peux-tu dire des longueurs OA et OA′ ?',
      steps: [
        'Rappelle-toi que O est le milieu du segment [AA′].',
        'Observe : un milieu partage le segment en deux parties égales.',
        `Retiens que OA′ = OA, donc OA′ vaut **${fmt(d)} cm**.`,
      ],
      targetSeconds: 15,
    };
  }
  const l = dec(rng.int(15, 95), 1);
  return {
    prompt: `Le segment [AB] mesure ${fmt(l)} cm. [A′B′] est son symétrique par rapport à un point O. Écris la longueur de [A′B′], en cm.`,
    answer: num(l, 'cm'),
    traps: traps(l, [[mul(l, r(2)), 'Une symétrie centrale conserve les longueurs : on ne double pas.']]),
    hint: 'Quand on fait tourner un dessin d’un demi-tour, est-ce qu’il s’agrandit ?',
    steps: [
      'Imagine le segment [AB] qui fait un demi-tour autour de O.',
      'Observe : il tourne sans s’étirer ni se raccourcir.',
      `Retiens que A′B′ = AB, donc la longueur est **${fmt(l)} cm**.`,
    ],
    targetSeconds: 15,
  };
}

/** Retrouver une distance à partir de l'autre : le centre est le milieu de [MM′]. */
function milieu(rng: Rng): QuestionDraft {
  if (rng.next() < 0.5) {
    const half = dec(2 * rng.int(6, 40) + 1, 1);
    const full = mul(half, r(2));
    return {
      prompt: `M′ est le symétrique de M par rapport à O. On a MM′ = ${fmt(full)} cm. Calcule la distance OM, en cm.`,
      answer: num(half, 'cm'),
      traps: traps(half, [
        [full, 'MM′ est la distance entre M et M′ : O est au milieu, donc OM est la moitié.'],
        [mul(full, r(2)), 'O est au milieu de [MM′] : OM est la moitié de MM′, pas le double.'],
      ]),
      hint: 'O est le milieu de [MM′] : OM est une partie de MM′. Laquelle ?',
      steps: [
        'Rappelle-toi que O est le milieu du segment [MM′].',
        `Observe : OM est la moitié de MM′, donc il faut diviser ${fmt(full)} par 2.`,
        `Calcule : ${fmt(full)} ÷ 2.`,
        `Écris la distance OM : **${fmt(half)} cm**.`,
      ],
      targetSeconds: 30,
    };
  }
  const d = dec(rng.int(12, 85), 1);
  const full = mul(d, r(2));
  return {
    prompt: `M′ est le symétrique de M par rapport à O. On a OM = ${fmt(d)} cm. Calcule la distance MM′, en cm.`,
    answer: num(full, 'cm'),
    traps: traps(full, [
      [d, 'OM n’est que la moitié du trajet : M′ est aussi à OM de l’autre côté de O.'],
      [mul(d, r(1, 2)), 'O est le milieu de [MM′] : MM′ est le double de OM, pas la moitié.'],
    ]),
    hint: 'O est le milieu de [MM′] : combien de fois la longueur OM faut-il pour aller de M à M′ ?',
    steps: [
      'Rappelle-toi que O est le milieu du segment [MM′].',
      `Observe : OM′ est égal à OM = ${fmt(d)} cm.`,
      `Additionne les deux morceaux : ${fmt(d)} + ${fmt(d)}.`,
      `Écris la distance MM′ : **${fmt(full)} cm**.`,
    ],
    targetSeconds: 30,
  };
}

function probleme(rng: Rng): QuestionDraft {
  if (rng.next() < 0.5) {
    const L = rng.int(4, 15);
    const l = rng.int(2, L - 1);
    const total = 4 * (L + l);
    return {
      prompt: `Un jardinier trace un massif rectangulaire de ${L} m sur ${l} m. Il trace aussi son symétrique par rapport à un point O, puis clôture les deux massifs. Calcule la longueur totale de clôture, en m.`,
      answer: num(total, 'm'),
      traps: traps(r(total), [
        [2 * (L + l), 'Il y a deux massifs : le symétrique a le même périmètre, il faut le compter aussi.'],
        [2 * L * l, 'Pour une clôture, on calcule des périmètres, pas des aires.'],
        [L + l, 'Le périmètre d’un rectangle compte ses quatre côtés : 2 × (L + l).'],
      ]),
      hint: 'Le massif symétrique a-t-il le même périmètre que le premier ? Calcule-le, puis compte deux massifs.',
      steps: [
        `Calcule le périmètre du massif : 2 × (${L} + ${l}) = ${2 * (L + l)} m.`,
        'Observe : le massif symétrique a les mêmes longueurs, donc le même périmètre.',
        `Additionne les deux périmètres : ${2 * (L + l)} + ${2 * (L + l)}.`,
        `Écris la longueur de clôture : **${total} m**.`,
      ],
      targetSeconds: 70,
    };
  }
  const base = 2 * rng.int(3, 12);
  const h = rng.int(3, 12);
  const total = base * h;
  return {
    prompt: `Une affiche triangulaire a pour base ${base} cm et pour hauteur ${h} cm. On colle aussi son symétrique par rapport à un point O, sans chevauchement. Calcule l’aire totale couverte, en cm^2.`,
    answer: num(total, 'cm^2'),
    traps: traps(r(total), [
      [(base * h) / 2, 'Il y a deux affiches : le symétrique a la même aire, il faut la compter aussi.'],
      [2 * base * h, 'L’aire d’un triangle est base × hauteur ÷ 2 : n’oublie pas la division par 2.'],
      [base + h, 'Une aire se calcule avec une multiplication, pas une addition.'],
    ]),
    hint: 'Calcule l’aire d’une affiche (un triangle), puis compte deux affiches : l’aire est conservée.',
    steps: [
      `Calcule l’aire d’une affiche : ${base} × ${h} ÷ 2 = ${(base * h) / 2} cm^2.`,
      'Observe : l’affiche symétrique a la même aire, car une symétrie centrale conserve les aires.',
      `Additionne les deux aires : ${(base * h) / 2} + ${(base * h) / 2}.`,
      `Écris l’aire totale : **${total} cm^2**.`,
    ],
    targetSeconds: 70,
  };
}

export const symetrieProprietes = skill(
  'm5-symetrie-proprietes',
  'Propriétés de la symétrie centrale',
  'Connaitre les propriétés du demi-tour',
  [
    'Un **demi-tour** retourne une figure sans la déformer, comme un dessin qu’on tourne sur la table.',
    'Les longueurs, les angles et les aires sont conservés, et le centre O est le milieu de [MM′].',
    'L’image d’une droite qui ne passe pas par O est une droite parallèle.',
  ],
  sens(
    'usage',
    'Ces propriétés servent à reconnaître deux figures images l’une de l’autre par un demi-tour.',
    'Dire si des figures planes sont images l’une de l’autre par une symétrie axiale (dont on identifie l’axe) ou par un demi-tour (dont on identifie le centre).',
  ),
  (rng, level: Level) => {
    if (level === 1) return longueur(rng);
    if (level === 2) return affirmation(rng);
    if (level === 3) return conserve(rng);
    return level === 4 ? milieu(rng) : probleme(rng);
  },
);
