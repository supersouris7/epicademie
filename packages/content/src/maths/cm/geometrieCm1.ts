import { choice, num, traps } from '../../build.ts';
import { r, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure, QuestionDraft, Skill } from '../../types.ts';
import { NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Figures, symétrie et solides » au CM1, 5 niveaux (lot ma-cm1-n05). Programme du cycle 3 (17 avril 2025) :
 * reconnaître et nommer le carré, le rectangle, le losange et les triangles en faisant référence à leur définition ;
 * décrire un cercle et un disque par la distance à un point ; compléter une figure pour la rendre symétrique par
 * rapport à une droite horizontale ou verticale ; nommer les solides (cube, pavé, prisme droit, pyramide, cylindre…)
 * et connaître le nombre et la nature des faces ; utiliser le vocabulaire des déplacements.
 */

const positifs = (correct: Rational, list: readonly (readonly [Rational | number, string])[]) =>
  traps(
    correct,
    list.filter(([v]) => (typeof v === 'number' ? v : v.n) > 0),
  );

// ——— Reconnaître les figures ———

type Cle = 'carre' | 'rectangle' | 'losange' | 'equilateral' | 'isocele' | 'rectTriangle';

interface Forme {
  readonly nom: string;
  /** Propriétés, écrites pour qu'une seule figure convienne. */
  readonly d: string;
  readonly dessin: Figure;
  /** Figures qui ne peuvent pas être juste à sa place (jamais une figure « aussi vraie »). */
  readonly autres: readonly Cle[];
  /** Écritures acceptées en saisie (la saisie n'est posée que pour les figures de `SAISIE`). */
  readonly ecritures: readonly string[];
}

const sommets = (pts: readonly (readonly [number, number])[]) =>
  pts.map(([x, y], i) => ({ name: 'ABCD'.charAt(i), x, y }));

const FORMES: Readonly<Record<Cle, Forme>> = {
  carre: {
    nom: 'Un carré',
    d: '4 côtés égaux et 4 angles droits',
    dessin: {
      kind: 'polygon',
      vertices: sommets([
        [0, 0],
        [4, 0],
        [4, 4],
        [0, 4],
      ]),
      ticks: [1, 1, 1, 1],
      rightAngles: [0, 1, 2, 3],
    },
    autres: ['equilateral', 'isocele', 'rectTriangle'],
    ecritures: ['carré', 'un carré', 'le carré', 'carre', 'un carre'],
  },
  rectangle: {
    nom: 'Un rectangle',
    d: '4 angles droits et des côtés qui ne sont pas tous égaux',
    dessin: {
      kind: 'polygon',
      vertices: sommets([
        [0, 0],
        [6, 0],
        [6, 3],
        [0, 3],
      ]),
      ticks: [1, 2, 1, 2],
      rightAngles: [0, 1, 2, 3],
    },
    autres: ['carre', 'losange', 'rectTriangle'],
    ecritures: ['rectangle', 'un rectangle', 'le rectangle'],
  },
  losange: {
    nom: 'Un losange',
    d: '4 côtés égaux et aucun angle droit',
    dessin: {
      kind: 'polygon',
      vertices: sommets([
        [0, 2],
        [3, 0],
        [6, 2],
        [3, 4],
      ]),
      ticks: [1, 1, 1, 1],
    },
    autres: ['carre', 'rectangle', 'equilateral'],
    ecritures: ['losange', 'un losange', 'le losange'],
  },
  equilateral: {
    nom: 'Un triangle équilatéral',
    d: '3 côtés de même longueur',
    dessin: {
      kind: 'polygon',
      vertices: [
        { name: 'A', x: 0, y: 0 },
        { name: 'B', x: 6, y: 0 },
        { name: 'C', x: 3, y: 5.2 },
      ],
      ticks: [1, 1, 1],
    },
    autres: ['carre', 'losange', 'rectTriangle'],
    ecritures: ['triangle équilatéral', 'équilatéral', 'un triangle équilatéral', 'le triangle équilatéral'],
  },
  isocele: {
    nom: 'Un triangle isocèle',
    d: '3 côtés dont 2 seulement ont la même longueur',
    dessin: {
      kind: 'polygon',
      vertices: [
        { name: 'A', x: 0, y: 0 },
        { name: 'B', x: 6, y: 0 },
        { name: 'C', x: 3, y: 5 },
      ],
      ticks: [0, 1, 1],
    },
    autres: ['equilateral', 'carre', 'losange'],
    ecritures: [
      'triangle isocèle',
      'isocèle',
      'un triangle isocèle',
      'le triangle isocèle',
      'triangle isocele',
      'isocele',
    ],
  },
  rectTriangle: {
    nom: 'Un triangle rectangle',
    d: '3 côtés et un angle droit',
    dessin: {
      kind: 'polygon',
      vertices: [
        { name: 'A', x: 0, y: 0 },
        { name: 'B', x: 4, y: 0 },
        { name: 'C', x: 0, y: 3 },
      ],
      rightAngles: [0],
    },
    autres: ['equilateral', 'carre', 'losange'],
    ecritures: ['triangle rectangle', 'un triangle rectangle', 'le triangle rectangle'],
  },
};
const CLES = Object.keys(FORMES) as Cle[];
const forme = (c: Cle) => FORMES[c];
const min1 = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Distracteurs du niveau 1 : des figures très différentes de celle qui est dessinée. */
const LOIN: Readonly<Record<Cle, readonly Cle[]>> = {
  carre: ['equilateral', 'rectTriangle'],
  rectangle: ['losange', 'isocele'],
  losange: ['rectangle', 'equilateral'],
  equilateral: ['carre', 'rectTriangle'],
  isocele: ['rectTriangle', 'carre'],
  rectTriangle: ['equilateral', 'carre'],
};

const pourquoiNon = (bonne: Cle, fausse: Cle) =>
  `Cette figure a ${forme(bonne).d} : ce n’est pas ${min1(forme(fausse).nom)}.`;

const figuresN1 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CLES);
  const f = forme(c);
  return {
    prompt: 'Choisis le nom de cette figure.',
    figure: f.dessin,
    ...choice(
      rng,
      f.nom,
      LOIN[c].map((x) => ({ label: forme(x).nom, why: pourquoiNon(c, x) })),
    ),
    hint: 'Compte les côtés, puis regarde les petits traits et les angles droits.',
    steps: [
      'Compte les côtés de la figure.',
      'Regarde les petits traits : ils marquent les côtés égaux. Un petit carré dans un coin marque un angle droit.',
      `Choisis le bon nom : **${min1(f.nom)}**.`,
    ],
    targetSeconds: 20,
  };
};

const figuresN2 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CLES);
  const f = forme(c);
  const faux = rng.shuffle([...f.autres]).slice(0, 3);
  return {
    prompt: `Choisis la figure qui a ${f.d}.`,
    ...choice(
      rng,
      f.nom,
      faux.map((x) => ({
        label: forme(x).nom,
        why: pourquoiNon(c, x).replace('Cette figure a', 'Regarde : tu cherches'),
      })),
    ),
    hint: 'Compte les côtés, puis cherche les côtés égaux et les angles droits.',
    steps: [
      `Lis la description : ${f.d}.`,
      'Compte les côtés : 3 pour un triangle, 4 pour les autres.',
      `Garde la seule figure qui va avec tout : **${min1(f.nom)}**.`,
    ],
    targetSeconds: 25,
  };
};

