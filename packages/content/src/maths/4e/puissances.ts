import { choice, num, traps } from '../../build.ts';
import { fmt, mul, r } from '../../rational.ts';
import { bossOf, MINUS, sgn } from '../kit.ts';
import { S, C } from './commun.ts';
import { SENS, notion } from './n02.ts';

/** Exposant écrit en mini-balisage (un chiffre : ^5 ; sinon en clair). */
const pow = (base: string, e: number) => (e < 10 ? `${base}^${e}` : `${base} puissance ${e}`);

// ——— Puissances ———

/** Contextes du niveau 5 : à chaque étape, on multiplie par la même base. */
const REPETITIONS = [
  {
    b: 2,
    text: (n: number) =>
      `On plie une feuille de papier en deux, puis encore en deux, et ainsi de suite. Combien d’épaisseurs obtient-on après ${n} pliages ?`,
    unit: 'épaisseurs',
  },
  {
    b: 3,
    text: (n: number) =>
      `Au tour 1, Léa envoie un message à 3 amis. À chaque tour, chaque personne qui vient de le recevoir le transmet à 3 nouvelles personnes. Combien de personnes le reçoivent au tour ${n} ?`,
    unit: 'personnes',
  },
  {
    b: 2,
    text: (n: number) =>
      `Un code est formé de ${n} chiffres, chacun valant 0 ou 1 (code binaire). Combien de codes différents peut-on écrire ?`,
    unit: 'codes',
  },
] as const;

