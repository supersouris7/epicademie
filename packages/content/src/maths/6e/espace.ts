import { choice, num, traps } from '../../build.ts';
import type { Figure } from '../../types.ts';
import { r } from '../../rational.ts';
import { bossOf } from '../kit.ts';
import { S, C, cinqNiveaux, qcm } from './commun.ts';

// ——— Vision dans l'espace ———

const SOLIDES = {
  cube: {
    nom: 'Un cube',
    ecrit: ['cube', 'un cube'],
    desc: ['6 faces, toutes des carrés identiques', '12 arêtes de même longueur et 6 faces carrées'],
    objets: ['un dé à six faces', 'une boîte dont toutes les faces sont carrées'],
  },
  pave: {
    nom: 'Un pavé droit',
    ecrit: [
      'pavé droit',
      'un pavé droit',
      'pavé',
      'un pavé',
      'pave droit',
      'un pave droit',
      'pave',
      'un pave',
      'parallélépipède rectangle',
      'un parallélépipède rectangle',
    ],
    desc: [
      '6 faces rectangulaires, qui ne sont pas toutes des carrés',
      '8 sommets et 6 faces rectangulaires de tailles différentes',
    ],
    objets: ['une boîte à chaussures fermée', 'une brique'],
  },
  pyramide: {
    nom: 'Une pyramide',
    ecrit: ['pyramide', 'une pyramide'],
    desc: [
      'une base carrée et 4 faces triangulaires qui se rejoignent en un sommet',
      'une base à 5 côtés et 5 faces triangulaires réunies en un sommet',
    ],
    objets: ['un toit pointu à quatre pans triangulaires, posé sur un carré'],
  },
  cylindre: {
    nom: 'Un cylindre',
    ecrit: ['cylindre', 'un cylindre', 'cylindre de révolution', 'un cylindre de révolution'],
    desc: ['deux bases en forme de disque et une surface courbe', 'la forme d’un tube fermé par deux disques égaux'],
    objets: ['une boîte de conserve', 'une pile ronde sans son petit bouton'],
  },
  cone: {
    nom: 'Un cône',
    ecrit: ['cône', 'un cône', 'cone', 'un cone', 'cône de révolution', 'un cône de révolution'],
    desc: [
      'une base en forme de disque et un seul sommet pointu',
      'une surface courbe qui va d’un disque à une pointe',
    ],
    objets: ['un chapeau de fête pointu'],
  },
  boule: {
    nom: 'Une boule',
    ecrit: ['boule', 'une boule'],
    desc: [
      'une forme pleine dont toute la surface est à la même distance du centre',
      'une forme pleine, ronde dans tous les sens',
    ],
    objets: ['une bille', 'une orange bien ronde'],
  },
  prisme: {
    nom: 'Un prisme droit',
    ecrit: ['prisme droit', 'un prisme droit', 'prisme', 'un prisme'],
    desc: [
      'deux bases triangulaires identiques et 3 faces rectangulaires',
      'deux bases à 5 côtés identiques et 5 faces rectangulaires',
    ],
    objets: ['une tente fermée avec deux entrées triangulaires', 'une boîte de chocolats à bouts triangulaires'],
  },
} as const;
type Solide = keyof typeof SOLIDES;
const TOUS = Object.keys(SOLIDES) as Solide[];

/** Un cube est aussi un pavé droit, un pavé droit est aussi un prisme droit : jamais en distracteur. */
const autres = (s: Solide) =>
  TOUS.filter(
    (x) => x !== s && !(s === 'cube' && (x === 'pave' || x === 'prisme')) && !(s === 'pave' && x === 'prisme'),
  );

const INDICE_SOLIDE: Record<Solide, string> = {
  cube: 'Un cube n’a que des faces carrées.',
  pave: 'Un pavé droit a 6 faces rectangulaires.',
  pyramide: 'Une pyramide a des faces triangulaires réunies en un sommet.',
  cylindre: 'Un cylindre a deux disques et aucun sommet.',
  cone: 'Un cône a un seul disque et une pointe.',
  boule: 'Une boule n’a aucune face plate.',
  prisme: 'Un prisme droit a deux bases identiques et des faces rectangulaires.',
};

const minuscule = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