const SAISIE: readonly { cle: Cle; d: string }[] = [
  { cle: 'rectangle', d: '4 angles droits et des côtés qui ne sont pas tous égaux' },
  { cle: 'rectangle', d: '4 angles droits, avec 2 grands côtés et 2 petits côtés' },
  { cle: 'losange', d: '4 côtés égaux et aucun angle droit' },
  { cle: 'losange', d: '4 côtés de même longueur, mais les angles ne sont pas droits' },
  { cle: 'isocele', d: '3 côtés dont 2 seulement ont la même longueur' },
  { cle: 'isocele', d: '3 côtés : deux sont égaux et le troisième est différent' },
  { cle: 'rectTriangle', d: '3 côtés et un angle droit' },
  { cle: 'rectTriangle', d: '3 côtés dont deux se coupent en formant un angle droit' },
];

const figuresN3 = (rng: Rng): QuestionDraft => {
  const q = rng.pick(SAISIE);
  const f = forme(q.cle);
  return {
    prompt: `Écris le nom de la figure qui a ${q.d}.`,
    answer: { kind: 'text', accepted: [...f.ecritures] },
    hint: 'Compte les côtés, puis cherche les côtés égaux et les angles droits.',
    steps: [
      `Lis la description : ${q.d}.`,
      'Compte les côtés : 3 pour un triangle, 4 pour les autres.',
      `Écris le nom de la figure : **${min1(f.nom).replace(/^un /, '')}**.`,
    ],
    targetSeconds: 30,
  };
};

const figuresN4 = (rng: Rng): QuestionDraft => {
  const choisies = rng.shuffle([...CLES]).slice(0, 5);
  // Colonne de droite décalée de deux rangs : le même énoncé a toujours la même réponse.
  const n = choisies.length;
  const droite = choisies.map((_, j) => forme(choisies[(j + 2) % n] ?? 'carre').d);
  return {
    prompt: `Associe chaque figure à sa description : ${choisies.map((c) => min1(forme(c).nom)).join(', ')}.`,
    answer: {
      kind: 'match',
      left: choisies.map((c) => forme(c).nom),
      right: droite,
      pairs: choisies.map((_, i) => (i - 2 + n) % n),
    },
    hint: 'Commence par la description la plus facile à reconnaître.',
    steps: [
      'Lis la première description. Compte les côtés.',
      'Cherche les côtés égaux et les angles droits.',
      `Relie chaque figure à sa description : **${choisies.map((c) => min1(forme(c).nom)).join(' ; ')}**.`,
    ],
    targetSeconds: 70,
  };
};

const VRAIES: readonly string[] = [
  'Un carré est aussi un rectangle.',
  'Un carré est aussi un losange.',
  'Un triangle équilatéral a au moins 2 côtés de même longueur.',
  'Un rectangle a toujours 4 angles droits.',
  'Un losange a toujours 4 côtés de même longueur.',
  'Un triangle rectangle a toujours un angle droit.',
];
const FAUSSES: readonly (readonly [string, string])[] = [
  ['Un rectangle est toujours un carré.', 'Un rectangle a 4 angles droits, mais ses côtés ne sont pas toujours égaux.'],
  [
    'Un losange a toujours 4 angles droits.',
    'Un losange a 4 côtés égaux, mais ses angles ne sont pas toujours droits.',
  ],
  ['Un triangle équilatéral a un angle droit.', 'Un triangle équilatéral n’a aucun angle droit.'],
  ['Un carré a seulement 2 angles droits.', 'Un carré a 4 angles droits.'],
  [
    'Un triangle isocèle a toujours 3 côtés égaux.',
    'Un triangle isocèle a 2 côtés égaux. Les 3 côtés égaux, c’est l’équilatéral.',
  ],
  ['Un losange est toujours un carré.', 'Un losange a 4 côtés égaux, mais pas toujours 4 angles droits.'],
  ['Un triangle rectangle a 3 angles droits.', 'Un triangle rectangle a un seul angle droit.'],
];

const figuresN5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const vraie = rng.pick(VRAIES);
  const fausses = rng.shuffle([...FAUSSES]).slice(0, 3);
  return {
    prompt: `${nom} écrit quatre phrases sur les figures. Choisis celle qui est vraie.`,
    ...choice(
      rng,
      vraie,
      fausses.map(([label, why]) => ({ label, why })),
    ),
    hint: 'Teste chaque phrase avec une figure que tu imagines.',
    steps: [
      'Lis la première phrase. Imagine la figure dont elle parle.',
      'Cherche un exemple qui prouve que la phrase est fausse.',
      `Garde la seule phrase qui est toujours vraie : **${vraie}**`,
    ],
    targetSeconds: 50,
  };
};

// ——— Cercle et disque ———

const TERMES: readonly { mot: string; def: string; loin: readonly string[] }[] = [
  {
    mot: 'un rayon',
    def: 'Le segment qui va du centre jusqu’à un point du cercle',
    loin: ['un diamètre', 'un disque'],
  },
  {
    mot: 'un diamètre',
    def: 'Le segment qui passe par le centre et dont les deux bouts sont sur le cercle',
    loin: ['un rayon', 'un disque'],
  },
  {
    mot: 'un cercle',
    def: 'La ligne ronde, le contour, dont tous les points sont à la même distance du centre',
    loin: ['un rayon', 'un diamètre'],
  },
  {
    mot: 'un disque',
    def: 'La surface entière à l’intérieur d’un cercle, contour compris',
    loin: ['un rayon', 'un diamètre'],
  },
];

const WHY_MOT: Readonly<Record<string, string>> = {
  'un rayon': 'Un rayon est un segment qui va du centre au cercle.',
  'un diamètre': 'Un diamètre est un segment qui passe par le centre.',
  'un disque': 'Un disque est toute la surface à l’intérieur du cercle.',
  'un cercle': 'Un cercle est la ligne ronde du contour.',
};

const cercleN1 = (rng: Rng): QuestionDraft => {
  const t = rng.pick(TERMES);
  return {
    prompt: `${t.def}. Choisis son nom.`.replace(/^(.)/, (m) => m.toUpperCase()),
    ...choice(
      rng,
      t.mot,
      t.loin.map((x) => ({ label: x, why: `${WHY_MOT[x] ?? ''} Relis la description.` })),
    ),
    hint: 'Dessine un cercle avec son centre, puis place la description.',
    steps: [
      'Dessine un cercle et marque son centre.',
      'Regarde la description : où commence et où finit ce qu’on décrit ?',
      `Choisis le bon mot : **${t.mot}**.`,
    ],
    targetSeconds: 20,
  };
};

const OBJETS_ROND: readonly { o: string; mot: string; pourquoi: string }[] = [
  {
    o: 'Un cerceau de gymnastique, vu de dessus',
    mot: 'un cercle',
    pourquoi: 'On ne voit que la ligne ronde, sans l’intérieur : c’est un cercle.',
  },
  { o: 'Un rond de fil de fer', mot: 'un cercle', pourquoi: 'C’est seulement la ligne ronde : c’est un cercle.' },
  {
    o: 'Une assiette plate, vue de dessus',
    mot: 'un disque',
    pourquoi: 'On voit toute la surface, pas seulement le bord : c’est un disque.',
  },
  {
    o: 'Un rond de gazon dans un jardin',
    mot: 'un disque',
    pourquoi: 'C’est toute la surface qui est couverte : c’est un disque.',
  },
  {
    o: 'Une pièce de monnaie posée à plat',
    mot: 'un disque',
    pourquoi: 'On voit toute la surface de la pièce : c’est un disque.',
  },
  {
    o: 'Le trait rond tracé au compas sur une feuille',
    mot: 'un cercle',
    pourquoi: 'Le compas trace seulement le contour : c’est un cercle.',
  },
];
const MOTS_ROND = ['un cercle', 'un disque', 'un rayon', 'un diamètre'];

