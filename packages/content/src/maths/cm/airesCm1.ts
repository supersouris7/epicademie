import { choice, num, traps } from '../../build.ts';
import { r, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure, QuestionDraft, Skill } from '../../types.ts';
import { NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Périmètres et aires » au CM1, 5 niveaux (lot ma-cm1-n05). Programme du cycle 3 (17 avril 2025) :
 * savoir ce qu'est le périmètre d'une figure plane, le déterminer pour un polygone, résoudre des problèmes
 * sur les côtés et le périmètre ; comparer et déterminer des aires avec une unité et un quadrillage,
 * utiliser le centimètre carré. Aucune formule n'est à mémoriser au CM1 : on s'appuie sur le sens et les pavages.
 */

/** Pièges numériques : ceux qui seraient nuls ou négatifs n'ont pas de sens et sont écartés. */
const positifs = (correct: Rational, list: readonly (readonly [Rational | number, string])[]) =>
  traps(
    correct,
    list.filter(([v]) => (typeof v === 'number' ? v : v.n) > 0),
  );

const somme = (l: readonly number[]) => l.reduce((a, b) => a + b, 0);

/** Les `n` premières erreurs typiques de valeurs différentes entre elles et de la bonne réponse. */
const erreurs = (bonne: number, list: readonly (readonly [number, string])[], n: number) => {
  const vus = new Set<number>([bonne]);
  return list.filter(([v]) => v > 0 && !vus.has(v) && vus.add(v)).slice(0, n);
};

// ——— Périmètre d'un polygone ———

/** Situations où l'on parcourt le contour, et situations où l'on couvre une surface. */
const CONTOURS = [
  'coller un ruban tout autour d’un cadre photo',
  'poser une clôture autour d’un enclos',
  'accrocher une guirlande le long du bord d’une fenêtre',
  'tendre une corde autour d’un terrain de jeu',
  'coller une bordure autour d’un cahier',
];
const SURFACES = [
  'peindre l’intérieur d’un mur',
  'recouvrir un sol de carrelage',
  'semer du gazon dans un jardin',
  'couvrir une table avec une nappe',
  'colorier le dessin d’un drapeau',
];

const perimetreN1 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(CONTOURS);
  const faux = rng.shuffle([...SURFACES]).slice(0, 2);
  return {
    prompt: 'Choisis la situation où l’on cherche un périmètre.',
    ...choice(
      rng,
      bon,
      faux.map((f) => ({
        label: f,
        why: 'Ici, on couvre une surface : on cherche son aire. Le périmètre, c’est le tour.',
      })),
    ),
    hint: 'Le périmètre, c’est la longueur du tour de la figure.',
    steps: [
      'Imagine chaque situation : on fait le tour, ou on remplit l’intérieur ?',
      'Retiens ceci : le périmètre mesure le tour d’une figure.',
      `Choisis la situation où l’on fait le tour : **${bon}**.`,
    ],
    targetSeconds: 20,
  };
};

const NOMS_POLYGONE: Record<number, string> = { 3: 'triangle', 4: 'quadrilatère', 5: 'pentagone' };

/** Polygone irrégulier dessiné, côtés étiquetés (formes fixes, longueurs tirées). */
function polygoneEtiquete(n: 3 | 4 | 5, lens: readonly number[]): Figure {
  const formes: Record<number, readonly (readonly [number, number])[]> = {
    3: [
      [0, 0],
      [6, 0],
      [2, 4],
    ],
    4: [
      [0, 0],
      [6, 0],
      [5, 4],
      [1, 3],
    ],
    5: [
      [0, 0],
      [6, 0],
      [7, 3],
      [3, 5],
      [-1, 3],
    ],
  };
  const noms = ['A', 'B', 'C', 'D', 'E'];
  const pts = formes[n] ?? [];
  // Le côté i relie le sommet i au sommet i + 1.
  return {
    kind: 'polygon',
    vertices: pts.map(([x, y], i) => ({ name: noms[i] ?? '', x, y })),
    sideLabels: lens.map((l) => `${l} cm`),
  };
}

