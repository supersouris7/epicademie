import { choice, distinct, fraction, num, traps } from '../../build.ts';
import { frac, r, rawFrac } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure, QuestionDraft, Skill } from '../../types.ts';
import { NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { cinqNiveaux, parNiveau, signes } from './niveaux.ts';

/**
 * « Les fractions » au CM2, 5 niveaux (lot ma-cm2-n01). Programme du cycle 3 (17 avril 2025) :
 * dénominateurs ≤ 60 ; la fraction est aussi un opérateur (« deux tiers de 12 € ») ; produit d'un entier et
 * d'une fraction ; les multiples et diviseurs servent à comparer, additionner et soustraire des fractions.
 */

/** Noms des parts, au pluriel, par dénominateur. */
const PARTS: Readonly<Record<number, string>> = {
  3: 'tiers',
  4: 'quarts',
  5: 'cinquièmes',
  6: 'sixièmes',
  7: 'septièmes',
  8: 'huitièmes',
  9: 'neuvièmes',
  10: 'dixièmes',
  11: 'onzièmes',
  12: 'douzièmes',
  15: 'quinzièmes',
  20: 'vingtièmes',
  30: 'trentièmes',
  60: 'soixantièmes',
};
const MOTS = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze'];

const s = (n: number) => (n > 1 ? 's' : '');
const pgcd = (a: number, b: number): number => (b === 0 ? a : pgcd(b, a % b));
/** Numérateur de 2 à d − 1, premier avec d : la fraction n'est pas réductible (« deux tiers », pas « deux sixièmes »). */
const numerateur = (rng: Rng, d: number) =>
  rng.pick(Array.from({ length: d - 2 }, (_, i) => i + 2).filter((n) => pgcd(n, d) === 1));

/** Bande partagée en `d` cases égales, `n` cases pleines (formes, pas seulement des couleurs). */
const bande = (n: number, d: number) => Array.from({ length: d }, (_, i) => (i < n ? '■' : '□'));
const figureBande = (n: number, d: number): Figure => ({ kind: 'table', header: false, rows: [bande(n, d)] });

/** La correction affiche la fraction réduite : on dit pourquoi c'est la même quantité. */
const memeQuantite = (n: number, d: number) => {
  const q = r(n, d);
  return q.d === d ? '' : ` Remarque : c’est autant que ${frac(q)}.`;
};

/** Propositions de fractions sans doublon de valeur, sans la bonne réponse. */
const autres = (good: [number, number], list: readonly (readonly [number, number, string])[]) =>
  list
    .filter(([n, d], i) => {
      const v = n / d;
      return v !== good[0] / good[1] && list.findIndex(([n2, d2]) => n2 / d2 === v) === i;
    })
    .map(([n, d, why]) => ({ label: rawFrac(n, d), why }));

// ——— Lire et représenter ———

const lireNiveau1 = (rng: Rng): QuestionDraft => {
  const d = rng.int(3, 8);
  const n = rng.int(1, d - 1);
  return {
    prompt: 'La bande est partagée en parts égales. Quelle fraction de la bande est pleine (■) ?',
    figure: figureBande(n, d),
    ...choice(rng, rawFrac(n, d), [
      { label: rawFrac(n, d - n), why: 'En bas, on écrit le nombre de parts en tout, pas seulement les parts vides.' },
      { label: rawFrac(d, n), why: 'C’est à l’envers : les parts prises vont en haut.' },
    ]),
    hint: 'Compte toutes les cases, puis les cases pleines.',
    steps: [
      `Compte toutes les parts : il y en a ${d}.`,
      `Compte les parts pleines : il y en a ${n}.`,
      `Écris ${n} en haut et ${d} en bas : **${rawFrac(n, d)}**.`,
    ],
    targetSeconds: 15,
  };
};

const lireNiveau2 = (rng: Rng): QuestionDraft => {
  const d = rng.pick([5, 6, 7, 8, 9, 10, 11, 12, 15, 20, 30, 60]);
  const n = rng.int(2, Math.min(d - 1, 10));
  return {
    prompt: `Quelle fraction se lit « ${MOTS[n]} ${PARTS[d]} » ?`,
    ...choice(rng, rawFrac(n, d), [
      { label: rawFrac(d, n), why: `« ${PARTS[d]} » donne le nombre du bas, pas celui du haut.` },
      { label: rawFrac(n, d + n), why: `Le nombre du bas est donné par « ${PARTS[d]} » : c’est ${d}.` },
      { label: rawFrac(n - 1, d), why: `On a pris ${MOTS[n]} parts : le nombre du haut est ${n}.` },
    ]),
    hint: 'Le premier mot donne le nombre du haut, le second le nombre du bas.',
    steps: [
      `Lis le premier mot : « ${MOTS[n]} ». Écris ${n} en haut.`,
      `Lis le second mot : « ${PARTS[d]} ». Écris ${d} en bas.`,
      `Choisis la fraction **${rawFrac(n, d)}**.`,
    ],
    targetSeconds: 20,
  };
};

const lireNiveau3 = (rng: Rng): QuestionDraft => {
  const d = rng.int(5, 20);
  const n = rng.int(1, d - 1);
  const what = rng.pick(['une pizza', 'une tarte', 'un gâteau', 'un ruban']);
  return {
    prompt: `On partage ${what} en ${d} parts égales. Tu en prends ${n}. Écris la fraction que tu as prise.`,
    answer: fraction(r(n, d)),
    traps: traps(r(n, d), [
      [r(d, n), 'Le nombre de parts en tout va en bas.'],
      [r(n, d - n), 'En bas : toutes les parts, même celles que tu as prises.'],
    ]),
    hint: 'En bas : les parts en tout. En haut : les parts prises.',
    steps: [
      `Compte les parts en tout : ${d}. Mets ce nombre en bas.`,
      `Compte les parts prises : ${n}. Mets ce nombre en haut.`,
      `Écris la fraction : **${rawFrac(n, d)}**.${memeQuantite(n, d)}`,
    ],
    targetSeconds: 25,
  };
};

const lireNiveau4 = (rng: Rng): QuestionDraft => {
  const d = rng.int(21, 60);
  const n = rng.int(2, d - 2);
  const rest = d - n;
  return {
    prompt: `Un mur a ${d} carreaux de même taille. ${n} carreaux sont peints. Écris la fraction du mur qui n’est PAS peinte.`,
    answer: fraction(r(rest, d)),
    traps: traps(r(rest, d), [
      [r(n, d), 'Ça, c’est la partie peinte.'],
      [r(rest, n), `En bas : tous les carreaux du mur, soit ${d}.`],
    ]),
    hint: 'Commence par compter les carreaux non peints.',
    steps: [
      `Calcule les carreaux non peints : ${d} − ${n} = ${rest}.`,
      `Compte tous les carreaux du mur : ${d}.`,
      `Écris la fraction : **${rawFrac(rest, d)}**.${memeQuantite(rest, d)}`,
    ],
    targetSeconds: 40,
  };
};

const lireNiveau5 = (rng: Rng): QuestionDraft => {
  const rows = rng.int(3, 6);
  const cols = rng.int(5, Math.min(10, Math.floor(60 / rows)));
  const d = rows * cols;
  const a = rng.int(2, Math.floor(d / 2) - 1);
  const b = rng.int(2, Math.floor(d / 2) - 1);
  const rest = d - a - b;
  const [x, y] = distinct(rng, 2, () => rng.pick(NAMES));
  return {
    prompt: `Une tablette a ${rows} rangées de ${cols} carrés égaux. ${x} en mange ${a}, ${y} en mange ${b}. Quelle fraction de la tablette reste-t-il ?`,
    answer: fraction(r(rest, d)),
    traps: traps(r(rest, d), [
      [r(a + b, d), 'Ça, c’est la partie mangée.'],
      [r(rest, rows + cols), `La tablette compte ${rows} × ${cols} carrés, pas ${rows} + ${cols}.`],
    ]),
    hint: 'Combien de carrés en tout ? Combien en reste-t-il ?',
    steps: [
      `Calcule tous les carrés : ${rows} × ${cols} = ${d}.`,
      `Enlève les carrés mangés : ${d} − ${a} − ${b} = ${rest}.`,
      `Écris la fraction qui reste : **${rawFrac(rest, d)}**.${memeQuantite(rest, d)}`,
    ],
    targetSeconds: 75,
  };
};

// ——— Fraction plus grande que 1 ———

const grandeNiveau1 = (rng: Rng): QuestionDraft => {
  const d = rng.int(3, 9);
  const good = rawFrac(d + rng.int(1, d - 1), d);
  return {
    prompt: 'Quelle fraction est plus grande que 1 ?',
    ...choice(rng, good, [
      { label: rawFrac(rng.int(1, d - 1), d), why: 'Le nombre du haut est plus petit que celui du bas : moins de 1.' },
      { label: rawFrac(d, d), why: `Avec ${d} parts sur ${d}, on a exactement 1, pas plus.` },
    ]),
    hint: `Rappelle-toi : 1, c’est ${rawFrac(d, d)}. Cherche une fraction avec plus de parts.`,
    steps: [
      `Rappelle-toi : ${rawFrac(d, d)} = 1.`,
      `Cherche une fraction avec plus de ${d} parts.`,
      `Choisis **${good}** : elle dépasse 1.`,
    ],
    targetSeconds: 15,
  };
};

const grandeNiveau2 = (rng: Rng): QuestionDraft => {
  const d = rng.int(4, 12);
  const e = rng.int(1, 3);
  const rest = rng.pick(Array.from({ length: d - 1 }, (_, i) => i + 1).filter((x) => x !== e));
  const n = e * d + rest;
  const other = rest === 1 ? 2 : rest - 1;
  const good = `${e} + ${rawFrac(rest, d)}`;
  return {
    prompt: `Quelle écriture est égale à ${rawFrac(n, d)} ?`,
    ...choice(rng, good, [
      { label: `${e + 1} + ${rawFrac(rest, d)}`, why: `${e + 1} unités demandent ${(e + 1) * d} parts : trop.` },
      { label: `${e} + ${rawFrac(other, d)}`, why: `Après ${e * d} parts, il en reste ${rest}, pas ${other}.` },
      { label: `${rest} + ${rawFrac(e, d)}`, why: 'Tu as échangé le nombre d’unités et les parts qui restent.' },
    ]),
    hint: `Combien de fois ${d} tient dans ${n} ?`,
    steps: [
      `Cherche combien de fois ${d} tient dans ${n} : ${e} fois.`,
      `Calcule ce qui reste : ${n} − ${e * d} = ${rest}.`,
      `Choisis **${good}**.`,
    ],
    targetSeconds: 25,
  };
};

const grandeNiveau3 = (rng: Rng): QuestionDraft => {
  const d = rng.int(5, 20);
  const e = rng.int(2, 5);
  const rest = rng.int(1, d - 1);
  const n = e * d + rest;
  if (rng.int(0, 1) === 0) {
    return {
      prompt: `Complète : ${rawFrac(n, d)} = … + ${rawFrac(rest, d)}. Quel est l’entier ?`,
      answer: num(e),
      traps: traps(r(e), [
        [n - rest, `${n - rest} est un nombre de parts. Regroupe-les par ${d} pour trouver les unités.`],
        [n, `${n} est le numérateur, pas le nombre d’unités.`],
      ]),
      hint: `Combien de fois ${d} tient dans ${n} ?`,
      steps: [
        `Cherche combien de fois ${d} tient dans ${n}.`,
        `Calcule : ${d} × ${e} = ${d * e}, et il reste ${rest}.`,
        `Écris l’entier : **${e}**.`,
      ],
      targetSeconds: 30,
    };
  }
  return {
    prompt: `Écris ${e} + ${rawFrac(rest, d)} avec une seule fraction.`,
    answer: fraction(r(n, d)),
    traps: traps(r(n, d), [
      [r(e + rest, d), `${e} unités, ce sont ${e * d} parts, pas ${e}.`],
      [r(e * rest, d), 'On ajoute les parts, on ne les multiplie pas.'],
    ]),
    hint: `Transforme ${e} en parts : combien de parts dans ${e} unités ?`,
    steps: [
      `Transforme ${e} en parts : ${e} = ${rawFrac(e * d, d)}.`,
      `Ajoute les parts : ${e * d} + ${rest} = ${n}.`,
      `Écris la fraction : **${rawFrac(n, d)}**.${memeQuantite(n, d)}`,
    ],
    targetSeconds: 35,
  };
};

const grandeNiveau4 = (rng: Rng): QuestionDraft => {
  const d = rng.int(21, 60);
  const e = rng.int(2, 5);
  const rest = rng.int(1, d - 1);
  const n = e * d + rest;
  const trou = (v: number) => ({ mode: 'text' as const, accepted: [String(v)] });
  return {
    prompt: `Écris ${rawFrac(n, d)} comme un entier plus une fraction plus petite que 1.`,
    answer: {
      kind: 'cloze',
      parts: ['Entier : ', ` ; numérateur de la fraction (dénominateur ${d}) : `, ''],
      blanks: [trou(e), trou(rest)],
    },
    hint: `Combien de paquets de ${d} parts peux-tu faire avec ${n} parts ?`,
    steps: [
      `Cherche combien de fois ${d} tient dans ${n}.`,
      `Calcule : ${d} × ${e} = ${d * e}.`,
      `Trouve le reste : ${n} − ${d * e} = ${rest}.`,
      `Écris le résultat : **${e} + ${rawFrac(rest, d)}**.`,
    ],
    targetSeconds: 55,
  };
};

const grandeNiveau5 = (rng: Rng): QuestionDraft => {
  const who = rng.pick(NAMES);
  if (rng.int(0, 1) === 0) {
    const d = rng.pick([6, 8, 10, 12]);
    const e = rng.int(2, 4);
    const rest = rng.int(1, d - 1);
    const n = e * d + rest;
    return {
      prompt: `Au goûter ${/^[AEI]/.test(who) ? 'd’' : 'de '}${who}, chaque tarte est coupée en ${d} parts égales. On mange ${e} tartes entières et ${rest} part${s(rest)}. Une tarte compte pour 1. Écris avec une seule fraction la quantité mangée.`,
      answer: fraction(r(n, d)),
      traps: traps(r(n, d), [
        [r(e + rest, d), `Une tarte entière compte ${d} parts, pas 1.`],
        [r(rest, d), `Tu as oublié les ${e} tartes entières.`],
      ]),
      hint: `Compte toutes les parts mangées. Une tarte entière, c’est ${d} parts.`,
      steps: [
        `Calcule les parts des tartes entières : ${e} × ${d} = ${e * d}.`,
        `Ajoute les autres parts : ${e * d} + ${rest} = ${n}.`,
        `Écris la quantité mangée : **${rawFrac(n, d)}**.${memeQuantite(n, d)}`,
      ],
      targetSeconds: 65,
    };
  }
  const e = rng.int(1, 3);
  const rest = rng.int(5, 55);
  const n = e * 60 + rest;
  return {
    prompt: `${who} a regardé un film pendant ${rawFrac(n, 60)} h. Une heure compte pour 1. Combien d’heures entières ${who} a-t-il regardées ?`,
    answer: num(e),
    traps: traps(r(e), [
      [e + 1, 'La dernière heure n’est pas complète.'],
      [n, `${n} compte des soixantièmes d’heure, pas des heures.`],
    ]),
    hint: `Une heure, c’est ${rawFrac(60, 60)} h. Combien d’heures peux-tu faire avec ${n} parts ?`,
    steps: [
      `Rappelle-toi : ${rawFrac(60, 60)} h, c’est 1 h.`,
      `Cherche combien de fois 60 tient dans ${n} : ${n} = 60 × ${e} + ${rest}.`,
      `Écris la durée autrement : ${rawFrac(n, 60)} = ${e} + ${rawFrac(rest, 60)}.`,
      `Compte les heures entières : **${e}**.`,
    ],
    targetSeconds: 65,
  };
};

// ——— Comparer des fractions ———

const comparerNiveau1 = (rng: Rng): QuestionDraft => {
  const d = rng.int(4, 8);
  const [a = 1, b = 2] = distinct(rng, 2, () => rng.int(1, d - 1));
  const sign = a < b ? '<' : '>';
  const why = 'Les parts ont la même taille : compte combien on en prend.';
  return {
    prompt: `Les bandes A et B ont la même longueur. A montre ${rawFrac(a, d)}, B montre ${rawFrac(b, d)}. Compare : ${rawFrac(a, d)} … ${rawFrac(b, d)}`,
    figure: {
      kind: 'table',
      header: true,
      rows: [
        ['A', ...bande(a, d)],
        ['B', ...bande(b, d)],
      ],
    },
    ...signes(sign, why, 'Les deux bandes n’ont pas le même nombre de cases pleines.'),
    hint: 'Quelle bande a le plus de cases pleines ?',
    steps: [
      'Regarde les deux bandes : leurs parts ont la même taille.',
      `Compte les cases pleines : ${a} pour A, ${b} pour B.`,
      `Conclus : ${rawFrac(a, d)} **${sign}** ${rawFrac(b, d)}.`,
    ],
    targetSeconds: 15,
  };
};

const comparerNiveau2 = (rng: Rng): QuestionDraft => {
  const n = rng.int(1, 5);
  const dens = distinct(rng, 4, () => rng.int(n + 1, 30));
  const min = Math.min(...dens);
  return {
    prompt: `Quelle est la plus grande fraction : ${dens.map((d) => rawFrac(n, d)).join(' ; ')} ?`,
    ...choice(
      rng,
      rawFrac(n, min),
      dens
        .filter((d) => d !== min)
        .map((d) => ({
          label: rawFrac(n, d),
          why: `Partager en ${d} donne des parts plus petites que partager en ${min}.`,
        })),
    ),
    hint: 'Même nombre de parts : lesquelles sont les plus grosses ?',
    steps: [
      `Regarde le haut : chaque fraction prend ${n} part${s(n)}.`,
      'Compare les parts : moins on coupe, plus elles sont grandes.',
      `Choisis le plus petit nombre du bas : **${rawFrac(n, min)}**.`,
    ],
    targetSeconds: 30,
  };
};

const comparerNiveau3 = (rng: Rng): QuestionDraft => {
  const d = rng.int(6, 20);
  const nums = distinct(rng, 4, () => rng.int(1, 2 * d - 1));
  const sorted = [...nums].sort((a, b) => a - b);
  if (sorted.every((v, i) => v === nums[i])) nums.reverse();
  const correct = nums.map((_, i) => i).sort((i, j) => (nums[i] ?? 0) - (nums[j] ?? 0));
  const items = nums.map((n) => rawFrac(n, d));
  return {
    prompt: `Range dans l’ordre croissant (du plus petit au plus grand) : ${items.join(' ; ')}.`,
    answer: { kind: 'order', items, correct },
    hint: 'Même dénominateur : compare les numérateurs.',
    steps: [
      `Regarde le bas : toutes les parts sont des ${rawFrac(1, d)}.`,
      'Compare les nombres du haut.',
      `Range les fractions : **${correct.map((i) => rawFrac(nums[i] ?? 0, d)).join(' < ')}**.`,
    ],
    targetSeconds: 40,
  };
};

const comparerNiveau4 = (rng: Rng): QuestionDraft => {
  const d = rng.pick([3, 4, 5, 6, 8, 10, 12, 15]);
  const k = rng.pick([2, 3, 4].filter((x) => x * d <= 60));
  const big = k * d;
  for (;;) {
    const a = distinct(rng, 2, () => rng.int(1, d));
    const b = distinct(rng, 2, () => rng.int(1, big));
    // Valeurs exprimées en parts de 1/big : toutes différentes, sinon l'ordre ne serait pas unique.
    const items = [
      ...a.map((n) => ({ label: rawFrac(n, d), v: n * k, n, den: d })),
      ...b.map((n) => ({ label: rawFrac(n, big), v: n, n, den: big })),
    ];
    if (new Set(items.map((x) => x.v)).size < 4) continue;
    const shown = rng.shuffle(items);
    const correct = shown.map((_, i) => i).sort((i, j) => (shown[i]?.v ?? 0) - (shown[j]?.v ?? 0));
    if (correct.every((c, i) => c === i)) continue;
    return {
      prompt: `Range dans l’ordre croissant (du plus petit au plus grand) : ${shown.map((x) => x.label).join(' ; ')}.`,
      answer: { kind: 'order', items: shown.map((x) => x.label), correct },
      hint: `${big} est dans la table de ${d} : écris les fractions de dénominateur ${d} avec ${big} en bas.`,
      steps: [
        `Cherche un dénominateur commun : ${d} × ${k} = ${big}.`,
        `Écris les fractions de dénominateur ${d} avec ${big} en bas : ${shown
          .filter((x) => x.den === d)
          .map((x) => `${rawFrac(x.n, d)} = ${rawFrac(x.n * k, big)}`)
          .join(' ; ')}.`,
        `Compare les nombres du haut et range : **${correct.map((i) => shown[i]?.label).join(' < ')}**.`,
      ],
      targetSeconds: 70,
    };
  }
};

const comparerNiveau5 = (rng: Rng): QuestionDraft => {
  const names = distinct(rng, 4, () => rng.pick(NAMES));
  // a/e < a/d < b/d < 1 : il faut enchaîner « même numérateur » et « même dénominateur ».
  const d = rng.int(8, 30);
  const e = rng.int(d + 1, 60);
  const a = rng.int(1, d - 2);
  const b = rng.int(a + 1, d - 1);
  const [petite, moyenne, grande] = [rawFrac(a, e), rawFrac(a, d), rawFrac(b, d)];
  const portions = [
    { part: petite, rank: 0 },
    { part: moyenne, rank: 1 },
    { part: grande, rank: 2 },
    { part: '1', rank: 3 },
  ];
  let shown = rng.shuffle(portions);
  while (shown.every((x, i) => x.rank === 3 - i)) shown = rng.shuffle(portions);
  // De la plus grande part à la plus petite.
  const correct = shown.map((_, i) => i).sort((i, j) => (shown[j]?.rank ?? 0) - (shown[i]?.rank ?? 0));
  const phrases = shown.map((x, i) => `${names[i]} mange ${x.rank === 3 ? 'toute la sienne' : x.part}`).join(', ');
  return {
    prompt: `Chacun mange une part de sa tablette de chocolat identique. ${phrases}. Range les enfants, de la plus grande part mangée à la plus petite.`,
    answer: { kind: 'order', items: [...names], correct },
    hint: 'La tablette entière vaut 1. Compare d’abord les fractions de même dénominateur, puis celles de même numérateur.',
    steps: [
      `Compare ${grande} et ${moyenne} : même dénominateur, donc ${grande} > ${moyenne}.`,
      `Compare ${moyenne} et ${petite} : les parts en ${d} sont plus grosses, donc ${moyenne} > ${petite}.`,
      'Place la tablette entière en premier : elle vaut 1.',
      `Range les enfants : **${correct.map((i) => `${names[i]} (${shown[i]?.part})`).join(' ; ')}**.`,
    ],
    targetSeconds: 80,
  };
};

// ——— Additionner et soustraire ———

const addNiveau1 = (rng: Rng): QuestionDraft => {
  const d = rng.int(4, 9);
  const a = rng.int(1, d - 2);
  const b = rng.int(1, d - a - 1);
  return {
    prompt: `${rawFrac(a, d)} + ${rawFrac(b, d)} = ?`,
    ...choice(rng, rawFrac(a + b, d), [
      { label: rawFrac(a + b, 2 * d), why: `On garde le dénominateur ${d} : les parts ne changent pas de taille.` },
      { label: rawFrac(a + b + 1, d), why: `Recompte les parts : ${a} + ${b} = ${a + b}.` },
    ]),
    hint: `Ajoute les parts : des ${rawFrac(1, d)} plus des ${rawFrac(1, d)}.`,
    steps: [
      `Regarde le bas : les deux fractions ont ${d}.`,
      `Ajoute les nombres du haut : ${a} + ${b} = ${a + b}.`,
      `Garde ${d} en bas : **${rawFrac(a + b, d)}**.`,
    ],
    targetSeconds: 15,
  };
};

const addNiveau2 = (rng: Rng): QuestionDraft => {
  const d = rng.int(5, 12);
  const minus = rng.int(0, 1) === 0;
  const a = rng.int(3, d - 1);
  // a = 3 × b donnerait deux propositions de même valeur dans une addition.
  const b = rng.pick(Array.from({ length: a - 1 }, (_, i) => i + 1).filter((x) => a !== 3 * x));
  const res = minus ? a - b : a + b;
  const other = minus ? a + b : a - b;
  const op = minus ? '−' : '+';
  return {
    prompt: `Quel est le résultat de ${rawFrac(a, d)} ${op} ${rawFrac(b, d)} ?`,
    ...choice(rng, rawFrac(res, d), [
      {
        label: rawFrac(other, d),
        why: `Regarde le signe : ici, c’est ${minus ? 'une soustraction' : 'une addition'}.`,
      },
      { label: rawFrac(res, 2 * d), why: `Le dénominateur reste ${d} : on ne l’ajoute pas.` },
      { label: rawFrac(res + 1, d), why: 'Recompte les parts avec les numérateurs.' },
    ]),
    hint: 'Calcule avec les numérateurs et garde le dénominateur.',
    steps: [
      `Regarde le signe : c’est une ${minus ? 'soustraction' : 'addition'}.`,
      `Calcule en haut : ${a} ${op} ${b} = ${res}.`,
      `Garde ${d} en bas : **${rawFrac(res, d)}**.`,
    ],
    targetSeconds: 20,
  };
};

const addNiveau3 = (rng: Rng): QuestionDraft => {
  const d = rng.int(6, 30);
  const a = rng.int(2, 2 * d - 1);
  const b = rng.int(1, d - 1);
  const minus = a > b && rng.int(0, 1) === 0;
  const res = minus ? a - b : a + b;
  const op = minus ? '−' : '+';
  return {
    prompt: `Calcule ${rawFrac(a, d)} ${op} ${rawFrac(b, d)}.`,
    answer: fraction(r(res, d)),
    traps: traps(r(res, d), [
      [r(res, 2 * d), `On garde le dénominateur ${d} : on ne l’ajoute pas.`],
      [r(Math.abs(minus ? a + b : a - b), d), `Regarde bien le signe ${op}.`],
    ]),
    hint: 'Même dénominateur : calcule avec les numérateurs.',
    steps: [
      `Regarde le signe : c’est une ${minus ? 'soustraction' : 'addition'}.`,
      `Calcule en haut : ${a} ${op} ${b} = ${res}.`,
      `Garde ${d} en bas : **${rawFrac(res, d)}**.${memeQuantite(res, d)}`,
    ],
    targetSeconds: 30,
  };
};

const addNiveau4 = (rng: Rng): QuestionDraft => {
  const d = rng.pick([2, 3, 4, 5, 6, 8, 10, 12, 15]);
  const k = rng.pick([2, 3, 4, 5].filter((x) => x * d <= 60 && x * d >= 4));
  const big = k * d;
  const a = rng.int(1, d - 1);
  const minus = rng.int(0, 1) === 0;
  const b = minus ? rng.int(1, a * k - 1) : rng.int(1, big - 1);
  const res = minus ? a * k - b : a * k + b;
  const op = minus ? '−' : '+';
  return {
    prompt: `Calcule ${rawFrac(a, d)} ${op} ${rawFrac(b, big)}. Écris le résultat sous la forme d’une fraction.`,
    answer: fraction(r(res, big)),
    traps: traps(r(res, big), [
      [
        r(minus ? Math.abs(a - b) : a + b, minus ? big - d : d + big),
        'On ne calcule pas avec les dénominateurs : on cherche des parts de même taille.',
      ],
      [
        r(minus ? Math.abs(a - b) : a + b, big),
        `Les parts ne sont pas de même taille : écris d’abord ${rawFrac(a, d)} avec ${big} en bas.`,
      ],
    ]),
    hint: `${big} est dans la table de ${d} : écris ${rawFrac(a, d)} avec ${big} en bas.`,
    steps: [
      `Cherche un dénominateur commun : ${d} × ${k} = ${big}.`,
      `Écris la première fraction avec ${big} en bas : ${rawFrac(a, d)} = ${rawFrac(a * k, big)}.`,
      `Calcule en haut : ${a * k} ${op} ${b} = ${res}.`,
      `Garde ${big} en bas : **${rawFrac(res, big)}**.${memeQuantite(res, big)}`,
    ],
    targetSeconds: 60,
  };
};

const addNiveau5 = (rng: Rng): QuestionDraft => {
  const d = rng.pick([2, 3, 4, 5, 6, 8]);
  const k = rng.pick([2, 3, 4, 5].filter((x) => x * d <= 20 && x * d >= 6));
  const big = k * d;
  // 1 L moins a/d L moins b/big L : il doit rester quelque chose.
  const a = rng.int(1, d - 1);
  const b = rng.int(1, big - a * k - 1);
  const rest = big - a * k - b;
  const who = rng.pick(NAMES);
  return {
    prompt: `${who} a une bouteille de 1 L de jus. Le matin, on en boit ${rawFrac(a, d)} L. À midi, on en boit ${rawFrac(b, big)} L. Quelle quantité de jus reste-t-il, en litres ?`,
    answer: fraction(r(rest, big)),
    traps: traps(r(rest, big), [
      [r(a * k + b, big), 'Ça, c’est ce qui a été bu.'],
      [r(big - a - b, big), `Les parts n’ont pas la même taille : écris d’abord ${rawFrac(a, d)} avec ${big} en bas.`],
    ]),
    hint: `Écris 1 L et ${rawFrac(a, d)} L avec ${big} en bas, puis retire ce qui est bu.`,
    steps: [
      `Écris tout avec ${big} en bas : 1 = ${rawFrac(big, big)} et ${rawFrac(a, d)} = ${rawFrac(a * k, big)}.`,
      `Ajoute le jus bu : ${a * k} + ${b} = ${a * k + b}, soit ${rawFrac(a * k + b, big)} L.`,
      `Soustrais : ${big} − ${a * k + b} = ${rest}.`,
      `Garde ${big} en bas : **${rawFrac(rest, big)} L**.${memeQuantite(rest, big)}`,
    ],
    targetSeconds: 80,
  };
};

// ——— Fraction d'une quantité ———

const NOMS_UNITAIRES: Readonly<Record<number, string>> = {
  2: 'la moitié',
  3: 'un tiers',
  4: 'un quart',
  5: 'un cinquième',
  10: 'un dixième',
};

const quantiteQcm = (rng: Rng, level: 1 | 2): QuestionDraft => {
  const what = rng.pick(['billes', 'images', 'perles', 'bonbons']);
  const de = what.startsWith('i') ? 'd’' : 'de ';
  if (level === 1) {
    const d = rng.pick([2, 3, 4]);
    const part = rng.int(2, 5);
    const total = d * part;
    const wrong = [
      { label: String(total - d), why: `On ne retire pas ${d} : on partage en ${d} parts égales.` },
      { label: String(d), why: `${d} est le nombre de parts, pas ce qu’il y a dans une part.` },
      { label: String(total - part), why: 'Ça, c’est tout le reste : on ne garde qu’une part.' },
      { label: String(total), why: 'Ça, c’est la quantité entière : on n’en prend qu’une part.' },
      { label: String(part + 1), why: `Vérifie : ${d} parts de ${part + 1} dépassent ${total}.` },
    ].filter((w, i, all) => w.label !== String(part) && all.findIndex((x) => x.label === w.label) === i);
    return {
      prompt: `Combien ${de}${what} y a-t-il dans ${NOMS_UNITAIRES[d]} de ${total} ${what} ?`,
      ...choice(rng, String(part), wrong.slice(0, 2)),
      hint: `Partage les ${total} ${what} en ${d} tas égaux.`,
      steps: [
        `Partage les ${total} ${what} en ${d} tas égaux.`,
        `Calcule un tas : ${total} ÷ ${d} = ${part}.`,
        `Prends un seul tas : **${part}** ${what}.`,
      ],
      targetSeconds: 20,
    };
  }
  const d = rng.pick([3, 4, 5]);
  const n = rng.int(2, d - 1);
  const part = rng.int(3, 8);
  const total = d * part;
  const good = n * part;
  const wrong = [
    { label: String(part), why: `Tu as calculé une seule part : il faut en prendre ${n}.` },
    { label: String(total - good), why: 'Ça, c’est ce qui reste : on cherche les parts prises.' },
    { label: String(total * n), why: `On partage ${total} en ${d} : le résultat est plus petit que ${total}.` },
  ].filter((w, i, all) => w.label !== String(good) && all.findIndex((x) => x.label === w.label) === i);
  return {
    prompt: `Combien ${de}${what} y a-t-il dans les ${rawFrac(n, d)} de ${total} ${what} ?`,
    ...choice(rng, String(good), wrong.slice(0, 3)),
    hint: `Partage les ${total} ${what} en ${d} tas égaux, puis prends ${n} tas.`,
    steps: [
      `Partage les ${total} ${what} en ${d} tas égaux.`,
      `Calcule un tas : ${total} ÷ ${d} = ${part}.`,
      `Prends ${n} tas : ${n} × ${part} = **${good}**.`,
    ],
    targetSeconds: 30,
  };
};

const quantiteNiveau3 = (rng: Rng): QuestionDraft => {
  const d = rng.pick([3, 4, 5, 8, 10]);
  const n = numerateur(rng, d);
  const part = rng.int(3, 12);
  const total = d * part;
  return {
    prompt: `Combien valent les ${rawFrac(n, d)} de ${total} ?`,
    answer: num(n * part),
    traps: traps(r(n * part), [
      [part, `Tu as calculé une seule part : il faut en prendre ${n}.`],
      [total - n * part, 'Tu as calculé ce qui reste.'],
      [total * n, `On partage ${total} en ${d} : le résultat est plus petit que ${total}.`],
    ]),
    hint: `Partage ${total} en ${d} parts égales, puis prends ${n} parts.`,
    steps: [
      `Regarde le nombre du bas. Partage ${total} en ${d} parts égales.`,
      `Calcule une part : ${total} ÷ ${d} = ${part}.`,
      `Prends ${n} parts : ${n} × ${part} = **${n * part}**.`,
    ],
    targetSeconds: 30,
  };
};

const GRANDEURS = [
  { quoi: 'Un parcours mesure', unit: 'm', mot: 'mètres', de: 'ce parcours' },
  { quoi: 'Un paquet de farine pèse', unit: 'g', mot: 'grammes', de: 'cette farine' },
  { quoi: 'Une cuve contient', unit: 'L', mot: 'litres', de: 'cette eau' },
  { quoi: 'Un porte-monnaie contient', unit: '€', mot: 'euros', de: 'cette somme' },
] as const;

const quantiteNiveau4 = (rng: Rng): QuestionDraft => {
  const d = rng.pick([4, 5, 8, 10]);
  const n = numerateur(rng, d);
  const part = rng.int(2, 12) * 5;
  const total = d * part;
  const g = rng.pick(GRANDEURS);
  return {
    prompt: `${g.quoi} ${total} ${g.unit}${g.unit === 'L' ? ' d’eau' : ''}. Calcule les ${rawFrac(n, d)} de ${g.de}, en ${g.mot}.`,
    answer: num(n * part, g.unit),
    traps: traps(r(n * part), [
      [part, `Tu as trouvé une seule part, pas ${n} parts.`],
      [total - n * part, 'Tu as trouvé tout le reste, pas les parts prises.'],
    ]),
    hint: `Partage ${total} en ${d} parts égales, puis prends ${n} parts.`,
    steps: [
      `Partage ${total} ${g.unit} en ${d} parts égales.`,
      `Calcule une part : ${total} ÷ ${d} = ${part}.`,
      `Multiplie par ${n} : ${n} × ${part} = **${n * part} ${g.unit}**.`,
    ],
    targetSeconds: 45,
  };
};

const quantiteNiveau5 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const [d = 3, e = 4] = distinct(rng, 2, () => rng.pick([2, 3, 4, 5]));
    const a = rng.int(1, d - 1);
    const b = rng.int(1, e - 1);
    if (a * e + b * d >= d * e) continue;
    const total = d * e * rng.int(2, 5);
    const [x] = distinct(rng, 1, () => rng.pick(NAMES));
    const [p, q] = [(total / d) * a, (total / e) * b];
    const res = total - p - q;
    return {
      prompt: `${x} a ${total} € et dépense ${rawFrac(a, d)} de cette somme pour un livre, puis ${rawFrac(b, e)} de cette somme pour un jeu. Combien d’euros reste-t-il à ${x} ?`,
      answer: num(res, '€'),
      traps: traps(r(res), [
        [p + q, 'Ça, c’est ce qui a été dépensé.'],
        [total - p, 'Tu as oublié la dépense pour le jeu.'],
      ]),
      hint: 'Calcule chaque dépense, puis retire les deux du total.',
      steps: [
        `Calcule le livre : ${total} ÷ ${d} × ${a} = ${p}.`,
        `Calcule le jeu : ${total} ÷ ${e} × ${b} = ${q}.`,
        `Soustrais les dépenses : ${total} − ${p} − ${q} = **${res} €**.`,
      ],
      targetSeconds: 80,
    };
  }
};