const cercleN2 = (rng: Rng): QuestionDraft => {
  const q = rng.pick(OBJETS_ROND);
  return {
    prompt: `${q.o}. Choisis le mot qui convient à sa forme.`,
    ...choice(
      rng,
      q.mot,
      MOTS_ROND.filter((m) => m !== q.mot).map((m) => ({
        label: m,
        why:
          m === 'un rayon' || m === 'un diamètre'
            ? 'Un rayon et un diamètre sont des segments, pas des formes rondes.'
            : q.pourquoi,
      })),
    ),
    hint: 'Le cercle est une ligne. Le disque est une surface.',
    steps: [
      'Regarde l’objet : voit-on seulement le contour, ou toute la surface ?',
      'Rappelle-toi : le contour est un cercle, la surface est un disque.',
      `Choisis le bon mot : **${q.mot}**.`,
    ],
    targetSeconds: 25,
  };
};

const cercleN3 = (rng: Rng): QuestionDraft => {
  const rad = rng.int(2, 15);
  const veutDiametre = rng.int(0, 1) === 1;
  return {
    prompt: veutDiametre
      ? `Le rayon d’un cercle mesure ${rad} cm. Écris son diamètre.`
      : `Le diamètre d’un cercle mesure ${2 * rad} cm. Écris son rayon.`,
    figure: { kind: 'disk', radiusLabel: veutDiametre ? `${rad} cm` : `${2 * rad} cm`, diameter: !veutDiametre },
    answer: num(veutDiametre ? 2 * rad : rad, 'cm'),
    traps: positifs(r(veutDiametre ? 2 * rad : rad), [
      [veutDiametre ? rad : 2 * rad, 'Le diamètre vaut 2 rayons : il passe par le centre.'],
      [veutDiametre ? rad + 2 : rad + 2, 'Calcule avec le double ou la moitié, pas en ajoutant 2.'],
    ]),
    hint: 'Le diamètre est deux fois plus long que le rayon.',
    steps: [
      'Regarde la figure : le diamètre traverse le cercle en passant par le centre.',
      veutDiametre ? `Prends le double du rayon : ${rad} × 2.` : `Prends la moitié du diamètre : ${2 * rad} ÷ 2.`,
      `Écris la réponse : **${veutDiametre ? 2 * rad : rad} cm**.`,
    ],
    targetSeconds: 20,
  };
};

const cercleN4 = (rng: Rng): QuestionDraft => {
  const rad = rng.int(3, 12);
  const v = rng.int(0, 2);
  if (v === 0) {
    return {
      prompt: `Pour tracer un cercle, tu écartes ton compas de ${rad} cm. Écris le diamètre du cercle tracé.`,
      answer: num(2 * rad, 'cm'),
      traps: positifs(r(2 * rad), [
        [rad, 'L’écartement du compas, c’est le rayon. Le diamètre est deux fois plus grand.'],
        [rad + 2, 'Pour passer du rayon au diamètre, on double : on n’ajoute pas 2.'],
      ]),
      hint: 'L’écartement du compas donne la distance du centre au cercle.',
      steps: [
        'Imagine le compas : sa pointe est au centre, sa mine trace le cercle.',
        `Retiens ceci : l’écartement du compas est le rayon, ${rad} cm.`,
        `Calcule le double du rayon : ${rad} × 2 = **${2 * rad} cm**.`,
      ],
      targetSeconds: 30,
    };
  }
  if (v === 1) {
    return {
      prompt: `Le point B est sur un cercle de centre O. Il est à ${rad} cm du point O. Écris le diamètre de ce cercle.`,
      answer: num(2 * rad, 'cm'),
      traps: positifs(r(2 * rad), [
        [rad, 'La distance OB est le rayon. Le diamètre est deux fois plus grand.'],
        [rad * rad, 'Ça multiplie le rayon par lui-même : il faut le doubler.'],
      ]),
      hint: 'Tous les points du cercle sont à la même distance du centre.',
      steps: [
        'Retiens ceci : un point du cercle est à un rayon du centre.',
        `Regarde la distance donnée : OB = ${rad} cm, donc le rayon est ${rad} cm.`,
        `Calcule le double du rayon : ${rad} × 2 = **${2 * rad} cm**.`,
      ],
      targetSeconds: 35,
    };
  }
  return {
    prompt: `Un disque a un diamètre de ${2 * rad} cm. Un point est sur son bord. Écris sa distance au centre.`,
    answer: num(rad, 'cm'),
    traps: positifs(r(rad), [
      [2 * rad, 'Le diamètre traverse tout le disque. Du centre au bord, c’est la moitié.'],
      [rad + 2, 'Pour passer du diamètre au rayon, on prend la moitié.'],
    ]),
    hint: 'Du centre au bord, on mesure un rayon.',
    steps: [
      'Imagine le disque : le centre est au milieu, le point sur le bord.',
      'Retiens ceci : du centre au bord, c’est un rayon.',
      `Prends la moitié du diamètre : ${2 * rad} ÷ 2 = **${rad} cm**.`,
    ],
    targetSeconds: 30,
  };
};

const cercleN5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const v = rng.int(0, 2);
  if (v === 0) {
    const rad = rng.int(2, 6);
    const n = rng.int(3, 5);
    return {
      prompt: `${nom} aligne ${n} pièces rondes de ${rad} cm de rayon, côte à côte. Combien de centimètres mesure la rangée ?`,
      answer: num(2 * rad * n, 'cm'),
      traps: positifs(r(2 * rad * n), [
        [rad * n, 'Chaque pièce occupe son diamètre, pas son rayon.'],
        [2 * rad, `Tu as compté une seule pièce : il y en a ${n}.`],
      ]),
      hint: 'Cherche d’abord la largeur d’une pièce.',
      steps: [
        `Calcule la largeur d’une pièce : son diamètre vaut ${rad} × 2 = ${2 * rad} cm.`,
        `Compte les pièces : il y en a ${n}.`,
        `Multiplie : ${2 * rad} × ${n} = **${2 * rad * n} cm**.`,
      ],
      targetSeconds: 60,
    };
  }
  if (v === 1) {
    const rad = rng.int(3, 9);
    return {
      prompt: `${nom} trace un rond de ${rad} m de rayon dans la cour. Quelle est la largeur du rond, d’un bord à l’autre en passant par le centre ?`,
      answer: num(2 * rad, 'm'),
      traps: positifs(r(2 * rad), [
        [rad, 'Ça, c’est le rayon. D’un bord à l’autre, il faut le diamètre.'],
        [rad * rad, 'Ça multiplie le rayon par lui-même : il faut le doubler.'],
      ]),
      hint: 'D’un bord à l’autre par le centre, on mesure un diamètre.',
      steps: [
        'Imagine le rond : tu traverses la cour par le centre.',
        'Retiens ceci : cette traversée est un diamètre, il vaut deux rayons.',
        `Calcule le double du rayon : ${rad} × 2 = **${2 * rad} m**.`,
      ],
      targetSeconds: 45,
    };
  }
  const rad = rng.int(3, 8);
  const dist = rng.pick([rad - 1, rad + 1, rad + 2].filter((x) => x > 0));
  const dedans = dist < rad;
  const bon = dedans ? 'Dans le disque' : 'Hors du disque';
  return {
    prompt: `Un cercle de centre O a un rayon de ${rad} cm. Le point M est à ${dist} cm de O. Choisis la position de M.`,
    ...choice(rng, bon, [
      { label: 'Sur le cercle', why: `Un point du cercle est à exactement ${rad} cm de O, pas à ${dist} cm.` },
      {
        label: dedans ? 'Hors du disque' : 'Dans le disque',
        why: dedans
          ? `${dist} cm est plus petit que ${rad} cm : M est plus près du centre que le bord.`
          : `${dist} cm est plus grand que ${rad} cm : M est plus loin du centre que le bord.`,
      },
    ]),
    hint: 'Compare la distance OM au rayon.',
    steps: [
      `Regarde la distance du point M au centre : ${dist} cm.`,
      `Compare avec le rayon : ${dist} et ${rad}.`,
      `Conclus : M est **${bon.toLowerCase()}**.`,
    ],
    targetSeconds: 50,
  };
};

