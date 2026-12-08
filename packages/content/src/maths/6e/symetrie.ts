import { choice, num, traps } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { Figure } from '../../types.ts';
import { r } from '../../rational.ts';
import { bossOf, NAMES } from '../kit.ts';
import { S, C, cinqNiveaux, qcm } from './commun.ts';

// ——— Symétrie axiale ———

type Pt = { readonly x: number; readonly y: number };
const GRID = 5;
const inGrid = (p: Pt) => Math.abs(p.x) <= GRID && Math.abs(p.y) <= GRID;
const carreaux = (n: number) => `${n} carreau${n > 1 ? 'x' : ''}`;

/** Droite verticale ou horizontale, point A, son symétrique et les erreurs typiques. */
function tirage(rng: Rng, vertical: boolean, dMax: number) {
  const c = rng.int(-1, 1);
  const d = rng.int(2, dMax);
  const s = rng.pick([-1, 1]);
  const t = rng.pick([-4, -3, -2, 2, 3, 4]);
  /** (position par rapport à la droite, position le long de la droite) → point. */
  const at = (u: number, v: number): Pt => (vertical ? { x: u, y: v } : { x: v, y: u });
  return {
    d,
    a: at(c - s * d, t),
    image: at(c + s * d, t),
    trop: at(c + s * (d + 1), t),
    demiTour: at(c + s * d, -t),
    memeCote: at(c - s * d, -t),
    axis: vertical ? { x1: c, y1: -GRID, x2: c, y2: GRID } : { x1: -GRID, y1: c, x2: GRID, y2: c },
  };
}

const quadrillage = (
  points: Extract<Figure, { kind: 'grid' }>['points'],
  axis: NonNullable<Extract<Figure, { kind: 'grid' }>['axis']>,
  pick = false,
): Figure => ({
  kind: 'grid',
  xMin: -GRID,
  xMax: GRID,
  yMin: -GRID,
  yMax: GRID,
  axes: false,
  points,
  axis,
  ...(pick ? { pick } : {}),
});

const piegesPoints = (image: Pt, list: readonly (readonly [Pt, string])[]) =>
  list
    .filter(
      ([p], i) =>
        inGrid(p) && !(p.x === image.x && p.y === image.y) && list.findIndex(([q]) => q.x === p.x && q.y === p.y) === i,
    )
    .map(([point, why]) => ({ point: { x: point.x, y: point.y }, why }));

