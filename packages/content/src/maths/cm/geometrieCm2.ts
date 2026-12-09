import { choice, num, traps } from '../../build.ts';
import { dec, fmt, r, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure, QuestionDraft, Skill } from '../../types.ts';
import { NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import {
  QUADRILLAGE,
  LIM,
  dansGrille,
  deplacementsN2,
  memePoint,
  solidesN1,
  solidesN3,
  symetrieChoix,
  symetrieN4,
  type Pt,
} from './geometrieCm1.ts';
import { at, cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Figures, symétrie et solides » au CM2, 5 niveaux (lot ma-cm2-n05). Programme du cycle 3 (17 avril 2025) :
 * nommer aussi le trapèze, le trapèze rectangle, le pentagone et l'hexagone ; cercle et disque par la distance à
 * un point ; symétrie par rapport à une droite verticale, horizontale ou une diagonale du quadrillage ; solides
 * et patrons du cube et du pavé ; suite d'instructions de déplacement.
 */

const positifs = (correct: Rational, list: readonly (readonly [Rational | number, string])[]) =>
  traps(
    correct,
    list.filter(([v]) => (typeof v === 'number' ? v : v.n) > 0),
  );

const min1 = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

// ——— Reconnaître les figures ———

type Cle =
  | 'carre'
  | 'rectangle'
  | 'losange'
  | 'equilateral'
  | 'rectTriangle'
  | 'trapeze'
  | 'trapezeRect'
  | 'pentagone'
  | 'hexagone';

interface Forme {
  readonly nom: string;
  /** Propriétés, écrites pour qu'une seule des figures proposées convienne. */
  readonly d: string;
  /** Ce qui est vrai de toutes les figures de ce nom (un carré est aussi un rectangle et un losange). */
  readonly regle?: string;
  readonly points: readonly (readonly [number, number])[];
  readonly ticks?: readonly number[];
  readonly droits?: readonly number[];
  /** Figures qui ne sont jamais vraies à sa place (pas de « aussi juste »). */
  readonly autres: readonly Cle[];
}

const FORMES: Readonly<Record<Cle, Forme>> = {
  carre: {
    nom: 'Un carré',
    d: '4 côtés égaux et 4 angles droits',
    points: [
      [0, 0],
      [4, 0],
      [4, 4],
      [0, 4],
    ],
    ticks: [1, 1, 1, 1],
    droits: [0, 1, 2, 3],
    autres: ['equilateral', 'rectTriangle', 'pentagone', 'hexagone'],
  },
  rectangle: {
    nom: 'Un rectangle',
    d: '4 angles droits et des côtés qui ne sont pas tous égaux',
    regle: '4 angles droits',
    points: [
      [0, 0],
      [6, 0],
      [6, 3],
      [0, 3],
    ],
    ticks: [1, 2, 1, 2],
    droits: [0, 1, 2, 3],
    autres: ['carre', 'losange', 'pentagone', 'rectTriangle'],
  },
  losange: {
    nom: 'Un losange',
    d: '4 côtés égaux et aucun angle droit',
    regle: '4 côtés de même longueur',
    points: [
      [0, 2],
      [3, 0],
      [6, 2],
      [3, 4],
    ],
    ticks: [1, 1, 1, 1],
    autres: ['carre', 'rectangle', 'equilateral', 'trapezeRect'],
  },
  equilateral: {
    nom: 'Un triangle équilatéral',
    d: '3 côtés de même longueur',
    points: [
      [0, 0],
      [6, 0],
      [3, 5.2],
    ],
    ticks: [1, 1, 1],
    autres: ['carre', 'losange', 'rectTriangle', 'pentagone'],
  },
  rectTriangle: {
    nom: 'Un triangle rectangle',
    d: '3 côtés et un angle droit',
    points: [
      [0, 0],
      [4, 0],
      [0, 3],
    ],
    droits: [0],
    autres: ['equilateral', 'carre', 'trapezeRect', 'pentagone'],
  },
  trapeze: {
    nom: 'Un trapèze',
    d: '4 côtés, dont seulement 2 sont parallèles, et aucun angle droit',
    points: [
      [0, 0],
      [7, 0],
      [5, 3],
      [1, 3],
    ],
    autres: ['rectangle', 'losange', 'trapezeRect', 'pentagone'],
  },
  trapezeRect: {
    nom: 'Un trapèze rectangle',
    d: '4 côtés, dont seulement 2 sont parallèles, et 2 angles droits',
    points: [
      [0, 0],
      [7, 0],
      [4, 3],
      [0, 3],
    ],
    droits: [0, 3],
    autres: ['rectangle', 'carre', 'rectTriangle', 'losange'],
  },
  pentagone: {
    nom: 'Un pentagone',
    d: '5 côtés',
    points: [
      [0, 0],
      [6, 0],
      [7, 3],
      [3, 5],
      [-1, 3],
    ],
    autres: ['hexagone', 'carre', 'losange', 'trapeze'],
  },
  hexagone: {
    nom: 'Un hexagone',
    d: '6 côtés',
    points: [
      [0, 2],
      [2, 0],
      [5, 0],
      [7, 2],
      [5, 5],
      [2, 5],
    ],
    autres: ['pentagone', 'carre', 'losange', 'trapeze'],
  },
};
const CLES = Object.keys(FORMES) as Cle[];

const dessin = (f: Forme): Figure => ({
  kind: 'polygon',
  vertices: f.points.map(([x, y], i) => ({ name: 'ABCDEF'.charAt(i), x, y })),
  ...(f.ticks ? { ticks: [...f.ticks] } : {}),
  ...(f.droits ? { rightAngles: [...f.droits] } : {}),
});

const qcmFigure = (rng: Rng, c: Cle, n: number) =>
  choice(
    rng,
    FORMES[c].nom,
    rng
      .shuffle([...FORMES[c].autres])
      .slice(0, n)
      .map((x) => ({
        label: FORMES[x].nom,
        why: `${FORMES[x].nom} a ${FORMES[x].regle ?? FORMES[x].d}. Ce n’est pas la figure cherchée.`,
      })),
  );

const figuresN1 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CLES);
  const f = FORMES[c];
  return {
    prompt: 'Choisis le nom de cette figure.',
    figure: dessin(f),
    ...qcmFigure(rng, c, 2),
    hint: 'Compte les côtés, puis cherche les petits carrés des angles droits.',
    steps: [
      'Compte les côtés de la figure.',
      'Regarde les codes : petits traits pour côtés égaux, petit carré pour angle droit.',
      `Choisis le bon nom : **${min1(f.nom)}**.`,
    ],
    targetSeconds: 20,
  };
};