// ——— Compléter par symétrie ———

export const LIM = 5;
export const QUADRILLAGE = { kind: 'grid', xMin: -LIM, xMax: LIM, yMin: -LIM, yMax: LIM, axes: false } as const;
export type Pt = { x: number; y: number };

/** Axe vertical (x = k) ou horizontal (y = k) et symétrique d'un point. */
export interface Axe {
  readonly vertical: boolean;
  readonly k: number;
}
export const symetrique = (p: Pt, a: Axe): Pt =>
  a.vertical ? { x: 2 * a.k - p.x, y: p.y } : { x: p.x, y: 2 * a.k - p.y };
export const traceAxe = (a: Axe) =>
  a.vertical ? { x1: a.k, y1: -LIM, x2: a.k, y2: LIM } : { x1: -LIM, y1: a.k, x2: LIM, y2: a.k };
export const distanceAxe = (p: Pt, a: Axe) => Math.abs((a.vertical ? p.x : p.y) - a.k);
export const dansGrille = (p: Pt) => Math.abs(p.x) <= LIM && Math.abs(p.y) <= LIM;
export const memePoint = (p: Pt, q: Pt) => p.x === q.x && p.y === q.y;

/** Tire un axe et un point qui n'est pas sur l'axe, dont le symétrique reste dans le quadrillage. */
export function tirage(rng: Rng, axeCentre: boolean, surAxe = false): { axe: Axe; a: Pt; img: Pt } {
  for (let i = 0; i < 1000; i++) {
    const axe: Axe = { vertical: rng.int(0, 1) === 1, k: axeCentre ? 0 : rng.pick([-2, -1, 1, 2]) };
    const a = { x: rng.int(-4, 4), y: rng.int(-4, 4) };
    const img = symetrique(a, axe);
    const dist = distanceAxe(a, axe);
    if (!dansGrille(img)) continue;
    if (surAxe ? dist !== 0 : dist === 0) continue;
    return { axe, a, img };
  }
  throw new Error('tirage impossible');
}

/** Candidats lettrés : le bon et des erreurs typiques, tous distincts, dans le quadrillage. */
function candidats(rng: Rng, a: Pt, axe: Axe, img: Pt, n: number) {
  const dist = distanceAxe(a, axe);
  const autre: Axe = { vertical: !axe.vertical, k: 0 };
  const erreurs: [Pt, string][] = [
    [symetrique(a, autre), 'Ce point est le symétrique de A par rapport à l’autre droite.'],
    [
      axe.vertical ? { x: img.x + 1, y: img.y } : { x: img.x, y: img.y + 1 },
      'Ce point est trop près ou trop loin : compte les carreaux.',
    ],
    [
      axe.vertical ? { x: a.x, y: -a.y } : { x: -a.x, y: a.y },
      'Ce point n’est pas de l’autre côté de la droite rouge.',
    ],
    [
      axe.vertical ? { x: img.x - 1, y: img.y } : { x: img.x, y: img.y - 1 },
      'Ce point est trop près ou trop loin : compte les carreaux.',
    ],
    [
      axe.vertical ? { x: a.x + dist * 2, y: a.y + 1 } : { x: a.x + 1, y: a.y + dist * 2 },
      'Ce point a bougé tout droit : le symétrique est de l’autre côté.',
    ],
  ];
  const pris: Pt[] = [a, img];
  const mauvais = erreurs.filter(([p]) => {
    if (!dansGrille(p) || pris.some((q) => memePoint(p, q))) return false;
    pris.push(p);
    return true;
  });
  const retenus = mauvais.slice(0, n - 1);
  const tous = rng.shuffle([{ p: img, ok: true, why: '' }, ...retenus.map(([p, why]) => ({ p, ok: false, why }))]);
  return tous.map((t, i) => ({ ...t, nom: 'BCDE'.charAt(i) }));
}

export const symetrieChoix = (rng: Rng, axeCentre: boolean, n: number): QuestionDraft => {
  for (;;) {
    const { axe, a, img } = tirage(rng, axeCentre);
    const cands = candidats(rng, a, axe, img, n);
    if (cands.length < n) continue;
    const bon = cands.find((c) => c.ok);
    const dist = distanceAxe(a, axe);
    return {
      prompt: `Choisis le symétrique de A par rapport à la droite rouge : ${n === 3 ? 'B, C ou D' : 'B, C, D ou E'} ?`,
      figure: {
        ...QUADRILLAGE,
        points: [
          { name: 'A', ...a, color: 'accent' },
          ...cands.map((c) => ({ name: c.nom, ...c.p, color: 'muted' as const })),
        ],
        axis: traceAxe(axe),
      },
      ...choice(
        rng,
        bon?.nom ?? '',
        cands.filter((c) => !c.ok).map((c) => ({ label: c.nom, why: c.why })),
      ),
      hint: 'Compte les carreaux de A jusqu’à la droite, puis autant de l’autre côté.',
      steps: [
        `Compte les carreaux de A jusqu’à la droite rouge : ${dist}.`,
        `Compte autant de carreaux de l’autre côté de la droite : ${dist}.`,
        `Cherche le point qui est là : **${bon?.nom}**.`,
      ],
      targetSeconds: n === 3 ? 25 : 35,
    };
  }
};

const symetrieN3 = (rng: Rng): QuestionDraft => {
  const { axe, a, img } = tirage(rng, true);
  const dist = distanceAxe(a, axe);
  return {
    prompt: 'Touche le quadrillage pour placer le symétrique de A par rapport à la droite rouge.',
    figure: { ...QUADRILLAGE, points: [{ name: 'A', ...a, color: 'accent' }], axis: traceAxe(axe), pick: true },
    answer: { kind: 'point', ...img },
    traps: [
      {
        point: symetrique(a, { vertical: !axe.vertical, k: 0 }),
        why: 'Ce point est le symétrique par rapport à l’autre droite.',
      },
    ].filter((t) => dansGrille(t.point) && !memePoint(t.point, img)),
    hint: 'Compte les carreaux de A jusqu’à la droite, puis autant de l’autre côté.',
    steps: [
      `Compte les carreaux de A jusqu’à la droite rouge : ${dist}.`,
      `Compte autant de carreaux de l’autre côté : ${dist}.`,
      'Touche le point : c’est **le nœud entouré en vert**.',
    ],
    targetSeconds: 25,
  };
};