const perimetreN2 = (rng: Rng): QuestionDraft => {
  const n = rng.pick([3, 4, 5] as const);
  const lens = Array.from({ length: n }, () => rng.int(2, 9));
  const p = somme(lens);
  const faux = erreurs(
    p,
    [
      [p - (lens[0] ?? 0), 'Tu as oublié un côté : il faut les additionner tous.'],
      [Math.max(...lens) * n, 'Les côtés ne sont pas égaux : additionne leurs vraies longueurs.'],
      [p + (lens[1] ?? 0), 'Tu as compté un côté deux fois : chaque côté compte une seule fois.'],
      [p - 2, 'Vérifie ton addition, un nombre est faux.'],
      [p + 2, 'Vérifie ton addition, un nombre est faux.'],
    ],
    3,
  );
  return {
    prompt: `Choisis le périmètre de ce ${NOMS_POLYGONE[n]}.`,
    figure: polygoneEtiquete(n, lens),
    ...choice(
      rng,
      `${p} cm`,
      faux.map(([v, why]) => ({ label: `${v} cm`, why })),
    ),
    hint: 'Additionne la longueur de chaque côté, sans en oublier.',
    steps: [
      `Compte les côtés : il y en a ${n}. Lis chaque longueur.`,
      `Additionne-les tous : ${lens.join(' + ')} = ${p}.`,
      `Écris la réponse avec l’unité : **${p} cm**.`,
    ],
    targetSeconds: 25,
  };
};

const perimetreN3 = (rng: Rng): QuestionDraft => {
  const forme = rng.pick(['carre', 'rectangle'] as const);
  if (forme === 'carre') {
    const c = rng.int(3, 15);
    return {
      prompt: `Écris le périmètre d’un carré de ${c} cm de côté.`,
      answer: num(4 * c, 'cm'),
      traps: positifs(r(4 * c), [
        [c * c, 'Ça, c’est l’aire. Le périmètre, c’est le tour : 4 côtés.'],
        [2 * c, 'Un carré a 4 côtés égaux, pas 2.'],
      ]),
      hint: 'Un carré a 4 côtés de même longueur.',
      steps: [
        'Regarde la figure : un carré a 4 côtés égaux.',
        `Additionne les 4 côtés : ${c} + ${c} + ${c} + ${c}.`,
        `Écris la réponse : **${4 * c} cm**.`,
      ],
      targetSeconds: 25,
    };
  }
  const L = rng.int(5, 15);
  const l = rng.int(2, L - 1);
  const p = 2 * (L + l);
  return {
    prompt: `Écris le périmètre d’un rectangle de ${L} cm de long et ${l} cm de large.`,
    answer: num(p, 'cm'),
    traps: positifs(r(p), [
      [L + l, 'Un rectangle a 4 côtés : deux longueurs et deux largeurs.'],
      [L * l, 'Ça, c’est l’aire. Le périmètre, c’est le tour.'],
    ]),
    hint: 'Un rectangle a deux longueurs et deux largeurs.',
    steps: [
      'Dessine un rectangle : il a 2 longueurs et 2 largeurs.',
      `Additionne les 4 côtés : ${L} + ${l} + ${L} + ${l}.`,
      `Écris la réponse : **${p} cm**.`,
    ],
    targetSeconds: 30,
  };
};