// ——— Entier × fraction ———

const produitQcm = (rng: Rng, level: 1 | 2): QuestionDraft => {
  const d = level === 1 ? rng.int(3, 8) : rng.int(5, 12);
  const k = level === 1 ? rng.int(2, 4) : rng.int(3, 6);
  const n = rng.int(1, d - 1);
  const wrong = autres(
    [k * n, d],
    [
      [k * n, k * d, `Le dénominateur ne change pas : les parts gardent leur taille (${d}ᵉˢ).`],
      [k + n, d, 'On multiplie le numérateur par l’entier, on ne l’additionne pas.'],
      [n, k * d, 'Multiplier par un entier donne plus de parts, pas des parts plus petites.'],
    ],
  );
  return {
    prompt: `Quel est le résultat de ${k} × ${rawFrac(n, d)} ?`,
    ...choice(rng, rawFrac(k * n, d), wrong.slice(0, level + 1)),
    hint: `${k} fois ${rawFrac(n, d)}, c’est ${rawFrac(n, d)} ajouté ${k} fois.`,
    steps: [
      `Écris l’addition : ${k} fois ${rawFrac(n, d)}.`,
      `Ajoute les parts : ${k} × ${n} = ${k * n}.`,
      `Garde ${d} en bas : **${rawFrac(k * n, d)}**.`,
    ],
    targetSeconds: 20,
  };
};

