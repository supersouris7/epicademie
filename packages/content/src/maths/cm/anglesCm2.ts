import { choice, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { angleN1, polaire, polygone, troisAngles, type Pt } from './anglesCm1.ts';
import type { Contexte } from './contexte.ts';
import { at, cinqNiveaux, fixe, parNiveau } from './niveaux.ts';

/**
 * « Les angles » au CM2, 5 niveaux (lot ma-cm2-n06). Programme du cycle 3 (17 avril 2025) : lexique et notations
 * des angles, comparer, construire une somme, un multiple ou la moitié d'un angle, savoir qu'un angle droit
 * mesure 90°. Angles saillants seulement ; le rapporteur n'est pas au programme du CM2.
 */

const LETTRES = ['A', 'B', 'C'] as const;
/** Notation de l'angle d'un triangle ABC : la lettre du sommet est au milieu. */
const NOTATION = { A: 'BAC', B: 'ABC', C: 'ACB' } as const;
const nomAngle = (v: (typeof LETTRES)[number]) => `L’angle ${NOTATION[v]}`;

/** Triangle ABC aux angles nettement différents (au moins 15° d'écart). */
function triangle(rng: Rng) {
  const [aA, aB, aC] = troisAngles(rng);
  const rad = (d: number) => (d * Math.PI) / 180;
  const A: Pt = [0, 0];
  const B: Pt = [8, 0];
  const C = polaire(A, aA, (8 * Math.sin(rad(aB))) / Math.sin(rad(aC)));
  const angles = { A: aA, B: aB, C: aC };
  const croissant = [...LETTRES].sort((x, y) => angles[x] - angles[y]);
  return { croissant, figure: polygone([A, B, C]) };
}

const anglesN2 = (rng: Rng): QuestionDraft => {
  const { croissant, figure } = triangle(rng);
  const plusGrand = rng.int(0, 1) === 0;
  const bon = at(croissant, plusGrand ? 2 : 0);
  const mot = plusGrand ? 'le plus ouvert' : 'le plus fermé';
  return {
    prompt: `Choisis l’angle ${mot} de ce triangle.`,
    figure,
    ...choice(rng, nomAngle(bon), [
      ...LETTRES.filter((v) => v !== bon).map((v) => ({
        label: nomAngle(v),
        why: `La lettre du milieu donne le sommet : ${v}. Compare son ouverture avec celle du sommet ${bon}.`,
      })),
      { label: 'Les trois angles sont égaux', why: 'Les trois ouvertures sont différentes : compare-les.' },
    ]),
    hint: 'Dans le nom d’un angle, la lettre du milieu est le sommet.',
    steps: [
      'Repère le sommet de chaque angle : la lettre du milieu.',
      'Compare les ouvertures, pas la longueur des côtés.',
      `Choisis l’angle ${mot} : **${nomAngle(bon)}**.`,
    ],
    targetSeconds: 35,
  };
};

const anglesN3 = (rng: Rng): QuestionDraft => {
  const { croissant, figure } = triangle(rng);
  let items = rng.shuffle([...LETTRES]);
  while (items.every((v, i) => v === croissant[i])) items = rng.shuffle([...LETTRES]);
  const rangement = croissant.map((v) => NOTATION[v]).join(', ');
  return {
    prompt: 'Range les angles de ce triangle, du plus fermé au plus ouvert.',
    figure,
    answer: { kind: 'order', items: items.map(nomAngle), correct: croissant.map((v) => items.indexOf(v)) },
    hint: 'Cherche d’abord l’angle le plus fermé.',
    steps: [
      'Repère le sommet de chaque angle : la lettre du milieu.',
      'Cherche l’angle le plus fermé, puis le plus ouvert.',
      `Range-les : **${rangement}**.`,
    ],
    targetSeconds: 45,
  };
};

const PLIAGES = [
  { n: 2, texte: 'la moitié d’un angle droit' },
  { n: 3, texte: 'un tiers d’angle droit' },
  { n: 4, texte: 'un quart d’angle droit' },
] as const;
const GENRES = ['aigu', 'droit', 'obtus'] as const;

const anglesN4 = (rng: Rng): QuestionDraft => {
  const p = rng.pick(PLIAGES);
  // Toujours moins de deux angles droits : l'angle obtenu reste saillant.
  const k = rng.pick([Math.max(2, p.n - 1), p.n, rng.int(p.n + 1, 2 * p.n - 1)]);
  const bon = k < p.n ? 'aigu' : k === p.n ? 'droit' : 'obtus';
  return {
    prompt: `On met côte à côte ${k} angles identiques. Chacun est ${p.texte}. Choisis le nom de l’angle obtenu.`,
    ...fixe(GENRES, bon, (o) =>
      o === 'droit'
        ? `Il faut exactement ${p.n} angles comme ceux-là pour faire un angle droit.`
        : o === 'aigu'
          ? `Un angle aigu demande moins de ${p.n} angles comme ceux-là.`
          : `Un angle obtus demande plus de ${p.n} angles comme ceux-là.`,
    ),
    hint: 'Combien de ces petits angles faut-il pour un angle droit ?',
    steps: [
      `Compte les petits angles d’un angle droit : ${p.n}.`,
      `Compare avec le nombre d’angles posés : ${k}.`,
      `Choisis le nom : **${bon}**.`,
    ],
    targetSeconds: 40,
  };
};

const OBJETS = ['une rosace', 'un éventail en papier', 'un vitrail', 'un soleil en carton', 'une mosaïque'];

const petits = (n: number) => `${n} petit${n > 1 ? 's angles' : ' angle'}`;

const anglesN5 = (rng: Rng): QuestionDraft => {
  const objet = rng.pick(OBJETS);
  const n = rng.int(6, 12);
  const a = rng.int(2, n - 3);
  const b = rng.int(1, n - a - 1);
  const reste = n - a - b;
  return {
    prompt: `Pour ${objet}, ${n} petits angles identiques font un angle droit. On colle un angle fait de ${a} petits angles et un autre de ${b}. Combien en manque-t-il pour un angle droit ?`,
    answer: { kind: 'number', value: r(reste) },
    traps: traps(r(reste), [
      [a + b, 'C’est ce qui est déjà collé. On cherche ce qui manque.'],
      [n - a, `Tu as oublié le deuxième angle, de ${petits(b)}.`],
      [n - b, `Tu as oublié le premier angle, de ${petits(a)}.`],
      [n + a + b, 'Tu as tout additionné. Retire ce qui est déjà collé.'],
    ]),
    hint: 'Assemble d’abord les deux angles, puis compare à l’angle droit.',
    steps: [
      `Additionne les deux angles : ${a} + ${b} = ${a + b} petits angles.`,
      `Compare avec l’angle droit : ${n} petits angles.`,
      `Soustrais : ${n} − ${a + b} = **${reste}**.`,
    ],
    targetSeconds: 60,
  };
};

// ——— Angle droit et degrés ———

const deg = (v: number) => `${v}°`;

const COINS = [
  'le coin d’une feuille',
  'le coin d’une table rectangulaire',
  'le coin d’un écran rectangulaire',
  'le coin d’un carreau carré',
  'le coin d’une fenêtre rectangulaire',
  'le coin d’un livre rectangulaire',
  'un angle d’un carré',
  'un angle d’un rectangle',
];

const mesureN1 = (rng: Rng): QuestionDraft => {
  const coin = rng.pick(COINS);
  return {
    prompt: `Choisis la mesure de l’angle droit formé par ${coin}.`,
    ...choice(rng, deg(90), [
      { label: deg(45), why: '45° est la moitié d’un angle droit.' },
      { label: deg(180), why: '180° correspond à deux angles droits.' },
    ]),
    hint: 'Tous les angles droits ont la même mesure.',
    steps: [
      'Pense à un angle droit : le coin d’une feuille.',
      'Rappelle-toi sa mesure en degrés.',
      `Choisis la réponse : **${deg(90)}**.`,
    ],
    targetSeconds: 15,
  };
};

const FRACTIONS_DE_DROIT = [
  { p: 'On plie un angle droit en deux parts égales. Choisis la mesure d’une part.', a: 45, c: '90 ÷ 2' },
  { p: 'On partage un angle droit en 3 angles égaux. Choisis la mesure d’un angle.', a: 30, c: '90 ÷ 3' },
  { p: 'On partage un angle droit en 5 angles égaux. Choisis la mesure d’un angle.', a: 18, c: '90 ÷ 5' },
  { p: 'On partage un angle droit en 6 angles égaux. Choisis la mesure d’un angle.', a: 15, c: '90 ÷ 6' },
  { p: 'On met côte à côte deux angles droits. Choisis la mesure obtenue.', a: 180, c: '2 × 90' },
  { p: 'On met côte à côte deux angles de 30°. Choisis la mesure obtenue.', a: 60, c: '2 × 30' },
  { p: 'On met côte à côte trois angles de 45°. Choisis la mesure obtenue.', a: 135, c: '3 × 45' },
  { p: 'On met côte à côte trois angles de 20°. Choisis la mesure obtenue.', a: 60, c: '3 × 20' },
] as const;

const mesureN2 = (rng: Rng): QuestionDraft => {
  const q = rng.pick(FRACTIONS_DE_DROIT);
  const faux = [
    [90, '90° est la mesure d’un angle droit entier, pas la réponse ici.'],
    [q.a * 2, 'C’est deux fois trop grand : refais le calcul.'],
    [q.a + 10, 'Il y a une dizaine de trop : refais le calcul.'],
    [q.a / 2 === Math.floor(q.a / 2) ? q.a / 2 : q.a + 5, 'Refais le partage ou la somme avec les bons angles.'],
  ] as const;
  const vus = new Set<number>([q.a]);
  const utiles = faux.filter(([v]) => !vus.has(v) && vus.add(v)).slice(0, 3);
  return {
    prompt: q.p,
    ...choice(
      rng,
      deg(q.a),
      utiles.map(([v, why]) => ({ label: deg(v), why })),
    ),
    hint: 'Pars de la mesure d’un angle droit, ou des angles donnés.',
    steps: [
      'Repère s’il faut partager ou mettre côte à côte.',
      `Calcule : ${q.c} = ${q.a}.`,
      `Choisis la réponse : **${deg(q.a)}**.`,
    ],
    targetSeconds: 30,
  };
};

const mesureN3 = (rng: Rng): QuestionDraft => {
  const a = 5 * rng.int(3, 17);
  const b = 5 * rng.int(3, Math.min(17, 35 - a / 5));
  const s = a + b;
  return {
    prompt: `On colle un angle de ${a}° et un angle de ${b}°, côte à côte. Écris la mesure de l’angle obtenu, en degrés.`,
    answer: { kind: 'number', value: r(s), unit: '°' },
    traps: traps(r(s), [
      [Math.abs(a - b), 'Coller deux angles les ajoute : on ne soustrait pas.'],
      [90, 'L’angle obtenu n’est pas toujours droit : additionne les deux mesures.'],
      [s - 10, 'Tu as oublié une dizaine dans l’addition.'],
    ]),
    hint: 'Côte à côte, les deux ouvertures s’ajoutent.',
    steps: [
      'Imagine les deux angles collés par un côté.',
      `Additionne leurs mesures : ${a} + ${b}.`,
      `Écris le résultat : **${s}°**.`,
    ],
    targetSeconds: 30,
  };
};

const mesureN4 = (rng: Rng): QuestionDraft => {
  const a = rng.int(11, 79);
  const reste = 90 - a;
  return {
    prompt: `Un angle droit est partagé en deux angles. L’un mesure ${a}°. Écris la mesure de l’autre, en degrés.`,
    answer: { kind: 'number', value: r(reste), unit: '°' },
    traps: traps(r(reste), [
      [180 - a, '180° correspond à deux angles droits. Ici, il n’y en a qu’un : 90°.'],
      [100 - a, 'Un angle droit mesure 90°, pas 100°.'],
      [90 + a, 'L’autre angle est une partie de l’angle droit : soustrais.'],
    ]),
    hint: 'Les deux angles réunis redonnent l’angle droit.',
    steps: [
      'Rappelle-toi : l’angle droit mesure 90°.',
      `Soustrais l’angle connu : 90 − ${a}.`,
      `Écris le résultat : **${reste}°**.`,
    ],
    targetSeconds: 40,
  };
};

const mesureN5 = (rng: Rng): QuestionDraft => {
  const objet = rng.pick(OBJETS);
  const n = rng.pick([2, 3, 5, 6, 9]);
  const k = rng.int(2, 2 * n - 1);
  const part = 90 / n;
  const total = part * k;
  return {
    prompt: `Pour ${objet}, un angle droit est partagé en ${n} parts égales. On dessine côte à côte ${k} angles égaux à une part. Écris la mesure obtenue, en degrés.`,
    answer: { kind: 'number', value: r(total), unit: '°' },
    traps: traps(r(total), [
      [part, `C’est la mesure d’une seule part. Il y en a ${k}.`],
      [90 * k, 'Chaque part est plus petite qu’un angle droit : partage d’abord 90°.'],
      [n * k, 'Tu as multiplié les nombres de parts. Cherche d’abord la mesure d’une part.'],
    ]),
    hint: 'Cherche d’abord la mesure d’une seule part.',
    steps: [
      `Partage l’angle droit : 90 ÷ ${n} = ${part}.`,
      `Multiplie par le nombre de parts : ${k} × ${part}.`,
      `Écris le résultat : **${total}°**.`,
    ],
    targetSeconds: 60,
  };
};

/** Les deux notions du chapitre « Les angles » du CM2, avec les identifiants d'origine. */
export function anglesCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('angles'),
      'Comparer des angles',
      'Comparer des angles',
      [
        'Un angle **aigu** est plus fermé qu’un **angle droit** ; un angle **obtus** est plus ouvert.',
        'Dans l’angle ABC, le sommet est B, la lettre du milieu.',
        'Compare l’ouverture, pas la longueur des côtés.',
      ],
      parNiveau([angleN1, anglesN2, anglesN3, anglesN4, anglesN5]),
    ),
    N(
      id('mesure-angles'),
      'Angle droit et degrés',
      'Savoir qu’un angle droit mesure 90°',
      [
        'Un **angle droit** mesure 90 **degrés**, notés 90°.',
        'Plié en deux, il donne deux angles de 45°.',
        'Côte à côte, les mesures s’ajoutent : 30° et 20° font 50°.',
      ],
      parNiveau([mesureN1, mesureN2, mesureN3, mesureN4, mesureN5]),
    ),
  ];
}
