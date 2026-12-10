import { choice, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure, QuestionDraft, Skill } from '../../types.ts';
import type { Contexte } from './contexte.ts';
import { at, cinqNiveaux, fixe, parNiveau } from './niveaux.ts';

/**
 * « Les angles » au CM1, 5 niveaux (lot ma-cm1-n06). Programme du cycle 3 (17 avril 2025) : utiliser le lexique
 * associé aux angles et comparer des angles ; au cours moyen, seuls des angles saillants (plus petits qu'un
 * angle plat). Les degrés et le rapporteur ne sont pas au programme du CM1 : on compare à l'angle droit
 * (coin de feuille, équerre) sans jamais mesurer.
 */

export type Pt = readonly [number, number];
type Genre = 'aigu' | 'droit' | 'obtus';

/** Arrondi au centième ; « + 0 » évite le zéro négatif. */
const arrondi = (x: number) => Math.round(x * 100) / 100 + 0;
export const polaire = (o: Pt, deg: number, len: number): Pt => {
  const a = (deg * Math.PI) / 180;
  return [arrondi(o[0] + len * Math.cos(a)), arrondi(o[1] + len * Math.sin(a))];
};
const NOMS = ['A', 'B', 'C', 'D', 'E'];
export const polygone = (pts: readonly Pt[], noms: readonly string[] = NOMS): Figure => ({
  kind: 'polygon',
  vertices: pts.map(([x, y], i) => ({ name: noms[i] ?? '', x, y })),
});

/** Nature de l'angle au sommet `i` d'un polygone convexe (coordonnées entières : calcul exact). */
const genre = (p: readonly Pt[], i: number): Genre => {
  const c = at(p, (i + p.length) % p.length);
  const a = at(p, (i + p.length - 1) % p.length);
  const b = at(p, (i + 1) % p.length);
  const d = (a[0] - c[0]) * (b[0] - c[0]) + (a[1] - c[1]) * (b[1] - c[1]);
  return Math.abs(d) < 1e-9 ? 'droit' : d > 0 ? 'aigu' : 'obtus';
};
const compter = (p: readonly Pt[], g: Genre) => p.filter((_, i) => genre(p, i) === g).length;

const DEFINITION: Record<Genre, string> = {
  aigu: 'Un angle aigu est plus fermé que le coin d’une feuille.',
  droit: 'Un angle droit colle exactement au coin d’une feuille.',
  obtus: 'Un angle obtus est plus ouvert que le coin d’une feuille.',
};
const COMPARE: Record<Genre, string> = {
  aigu: 'plus fermé que le coin de la feuille',
  droit: 'pareil que le coin de la feuille',
  obtus: 'plus ouvert que le coin de la feuille',
};

// ——— Niveau 1 : reconnaître la nature d'un angle sur un triangle ———

export const angleN1 = (rng: Rng): QuestionDraft => {
  const g = rng.pick<Genre>(['aigu', 'droit', 'obtus']);
  const ouverture = g === 'aigu' ? rng.int(35, 70) : g === 'droit' ? 90 : rng.int(110, 145);
  const rot = g === 'droit' ? 90 * rng.int(0, 3) : 30 * rng.int(0, 11);
  const k = rng.int(0, 2);
  const sommet: Pt = [0, 0];
  const bout1 = polaire(sommet, rot, rng.int(4, 7));
  const bout2 = polaire(sommet, rot + ouverture, rng.int(4, 7));
  const pts: Pt[] = [sommet, bout1, bout2];
  // Le sommet de l'angle porte l'une des trois lettres, les autres suivent.
  const noms = ['A', 'B', 'C'];
  const nom = at(noms, k);
  const ordre = [nom, at(noms, (k + 1) % 3), at(noms, (k + 2) % 3)];
  return {
    prompt: `Choisis le mot qui décrit l’angle au sommet ${nom}.`,
    figure: polygone(pts, ordre),
    ...fixe(['aigu', 'droit', 'obtus'], g, (o) => `${DEFINITION[o as Genre]} Ici, l’angle est ${g}.`),
    hint: 'Compare l’angle avec le coin d’une feuille.',
    steps: [
      `Pose le coin d’une feuille sur le sommet ${nom}.`,
      `Regarde : l’angle est ${COMPARE[g]}.`,
      `Choisis le mot : **${g}**.`,
    ],
    targetSeconds: 20,
  };
};

// ——— Niveau 2 : comparer les trois angles d'un triangle ———

/** Trois angles (multiples de 5°, somme 180°) séparés d'au moins 15° : on les dessine, on ne les mesure pas. */
export function troisAngles(rng: Rng): [number, number, number] {
  for (;;) {
    const x = 5 * rng.int(4, 24);
    const y = 5 * rng.int(4, 24);
    const z = 180 - x - y;
    const t = [x, y, z].sort((a, b) => a - b);
    const [p, m, g] = [at(t, 0), at(t, 1), at(t, 2)];
    if (p >= 20 && g <= 125 && m - p >= 15 && g - m >= 15) return rng.shuffle([x, y, z]) as [number, number, number];
  }
}