const produitNiveau3 = (rng: Rng): QuestionDraft => {
  const k = rng.int(2, 9);
  const d = rng.int(3, 15);
  const n = rng.int(1, d - 1);
  return {
    prompt: `Calcule ${k} × ${rawFrac(n, d)}.`,
    answer: fraction(r(k * n, d)),
    traps: traps(r(k * n, d), [
      [r(k + n, d), 'On multiplie le numérateur par l’entier, on ne l’additionne pas.'],
      [r(n, k * d), 'Multiplier par un entier donne plus de parts, pas des parts plus petites.'],
      [r(k * n, k * d), `Le dénominateur ne change pas : les parts gardent leur taille (${d}ᵉˢ).`],
    ]),
    hint: `${k} fois ${rawFrac(n, d)}, c’est ${rawFrac(n, d)} ajouté ${k} fois.`,
    steps: [
      `Compte les parts : ${k} × ${n} = ${k * n}.`,
      `Garde ${d} en bas, car les parts ne changent pas de taille.`,
      `Écris le résultat : **${rawFrac(k * n, d)}**.${memeQuantite(k * n, d)}`,
    ],
    targetSeconds: 30,
  };
};

const produitNiveau4 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const d = rng.int(3, 12);
    const k = rng.int(3, 9);
    const n = rng.int(1, d - 1);
    const total = k * n;
    if (total <= d || total % d === 0) continue;
    const e = Math.floor(total / d);
    const rest = total % d;
    const trou = (v: number) => ({ mode: 'text' as const, accepted: [String(v)] });
    return {
      prompt: `Écris ${k} × ${rawFrac(n, d)} comme un entier plus une fraction plus petite que 1.`,
      answer: {
        kind: 'cloze',
        parts: ['Entier : ', ` ; numérateur de la fraction (dénominateur ${d}) : `, ''],
        blanks: [trou(e), trou(rest)],
      },
      hint: `Calcule d’abord ${k} × ${rawFrac(n, d)}, puis regroupe les parts par ${d}.`,
      steps: [
        `Calcule le produit : ${k} × ${rawFrac(n, d)} = ${rawFrac(total, d)}.`,
        `Cherche combien de fois ${d} tient dans ${total} : ${d} × ${e} = ${d * e}.`,
        `Trouve le reste : ${total} − ${d * e} = ${rest}.`,
        `Écris le résultat : **${e} + ${rawFrac(rest, d)}**.`,
      ],
      targetSeconds: 60,
    };
  }
};