const etapesSolide = (observe: string, s: Solide) => [
  observe,
  `Compare avec ce que tu sais. ${INDICE_SOLIDE[s]}`,
  `Nomme le solide : **${minuscule(SOLIDES[s].nom)}**.`,
];

const ASSEMBLAGES = [
  {
    objet: 'Une tour de château',
    bas: 'cylindre',
    haut: 'cone',
    d1: 'un tube rond',
    d2: 'un toit pointu à base ronde',
  },
  {
    objet: 'Une maison miniature',
    bas: 'pave',
    haut: 'prisme',
    d1: 'un bloc à 6 faces rectangulaires',
    d2: 'un toit à deux bouts triangulaires et trois faces rectangulaires',
  },
  {
    objet: 'Un monument miniature',
    bas: 'pave',
    haut: 'pyramide',
    d1: 'un haut bloc à faces rectangulaires',
    d2: 'une pointe à 4 faces triangulaires',
  },
  {
    objet: 'Une lampe',
    bas: 'cylindre',
    haut: 'boule',
    d1: 'un pied en tube rond',
    d2: 'un globe rond dans tous les sens',
  },
  {
    objet: 'Un jouet en bois',
    bas: 'cube',
    haut: 'pyramide',
    d1: 'un bloc à 6 faces carrées',
    d2: 'un chapeau à 4 faces triangulaires',
  },
  {
    objet: 'Une glace',
    bas: 'cone',
    haut: 'boule',
    d1: 'un cornet pointu à ouverture ronde',
    d2: 'une portion ronde dans tous les sens',
  },
  {
    objet: 'Un trophée',
    bas: 'cube',
    haut: 'cylindre',
    d1: 'un socle à 6 faces carrées',
    d2: 'un tube fermé par deux disques',
  },
] as const;

const reconnaitreSolides = cinqNiveaux(
  S(
    'm6-solides',
    'Reconnaître les solides',
    'L’élève identifie dans un ensemble de solides lesquels sont des pyramides, des boules, des cubes, des cylindres, des pavés, des cônes ou des prismes droits (automatisme)',
    [
      'Faces planes : **cube** (carrés), **pavé droit** (rectangles), **prisme droit** (deux bases identiques), **pyramide** (triangles).',
      'Surfaces courbes : **cylindre** (deux disques), **cône** (un disque, une pointe), **boule**.',
    ],
    (rng, level) => {
      const s = rng.pick(TOUS);
      if (level === 1) {
        const objet = rng.pick<string>(SOLIDES[s].objets);
        return {
          prompt: `Choisis le solide qui a la forme d’${objet}.`,
          ...qcm(
            rng,
            3,
            SOLIDES[s].nom,
            rng.shuffle(autres(s)).map((x) => [SOLIDES[x].nom, INDICE_SOLIDE[x]] as const),
          ),
          hint: 'Cherche les faces plates, les parties courbes et les pointes.',
          steps: etapesSolide(`Imagine ${objet} et regarde ses faces.`, s),
          targetSeconds: 15,
        };
      }
      const d = rng.pick<string>(SOLIDES[s].desc);
      if (level === 2) {
        return {
          prompt: `Choisis le nom le plus précis du solide qui a ${d}.`,
          ...qcm(
            rng,
            4,
            SOLIDES[s].nom,
            rng.shuffle(autres(s)).map((x) => [SOLIDES[x].nom, INDICE_SOLIDE[x]] as const),
          ),
          hint: 'Regarde la forme des faces et le nombre de bases.',
          steps: etapesSolide('Relis la description : repère la forme des faces.', s),
          targetSeconds: 20,
        };
      }
      if (level === 3) {
        const faux = rng.shuffle(autres(s)).slice(0, 2);
        return {
          prompt: `Écris le nom le plus précis du solide qui a ${d}.`,
          answer: { kind: 'text', accepted: SOLIDES[s].ecrit },
          traps: [
            ...faux.map((x) => ({ text: minuscule(SOLIDES[x].nom).replace(/^une? /, ''), why: INDICE_SOLIDE[x] })),
            ...(s === 'boule'
              ? [{ text: 'sphère', why: 'La sphère est seulement la surface. Le solide plein est la boule.' }]
              : []),
          ],
          hint: 'Imagine le solide : combien de faces plates ? Quelle forme ?',
          steps: etapesSolide('Relis la description : repère la forme des faces.', s),
          targetSeconds: 30,
        };
      }
      if (level === 4) {
        const list = rng.shuffle(TOUS).slice(0, 5);
        const right = rng.shuffle(list);
        // Jamais présenté déjà en face.
        if (right.every((x, i) => x === list[i])) right.reverse();
        return {
          prompt: `Associe chaque description à son solide : ${TOUS.filter((x) => list.includes(x))
            .map((x) => minuscule(SOLIDES[x].nom))
            .join(', ')}.`,
          answer: {
            kind: 'match',
            left: list.map((x) => SOLIDES[x].desc[0]),
            right: right.map((x) => SOLIDES[x].nom),
            pairs: list.map((x) => right.indexOf(x)),
          },
          traps: [],
          hint: 'Commence par les solides à surface courbe.',
          steps: [
            'Sépare d’abord les surfaces courbes des faces planes.',
            'Regarde ensuite la forme et le nombre des faces.',
            `Vérifie les noms utilisés : **${list.map((x) => minuscule(SOLIDES[x].nom)).join(', ')}**.`,
          ],
          targetSeconds: 70,
        };
      }
      const a = rng.pick(ASSEMBLAGES);
      return {
        prompt: `${a.objet} réunit deux solides. En bas : ${a.d1}. En haut : ${a.d2}. Écris le nom le plus précis de chacun.`,
        answer: {
          kind: 'cloze',
          parts: ['En bas : ', ' ; en haut : ', ''],
          blanks: [a.bas, a.haut].map((x) => ({ mode: 'text' as const, accepted: SOLIDES[x].ecrit })),
        },
        traps: [],
        hint: 'Traite un morceau à la fois : faces plates ou surface courbe ?',
        steps: [
          `Observe le bas. ${INDICE_SOLIDE[a.bas]}`,
          `Observe le haut. ${INDICE_SOLIDE[a.haut]}`,
          `Nomme les deux : **${minuscule(SOLIDES[a.bas].nom)}** puis **${minuscule(SOLIDES[a.haut].nom)}**.`,
        ],
        targetSeconds: 60,
      };
    },
  ),
);