const symetriquePoint = cinqNiveaux(
  S(
    'm6-symetrique-point',
    'Construire le symétrique d’un point',
    'Connaître la définition du symétrique d’un point par rapport à une droite',
    [
      'A′ est le **symétrique** de A par rapport à la droite d si d est la **médiatrice** de [AA′].',
      'Pars de A, va vers d à angle droit, puis continue d’autant.',
      'Exemple : A à 3 cm de d donne A′ à 3 cm, de l’autre côté.',
    ],
    (rng, level) => {
      if (level <= 2) {
        const g = tirage(rng, level === 1 || rng.int(0, 1) === 1, 3);
        const names = rng.shuffle(level === 1 ? ['B', 'C', 'D'] : ['B', 'C', 'D', 'E']);
        const spots: readonly (readonly [Pt, string])[] = [
          [g.image, ''],
          [g.trop, 'Ce point est trop loin : compte la même distance des deux côtés.'],
          [g.demiTour, 'Ce point n’est pas en face de A : traverse la droite à angle droit.'],
          [g.memeCote, 'Ce point reste du même côté de la droite que A.'],
        ];
        const used = spots.slice(0, names.length);
        const good = `Le point ${names[0]}`;
        return {
          prompt:
            level === 1
              ? 'Choisis le symétrique de A par rapport à la droite tracée en trait épais.'
              : 'Choisis, parmi les quatre points, le symétrique de A par rapport à la droite en trait épais.',
          figure: quadrillage(
            [
              { name: 'A', ...g.a, color: 'accent' },
              ...used
                .map(([p], i) => ({ name: names[i] ?? '', x: p.x, y: p.y, color: 'muted' as const }))
                .sort((p, q) => p.name.localeCompare(q.name)),
            ],
            g.axis,
          ),
          ...qcm(
            rng,
            names.length,
            good,
            used.slice(1).map(([, why], i) => [`Le point ${names[i + 1]}`, why] as const),
          ),
          hint: 'Imagine que tu plies la feuille le long de la droite.',
          steps: [
            `Compte les carreaux de A à la droite : ${g.d}.`,
            `Traverse à angle droit et compte encore ${carreaux(g.d)}.`,
            `Choisis le point où tu arrives : **le point ${names[0]}**.`,
          ],
          targetSeconds: 25,
        };
      }
      if (level === 3) {
        const g = tirage(rng, rng.int(0, 1) === 1, 4);
        return {
          prompt: 'Place A′, le symétrique de A par rapport à la droite tracée en trait épais.',
          figure: quadrillage([{ name: 'A', ...g.a, color: 'accent' }], g.axis, true),
          answer: { kind: 'point', x: g.image.x, y: g.image.y },
          traps: piegesPoints(g.image, [
            [g.demiTour, 'Ce point n’est pas en face de A : traverse la droite à angle droit.'],
            [g.trop, 'Compte la même distance des deux côtés de la droite.'],
            [g.memeCote, 'A′ doit être de l’autre côté de la droite.'],
          ]),
          hint: 'Cherche d’abord le chemin le plus court de A à la droite.',
          steps: [
            `Compte les carreaux de A à la droite : ${g.d}.`,
            `Continue tout droit et compte encore ${carreaux(g.d)}.`,
            'Place A′ sur **le nœud entouré en vert**.',
          ],
          targetSeconds: 25,
        };
      }
      if (level === 4) {
        const k = rng.pick([-1, 1]);
        const c = rng.int(-1, 1);
        let a: Pt;
        let image: Pt;
        let e: number;
        do {
          const x = rng.int(-GRID, GRID);
          e = rng.pick([-4, -2, 2, 4]);
          a = { x, y: k * x + c + e };
          image = { x: x + k * e, y: a.y - e };
        } while (!inGrid(a) || !inGrid(image));
        const n = Math.abs(e) / 2;
        const from = k === 1 ? Math.max(-GRID, -GRID - c) : Math.max(-GRID, c - GRID);
        const to = k === 1 ? Math.min(GRID, GRID - c) : Math.min(GRID, GRID + c);
        return {
          prompt: 'La droite en trait épais est penchée. Place A′, le symétrique de A par rapport à cette droite.',
          figure: quadrillage(
            [{ name: 'A', ...a, color: 'accent' }],
            { x1: from, y1: k * from + c, x2: to, y2: k * to + c },
            true,
          ),
          answer: { kind: 'point', ...image },
          traps: piegesPoints(image, [
            [{ x: a.x + (k * e) / 2, y: a.y - e / 2 }, 'Ce point est sur la droite : continue de l’autre côté.'],
            [{ x: a.x, y: a.y - 2 * e }, 'Tu es descendu ou monté tout droit : le chemin doit être à angle droit.'],
            [{ x: a.x + 2 * k * e, y: a.y }, 'Tu es allé à l’horizontale : le chemin doit être à angle droit.'],
            [{ x: -a.x, y: a.y }, 'Tu as plié le long d’une droite verticale : suis la droite penchée.'],
            [{ x: a.x, y: -a.y }, 'Tu as plié le long d’une droite horizontale : suis la droite penchée.'],
          ]),
          hint: 'Le chemin de A à la droite suit les diagonales des carreaux.',
          steps: [
            'Pars de A vers la droite, en suivant les diagonales des carreaux.',
            `Compte les diagonales traversées jusqu’à la droite : ${n}.`,
            `Continue d’autant, soit ${n} de plus.`,
            'Place A′ sur **le nœud entouré en vert**.',
          ],
          targetSeconds: 45,
        };
      }
      const h = rng.int(3, 12);
      const m = h + rng.int(2, 9);
      const res = 2 * m + 2 * h;
      const scene = rng.pick([
        'un fanion',
        'un cerf-volant',
        'un massif de fleurs',
        'un vitrail',
        'un panneau en bois',
        'une voile de bateau miniature',
      ]);
      return {
        prompt: `Sur le plan d’${scene}, A et A′ sont symétriques par rapport à la droite d. [AA′] coupe d en H, AH = ${h} cm. M est sur d et MA = ${m} cm. Calcule le périmètre du triangle MAA′.`,
        answer: num(res, 'cm'),
        traps: traps(r(res), [
          [2 * m + h, '[AA′] mesure le double de AH : d passe par son milieu.'],
          [m + 2 * h, 'Il manque le côté [MA′]. Il a la même longueur que [MA].'],
          [m + h, 'Tu n’as pris qu’une moitié de la figure.'],
        ]),
        hint: 'La droite d est la médiatrice de [AA′]. Que sait-on de ses points ?',
        steps: [
          `Utilise la définition : H est le milieu, donc AA′ = ${2 * h} cm.`,
          `Remarque que M est sur la médiatrice : MA′ = MA = ${m} cm.`,
          `Additionne les trois côtés : ${m} + ${m} + ${2 * h} = **${res} cm**.`,
        ],
        targetSeconds: 60,
      };
    },
  ),
);

