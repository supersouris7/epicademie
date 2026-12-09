import { choice, num, traps } from '../../build.ts';
import { dec, fmt, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure } from '../../types.ts';
import { notion, sens } from './audit.ts';

/* ——— Empilements de cubes ——— */

/** Hauteurs des piles : première ligne = fond, dernière ligne = devant. */
function stacks(rng: Rng, rows: number, cols: number, min: number, max: number) {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => rng.int(min, max)));
}
const plan = (h: readonly (readonly number[])[]): Figure => ({
  kind: 'table',
  header: false,
  rows: h.map((row) => row.map(String)),
});
const total = (h: readonly (readonly number[])[]) => h.flat().reduce((a, b) => a + b, 0);
const front = (h: readonly (readonly number[])[]) =>
  (h[0] ?? []).map((_, c) => Math.max(...h.map((row) => row[c] ?? 0)));
const PLAN = 'Chaque case dit combien de cubes sont empilés.';

const empilements = notion(
  'm5-empilements',
  'Empilements de cubes',
  'Dénombrer des cubes dans des empilements. Reconnaitre des vues (de dessus, dessous…) d’empilements de cubes',
  [
    'Vu de dessus, chaque pile occupe une seule case, quelle que soit sa hauteur.',
    'Vue de face, on voit dans chaque colonne la pile la plus haute.',
  ],
  sens(
    'savais-tu',
    'Les tableaux d’Escher jouent avec notre façon de voir l’espace et les volumes.',
    'Tableaux d’Escher pour jouer sur la perception de l’espace et des volumes',
  ),
  (rng, level) => {
    if (level === 1) {
      const h = stacks(rng, 2, 2, 1, 3);
      const t = total(h);
      return {
        prompt: `${PLAN} Choisis le nombre total de cubes.`,
        figure: plan(h),
        ...choice(rng, String(t), [
          { label: String(t === 4 ? 6 : 4), why: 'Les piles ne sont pas des cubes : additionne leurs hauteurs.' },
          { label: String(t + 1), why: 'Additionne exactement les quatre nombres.' },
        ]),
        hint: 'Chaque case compte pour son nombre de cubes.',
        steps: [
          'Regarde le nombre écrit dans chaque case.',
          `Additionne : ${h.flat().join(' + ')} = ${t}.`,
          `Choisis **${t}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const h = stacks(rng, 3, 3, 0, 3);
      const seen = h.flat().filter((x) => x > 0).length;
      const t = total(h);
      return {
        prompt: `${PLAN} Un 0 est une case vide. Combien de carrés voit-on de dessus ?`,
        figure: plan(h),
        ...choice(
          rng,
          String(seen),
          [
            ...[
              { label: String(t), why: 'C’est le nombre de cubes : de dessus, une pile ne montre qu’un carré.' },
              { label: '9', why: 'Une case vide ne montre aucun carré.' },
              { label: String(seen + 1), why: 'Recompte seulement les cases qui contiennent des cubes.' },
              { label: String(Math.abs(seen - 2)), why: 'Recompte toutes les piles, même les petites.' },
            ].filter((o) => o.label !== String(seen)),
          ].slice(0, 3),
        ),
        hint: 'Imagine que tu regardes les piles depuis le plafond.',
        steps: [
          'Regarde les cases qui ne contiennent pas 0.',
          'Compte une seule fois chaque pile, même haute.',
          `Choisis **${seen}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const h = stacks(rng, 3, 3, 0, 4);
      const t = total(h);
      return {
        prompt: `${PLAN} Calcule le nombre total de cubes.`,
        figure: plan(h),
        answer: num(t),
        traps: traps(r(t), [
          [h.flat().filter((x) => x > 0).length, 'Tu as compté les piles, pas tous les cubes.'],
          [front(h).reduce((a, b) => a + b, 0), 'Tu n’as gardé que la plus haute pile de chaque colonne.'],
        ]),
        hint: 'Additionne ligne par ligne.',
        steps: [
          `Additionne chaque ligne : ${h.map((row) => row.reduce((a, b) => a + b, 0)).join(', ')}.`,
          'Ajoute ensuite les trois résultats.',
          `Écris **${t}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const h = stacks(rng, 3, 3, 1, 4);
    const f = front(h);
    if (level === 4) {
      const label = (xs: readonly number[]) => xs.join(' ; ');
      const good = label(f);
      const wrong = [
        { label: label(h[2] ?? []), why: 'Tu n’as regardé que la ligne de devant : une pile plus haute dépasse.' },
        { label: label(h.map((row) => Math.max(...row))), why: 'C’est ce qu’on voit de côté, pas de face.' },
        {
          label: label([0, 1, 2].map((c) => h.reduce((a, row) => a + (row[c] ?? 0), 0))),
          why: 'Les piles se cachent : leurs hauteurs ne s’ajoutent pas.',
        },
        {
          label: label(f.map((x, i) => (i === 0 ? x + 1 : x))),
          why: 'Aucune pile de la colonne de gauche n’est si haute.',
        },
      ].filter((o) => o.label !== good);
      return {
        prompt: `${PLAN} La ligne du bas est devant. Choisis les hauteurs vues de face, de gauche à droite.`,
        figure: plan(h),
        ...choice(rng, good, wrong.slice(0, 3)),
        hint: 'Depuis l’avant, les piles d’une même colonne se cachent.',
        steps: [
          'Regarde une colonne, de la ligne du fond à celle de devant.',
          'Garde la plus grande hauteur de cette colonne.',
          `Écris les trois hauteurs : **${good}**.`,
        ],
        targetSeconds: 55,
      };
    }
    const max = Math.max(...h.flat());
    const missing = 9 * max - total(h);
    if (missing === 0) return empilements.generate(rng, level);
    return {
      prompt: `${PLAN} Combien de cubes ajouter pour obtenir un pavé droit de même base, haut comme la plus haute pile ?`,
      figure: plan(h),
      answer: num(missing),
      traps: traps(r(missing), [
        [9 * max, 'C’est le total du pavé : enlève les cubes déjà posés.'],
        [total(h), 'C’est le nombre de cubes déjà posés.'],
      ]),
      hint: 'Calcule d’abord combien de cubes contient le pavé terminé.',
      steps: [
        `Calcule le pavé terminé : 9 piles de ${max}, soit ${9 * max} cubes.`,
        `Compte les cubes déjà posés : ${total(h)}.`,
        `Soustrais : ${9 * max} − ${total(h)} = **${missing}**.`,
      ],
      targetSeconds: 75,
    };
  },
);

/* ——— Perspective cavalière et patrons ——— */

const BASES = [
  { name: 'un triangle', n: 3 },
  { name: 'un quadrilatère', n: 4 },
  { name: 'un pentagone', n: 5 },
  { name: 'un hexagone', n: 6 },
  { name: 'un heptagone (7 côtés)', n: 7 },
  { name: 'un octogone (8 côtés)', n: 8 },
] as const;

const patrons = notion(
  'm5-patrons-solides',
  'Du solide au patron',
  'Savoir mettre en relation une représentation en perspective cavalière et un patron d’un pavé, d’un prisme droit ou d’un cylindre de révolution',
  [
    'Un **patron** est la surface du solide dépliée à plat, en un seul morceau.',
    'Prisme droit : deux bases et un rectangle par côté de la base.',
    'Cylindre : deux disques et un rectangle long comme le tour du disque.',
  ],
  sens(
    'savais-tu',
    'En géométrie, il existe des solides célèbres : les solides de Platon.',
    'Solides de Platon, formule d’Euler',
  ),
  (rng, level) => {
    if (level === 1) {
      const solid = rng.pick(['pave', 'cylindre', 'prisme'] as const);
      const [a, b, c] = [rng.int(2, 9), rng.int(2, 9), rng.int(2, 9)];
      const parts = {
        pave: '6 rectangles',
        cylindre: '2 disques et 1 rectangle',
        prisme: '2 triangles et 3 rectangles',
      };
      const labels = solid === 'cylindre' ? [`${a} cm`, `${b} cm`] : [`${a} cm`, `${b} cm`, `${c} cm`];
      return {
        prompt: 'Observe le solide. Choisis les pièces de son patron.',
        figure: { kind: 'solid', solid, labels },
        ...choice(
          rng,
          parts[solid],
          Object.values(parts)
            .filter((p) => p !== parts[solid])
            .map((label) => ({ label, why: 'Ces pièces sont celles d’un autre solide.' })),
        ),
        hint: 'Compte les faces, même celles en pointillés.',
        steps: [
          'Regarde les deux faces qui se font face.',
          'Compte ensuite le reste de la surface, faces cachées comprises.',
          `Choisis **${parts[solid]}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const base = rng.pick(BASES);
      const askRect = rng.next() < 0.5;
      const good = askRect ? base.n : base.n + 2;
      return {
        prompt: `La base d’un prisme droit est ${base.name}. Combien ${askRect ? 'de rectangles autour des bases' : 'de faces en tout'} compte son patron ?`,
        ...choice(
          rng,
          String(good),
          [good + 1, good - 1, askRect ? good + 2 : good - 2].map((v) => ({
            label: String(v),
            why: askRect
              ? 'Compte un seul rectangle par côté de la base, sans compter les bases.'
              : 'Compte un rectangle par côté de la base, plus les deux bases.',
          })),
        ),
        hint: 'Chaque côté de la base porte une face.',
        steps: [
          `Compte les côtés de la base : il y en a ${base.n}.`,
          askRect ? 'Associe un rectangle à chaque côté.' : `Ajoute les 2 bases aux ${base.n} rectangles.`,
          `Choisis **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    const radius = rng.int(2, 9);
    const height = rng.int(4, 15);
    if (level === 3) {
      const len = dec(628 * radius, 2);
      return {
        prompt: `Voici un cylindre. Calcule la longueur du côté du rectangle qui s’enroule autour du disque (en cm, π ≈ 3,14).`,
        figure: { kind: 'solid', solid: 'cylindre', labels: [`${radius} cm`, `${height} cm`] },
        answer: num(len, 'cm'),
        traps: traps(len, [
          [dec(314 * radius, 2), 'Le tour du disque vaut 2 × π × rayon : le 2 est oublié.'],
          [r(height), 'La hauteur est l’autre côté du rectangle.'],
        ]),
        hint: 'Ce côté fait exactement le tour du disque.',
        steps: [
          'Repère le rayon sur la figure.',
          `Calcule le tour du disque : 2 × 3,14 × ${radius}.`,
          `Écris **${fmt(len)} cm**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 4) {
      const [a, b, c] = rng.pick([
        [3, 4, 5],
        [6, 8, 10],
        [5, 12, 13],
        [9, 12, 15],
        [8, 15, 17],
        [12, 16, 20],
      ] as const);
      const sum = a + b + c;
      return {
        prompt: `La base de ce prisme a des côtés de ${a}, ${b} et ${c} cm. Dans son patron, les 3 rectangles sont collés par leurs côtés de ${height} cm. Calcule la longueur totale de la bande (en cm).`,
        figure: { kind: 'solid', solid: 'prisme', labels: [`${a} cm`, `${b} cm`, `${height} cm`] },
        answer: num(sum, 'cm'),
        traps: traps(r(sum), [
          [height * 3, 'La bande s’allonge avec les côtés de la base, pas avec la hauteur.'],
          [a + b, 'La base a trois côtés : le troisième est oublié.'],
        ]),
        hint: 'Chaque rectangle a pour largeur un côté de la base.',
        steps: [
          'Repère les trois côtés de la base.',
          `Ajoute leurs longueurs : ${a} + ${b} + ${c}.`,
          `Écris **${sum} cm**.`,
        ],
        targetSeconds: 55,
      };
    }
    const len = dec(628 * radius, 2);
    return {
      prompt: `Le patron d’un cylindre a un rectangle de ${fmt(len)} cm sur ${height} cm. Le côté de ${fmt(len)} cm entoure les disques. Calcule le rayon (en cm, π ≈ 3,14).`,
      answer: num(radius, 'cm'),
      traps: traps(r(radius), [
        [2 * radius, 'Tu as trouvé le diamètre : le rayon en est la moitié.'],
        [dec(314 * radius, 2), 'Divise par 2 × π, soit 6,28, et non par 2 seulement.'],
      ]),
      hint: 'Le grand côté vaut 2 × π × rayon.',
      steps: [
        `Écris le lien : 2 × 3,14 × rayon = ${fmt(len)}.`,
        `Calcule 2 × 3,14 = 6,28.`,
        `Divise : ${fmt(len)} ÷ 6,28 = **${radius}**.`,
      ],
      targetSeconds: 70,
    };
  },
);

/* ——— Triangles codés ——— */

type Pt = { x: number; y: number };
/** Sommets tournés d'un angle quelconque : la nature ne dépend pas de la position. */
function turned(rng: Rng, names: readonly string[], points: readonly Pt[]) {
  const a = (rng.int(0, 23) * Math.PI) / 12;
  return points.map((p, i) => ({
    name: names[i] ?? '',
    x: Math.round((p.x * Math.cos(a) - p.y * Math.sin(a)) * 100) / 100,
    y: Math.round((p.x * Math.sin(a) + p.y * Math.cos(a)) * 100) / 100,
  }));
}
const LETTERS = [
  ['A', 'B', 'C'],
  ['D', 'E', 'F'],
  ['K', 'L', 'M'],
  ['R', 'S', 'T'],
] as const;

const SHAPES = {
  isocele: {
    pts: [
      { x: 0, y: 7 },
      { x: -3, y: 0 },
      { x: 3, y: 0 },
    ],
    ticks: [2, 0, 2],
    right: [] as number[],
  },
  equilateral: {
    pts: [
      { x: 0, y: 5.2 },
      { x: -3, y: 0 },
      { x: 3, y: 0 },
    ],
    ticks: [2, 2, 2],
    right: [],
  },
  rectangle: {
    pts: [
      { x: 0, y: 0 },
      { x: 7, y: 0 },
      { x: 0, y: 4 },
    ],
    ticks: [0, 0, 0],
    right: [0],
  },
  rectIso: {
    pts: [
      { x: 0, y: 0 },
      { x: 5, y: 0 },
      { x: 0, y: 5 },
    ],
    ticks: [2, 0, 2],
    right: [0],
  },
  quelconque: {
    pts: [
      { x: 0, y: 0 },
      { x: 8, y: 0 },
      { x: 2, y: 4 },
    ],
    ticks: [0, 0, 0],
    right: [],
  },
} as const;
const NATURE = {
  isocele: 'isocèle (non équilatéral, sans angle droit)',
  equilateral: 'équilatéral',
  rectangle: 'rectangle (sans côtés égaux codés)',
  rectIso: 'rectangle et isocèle',
  quelconque: 'sans particularité codée',
} as const;

function coded(rng: Rng, shape: keyof typeof SHAPES, extra: Partial<Extract<Figure, { kind: 'polygon' }>> = {}) {
  const names = rng.pick(LETTERS);
  const s = SHAPES[shape];
  return {
    names,
    figure: {
      kind: 'polygon' as const,
      vertices: turned(rng, names, s.pts),
      ticks: s.ticks,
      rightAngles: s.right,
      ...extra,
    },
  };
}

/** Niveau 5 : un angle déduit du codage et de la somme des angles. */
function angleFromCoding(rng: Rng) {
  const shape = rng.pick(['isocele', 'rectIso', 'equilateral'] as const);
  const top = rng.int(10, 28) * 2;
  const angle = shape === 'isocele' ? (180 - top) / 2 : shape === 'rectIso' ? 45 : 60;
  const { names, figure } = coded(rng, shape, shape === 'isocele' ? { angleLabels: [`${top}°`, '?', null] } : {});
  return {
    prompt: `Utilise le codage. Calcule la mesure de l’angle en ${names[1]} du triangle ${names.join('')} (en degrés).`,
    figure,
    answer: num(angle),
    traps: traps(r(angle), [
      [180 - (shape === 'isocele' ? top : shape === 'rectIso' ? 90 : 60), 'Il reste deux angles égaux : partage.'],
      [shape === 'isocele' ? top : 90, 'Cet angle n’est pas égal à celui que tu cherches.'],
    ]),
    hint: 'La somme des trois angles vaut 180°, et le codage montre des angles égaux.',
    steps: [
      shape === 'equilateral'
        ? 'Repère les trois côtés égaux : les trois angles sont alors égaux.'
        : 'Repère les côtés égaux : les angles en face de ces côtés sont égaux.',
      shape === 'equilateral'
        ? 'Divise 180 par 3, car les trois angles sont égaux.'
        : `Calcule 180 − ${shape === 'isocele' ? top : 90}, puis divise par 2.`,
      `Écris **${angle}**.`,
    ],
    targetSeconds: 60,
  };
}

const trianglesCodes = notion(
  'm5-triangles-codes',
  'Lire le codage d’un triangle',
  'Reconnaitre un triangle isocèle, équilatéral ou rectangle à partir d’un schéma codé',
  [
    'Le **codage** donne les informations sûres : mêmes petits traits, mêmes longueurs.',
    'Un petit carré dans un coin signale un **angle droit**. Ne te fie pas à l’aspect du dessin.',
  ],
  sens(
    'histoire',
    'La géométrie permet de construire des ogives, les arcs pointus de l’art gothique.',
    'Construction d’ogives en lien avec l’art gothique',
  ),
  (rng, level) => {
    if (level <= 2) {
      const keys =
        level === 1
          ? (['isocele', 'equilateral', 'rectangle'] as const)
          : (['isocele', 'equilateral', 'rectangle', 'rectIso'] as const);
      const shape = rng.pick(keys);
      const { names, figure } = coded(rng, shape);
      return {
        prompt:
          level === 1
            ? `Observe le codage. Choisis la description du triangle ${names.join('')}.`
            : `Compare traits et angles, puis choisis la description la plus précise de ${names.join('')}.`,
        figure,
        ...choice(
          rng,
          NATURE[shape],
          keys
            .filter((k) => k !== shape)
            .map((k) => ({ label: NATURE[k], why: 'Compare avec les traits et le petit carré.' })),
        ),
        hint: 'Compte les côtés qui portent les mêmes traits, puis cherche un petit carré.',
        steps: [
          'Regarde les petits traits : ils indiquent les côtés de même longueur.',
          'Cherche un petit carré dans un coin.',
          `Choisis : **${NATURE[shape]}**.`,
        ],
        targetSeconds: level === 1 ? 20 : 30,
      };
    }
    if (level === 3) {
      const shape = rng.pick(['isocele', 'rectangle', 'rectIso'] as const);
      const { names, figure } = coded(rng, shape);
      // Les lettres tournent : le sommet cherché n'est pas toujours la première.
      const shift = rng.int(0, 2);
      const [apex = '', second = '', third = ''] = names.map((_, i) => names[(i + shift) % 3]);
      const vertices = figure.vertices.map((v, i) => ({ ...v, name: [apex, second, third][i] ?? v.name }));
      const right = shape !== 'isocele';
      return {
        prompt: right
          ? `Écris la lettre du sommet de l’angle droit du triangle ${names.join('')}.`
          : `Écris la lettre du sommet commun aux deux côtés de même longueur.`,
        figure: { ...figure, vertices },
        answer: { kind: 'text', accepted: [apex] },
        traps: [
          { text: second, why: 'Regarde les deux côtés qui partent de ce sommet : le codage ne le désigne pas.' },
          { text: third, why: 'Regarde les deux côtés qui partent de ce sommet : le codage ne le désigne pas.' },
        ],
        hint: right ? 'Cherche le petit carré.' : 'Suis les deux côtés qui portent des traits.',
        steps: [
          right ? 'Cherche le petit carré dans la figure.' : 'Repère les deux côtés qui portent les mêmes traits.',
          right ? 'Lis la lettre placée à ce coin.' : 'Cherche le point où ces deux côtés se rejoignent.',
          `Écris **${apex}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      const shape = rng.pick(['isocele', 'equilateral'] as const);
      const side = rng.int(5, 15);
      const drawn = rng.int(3, side + 2);
      const base = shape === 'isocele' ? (drawn === side ? side + 3 : drawn) : side;
      const { names, figure } = coded(rng, shape, {
        sideLabels: shape === 'isocele' ? [`${side} cm`, `${base} cm`, null] : [`${side} cm`, null, null],
      });
      const p = 2 * side + base;
      return {
        prompt: `Utilise le codage pour calculer le périmètre du triangle ${names.join('')} (en cm).`,
        figure,
        answer: num(p, 'cm'),
        traps: traps(r(p), [
          [shape === 'isocele' ? side + base : side, 'Les côtés sans longueur écrite comptent aussi.'],
          [side * base, 'Le périmètre est une somme de longueurs.'],
        ]),
        hint: 'Les traits identiques donnent les longueurs qui manquent.',
        steps: [
          'Trouve les longueurs manquantes grâce aux traits identiques.',
          shape === 'isocele' ? `Ajoute : ${side} + ${side} + ${base}.` : `Ajoute : ${side} + ${side} + ${side}.`,
          `Écris **${p} cm**.`,
        ],
        targetSeconds: 45,
      };
    }
    return angleFromCoding(rng);
  },
);

/* ——— Reconnaître des polygones ——— */

const POLY: Readonly<Record<number, string>> = {
  3: 'un triangle',
  4: 'un quadrilatère',
  5: 'un pentagone',
  6: 'un hexagone',
};
const ring = (n: number) =>
  Array.from({ length: n }, (_, i) => ({
    x: 5 * Math.cos((2 * Math.PI * i) / n),
    y: 5 * Math.sin((2 * Math.PI * i) / n),
  }));
const ABC = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

const QUADS = {
  carre: {
    label: 'un carré',
    pts: [
      [0, 0],
      [5, 0],
      [5, 5],
      [0, 5],
    ],
    ticks: [1, 1, 1, 1],
    right: [0, 1, 2, 3],
  },
  rectangle: {
    label: 'un rectangle',
    pts: [
      [0, 0],
      [8, 0],
      [8, 4],
      [0, 4],
    ],
    ticks: [1, 2, 1, 2],
    right: [0, 1, 2, 3],
  },
  losange: {
    label: 'un losange',
    pts: [
      [0, 0],
      [5, 0],
      [8, 4],
      [3, 4],
    ],
    ticks: [1, 1, 1, 1],
    right: [],
  },
  parallelogramme: {
    label: 'un parallélogramme',
    pts: [
      [0, 0],
      [8, 0],
      [10, 4],
      [2, 4],
    ],
    ticks: [1, 2, 1, 2],
    right: [],
  },
} as const;
type Quad = keyof typeof QUADS;
const WHY: Readonly<Record<Quad, string>> = {
  carre: 'quatre côtés égaux et quatre angles droits',
  rectangle: 'quatre angles droits',
  losange: 'quatre côtés égaux',
  parallelogramme: 'côtés opposés égaux deux à deux',
};

/** Un nom peut être vrai sans être le plus précis (un carré est aussi un rectangle). */
function whyNotName(said: Quad, real: Quad): string {
  const lessPrecise = real === 'carre' || (said === 'parallelogramme' && real !== 'parallelogramme');
  return lessPrecise
    ? 'C’est vrai, mais le codage permet un nom plus précis.'
    : `Ce nom demande ${WHY[said]} : le codage ne le montre pas.`;
}

function quadFigure(rng: Rng, kind: Quad): Figure {
  const q = QUADS[kind];
  return {
    kind: 'polygon',
    vertices: turned(
      rng,
      ABC,
      q.pts.map(([x, y]) => ({ x, y })),
    ),
    ticks: q.ticks,
    rightAngles: q.right,
  };
}

const polygones = notion(
  'm5-reconnaitre-polygones',
  'Reconnaître les polygones',
  'Reconnaitre en justifiant un quadrilatère, un parallélogramme, un rectangle, un losange, un carré, un trapèze, un pentagone, un hexagone dans des figures complexes. Exploiter le codage d’une figure pour identifier des parallélogrammes particuliers',
  [
    'Compte les côtés : 4 font un quadrilatère, 5 un **pentagone**, 6 un **hexagone**.',
    'Pour un quadrilatère, lis le codage : côtés égaux et angles droits justifient son nom.',
  ],
  sens(
    'savais-tu',
    'Flocons et alvéoles d’abeilles sont des formes de la nature que la géométrie étudie.',
    'Lien avec les formes vues dans la nature : flocon, alvéoles d’abeilles, fleurs',
  ),
  (rng, level) => {
    if (level === 1) {
      const n = rng.pick([4, 5, 6]);
      return {
        prompt: 'Compte les côtés, puis choisis le nom de cette figure.',
        figure: { kind: 'polygon', vertices: turned(rng, ABC, ring(n)) },
        ...choice(
          rng,
          POLY[n] ?? '',
          [4, 5, 6]
            .filter((m) => m !== n)
            .map((m) => ({ label: POLY[m] ?? '', why: `Cette figure aurait ${m} côtés.` })),
        ),
        hint: 'Autant de sommets que de côtés.',
        steps: [
          'Pose ton doigt sur un sommet et fais le tour.',
          `Compte les côtés : il y en a ${n}.`,
          `Choisis **${POLY[n]}**.`,
        ],
        targetSeconds: 15,
      };
    }
    const kind = rng.pick(Object.keys(QUADS) as Quad[]);
    const q = QUADS[kind];
    if (level === 2) {
      return {
        prompt: 'Lis le codage. Choisis le nom le plus précis de ce quadrilatère.',
        figure: quadFigure(rng, kind),
        ...choice(
          rng,
          q.label,
          (Object.keys(QUADS) as Quad[])
            .filter((k) => k !== kind)
            .map((k) => ({ label: QUADS[k].label, why: whyNotName(k, kind) })),
        ),
        hint: 'Regarde les petits traits, puis les petits carrés.',
        steps: [
          'Compare les traits : ils indiquent les côtés égaux.',
          'Cherche les petits carrés des angles droits.',
          `Retiens ${WHY[kind]} : c’est **${q.label}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const bare = q.label.replace(/^un /, '');
      return {
        prompt: 'Écris le nom le plus précis de ce quadrilatère, d’après son codage.',
        figure: quadFigure(rng, kind),
        answer: { kind: 'text', accepted: [bare, q.label] },
        traps: [
          { text: 'quadrilatère', why: 'C’est vrai mais peu précis : utilise le codage.' },
          { text: 'trapèze', why: 'Le codage permet un nom plus précis.' },
        ],
        hint: 'Quels côtés sont égaux ? Y a-t-il des angles droits ?',
        steps: [
          'Regarde les traits et les petits carrés.',
          `Retiens ce que montre le codage : ${WHY[kind]}.`,
          `Écris **${bare}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      const just = (k: Quad) => `${QUADS[k].label} : ${WHY[k]}`;
      return {
        prompt: 'Choisis le nom le plus précis, avec sa justification.',
        figure: quadFigure(rng, kind),
        ...choice(
          rng,
          just(kind),
          (Object.keys(QUADS) as Quad[])
            .filter((k) => k !== kind)
            .map((k) => ({ label: just(k), why: whyNotName(k, kind) })),
        ),
        hint: 'La justification doit se lire sur la figure.',
        steps: [
          'Lis chaque justification et vérifie-la sur le dessin.',
          'Écarte celles qui annoncent un codage absent.',
          `Choisis **${just(kind)}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const [n, j] = rng.pick([
      [5, 2],
      [6, 2],
      [6, 3],
      [7, 3],
      [8, 3],
      [8, 4],
      [7, 2],
    ] as const);
    const vertices = turned(rng, ABC, ring(n));
    const [first, second] = [j + 1, n - j + 1];
    const pair = (a: number, b: number) => {
      const [low = '', high = ''] = [a, b].sort((x, y) => x - y).map((m) => POLY[m]);
      return low === high ? `deux ${low.replace(/^un /, '')}s` : `${low} et ${high}`;
    };
    const good = pair(first, second);
    const wrong = (
      [
        [first - 1, second - 1],
        [first + 1, second],
        [first, second + 1],
        [first + 1, second + 1],
        [first, second - 1],
        [first - 1, second],
      ] as const
    )
      .filter(([a, b]) => POLY[a] && POLY[b])
      .map(([a, b]) => pair(a, b))
      .filter((v, i, all) => v !== good && all.indexOf(v) === i)
      .slice(0, 3);
    return {
      prompt: `Le segment en pointillés coupe la figure en deux polygones. Choisis leurs noms.`,
      figure: {
        kind: 'polygon',
        vertices,
        extra: [{ from: vertices[0] ?? { x: 0, y: 0 }, to: vertices[j] ?? { x: 0, y: 0 } }],
      },
      ...choice(
        rng,
        good,
        wrong.map((label) => ({
          label,
          why: 'Recompte chaque morceau : le segment en pointillés est un côté des deux.',
        })),
      ),
      hint: 'Compte les côtés de chaque morceau, sans oublier le segment ajouté.',
      steps: [
        'Regarde un seul des deux morceaux.',
        `Compte ses côtés, pointillés compris.`,
        `Compte l’autre morceau : tu dois trouver ${first} et ${second} côtés.`,
        `Choisis les noms : **${good}**.`,
      ],
      targetSeconds: 60,
    };
  },
);

/* ——— Angles : bissectrice et équerre ——— */

const SQUARE_SETS = ['30°, 60° et 90°', '45°, 45° et 90°'] as const;

/** Niveau 5 : décider si une demi-droite intérieure est la bissectrice, en comparant les deux angles. */
function isItBisector(rng: Rng, names: string, ray: string, half: number) {
  const [p = 'A', o = 'O', q = 'B'] = names;
  const total = 2 * half;
  const equal = rng.next() < 0.5;
  const first = equal ? half : half + rng.pick([-4, -2, 3, 5]);
  const good = equal
    ? `Oui : ${first}° et ${total - first}° sont égaux.`
    : `Non : ${first}° et ${total - first}° sont différents.`;
  return {
    prompt: `L’angle ${names} mesure ${total}°. La demi-droite [${o}${ray}) est à l’intérieur. L’angle ${p}${o}${ray} mesure ${first}°. Est-ce la bissectrice ?`,
    ...choice(rng, good, [
      {
        label: equal ? `Non : ${first}° n’est pas égal à ${total}°.` : `Oui : elle est à l’intérieur de l’angle.`,
        why: 'Il faut comparer les deux angles formés entre eux.',
      },
      {
        label: `Oui : ${first}° + ${total - first}° = ${total}°.`,
        why: 'Cette somme est vraie pour toute demi-droite intérieure.',
      },
    ]),
    hint: `Calcule d’abord l’angle ${ray}${o}${q}.`,
    steps: [
      `Calcule l’autre angle : ${total} − ${first} = ${total - first}°.`,
      `Compare ${first}° et ${total - first}°.`,
      `Conclus : **${good}**`,
    ],
    targetSeconds: 55,
  };
}

const bissectrice = notion(
  'm5-bissectrice-equerre',
  'Bissectrice et angles repères',
  'Reconnaitre une bissectrice. Connaitre les mesures des angles de l’équerre dont dispose l’élève (30° 60° 90° ou 45° 45° 90°)',
  [
    'La **bissectrice** d’un angle le partage en deux angles de même mesure.',
    'Un angle droit mesure 90°, un angle plat 180°.',
    'Une équerre a les angles 30°, 60°, 90° ou 45°, 45°, 90°.',
  ],
  sens(
    'usage',
    'La géométrie t’entraîne à raisonner et à t’initier à la preuve.',
    'amener les élèves à mener des raisonnements et à s’initier à la preuve',
  ),
  (rng, level) => {
    const names = rng.pick(['AOB', 'COD', 'EOF', 'MON', 'ROS', 'XOY']);
    const o = names[1] ?? 'O';
    const p = names[0] ?? 'A';
    const ray = rng.pick(['I', 'K', 'T', 'Z']);
    if (level === 1) {
      const kind = rng.pick([
        { n: 'droit', v: 90 },
        { n: 'plat', v: 180 },
        { n: 'plein', v: 360 },
      ]);
      return {
        prompt: `L’angle ${names} est un angle ${kind.n}. Choisis sa mesure.`,
        ...choice(
          rng,
          `${kind.v}°`,
          [90, 180, 360]
            .filter((v) => v !== kind.v)
            .map((v) => ({ label: `${v}°`, why: 'C’est la mesure d’un autre angle repère.' })),
        ),
        hint: 'Pense à un coin de feuille, puis à une ligne droite.',
        steps: [
          'Imagine l’ouverture de cet angle.',
          'Compare avec le coin d’une feuille, qui mesure 90°.',
          `Choisis **${kind.v}°**.`,
        ],
        targetSeconds: 15,
      };
    }
    if (level === 2) {
      const set = rng.pick([0, 1] as const);
      const shown = rng.pick(set === 0 ? [30, 60] : [45]);
      const good = set === 0 ? 90 - shown : 45;
      return {
        prompt: `L’équerre ${names} a un angle de 90° et un angle de ${shown}°. Choisis la mesure du troisième angle.`,
        ...choice(
          rng,
          `${good}°`,
          [30, 45, 60, 90, 180 - shown]
            .filter((v) => v !== good)
            .slice(0, 4)
            .filter((v, i, all) => all.indexOf(v) === i)
            .slice(0, 3)
            .map((v) => ({ label: `${v}°`, why: 'Avec cette valeur, la somme des angles ne fait pas 180°.' })),
        ),
        hint: 'Il existe deux modèles d’équerre.',
        steps: [
          'Rappelle-toi les deux équerres : ' + SQUARE_SETS.join(' ou ') + '.',
          `Repère celle qui contient ${shown}°.`,
          `Choisis **${good}°**.`,
        ],
        targetSeconds: 25,
      };
    }
    const half = rng.int(12, 85);
    if (level === 3) {
      return {
        prompt: `[${o}${ray}) est la bissectrice de l’angle ${names}, qui mesure ${2 * half}°. Calcule l’angle ${p}${o}${ray} (en degrés).`,
        answer: num(half),
        traps: traps(r(half), [
          [2 * half, 'La bissectrice partage l’angle en deux.'],
          [180 - 2 * half, 'Ne soustrais pas de 180° : partage l’angle donné en deux.'],
        ]),
        hint: 'Que fait une bissectrice à son angle ?',
        steps: ['Repère l’angle partagé.', `Divise sa mesure par 2 : ${2 * half} ÷ 2.`, `Écris **${half}**.`],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      return {
        prompt: `[${o}${ray}) est la bissectrice de l’angle ${names}. L’angle ${p}${o}${ray} mesure ${half}°. Calcule l’angle supplémentaire de ${names} (en degrés).`,
        answer: num(180 - 2 * half),
        traps: traps(r(180 - 2 * half), [
          [180 - half, `Il faut d’abord trouver tout l’angle ${names}.`],
          [2 * half, `C’est l’angle ${names} : cherche son supplémentaire.`],
        ]),
        hint: 'Deux angles supplémentaires font ensemble un angle plat.',
        steps: [
          `Multiplie la moitié par 2 : ${names} mesure ${2 * half}°.`,
          `Soustrais de 180 : 180 − ${2 * half}.`,
          `Écris **${180 - 2 * half}**.`,
        ],
        targetSeconds: 45,
      };
    }
    return isItBisector(rng, names, ray, half);
  },
);

export const GEOMETRIE_AUDIT = { empilements, patrons, trianglesCodes, polygones, bissectrice };