type Element = 'faces' | 'arêtes' | 'sommets';
const ELEMENTS: readonly Element[] = ['faces', 'arêtes', 'sommets'];
/** « de faces », « d’arêtes ». */
const de = (mot: string) => (mot.includes('arêtes') ? `d’${mot}` : `de ${mot}`);

/** Prisme droit ou pyramide dont la base a `n` côtés. */
const compte = (forme: 'prisme' | 'pyramide', n: number): Record<Element, number> =>
  forme === 'prisme'
    ? { faces: n + 2, arêtes: 3 * n, sommets: 2 * n }
    : { faces: n + 1, arêtes: 2 * n, sommets: n + 1 };

const USUELS = [
  { nom: 'un cube', forme: 'prisme', n: 4, figure: 'cube' },
  { nom: 'un pavé droit', forme: 'prisme', n: 4, figure: 'pave' },
  { nom: 'un prisme droit à base triangulaire', forme: 'prisme', n: 3, figure: 'prisme' },
  { nom: 'une pyramide à base carrée', forme: 'pyramide', n: 4 },
  { nom: 'une pyramide à base triangulaire', forme: 'pyramide', n: 3 },
] as const;

const RARES = [5, 6, 7, 8].flatMap((n) =>
  (['prisme', 'pyramide'] as const).map((forme) => ({
    forme,
    n,
    nom: `${forme === 'prisme' ? 'un prisme droit' : 'une pyramide'} dont la base a ${n} côtés`,
  })),
);

/** Comment compter, élément par élément. */
function methode(forme: 'prisme' | 'pyramide', n: number, e: Element): [string, string] {
  if (forme === 'prisme') {
    if (e === 'faces') return ['Compte les 2 bases, puis les faces du tour.', `2 + ${n}`];
    if (e === 'arêtes') return ['Compte les arêtes du bas, du haut, puis verticales.', `${n} + ${n} + ${n}`];
    return ['Compte les sommets du bas, puis ceux du haut.', `${n} + ${n}`];
  }
  if (e === 'faces') return ['Compte la base, puis les triangles du tour.', `1 + ${n}`];
  if (e === 'arêtes') return ['Compte les arêtes de la base, puis celles qui montent.', `${n} + ${n}`];
  return ['Compte les sommets de la base, puis la pointe.', `${n} + 1`];
}