const produitNiveau5 = (rng: Rng): QuestionDraft => {
  const k = rng.int(3, 9);
  const d = rng.pick([2, 3, 4, 5, 6, 8]);
  const n = rng.int(1, d - 1);
  const who = rng.pick(NAMES);
  const situation = rng.pick([
    {
      prompt: `Une recette demande ${rawFrac(n, d)} L de lait. ${who} prépare la recette ${k} fois. Combien de litres de lait faut-il en tout ? Écris une fraction.`,
      unit: 'L',
    },
    {
      prompt: `Un pas de ${who} mesure ${rawFrac(n, d)} m. ${who} fait ${k} pas. Quelle distance est parcourue en tout, en mètres ? Écris une fraction.`,
      unit: 'm',
    },
  ]);
  return {
    prompt: situation.prompt,
    answer: fraction(r(k * n, d)),
    traps: traps(r(k * n, d), [
      [r(k + n, d), `Répéter ${k} fois, c’est multiplier : ça ne s’additionne pas au numérateur.`],
      [r(n, k * d), 'Plus de répétitions donnent plus de parts, pas des parts plus petites.'],
    ]),
    hint: `Répète ${rawFrac(n, d)} ${k} fois : multiplie le numérateur.`,
    steps: [
      `Repère ce qui se répète : ${rawFrac(n, d)} ${situation.unit}, ${k} fois.`,
      `Calcule le numérateur : ${k} × ${n} = ${k * n}.`,
      `Garde ${d} en bas : **${rawFrac(k * n, d)} ${situation.unit}**.${memeQuantite(k * n, d)}`,
    ],
    targetSeconds: 60,
  };
};