/** Figures usuelles : description par les côtés et les angles, nombre d’axes de symétrie. */
const FAMILLES = {
  carre: {
    nom: 'un carré',
    axes: 4,
    decrire: (a: number) => `un quadrilatère à 4 angles droits et 4 côtés de ${a} cm`,
    pourquoi: 'Trace les deux diagonales et les deux droites passant par les milieux.',
  },
  rectangle: {
    nom: 'un rectangle non carré',
    axes: 2,
    decrire: (a: number) => `un quadrilatère à 4 angles droits, de côtés ${a + 3} cm et ${a} cm`,
    pourquoi: 'Garde les deux droites passant par les milieux, pas les diagonales.',
  },
  losange: {
    nom: 'un losange non carré',
    axes: 2,
    decrire: (a: number) => `un quadrilatère à 4 côtés de ${a} cm, sans angle droit`,
    pourquoi: 'Essaie le pliage le long de chaque diagonale : il marche.',
  },
  equilateral: {
    nom: 'un triangle équilatéral',
    axes: 3,
    decrire: (a: number) => `un triangle de côtés ${a} cm, ${a} cm et ${a} cm`,
    pourquoi: 'Trace un axe par chaque sommet.',
  },
  isocele: {
    nom: 'un triangle isocèle non équilatéral',
    axes: 1,
    decrire: (a: number) => `un triangle de côtés ${a + 2} cm, ${a + 2} cm et ${a} cm`,
    pourquoi: 'Essaie le pliage par le sommet entre les deux côtés égaux.',
  },
  quelconque: {
    nom: 'un triangle à trois côtés différents',
    axes: 0,
    decrire: (a: number) => `un triangle de côtés ${a + 1} cm, ${a + 2} cm et ${a + 3} cm`,
    pourquoi: 'Essaie chaque pliage : aucun ne superpose les deux moitiés.',
  },
} as const;
type Famille = keyof typeof FAMILLES;

const axes = (n: number) => `${n} axe${n > 1 ? 's' : ''}`;

/** Dessin codé d’une figure usuelle (traits identiques : côtés égaux). */
function dessin(f: Famille, [A, B, C, D]: readonly string[], k: number): Figure {
  const quad = (pts: readonly (readonly [number, number])[], ticks: number[], right: boolean): Figure => ({
    kind: 'polygon',
    vertices: pts.map(([x, y], i) => ({ name: [A, B, C, D][i] ?? '', x, y })),
    ticks,
    ...(right ? { rightAngles: [0, 1, 2, 3] } : {}),
  });
  const tri = (pts: readonly (readonly [number, number])[], ticks: number[]): Figure => quad(pts, ticks, false);
  if (f === 'carre')
    return quad(
      [
        [0, 0],
        [k, 0],
        [k, k],
        [0, k],
      ],
      [1, 1, 1, 1],
      true,
    );
  if (f === 'rectangle')
    return quad(
      [
        [0, 0],
        [k + 3, 0],
        [k + 3, k],
        [0, k],
      ],
      [1, 2, 1, 2],
      true,
    );
  if (f === 'losange')
    return quad(
      [
        [0, 0],
        [k, -k / 2],
        [2 * k, 0],
        [k, k / 2],
      ],
      [1, 1, 1, 1],
      false,
    );
  if (f === 'equilateral')
    return tri(
      [
        [0, 0],
        [k, 0],
        [k / 2, (k * Math.sqrt(3)) / 2],
      ],
      [1, 1, 1],
    );
  if (f === 'isocele')
    return tri(
      [
        [0, 0],
        [k, 0],
        [k / 2, k * 1.4],
      ],
      [0, 1, 1],
    );
  return tri(
    [
      [0, 0],
      [k * 1.6, 0],
      [k * 0.3, k * 0.8],
    ],
    [1, 2, 3],
  );
}

const NOMS = [
  ['A', 'B', 'C', 'D'],
  ['E', 'F', 'G', 'H'],
  ['I', 'J', 'K', 'L'],
  ['M', 'N', 'O', 'P'],
  ['R', 'S', 'T', 'U'],
] as const;