function etapesCompte(nom: string, forme: 'prisme' | 'pyramide', n: number, e: Element): string[] {
  const [action, calcul] = methode(forme, n, e);
  return [
    `Imagine ${nom}, avec ses parties cachées.`,
    action,
    `Calcule : ${calcul} = **${compte(forme, n)[e]}** ${e}.`,
  ];
}

const piegesCompte = (c: Record<Element, number>, e: Element) =>
  [
    ...ELEMENTS.filter((x) => x !== e).map((x) => [c[x], `C’est le nombre ${de(x)}, pas ${de(e)}.`] as const),
    [c[e] - 1, 'Il en manque : pense aux parties cachées.'] as const,
    [c[e] + 2, 'Tu en as compté en double.'] as const,
    [c[e] + 1, 'Recompte : tu en as un de trop.'] as const,
  ] as const;

const cubeFaces = cinqNiveaux(
  S(
    'm6-faces-aretes',
    'Faces, arêtes, sommets',
    'En classe de 6e, la connaissance des solides étudiés au cours moyen est entretenue sous la forme d’automatismes',
    [
      'Une **face** est une surface plate ; une **arête**, un bord ; un **sommet**, une pointe.',
      'Un cube a 6 faces, 12 arêtes et 8 sommets.',
      'Sur un dessin, les arêtes cachées sont souvent en pointillés.',
    ],
    (rng, level) => {
      const e = rng.pick(ELEMENTS);
      if (level <= 3) {
        const s = rng.pick(level === 1 ? USUELS.slice(0, 2) : USUELS);
        const c = compte(s.forme, s.n);
        const figure: Figure | undefined = 'figure' in s ? { kind: 'solid', solid: s.figure, labels: [] } : undefined;
        const drawn = figure ? { figure } : {};
        const steps = etapesCompte(s.nom, s.forme, s.n, e);
        const hint = 'Compte aussi ce qui est caché derrière.';
        if (level === 3) {
          const boite = rng.pick(['en carton', 'en bois', 'en verre', 'en métal']);
          return {
            prompt: `Écris le nombre ${de(`**${e}**`)} d’${s.nom} ${boite}.`,
            ...drawn,
            answer: num(c[e]),
            traps: traps(r(c[e]), piegesCompte(c, e)),
            hint,
            steps,
            targetSeconds: 30,
          };
        }
        const objet = rng.pick(['Une boîte', 'Un bloc', 'Une maquette']);
        return {
          prompt: `${objet} a la forme d’${s.nom}. Choisis son nombre ${de(`**${e}**`)}.`,
          ...drawn,
          ...qcm(
            rng,
            level === 1 ? 3 : 4,
            String(c[e]),
            piegesCompte(c, e).map(([v, why]) => [String(v), why] as const),
          ),
          hint,
          steps,
          targetSeconds: 20,
        };
      }
      const s = rng.pick(RARES);
      const c = compte(s.forme, s.n);
      if (level === 4) {
        return {
          prompt: `Écris le nombre ${de(`**${e}**`)} d’${s.nom}.`,
          answer: num(c[e]),
          traps: traps(r(c[e]), piegesCompte(c, e)),
          hint: 'Dessine la base, puis ajoute le reste du solide.',
          steps: etapesCompte(s.nom, s.forme, s.n, e),
          targetSeconds: 45,
        };
      }
      // Arêtes toutes égales : pyramide impossible au-delà de 5 côtés ; un pavé serait alors un cube.
      const base = rng.pick(
        [...USUELS, ...RARES].filter((x) => (x.forme === 'prisme' || x.n <= 5) && x.nom !== 'un pavé droit'),
      );
      const nb = compte(base.forme, base.n);
      const long = rng.int(5, 12);
      const k = rng.int(2, 4);
      const res = nb.arêtes * long * k;
      const matiere = rng.pick(['des pailles', 'du fil de fer', 'des baguettes de bois']);
      return {
        prompt: `Avec ${matiere}, tu fabriques les arêtes de ${k} solides identiques : chacun est ${base.nom}. Chaque arête mesure ${long} cm. Calcule la longueur totale nécessaire.`,
        answer: num(res, 'cm'),
        traps: traps(r(res), [
          [nb.arêtes * long, `C’est pour un seul solide. Il y en a ${k}.`],
          [nb.sommets * long * k, 'Tu as utilisé les sommets. Il faut les arêtes.'],
          [nb.faces * long * k, 'Tu as utilisé les faces. Il faut les arêtes.'],
        ]),
        hint: 'Trouve d’abord le nombre d’arêtes d’un seul solide.',
        steps: [
          `Compte les arêtes d’un solide : ${nb.arêtes}.`,
          `Multiplie par la longueur : ${nb.arêtes} × ${long} = ${nb.arêtes * long} cm.`,
          `Multiplie par ${k} solides : **${res} cm**.`,
        ],
        targetSeconds: 70,
      };
    },
  ),
);