const figuresN2 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CLES);
  const f = FORMES[c];
  return {
    prompt: `Choisis la figure qui a ${f.d}.`,
    ...qcmFigure(rng, c, 3),
    hint: 'Commence par compter les côtés demandés.',
    steps: [
      `Lis la description : ${f.d}.`,
      'Compte les côtés, puis cherche les côtés égaux et les angles droits.',
      `Garde la figure qui respecte tout : **${min1(f.nom)}**.`,
    ],
    targetSeconds: 30,
  };
};

const DESCRIPTIONS: readonly { cle: Cle; d: string }[] = [
  { cle: 'trapeze', d: 'Un quadrilatère a seulement 2 côtés parallèles et aucun angle droit.' },
  { cle: 'trapezeRect', d: 'Un quadrilatère a seulement 2 côtés parallèles et 2 angles droits.' },
  { cle: 'pentagone', d: 'Un polygone a 5 côtés.' },
  { cle: 'pentagone', d: 'Un polygone a 5 sommets.' },
  { cle: 'hexagone', d: 'Un polygone a 6 côtés.' },
  { cle: 'hexagone', d: 'Un polygone a 6 sommets.' },
  { cle: 'losange', d: 'Un quadrilatère a 4 côtés égaux et aucun angle droit.' },
  { cle: 'rectTriangle', d: 'Un triangle a un angle droit.' },
];

const figuresN3 = (rng: Rng): QuestionDraft => {
  const q = rng.pick(DESCRIPTIONS);
  const nom = min1(FORMES[q.cle].nom).replace(/^un /, '');
  const sansAccent = nom.normalize('NFD').replace(/\p{M}/gu, '');
  const article = nom.startsWith('h') ? `l’${nom}` : `le ${nom}`;
  return {
    prompt: `${q.d} Écris son nom.`,
    answer: { kind: 'text', accepted: [...new Set([nom, `un ${nom}`, article, sansAccent, `un ${sansAccent}`])] },
    hint: 'Pense au nombre de côtés, puis aux angles droits et aux côtés parallèles.',
    steps: [
      'Compte les côtés ou les sommets annoncés.',
      'Cherche ensuite les angles droits et les côtés parallèles.',
      `Écris le nom : **${nom}**.`,
    ],
    targetSeconds: 35,
  };
};

const PROPRIETES: readonly (readonly [string, string])[] = [
  ['Carré', '4 angles droits et 4 côtés égaux'],
  ['Rectangle (non carré)', '4 angles droits, mais des côtés pas tous égaux'],
  ['Losange (non carré)', '4 côtés égaux, sans angle droit'],
  ['Trapèze rectangle', 'Seulement 2 côtés parallèles, avec 2 angles droits'],
  ['Trapèze (sans angle droit)', 'Seulement 2 côtés parallèles, aucun angle droit'],
  ['Triangle isocèle (non équilatéral)', '2 côtés égaux et 2 angles égaux seulement'],
  ['Triangle équilatéral', '3 côtés égaux et 3 angles égaux'],
];

const ORDRES: readonly (readonly number[])[] = [
  [2, 3, 4, 0, 1],
  [1, 4, 3, 2, 0],
  [3, 0, 4, 1, 2],
  [4, 2, 0, 1, 3],
];

const figuresN4 = (rng: Rng): QuestionDraft => {
  const choisies = rng.shuffle(PROPRIETES.map((_, i) => i)).slice(0, 5);
  const paires = choisies.sort((a, b) => a - b).map((i) => at(PROPRIETES, i));
  // Colonne de droite mélangée selon les figures tirées : le même énoncé a toujours la même réponse.
  const ordre = at(ORDRES, choisies.reduce((a, b) => a + b, 0) % ORDRES.length);
  return {
    prompt: `Associe chaque figure à ses propriétés : ${paires.map((p) => p[0].toLowerCase()).join(', ')}.`,
    answer: {
      kind: 'match',
      left: paires.map((p) => p[0]),
      right: ordre.map((i) => paires[i]?.[1] ?? ''),
      pairs: paires.map((_, i) => ordre.indexOf(i)),
    },
    hint: 'Commence par la figure que tu connais le mieux.',
    steps: [
      'Compte les côtés cités : un triangle en a 3.',
      'Compare ensuite les angles droits et les côtés parallèles.',
      `Vérifie chaque lien : **${paires.map((p) => p[0].toLowerCase()).join(' ; ')}**.`,
    ],
    targetSeconds: 90,
  };
};