const angleN2 = (rng: Rng): QuestionDraft => {
  const [aA, aB, aC] = troisAngles(rng);
  const rad = (d: number) => (d * Math.PI) / 180;
  const L = 8;
  const AC = (L * Math.sin(rad(aB))) / Math.sin(rad(aC));
  const A: Pt = [0, 0];
  const B: Pt = [L, 0];
  const C = polaire(A, aA, AC);
  const angles = { A: aA, B: aB, C: aC } as const;
  const plusGrand = rng.int(0, 1) === 0;
  const lettres = ['A', 'B', 'C'] as const;
  const bon = [...lettres].sort((x, y) => (plusGrand ? angles[y] - angles[x] : angles[x] - angles[y]))[0] ?? 'A';
  const label = (v: string) => `L’angle en ${v}`;
  const adj = plusGrand ? 'plus ouvert' : 'plus fermé';
  const mot = plusGrand ? 'le plus grand' : 'le plus petit';
  return {
    prompt: `Choisis l’angle ${mot} de ce triangle.`,
    figure: polygone([A, B, C]),
    ...choice(rng, label(bon), [
      ...lettres
        .filter((v) => v !== bon)
        .map((v) => ({
          label: label(v),
          why: `Compare l’ouverture, pas la longueur des côtés : l’angle en ${bon} est ${adj} que l’angle en ${v}.`,
        })),
      { label: 'Les trois angles sont égaux', why: 'Les trois angles n’ont pas la même ouverture : compare-les.' },
    ]),
    hint: 'Regarde l’ouverture, pas la longueur des côtés.',
    steps: [
      'Regarde l’ouverture de chaque angle, pas la longueur des côtés.',
      'Compare les trois angles deux par deux.',
      `Choisis l’angle ${plusGrand ? 'le plus ouvert' : 'le plus fermé'} : **${label(bon)}**.`,
    ],
    targetSeconds: 30,
  };
};

// ——— Niveaux 3 et 4 : compter les angles d'une figure ———

const FORMES: readonly ((rng: Rng) => Pt[])[] = [
  (rng) => {
    const w = rng.int(3, 6);
    const h = rng.int(2, w - 1);
    return [
      [0, 0],
      [w, 0],
      [w, h],
      [0, h],
    ];
  },
  (rng) => {
    const s = rng.int(2, 5);
    return [
      [0, 0],
      [s, 0],
      [s, s],
      [0, s],
    ];
  },
  (rng) => {
    const w = rng.int(3, 6);
    const h = rng.int(2, 5);
    return [
      [0, 0],
      [w, 0],
      [0, h],
    ];
  },
  (rng) => {
    const w = rng.int(4, 7);
    const haut = rng.int(1, w - 2);
    const h = rng.int(2, 4);
    return [
      [0, 0],
      [w, 0],
      [haut, h],
      [0, h],
    ];
  },
  (rng) => {
    const w = rng.int(3, 6);
    const d = rng.int(1, 2);
    const h = rng.int(2, 4);
    return [
      [0, 0],
      [w, 0],
      [w + d, h],
      [d, h],
    ];
  },
  (rng) => {
    const w = rng.int(2, 4);
    const h = rng.int(1, w - 1);
    return [
      [0, h],
      [w, 0],
      [2 * w, h],
      [w, 2 * h],
    ];
  },
  (rng) => {
    const w = 2 * rng.int(2, 3);
    const h = rng.int(2, 3);
    const k = rng.int(1, 2);
    return [
      [0, 0],
      [w, 0],
      [w, h],
      [w / 2, h + k],
      [0, h],
    ];
  },
  (rng) => {
    const w = rng.int(4, 7);
    const x = rng.int(1, w - 1);
    const h = rng.int(2, 5);
    return [
      [0, 0],
      [w, 0],
      [x, h],
    ];
  },
  (rng) => {
    const w = rng.int(3, 6);
    const d = rng.int(1, 3);
    const h = rng.int(2, 4);
    return [
      [0, 0],
      [w, 0],
      [-d, h],
    ];
  },
];

/** Une figure tirée au hasard, tournée d'un multiple de 90° et parfois retournée. */
function figureAleatoire(rng: Rng): Pt[] {
  let p: Pt[] = at(FORMES, rng.int(0, FORMES.length - 1))(rng);
  for (let t = rng.int(0, 3); t > 0; t--) p = p.map(([x, y]): Pt => [-y, x]);
  return rng.int(0, 1) === 0 ? p : p.map(([x, y]): Pt => [-x, y]).reverse();
}