/** Les six notions du chapitre, avec les identifiants d'origine. */
export function fractionsCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('lire-fraction'),
      'Lire et représenter une fraction',
      'Interpréter, représenter, écrire et lire des fractions',
      [
        'Dans la **fraction** {3/8}, le **dénominateur** est 8.',
        'Il dit en combien de parts égales on coupe.',
        'Le **numérateur** 3 dit combien on en prend : lis « trois huitièmes ».',
      ],
      parNiveau([lireNiveau1, lireNiveau2, lireNiveau3, lireNiveau4, lireNiveau5]),
      { mental: true },
    ),
    N(
      id('fraction-entier'),
      'Fraction plus grande que 1',
      'Écrire une fraction supérieure à 1 comme la somme d’un entier et d’une fraction inférieure à 1 » ; « Écrire la somme d’un entier et d’une fraction inférieure à 1 comme une unique fraction',
      [
        'Si le **numérateur** dépasse le **dénominateur**, la **fraction** dépasse 1.',
        'Prends {7/4} : avec {4/4}, tu as déjà 1.',
        'Ainsi, {7/4} = 1 + {3/4}.',
      ],
      parNiveau([grandeNiveau1, grandeNiveau2, grandeNiveau3, grandeNiveau4, grandeNiveau5]),
      { mental: true },
    ),
    N(
      id('comparer-fractions'),
      'Comparer des fractions',
      'Comparer des fractions',
      [
        'Avec le même **dénominateur**, le plus grand **numérateur** gagne : {5/8} > {3/8}.',
        'Avec le même numérateur, le plus petit dénominateur gagne.',
        'Sinon, cherche un dénominateur commun : 8 est dans la table de 4, donc {3/4} = {6/8}.',
      ],
      parNiveau([comparerNiveau1, comparerNiveau2, comparerNiveau3, comparerNiveau4, comparerNiveau5]),
      { mental: true },
    ),
    N(
      id('additionner-fractions'),
      'Additionner et soustraire des fractions',
      'Additionner et soustraire des fractions',
      [
        'Avec le même **dénominateur**, calcule seulement les **numérateurs**.',
        'Garde ensuite le dénominateur : {2/7} + {3/7} = {5/7}.',
        'Sinon, écris d’abord les deux fractions avec le même dénominateur : {1/2} = {2/4}.',
      ],
      parNiveau([addNiveau1, addNiveau2, addNiveau3, addNiveau4, addNiveau5]),
      { mental: true },
    ),
    N(
      id('fraction-quantite'),
      'Fraction d’une quantité',
      'Déterminer une fraction d’une quantité ou d’une grandeur',
      [
        'Pour trois quarts de 20 €, fais 4 parts égales : 20 ÷ 4 = 5 €.',
        'Le **dénominateur** de la **fraction** donne le nombre de parts.',
        'Le **numérateur** dit combien de parts tu prends : 3 × 5 = 15 €.',
      ],
      parNiveau([
        (rng) => quantiteQcm(rng, 1),
        (rng) => quantiteQcm(rng, 2),
        quantiteNiveau3,
        quantiteNiveau4,
        quantiteNiveau5,
      ]),
      { mental: true },
    ),
    N(
      id('entier-fois-fraction'),
      'Entier × fraction',
      'Calculer le produit d’un entier et d’une fraction',
      [
        '3 × {2/7} = {2/7} + {2/7} + {2/7} : tu ajoutes 3 fois 2 parts de {1/7}.',
        'Multiplie le **numérateur** par l’entier : 3 × 2 = 6.',
        'Garde le **dénominateur** : 3 × {2/7} = {6/7}.',
      ],
      parNiveau([
        (rng) => produitQcm(rng, 1),
        (rng) => produitQcm(rng, 2),
        produitNiveau3,
        produitNiveau4,
        produitNiveau5,
      ]),
      { mental: true },
    ),
  ];
}