export const symetrieN4 = (rng: Rng): QuestionDraft => {
  const surAxe = rng.int(0, 4) === 0;
  const { axe, a, img } = tirage(rng, false, surAxe);
  const dist = distanceAxe(a, axe);
  return {
    prompt: 'Touche le nœud du symétrique de A. La droite rouge peut être loin du centre.',
    figure: { ...QUADRILLAGE, points: [{ name: 'A', ...a, color: 'accent' }], axis: traceAxe(axe), pick: true },
    answer: { kind: 'point', ...img },
    traps: (surAxe
      ? [
          {
            point: symetrique(a, { vertical: axe.vertical, k: axe.k + 1 }),
            why: 'A est sur la droite : il reste à sa place.',
          },
        ]
      : [
          {
            point: symetrique(a, { vertical: axe.vertical, k: 0 }),
            why: 'Compte à partir de la droite rouge, pas à partir du centre.',
          },
        ]
    ).filter((t) => dansGrille(t.point) && !memePoint(t.point, img)),
    hint: 'Compte les carreaux à partir de la droite rouge.',
    steps: surAxe
      ? [
          'Regarde où se trouve A : il est sur la droite rouge.',
          'Retiens ceci : un point de la droite est à 0 carreau de la droite.',
          'Touche A lui-même : **le nœud entouré en vert**.',
        ]
      : [
          `Compte les carreaux de A jusqu’à la droite rouge : ${dist}.`,
          `Compte autant de carreaux de l’autre côté : ${dist}.`,
          'Touche le point : c’est **le nœud entouré en vert**.',
        ],
    targetSeconds: 35,
  };
};

const symetrieN5 = (rng: Rng): QuestionDraft => {
  const { axe, a } = tirage(rng, false);
  const dist = distanceAxe(a, axe);
  const nom = rng.pick(NAMES);
  return {
    prompt: `${nom} plie la feuille le long de la droite rouge. Le point A touche son symétrique. Combien de carreaux séparent A de son symétrique ?`,
    figure: { ...QUADRILLAGE, points: [{ name: 'A', ...a, color: 'accent' }], axis: traceAxe(axe) },
    answer: num(2 * dist),
    traps: positifs(r(2 * dist), [
      [dist, 'Ça, c’est la distance de A à la droite. Il faut aussi compter de l’autre côté.'],
      [dist + 2, 'Doubler, ce n’est pas ajouter 2.'],
    ]),
    hint: 'Compte les carreaux de A à la droite, puis pense à l’autre côté.',
    steps: [
      `Compte les carreaux de A jusqu’à la droite rouge : ${dist}.`,
      `Retiens ceci : le symétrique est à ${dist} ${dist > 1 ? 'carreaux' : 'carreau'} de l’autre côté.`,
      `Additionne les deux morceaux : ${dist} + ${dist} = **${2 * dist}** carreaux.`,
    ],
    targetSeconds: 45,
  };
};

// ——— Les solides ———

type Solide = 'cube' | 'pave' | 'prisme' | 'cylindre';
const NOM_SOLIDE: Record<Solide, string> = {
  cube: 'Un cube',
  pave: 'Un pavé droit',
  prisme: 'Un prisme droit',
  cylindre: 'Un cylindre',
};
const SOLIDES_DESSINES: readonly Solide[] = ['cube', 'pave', 'prisme', 'cylindre'];
const fig = (solid: Solide): Figure => ({ kind: 'solid', solid, labels: [] });

const DEF_SOLIDE: Readonly<Record<string, string>> = {
  'Un cube': 'un solide à 6 faces carrées',
  'Un pavé droit': 'un solide à 6 faces rectangulaires',
  'Un prisme droit': 'un solide à 2 bases égales et des faces rectangulaires',
  'Un cylindre': 'un solide à 2 disques et un côté arrondi',
  'Une pyramide': 'un solide avec une base et des faces triangulaires',
  'Un cône': 'un solide avec un disque et une pointe',
  'Une boule': 'un solide tout rond, sans face plate',
};
const pasCeSolide = (x: string) => `${x}, c’est ${DEF_SOLIDE[x] ?? 'un autre solide'}. Ce n’est pas le solide dessiné.`;

export const solidesN1 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SOLIDES_DESSINES);
  const loin: Record<Solide, readonly string[]> = {
    cube: ['Une boule', 'Un cylindre'],
    pave: ['Une boule', 'Un cône'],
    prisme: ['Une boule', 'Un cône'],
    cylindre: ['Un cube', 'Une pyramide'],
  };
  return {
    prompt: 'Choisis le nom de ce solide.',
    figure: fig(s),
    ...choice(
      rng,
      NOM_SOLIDE[s],
      loin[s].map((x) => ({ label: x, why: pasCeSolide(x) })),
    ),
    hint: 'Regarde la forme des faces : carrées, rectangulaires, triangulaires ou rondes.',
    steps: [
      'Regarde le solide : il est dessiné en perspective.',
      'Observe la forme de ses faces et compte-les.',
      `Choisis le bon nom : **${NOM_SOLIDE[s].toLowerCase()}**.`,
    ],
    targetSeconds: 20,
  };
};

const solidesN2 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SOLIDES_DESSINES);
  // Un pavé est aussi un prisme droit : on ne propose jamais les deux ensemble.
  const exclus: Record<Solide, readonly string[]> = {
    cube: ['Un prisme droit', 'Un pavé droit'],
    pave: ['Un prisme droit', 'Un cube'],
    prisme: ['Un pavé droit', 'Un cube'],
    cylindre: [],
  };
  const pool = [
    'Un cube',
    'Un pavé droit',
    'Un prisme droit',
    'Un cylindre',
    'Une pyramide',
    'Un cône',
    'Une boule',
  ].filter((x) => x !== NOM_SOLIDE[s] && !exclus[s].includes(x));
  const faux = rng.shuffle(pool).slice(0, 3);
  return {
    prompt: 'Observe ce solide. Choisis son nom.',
    figure: fig(s),
    ...choice(
      rng,
      NOM_SOLIDE[s],
      faux.map((x) => ({ label: x, why: pasCeSolide(x) })),
    ),
    hint: 'Regarde la forme des faces et compte-les.',
    steps: [
      'Regarde le solide : repère ses faces plates ou rondes.',
      'Observe leur forme : carrés, rectangles, triangles ou disques.',
      `Choisis le bon nom : **${NOM_SOLIDE[s].toLowerCase()}**.`,
    ],
    targetSeconds: 25,
  };
};