const ERREUR_AXES = 'Compte seulement les droites de pliage qui superposent exactement les deux moitiés.';
const TROP_AXES = 'C’est trop : un de tes pliages ne superpose pas les deux moitiés.';
const PAS_ASSEZ_AXES = 'Il manque des axes : teste d’autres droites de pliage.';

const etapesAxes = (observe: string, why: string, n: number) => [
  observe,
  why,
  `Compte les droites qui conviennent : **${axes(n)}** de symétrie.`,
];

/** Décors du niveau 5 : forme du support et pastilles, nombre d’axes de la figure entière. */
const DECORS = [
  { forme: 'carré', decor: 'un rond au centre', axes: 4 },
  { forme: 'carré', decor: 'un rond dans un seul coin', axes: 1 },
  { forme: 'carré', decor: 'un rond dans deux coins opposés', axes: 2 },
  { forme: 'carré', decor: 'un rond dans chacun des quatre coins', axes: 4 },
  { forme: 'carré', decor: 'un rond dans deux coins voisins', axes: 1 },
  { forme: 'rectangle non carré', decor: 'un rond au centre', axes: 2 },
  { forme: 'rectangle non carré', decor: 'un rond dans un seul coin', axes: 0 },
  { forme: 'rectangle non carré', decor: 'un rond dans deux coins opposés', axes: 0 },
  { forme: 'rectangle non carré', decor: 'un rond dans chacun des quatre coins', axes: 2 },
  { forme: 'rectangle non carré', decor: 'un rond dans deux coins voisins', axes: 1 },
] as const;

const axesSymetrie = cinqNiveaux(
  S(
    'm6-axes-symetrie',
    'Axes de symétrie des figures',
    'Il reconnaît si une figure possède un ou plusieurs axes de symétrie (automatisme)',
    [
      'Un **axe de symétrie** partage la figure en deux moitiés qui se superposent par pliage.',
      'Teste chaque droite : milieux des côtés, diagonales, droites passant par un sommet.',
      'Une figure peut avoir plusieurs axes, un seul, ou aucun.',
    ],
    (rng, level) => {
      const names = rng.pick(NOMS);
      const size = rng.int(4, 9);
      if (level <= 2) {
        const f = rng.pick<Famille>(
          level === 1 ? ['carre', 'rectangle', 'equilateral'] : ['losange', 'isocele', 'quelconque'],
        );
        const { nom, axes: n, pourquoi } = FAMILLES[f];
        const wrong = [4, 3, 2, 1, 0].filter((x) => x !== n);
        const proches = level === 1 ? wrong.filter((x) => x > 0) : rng.shuffle(wrong);
        return {
          prompt: `Voici ${nom}. Les traits identiques marquent des côtés égaux. Choisis son nombre d’axes de symétrie.`,
          figure: dessin(f, names, size),
          ...qcm(
            rng,
            level === 1 ? 3 : 4,
            axes(n),
            proches.map((x) => [axes(x), x > n ? TROP_AXES : PAS_ASSEZ_AXES] as const),
          ),
          hint: 'Imagine tous les pliages possibles de la figure.',
          steps: etapesAxes(`Observe les côtés égaux : c’est ${nom}.`, pourquoi, n),
          targetSeconds: 20,
        };
      }
      if (level === 3) {
        const f = rng.pick(Object.keys(FAMILLES) as Famille[]);
        const { nom, axes: n, pourquoi, decrire } = FAMILLES[f];
        const lettres = names.slice(0, f === 'carre' || f === 'rectangle' || f === 'losange' ? 4 : 3).join('');
        return {
          prompt: `La figure ${lettres} est ${decrire(size)}. Écris son nombre d’axes de symétrie.`,
          answer: num(n),
          traps: traps(r(n), [
            [n + 2, TROP_AXES],
            [n === 0 ? 1 : n - 1, n === 0 ? TROP_AXES : PAS_ASSEZ_AXES],
            [n + 1, ERREUR_AXES],
          ]),
          hint: 'Trouve d’abord le nom de la figure, puis imagine les pliages.',
          steps: etapesAxes(`Identifie la figure d’après ses côtés : c’est ${nom}.`, pourquoi, n),
          targetSeconds: 30,
        };
      }
      if (level === 4) {
        const deux = rng.pick<Famille>(['rectangle', 'losange']);
        const list = rng.shuffle<Famille>(['carre', 'equilateral', deux, 'isocele', 'quelconque']);
        const right = rng.shuffle([0, 1, 2, 3, 4]);
        // Jamais présenté déjà en face.
        if (list.every((f, i) => right[i] === FAMILLES[f].axes)) right.reverse();
        const left = list.map((f) => FAMILLES[f].decrire(size));
        return {
          prompt: `Associe chaque figure à son nombre d’axes de symétrie. Les mesures partent de ${size} cm, avec un ${deux}.`,
          answer: {
            kind: 'match',
            left,
            right: right.map(axes),
            pairs: list.map((f) => right.indexOf(FAMILLES[f].axes)),
          },
          traps: [],
          hint: 'Nomme chaque figure avant de compter ses pliages.',
          steps: [
            'Nomme chaque figure d’après ses côtés et ses angles.',
            'Imagine les pliages de chacune, une par une.',
            `Associe : **${list.map((f) => `${FAMILLES[f].nom.replace(/^un /, '')} → ${FAMILLES[f].axes}`).join(', ')}**.`,
          ],
          targetSeconds: 70,
        };
      }
      const d = rng.pick(DECORS);
      const objet = rng.pick([
        'coussin',
        'carreau de carrelage',
        'drapeau de club',
        'carton d’invitation',
        'plateau de jeu',
      ]);
      return {
        prompt: `Un ${objet} (${d.forme}) porte ${d.decor}. ${d.decor.includes('coin') ? 'Chaque rond touche les deux bords de son coin et tous sont identiques. ' : ''}Écris le nombre d’axes de symétrie du dessin entier.`,
        answer: num(d.axes),
        traps: traps(r(d.axes), [
          [d.forme === 'carré' ? 4 : 2, 'Les ronds comptent aussi : ils doivent se superposer au pliage.'],
          [d.axes === 0 ? 2 : 0, 'Teste chaque pliage avec les ronds, un par un.'],
          [d.axes + 1, 'Un de tes pliages ne superpose pas les ronds.'],
        ]),
        hint: 'Dessine la forme, place les ronds, puis teste chaque axe.',
        steps: [
          `Compte les axes de la forme seule : ${d.forme === 'carré' ? 4 : 2}.`,
          'Dessine les ronds, puis teste chaque axe par pliage.',
          `Garde seulement les axes qui superposent les ronds : **${axes(d.axes)}**.`,
        ],
        targetSeconds: 60,
      };
    },
  ),
);