const VRAIES: readonly string[] = [
  'Un carré est aussi un rectangle.',
  'Un carré est aussi un losange.',
  'Les côtés opposés d’un rectangle sont parallèles.',
  'Les côtés opposés d’un losange sont parallèles.',
  'Les côtés opposés d’un carré ont la même longueur.',
  'Un trapèze rectangle a des angles droits.',
  'Un triangle équilatéral a 3 angles égaux.',
];
const FAUSSES: readonly (readonly [string, string])[] = [
  ['Un rectangle est toujours un carré.', 'Les côtés d’un rectangle ne sont pas toujours égaux.'],
  ['Un losange a toujours 4 angles droits.', 'Les angles d’un losange ne sont pas toujours droits.'],
  ['Un triangle équilatéral a un angle droit.', 'Un triangle équilatéral n’a aucun angle droit.'],
  ['Un pentagone a 6 côtés.', 'Un pentagone a 5 côtés ; l’hexagone en a 6.'],
  ['Un hexagone a 5 côtés.', 'Un hexagone a 6 côtés ; le pentagone en a 5.'],
  ['Un triangle rectangle a 2 angles droits.', 'Un triangle rectangle a un seul angle droit.'],
  ['Un triangle isocèle a toujours 3 côtés égaux.', 'Les 3 côtés égaux, c’est le triangle équilatéral.'],
];

const figuresN5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const vraie = rng.pick(VRAIES);
  return {
    prompt: `${nom} écrit quatre phrases sur les figures. Choisis celle qui est vraie.`,
    ...choice(
      rng,
      vraie,
      rng
        .shuffle([...FAUSSES])
        .slice(0, 3)
        .map(([label, why]) => ({ label, why })),
    ),
    hint: 'Cherche, pour chaque phrase, un dessin qui la contredit.',
    steps: [
      'Lis chaque phrase et imagine la figure.',
      'Cherche un exemple qui prouve que la phrase est fausse.',
      `Garde la seule phrase toujours vraie : **${vraie}**`,
    ],
    targetSeconds: 60,
  };
};

// ——— Cercle et disque ———

const cercleN1 = (rng: Rng): QuestionDraft => {
  const rayon = rng.int(3, 12);
  const point = (d: number) => `Un point à ${d} cm de O`;
  return {
    prompt: `Un cercle de centre O a un rayon de ${rayon} cm. Choisis le point qui est sur ce cercle.`,
    ...choice(rng, point(rayon), [
      { label: point(2 * rayon), why: `${2 * rayon} cm, c’est le diamètre : ce point est trop loin.` },
      { label: point(rayon - 2), why: 'Ce point est plus près du centre : il est à l’intérieur.' },
    ]),
    hint: 'Tous les points du cercle sont à la même distance du centre.',
    steps: [
      `Regarde le rayon : ${rayon} cm.`,
      'Retiens ceci : un point du cercle est à un rayon du centre.',
      `Choisis : **${min1(point(rayon))}**.`,
    ],
    targetSeconds: 25,
  };
};

const POSITIONS = ['Sur le cercle', 'Dans le disque, mais pas sur le cercle', 'Hors du disque'] as const;

const cercleN2 = (rng: Rng): QuestionDraft => {
  const rayon = rng.int(3, 12);
  const d = rng.pick([1, rayon - 1, rayon, rayon + 1, 2 * rayon]);
  const bon = d < rayon ? POSITIONS[1] : d === rayon ? POSITIONS[0] : POSITIONS[2];
  return {
    prompt: `Un disque de centre O a un diamètre de ${2 * rayon} cm. M est à ${d} cm de O. Choisis la position de M.`,
    ...choice(
      rng,
      bon,
      POSITIONS.filter((p) => p !== bon).map((label) => ({
        label,
        why: `Le rayon vaut ${rayon} cm (moitié du diamètre). Compare-le avec ${d} cm.`,
      })),
    ),
    hint: 'Trouve d’abord le rayon, puis compare la distance.',
    steps: [
      `Calcule le rayon : ${2 * rayon} ÷ 2 = ${rayon} cm.`,
      `Compare la distance OM, ${d} cm, avec ${rayon} cm.`,
      `Choisis la position : **${bon}**.`,
    ],
    targetSeconds: 35,
  };
};

const cercleN3 = (rng: Rng): QuestionDraft => {
  const impair = 2 * rng.int(1, 14) + 1;
  const veutRayon = rng.int(0, 1) === 0;
  const rayon = dec(impair * 5, 1);
  const diametre = r(impair);
  const bon = veutRayon ? rayon : diametre;
  const donne = veutRayon ? fmt(diametre) : fmt(rayon);
  return {
    prompt: veutRayon
      ? `Le diamètre d’un cercle mesure ${donne} cm. Écris son rayon.`
      : `Le rayon d’un cercle mesure ${donne} cm. Écris son diamètre.`,
    figure: { kind: 'disk', radiusLabel: `${donne} cm`, diameter: veutRayon },
    answer: { kind: 'number', value: bon, unit: 'cm' },
    traps: positifs(bon, [
      [veutRayon ? r(impair * 2) : dec(impair * 25, 2), 'Tu as pris le contraire : vérifie double ou moitié.'],
      [veutRayon ? r((impair - 1) / 2) : r(impair - 1), 'Attention à la virgule : calcule avec précision.'],
    ]),
    hint: 'Le diamètre vaut deux rayons.',
    steps: [
      'Regarde la figure : le diamètre passe par le centre.',
      veutRayon ? `Prends la moitié de ${donne}.` : `Prends le double de ${donne}.`,
      `Écris la réponse : **${fmt(bon)} cm**.`,
    ],
    targetSeconds: 30,
  };
};