const COMPTES: readonly { p: string; s: Solide; a: number; w: [number, string][] }[] = [
  {
    p: 'Combien de faces a un cube ?',
    s: 'cube',
    a: 6,
    w: [
      [4, 'Compte aussi le dessus et le dessous, et les faces cachées.'],
      [8, '8, c’est le nombre de sommets.'],
    ],
  },
  {
    p: 'Combien de sommets a un cube ?',
    s: 'cube',
    a: 8,
    w: [
      [6, '6, c’est le nombre de faces.'],
      [4, 'Compte aussi les sommets cachés.'],
    ],
  },
  {
    p: 'Combien d’arêtes a un cube ?',
    s: 'cube',
    a: 12,
    w: [
      [8, '8, c’est le nombre de sommets.'],
      [6, '6, c’est le nombre de faces.'],
    ],
  },
  {
    p: 'Combien de faces a un pavé droit ?',
    s: 'pave',
    a: 6,
    w: [
      [4, 'Compte aussi le dessus et le dessous, et les faces cachées.'],
      [8, '8, c’est le nombre de sommets.'],
    ],
  },
  {
    p: 'Combien de sommets a un pavé droit ?',
    s: 'pave',
    a: 8,
    w: [
      [6, '6, c’est le nombre de faces.'],
      [4, 'Compte aussi les sommets cachés.'],
    ],
  },
  {
    p: 'Combien d’arêtes a un pavé droit ?',
    s: 'pave',
    a: 12,
    w: [
      [8, '8, c’est le nombre de sommets.'],
      [6, '6, c’est le nombre de faces.'],
    ],
  },
  {
    p: 'Combien de faces a ce prisme droit ?',
    s: 'prisme',
    a: 5,
    w: [
      [3, 'Compte aussi les 2 faces triangulaires.'],
      [6, 'Il y a 2 triangles et 3 rectangles, pas plus.'],
    ],
  },
  {
    p: 'Combien de sommets a ce prisme droit ?',
    s: 'prisme',
    a: 6,
    w: [
      [3, 'Il y a 3 sommets en haut et 3 en bas.'],
      [5, '5, c’est le nombre de faces.'],
    ],
  },
  {
    p: 'Combien d’arêtes a ce prisme droit ?',
    s: 'prisme',
    a: 9,
    w: [
      [6, '6, c’est le nombre de sommets.'],
      [5, '5, c’est le nombre de faces.'],
    ],
  },
];

export const solidesN3 = (rng: Rng): QuestionDraft => {
  const q = rng.pick(COMPTES);
  return {
    prompt: `Écris la réponse. ${q.p}`,
    figure: fig(q.s),
    answer: num(q.a),
    traps: positifs(r(q.a), q.w),
    hint: 'Compte aussi ce qui est caché derrière, dessiné en pointillés.',
    steps: [
      'Compte d’abord ce que tu vois sur le dessin.',
      'Ajoute ce qui est caché : les pointillés montrent l’arrière.',
      `Écris la réponse : **${q.a}**.`,
    ],
    targetSeconds: 25,
  };
};

const NATURE: readonly { p: string; a: number; w: [number, string][] }[] = [
  {
    p: 'Un prisme droit a deux faces triangulaires. Combien a-t-il de faces rectangulaires ?',
    a: 3,
    w: [
      [2, 'Les 2 faces triangulaires sont déjà comptées à part.'],
      [5, '5, c’est le nombre de faces en tout.'],
    ],
  },
  {
    p: 'Une pyramide a une base carrée. Combien a-t-elle de faces triangulaires ?',
    a: 4,
    w: [
      [5, '5, c’est le nombre de faces en tout, avec la base carrée.'],
      [1, 'Il y a une face triangulaire sur chaque côté de la base.'],
    ],
  },
  {
    p: 'Une pyramide a une base carrée. Combien a-t-elle de faces en tout ?',
    a: 5,
    w: [
      [4, 'Compte aussi la base carrée.'],
      [6, 'Une pyramide n’a pas de face au sommet : elle se termine en pointe.'],
    ],
  },
  {
    p: 'Combien de faces carrées a un cube ?',
    a: 6,
    w: [
      [4, 'Le dessus et le dessous sont aussi des carrés.'],
      [8, '8, c’est le nombre de sommets.'],
    ],
  },
  {
    p: 'Combien de faces rondes (disques) a un cylindre ?',
    a: 2,
    w: [
      [1, 'Le cylindre a une face ronde en haut et une en bas.'],
      [3, 'Le côté du cylindre n’est pas un disque.'],
    ],
  },
  {
    p: 'Une pyramide a une base triangulaire. Combien a-t-elle de faces en tout ?',
    a: 4,
    w: [
      [3, 'Compte aussi la base triangulaire.'],
      [5, 'Une base triangulaire donne 3 côtés, donc 3 faces, plus la base.'],
    ],
  },
];

const solidesN4 = (rng: Rng): QuestionDraft => {
  const q = rng.pick(NATURE);
  return {
    prompt: `Écris la réponse. ${q.p}`,
    answer: num(q.a),
    traps: positifs(r(q.a), q.w),
    hint: 'Dessine le solide sur une feuille, puis compte ses faces.',
    steps: [
      'Imagine le solide ou dessine-le sur une feuille.',
      'Repère la base, puis les autres faces.',
      `Écris la réponse : **${q.a}**.`,
    ],
    targetSeconds: 35,
  };
};

const solidesN5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const v = rng.int(0, 3);
  if (v === 0) {
    const c = rng.int(3, 12);
    return {
      prompt: `${nom} entoure d’un ruban toutes les arêtes d’un cube de ${c} cm d’arête. Combien de centimètres de ruban faut-il ?`,
      answer: num(12 * c, 'cm'),
      traps: positifs(r(12 * c), [
        [6 * c, 'Un cube a 12 arêtes, pas 6 : 6, c’est le nombre de faces.'],
        [8 * c, 'Un cube a 12 arêtes, pas 8 : 8, c’est le nombre de sommets.'],
      ]),
      hint: 'Combien d’arêtes a un cube ? Chacune mesure la même longueur.',
      steps: [
        'Retiens ceci : un cube a 12 arêtes de même longueur.',
        `Regarde la longueur d’une arête : ${c} cm.`,
        `Multiplie : 12 × ${c} = **${12 * c} cm**.`,
      ],
      targetSeconds: 50,
    };
  }
  if (v === 1) {
    const c = rng.int(4, 10);
    return {
      prompt: `${nom} peint toutes les faces d’un cube, sauf le dessous. Chaque face est un carré de ${c} cm de côté. Combien de carrés ${nom} peint-il ?`,
      answer: num(5),
      traps: positifs(r(5), [
        [6, 'Le dessous n’est pas peint : il y a une face de moins.'],
        [4, 'Compte aussi le dessus : seul le dessous n’est pas peint.'],
      ]),
      hint: 'Combien de faces a un cube ? Enlève celle qui n’est pas peinte.',
      steps: [
        'Retiens ceci : un cube a 6 faces carrées.',
        'Regarde ce qui n’est pas peint : le dessous, 1 face.',
        'Soustrais : 6 − 1 = **5** carrés.',
      ],
      targetSeconds: 40,
    };
  }
  if (v === 2) {
    const n = rng.int(2, 6);
    return {
      prompt: `${nom} colle une gommette sur chaque sommet de ${n} pavés droits. Combien de gommettes faut-il ?`,
      answer: num(8 * n),
      traps: positifs(r(8 * n), [
        [6 * n, '6, c’est le nombre de faces d’un pavé, pas de sommets.'],
        [12 * n, '12, c’est le nombre d’arêtes d’un pavé, pas de sommets.'],
        [8, `Il y a ${n} pavés : multiplie par ${n}.`],
      ]),
      hint: 'Combien de sommets a un pavé droit ?',
      steps: [
        'Retiens ceci : un pavé droit a 8 sommets.',
        `Compte les pavés : il y en a ${n}.`,
        `Multiplie : 8 × ${n} = **${8 * n}** gommettes.`,
      ],
      targetSeconds: 45,
    };
  }
  const n = rng.int(2, 5);
  return {
    prompt: `${nom} construit ${n} prismes droits avec 2 triangles et 3 rectangles en carton chacun. Combien de rectangles lui faut-il en tout ?`,
    answer: num(3 * n),
    traps: positifs(r(3 * n), [
      [5 * n, '5, c’est le nombre de faces d’un prisme : on cherche seulement les rectangles.'],
      [2 * n, '2, c’est le nombre de triangles par prisme.'],
    ]),
    hint: 'Combien de rectangles faut-il pour un seul prisme ?',
    steps: [
      'Regarde un prisme : il a 3 faces rectangulaires.',
      `Compte les prismes : il y en a ${n}.`,
      `Multiplie : 3 × ${n} = **${3 * n}** rectangles.`,
    ],
    targetSeconds: 45,
  };
};