const perimetreN4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const a = rng.int(4, 12);
    const b = rng.int(4, 12);
    const c = rng.int(4, 12);
    const p = a + b + c;
    return {
      prompt: `Un triangle a un périmètre de ${p} cm. Deux côtés mesurent ${a} cm et ${b} cm. Écris la longueur du troisième côté.`,
      answer: num(c, 'cm'),
      traps: positifs(r(c), [
        [p, 'Ça, c’est le périmètre en entier. Il faut le troisième côté seulement.'],
        [a + b, 'Ça, c’est la somme des deux côtés connus. Il faut enlever cette somme du périmètre.'],
        [p + a + b, 'Le côté est plus petit que le tour : soustrais.'],
      ]),
      hint: 'Le périmètre est la somme des trois côtés.',
      steps: [
        `Additionne les deux côtés connus : ${a} + ${b} = ${a + b}.`,
        `Cherche ce qui manque pour arriver à ${p}.`,
        `Soustrais : ${p} − ${a + b} = **${c} cm**.`,
      ],
      targetSeconds: 40,
    };
  }
  const L = rng.int(6, 14);
  const l = rng.int(3, L - 1);
  const p = 2 * (L + l);
  return {
    prompt: `Un rectangle a un périmètre de ${p} cm et une longueur de ${L} cm. Écris sa largeur.`,
    answer: num(l, 'cm'),
    traps: positifs(r(l), [
      [p - L, 'Il reste à enlever aussi la deuxième longueur, puis à partager entre les 2 largeurs.'],
      [p - 2 * L, 'Il reste les 2 largeurs ensemble : partage-les en deux.'],
      [L + l, 'Ça, c’est la moitié du périmètre.'],
    ]),
    hint: 'Enlève les deux longueurs du périmètre. Que reste-t-il ?',
    steps: [
      `Enlève les 2 longueurs : ${p} − ${L} − ${L} = ${p - 2 * L}.`,
      'Retiens ceci : il reste les 2 largeurs ensemble.',
      `Partage en deux : ${p - 2 * L} ÷ 2 = **${l} cm**.`,
    ],
    targetSeconds: 50,
  };
};

const perimetreN5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const variante = rng.int(0, 2);
  if (variante === 0) {
    const L = rng.int(8, 20);
    const l = rng.int(4, L - 2);
    const portail = rng.int(2, 4);
    const res = 2 * (L + l) - portail;
    return {
      prompt: `${nom} clôture un enclos rectangulaire de ${L} m sur ${l} m. Un portail de ${portail} m n’a pas besoin de grillage. Combien de mètres de grillage faut-il ?`,
      answer: num(res, 'm'),
      traps: positifs(r(res), [
        [2 * (L + l), 'Tu as oublié le portail : il remplace une partie du grillage.'],
        [L + l - portail, 'Il y a 4 côtés : deux longueurs et deux largeurs.'],
        [2 * (L + l) + portail, 'Le portail enlève du grillage, il n’en ajoute pas.'],
      ]),
      hint: 'Calcule d’abord le tour entier de l’enclos.',
      steps: [
        `Calcule le tour de l’enclos : ${L} + ${l} + ${L} + ${l} = ${2 * (L + l)} m.`,
        `Retiens ceci : le portail fait ${portail} m sans grillage.`,
        `Soustrais : ${2 * (L + l)} − ${portail} = **${res} m**.`,
      ],
      targetSeconds: 60,
    };
  }
  if (variante === 1) {
    const L = rng.int(20, 60);
    const l = rng.int(10, 40);
    const tours = rng.int(2, 4);
    const res = 2 * (L + l) * tours;
    return {
      prompt: `${nom} court ${tours} tours d’un terrain rectangulaire de ${L} m sur ${l} m. Combien de mètres court-il en tout ?`,
      answer: num(res, 'm'),
      traps: positifs(r(res), [
        [2 * (L + l), 'Tu as compté un seul tour : multiplie par le nombre de tours.'],
        [(L + l) * tours, 'Un tour passe par 4 côtés : deux longueurs et deux largeurs.'],
        [L * l * tours, 'Ça utilise l’aire. Un tour, c’est le périmètre.'],
      ]),
      hint: 'Calcule d’abord la longueur d’un tour.',
      steps: [
        `Calcule un tour : ${L} + ${l} + ${L} + ${l} = ${2 * (L + l)} m.`,
        `Compte les tours : il y en a ${tours}.`,
        `Multiplie : ${2 * (L + l)} × ${tours} = **${res} m**.`,
      ],
      targetSeconds: 60,
    };
  }
  const c = rng.int(5, 20);
  const n = rng.int(2, 4);
  const res = 4 * c * n;
  return {
    prompt: `${nom} entoure ${n} cadres carrés de ${c} cm de côté avec du ruban, un ruban par cadre. Combien de centimètres de ruban faut-il en tout ?`,
    answer: num(res, 'cm'),
    traps: positifs(r(res), [
      [4 * c, `Tu as compté un seul cadre : il y en a ${n}.`],
      [c * c * n, 'Ça utilise l’aire. Le ruban fait le tour : c’est le périmètre.'],
      [2 * c * n, 'Un carré a 4 côtés égaux, pas 2.'],
    ]),
    hint: 'Calcule d’abord le tour d’un seul cadre.',
    steps: [
      `Calcule le tour d’un cadre : 4 × ${c} = ${4 * c} cm.`,
      `Compte les cadres : il y en a ${n}.`,
      `Multiplie : ${4 * c} × ${n} = **${res} cm**.`,
    ],
    targetSeconds: 60,
  };
};