/** Un objet et son image : la symétrie garde la nature et les mesures. */
const IMAGES = [
  { objet: 'un segment', mesure: 'de longueur', u: 'cm', autre: (v: number) => `un cercle de rayon ${v} cm` },
  { objet: 'un cercle', mesure: 'de rayon', u: 'cm', autre: (v: number) => `un carré de côté ${v} cm` },
  { objet: 'un angle', mesure: 'de mesure', u: '°', autre: (v: number) => `un angle de mesure ${180 - v}°` },
  { objet: 'un carré', mesure: 'de côté', u: 'cm', autre: (v: number) => `un triangle équilatéral de côté ${v} cm` },
  { objet: 'un triangle équilatéral', mesure: 'de côté', u: 'cm', autre: (v: number) => `un carré de côté ${v} cm` },
  { objet: 'un disque', mesure: 'de rayon', u: 'cm', autre: (v: number) => `un segment de longueur ${v} cm` },
] as const;

const TRIANGLES = [
  ['A', 'B', 'C'],
  ['D', 'E', 'F'],
  ['I', 'J', 'K'],
  ['L', 'M', 'N'],
  ['R', 'S', 'T'],
] as const;

type Triangle = readonly [string, string, string];

/** Niveau 3 : retrouver une mesure de l’image. */
function applicationSymetrie(rng: Rng, [a, b, c]: Triangle) {
  const [a2, b2, c2] = [`${a}′`, `${b}′`, `${c}′`];
  const kind = rng.pick(['longueur', 'angle', 'aire'] as const);
  if (kind === 'angle') {
    const x = rng.int(35, 75);
    const y = x + rng.int(5, 25);
    const second = rng.int(0, 1) === 1;
    const v = second ? y : x;
    return {
      prompt: `Dans ${a}${b}${c}, l’angle ${a} mesure ${x}° et l’angle ${b} mesure ${y}°. Le triangle ${a2}${b2}${c2} est son symétrique. Écris la mesure de l’angle ${second ? b2 : a2}.`,
      answer: num(v, '°'),
      traps: traps(r(v), [
        [second ? x : y, 'Associe chaque point à son image : même lettre.'],
        [180 - v, 'La symétrie conserve l’angle : ne calcule pas son supplément.'],
        [2 * v, 'La symétrie n’agrandit pas les angles.'],
      ]),
      hint: 'Repère le point dont le point demandé est l’image.',
      steps: [
        `Repère l’angle d’origine : c’est l’angle ${second ? b : a}.`,
        'Retiens que la symétrie conserve les angles.',
        `Écris la même mesure : **${v}°**.`,
      ],
      targetSeconds: 25,
    };
  }
  if (kind === 'aire') {
    const x = rng.int(12, 60);
    const p = rng.int(14, 40);
    return {
      prompt: `La figure F a une aire de ${x} cm^2 et un périmètre de ${p} cm. G est son symétrique. Écris l’aire de G, en cm².`,
      answer: num(x, 'cm^2'),
      traps: traps(r(x), [
        [p, 'C’est le périmètre. On demande l’aire.'],
        [2 * x, '2 fois cette aire, c’est F et G réunies.'],
        [x + p, 'N’additionne pas une aire et un périmètre.'],
      ]),
      hint: 'Qu’est-ce que la symétrie ne change pas ?',
      steps: [
        'Repère la grandeur demandée : l’aire.',
        'Retiens que la symétrie conserve les aires.',
        `Écris la même aire : **${x} cm^2**.`,
      ],
      targetSeconds: 25,
    };
  }
  const x = rng.int(3, 9);
  const y = x + rng.int(1, 6);
  const second = rng.int(0, 1) === 1;
  const v = second ? y : x;
  const seg = second ? [b2, c2] : [a2, b2];
  return {
    prompt: `${a}${b} = ${x} cm et ${b}${c} = ${y} cm. Le triangle ${a2}${b2}${c2} est le symétrique de ${a}${b}${c}. Écris la longueur ${seg.join('')}.`,
    answer: num(v, 'cm'),
    traps: traps(r(v), [
      [second ? x : y, 'Associe les lettres : chaque point a son image.'],
      [2 * v, 'La symétrie conserve les longueurs : rien ne double.'],
    ]),
    hint: 'Cherche le segment dont le segment demandé est l’image.',
    steps: [
      `Repère le segment d’origine : [${second ? b + c : a + b}].`,
      'Retiens que la symétrie conserve les longueurs.',
      `Écris la même longueur : **${v} cm**.`,
    ],
    targetSeconds: 25,
  };
}