const cercleN4 = (rng: Rng): QuestionDraft => {
  const a = rng.int(3, 12);
  const b = rng.int(2, a - 1);
  const v = rng.int(0, 2);
  if (v === 0) {
    return {
      prompt: `Deux disques de rayons ${a} cm et ${b} cm se touchent en un seul point, côte à côte. Écris la distance entre leurs centres.`,
      answer: num(a + b, 'cm'),
      traps: positifs(r(a + b), [
        [2 * (a + b), 'Tu as pris les diamètres : d’un centre au bord, c’est un rayon.'],
        [a - b, 'Les disques sont côte à côte : les rayons s’ajoutent.'],
      ]),
      hint: 'Va d’un centre au point de contact, puis jusqu’à l’autre centre.',
      steps: [
        `Pars du premier centre jusqu’au contact : ${a} cm.`,
        `Continue jusqu’au second centre : ${b} cm.`,
        `Additionne : **${a + b} cm**.`,
      ],
      targetSeconds: 50,
    };
  }
  if (v === 1) {
    return {
      prompt: `Un cercle touche les 4 côtés d’un carré de ${2 * a} cm de côté. Écris le rayon du cercle.`,
      answer: num(a, 'cm'),
      traps: positifs(r(a), [
        [2 * a, 'Ça, c’est le diamètre du cercle.'],
        [8 * a, 'Ça, c’est le tour du carré.'],
      ]),
      hint: 'Quelle est la largeur du cercle dans ce carré ?',
      steps: [
        `Regarde : le cercle est aussi large que le carré, ${2 * a} cm.`,
        'Retiens ceci : cette largeur est le diamètre.',
        `Prends la moitié : **${a} cm**.`,
      ],
      targetSeconds: 50,
    };
  }
  return {
    prompt: `Les points A et B sont sur un cercle de centre O. OA mesure ${a} cm. Écris la longueur du segment OB.`,
    answer: num(a, 'cm'),
    traps: positifs(r(a), [
      [2 * a, 'Ça, c’est le diamètre : OB va seulement du centre au cercle.'],
      [a * a, 'Rien à multiplier : compare les deux segments.'],
    ]),
    hint: 'Que sont les segments OA et OB pour ce cercle ?',
    steps: [
      'Regarde : O est le centre, A et B sont sur le cercle.',
      'Retiens ceci : OA et OB sont deux rayons, de même longueur.',
      `Écris la longueur de OB : **${a} cm**.`,
    ],
    targetSeconds: 40,
  };
};

const cercleN5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const v = rng.int(0, 2);
  if (v === 0) {
    const rayon = rng.int(3, 8);
    const k = rng.int(3, 6);
    const res = 2 * rayon * k;
    return {
      prompt: `${nom} range ${k} assiettes de ${rayon} cm de rayon en ligne, bord contre bord. Combien de centimètres mesure la ligne ?`,
      answer: num(res, 'cm'),
      traps: positifs(r(res), [
        [rayon * k, 'Chaque assiette occupe son diamètre, pas son rayon.'],
        [2 * rayon, `Tu as compté une seule assiette : il y en a ${k}.`],
      ]),
      hint: 'Cherche la largeur d’une seule assiette.',
      steps: [
        `Calcule la largeur d’une assiette : 2 × ${rayon} = ${2 * rayon} cm.`,
        `Compte les assiettes : ${k}.`,
        `Multiplie : ${2 * rayon} × ${k} = **${res} cm**.`,
      ],
      targetSeconds: 60,
    };
  }
  if (v === 1) {
    const corde = rng.int(3, 8);
    const loin = corde + rng.int(1, 4);
    const res = loin - corde;
    return {
      prompt: `Une chèvre est attachée à un piquet par une corde de ${corde} m. Un chou est à ${loin} m du piquet. Pour atteindre le chou, combien de mètres manque-t-il ?`,
      answer: num(res, 'm'),
      traps: positifs(r(res), [
        [loin, 'La chèvre a déjà une corde : cherche seulement ce qui manque.'],
        [loin + corde, 'Il manque une différence, pas une somme.'],
      ]),
      hint: 'Jusqu’où la chèvre peut-elle aller autour du piquet ?',
      steps: [
        `Imagine un disque de ${corde} m de rayon autour du piquet.`,
        `Compare avec le chou, à ${loin} m du centre.`,
        `Soustrais : ${loin} − ${corde} = **${res} m**.`,
      ],
      targetSeconds: 60,
    };
  }
  const rayon = rng.int(2, 6);
  const k = rng.int(2, 4);
  const marge = rng.int(1, 3);
  const res = 2 * rayon * k + 2 * marge;
  return {
    prompt: `${nom} range ${k} balles de ${rayon} cm de rayon en ligne, serrées, dans une boîte. Il reste ${marge} cm de vide à chaque bout. Écris la longueur de la boîte.`,
    answer: num(res, 'cm'),
    traps: positifs(r(res), [
      [2 * rayon * k, 'Tu as oublié la place laissée aux deux bouts.'],
      [rayon * k + 2 * marge, 'Chaque balle prend son diamètre.'],
      [2 * rayon * k + marge, 'Il y a de la place à chaque bout : compte-la deux fois.'],
    ]),
    hint: 'Calcule la place des balles, puis ajoute les deux bouts.',
    steps: [
      `Calcule la place des balles : ${k} × ${2 * rayon} = ${2 * rayon * k} cm.`,
      `Ajoute les deux bouts : ${marge} + ${marge} = ${2 * marge} cm.`,
      `Additionne : **${res} cm**.`,
    ],
    targetSeconds: 70,
  };
};

// ——— Compléter par symétrie ———

/** Diagonale du quadrillage passant par le centre : `montante` (de bas en haut vers la droite) ou non. */
const diagonale = (montante: boolean) =>
  montante ? { x1: -LIM, y1: -LIM, x2: LIM, y2: LIM } : { x1: -LIM, y1: LIM, x2: LIM, y2: -LIM };