// ——— Aire en carreaux ———

export const rectangleSurQuadrillage = (L: number, l: number): Figure => ({
  kind: 'grid',
  xMin: 0,
  xMax: L + 1,
  yMin: 0,
  yMax: l + 1,
  axes: false,
  points: [
    { name: 'A', x: 0, y: 0, color: 'muted' },
    { name: 'B', x: L, y: 0, color: 'muted' },
    { name: 'C', x: L, y: l, color: 'muted' },
    { name: 'D', x: 0, y: l, color: 'muted' },
  ],
  segments: [
    ['A', 'B'],
    ['B', 'C'],
    ['C', 'D'],
    ['D', 'A'],
  ],
});

/** Figure en L : rectangle L × l dont on a retiré un coin de a × b carreaux (en haut à droite). */
export const figureEnL = (L: number, l: number, a: number, b: number): Figure => ({
  kind: 'grid',
  xMin: 0,
  xMax: L + 1,
  yMin: 0,
  yMax: l + 1,
  axes: false,
  points: [
    { name: 'A', x: 0, y: 0, color: 'muted' },
    { name: 'B', x: L, y: 0, color: 'muted' },
    { name: 'C', x: L, y: l - b, color: 'muted' },
    { name: 'D', x: L - a, y: l - b, color: 'muted' },
    { name: 'E', x: L - a, y: l, color: 'muted' },
    { name: 'F', x: 0, y: l, color: 'muted' },
  ],
  segments: [
    ['A', 'B'],
    ['B', 'C'],
    ['C', 'D'],
    ['D', 'E'],
    ['E', 'F'],
    ['F', 'A'],
  ],
});

const aireN1 = (rng: Rng): QuestionDraft => {
  const L = rng.int(2, 5);
  const l = rng.int(2, 3);
  const a = L * l;
  const faux = erreurs(
    a,
    [
      [2 * (L + l), 'Ça, c’est le périmètre : l’aire compte les carreaux **à l’intérieur**.'],
      [L + l, 'Tu as additionné les côtés : compte plutôt tous les carreaux de l’intérieur.'],
      [a + L, 'Tu as compté une rangée de trop.'],
    ],
    2,
  );
  return {
    prompt: 'Chaque carreau mesure 1 cm de côté. Choisis l’aire de ce rectangle, en cm^2.',
    figure: rectangleSurQuadrillage(L, l),
    ...choice(
      rng,
      `${a} cm^2`,
      faux.map(([v, why]) => ({ label: `${v} cm^2`, why })),
    ),
    hint: 'Combien de carreaux dans une rangée ? Combien de rangées ?',
    steps: [
      `Compte les carreaux d’une rangée : il y en a ${L}.`,
      `Compte les rangées : il y en a ${l}.`,
      `Calcule ${L} × ${l} : l’aire est de **${a} cm^2**.`,
    ],
    targetSeconds: 25,
  };
};