/** Niveau 5 : une figure complétée par symétrie (tour ou aire). */
function contexteSymetrie(rng: Rng, [a, b, c]: Triangle) {
  const b2 = `${b}′`;
  const x = rng.int(12, 30);
  const y = x + rng.int(5, 25);
  const objet = rng.pick(['cerf-volant', 'vitrail', 'massif de fleurs', 'fanion', 'logo en bois']);
  const base = `Pour un ${objet}, on trace ${a}${b}${c}, puis son image par la symétrie d’axe (${a}${c}). Cette image est ${a}${b2}${c}.`;
  if (rng.int(0, 1) === 1) {
    const v = 2 * (x + y);
    return {
      prompt: `${base} ${a}${b} = ${x} cm et ${b}${c} = ${y} cm. Calcule le tour de ${a}${b}${c}${b2}.`,
      answer: num(v, 'cm'),
      traps: traps(r(v), [
        [x + y, 'Le tour comprend aussi les deux côtés de l’image.'],
        [2 * x + y, `Ajoute aussi [${c}${b2}], de même longueur que [${c}${b}].`],
        [x + 2 * y, `Ajoute aussi [${a}${b2}], de même longueur que [${a}${b}].`],
      ]),
      hint: `Les points ${a} et ${c} sont sur l’axe : ils ne bougent pas.`,
      steps: [
        `Trouve les côtés de l’image : ${a}${b2} = ${x} cm et ${c}${b2} = ${y} cm.`,
        `Remarque que [${a}${c}] est à l’intérieur : ne le compte pas.`,
        `Additionne : ${x} + ${y} + ${y} + ${x} = **${v} cm**.`,
      ],
      targetSeconds: 60,
    };
  }
  const v = 2 * x * y;
  return {
    prompt: `${base} L’aire de ${a}${b}${c} est ${x * y} cm^2. Calcule l’aire de ${a}${b}${c}${b2}, en cm².`,
    answer: num(v, 'cm^2'),
    traps: traps(r(v), [
      [x * y, 'C’est l’aire d’une seule moitié.'],
      [4 * x * y, 'La figure contient deux triangles, pas quatre.'],
      [r(x * y, 2), 'On réunit deux triangles : l’aire ne diminue pas.'],
    ]),
    hint: 'La figure est faite de deux triangles superposables par pliage.',
    steps: [
      `Retiens que l’image a la même aire : ${x * y} cm^2.`,
      `Observe que les deux triangles se touchent le long de [${a}${c}].`,
      `Additionne : ${x * y} + ${x * y} = **${v} cm^2**.`,
    ],
    targetSeconds: 60,
  };
}