const angleN3 = (rng: Rng): QuestionDraft => {
  const p = figureAleatoire(rng);
  const n = p.length;
  const droits = compter(p, 'droit');
  return {
    prompt: 'Compte les angles droits de cette figure.',
    figure: polygone(p),
    answer: { kind: 'number', value: r(droits) },
    traps: traps(r(droits), [
      [n, 'Tu as compté tous les coins. Garde seulement ceux qui collent au coin de la feuille.'],
      [n - droits, 'Tu as compté les coins qui ne sont pas droits. On cherche les coins droits.'],
      [droits + 1, 'Tu as compté un coin de trop : vérifie chaque coin avec le coin d’une feuille.'],
      [Math.max(droits - 1, 0), 'Tu as oublié un coin droit : vérifie chaque coin avec le coin d’une feuille.'],
    ]),
    hint: 'Pose le coin d’une feuille sur chaque sommet.',
    steps: [
      'Pose le coin d’une feuille sur chaque sommet, l’un après l’autre.',
      'Compte les sommets où la feuille colle exactement.',
      `Écris le nombre d’angles droits : **${droits}**.`,
    ],
    targetSeconds: 35,
  };
};

const angleN4 = (rng: Rng): QuestionDraft => {
  const p = figureAleatoire(rng);
  const n = p.length;
  const aigus = compter(p, 'aigu');
  const droits = compter(p, 'droit');
  const obtus = compter(p, 'obtus');
  return {
    prompt: 'Compte les angles aigus de cette figure.',
    figure: polygone(p),
    answer: { kind: 'number', value: r(aigus) },
    traps: traps(r(aigus), [
      [obtus, 'Tu as compté les angles obtus, plus ouverts que le coin de la feuille.'],
      [aigus + droits, 'Un angle droit n’est pas un angle aigu : il colle exactement à la feuille.'],
      [n, 'Tu as compté tous les angles. Garde seulement ceux plus fermés que le coin de la feuille.'],
      [droits, 'Tu as compté les angles droits. Un angle aigu est plus fermé que le coin de la feuille.'],
    ]),
    hint: 'Un angle aigu est plus fermé que le coin d’une feuille.',
    steps: [
      'Pose le coin d’une feuille sur chaque sommet, l’un après l’autre.',
      'Compte les sommets où l’angle est plus fermé que la feuille.',
      `Écris le nombre d’angles aigus : **${aigus}**.`,
    ],
    targetSeconds: 40,
  };
};

// ——— Niveau 5 : angle des aiguilles d'une horloge ———

/** Écart en heures entre les aiguilles à `h` heures pile, par le plus court chemin. */
const ecart = (h: number) => Math.min(h, 12 - h);

const angleN5 = (rng: Rng): QuestionDraft => {
  const ecarts = rng.shuffle([1, 2, 3, 4, 5]).slice(0, 3);
  const heures = ecarts.map((e) => (rng.int(0, 1) === 0 ? e : 12 - e));
  const plusGrand = rng.int(0, 1) === 0;
  const tri = [...heures].sort((a, b) => (plusGrand ? ecart(b) - ecart(a) : ecart(a) - ecart(b)));
  const bon = at(tri, 0);
  const mot = plusGrand ? 'grand' : 'petit';
  const ouvert = plusGrand ? 'plus ouvert' : 'plus fermé';
  return {
    prompt: `Les deux aiguilles d’une horloge forment un angle. Choisis l’heure où cet angle est le plus ${mot}.`,
    ...choice(
      rng,
      `${bon} h`,
      heures
        .filter((h) => h !== bon)
        .map((h) => ({
          label: `${h} h`,
          why: `À ${bon} h, l’angle est ${ouvert} qu’à ${h} h. Compte l’écart entre les aiguilles, pas le nombre de l’heure.`,
        })),
    ),
    hint: 'À 3 h, les aiguilles forment un angle droit : garde ce repère.',
    steps: [
      'Imagine l’horloge à chaque heure pile.',
      `Compte l’écart en heures entre les aiguilles, par le chemin le plus court : ${heures.map((h) => `${h} h → ${ecart(h)}`).join(' ; ')}.`,
      `Choisis l’écart le plus ${mot} : **${bon} h**.`,
    ],
    targetSeconds: 40,
  };
};

/** « Comparer des angles » du CM1, avec l'identifiant d'origine. */
export function anglesCm1({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('angles'),
      'Comparer des angles',
      'Comparer des angles',
      [
        'Un **angle droit** est le coin d’une feuille.',
        'Un angle **aigu** est plus fermé qu’un angle droit ; un angle **obtus** est plus ouvert.',
        'Pour comparer deux angles, regarde l’ouverture, pas la longueur des côtés.',
      ],
      parNiveau([angleN1, angleN2, angleN3, angleN4, angleN5]),
    ),
  ];
}