const aireN2 = (rng: Rng): QuestionDraft => {
  // Trois rectangles de même périmètre : la forme change, l'aire aussi.
  const s = rng.int(6, 12);
  const ds = rng.shuffle([0, 1, 2, 3]).slice(0, 3);
  const rects = ds.map((d) => ({ L: s + d, l: s - d, a: (s + d) * (s - d) }));
  const noms = ['A', 'B', 'C'];
  const meilleur = rects.reduce((m, x, i) => (x.a > (rects[m]?.a ?? 0) ? i : m), 0);
  const bonLabel = `Le rectangle ${noms[meilleur]}`;
  const memeAire = 'Les trois ont la même aire';
  const p = 2 * (s + s);
  const texte = rects.map((x, i) => `${noms[i]} : ${x.L} sur ${x.l}`).join(' ; ');
  return {
    prompt: `Trois rectangles ont le même périmètre : ${p} carreaux. ${texte} (en carreaux). Choisis celui qui a la plus grande aire.`,
    ...choice(rng, bonLabel, [
      ...noms
        .filter((_, i) => i !== meilleur)
        .map((n) => ({ label: `Le rectangle ${n}`, why: 'Compte ses carreaux : une autre forme en contient plus.' })),
      { label: memeAire, why: `Même tour, mais pas même aire : ${rects.map((x) => x.a).join(', ')} carreaux.` },
    ]),
    hint: 'Calcule le nombre de carreaux de chaque rectangle.',
    steps: [
      `Calcule les aires : ${rects.map((x, i) => `${noms[i]} = ${x.L} × ${x.l} = ${x.a}`).join(' ; ')}.`,
      'Compare les trois nombres.',
      `Garde le plus grand : **${bonLabel.toLowerCase().replace(/ ([abc])$/, (_, l: string) => ` ${l.toUpperCase()}`)}** (${rects[meilleur]?.a} carreaux).`,
    ],
    targetSeconds: 45,
  };
};

const aireN3 = (rng: Rng): QuestionDraft => {
  const L = rng.int(4, 8);
  const l = rng.int(3, 6);
  const a = rng.int(1, L - 2);
  const b = rng.int(1, l - 2);
  const res = L * l - a * b;
  return {
    prompt: 'Chaque carreau mesure 1 cm de côté. Écris l’aire de cette figure, en cm^2.',
    figure: figureEnL(L, l, a, b),
    answer: num(res, 'cm^2'),
    traps: positifs(r(res), [
      [L * l, `Tu as compté le coin vide : il y a ${a * b} carreaux en trop.`],
      [2 * (L + l), 'Ça, c’est le périmètre. Compte les carreaux de l’intérieur.'],
      [res + a, 'Tu as compté une rangée de trop dans le coin.'],
    ]),
    hint: 'Imagine le grand rectangle, puis retire le coin vide.',
    steps: [
      `Imagine le grand rectangle : ${L} × ${l} = ${L * l} carreaux.`,
      `Calcule le coin vide : ${a} × ${b} = ${a * b} carreaux.`,
      `Soustrais : ${L * l} − ${a * b} = **${res} cm^2**.`,
    ],
    targetSeconds: 45,
  };
};

const aireN4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const c = rng.int(3, 12);
    return {
      prompt: `Un carré a un périmètre de ${4 * c} cm. Écris son aire, en cm^2.`,
      answer: num(c * c, 'cm^2'),
      traps: positifs(r(c * c), [
        [4 * c, 'Ça, c’est le périmètre. Il faut l’aire.'],
        [2 * c, 'Cherche d’abord le côté, puis compte les carreaux.'],
        [c * 4 * c, 'Il faut d’abord trouver le côté du carré.'],
      ]),
      hint: 'Un carré a 4 côtés égaux. Cherche d’abord un côté.',
      steps: [
        `Partage le périmètre en 4 côtés égaux : ${4 * c} ÷ 4 = ${c} cm.`,
        `Imagine le carré : ${c} carreaux sur ${c} rangées.`,
        `Multiplie : ${c} × ${c} = **${c * c} cm^2**.`,
      ],
      targetSeconds: 50,
    };
  }
  const L = rng.int(5, 12);
  const l = rng.int(3, L - 1);
  return {
    prompt: `Un rectangle de ${L} cm sur ${l} cm est découpé en carrés de 1 cm de côté. Écris le nombre de carrés.`,
    answer: num(L * l),
    traps: positifs(r(L * l), [
      [2 * (L + l), 'Ça, c’est le périmètre. Compte les carrés de l’intérieur.'],
      [L + l, 'Tu as additionné : une rangée contient plusieurs carrés, et il y a plusieurs rangées.'],
    ]),
    hint: 'Combien de carrés dans une rangée ? Combien de rangées ?',
    steps: [
      `Imagine une rangée : ${L} carrés de 1 cm.`,
      `Compte les rangées : il y en a ${l}.`,
      `Multiplie : ${L} × ${l} = **${L * l}** carrés.`,
    ],
    targetSeconds: 40,
  };
};