const proprietesSymetrie = cinqNiveaux(
  S(
    'm6-proprietes-symetrie',
    'Ce que conserve la symétrie',
    'Connaître et utiliser les propriétés de la symétrie axiale pour effectuer des constructions',
    [
      'La **symétrie** axiale conserve les longueurs, les angles et les aires.',
      'L’image d’un segment est un segment ; l’image d’un cercle est un cercle de même rayon.',
      'La figure est retournée, mais ni agrandie ni réduite.',
    ],
    (rng, level) => {
      const [a, b, c] = rng.pick(TRIANGLES);
      const [a2, b2, c2] = [`${a}′`, `${b}′`, `${c}′`];
      if (level === 1) {
        const angle = rng.int(0, 1) === 1;
        const v = angle ? 2 * rng.int(15, 80) : 2 * rng.int(2, 12);
        const u = angle ? '°' : ' cm';
        return {
          prompt: angle
            ? `L’angle de sommet ${a} mesure ${v}°. Choisis la mesure de son symétrique.`
            : `[${a}${b}] mesure ${v} cm. Choisis la longueur de son symétrique [${a2}${b2}].`,
          ...qcm(rng, 3, `${v}${u}`, [
            [`${2 * v}${u}`, 'La symétrie n’agrandit pas : elle retourne la figure.'],
            [`${v / 2}${u}`, 'La symétrie ne réduit pas : la mesure reste la même.'],
          ]),
          hint: 'Pense à une feuille pliée : le dessin change-t-il de taille ?',
          steps: [
            'Imagine le pliage : les deux dessins se superposent.',
            `Retiens que la symétrie conserve les ${angle ? 'angles' : 'longueurs'}.`,
            `Garde la même mesure : **${v}${u}**.`,
          ],
          targetSeconds: 15,
        };
      }
      if (level === 2) {
        const f = rng.pick(IMAGES);
        const v = f.u === '°' ? 2 * rng.int(20, 70) : 2 * rng.int(2, 9);
        const u = f.u === '°' ? '°' : ' cm';
        const dire = (objet: string, x: number) => `${objet} ${f.mesure} ${x}${u}`;
        const good = dire(f.objet, v);
        return {
          prompt: `Prends le symétrique d’${dire(f.objet, v)}. Choisis ce que tu obtiens.`,
          ...qcm(rng, 4, good, [
            [dire(f.objet, 2 * v), 'La symétrie conserve les mesures : rien ne double.'],
            [dire(f.objet, v / 2), 'La symétrie ne réduit pas la figure.'],
            [
              f.autre(v),
              f.u === '°'
                ? 'L’image n’est pas le supplément : l’angle reste le même.'
                : 'La symétrie conserve aussi la nature de la figure.',
            ],
          ]),
          hint: 'Pense à ce qui change au pliage : la place, la forme ou la taille ?',
          steps: [
            `Garde la même nature : l’image d’${f.objet} reste ${f.objet}.`,
            'Garde aussi la même mesure.',
            `Choisis **${good}**.`,
          ],
          targetSeconds: 20,
        };
      }
      if (level === 3) return applicationSymetrie(rng, [a, b, c]);
      if (level === 4) {
        if (rng.int(0, 1) === 1) {
          const x = rng.int(31, 80);
          const y = rng.int(31, 80);
          const v = 180 - x - y;
          return {
            prompt: `Dans ${a}${b}${c}, l’angle ${a} mesure ${x}° et l’angle ${b} mesure ${y}°. ${a2}${b2}${c2} est son symétrique. Écris la mesure de l’angle ${c2}.`,
            answer: num(v, '°'),
            traps: traps(r(v), [
              [x, `C’est l’angle ${a2}, pas l’angle ${c2}.`],
              [x + y, 'Retire cette somme de 180°.'],
              [y, `C’est l’angle ${b2}, pas l’angle ${c2}.`],
            ]),
            hint: 'Un angle manque : la somme des angles d’un triangle aide.',
            steps: [
              `Calcule l’angle ${c} : 180 − ${x} − ${y} = ${v}°.`,
              'Retiens que la symétrie conserve les angles.',
              `Écris l’angle ${c2} : **${v}°**.`,
            ],
            targetSeconds: 45,
          };
        }
        const x = rng.int(5, 9);
        const y = rng.int(5, 9);
        const z = rng.int(3, 8);
        const p = x + y + z;
        return {
          prompt: `${a}${b}${c} a un périmètre de ${p} cm, avec ${a}${b} = ${x} cm et ${b}${c} = ${y} cm. ${a2}${b2}${c2} est son symétrique. Écris la longueur ${a2}${c2}.`,
          answer: num(z, 'cm'),
          traps: traps(r(z), [
            [p - x, 'Retire les deux longueurs connues, pas une seule.'],
            [x + y, 'Retire cette somme du périmètre.'],
            [p, 'C’est le tour complet, pas un côté.'],
          ]),
          hint: 'Trouve d’abord le troisième côté du premier triangle.',
          steps: [
            `Calcule ${a}${c} : ${p} − ${x} − ${y} = ${z} cm.`,
            'Retiens que la symétrie conserve les longueurs.',
            `Écris ${a2}${c2} : **${z} cm**.`,
          ],
          targetSeconds: 45,
        };
      }
      return contexteSymetrie(rng, [a, b, c]);
    },
    { mental: true },
  ),
);