export const espace = C(
  'm6-espace',
  'geometrie',
  'Vision dans l’espace',
  [reconnaitreSolides, cubeFaces],
  bossOf(
    [
      S(
        'm6-boss-espace-peinture',
        'Problème : le cube peint',
        'Voir dans l’espace des assemblages de cubes',
        ['Un gros cube fait de 3 × 3 × 3 petits cubes : seuls ceux de surface sont peints.'],
        (rng) => {
          const n = rng.int(2, 4);
          const corners = 8;
          return {
            prompt: `On assemble ${n * n * n} petits cubes en un gros cube de ${n} × ${n} × ${n}, puis on peint tout l’extérieur. Combien de petits cubes ont exactement 3 faces peintes ?`,
            answer: num(corners),
            traps: traps(r(corners), [[6, 'Ce sont les cubes des **coins** : combien de coins a un cube ?']]),
            hint: 'Un petit cube a 3 faces peintes quand il est dans un coin.',
            steps: [
              '3 faces peintes = un cube placé dans un coin du gros cube.',
              'Un cube a 8 sommets : **8** petits cubes.',
            ],
            targetSeconds: 45,
          };
        },
      ),
      S(
        'm6-boss-espace-aretes',
        'Problème : la structure en pailles',
        'Voir dans l’espace des assemblages de cubes',
        ['Les pailles sont les arêtes du pavé : il y en a 12, 4 de chaque longueur.'],
        (rng) => {
          const [L, l, h] = [rng.int(10, 30), rng.int(5, 20), rng.int(5, 15)];
          const total = 4 * (L + l + h);
          return {
            prompt: `On construit un pavé droit en pailles de ${L} cm, ${l} cm et ${h} cm (une paille par arête). Quelle longueur de paille faut-il en tout ?`,
            answer: num(total, 'cm'),
            traps: traps(r(total), [
              [L + l + h, 'Un pavé a 12 arêtes : 4 de chaque longueur.'],
              [2 * (L + l + h), 'Compte bien les 12 arêtes : 4 de chaque longueur.'],
            ]),
            hint: 'Un pavé a 12 arêtes : 4 longueurs, 4 largeurs, 4 hauteurs.',
            steps: [`4 × ${L} + 4 × ${l} + 4 × ${h}.`, `= **${total} cm**.`],
            targetSeconds: 50,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-espace-piege',
        'Piège : le cylindre a-t-il des arêtes ?',
        'L’élève identifie dans un ensemble de solides lesquels sont des pyramides, des boules, des cubes, des cylindres, des pavés, des cônes ou des prismes droits (automatisme)',
        ['Un cylindre n’a ni sommet ni arête droite : ses bords sont des cercles.'],
        (rng) => ({
          prompt: 'Combien de sommets a un cylindre ?',
          ...choice(rng, '0', [
            { label: '2', why: 'Les bords d’un cylindre sont des cercles : pas de « pointe ».' },
            { label: '8', why: 'Ça, c’est un pavé.' },
          ]),
          hint: 'Un sommet est une « pointe » où des arêtes se rejoignent.',
          steps: ['Un cylindre a deux disques et une face courbe : aucune pointe.', 'Il a **0** sommet.'],
          targetSeconds: 15,
        }),
      ),
    ],
  ),
);