const symDiag = (p: Pt, montante: boolean): Pt => (montante ? { x: p.y, y: p.x } : { x: -p.y, y: -p.x });
const ecart = (p: Pt, montante: boolean) => Math.abs(montante ? p.x - p.y : p.x + p.y);

function tirageDiag(rng: Rng) {
  for (;;) {
    const montante = rng.int(0, 1) === 1;
    const a = { x: rng.int(-4, 4), y: rng.int(-4, 4) };
    const n = ecart(a, montante);
    if (n >= 2 && n <= 7) return { montante, a, img: symDiag(a, montante), n };
  }
}

const etapesDiag = (n: number) => [
  `Pars de A et avance à l’horizontale jusqu’à la droite rouge : ${n} carreaux.`,
  `Tourne au coin : avance à la verticale de ${n} carreaux, au-delà de la droite.`,
];

const symetrieDiagChoix = (rng: Rng): QuestionDraft => {
  for (;;) {
    const { montante, a, img, n } = tirageDiag(rng);
    const erreurs: [Pt, string][] = [
      [{ x: -a.x, y: a.y }, 'Ce point serait juste pour une droite verticale. Ici elle est en diagonale.'],
      [{ x: a.x, y: -a.y }, 'Ce point serait juste pour une droite horizontale. Ici elle est en diagonale.'],
      [symDiag(a, !montante), 'Ce point utilise l’autre diagonale.'],
      [{ x: img.x + 1, y: img.y }, 'Presque ! Compte bien les carreaux.'],
      [{ x: img.x, y: img.y - 1 }, 'Presque ! Compte bien les carreaux.'],
    ];
    const pris: Pt[] = [a, img];
    const faux = erreurs.filter(([p]) => dansGrille(p) && !pris.some((q) => memePoint(p, q)) && pris.push(p));
    if (faux.length < 3) continue;
    const liste = rng
      .shuffle([{ p: img, ok: true, why: '' }, ...faux.slice(0, 3).map(([p, why]) => ({ p, ok: false, why }))])
      .map((c, i) => ({ ...c, nom: 'BCDE'.charAt(i) }));
    const bon = liste.find((c) => c.ok)?.nom ?? '';
    return {
      prompt: 'Choisis le symétrique de A par rapport à la droite rouge en diagonale : B, C, D ou E ?',
      figure: {
        ...QUADRILLAGE,
        points: [
          { name: 'A', ...a, color: 'accent' },
          ...liste.map((c) => ({ name: c.nom, ...c.p, color: 'muted' as const })),
        ],
        axis: diagonale(montante),
      },
      ...choice(
        rng,
        bon,
        liste.filter((c) => !c.ok).map((c) => ({ label: c.nom, why: c.why })),
      ),
      hint: 'Imagine que tu plies la feuille le long de la droite rouge.',
      steps: [...etapesDiag(n), `Cherche le point qui est là : **${bon}**.`],
      targetSeconds: 40,
    };
  }
};

const symetrieDiagPlacer = (rng: Rng): QuestionDraft => {
  const { montante, a, img, n } = tirageDiag(rng);
  return {
    prompt: 'La droite rouge est une diagonale. Touche le symétrique de A.',
    figure: { ...QUADRILLAGE, points: [{ name: 'A', ...a, color: 'accent' }], axis: diagonale(montante), pick: true },
    answer: { kind: 'point', ...img },
    traps: [
      { point: { x: -a.x, y: a.y }, why: 'La droite n’est pas verticale : elle est en diagonale.' },
      { point: { x: a.x, y: -a.y }, why: 'La droite n’est pas horizontale : elle est en diagonale.' },
    ].filter((t) => dansGrille(t.point) && !memePoint(t.point, img) && !memePoint(t.point, a)),
    hint: 'Avance de A vers la droite rouge, puis tourne d’un quart de tour.',
    steps: [...etapesDiag(n), 'Touche ce point : **le nœud entouré en vert**.'],
    targetSeconds: 45,
  };
};

/** Compléter un triangle : A et B ont déjà leurs symétriques, il manque celui de C. */
const symetrieFigure = (rng: Rng): QuestionDraft => {
  for (;;) {
    // Toujours une diagonale : le niveau 5 reste plus difficile que le niveau 4.
    const montante = rng.int(0, 1) === 1;
    const sym = (p: Pt): Pt => symDiag(p, montante);
    const cote = (p: Pt) => (montante ? p.x - p.y : p.x + p.y);
    const signe = rng.pick([-1, 1]);
    const pts = Array.from({ length: 3 }, () => ({ x: rng.int(-5, 5), y: rng.int(-5, 5) }));
    const [a, b, c] = pts as [Pt, Pt, Pt];
    const aplati = (b.x - a.x) * (c.y - a.y) === (b.y - a.y) * (c.x - a.x);
    if (aplati || pts.some((p) => cote(p) * signe <= 0)) continue;
    const [a2, b2, img] = [sym(a), sym(b), sym(c)];
    return {
      prompt: 'La droite rouge est une diagonale. D et E sont les symétriques de A et B. Touche le symétrique de C.',
      figure: {
        ...QUADRILLAGE,
        points: [
          { name: 'A', ...a, color: 'accent' },
          { name: 'B', ...b, color: 'accent' },
          { name: 'C', ...c, color: 'accent' },
          { name: 'D', ...a2, color: 'muted' },
          { name: 'E', ...b2, color: 'muted' },
        ],
        segments: [
          ['A', 'B'],
          ['B', 'C'],
          ['C', 'A'],
          ['D', 'E'],
        ],
        axis: diagonale(montante),
        pick: true,
      },
      answer: { kind: 'point', ...img },
      traps: [
        { point: { x: -c.x, y: c.y }, why: 'La droite n’est pas verticale : elle est en diagonale.' },
        { point: { x: c.x, y: -c.y }, why: 'La droite n’est pas horizontale : elle est en diagonale.' },
      ]
        .filter((t) => dansGrille(t.point) && !memePoint(t.point, img) && !pts.some((p) => memePoint(p, t.point)))
        .filter((t) => !memePoint(t.point, a2) && !memePoint(t.point, b2)),
      hint: 'Regarde comment A est devenu D, puis fais pareil avec C.',
      steps: [
        'Observe A et D : ils se superposent quand on plie sur la droite.',
        'Compte la distance de C à la droite, puis reporte-la de l’autre côté.',
        'Touche ce point : **le nœud entouré en vert**.',
      ],
      targetSeconds: 70,
    };
  }
};

