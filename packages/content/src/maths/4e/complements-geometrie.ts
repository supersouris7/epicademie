import { choice, num, traps } from '../../build.ts';
import { add, fmt, r } from '../../rational.ts';
import type { QuestionDraft } from '../../types.ts';
import { N, sens } from './complements-outils.ts';
import { tenth } from './commun.ts';

/** Audit 4e : translations et parallélogrammes, représentations des solides, réciproque et contraposée. */

// ——— Translation et parallélogramme ———

const POINTS = [
  ['A', 'B', 'C', 'D'],
  ['E', 'F', 'G', 'H'],
  ['M', 'N', 'P', 'Q'],
  ['R', 'S', 'T', 'U'],
  ['I', 'J', 'K', 'L'],
  ['V', 'W', 'X', 'Y'],
] as const;

const translationParallelogramme = N(
  'm4-translation-parallelogramme',
  'Translation et parallélogramme',
  'Comprendre l’effet d’une translation. Faire le lien avec les parallélogrammes, les angles',
  [
    'Si la **translation** qui envoie A sur B envoie C sur D, alors ABDC est un parallélogramme (points non alignés).',
    'Les côtés opposés ont donc la même longueur : CD = AB.',
  ],
  [
    sens(
      'usage',
      'En maths, des pavages d’Escher ou de l’Alhambra aident à explorer les translations.',
      'Pavage d’Escher ou de l’Alhambra',
    ),
  ],
  (rng, level): QuestionDraft => {
    const [A, B, C, D] = rng.pick(POINTS);
    const intro = `La translation qui transforme ${A} en ${B} transforme ${C} en ${D}. Les points ${A}, ${B}, ${C} ne sont pas alignés.`;
    if (level === 1) {
      const good = `${A}${B}${D}${C}`;
      return {
        prompt: `${intro} Choisis le parallélogramme obtenu.`,
        ...choice(rng, good, [
          { label: `${A}${B}${C}${D}`, why: `L’ordre compte : après ${B}, on va à son voisin ${D}.` },
          { label: `${A}${C}${B}${D}`, why: `Ici, [${A}${B}] serait une diagonale.` },
        ]),
        hint: 'Fais le tour de la figure sans croiser les côtés.',
        steps: [
          `Place ${A} puis ${B} : c’est le déplacement.`,
          `Fais le même depuis ${C} pour arriver en ${D}.`,
          `Lis le tour de la figure : **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const swap = rng.int(0, 1) === 1;
      const good = D;
      const target = swap ? C : B;
      const other = swap ? B : C;
      return {
        prompt: `${A}${B}${D}${C} est un parallélogramme. La translation transforme ${A} en ${target}. Choisis l’image de ${other}.`,
        ...choice(rng, good, [
          { label: A, why: `${A} est le point de départ du déplacement.` },
          { label: target, why: `${target} est l’image de ${A}, pas celle de ${other}.` },
          { label: other, why: 'Une translation déplace tous les points.' },
        ]),
        hint: 'Refais le même déplacement depuis le point demandé, le long d’un côté.',
        steps: [
          `Observe le déplacement de ${A} vers ${target}.`,
          `Pars de ${other} et suis le côté parallèle.`,
          `Note le point d’arrivée : **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    const ab = rng.int(4, 15);
    let ac = rng.int(3, 12);
    if (ac === ab) ac += 1;
    if (level === 3) {
      const askCD = rng.int(0, 1) === 1;
      const good = askCD ? ab : ac;
      const seg = askCD ? `${C}${D}` : `${B}${D}`;
      return {
        prompt: `${intro} ${A}${B} = ${ab} cm et ${A}${C} = ${ac} cm. Calcule ${seg}.`,
        answer: num(good, 'cm'),
        traps: traps(r(good), [
          [askCD ? ac : ab, 'Tu as pris l’autre côté : cherche le côté opposé.'],
          [ab + ac, 'Aucune addition : les côtés opposés sont égaux.'],
        ]),
        hint: 'Trouve le parallélogramme, puis le côté opposé à celui demandé.',
        steps: [
          `Remarque que ${A}${B}${D}${C} est un parallélogramme.`,
          `Cherche le côté opposé à [${seg}] : [${askCD ? `${A}${B}` : `${A}${C}`}].`,
          `Recopie sa longueur : **${good} cm**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      let alpha = rng.int(35, 145);
      if (alpha === 90) alpha = 95;
      const consecutive = rng.int(0, 1) === 1;
      const angle = consecutive ? `${A}${B}${D}` : `${B}${D}${C}`;
      const good = consecutive ? 180 - alpha : alpha;
      return {
        prompt: `${intro} L’angle ${B}${A}${C} mesure ${alpha}°. Calcule l’angle ${angle}.`,
        answer: num(good, '°'),
        traps: traps(r(good), [
          [
            consecutive ? alpha : 180 - alpha,
            consecutive ? 'Ces angles se suivent : leur somme vaut 180°.' : 'Ces angles sont opposés : ils sont égaux.',
          ],
          [360 - alpha, 'La somme 360° concerne les quatre angles ensemble.'],
        ]),
        hint: 'Regarde si les deux sommets se suivent ou se font face.',
        steps: [
          `Remarque le parallélogramme ${A}${B}${D}${C}.`,
          consecutive
            ? `Repère que ${A} et ${B} se suivent : la somme vaut 180°.`
            : `Repère que ${A} et ${D} se font face : angles égaux.`,
          `Calcule la mesure : **${good}°**.`,
        ],
        targetSeconds: 45,
      };
    }
    const per = 2 * (ab + ac);
    const story = rng.pick(['Sur une frise,', 'Dans un logo,', 'Sur un papier peint,', 'Sur le plan d’un jardin,']);
    return {
      prompt: `${story} la translation qui transforme ${A} en ${B} transforme ${C} en ${D}. Le tour de ${A}${B}${D}${C} mesure ${per} cm et ${A}${B} = ${ab} cm. Calcule ${B}${D}.`,
      answer: num(ac, 'cm'),
      traps: traps(r(ac), [
        [per - ab, 'Le tour compte quatre côtés, deux de chaque longueur.'],
        [per - 2 * ab, 'Il reste deux côtés égaux : divise par 2.'],
        [per / 2, `C’est la somme de deux côtés voisins : retire ${A}${B}.`],
      ]),
      hint: 'La moitié du tour donne la somme de deux côtés voisins.',
      steps: [
        `Remarque le parallélogramme ${A}${B}${D}${C}.`,
        `Calcule le demi-tour : ${per} ÷ 2 = ${per / 2}.`,
        `Soustrais ${ab} : tu trouves **${ac} cm**.`,
      ],
      targetSeconds: 60,
    };
  },
);

// ——— Représentations des solides ———

const NETS = [
  ['6 carrés égaux', 'un cube'],
  ['6 rectangles, égaux deux à deux, non tous carrés', 'un pavé droit'],
  ['un rectangle et deux disques de même rayon', 'un cylindre de révolution'],
  ['un carré et 4 triangles', 'une pyramide à base carrée'],
  ['un disque et une portion de disque', 'un cône de révolution'],
  ['2 triangles et 3 rectangles', 'un prisme droit à base triangulaire'],
] as const;

const BASES = [
  { name: 'triangulaire', n: 3 },
  { name: 'carrée', n: 4 },
  { name: 'pentagonale', n: 5 },
  { name: 'hexagonale', n: 6 },
  { name: 'octogonale', n: 8 },
] as const;

/** Explication du piège « nombre lu sur la base » : une pyramide n’en a qu’une. */
const oneBaseOnly = (pyramid: boolean, ask: 'arêtes' | 'sommets') =>
  pyramid ? `Tu as compté seulement les ${ask} de la base.` : 'Tu as compté une seule base.';

const representations = N(
  'm4-representations-solides',
  'Patrons et représentations des solides',
  'Construire et mettre en relation différentes représentations des solides (pavé droit, cube, cylindre de révolution, prisme droit, pyramides et cônes de révolution)',
  [
    'Un **patron** est la surface du solide mise à plat, prête à plier.',
    'Une pyramide à base carrée a pour patron un carré et 4 triangles.',
  ],
  [
    sens(
      'usage',
      'La pyramide du Louvre et les pyramides d’Égypte sont liées à ce que tu apprends ici.',
      'Lien avec la pyramide du Louvre, les pyramides égyptiennes',
    ),
  ],
  (rng, level): QuestionDraft => {
    if (level === 1) {
      const [net, good] = rng.pick(NETS);
      return {
        prompt: `Voici les pièces d’un patron : ${net}. Choisis le solide obtenu en pliant.`,
        ...choice(
          rng,
          good,
          rng
            // Un cube est aussi un pavé droit : ce n’est pas une réponse fausse.
            .shuffle(NETS.filter((n) => n[1] !== good && !(good === 'un cube' && n[1] === 'un pavé droit')))
            .slice(0, 2)
            .map(([parts, label]) => ({ label, why: `Son patron comporte ces pièces : ${parts}.` })),
        ),
        hint: 'Imagine les pièces repliées : lesquelles servent de base ?',
        steps: [
          'Compte les pièces et nomme leurs formes.',
          'Imagine le pliage autour de la base.',
          `Conclus sur le solide : **${good}**.`,
        ],
        targetSeconds: 25,
      };
    }
    const base = rng.pick(BASES);
    const pyramid = rng.int(0, 1) === 1;
    const solid = pyramid ? `une pyramide à base ${base.name}` : `un prisme droit à base ${base.name}`;
    const faces = pyramid ? base.n + 1 : base.n + 2;
    if (level === 2) {
      return {
        prompt: `Choisis le nombre de pièces du patron d’${solid}.`,
        ...choice(rng, String(faces), [
          { label: String(base.n), why: 'Tu as oublié la ou les bases.' },
          {
            label: String(pyramid ? base.n + 2 : base.n + 1),
            why: pyramid ? 'Une pyramide a une seule base.' : 'Un prisme a deux bases.',
          },
          { label: String(2 * base.n), why: `C’est son nombre ${pyramid ? 'd’arêtes' : 'de sommets'}, pas de pièces.` },
        ]),
        hint: 'Compte les faces autour, puis les bases.',
        steps: [
          `Compte les faces autour : il y en a ${base.n}.`,
          `Ajoute ${pyramid ? 'la base' : 'les deux bases'}.`,
          `Trouve le total : **${faces}** pièces.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const edges = pyramid ? 2 * base.n : 3 * base.n;
      const ask = rng.pick(['arêtes', 'sommets'] as const);
      const vertices = pyramid ? base.n + 1 : 2 * base.n;
      const good = ask === 'arêtes' ? edges : vertices;
      return {
        prompt: `En perspective, on dessine ${solid}. Écris son nombre ${ask === 'arêtes' ? 'd’arêtes' : 'de sommets'} (cachés compris).`,
        answer: num(good),
        traps: traps(r(good), [
          [faces, 'C’est le nombre de faces.'],
          [ask === 'arêtes' ? vertices : edges, `Tu as compté les ${ask === 'arêtes' ? 'sommets' : 'arêtes'}.`],
          [base.n, oneBaseOnly(pyramid, ask)],
        ]),
        hint: 'Compte d’abord sur la base, puis le reste du solide.',
        steps: [
          `Compte la base : ${base.n} ${ask}.`,
          ask === 'arêtes'
            ? `Ajoute ${pyramid ? `les ${base.n} arêtes vers la pointe` : `l’autre base et les ${base.n} arêtes latérales`}.`
            : `Ajoute ${pyramid ? 'la pointe' : `les ${base.n} sommets de l’autre base`}.`,
          `Trouve le total : **${good}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 4) {
      const radius = rng.int(2, 12);
      const height = rng.int(3, 20);
      const good = tenth(2 * Math.PI * radius);
      const alt = tenth(2 * 3.14 * radius);
      return {
        prompt: `Patron d’un cylindre de rayon ${radius} cm et de hauteur ${height} cm : calcule la longueur du rectangle enroulé autour du disque. Arrondis au dixième.`,
        answer: { kind: 'number', value: good, unit: 'cm', accept: [alt], round: 1 },
        traps: traps(
          good,
          [
            [tenth(Math.PI * radius), 'Le tour du disque vaut 2 × π × rayon.'],
            [2 * radius, 'C’est le diamètre, pas le tour du disque.'],
            [tenth(Math.PI * radius * radius), 'C’est l’aire du disque, pas son tour.'],
          ],
          [alt],
        ),
        hint: 'Le grand côté du rectangle s’enroule exactement autour d’un disque.',
        steps: [
          'Remarque que la longueur égale le tour du disque.',
          `Calcule 2 × π × ${radius}.`,
          `Arrondis au dixième : **${fmt(good)} cm**.`,
        ],
        targetSeconds: 60,
      };
    }
    const c = 2 * rng.int(2, 10);
    // Les 4 triangles ne se rejoignent que si leur hauteur dépasse la moitié du côté.
    const h = c / 2 + rng.int(1, 10);
    const area = add(r(c * c), r(2 * c * h));
    const value = c * c + 2 * c * h;
    const object = rng.pick(['une lanterne', 'une boîte cadeau', 'une maquette de pyramide', 'un toit de nichoir']);
    return {
      prompt: `On fabrique ${object} : un carré de côté ${c} cm et 4 triangles isocèles de base ${c} cm, de hauteur ${h} cm. Calcule l’aire du patron.`,
      answer: num(area, 'cm^2'),
      traps: traps(area, [
        [2 * c * h, 'Tu as oublié le carré de base.'],
        [c * c + 4 * c * h, 'L’aire d’un triangle se divise par 2.'],
        [c * c + (c * h) / 2, 'Il y a quatre triangles.'],
      ]),
      hint: 'Calcule séparément le carré et les triangles.',
      steps: [
        `Calcule le carré : ${c} × ${c} = ${c * c}.`,
        `Calcule les 4 triangles : 4 × ${c} × ${h} ÷ 2 = ${2 * c * h}.`,
        `Additionne les aires : **${value} cm^2**.`,
      ],
      targetSeconds: 90,
    };
  },
);

// ——— Réciproque et contraposée ———

/** Implications vraies « si P, alors Q » ; `converse` : la réciproque est-elle vraie ? */
const IMPLICATIONS = [
  {
    p: 'le nombre se termine par 0',
    q: 'le nombre est divisible par 5',
    np: 'le nombre ne se termine pas par 0',
    nq: 'le nombre n’est pas divisible par 5',
    converse: false,
    counter: 'le nombre 15',
  },
  {
    p: 'le nombre est un multiple de 6',
    q: 'le nombre est pair',
    np: 'le nombre n’est pas un multiple de 6',
    nq: 'le nombre est impair',
    converse: false,
    counter: 'le nombre 4',
  },
  {
    p: 'le quadrilatère est un carré',
    q: 'le quadrilatère a quatre angles droits',
    np: 'le quadrilatère n’est pas un carré',
    nq: 'le quadrilatère n’a pas quatre angles droits',
    converse: false,
    counter: 'un rectangle non carré',
  },
  {
    p: 'le quadrilatère est un losange',
    q: 'les diagonales du quadrilatère sont perpendiculaires',
    np: 'le quadrilatère n’est pas un losange',
    nq: 'les diagonales du quadrilatère ne sont pas perpendiculaires',
    converse: false,
    counter: 'un cerf-volant non losange',
  },
  {
    p: 'le nombre est un multiple de 10',
    q: 'le nombre finit par 0',
    np: 'le nombre n’est pas un multiple de 10',
    nq: 'le nombre ne finit pas par 0',
    converse: true,
    counter: '',
  },
  {
    p: 'le triangle est équilatéral',
    q: 'le triangle a trois angles de 60°',
    np: 'le triangle n’est pas équilatéral',
    nq: 'le triangle n’a pas trois angles de 60°',
    converse: true,
    counter: '',
  },
  {
    p: 'le quadrilatère est un rectangle',
    q: 'le quadrilatère est un parallélogramme',
    np: 'le quadrilatère n’est pas un rectangle',
    nq: 'le quadrilatère n’est pas un parallélogramme',
    converse: false,
    counter: 'un parallélogramme sans angle droit',
  },
] as const;

const say = (a: string, b: string) => `Si ${a}, alors ${b}.`;

const logique = N(
  'm4-reciproque-contraposee',
  'Réciproque et contraposée',
  'Connaitre le théorème de Pythagore, sa réciproque, sa contraposée. Mener un travail de logique sur la réciproque et la contraposée',
  [
    'La **réciproque** de « si P, alors Q » est « si Q, alors P » : elle peut être fausse.',
    'La **contraposée** « si non Q, alors non P » est vraie quand la phrase de départ est vraie.',
    'Exemple : tout carré a quatre côtés, mais une figure à quatre côtés n’est pas toujours un carré.',
  ],
  [
    sens(
      'usage',
      'La géométrie du collège t’entraîne à raisonner et à prouver.',
      'amener les élèves à mener des raisonnements et à s’initier à la preuve',
    ),
  ],
  (rng, level): QuestionDraft => {
    const it = rng.pick(IMPLICATIONS);
    const phrase = say(it.p, it.q);
    const reciprocal = say(it.q, it.p);
    const contra = say(it.nq, it.np);
    if (level === 1) {
      return {
        prompt: `Phrase : « ${phrase} » Choisis sa réciproque.`,
        ...choice(rng, reciprocal, [
          { label: contra, why: 'C’est la contraposée : elle échange et nie les deux parties.' },
          { label: say(it.np, it.nq), why: 'Ici, on a nié sans échanger les deux parties.' },
        ]),
        hint: 'La réciproque échange les deux parties, sans rien nier.',
        steps: [
          'Repère la partie après « si » et celle après « alors ».',
          'Écris les deux parties dans l’ordre inverse, sans négation.',
          `Écris la réciproque : **${reciprocal}**`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const good = it.converse ? 'La réciproque est vraie.' : `La réciproque est fausse : ${it.counter} le montre.`;
      return {
        prompt: `La phrase « ${phrase} » est vraie. Examine sa réciproque et choisis la bonne conclusion.`,
        ...choice(rng, good, [
          {
            label: it.converse ? 'La réciproque est fausse.' : 'La réciproque est vraie.',
            why: 'Cherche un cas qui vérifie la seconde partie sans la première.',
          },
          {
            label: 'Une réciproque est vraie dès que la phrase de départ l’est.',
            why: 'Non : une réciproque doit être prouvée à part.',
          },
          {
            label: 'Une réciproque est toujours fausse.',
            why: 'Certaines réciproques sont vraies : vérifie au cas par cas.',
          },
        ]),
        hint: 'Cherche un cas où la seconde partie est vraie, mais pas la première.',
        steps: [
          `Écris la réciproque : ${reciprocal}`,
          it.converse
            ? 'Cherche un contre-exemple : tu n’en trouves aucun.'
            : `Essaie ${it.counter} : la conclusion échoue.`,
          `Conclus : **${good}**`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 3) {
      const firsts = rng.shuffle([it.nq, it.np, it.q]);
      const seconds = rng.shuffle([it.np, it.nq, it.p]);
      return {
        prompt: `Complète la contraposée de la phrase : « ${phrase} »`,
        answer: {
          kind: 'cloze',
          parts: ['Si ', ', alors ', '.'],
          blanks: [
            { mode: 'list', options: firsts, correct: firsts.indexOf(it.nq) },
            { mode: 'list', options: seconds, correct: seconds.indexOf(it.np) },
          ],
        },
        hint: 'La contraposée fait deux choses : elle échange et elle nie.',
        steps: [
          'Prends le contraire de la seconde partie, et place-le après « si ».',
          'Prends le contraire de la première, après « alors ».',
          `Relis ta phrase : **${contra}**`,
        ],
        targetSeconds: 60,
      };
    }
    if (level === 4) {
      const [a, b, c] = rng.pick([
        [3, 4, 5],
        [5, 12, 13],
        [8, 15, 17],
        [7, 24, 25],
        [20, 21, 29],
      ] as const);
      const k = rng.int(1, 4);
      const right = rng.int(0, 1) === 1;
      const x = a * k;
      const y = b * k;
      const z = c * k + (right ? 0 : 1);
      const yes = 'Il est rectangle, d’après la réciproque du théorème de Pythagore.';
      const no = 'Il n’est pas rectangle, d’après la contraposée du théorème de Pythagore.';
      const good = right ? yes : no;
      return {
        prompt: `Un triangle a pour côtés ${x} cm, ${y} cm et ${z} cm. Calcule les carrés, puis choisis la conclusion.`,
        ...choice(rng, good, [
          { label: right ? no : yes, why: `Compare ${z}^2 avec la somme des deux autres carrés.` },
          {
            label: 'Il est rectangle, d’après le théorème de Pythagore.',
            why: 'Le théorème part d’un triangle déjà rectangle.',
          },
          {
            label: 'On ne peut rien conclure avec trois longueurs.',
            why: 'Trois longueurs suffisent pour tester l’égalité.',
          },
        ]),
        hint: 'Compare le carré du plus grand côté à la somme des deux autres carrés.',
        steps: [
          `Calcule ${z}^2 = ${z * z}.`,
          `Calcule ${x}^2 + ${y}^2 = ${x * x + y * y}.`,
          `Compare, puis conclus : **${good}**`,
        ],
        targetSeconds: 75,
      };
    }
    const kind = rng.pick(['p', 'nq', 'q', 'np'] as const);
    const known = { p: it.p, nq: it.nq, q: it.q, np: it.np }[kind];
    const unknown = 'On ne peut rien conclure.';
    // Réciproque vraie : « q » ou « non p » permettent aussi de conclure.
    const good =
      kind === 'p'
        ? it.q
        : kind === 'nq'
          ? it.np
          : kind === 'q'
            ? it.converse
              ? it.p
              : unknown
            : it.converse
              ? it.nq
              : unknown;
    const label = (s: string) => (s === unknown ? s : `On peut conclure que ${s}.`);
    const all = kind === 'p' || kind === 'np' ? [it.q, it.nq, unknown] : [it.p, it.np, unknown];
    return {
      prompt: `La phrase « ${phrase} » est vraie${it.converse ? ', et sa réciproque aussi' : ', mais pas sa réciproque'}. On observe : « ${known} ». Choisis ce qu’on peut conclure.`,
      ...choice(
        rng,
        label(good),
        all
          .filter((s) => s !== good)
          .map((s) => ({
            label: label(s),
            why: 'Vérifie quelle phrase part de ce qu’on observe : la phrase, sa contraposée ou sa réciproque.',
          }))
          .concat({
            label: 'L’observation est impossible, car la phrase serait alors fausse.',
            why: 'Une phrase « si…, alors… » vraie n’interdit pas cette observation.',
          }),
      ),
      hint: 'La phrase de départ et sa contraposée sont toujours utilisables.',
      steps: [
        'Repère si l’observation est la première partie, la seconde ou un contraire.',
        good === unknown
          ? 'Remarque qu’il faudrait la réciproque, qui est fausse.'
          : 'Choisis la phrase qui part de ton observation.',
        `Conclus : **${label(good)}**`,
      ],
      targetSeconds: 60,
    };
  },
);

export const COMPLEMENTS_GEOMETRIE = {
  transformations: [translationParallelogramme],
  espace: [representations],
  triangles: [logique],
} as const;