const puissanceDefinition = notion(
  'm4-puissance-definition',
  'Puissance d’un nombre',
  'Définir les puissances d’exposant positif d’un nombre a',
  [
    'La **puissance** a^n est le produit de n facteurs égaux à a. Ici, n est l’**exposant**.',
    '2^5 = 2 × 2 × 2 × 2 × 2 = 32, et pas 2 × 5 = 10.',
  ],
  [SENS.produitItere],
  (rng, level) => {
    if (level === 1) {
      const a = rng.int(2, 9);
      const n = rng.pick([3, 4, 5].filter((k) => k !== a));
      return {
        prompt: `Choisis la puissance qui s’écrit ${Array.from({ length: n }, () => a).join(' × ')}.`,
        ...choice(rng, `${a}^${n}`, [
          { label: `${n}^${a}`, why: `La base est le nombre qui se répète : ici ${a}, écrit ${n} fois.` },
          { label: `${a} × ${n}`, why: `${a} × ${n} = ${a * n} ne contient que deux facteurs.` },
        ]),
        hint: 'Cherche le nombre qui se répète, puis compte ses apparitions.',
        steps: [
          `Regarde le nombre qui se répète : c’est ${a}.`,
          `Compte combien de fois il apparaît : ${n} fois.`,
          `Conclus : la base est ${a} et l’exposant ${n}, donc **${a}^${n}**.`,
        ],
        targetSeconds: 15,
      };
    }
    if (level === 2) {
      const a = rng.int(2, 6);
      const n = rng.int(2, 4);
      const res = a ** n;
      return {
        prompt: `Choisis la valeur de ${a}^${n}.`,
        ...choice(rng, fmt(res), [
          { label: fmt(a * n), why: `${a}^${n} n’est pas ${a} × ${n} : c’est ${n} facteurs égaux à ${a}.` },
          { label: fmt(n ** a), why: `La base est ${a} et l’exposant ${n} : ${a} est le facteur qui se répète.` },
          { label: fmt(a ** (n + 1)), why: `Il y a ${n} facteurs ${a}, pas ${n + 1}.` },
        ]),
        hint: `Écris ${n} facteurs égaux à ${a}, puis multiplie.`,
        steps: [
          `Écris le produit : ${Array.from({ length: n }, () => a).join(' × ')}.`,
          `Multiplie de gauche à droite, un facteur après l’autre.`,
          `Conclus : ${a}^${n} = **${res}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 3) {
      const a = rng.int(2, 9);
      const n = rng.int(2, a > 6 ? 3 : 4);
      const res = a ** n;
      const chain = Array.from({ length: n - 1 }, (_, i) => `${a ** (i + 1)} × ${a} = ${a ** (i + 2)}`).join(', puis ');
      return {
        prompt: `Calcule ${a}^${n}.`,
        answer: num(res),
        traps: traps(r(res), [
          [a * n, `${a}^${n} n’est pas ${a} × ${n} : c’est ${n} facteurs égaux à ${a}.`],
          [n ** a, `La base est ${a} : c’est lui qu’on multiplie ${n} fois.`],
        ]),
        hint: `Écris ${n} facteurs égaux à ${a}, puis multiplie.`,
        steps: [
          `Écris ${n} facteurs égaux à ${a} : ${Array.from({ length: n }, () => a).join(' × ')}.`,
          `Calcule pas à pas : ${chain}.`,
          `Conclus : ${a}^${n} = **${res}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 4) {
      const a = rng.int(2, 5);
      const n = rng.int(2, a === 5 ? 4 : 5);
      const res = (-a) ** n;
      const even = n % 2 === 0;
      return {
        prompt: `Calcule (${MINUS}${a})^${n}.`,
        answer: num(res),
        traps: traps(r(res), [
          [
            -res,
            even
              ? 'Un nombre pair de facteurs négatifs donne un produit positif.'
              : 'Un nombre impair de facteurs négatifs donne un produit négatif.',
          ],
          [-a * n, `(${MINUS}${a})^${n} n’est pas ${MINUS}${a} × ${n} : c’est ${n} facteurs égaux à ${MINUS}${a}.`],
        ]),
        hint: 'Compte les facteurs négatifs : leur nombre donne le signe du produit.',
        steps: [
          `Écris ${n} facteurs égaux à (${MINUS}${a}) : ${Array.from({ length: n }, () => `(${MINUS}${a})`).join(' × ')}.`,
          `Compte les facteurs négatifs : ${n}. Le produit est ${even ? 'positif' : 'négatif'}, car ${n} est ${even ? 'pair' : 'impair'}.`,
          `Calcule la valeur sans signe : ${a}^${n} = ${a ** n}. Conclus : **${sgn(res)}**.`,
        ],
        targetSeconds: 25,
      };
    }
    const ctx = rng.pick(REPETITIONS);
    const n = rng.int(3, 6);
    const res = ctx.b ** n;
    return {
      prompt: ctx.text(n),
      answer: num(res),
      traps: traps(r(res), [
        [ctx.b * n, `On multiplie par ${ctx.b} à chaque étape : c’est ${ctx.b}^${n}, pas ${ctx.b} × ${n}.`],
        [n ** ctx.b, `Le facteur qui se répète est ${ctx.b} ; ${n} est le nombre d’étapes.`],
      ]),
      hint: 'Cherche par combien on multiplie à chaque étape, et combien d’étapes il y a.',
      steps: [
        `Repère ce qui se répète : à chaque étape, on multiplie par ${ctx.b}.`,
        `Écris le produit des ${n} étapes : ${Array.from({ length: n }, () => ctx.b).join(' × ')} = ${ctx.b}^${n}.`,
        `Conclus : ${ctx.b}^${n} = **${res}** ${ctx.unit}.`,
      ],
      targetSeconds: 40,
    };
  },
  { mental: true },
);

const produitPuissances = notion(
  'm4-produit-puissances',
  'Multiplier des puissances',
  'Multiplier des puissances d’exposant entier naturel d’un même nombre entre elles',
  [
    'Pour multiplier deux puissances du même nombre, on additionne les **exposants** : 2^3 × 2^4 = 2^7.',
    'On compte les facteurs : 3 + 4 = 7 facteurs 2. Ne multiplie pas les exposants.',
  ],
  [SENS.produitItere],
  (rng, level) => {
    const base = rng.pick(['a', 'x', '5', '7', '10']);
    if (level === 1) {
      const a = rng.int(2, 9);
      const [m, n] = rng.pick([
        [2, 3],
        [3, 2],
        [2, 4],
        [4, 2],
        [3, 4],
        [4, 3],
      ] as const);
      return {
        prompt: `Choisis l’écriture de ${a}^${m} × ${a}^${n} sous la forme d’une seule puissance.`,
        ...choice(rng, `${a}^${m + n}`, [
          ...(m * n < 10
            ? [{ label: `${a}^${m * n}`, why: 'On additionne les exposants, on ne les multiplie pas.' }]
            : []),
          { label: `${a * a}^${m + n}`, why: `La base ne change pas : c’est toujours ${a}.` },
          { label: `${a}^${Math.abs(m - n)}`, why: 'On soustrait les exposants seulement pour une division.' },
        ]),
        hint: `Compte tous les facteurs ${a} : ${m} d’un côté, ${n} de l’autre.`,
        steps: [
          `Repère la base commune : c’est ${a}.`,
          `Compte les facteurs : ${m} facteurs, puis ${n} facteurs.`,
          `Additionne : ${m} + ${n} = ${m + n}. Conclus : **${a}^${m + n}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const [m, n] = rng.pick([
        [2, 3],
        [3, 2],
        [3, 3],
      ] as const);
      const eq = (right: string) => `${base}^${m} × ${base}^${n} = ${right}`;
      return {
        prompt: 'Choisis l’égalité vraie.',
        ...choice(rng, eq(`${base}^${m + n}`), [
          { label: eq(`${base}^${m * n}`), why: 'On additionne les exposants, on ne les multiplie pas.' },
          {
            label: `${base}^${m} + ${base}^${n} = ${base}^${m + n}`,
            why: 'On additionne les exposants seulement dans un produit, pas dans une somme.',
          },
          { label: eq(`${base}^${m + n - 1}`), why: `Il y a ${m} + ${n} facteurs ${base}, donc ${m + n}.` },
        ]),
        hint: `Compte les facteurs ${base} dans le produit.`,
        steps: [
          `Écris les facteurs : ${m} facteurs ${base}, puis ${n} facteurs ${base}.`,
          `Additionne leur nombre : ${m} + ${n} = ${m + n}.`,
          `Conclus : la bonne égalité est **${eq(`${base}^${m + n}`)}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const m = rng.int(2, 5);
      const n = rng.int(2, 4);
      return {
        prompt: `${pow(base, m)} × ${pow(base, n)} = ${base}^… : quel est l’exposant ?`,
        answer: num(m + n),
        traps: traps(r(m + n), [
          [m * n, 'On additionne les exposants : on compte les facteurs.'],
          [Math.abs(m - n), 'On soustrait seulement pour une division.'],
        ]),
        hint: `Compte tous les facteurs ${base} : ${m} d’un côté, ${n} de l’autre.`,
        steps: [
          `Repère les deux puissances de ${base} : exposants ${m} et ${n}.`,
          `Additionne les exposants : ${m} + ${n}.`,
          `Conclus : l’exposant est **${m + n}**.`,
        ],
        targetSeconds: 15,
      };
    }
    if (level === 4 && rng.next() < 0.5) {
      const a = rng.int(2, 5);
      const b = rng.int(2, 5);
      const e = rng.int(2, 3);
      return {
        prompt: `Écris ${a}^${e} × ${b}^${e} sous la forme d’une seule puissance d’exposant ${e} : quelle est la base ?`,
        answer: num(a * b),
        traps: traps(r(a * b), [[a + b, 'Ici, c’est l’exposant commun qu’on garde : on multiplie les bases.']]),
        hint: `Les deux exposants sont égaux : pense à (${a} × ${b})^${e}.`,
        steps: [
          `Repère l’exposant commun : ${e}.`,
          `Multiplie les bases : ${a} × ${b} = ${a * b}.`,
          `Conclus : ${a}^${e} × ${b}^${e} = ${a * b}^${e}, la base est **${a * b}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 4) {
      const m = rng.int(2, 4);
      const n = rng.int(2, 4);
      return {
        prompt: `Écris ${base}^${m} × ${base}^${n} × ${base} sous la forme ${base}^… : quel est l’exposant ?`,
        answer: num(m + n + 1),
        traps: traps(r(m + n + 1), [
          [m + n, `Le facteur ${base} seul compte aussi : ${base} = ${base}^1.`],
          [m * n, 'On additionne les exposants, on ne les multiplie pas.'],
        ]),
        hint: `${base} seul s’écrit ${base}^1 : compte aussi ce facteur.`,
        steps: [
          `Repère les trois facteurs : ${base}^${m}, ${base}^${n} et ${base}, qui vaut ${base}^1.`,
          `Additionne les trois exposants : ${m} + ${n} + 1.`,
          `Conclus : l’exposant est **${m + n + 1}**.`,
        ],
        targetSeconds: 20,
      };
    }
    const scene = rng.pick(['image', 'entrepot', 'damier'] as const);
    const b = scene === 'entrepot' ? 10 : 2;
    const m = scene === 'entrepot' ? rng.int(2, 3) : rng.int(3, 5);
    const n = scene === 'entrepot' ? rng.int(2, 3) : rng.int(3, 5);
    const res = b ** (m + n);
    const text =
      scene === 'image'
        ? `Une image numérique mesure 2^${m} pixels de large et 2^${n} pixels de haut. Combien de pixels contient-elle ?`
        : scene === 'damier'
          ? `Un plateau de jeu a 2^${m} lignes et 2^${n} colonnes. Combien de cases contient-il ?`
          : `Un entrepôt contient 10^${m} caisses. Chaque caisse contient 10^${n} billes. Combien de billes y a-t-il ?`;
    return {
      prompt: text,
      answer: num(res),
      traps: traps(r(res), [
        [b ** m + b ** n, 'Il faut multiplier les deux nombres, pas les additionner.'],
        [b ** (m * n), `On additionne les exposants : ${b}^${m} × ${b}^${n} = ${b}^${m + n}.`],
      ]),
      hint: 'Cherche le produit des deux nombres, puis additionne les exposants.',
      steps: [
        `Repère l’opération : un produit de deux puissances de ${b}.`,
        `Additionne les exposants : ${m} + ${n} = ${m + n}.`,
        `Calcule la puissance : ${b}^${m + n} = **${fmt(res)}**.`,
      ],
      targetSeconds: 40,
    };
  },
  { mental: true },
);

/** Contextes du niveau 5 des puissances de 10 : une capacité exprimée en octets, à convertir en millions d’octets. */
const STOCKAGES = [
  'Une clé USB contient',
  'Une carte mémoire contient',
  'Un disque dur contient',
  'Une vidéo pèse',
] as const;

const puissances10 = notion(
  'm4-puissances-10',
  'Puissances de 10',
  'Résoudre des problèmes faisant intervenir des puissances',
  [
    '10^n s’écrit 1 suivi de n zéros : 10^3 = 1 000.',
    'Multiplier par 10^n, c’est décaler la virgule de n rangs vers la droite : 3,2 × 10^3 = 3 200.',
  ],
  [SENS.grandsNombres, SENS.prefixes],
  (rng, level) => {
    const n = rng.int(2, 6);
    if (level === 1) {
      return {
        prompt: `Choisis la valeur de 10^${n}.`,
        ...choice(rng, fmt(10 ** n), [
          { label: fmt(10 * n), why: `10^${n} n’est pas 10 × ${n} : c’est 1 suivi de ${n} zéros.` },
          { label: fmt(10 ** (n + 1)), why: `10^${n} s’écrit 1 suivi de ${n} zéros, pas de ${n + 1}.` },
        ]),
        hint: '10^2 = 100 : le 1 est suivi de 2 zéros.',
        steps: [
          `Regarde l’exposant : ${n}.`,
          `Écris 1, puis ajoute ${n} zéros derrière.`,
          `Conclus : 10^${n} = **${fmt(10 ** n)}**.`,
        ],
        targetSeconds: 10,
      };
    }
    const a10 = rng.pick([...Array(89).keys()].map((k) => k + 11).filter((k) => k % 10 !== 0));
    const x = r(a10, 10);
    if (level === 2) {
      const res = mul(x, r(10 ** n));
      return {
        prompt: `Choisis la valeur de ${fmt(x)} × 10^${n}.`,
        ...choice(rng, fmt(res), [
          { label: fmt(mul(x, r(10 ** (n + 1)))), why: `La virgule avance de ${n} rangs, pas de ${n + 1}.` },
          { label: fmt(mul(x, r(10 ** (n - 1)))), why: `La virgule avance de ${n} rangs, pas de ${n - 1}.` },
          { label: fmt(mul(x, r(10 * n))), why: `10^${n} n’est pas 10 × ${n}.` },
        ]),
        hint: `Avance la virgule de ${n} rangs vers la droite.`,
        steps: [
          `Regarde l’exposant : ${n}, donc ${n} rangs.`,
          `Avance la virgule de ${n} rangs vers la droite, en ajoutant des zéros si besoin.`,
          `Conclus : ${fmt(x)} × 10^${n} = **${fmt(res)}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 3) {
      const res = mul(x, r(10 ** n));
      return {
        prompt: `Calcule ${fmt(x)} × 10^${n}.`,
        answer: num(res),
        traps: traps(res, [
          [mul(x, r(10 * n)), `10^${n} n’est pas 10 × ${n}.`],
          [mul(x, r(10 ** (n + 1))), `La virgule avance de ${n} rangs, pas de ${n + 1}.`],
        ]),
        hint: `× 10^${n} : la virgule avance de ${n} rangs vers la droite.`,
        steps: [
          `Calcule la valeur de 10^${n} : ${fmt(10 ** n)}.`,
          `Multiplie : ${fmt(x)} × ${fmt(10 ** n)}.`,
          `Conclus : le résultat est **${fmt(res)}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 4) {
      const e = rng.int(3, 7);
      const value = mul(x, r(10 ** e));
      return {
        prompt: `Complète : ${fmt(value)} = ${fmt(x)} × 10^… . Quel est l’exposant ?`,
        answer: num(e),
        traps: traps(r(e), [
          [e - 1, 'L’exposant compte les rangs dont la virgule se décale, pas les zéros.'],
          [e + 1, 'L’exposant n’est pas le nombre de chiffres du grand nombre.'],
        ]),
        hint: `Compte de combien de rangs la virgule de ${fmt(x)} doit avancer.`,
        steps: [
          `Regarde ${fmt(x)} : la virgule est après le chiffre ${String(a10)[0]}.`,
          `Compte les rangs dont elle avance pour obtenir ${fmt(value)} : ${e} rangs.`,
          `Conclus : l’exposant est **${e}**.`,
        ],
        targetSeconds: 25,
      };
    }
    const e = rng.int(7, 9);
    const res = mul(x, r(10 ** (e - 6)));
    return {
      prompt: `${rng.pick(STOCKAGES)} ${fmt(x)} × 10^${e} octets. Combien cela fait-il de millions d’octets ? (1 million = 10^6)`,
      answer: num(res),
      traps: traps(res, [
        [mul(x, r(10 ** e)), 'Ça, c’est le nombre d’octets : il faut le convertir en millions.'],
        [mul(x, r(10 ** (e - 5))), `Un million est 10^6 : on enlève 6 à l’exposant, pas 5.`],
      ]),
      hint: 'Un million vaut 10^6 : compare avec l’exposant de la capacité.',
      steps: [
        `Repère la capacité : ${fmt(x)} × 10^${e} octets.`,
        `Sépare 10^${e} en 10^${e - 6} × 10^6, car 1 million = 10^6.`,
        `Calcule : ${fmt(x)} × 10^${e - 6} = **${fmt(res)}** millions d’octets.`,
      ],
      targetSeconds: 45,
    };
  },
  { mental: true },
);

export const puissances = C(
  'm4-puissances',
  'nombres',
  'Puissances',
  [puissanceDefinition, produitPuissances, puissances10],
  bossOf(
    [
      S(
        'm4-boss-puissances-bacteries',
        'Problème : les bactéries',
        'Résoudre des problèmes faisant intervenir des puissances',
        ['Si une population double chaque heure, après n heures elle est multipliée par 2^n.'],
        (rng) => {
          const h = rng.int(3, 8);
          const start = rng.pick([1, 3, 5, 10]);
          return {
            prompt: `Une colonie de ${start} bactérie${start > 1 ? 's' : ''} double chaque heure. Combien y en a-t-il après ${h} heures ?`,
            answer: num(start * 2 ** h),
            traps: traps(r(start * 2 ** h), [
              [start * 2 * h, `Doubler à chaque heure, c’est multiplier par 2, ${h} fois : 2^${h}.`],
            ]),
            hint: `Multiplie ${start} par 2, ${h} fois.`,
            steps: [`Après ${h} h : ${start} × 2^${h} = ${start} × ${2 ** h}.`, `= **${start * 2 ** h}** bactéries.`],
            targetSeconds: 45,
          };
        },
        { advice: 'calculatrice' },
      ),
      S(
        'm4-boss-puissances-cubes',
        'Problème : le grand cube',
        'Résoudre des problèmes faisant intervenir des puissances',
        ['Un cube de n petits cubes d’arête contient n^3 petits cubes.'],
        (rng) => {
          const n = rng.int(3, 9);
          return {
            prompt: `Un grand cube a ${n} petits cubes sur chaque arête. Combien de petits cubes contient-il ?`,
            answer: num(n ** 3),
            traps: traps(r(n ** 3), [
              [n * 3, `C’est ${n}^3 = ${n} × ${n} × ${n}, pas ${n} × 3.`],
              [n * n, `${n} × ${n}, c’est un seul étage.`],
            ]),
            hint: `${n} × ${n} cubes par étage, et ${n} étages.`,
            steps: [`${n}^3 = ${n} × ${n} × ${n}.`, `= **${n ** 3}** petits cubes.`],
            targetSeconds: 35,
          };
        },
      ),
    ],
    [
      S(
        'm4-boss-puissances-piege',
        'Piège : (−2)^2 ou −2^2 ?',
        'Définir les puissances d’exposant positif d’un nombre a',
        ['(−3)^2 = (−3) × (−3) = 9, mais −3^2 = −(3 × 3) = −9 : l’exposant ne s’applique qu’à ce qui est juste avant.'],
        (rng) => {
          const a = rng.int(2, 6);
          return {
            prompt: `Calcule ${MINUS}${a}^2 (sans parenthèses).`,
            answer: num(-a * a),
            traps: traps(r(-a * a), [
              [a * a, `Sans parenthèses, le carré ne porte que sur ${a} : ${MINUS}${a}^2 = ${MINUS}(${a} × ${a}).`],
            ]),
            hint: 'Sans parenthèses, sur quoi porte l’exposant ?',
            steps: [`L’exposant porte seulement sur ${a} : ${a}^2 = ${a * a}.`, `${MINUS}${a}^2 = **${sgn(-a * a)}**.`],
            targetSeconds: 20,
          };
        },
      ),
    ],
  ),
);