// ——— Les solides ———

const SOLIDES: readonly { d: string; nom: string; regle?: string }[] = [
  { d: 'Il a 6 faces carrées.', nom: 'Un cube' },
  {
    d: 'Il a 6 faces rectangulaires, mais pas toutes carrées.',
    nom: 'Un pavé droit',
    regle: 'Il a 6 faces rectangulaires.',
  },
  { d: 'Il a une base et des faces triangulaires qui se rejoignent en un sommet.', nom: 'Une pyramide' },
  { d: 'Il a 2 bases en forme de disques et un côté courbe.', nom: 'Un cylindre' },
  { d: 'Il a une seule base en disque et une pointe.', nom: 'Un cône' },
  { d: 'Il n’a aucune face plate et il roule dans tous les sens.', nom: 'Une boule' },
  {
    d: 'Il a 2 bases triangulaires et 3 faces rectangulaires.',
    nom: 'Un prisme droit',
    regle: 'Il a 2 bases identiques et des rectangles autour.',
  },
];

const solidesN2 = (rng: Rng): QuestionDraft => {
  const s = rng.pick(SOLIDES);
  // Un cube est aussi un pavé et un prisme droit, un pavé est aussi un prisme droit : jamais proposés à leur place.
  const aussiJustes: Readonly<Record<string, readonly string[]>> = {
    'Un cube': ['Un pavé droit', 'Un prisme droit'],
    'Un pavé droit': ['Un prisme droit'],
  };
  const faux = rng.shuffle(SOLIDES.filter((x) => x !== s && !aussiJustes[s.nom]?.includes(x.nom))).slice(0, 3);
  return {
    prompt: `Choisis le solide décrit. ${s.d}`,
    ...choice(
      rng,
      s.nom,
      faux.map((x) => ({ label: x.nom, why: `${x.nom} : ${min1(x.regle ?? x.d)}` })),
    ),
    hint: 'Imagine les faces : leur forme et leur nombre.',
    steps: [
      'Lis la forme des faces dans la description.',
      'Imagine un objet de la maison qui ressemble à cela.',
      `Choisis le bon nom : **${min1(s.nom)}**.`,
    ],
    targetSeconds: 30,
  };
};

const BASES = [
  { nom: 'un triangle', k: 3 },
  { nom: 'un carré', k: 4 },
  { nom: 'un pentagone', k: 5 },
  { nom: 'un hexagone', k: 6 },
] as const;

const solidesN4 = (rng: Rng): QuestionDraft => {
  const b = rng.pick(BASES);
  const prisme = rng.int(0, 1) === 0;
  const quoi = rng.pick(['faces', 'sommets'] as const);
  const res = prisme ? (quoi === 'faces' ? b.k + 2 : 2 * b.k) : b.k + 1;
  const solide = prisme ? 'Un prisme droit' : 'Une pyramide';
  return {
    prompt: `${solide} a pour base ${b.nom}. Écris son nombre de ${quoi}.`,
    answer: num(res),
    traps: positifs(r(res), [
      [
        b.k,
        !prisme
          ? 'N’oublie pas la base ou le sommet du haut.'
          : quoi === 'faces'
            ? 'N’oublie pas les 2 bases.'
            : 'Compte les sommets des deux bases.',
      ],
      [prisme ? 3 * b.k : 2 * b.k, quoi === 'faces' ? 'Tu as compté des arêtes.' : 'Tu as compté trop de sommets.'],
    ]),
    hint: prisme ? 'Un prisme droit a deux bases identiques.' : 'Une pyramide a une base et un sommet en pointe.',
    steps: [
      prisme
        ? `Dessine deux bases : ${b.k} côtés et ${b.k} sommets chacune.`
        : `Dessine la base : ${b.k} côtés et ${b.k} sommets.`,
      quoi === 'faces'
        ? `Compte ${b.k} faces autour, puis ${prisme ? 'les 2 bases' : 'la base'}.`
        : prisme
          ? 'Compte les sommets des deux bases.'
          : 'Ajoute le sommet en pointe.',
      `Écris la réponse : **${res}**.`,
    ],
    targetSeconds: 45,
  };
};