// ——— Programmer un déplacement ———

interface Dir {
  readonly t: string;
  readonly dx: number;
  readonly dy: number;
}
const DIRS: readonly Dir[] = [
  { t: 'vers la droite', dx: 1, dy: 0 },
  { t: 'vers la gauche', dx: -1, dy: 0 },
  { t: 'vers le haut', dx: 0, dy: 1 },
  { t: 'vers le bas', dx: 0, dy: -1 },
];
const aucune: Dir = { t: 'vers la droite', dx: 1, dy: 0 };
/** Direction opposée. */
const oppose = (d: Dir): Dir => DIRS.find((x) => x.dx === -d.dx && x.dy === -d.dy) ?? d;
interface Pas {
  readonly d: Dir;
  readonly k: number;
}
const texte = (m: readonly Pas[]) => m.map((p) => `${p.k} ${p.d.t}`).join(', puis ');
const arrivee = (s: Pt, m: readonly Pas[]): Pt =>
  m.reduce((p, x) => ({ x: p.x + x.d.dx * x.k, y: p.y + x.d.dy * x.k }), s);
const dansLimites = (p: Pt) => Math.abs(p.x) <= LIM && Math.abs(p.y) <= LIM;

/** Programme tiré au hasard dont chaque étape reste dans le quadrillage et dont l'arrivée diffère du départ. */
function programme(rng: Rng, n: number, kMax: number, deuxAxes: boolean) {
  for (let i = 0; i < 1000; i++) {
    const start = { x: rng.int(-2, 2), y: rng.int(-2, 2) };
    const moves: Pas[] = [];
    let ok = true;
    let p = start;
    for (let j = 0; j < n && ok; j++) {
      const d =
        deuxAxes && j === 0
          ? rng.pick(DIRS.slice(0, 2))
          : deuxAxes && j === 1
            ? rng.pick(DIRS.slice(2))
            : rng.pick(DIRS);
      const pas = { d, k: rng.int(1, kMax) };
      p = arrivee(p, [pas]);
      ok = dansLimites(p);
      moves.push(pas);
    }
    if (!ok || memePoint(p, start)) continue;
    // Deux étapes sur le même axe, dans le même sens ou le sens opposé, ne sont pas posées (lecture ambiguë).
    return { start, moves, end: p };
  }
  throw new Error('programme impossible');
}

const deplacementsN1 = (rng: Rng): QuestionDraft => {
  const { start, moves, end } = programme(rng, 1, 3, false);
  const m = moves[0] ?? { d: DIRS[0] ?? aucune, k: 1 };
  // Erreurs : mauvaise direction (opposée), mauvaise distance (+1 / −1).
  const pieges: [Pt, string][] = [
    [arrivee(start, [{ d: oppose(m.d), k: m.k }]), 'Ce point est dans l’autre direction.'],
    [arrivee(start, [{ d: m.d, k: m.k + 1 }]), 'Ce point est un carreau trop loin : compte bien.'],
    [arrivee(start, [{ d: m.d, k: Math.max(1, m.k - 1) }]), 'Ce point est un carreau trop près : compte bien.'],
  ];
  const vus: Pt[] = [start, end];
  const cands = pieges.filter(([p]) => dansLimites(p) && !vus.some((q) => memePoint(p, q)) && vus.push(p));
  if (cands.length < 2) return deplacementsN1(rng);
  const liste = rng.shuffle([
    { p: end, ok: true, why: '' },
    ...cands.slice(0, 2).map(([p, why]) => ({ p, ok: false, why })),
  ]);
  const noms = liste.map((c, i) => ({ ...c, nom: 'BCD'.charAt(i) }));
  const bon = noms.find((c) => c.ok);
  return {
    prompt: `Le robot part de R et avance de ${texte(moves)}. Choisis la lettre de son point d’arrivée.`,
    figure: {
      ...QUADRILLAGE,
      points: [
        { name: 'R', ...start, color: 'accent' },
        ...noms.map((c) => ({ name: c.nom, ...c.p, color: 'muted' as const })),
      ],
    },
    ...choice(
      rng,
      bon?.nom ?? '',
      noms.filter((c) => !c.ok).map((c) => ({ label: c.nom, why: c.why })),
    ),
    hint: 'Pars de R et compte les carreaux, un par un, avec ton doigt.',
    steps: [
      'Pose ton doigt sur le point R.',
      `Avance de ${texte(moves)}, en comptant chaque carreau.`,
      `Regarde où tu arrives : **${bon?.nom}**.`,
    ],
    targetSeconds: 25,
  };
};

export const deplacementsN2 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const { start, moves, end } = programme(rng, 2, 3, true);
    const [a, b] = moves as [Pas, Pas];
    const pieges: [Pt, string][] = [
      [
        arrivee(start, [{ d: oppose(a.d), k: a.k }, b]),
        'Ce point va dans la mauvaise direction pour la première étape.',
      ],
      [
        arrivee(start, [a, { d: oppose(b.d), k: b.k }]),
        'Ce point va dans la mauvaise direction pour la deuxième étape.',
      ],
      [arrivee(start, [a]), 'Ce point oublie la deuxième étape.'],
      [arrivee(start, [b]), 'Ce point oublie la première étape.'],
    ];
    const vus: Pt[] = [end];
    const cands = pieges.filter(([p]) => dansLimites(p) && !vus.some((q) => memePoint(p, q)) && vus.push(p));
    if (cands.length < 3) continue;
    const liste = rng.shuffle([
      { p: end, ok: true, why: '' },
      ...cands.slice(0, 3).map(([p, why]) => ({ p, ok: false, why })),
    ]);
    const noms = liste.map((c, i) => ({ ...c, nom: 'BCDE'.charAt(i) }));
    const bon = noms.find((c) => c.ok);
    return {
      prompt: `Le robot part de R : ${texte(moves)}. Choisis la lettre de son point d’arrivée.`,
      figure: {
        ...QUADRILLAGE,
        points: [
          { name: 'R', ...start, color: 'accent' },
          ...noms.map((c) => ({ name: c.nom, ...c.p, color: 'muted' as const })),
        ],
      },
      ...choice(
        rng,
        bon?.nom ?? '',
        noms.filter((c) => !c.ok).map((c) => ({ label: c.nom, why: c.why })),
      ),
      hint: 'Fais la première étape, puis la deuxième, en partant du nouveau point.',
      steps: [
        `Pose ton doigt sur R. Avance de ${a.k} ${a.d.t}.`,
        `Repars de là : avance de ${b.k} ${b.d.t}.`,
        `Regarde où tu arrives : **${bon?.nom}**.`,
      ],
      targetSeconds: 35,
    };
  }
};

