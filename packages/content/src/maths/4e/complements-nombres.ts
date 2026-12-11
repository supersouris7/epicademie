import { choice, fraction, num, traps } from '../../build.ts';
import { fmt, frac, gcd, r, rawFrac } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Rich } from '../../types.ts';
import { MINUS, NAMES, par, sgn } from '../kit.ts';
import { N, sens } from './complements-outils.ts';

/** Audit 4e : nombres rationnels et calcul littéral. */

/** Deux entiers premiers entre eux, quotient non entier. */
function pair(rng: Rng): readonly [number, number] {
  for (;;) {
    const a = rng.int(2, 11);
    const b = rng.int(2, 12);
    if (a !== b && b > 1 && gcd(a, b) === 1) return [a, b];
  }
}

// ——— Nombre rationnel et opposé ———

const nombreRationnel = N(
  'm4-nombre-rationnel',
  'Nombre rationnel et opposé',
  'Définir la notion de nombre rationnel : le quotient de deux nombres entiers relatifs. Exprimer l’opposé d’un nombre rationnel',
  [
    'Un **nombre rationnel** est le quotient de deux entiers relatifs, avec un diviseur non nul.',
    'Son **opposé** change seulement de signe, par exemple {3/4} et −{3/4}.',
  ],
  [
    sens(
      'savais-tu',
      'Un nombre rationnel reste le même nombre, quelle que soit son écriture.',
      'un nombre rationnel est un nombre égal au quotient de deux entiers, sans référence à une écriture particulière',
    ),
  ],
  (rng, level) => {
    const [a, b] = pair(rng);
    if (level === 1) {
      const neg = rng.int(0, 1) === 1;
      const x = neg ? -a : a;
      return {
        prompt: `Choisis la fraction égale au quotient de ${sgn(x)} par ${b}.`,
        ...choice(rng, rawFrac(x, b), [
          { label: rawFrac(neg ? -b : b, a), why: 'Le nombre qu’on divise s’écrit en haut, le diviseur en bas.' },
          { label: rawFrac(-x, b), why: 'Le signe du quotient a changé.' },
        ]),
        hint: 'Le premier nombre va au numérateur.',
        steps: [
          'Repère le nombre qu’on divise et le diviseur.',
          `Écris ${sgn(x)} au-dessus de la barre et ${b} en dessous.`,
          `Conclus : le quotient est **${rawFrac(x, b)}**.`,
        ],
        targetSeconds: 15,
      };
    }
    if (level === 2) {
      const top = rng.int(0, 1) === 1;
      const good = `${MINUS}${rawFrac(a, b)}`;
      return {
        prompt: `Choisis le nombre égal à ${top ? `(${MINUS}${a}) ÷ ${b}` : `${a} ÷ (${MINUS}${b})`}.`,
        ...choice(rng, good, [
          { label: rawFrac(a, b), why: 'Un seul signe moins : le quotient est négatif.' },
          { label: `${MINUS}${rawFrac(b, a)}`, why: 'Tu as échangé le haut et le bas.' },
          { label: rawFrac(b, a), why: 'Tu as échangé le haut et le bas, et perdu le signe.' },
        ]),
        hint: 'Compte les signes moins, puis applique la règle des signes.',
        steps: [
          'Compte les signes moins : il y en a un seul.',
          'Applique la règle des signes : le quotient est négatif.',
          `Écris le signe devant la fraction : **${good}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 3) {
      const neg = rng.int(0, 1) === 1;
      const x = r(neg ? -a : a, b);
      const good = r(-x.n, x.d);
      return {
        prompt: `Écris l’opposé du nombre rationnel ${frac(x)}.`,
        answer: fraction(good),
        traps: traps(good, [
          [x, 'C’est le nombre de départ : l’opposé a le signe contraire.'],
          [r(x.d, x.n), 'Là, tu as retourné la fraction. L’opposé change seulement le signe.'],
          [r(-x.d, x.n), 'La fraction ne se retourne pas pour prendre l’opposé.'],
        ]),
        hint: 'Un nombre et son opposé ont pour somme zéro.',
        steps: [
          'Rappelle-toi : l’opposé change seulement le signe.',
          `Regarde ${frac(x)} : il est ${neg ? 'négatif' : 'positif'}.`,
          `Écris le signe contraire : **${frac(good)}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 4) {
      const k = rng.int(2, 5);
      const x = rng.pick([-1, 1]) * a * k;
      const y = rng.pick([-1, 1]) * b * k;
      const q = r(x, y);
      const good = r(-q.n, q.d);
      return {
        prompt: `Écris l’opposé du quotient de ${par(x)} par ${par(y)}, sous forme de fraction simplifiée.`,
        answer: fraction(good),
        traps: traps(good, [
          [q, 'Tu as calculé le quotient : il reste à prendre son opposé.'],
          [r(-q.d, q.n), 'Le quotient s’écrit dans l’ordre : premier nombre sur second.'],
          [r(q.d, q.n), 'Tu as retourné la fraction au lieu de changer le signe.'],
        ]),
        hint: 'Trouve d’abord le signe du quotient, puis change-le.',
        steps: [
          `Calcule le signe de ${par(x)} ÷ ${par(y)} : il est ${q.n < 0 ? 'négatif' : 'positif'}.`,
          `Simplifie par ${k} : tu obtiens ${frac(q)}.`,
          `Écris le signe contraire : **${frac(good)}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const d = rng.int(3, 11);
    const v = d * rng.int(1, 3) + rng.int(1, d - 1);
    const story = rng.pick([
      {
        text: `La température a baissé régulièrement de ${v} °C en ${d} heures.`,
        ask: 'la variation par heure',
      },
      { text: `Un plongeur descend régulièrement de ${v} m en ${d} minutes.`, ask: 'la variation par minute' },
      {
        text: `Une cagnotte perd la même somme chaque jour : ${v} € en ${d} jours.`,
        ask: 'la variation par jour',
      },
      { text: `Le niveau d’un lac baisse régulièrement de ${v} cm en ${d} semaines.`, ask: 'la variation par semaine' },
    ]);
    const good = r(-v, d);
    return {
      prompt: `${story.text} Écris ${story.ask} sous forme d’un nombre rationnel (fraction).`,
      answer: fraction(good),
      traps: traps(good, [
        [r(v, d), 'Il y a une baisse : la variation est négative.'],
        [r(-d, v), 'Divise la baisse par la durée, pas l’inverse.'],
      ]),
      hint: 'Une baisse se note avec un nombre négatif. Divise ensuite par la durée.',
      steps: [
        `Note la baisse avec un nombre relatif : ${MINUS}${v}.`,
        `Divise par la durée : ${MINUS}${v} ÷ ${d}.`,
        `Écris le quotient : **${frac(good)}**.`,
      ],
      targetSeconds: 60,
    };
  },
  true,
);

// ——— Produire une formule et tester sa vraisemblance ———

const BASIC_FORMULAS = [
  ['le périmètre d’un carré de côté c', '4 × c', 'c × c', 'c + 4'],
  ['l’aire d’un carré de côté c', 'c × c', '4 × c', '2 × c'],
  ['le périmètre d’un rectangle de côtés L et l', '2 × (L + l)', 'L × l', 'L + l'],
  ['l’aire d’un rectangle de côtés L et l', 'L × l', '2 × (L + l)', 'L + l'],
  ['le périmètre d’un triangle équilatéral de côté c', '3 × c', 'c × c × c', 'c + 3'],
  ['l’aire d’un triangle de base b et de hauteur h', 'b × h ÷ 2', 'b × h', 'b + h'],
  ['le périmètre d’un losange de côté a', '4 × a', 'a × a', 'a + 4'],
] as const;

/** Suites de figures en allumettes : `step × n + start`. */
const PATTERNS = [
  { what: 'carrés accolés en ligne', noun: 'carrés', of: 'de carrés', unit: 'allumettes', step: 3, start: 1 },
  { what: 'triangles accolés en ligne', noun: 'triangles', of: 'de triangles', unit: 'allumettes', step: 2, start: 1 },
  {
    what: 'pentagones accolés en ligne',
    noun: 'pentagones',
    of: 'de pentagones',
    unit: 'allumettes',
    step: 4,
    start: 1,
  },
  { what: 'hexagones accolés en ligne', noun: 'hexagones', of: 'd’hexagones', unit: 'allumettes', step: 5, start: 1 },
  { what: 'tables carrées collées en ligne', noun: 'tables', of: 'de tables', unit: 'chaises', step: 2, start: 2 },
  { what: 'tables hexagonales collées en ligne', noun: 'tables', of: 'de tables', unit: 'chaises', step: 4, start: 2 },
] as const;

const figures = (p: (typeof PATTERNS)[number]) =>
  [1, 2, 3].map((n) => `${n} → ${p.step * n + p.start} ${p.unit}`).join(' ; ');

const formule = N(
  'm4-produire-formule',
  'Produire et tester une formule',
  'Produire des formules et tester leur vraisemblance : aires de formes géométriques simples, nombres pairs/impairs, etc.',
  [
    'Une formule décrit un calcul avec des lettres, par exemple 4 × c pour le tour d’un carré.',
    'Teste-la toujours avec un cas simple que tu sais compter.',
  ],
  [
    sens(
      'usage',
      'Avec des lettres, ton calcul dépasse un seul exemple chiffré.',
      'Le calcul littéral permet alors d’aller au-delà du cadre purement numérique',
    ),
  ],
  (rng, level): QuestionDraft => {
    if (level === 1) {
      const [what, good, w1, w2] = rng.pick(BASIC_FORMULAS);
      return {
        prompt: `Choisis la formule qui donne ${what}.`,
        ...choice(rng, good, [
          { label: w1, why: 'Teste avec de petits nombres sur un dessin : le résultat ne correspond pas.' },
          { label: w2, why: 'Cette écriture ne décrit pas la grandeur demandée.' },
        ]),
        hint: 'Demande-toi : mesure-t-on le tour ou la surface ?',
        steps: [
          'Repère la grandeur demandée : le tour ou la surface.',
          'Essaie chaque formule avec une figure simple.',
          `Garde la formule qui convient : **${good}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const v = rng.pick(['n', 'k', 'm', 'p']);
      const odd = rng.int(0, 1) === 1;
      const shift = rng.pick([2, 4, 6]);
      const good = odd ? `2${v} + ${shift + 1}` : `2${v} + ${shift}`;
      return {
        prompt: `${v} désigne un entier positif. Choisis l’expression qui donne toujours un nombre **${odd ? 'impair' : 'pair'}**.`,
        ...choice(rng, good, [
          { label: `${v} + ${shift}`, why: `La parité change avec ${v} : essaie 1 puis 2.` },
          { label: odd ? `2${v} + ${shift}` : `2${v} + ${shift + 1}`, why: 'Essaie avec 1 : la parité est l’autre.' },
          { label: `3${v} + ${shift}`, why: `3${v} n’est pas toujours pair : essaie 1 puis 2.` },
        ]),
        hint: 'Le double d’un entier est toujours pair. Que se passe-t-il quand on ajoute un nombre ?',
        steps: [
          `Retiens que 2${v} est toujours pair.`,
          `Ajoute un nombre ${odd ? 'impair' : 'pair'} pour obtenir un ${odd ? 'impair' : 'pair'}.`,
          `Choisis **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const L = rng.int(5, 15);
      const l = rng.int(2, L - 1);
      const name = rng.pick(NAMES);
      const wrong = rng.pick([
        {
          text: '2 × L + l pour le périmètre d’un rectangle',
          value: 2 * L + l,
          right: 2 * (L + l),
          calc: `2 × ${L} + ${l}`,
        },
        {
          text: 'L + 2 × l pour le périmètre d’un rectangle',
          value: L + 2 * l,
          right: 2 * (L + l),
          calc: `${L} + 2 × ${l}`,
        },
        { text: '2 × L × l pour l’aire d’un rectangle', value: 2 * L * l, right: L * l, calc: `2 × ${L} × ${l}` },
      ]);
      return {
        prompt: `${name} propose la formule ${wrong.text}. Calcule ce que donne cette formule pour L = ${L} et l = ${l}.`,
        answer: num(wrong.value),
        traps: traps(r(wrong.value), [
          [wrong.right, 'Tu as calculé la vraie grandeur. Ici, on teste la formule proposée.'],
          [L + l, 'Applique toute la formule, avec son « 2 × ».'],
        ]),
        hint: 'Remplace chaque lettre par son nombre, sans corriger la formule.',
        steps: [
          `Remplace les lettres : ${wrong.calc}.`,
          `Calcule le résultat : **${wrong.value}**.`,
          `Compare avec la vraie valeur, ${wrong.right} : la formule est fausse.`,
        ],
        targetSeconds: 40,
      };
    }
    const p = rng.pick(PATTERNS);
    if (level === 4) {
      const good = `${p.step} × n + ${p.start}`;
      return {
        prompt: `On forme des ${p.what}. Les premiers cas : ${figures(p)}. Choisis la formule pour n ${p.noun}.`,
        ...choice(rng, good, [
          {
            label: `${p.step + p.start} × n`,
            why: 'Elle marche pour 1 figure, pas pour 2. Teste toujours un second cas.',
          },
          { label: `n + ${p.step + p.start - 1}`, why: 'Chaque figure ajoutée en apporte plus d’une.' },
          { label: `${p.step} × n`, why: 'Il manque ce qui est présent au départ.' },
        ]),
        hint: 'Regarde de combien on avance d’un cas au suivant.',
        steps: [
          `Compare deux cas voisins : on ajoute ${p.step} à chaque figure.`,
          `Cherche ce qu’il reste au départ : ${p.step + p.start} − ${p.step} = ${p.start}.`,
          `Vérifie avec 2 figures : **${good}** convient.`,
        ],
        targetSeconds: 60,
      };
    }
    const n = rng.int(12, 40);
    const total = p.step * n + p.start;
    return {
      prompt: `On forme des ${p.what}. Les premiers cas : ${figures(p)}. Écris le nombre ${p.of} quand il y a ${total} ${p.unit}.`,
      answer: num(n),
      traps: traps(r(n), [
        [Math.round(total / p.step), 'Enlève d’abord ce qui est présent au départ, puis divise.'],
        [total - p.start, 'Il reste à diviser par ce qu’ajoute chaque figure.'],
      ]),
      hint: 'Écris d’abord la formule pour n figures, puis cherche n.',
      steps: [
        `Écris la formule : ${p.step} × n + ${p.start}.`,
        `Résous ${p.step} × n + ${p.start} = ${total}.`,
        `Calcule (${total} − ${p.start}) ÷ ${p.step} : **${n}**.`,
      ],
      targetSeconds: 80,
    };
  },
);

// ——— Prouver avec le calcul littéral ———

const CLAIMS: readonly { claim: string; steps: readonly [string, string, string, string] }[] = [
  {
    claim: 'La somme de trois entiers consécutifs est un multiple de 3.',
    steps: [
      'On note n, n + 1 et n + 2 les trois entiers.',
      'On les additionne : n + n + 1 + n + 2.',
      'On réduit : 3n + 3.',
      'On factorise : 3(n + 1).',
    ],
  },
  {
    claim: 'La somme de deux nombres impairs est paire.',
    steps: [
      'On note 2a + 1 et 2b + 1 les deux impairs.',
      'On les additionne : 2a + 1 + 2b + 1.',
      'On réduit : 2a + 2b + 2.',
      'On factorise : 2(a + b + 1).',
    ],
  },
  {
    claim: 'La somme de cinq entiers consécutifs est un multiple de 5.',
    steps: [
      'On note n, n + 1, n + 2, n + 3 et n + 4.',
      'On additionne les cinq entiers.',
      'On réduit : 5n + 10.',
      'On factorise : 5(n + 2).',
    ],
  },
  {
    claim: 'La somme de deux nombres pairs est paire.',
    steps: [
      'On note 2a et 2b les deux nombres pairs.',
      'On les additionne : 2a + 2b.',
      'On factorise : 2(a + b).',
      'On conclut : c’est le double d’un entier.',
    ],
  },
  {
    claim: 'La somme d’un entier, de son double et de son triple est un multiple de 6.',
    steps: [
      'On note n l’entier de départ.',
      'On écrit la somme : n + 2n + 3n.',
      'On réduit : 6n.',
      'On conclut : 6n est un multiple de 6.',
    ],
  },
  {
    claim: 'La somme d’un nombre impair et du nombre impair suivant est un multiple de 4.',
    steps: [
      'On note 2n + 1 le premier et 2n + 3 le suivant.',
      'On les additionne : 2n + 1 + 2n + 3.',
      'On réduit : 4n + 4.',
      'On factorise : 4(n + 1).',
    ],
  },
];

const NEXT = [
  ['qui suit', (v: string) => `${v} + 1`, (v: string) => `${v} − 1`],
  ['qui précède', (v: string) => `${v} − 1`, (v: string) => `${v} + 1`],
  ['qui est le double de', (v: string) => `2${v}`, (v: string) => `${v} + 2`],
  ['qui est le triple de', (v: string) => `3${v}`, (v: string) => `${v} + 3`],
  ['situé deux rangs après', (v: string) => `${v} + 2`, (v: string) => `2${v}`],
] as const;

const preuve = N(
  'm4-preuve-litterale',
  'Prouver avec le calcul littéral',
  'Utiliser le calcul algébrique pour produire des démonstrations',
  [
    'Des exemples ne prouvent pas une règle pour tous les nombres.',
    'Remplace le nombre par une lettre, calcule, puis transforme l’écriture (3n + 3 = 3(n + 1)).',
  ],
  [
    sens(
      'usage',
      'Le calcul littéral sert à généraliser, à démontrer et à modéliser.',
      'Son objectif principal est de permettre la généralisation, la démonstration et la modélisation',
    ),
  ],
  (rng, level): QuestionDraft => {
    if (level === 1) {
      const v = rng.pick(['n', 'a', 'k']);
      const [what, good, near] = rng.pick(NEXT);
      return {
        prompt: `${v} désigne un entier. Choisis l’écriture de l’entier ${what} ${v}.`,
        ...choice(rng, good(v), [
          { label: near(v), why: 'Essaie avec le nombre 10 : ce n’est pas le bon résultat.' },
          { label: `${v}^2`, why: 'C’est le carré : le nombre multiplié par lui-même.' },
        ]),
        hint: 'Essaie d’abord avec le nombre 10, puis remplace 10 par la lettre.',
        steps: [
          'Essaie la phrase avec le nombre 10.',
          'Remarque le calcul que tu as fait sur 10.',
          `Remplace 10 par ${v} : **${good(v)}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const count = rng.int(2, 4);
      const v = rng.pick(['n', 'a', 'k']);
      const shift = (count * (count - 1)) / 2;
      const terms = Array.from({ length: count }, (_, i) => (i === 0 ? v : `(${v} + ${i})`));
      const good = `${count}${v} + ${shift}`;
      return {
        prompt: `Choisis l’écriture réduite de la somme ${terms.join(' + ')}.`,
        ...choice(rng, good, [
          { label: `${count}${v}`, why: 'Tu as oublié d’additionner les nombres sans lettre.' },
          {
            label: `${v}^${count} + ${shift}`,
            why: `Additionner ${v} plusieurs fois donne un multiple, pas une puissance.`,
          },
          { label: `${count}${v} + ${count + shift}`, why: 'Additionne seulement les nombres écrits sans lettre.' },
          { label: `${count + shift}${v}`, why: 'On ne mélange pas les nombres et les lettres.' },
        ]),
        hint: `Compte combien de fois apparaît ${v}, puis additionne les nombres.`,
        steps: [
          `Compte les ${v} : il y en a ${count}.`,
          `Additionne les nombres seuls : tu trouves ${shift}.`,
          `Écris la somme réduite : **${good}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      const c = rng.pick(CLAIMS);
      const items = rng.shuffle(c.steps);
      const sorted = items.every((s, i) => s === c.steps[i]);
      const shown = sorted ? [...items].reverse() : items;
      return {
        prompt: `Range les étapes de la preuve. Affirmation : « ${c.claim} »`,
        answer: { kind: 'order', items: shown, correct: c.steps.map((s) => shown.indexOf(s)) },
        hint: 'Commence par donner un nom aux nombres. Termine par la conclusion.',
        steps: [
          'Cherche l’étape qui nomme les nombres avec des lettres.',
          'Place ensuite le calcul, puis la réduction.',
          `Termine par la dernière transformation : **${c.steps[3]}**`,
        ],
        targetSeconds: 70,
      };
    }
    if (level === 4) {
      const k = rng.int(2, 9);
      const a = rng.int(2, 12);
      const name = rng.pick(NAMES);
      return {
        prompt: `Programme proposé par ${name} : choisir un nombre, ajouter ${a}, multiplier par ${k}, puis soustraire ${k} fois le nombre choisi. Écris le résultat, toujours le même.`,
        answer: num(k * a),
        traps: traps(r(k * a), [
          [a, `Le ${k} multiplie aussi le ${a} ajouté.`],
          [k + a, 'Multiplie, n’additionne pas.'],
          [0, 'Seuls les termes avec la lettre se compensent.'],
        ]),
        hint: 'Appelle x le nombre choisi et écris tout le calcul.',
        steps: [
          `Écris le calcul : ${k}(x + ${a}) − ${k}x.`,
          `Utilise la distributivité : ${k}x + ${k * a} − ${k}x.`,
          `Calcule ce qui reste : **${k * a}**.`,
        ],
        targetSeconds: 60,
      };
    }
    const m = rng.pick([3, 4, 5, 6, 7]);
    const a = rng.int(2, 5);
    const b = rng.int(1, 4);
    const isTrue = rng.int(0, 1) === 1;
    const c = isTrue ? m * b : m * b + rng.int(1, m - 1);
    const name = rng.pick(NAMES);
    const k = m * a;
    const at1 = k + c;
    const factored = `Oui : le résultat vaut ${m} × (${a}n + ${b}), pour tout entier n.`;
    const counter = `Non : avec n = 1, on trouve ${at1}, qui n’est pas un multiple de ${m}.`;
    const good = isTrue ? factored : counter;
    const wrong = [
      isTrue
        ? {
            label: counter.replace(`${at1}`, `${at1 + 1}`),
            why: `Avec n = 1, le programme donne ${at1}, un multiple de ${m}.`,
          }
        : { label: factored, why: `Développe : on n’obtient pas ${k}n + ${c}.` },
      {
        label: 'Oui : on l’a vérifié avec quelques nombres, cela suffit.',
        why: 'Des exemples ne prouvent pas une règle pour tous les nombres.',
      },
      {
        label: 'Non : on ne peut rien prouver avec une lettre.',
        why: 'La lettre représente justement tous les nombres.',
      },
    ];
    return {
      prompt: `Programme : multiplier un entier n par ${k}, puis ajouter ${c}. ${name} affirme que le résultat est toujours un multiple de ${m}. Choisis la bonne justification.`,
      ...choice(rng, good, wrong),
      hint: 'Écris le résultat avec n, puis essaie de factoriser.',
      steps: [
        `Écris le résultat : ${k}n + ${c}.`,
        isTrue ? `Écris le facteur ${m} devant : ${m}(${a}n + ${b}).` : `Essaie n = 1 : tu trouves ${at1}.`,
        isTrue
          ? `Conclus : **oui**, c’est toujours un multiple de ${m}.`
          : `Conclus : **non**, car ${fmt(at1)} n’est pas un multiple de ${m}.`,
      ],
      targetSeconds: 75,
    };
  },
);

// ——— Chercher la solution d’une équation avec un tableur ———

const row = (label: string, values: readonly number[]): Rich[] => [label, ...values.map((v) => fmt(v))];
const linear = (a: number, b: number) => `${a === 1 ? '' : a}x ${b < 0 ? MINUS : '+'} ${Math.abs(b)}`;

const tableurEquation = N(
  'm4-equation-tableur',
  'Chercher une solution avec un tableur',
  'Formuler des conjectures à l’aide d’un algorithme ou d’un tableur pour résoudre de manière exacte ou approchée une équation',
  [
    'Un tableur calcule une expression pour plein de valeurs de x.',
    'Une solution rend les deux membres égaux ; sinon, repère entre quelles valeurs ils se croisent.',
  ],
  [
    sens(
      'usage',
      'Un tableur ou un algorithme aide à deviner la solution d’une équation.',
      'Formuler des conjectures à l’aide d’un algorithme ou d’un tableur pour résoudre de manière exacte ou approchée une équation',
    ),
  ],
  (rng, level): QuestionDraft => {
    if (level <= 2) {
      const a = rng.int(2, 6);
      const b = rng.int(1, 9);
      const start = rng.int(0, 4);
      const xs = Array.from({ length: 5 }, (_, i) => start + i);
      const i = rng.int(1, 3);
      const sol = start + i;
      const target = a * sol + b;
      const ys = xs.map((x) => a * x + b);
      const others = level === 1 ? [sol - 1, sol + 1] : xs.filter((x) => x !== sol).slice(0, 3);
      return {
        prompt:
          level === 1
            ? `Lis le tableau. Choisis la valeur de x pour laquelle ${linear(a, b)} vaut ${target}.`
            : `Le tableur calcule ${linear(a, b)}. Choisis la solution de l’équation ${linear(a, b)} = ${target}.`,
        figure: { kind: 'table', rows: [row('x', xs), row(linear(a, b), ys)], header: true },
        ...choice(
          rng,
          String(sol),
          others.map((x) => ({ label: String(x), why: `Pour x = ${x}, on lit ${a * x + b}, pas ${target}.` })),
        ),
        hint: 'Cherche le résultat demandé dans la seconde ligne.',
        steps: [
          `Cherche ${target} dans la ligne des résultats.`,
          'Regarde en haut de la même colonne.',
          `Lis la valeur de x : **${sol}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const c = rng.int(1, 4);
      const a = c + rng.int(1, 4);
      const sol = rng.int(2, 8);
      const b = rng.int(1, 9);
      const d = b + (a - c) * sol;
      const first = sol - rng.int(1, 2);
      const xs = Array.from({ length: 6 }, (_, i) => first + i);
      return {
        prompt: `Écris la solution de l’équation ${linear(a, b)} = ${linear(c, d)}, à l’aide du tableau.`,
        figure: {
          kind: 'table',
          rows: [
            row('x', xs),
            row(
              linear(a, b),
              xs.map((x) => a * x + b),
            ),
            row(
              linear(c, d),
              xs.map((x) => c * x + d),
            ),
          ],
          header: true,
        },
        answer: num(sol),
        traps: traps(r(sol), [
          [a * sol + b, 'C’est le résultat commun. La solution est la valeur de x.'],
          [sol + 1, 'Dans cette colonne, les deux résultats sont différents.'],
          [d - b, 'Cherche la colonne où les deux lignes sont égales.'],
        ]),
        hint: 'Cherche la colonne où les deux résultats sont identiques.',
        steps: [
          'Compare les deux lignes colonne par colonne.',
          `Repère l’égalité : les deux valent ${a * sol + b}.`,
          `Lis la valeur de x dans cette colonne : **${sol}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      const a = rng.int(3, 7);
      const low = rng.int(2, 9);
      const rest = rng.int(1, a - 1);
      const b = rng.int(1, 9);
      const target = a * low + rest + b;
      const xs = [low - 2, low - 1, low, low + 1, low + 2];
      return {
        prompt: `L’équation ${linear(a, b)} = ${target} n’a pas de solution entière. Sa solution est entre deux entiers consécutifs. Écris le plus petit.`,
        figure: {
          kind: 'table',
          rows: [
            row('x', xs),
            row(
              linear(a, b),
              xs.map((x) => a * x + b),
            ),
          ],
          header: true,
        },
        answer: num(low),
        traps: traps(r(low), [
          [low + 1, 'C’est le plus grand des deux entiers de l’encadrement.'],
          [low - 1, `Ici, le résultat reste sous ${target} aussi à la colonne suivante.`],
          [a * low + b, 'C’est un résultat du tableau, pas une valeur de x.'],
        ]),
        hint: `Cherche où le résultat passe sous puis au-dessus de ${target}.`,
        steps: [
          `Cherche le dernier résultat plus petit que ${target} : ${a * low + b}.`,
          `Regarde le suivant : ${a * (low + 1) + b} dépasse ${target}.`,
          `Conclus : la solution est entre ${low} et ${low + 1}, donc **${low}**.`,
        ],
        targetSeconds: 60,
      };
    }
    const unit = rng.int(6, 10);
    const reduced = unit - rng.int(2, 4);
    const k = rng.int(4, 9);
    const fee = (unit - reduced) * k;
    const story = rng.pick([
      { thing: 'séances', one: 'séance', place: 'Au cinéma' },
      { thing: 'entrées', one: 'entrée', place: 'À la piscine' },
      { thing: 'parties', one: 'partie', place: 'Au bowling' },
      { thing: 'cours', one: 'cours', place: 'Au club d’escalade' },
    ]);
    const xs = [k - 3, k - 2, k + 2, k + 3];
    return {
      prompt: `${story.place} : ${unit} € par ${story.one}, ou une carte à ${fee} € puis ${reduced} € par ${story.one}. Écris à partir de combien ${story.thing === 'entrées' ? 'd’' : 'de '}${story.thing} la carte coûte strictement moins.`,
      figure: {
        kind: 'table',
        rows: [
          row(story.thing, xs),
          row(
            'sans carte (€)',
            xs.map((x) => unit * x),
          ),
          row(
            'avec carte (€)',
            xs.map((x) => fee + reduced * x),
          ),
        ],
        header: true,
      },
      answer: num(k + 1),
      traps: traps(r(k + 1), [
        [k, `Pour ${k}, les deux prix sont égaux : ce n’est pas strictement moins.`],
        [k + 2, 'Un nombre plus petit convient déjà : teste les colonnes manquantes.'],
      ]),
      hint: 'La bascule est entre deux colonnes du tableau. Essaie les valeurs manquantes.',
      steps: [
        `Repère la bascule : elle a lieu entre ${k - 2} et ${k + 2}.`,
        `Essaie ${k} : les deux tarifs valent ${unit * k} €.`,
        `Prends l’entier suivant : **${k + 1}**.`,
      ],
      targetSeconds: 90,
    };
  },
);

export const COMPLEMENTS_NOMBRES = {
  rationnels: [nombreRationnel],
  litteral: [formule, preuve, tableurEquation],
} as const;