const solidesN5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const v = rng.int(0, 2);
  if (v === 0) {
    const c = rng.int(2, 10);
    const res = 6 * c * c;
    return {
      prompt: `${nom} découpe le patron d’un cube de ${c} cm d’arête. Écris l’aire totale de carton, en cm^2.`,
      answer: num(res, 'cm^2'),
      traps: positifs(r(res), [
        [c * c, 'Tu as compté une seule face : un patron de cube en a 6.'],
        [4 * c * c, 'Compte aussi le dessus et le dessous.'],
        [6 * c, 'Chaque face est un carré : calcule d’abord son aire.'],
      ]),
      hint: 'Un patron montre toutes les faces à plat.',
      steps: [
        `Calcule l’aire d’une face : ${c} × ${c} = ${c * c} cm^2.`,
        'Compte les faces du patron : il y en a 6.',
        `Multiplie : 6 × ${c * c} = **${res} cm^2**.`,
      ],
      targetSeconds: 70,
    };
  }
  const L = rng.int(7, 12);
  const l = rng.int(4, 6);
  const haut = rng.int(2, 3);
  if (v === 1) {
    const res = 4 * (L + l + haut);
    return {
      prompt: `${nom} colle un ruban sur toutes les arêtes d’une boîte en pavé de ${L} cm, ${l} cm et ${haut} cm. Écris la longueur de ruban.`,
      answer: num(res, 'cm'),
      traps: positifs(r(res), [
        [L + l + haut, 'Chaque longueur revient 4 fois dans un pavé.'],
        [2 * (L + l + haut), 'Un pavé a 12 arêtes : 4 de chaque longueur.'],
      ]),
      hint: 'Combien d’arêtes ont la même longueur dans un pavé ?',
      steps: [
        'Retiens ceci : un pavé a 12 arêtes, 4 de chaque longueur.',
        `Additionne une de chaque : ${L} + ${l} + ${haut} = ${L + l + haut}.`,
        `Multiplie par 4 : **${res} cm**.`,
      ],
      targetSeconds: 80,
    };
  }
  const [x, y] = rng.pick([
    [L, l],
    [L, haut],
    [l, haut],
  ] as const);
  const res = 2 * x * y;
  return {
    prompt: `${nom} découpe le patron d’un pavé de ${L} cm, ${l} cm et ${haut} cm. Écris l’aire totale de ses deux faces de ${x} cm sur ${y} cm.`,
    answer: num(res, 'cm^2'),
    traps: positifs(r(res), [
      [x * y, 'Les faces d’un pavé vont par paires : il y en a deux.'],
      [2 * (x + y), 'Ça, c’est un tour. On demande une aire.'],
    ]),
    hint: 'Dans un patron de pavé, chaque rectangle a un jumeau.',
    steps: [
      `Calcule l’aire d’une face : ${x} × ${y} = ${x * y} cm^2.`,
      'Retiens ceci : la face opposée est identique.',
      `Multiplie par 2 : **${res} cm^2**.`,
    ],
    targetSeconds: 70,
  };
};

// ——— Programmer un déplacement ———

/** Les quatre orientations dans le sens des aiguilles d'une montre. */
const CAPS = [
  { t: 'vers le haut', dx: 0, dy: 1 },
  { t: 'vers la droite', dx: 1, dy: 0 },
  { t: 'vers le bas', dx: 0, dy: -1 },
  { t: 'vers la gauche', dx: -1, dy: 0 },
] as const;
type Tour = 'droite' | 'gauche';
const tourne = (cap: number, t: Tour) => (cap + (t === 'droite' ? 1 : 3)) % 4;
const capDe = (i: number) => CAPS[i] ?? CAPS[0];
const autreTour = (t: Tour): Tour => (t === 'droite' ? 'gauche' : 'droite');

interface Programme {
  readonly pas: readonly number[];
  readonly tours: readonly Tour[];
}
function arrivee(depart: Pt, cap: number, { pas, tours }: Programme): { fin: Pt; dedans: boolean } {
  let p = depart;
  let c = cap;
  let dedans = true;
  pas.forEach((k, i) => {
    if (i > 0) c = tourne(c, tours[i - 1] ?? 'droite');
    p = { x: p.x + capDe(c).dx * k, y: p.y + capDe(c).dy * k };
    dedans &&= dansGrille(p);
  });
  return { fin: p, dedans };
}
const ecrit = ({ pas, tours }: Programme) =>
  pas.map((k, i) => `${i > 0 ? `tourne à ${tours[i - 1]}, ` : ''}avance de ${k}`).join(', puis ');

function tirageProgramme(rng: Rng, n: number) {
  for (;;) {
    const depart = { x: rng.int(-2, 2), y: rng.int(-2, 2) };
    const cap = rng.int(0, 3);
    const prog: Programme = {
      pas: Array.from({ length: n }, () => rng.int(1, 3)),
      tours: Array.from({ length: n - 1 }, () => rng.pick(['droite', 'gauche'] as const)),
    };
    const { fin, dedans } = arrivee(depart, cap, prog);
    if (dedans && !memePoint(fin, depart)) return { depart, cap, prog, fin };
  }
}

const orientationN2 = (rng: Rng): QuestionDraft => {
  const cap = rng.int(0, 3);
  const t = rng.pick(['droite', 'gauche'] as const);
  const bon = capDe(tourne(cap, t)).t;
  return {
    prompt: `Le robot regarde ${capDe(cap).t} de l’écran. Il tourne à ${t}. Choisis sa nouvelle direction.`,
    ...choice(
      rng,
      bon,
      CAPS.map((c) => c.t)
        .filter((x) => x !== bon)
        .map((label) => ({ label, why: 'Mets-toi à la place du robot : sa droite n’est pas toujours la tienne.' })),
    ),
    hint: 'Tourne ta feuille pour regarder dans le même sens que le robot.',
    steps: [
      `Imagine que tu es le robot, tourné ${capDe(cap).t}.`,
      `Fais un quart de tour à ${t}, sans avancer.`,
      `Regarde où tu es tourné : **${bon}**.`,
    ],
    targetSeconds: 30,
  };
};