const aireN5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  if (rng.int(0, 1) === 0) {
    const L = rng.int(4, 10);
    const l = rng.int(3, 8);
    const faits = rng.int(2, L * l - 3);
    const res = L * l - faits;
    return {
      prompt: `${nom} pave une terrasse de ${L} m sur ${l} m avec des dalles de 1 m de côté. Il a déjà posé ${faits} dalles. Combien de dalles reste-t-il à poser ?`,
      answer: num(res),
      traps: positifs(r(res), [
        [L * l, `Tu as oublié les ${faits} dalles déjà posées.`],
        [2 * (L + l) - faits, 'Ça utilise le périmètre. Les dalles couvrent la surface.'],
        [L * l + faits, 'Il en reste moins qu’au départ : soustrais.'],
      ]),
      hint: 'Calcule d’abord combien de dalles couvrent toute la terrasse.',
      steps: [
        `Compte les dalles pour toute la terrasse : ${L} × ${l} = ${L * l}.`,
        `Regarde ce qui est déjà fait : ${faits} dalles.`,
        `Soustrais : ${L * l} − ${faits} = **${res}** dalles.`,
      ],
      targetSeconds: 60,
    };
  }
  const L = rng.int(6, 12);
  const l = rng.int(4, 8);
  const a = rng.int(1, 2);
  const b = rng.int(1, 3);
  const res = L * l - a * b;
  return {
    prompt: `Un mur de ${L} m sur ${l} m a une fenêtre de ${a} m sur ${b} m. ${nom} peint le mur sans la fenêtre. Combien de m^2 doit-il peindre ?`,
    answer: num(res, 'm^2'),
    traps: positifs(r(res), [
      [L * l, 'Tu as oublié la fenêtre : on ne la peint pas.'],
      [a * b, 'Ça, c’est l’aire de la fenêtre seulement.'],
      [L * l + a * b, 'La fenêtre enlève de la surface à peindre, elle n’en ajoute pas.'],
    ]),
    hint: 'Calcule l’aire du mur, puis celle de la fenêtre.',
    steps: [
      `Calcule l’aire du mur : ${L} × ${l} = ${L * l} m^2.`,
      `Calcule l’aire de la fenêtre : ${a} × ${b} = ${a * b} m^2.`,
      `Soustrais : ${L * l} − ${a * b} = **${res} m^2**.`,
    ],
    targetSeconds: 60,
  };
};

/** Les deux notions du chapitre « Périmètres et aires », avec les identifiants d'origine. */
export function airesCm1({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('perimetre'),
      'Périmètre d’un polygone',
      'Résoudre des problèmes mettant en jeu les longueurs des côtés d’un polygone et son périmètre',
      [
        'Le **périmètre**, c’est la longueur du tour d’une figure.',
        'Pour le trouver, additionne les longueurs de tous les côtés.',
        'Exemple : un carré de 3 cm de côté a un périmètre de 3 + 3 + 3 + 3 = 12 cm.',
      ],
      parNiveau([perimetreN1, perimetreN2, perimetreN3, perimetreN4, perimetreN5]),
    ),
    N(
      id('aire-carreaux'),
      'Aire en carreaux',
      'Connaître et utiliser les centimètres carrés pour exprimer des aires',
      [
        'L’**aire** est la place que prend une surface : on la compte en carreaux.',
        '1 carreau de 1 cm de côté a une aire de 1 cm^2.',
        'Exemple : 5 carreaux sur 3 rangées font 5 × 3 = 15 cm^2.',
      ],
      parNiveau([aireN1, aireN2, aireN3, aireN4, aireN5]),
    ),
  ];
}
