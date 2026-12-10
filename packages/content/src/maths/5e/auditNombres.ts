import { choice, num, traps } from '../../build.ts';
import { dec, fmt, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import { NAMES } from '../kit.ts';
import { notion, sens } from './audit.ts';

/* ——— Problèmes et vraisemblance ——— */

/** Articles achetés à plusieurs : nom au pluriel, prix en dixièmes d'euro. */
const ITEMS = [
  { many: 'cahiers', min: 12, max: 39 },
  { many: 'tickets de bus', min: 11, max: 24 },
  { many: 'places de cinéma', min: 46, max: 89 },
  { many: 'sachets de graines', min: 18, max: 42 },
  { many: 'badges du club', min: 13, max: 28 },
  { many: 'bouteilles de jus', min: 21, max: 47 },
] as const;

const money = (tenths: number) => fmt(dec(tenths, 1));

const problemes = notion(
  'm5-problemes-vraisemblance',
  'Résoudre un problème et vérifier le résultat',
  'Additionner, soustraire, multiplier et diviser pour résoudre des problèmes et contrôler la vraisemblance de son résultat',
  [
    'Avant de calculer, demande-toi ce que tu cherches : un total, un écart ou une part.',
    'Estime ensuite un **ordre de grandeur** : 6 × 3,9 est proche de 6 × 4 = 24.',
  ],
  sens(
    'usage',
    'Vérifie qu’un résultat est vraisemblable : tu repères vite un calcul qui ne tient pas.',
    'pour résoudre des problèmes et contrôler la vraisemblance de son résultat',
  ),
  (rng, level) => {
    const item = rng.pick(ITEMS);
    const name = rng.pick(NAMES);
    const price = rng.int(item.min, item.max);
    const n = rng.int(3, 8);
    if (level === 1) {
      const kind = rng.pick(['total', 'part', 'ecart'] as const);
      const total = n * price;
      const q =
        kind === 'total'
          ? `${n} ${item.many} coûtent ${money(price)} € l’unité. Choisis le calcul du prix total.`
          : kind === 'part'
            ? `${n} ${item.many} identiques coûtent ${money(total)} € en tout. Choisis le calcul du prix d’une unité.`
            : `${name} a ${money(total)} € et dépense ${money(price)} €. Choisis le calcul de ce qui reste.`;
      const [a, b] = kind === 'total' ? [n, price] : [total, kind === 'part' ? n : price];
      const A = kind === 'total' ? String(a) : money(a);
      const B = kind === 'part' ? String(b) : money(b);
      const good = kind === 'total' ? `${A} × ${B}` : kind === 'part' ? `${A} ÷ ${B}` : `${A} − ${B}`;
      const others = [`${A} + ${B}`, `${A} × ${B}`, `${A} − ${B}`, `${A} ÷ ${B}`].filter((o) => o !== good);
      return {
        prompt: q,
        ...choice(
          rng,
          good,
          others.slice(0, 2).map((label) => ({
            label,
            why: label.includes('+')
              ? 'Additionner réunit deux quantités : ce n’est pas la question posée.'
              : label.includes('×')
                ? 'Multiplier répète une quantité : ce n’est pas la question posée.'
                : label.includes('−')
                  ? 'Soustraire donne un écart : ce n’est pas la question posée.'
                  : 'Diviser partage en parts égales : ce n’est pas la question posée.',
          })),
        ),
        hint: 'Demande-toi si tu cherches un total, une part ou un reste.',
        steps: [
          'Lis la question et repère ce que tu cherches.',
          'Choisis l’opération : total répété, partage égal ou argent enlevé.',
          `Écris le calcul : **${good}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      const count = rng.int(11, 48);
      // Prix proche de celui de l'article, pour rester réaliste.
      const unit = rng.pick([19, 29, 39, 49, 21, 31, 41].filter((u) => u >= item.min - 2 && u <= item.max + 2));
      const rounded = Math.round(unit / 10);
      const near = Math.round(count / 10) * 10;
      const good = near * rounded;
      return {
        prompt: `${count} ${item.many} à ${money(unit)} € l’unité. Choisis l’ordre de grandeur du prix total.`,
        ...choice(rng, `${good} €`, [
          { label: `${good * 10} €`, why: 'C’est dix fois trop grand : vérifie la virgule.' },
          { label: `${fmt(dec(good, 1))} €`, why: 'C’est dix fois trop petit : le total dépasse largement ce nombre.' },
          { label: `${near + rounded} €`, why: 'Il faut multiplier les valeurs arrondies, pas les additionner.' },
        ]),
        hint: 'Arrondis les deux nombres, puis multiplie de tête.',
        steps: [
          `Arrondis le nombre d’articles : ${count} est proche de ${near}.`,
          `Arrondis le prix : ${money(unit)} € est proche de ${rounded} €.`,
          `Multiplie de tête : ${near} × ${rounded} = ${good}, donc environ **${good} €**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      const total = n * price;
      return {
        prompt: `${name} achète ${n} ${item.many} à ${money(price)} € l’unité. Calcule le prix total (en €).`,
        answer: num(dec(total, 1)),
        traps: traps(dec(total, 1), [
          [dec(n * 10 + price, 1), 'Chaque article a le même prix : multiplie au lieu d’additionner.'],
          [r(total), 'La virgule est oubliée : estime d’abord le total.'],
        ]),
        hint: 'Le même prix revient plusieurs fois.',
        steps: [
          `Repère la répétition : ${n} fois ${money(price)} €.`,
          `Multiplie : ${n} × ${money(price)} = ${money(total)}.`,
          `Vérifie l’ordre de grandeur : ${n} × ${Math.round(price / 10)} = ${n * Math.round(price / 10)}. Réponse : **${money(total)} €**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      const total = n * price;
      const bill = (Math.floor(total / 100) + 1) * 100;
      const change = bill - total;
      return {
        prompt: `${name} achète ${n} ${item.many} à ${money(price)} € l’unité et paie avec ${money(bill)} €. Calcule la monnaie rendue (en €).`,
        answer: num(dec(change, 1)),
        traps: traps(dec(change, 1), [
          [dec(bill - price, 1), `Tu n’as payé qu’un article : il y en a ${n}.`],
          [dec(total, 1), 'C’est le prix payé : il reste à calculer la monnaie.'],
        ]),
        hint: 'Il faut deux étapes : le prix de tous les articles, puis ce qui reste.',
        steps: [
          `Calcule le prix total : ${n} × ${money(price)} = ${money(total)} €.`,
          `Enlève ce prix de l’argent donné : ${money(bill)} − ${money(total)} = ${money(change)}.`,
          `Écris la monnaie rendue : **${money(change)} €**.`,
        ],
        targetSeconds: 55,
      };
    }
    const people = rng.int(4, 9);
    const ticket = rng.int(35, 90);
    const busShare = rng.int(80, 250);
    const share = ticket + busShare;
    const bus = busShare * people;
    return {
      prompt: `${people} amis partent en sortie. Le minibus coûte ${money(bus)} € pour le groupe, et chaque entrée ${money(ticket)} €. Ils partagent tout à parts égales. Calcule la part de chacun (en €).`,
      answer: num(dec(share, 1)),
      traps: traps(dec(share, 1), [
        [dec(bus + ticket, 1), 'Le minibus est payé pour tout le groupe : partage son prix.'],
        [dec(bus + ticket * people, 1), 'C’est le total du groupe : il reste à le partager.'],
      ]),
      hint: 'Le minibus se partage ; l’entrée se paie une fois par personne.',
      steps: [
        `Partage le minibus : ${money(bus)} ÷ ${people} = ${money(share - ticket)} €.`,
        `Ajoute l’entrée de chacun : ${money(share - ticket)} + ${money(ticket)} = ${money(share)} €.`,
        `Vérifie : ${people} × ${money(share)} = ${money(share * people)} €, le coût total.`,
        `Écris la part : **${money(share)} €**.`,
      ],
      targetSeconds: 75,
    };
  },
);

/* ——— Contre-exemple ——— */

interface Claim {
  readonly text: string;
  /** Vrai si le nombre fait partie des nombres dont parle la phrase. */
  readonly concerns: (n: number) => boolean;
  /** Vrai si le nombre respecte la propriété annoncée. */
  readonly holds: (n: number) => boolean;
}
const all = () => true;
const CLAIMS: readonly Claim[] = [
  { text: 'Tout multiple de 3 est un multiple de 6.', concerns: (n) => n % 3 === 0, holds: (n) => n % 6 === 0 },
  { text: 'Tout multiple de 2 est un multiple de 4.', concerns: (n) => n % 2 === 0, holds: (n) => n % 4 === 0 },
  { text: 'Tout multiple de 5 se termine par 5.', concerns: (n) => n % 5 === 0, holds: (n) => n % 10 === 5 },
  { text: 'Tout nombre impair est un multiple de 3.', concerns: (n) => n % 2 === 1, holds: (n) => n % 3 === 0 },
  {
    text: 'Le double d’un nombre entier est toujours plus grand que ce nombre.',
    concerns: all,
    holds: (n) => 2 * n > n,
  },
  {
    text: 'Tout nombre entier qui se termine par 3 est divisible par 3.',
    concerns: (n) => n % 10 === 3,
    holds: (n) => n % 3 === 0,
  },
  { text: 'Tout multiple de 3 est un multiple de 9.', concerns: (n) => n % 3 === 0, holds: (n) => n % 9 === 0 },
  {
    text: 'Le carré d’un nombre entier est toujours plus grand que son double.',
    concerns: all,
    holds: (n) => n * n > 2 * n,
  },
];
const RANGE = Array.from({ length: 80 }, (_, n) => n);
const counters = (c: Claim) => RANGE.filter((n) => c.concerns(n) && !c.holds(n));

const TRUE_CLAIMS = [
  'Tout multiple de 6 est un multiple de 3.',
  'Tout multiple de 10 est un multiple de 5.',
  'La somme de deux nombres pairs est paire.',
  'Tout multiple de 9 est un multiple de 3.',
  'La somme de deux nombres impairs est paire.',
  'Tout multiple de 4 est pair.',
];

const whyNot = (c: Claim, n: number) =>
  c.concerns(n)
    ? `${n} respecte la phrase : ce n’est pas un contre-exemple.`
    : `La phrase ne parle pas de ${n} : il ne peut pas la contredire.`;

function pickNumbers(rng: Rng, c: Claim, count: number) {
  const bad = rng.pick(counters(c).slice(0, 8));
  const others = rng.shuffle(RANGE.slice(2, 40).filter((n) => !(c.concerns(n) && !c.holds(n))));
  const respects = others.filter((n) => c.concerns(n));
  const outside = others.filter((n) => !c.concerns(n));
  return { bad, wrong: [...respects.slice(0, 2), ...outside, ...respects.slice(2)].slice(0, count) };
}

const contreExemple = notion(
  'm5-contre-exemple',
  'Prouver qu’une phrase est fausse',
  'Utiliser un contre-exemple pour démontrer qu’une assertion est fausse',
  [
    'Un **contre-exemple** est un cas dont parle la phrase, mais qui la contredit.',
    'Un seul suffit pour prouver qu’elle est fausse ; des exemples qui marchent ne prouvent rien.',
  ],
  sens(
    'savais-tu',
    'Le contre-exemple est l’un des types de raisonnement que tu découvres au collège.',
    'différents types de raisonnements (déductif, par l’absurde, par contre-exemple, etc.)',
  ),
  (rng, level) => {
    const claim = rng.pick(CLAIMS);
    if (level === 1 || level === 2) {
      const { bad, wrong } = pickNumbers(rng, claim, level === 1 ? 2 : 3);
      return {
        prompt: `On affirme : « ${claim.text} » ${level === 1 ? 'Choisis le nombre qui prouve que c’est faux.' : 'Choisis le seul contre-exemple parmi ces nombres.'}`,
        ...choice(
          rng,
          String(bad),
          wrong.map((n) => ({ label: String(n), why: whyNot(claim, n) })),
        ),
        hint: 'Cherche un nombre dont parle la phrase, puis regarde si elle marche pour lui.',
        steps: [
          'Lis la phrase et repère de quels nombres elle parle.',
          'Essaie chaque nombre : la phrase doit parler de lui.',
          `Garde celui qui la contredit : **${bad}**.`,
        ],
        targetSeconds: level === 1 ? 25 : 35,
      };
    }
    if (level === 3) {
      const first = counters(claim)[0] ?? 0;
      const lure = RANGE.slice(1).find((n) => claim.concerns(n) && claim.holds(n) && n !== first) ?? first + 1;
      const next = counters(claim)[1];
      return {
        prompt: `« ${claim.text} » Écris le plus petit nombre entier positif ou nul qui prouve que c’est faux.`,
        answer: num(first),
        traps: traps(r(first), [
          [lure, whyNot(claim, lure)],
          ...(next === undefined
            ? []
            : [[next, 'C’est bien un contre-exemple, mais il en existe un plus petit.'] as [number, string]]),
        ]),
        hint: 'Essaie les nombres dont parle la phrase, dans l’ordre, en partant de zéro.',
        steps: [
          'Écris dans l’ordre les nombres dont parle la phrase.',
          'Vérifie la phrase pour chacun, en commençant par le plus petit.',
          `Garde le premier qui la contredit : **${first}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 4) {
      const witness = rng.pick(counters(claim).slice(0, 4));
      const truths = rng.shuffle(TRUE_CLAIMS).slice(0, 3);
      return {
        prompt: 'Une seule de ces phrases est fausse. Choisis-la.',
        ...choice(
          rng,
          claim.text,
          truths.map((label) => ({
            label,
            why: 'Cette phrase est vraie : aucun contre-exemple n’existe, même après plusieurs essais.',
          })),
        ),
        hint: 'Pour chaque phrase, cherche un cas qui la contredit.',
        steps: [
          'Essaie plusieurs nombres sur chaque phrase.',
          'Garde la phrase contredite : un seul nombre suffit.',
          `Regarde le nombre ${witness} : il contredit **${claim.text}**`,
        ],
        targetSeconds: 60,
      };
    }
    const name = rng.pick(NAMES);
    const k = rng.int(2, 9);
    const lucky = k;
    const test = rng.pick([k + 1, k + 2, k + 3]);
    return {
      prompt: `${name} essaie x = ${lucky} : x × x = ${k} × x est vrai. On en conclut que c’est vrai pour tout nombre x. Choisis la bonne réponse.`,
      ...choice(rng, `Faux : avec x = ${test}, les deux côtés sont différents.`, [
        { label: `Vrai : l’essai avec x = ${lucky} le prouve.`, why: 'Un exemple qui marche ne prouve rien.' },
        {
          label: `Faux : avec x = 0, les deux côtés sont différents.`,
          why: 'Avec x = 0, les deux côtés valent 0 : l’égalité est vraie.',
        },
        {
          label: `Vrai : x = 0 marche aussi, deux essais suffisent.`,
          why: 'Même deux essais réussis ne prouvent pas une règle générale.',
        },
      ]),
      hint: 'Essaie un autre nombre que celui choisi.',
      steps: [
        `Remplace x par ${test} à gauche : ${test} × ${test} = ${test * test}.`,
        `Remplace x par ${test} à droite : ${k} × ${test} = ${k * test}.`,
        `Compare : les résultats diffèrent, donc la phrase est **fausse**.`,
      ],
      targetSeconds: 60,
    };
  },
);

/* ——— Démontrer avec le calcul littéral ——— */

const demontrer = notion(
  'm5-demontrer-litteral',
  'Démontrer avec une lettre',
  'Démontrer une propriété générale par le calcul littéral. Formuler des conjectures en s’appuyant sur un langage algorithmique ou un tableur',
  [
    'Des essais donnent une idée, appelée **conjecture** : elle n’est pas encore prouvée.',
    'Pour la prouver, remplace le nombre de départ par n et transforme l’expression.',
  ],
  sens(
    'savais-tu',
    'En maths, une idée devient sûre quand un raisonnement la prouve, pas après quelques essais.',
    'les mathématiques relèvent d’un raisonnement rigoureux fondé sur des preuves',
  ),
  (rng, level) => {
    const k = rng.int(2, 9);
    const b = rng.int(2, 9);
    if (level === 1) {
      return {
        prompt: `n est un entier. Choisis l’expression qui donne toujours un multiple de ${k}.`,
        ...choice(rng, `${k} × (n + ${b})`, [
          { label: `n + ${k * b}`, why: `On ne voit pas de facteur ${k} qui multiplie tout.` },
          { label: `${k} × n + ${b * k + 1}`, why: `Le nombre ajouté n’est pas un multiple de ${k}.` },
        ]),
        hint: `Un multiple de ${k} s’écrit ${k} × un entier.`,
        steps: [
          `Cherche une écriture de la forme ${k} × un nombre entier.`,
          `Vérifie que ${k} multiplie toute l’expression.`,
          `Choisis **${k} × (n + ${b})**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      const rows = [1, 2, 3, 4];
      const f = (n: number) => k * n + b;
      return {
        prompt: 'Un tableur donne ces résultats. Choisis la formule qu’on peut conjecturer.',
        figure: {
          kind: 'table',
          header: true,
          rows: [
            ['n', ...rows.map(String)],
            ['résultat', ...rows.map((n) => String(f(n)))],
          ],
        },
        ...choice(
          rng,
          `${k} × n + ${b}`,
          [
            { label: `${k + b} × n`, why: 'Cette formule marche seulement pour la première colonne.' },
            { label: `n + ${k + b - 1}`, why: 'D’une colonne à l’autre, le résultat augmente de plus de 1.' },
            { label: `${b} × n + ${k}`, why: 'Les deux nombres sont échangés : essaie la deuxième colonne.' },
          ].filter((o) => rows.some((n) => evaluate(o.label, n) !== f(n))),
        ),
        hint: 'Regarde de combien augmente le résultat quand n augmente de 1.',
        steps: [
          `Calcule les écarts : le résultat augmente de ${k} à chaque colonne.`,
          `Compare avec ${k} × n : il manque toujours ${b}.`,
          `Écris la formule conjecturée : **${k} × n + ${b}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 3) {
      const c = rng.int(2, 9);
      return {
        prompt: `Programme : choisis un nombre n, ajoute ${b}, multiplie par ${c}, puis enlève ${c * b}. Le résultat vaut … × n. Écris le nombre manquant.`,
        answer: num(c),
        traps: traps(r(c), [
          [b, `${b} disparaît à la fin : regarde ce qui multiplie n.`],
          [c * b, `${c * b} est le nombre enlevé, pas ce qui multiplie n.`],
        ]),
        hint: 'Écris chaque étape avec n, puis développe.',
        steps: [
          `Écris les deux premières étapes : (n + ${b}) × ${c}.`,
          `Écris sans parenthèses : ${c} × n + ${c * b}.`,
          `Enlève ${c * b} : il reste **${c}** × n.`,
        ],
        targetSeconds: 60,
      };
    }
    if (level === 4) {
      const m = rng.pick([3, 5]);
      const added = (m * (m - 1)) / 2;
      const start = rng.pick(['n', 'x', 'a', 't']);
      const terms = Array.from({ length: m }, (_, i) => (i === 0 ? start : `(${start} + ${i})`)).join(' + ');
      const proof = [
        `Les ${m} entiers qui se suivent sont ${start}, ${start} + 1 et les suivants.`,
        `Leur somme est ${terms}.`,
        `On réduit : ${m} × ${start} + ${added}.`,
        `On factorise : ${m} × (${start} + ${added / m}), un multiple de ${m}.`,
      ];
      const items = rng.shuffle(proof);
      if (items.every((x, i) => x === proof[i])) items.reverse();
      return {
        prompt: `Range les étapes qui prouvent que la somme de ${m} entiers qui se suivent est un multiple de ${m}. Le premier s’appelle ${start}.`,
        answer: { kind: 'order', items, correct: proof.map((p) => items.indexOf(p)) },
        hint: 'Une preuve nomme les nombres avant de les additionner.',
        steps: [
          'Commence par nommer les nombres avec une lettre.',
          'Écris leur somme, puis réduis-la.',
          `Termine en factorisant par **${m}**.`,
        ],
        targetSeconds: 75,
      };
    }
    const g = rng.int(1, 9);
    const letter = rng.pick(['n', 'x', 'a']);
    const sum = 3 * g + 3;
    return {
      prompt: `On additionne ${letter}, ${letter} + ${g} et ${letter} + ${2 * g + 3}. Complète la preuve que la somme est un multiple de 3.`,
      answer: {
        kind: 'cloze',
        parts: ['La somme vaut ', ` × ${letter} + `, `, soit 3 × (${letter} + `, ').'],
        blanks: [
          { mode: 'text', accepted: ['3'] },
          { mode: 'text', accepted: [String(sum)] },
          { mode: 'text', accepted: [String(g + 1)] },
        ],
      },
      hint: `Compte les ${letter}, puis additionne les nombres seuls.`,
      steps: [
        `Compte les lettres : il y a trois fois ${letter}.`,
        `Ajoute les nombres : ${g} + ${2 * g + 3} = ${sum}.`,
        `Mets 3 en facteur : 3 × ${letter} + ${sum} = **3 × (${letter} + ${g + 1})**.`,
      ],
      targetSeconds: 80,
    };
  },
);

/** Valeur d'une proposition « a × n + b » (ou « a × n », « n + b ») pour écarter les formules justes. */
function evaluate(label: string, n: number): number {
  const m = /^(?:(\d+) × )?n(?: \+ (\d+))?$/.exec(label);
  return Number(m?.[1] ?? 1) * n + Number(m?.[2] ?? 0);
}

/* ——— Modéliser par une équation ——— */

const ASK: Partial<Record<number, string>> = {
  1: 'x est le nombre cherché. Choisis l’équation.',
  2: 'Appelle x l’inconnue, puis choisis la bonne équation.',
};

/** Erreur d'opération, selon que l'histoire ajoute (true) ou multiplie (false). */
const WRONG_OPERATION = {
  true: 'Ici on a ajouté : soustrais, ne divise pas.',
  false: 'Ici on a multiplié : divise, ne soustrais pas.',
} as const;

const modeliser = notion(
  'm5-modeliser-equation',
  'Mettre un problème en équation',
  'Modéliser des problèmes relevant des opérations à trous par des équations du type ax = c ou x + b = c',
  [
    'Choisis la lettre x pour l’**inconnue**, le nombre que tu cherches.',
    'Traduis l’histoire : « 4 fois x font 12 » s’écrit 4x = 12.',
  ],
  sens(
    'histoire',
    'Al Khwarizmi appelait « la chose » le nombre qu’on cherche dans un problème.',
    'Al Khwarizmi pour qui la résolution des problèmes fait appel à la « chose » qu’on cherche',
  ),
  (rng, level) => {
    const name = rng.pick(NAMES);
    const a = rng.int(3, 9);
    const x = level === 4 ? rng.int(12, 95) / 10 : rng.int(4, 30);
    const tx = (v: number) => fmt(dec(Math.round(v * 10), 1));
    const added = rng.int(5, 40);
    const additive = rng.next() < 0.5;
    const what = rng.pick(['billes', 'cartes', 'images', 'perles']);
    const bought = rng.pick(['livres', 'stylos', 'gâteaux', 'magnets']);
    const ribbon = level === 4;
    const story = !additive
      ? `${name} achète ${a} ${bought} au même prix, pour ${tx(a * x)} € en tout.`
      : ribbon
        ? `${name} a un ruban. En ajoutant ${added} cm, sa longueur devient ${tx(x + added)} cm.`
        : `${name} avait des ${what}. Après en avoir reçu ${added}, le total est de ${tx(x + added)} ${what}.`;
    const good = additive ? `x + ${added} = ${tx(x + added)}` : `${a}x = ${tx(a * x)}`;
    if (level <= 2) {
      const total = additive ? tx(x + added) : tx(a * x);
      const k = additive ? added : a;
      const wrong = [
        {
          label: additive ? `${k}x = ${total}` : `x + ${k} = ${total}`,
          why: 'Cette opération ne suit pas l’histoire.',
        },
        { label: `x = ${total} + ${k}`, why: 'Le total est déjà le résultat : x ne le dépasse pas.' },
        { label: `x − ${k} = ${total}`, why: 'Rien n’est retiré dans cette histoire.' },
      ];
      return {
        prompt: `${story} ${ASK[level]}`,
        ...choice(rng, good, wrong.slice(0, level === 1 ? 2 : 3)),
        hint: 'Dis la phrase avec « x » à la place du nombre inconnu.',
        steps: [
          'Nomme x le nombre que tu cherches.',
          additive ? `Ajoute à x ce qui a été reçu : x + ${added}.` : `Multiplie le prix x par ${a} : ${a}x.`,
          `Écris l’égalité avec le total : **${good}**.`,
        ],
        targetSeconds: level === 1 ? 25 : 35,
      };
    }
    if (level <= 4) {
      const total = additive ? x + added : a * x;
      return {
        prompt: `${story} ${additive ? (ribbon ? 'Calcule la longueur au départ (en cm).' : `Calcule le nombre de ${what} au départ.`) : 'Calcule le prix d’un objet (en €).'}`,
        answer: num(dec(Math.round(x * 10), 1)),
        traps: traps(dec(Math.round(x * 10), 1), [
          [
            dec(Math.round((additive ? total + added : total * a) * 10), 1),
            'Pour retrouver x, fais l’opération contraire.',
          ],
          [dec(Math.round((additive ? total / added : total - a) * 10), 1), WRONG_OPERATION[`${additive}`]],
        ]),
        hint: 'Écris d’abord une équation avec x, puis fais l’opération inverse.',
        steps: [
          `Écris l’équation : ${good}.`,
          additive ? `Soustrais ${added} : x = ${tx(total)} − ${added}.` : `Divise par ${a} : x = ${tx(total)} ÷ ${a}.`,
          `Vérifie dans l’histoire, puis écris **${tx(x)}**.`,
        ],
        targetSeconds: level === 3 ? 45 : 55,
      };
    }
    const shapes = [
      { sides: 3, name: 'triangle équilatéral' },
      { sides: 4, name: 'carré' },
      { sides: 5, name: 'pentagone aux côtés égaux' },
      { sides: 6, name: 'hexagone aux côtés égaux' },
    ];
    const s = rng.pick(shapes);
    const side = rng.int(15, 120) / 10;
    const perimeter = Math.round(s.sides * side * 10) / 10;
    return {
      prompt: `Avec une ficelle de ${tx(perimeter)} cm, ${name} forme exactement un ${s.name}. Calcule la longueur d’un côté (en cm).`,
      answer: num(dec(Math.round(side * 10), 1)),
      traps: traps(dec(Math.round(side * 10), 1), [
        [dec(Math.round((perimeter - s.sides) * 10), 1), 'Les côtés se multiplient par leur nombre : divise.'],
        [dec(Math.round(perimeter * s.sides * 10), 1), 'Un côté est plus court que toute la ficelle.'],
      ]),
      hint: 'Combien de côtés égaux se partagent la ficelle ?',
      steps: [
        `Nomme x la longueur d’un côté, puis compte ${s.sides} côtés.`,
        `Écris l’équation : ${s.sides}x = ${tx(perimeter)}.`,
        `Divise par ${s.sides} : le côté mesure **${tx(side)} cm**.`,
      ],
      targetSeconds: 60,
    };
  },
);

export const NOMBRES_AUDIT = { problemes, contreExemple, demontrer, modeliser };