const placerProgramme =
  (n: number) =>
  (rng: Rng): QuestionDraft => {
    const { depart, cap, prog, fin } = tirageProgramme(rng, n);
    const sansTour = arrivee(depart, cap, { pas: prog.pas, tours: prog.tours.map(autreTour) });
    return {
      prompt: `Le robot en R regarde ${capDe(cap).t} : ${ecrit(prog)}. Touche son arrivée.`,
      figure: { ...QUADRILLAGE, points: [{ name: 'R', ...depart, color: 'accent' }], pick: true },
      answer: { kind: 'point', ...fin },
      traps:
        sansTour.dedans && !memePoint(sansTour.fin, fin)
          ? [{ point: sansTour.fin, why: 'Tu as tourné du mauvais côté : mets-toi à la place du robot.' }]
          : [],
      hint: 'Tourne ta feuille à chaque virage pour suivre le robot.',
      steps: [
        `Pose ton doigt sur R et avance de ${prog.pas[0]} ${capDe(cap).t}.`,
        prog.tours.map((t, i) => `Tourne à ${t}, puis avance de ${prog.pas[i + 1]}.`).join(' '),
        'Touche le dernier point : **le nœud entouré en vert**.',
      ],
      targetSeconds: 30 + 10 * n,
    };
  };

const deplacementsN5 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const { depart, cap, prog, fin } = tirageProgramme(rng, 2);
    const [a, b] = prog.pas as [number, number];
    const t = prog.tours[0] ?? 'droite';
    if (a === b) continue;
    const bon = ecrit(prog);
    const faux: [Programme, string][] = [
      [{ pas: [a, b], tours: [autreTour(t)] }, 'Le virage est du mauvais côté.'],
      [{ pas: [b, a], tours: [t] }, 'Les deux distances sont échangées.'],
      [{ pas: [b, a], tours: [autreTour(t)] }, 'Vérifie le virage et les distances.'],
    ];
    return {
      prompt: `Le robot en R regarde ${capDe(cap).t}. Choisis le programme qui le mène en A.`,
      figure: {
        ...QUADRILLAGE,
        points: [
          { name: 'R', ...depart, color: 'accent' },
          { name: 'A', ...fin, color: 'muted' },
        ],
      },
      ...choice(
        rng,
        bon,
        faux.map(([p, why]) => ({ label: ecrit(p), why })),
      ),
      hint: 'Essaie chaque programme avec ton doigt, depuis R.',
      steps: [
        `Pars de R, tourné ${capDe(cap).t}. Compte ${a} ${a > 1 ? 'carreaux' : 'carreau'}.`,
        `Tourne à ${t}, puis compte ${b} ${b > 1 ? 'carreaux' : 'carreau'} : tu es en A.`,
        `Choisis ce programme : **${bon}**.`,
      ],
      targetSeconds: 80,
    };
  }
};

/** Les cinq notions du chapitre « Figures, symétrie et solides » du CM2, avec les identifiants d'origine. */
export function geometrieCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('figures'),
      'Reconnaître les figures',
      'Reconnaître et nommer les figures suivantes en s’appuyant sur leur définition : triangle, triangle rectangle, triangle isocèle, triangle équilatéral, quadrilatère, carré, rectangle, losange, trapèze, trapèze rectangle, pentagone et hexagone',
      [
        'Carré, rectangle, losange et trapèze ont 4 côtés.',
        'Un trapèze a deux côtés parallèles : même prolongés, ils ne se croisent jamais.',
        'Un pentagone a 5 côtés, un hexagone en a 6.',
      ],
      parNiveau([figuresN1, figuresN2, figuresN3, figuresN4, figuresN5]),
    ),
    N(
      id('cercle'),
      'Cercle et disque',
      'Décrire et reconnaître un cercle et un disque comme un ensemble de points caractérisés par leur distance à un point donné',
      [
        'Les points du cercle sont tous à un **rayon** du centre.',
        'Le disque contient aussi l’intérieur : distance au centre égale ou plus petite.',
        'Le **diamètre** vaut 2 rayons.',
      ],
      parNiveau([cercleN1, cercleN2, cercleN3, cercleN4, cercleN5]),
      { mental: true },
    ),
    N(
      id('symetrie'),
      'Compléter par symétrie',
      'Construire, sur papier quadrillé, la figure symétrique d’une figure donnée par rapport à une droite verticale, horizontale ou une diagonale du quadrillage',
      [
        'Imagine que tu plies la feuille le long de la droite.',
        'Chaque point et son symétrique se superposent.',
        'La droite peut être verticale, horizontale ou en diagonale.',
      ],
      parNiveau([
        (rng) => symetrieChoix(rng, false, 3),
        symetrieDiagChoix,
        symetrieN4,
        symetrieDiagPlacer,
        symetrieFigure,
      ]),
    ),
    N(
      id('solides'),
      'Les solides',
      'Décrire un cube, un pavé, une pyramide ou un prisme droit en faisant référence à des propriétés et en utilisant le vocabulaire approprié',
      [
        'Une face est un côté plat, une arête un bord, un sommet un coin.',
        'Le cube et le pavé ont 6 faces, 12 arêtes et 8 sommets.',
        'Un patron, c’est le solide déplié à plat.',
      ],
      parNiveau([solidesN1, solidesN2, solidesN3, solidesN4, solidesN5]),
    ),
    N(
      id('deplacements'),
      'Programmer un déplacement',
      'Comprendre, utiliser et produire une suite d’instructions qui décrivent un déplacement en utilisant un vocabulaire spatial précis',
      [
        'Suis les instructions une par une, dans l’ordre.',
        '« Tourne à droite » : quart de tour sur place, du côté droit du robot.',
        '« Avance de 2 » : deux carreaux dans la direction où il regarde.',
      ],
      parNiveau([deplacementsN2, orientationN2, placerProgramme(2), placerProgramme(3), deplacementsN5]),
    ),
  ];
}