const deplacementsN3 = (rng: Rng): QuestionDraft => {
  const { start, moves, end } = programme(rng, 2, 3, true);
  return {
    prompt: `Le robot part de R : ${texte(moves)}. Touche le point d’arrivée.`,
    figure: { ...QUADRILLAGE, points: [{ name: 'R', ...start, color: 'accent' }], pick: true },
    answer: { kind: 'point', ...end },
    traps: [
      { point: arrivee(start, moves.slice(0, 1)), why: 'Tu as oublié la deuxième étape.' },
      { point: arrivee(start, moves.slice(1)), why: 'Tu as oublié la première étape.' },
    ].filter((t) => dansLimites(t.point) && !memePoint(t.point, end)),
    hint: 'Suis les instructions une par une avec ton doigt.',
    steps: [
      `Pose ton doigt sur R. Avance de ${moves[0]?.k} ${moves[0]?.d.t}.`,
      `Repars de là : avance de ${moves[1]?.k} ${moves[1]?.d.t}.`,
      'Touche le point où tu arrives : **le nœud entouré en vert**.',
    ],
    targetSeconds: 30,
  };
};

const deplacementsN4 = (rng: Rng): QuestionDraft => {
  const { start, moves, end } = programme(rng, 4, 3, false);
  return {
    prompt: `Le robot part de R : ${texte(moves)}. Touche le point d’arrivée.`,
    figure: { ...QUADRILLAGE, points: [{ name: 'R', ...start, color: 'accent' }], pick: true },
    answer: { kind: 'point', ...end },
    traps: [
      { point: arrivee(start, moves.slice(0, 3)), why: 'Tu as oublié la dernière étape.' },
      { point: arrivee(start, moves.slice(1)), why: 'Tu as oublié la première étape.' },
    ].filter((t) => dansLimites(t.point) && !memePoint(t.point, end)),
    hint: 'Suis les étapes une par une et note chaque arrivée.',
    steps: [
      `Pose ton doigt sur R. Fais les deux premières étapes : ${texte(moves.slice(0, 2))}.`,
      `Repars de là : fais les deux dernières étapes : ${texte(moves.slice(2))}.`,
      'Touche le point où tu arrives : **le nœud entouré en vert**.',
    ],
    targetSeconds: 50,
  };
};

const deplacementsN5 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const { start, moves, end } = programme(rng, 2, 4, true);
    const [a, b] = moves as [Pas, Pas];
    const bon = texte(moves);
    const echange = texte([
      { d: a.d, k: b.k },
      { d: b.d, k: a.k },
    ]);
    const faux: [string, string][] = [
      [echange, 'Les nombres sont échangés : regarde de combien le robot avance dans chaque direction.'],
      [texte([{ d: oppose(a.d), k: a.k }, b]), 'La première direction est à l’envers.'],
      [texte([a, { d: oppose(b.d), k: b.k }]), 'La deuxième direction est à l’envers.'],
    ].filter(([t], i, l) => t !== bon && l.findIndex((x) => x[0] === t) === i) as [string, string][];
    if (faux.length < 3) continue;
    return {
      prompt: 'Le robot va de R à A. Choisis le programme qui le fait arriver en A.',
      figure: {
        ...QUADRILLAGE,
        points: [
          { name: 'R', ...start, color: 'accent' },
          { name: 'A', ...end, color: 'muted' },
        ],
      },
      ...choice(
        rng,
        bon,
        faux.map(([label, why]) => ({ label, why })),
      ),
      hint: 'Compte les carreaux de R à A : d’abord à l’horizontale, puis à la verticale.',
      steps: [
        `Compte les carreaux de R à A à l’horizontale : ${a.k}, ${a.d.t}.`,
        `Compte ensuite les carreaux à la verticale : ${b.k}, ${b.d.t}.`,
        `Choisis le programme qui dit cela : **${bon}**.`,
      ],
      targetSeconds: 60,
    };
  }
};

/** Les cinq notions du chapitre « Figures, symétrie et solides », avec les identifiants d'origine. */
export function geometrieCm1({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('figures'),
      'Reconnaître les figures',
      'Reconnaître et nommer les figures suivantes en faisant référence à leur définition : triangle, triangle rectangle, triangle isocèle, triangle équilatéral, quadrilatère, carré, rectangle et losange',
      [
        'Carré : 4 côtés égaux et 4 angles droits ; rectangle : 4 angles droits ; losange : 4 côtés égaux.',
        'Triangle isocèle : 2 côtés égaux ; équilatéral : 3 côtés égaux ; triangle rectangle : un angle droit.',
      ],
      parNiveau([figuresN1, figuresN2, figuresN3, figuresN4, figuresN5]),
    ),
    N(
      id('cercle'),
      'Cercle et disque',
      'Décrire et reconnaître un cercle et un disque comme un ensemble de points caractérisés par leur distance à un point donné',
      [
        'Tous les points d’un cercle sont à la même distance du centre : le **rayon**.',
        'Le **diamètre** passe par le centre : il vaut 2 rayons.',
        'Le cercle est la ligne ; le disque est toute la surface.',
      ],
      parNiveau([cercleN1, cercleN2, cercleN3, cercleN4, cercleN5]),
      { mental: true },
    ),
    N(
      id('symetrie'),
      'Compléter par symétrie',
      'Compléter une figure pour la rendre symétrique par rapport à une droite donnée, horizontale ou verticale',
      [
        'Imagine que tu plies la feuille le long de la droite.',
        'Compte les carreaux jusqu’à la droite, puis autant de l’autre côté.',
        'Un point sur la droite reste à sa place.',
      ],
      parNiveau([
        (rng) => symetrieChoix(rng, true, 3),
        (rng) => symetrieChoix(rng, false, 4),
        symetrieN3,
        symetrieN4,
        symetrieN5,
      ]),
    ),
    N(
      id('solides'),
      'Les solides',
      'Nommer un cube, une boule, un pavé, un cône, une pyramide, un cylindre et un prisme droit',
      [
        'Cube : 6 faces carrées ; pavé : 6 faces rectangulaires ; cylindre : 2 disques.',
        'Pyramide : des faces triangulaires qui se rejoignent au sommet.',
        'Prisme droit : 2 bases égales et des faces rectangulaires.',
      ],
      parNiveau([solidesN1, solidesN2, solidesN3, solidesN4, solidesN5]),
    ),
    N(
      id('deplacements'),
      'Programmer un déplacement',
      'Comprendre, utiliser et produire une suite d’instructions qui décrivent un déplacement en utilisant un vocabulaire spatial précis',
      [
        'Un programme, ce sont des instructions à suivre dans l’ordre.',
        'Exemple : 3 vers la droite, puis 2 vers le haut.',
        'Compte les carreaux avec ton doigt à chaque instruction.',
      ],
      parNiveau([deplacementsN1, deplacementsN2, deplacementsN3, deplacementsN4, deplacementsN5]),
    ),
  ];
}