export const symetrie = C(
  'm6-symetrie',
  'geometrie',
  'Symétrie axiale',
  [symetriquePoint, axesSymetrie, proprietesSymetrie],
  bossOf(
    [
      S(
        'm6-boss-symetrie-papillon',
        'Problème : le papillon',
        'Connaître et utiliser les propriétés de la symétrie axiale pour effectuer des constructions',
        ['Une figure symétrique : chaque moitié est l’image de l’autre, avec les mêmes longueurs.'],
        (rng) => {
          const half = rng.int(4, 15);
          return {
            prompt: `Les deux ailes d’un papillon sont symétriques par rapport à son corps. Une aile a un tour de ${half} cm. Quelle est la longueur du tour des deux ailes réunies ?`,
            answer: num(2 * half, 'cm'),
            traps: traps(r(2 * half), [[half, 'Il y a deux ailes, de même tour.']]),
            hint: 'Les deux ailes sont superposables : même longueur.',
            steps: [
              `Chaque aile a un tour de ${half} cm (la symétrie conserve les longueurs).`,
              `Deux ailes : **${2 * half} cm**.`,
            ],
            targetSeconds: 25,
          };
        },
      ),
      S(
        'm6-boss-symetrie-miroir',
        'Problème : le miroir',
        'Connaître la définition du symétrique d’un point par rapport à une droite',
        ['Dans un miroir, ton image est aussi loin derrière le miroir que toi devant.'],
        (rng) => {
          const d = rng.int(2, 9) * 10;
          return {
            prompt: `${rng.pick(NAMES)} est à ${d} cm d’un miroir. Quelle distance sépare ${rng.pick(['le joueur', 'l’enfant'])} de son image ?`,
            answer: num(2 * d, 'cm'),
            traps: traps(r(2 * d), [
              [d, 'L’image est aussi loin derrière le miroir : il faut compter les deux côtés.'],
            ]),
            hint: 'L’image est le symétrique par rapport au miroir.',
            steps: [`L’image est à ${d} cm derrière le miroir.`, `${d} + ${d} = **${2 * d} cm**.`],
            targetSeconds: 25,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-symetrie-piege',
        'Piège : le rectangle et ses diagonales',
        'Il reconnaît si une figure possède un ou plusieurs axes de symétrie (automatisme)',
        [
          'Les diagonales d’un rectangle (non carré) **ne sont pas** des axes de symétrie : en pliant, les coins ne se superposent pas.',
        ],
        (rng) => ({
          prompt: 'Une diagonale d’un rectangle (qui n’est pas un carré) est-elle un axe de symétrie ?',
          ...choice(
            rng,
            'Non',
            [{ label: 'Oui', why: 'Plie un rectangle le long d’une diagonale : les coins ne se superposent pas.' }],
            true,
          ),
          hint: 'Imagine le pliage d’une feuille A4 le long de sa diagonale.',
          steps: [
            'En pliant le long de la diagonale, les deux moitiés ne se superposent pas.',
            '**Non** : un rectangle a seulement 2 axes (les médiatrices de ses côtés).',
          ],
          targetSeconds: 20,
        }),
      ),
    ],
  ),
);
