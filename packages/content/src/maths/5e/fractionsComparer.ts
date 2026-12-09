import { choice, distinct, fraction, num, traps } from '../../build.ts';
import { cmp, lcm, r, rawFrac } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { NAMES } from '../kit.ts';
import { FRACTIONS, NOMBRES } from '../sens-faits.ts';
import { nth, orderOf, skill } from './relatifsOutils.ts';
import { pickChoice, randomFrac, show, value, type Frac } from './fractionsOutils.ts';

/* Fractions égales, comparaison, partie entière. */

/* ——— Fractions égales ——— */

function egales12(rng: Rng, level: 1 | 2): QuestionDraft {
  const d = rng.int(2, level === 1 ? 5 : 9);
  let n = rng.int(1, level === 1 ? d - 1 : d * 2);
  while (n % d === 0 || n === d) n = rng.int(1, d * 2);
  const k = rng.int(2, level === 1 ? 3 : 6);
  const v = r(n, d);
  const correct = rawFrac(n * k, d * k);
  return {
    prompt: `Choisis la fraction égale à ${rawFrac(n, d)}.`,
    ...pickChoice(
      rng,
      correct,
      v,
      [
        [rawFrac(n + k, d + k), r(n + k, d + k), `Ajouter ${k} en haut et en bas change le nombre.`],
        [rawFrac(n * k, d), r(n * k, d), 'Multiplie aussi le nombre du bas.'],
        [rawFrac(n, d * k), r(n, d * k), 'Multiplie aussi le nombre du haut.'],
        [rawFrac(n * k, d * (k + 1)), r(n * k, d * (k + 1)), 'Il faut le même nombre en haut et en bas.'],
        [rawFrac(d * k, n * k), r(d, n), 'Le haut et le bas sont échangés.'],
      ],
      level === 1 ? 3 : 4,
    ),
    hint: 'Cherche une fraction obtenue en multipliant le haut et le bas par un même nombre.',
    steps: [
      `Regarde ${rawFrac(n, d)} : teste « fois ${k} » en haut et en bas.`,
      `Calcule : ${n} × ${k} = ${n * k} et ${d} × ${k} = ${d * k}.`,
      `Choisis **${correct}**.`,
    ],
    targetSeconds: 20,
  };
}

/** Case à compléter : `top` = numérateur cherché ; `down` = on divise au lieu de multiplier. */
function complete(n: number, d: number, k: number, top: boolean, down: boolean): QuestionDraft {
  const from: Frac = down ? [n * k, d * k] : [n, d];
  const to: Frac = down ? [n, d] : [n * k, d * k];
  const answer = top ? to[0] : to[1];
  const [known, knownTo] = top ? [from[1], to[1]] : [from[0], to[0]];
  const other = top ? from[0] : from[1];
  const op = down ? '÷' : '×';
  const added = other + (knownTo - known);
  return {
    prompt: `Complète : ${show(from)} = ${top ? `{…/${to[1]}}` : `{${to[0]}/…}`}`,
    answer: num(answer),
    traps: traps(r(answer), [
      [added, 'Une fraction égale s’obtient en multipliant ou en divisant, pas en ajoutant.'],
      [other, 'Un des deux nombres a changé : l’autre doit changer aussi.'],
    ]),
    hint: `Par quelle opération passe-t-on de ${known} à ${knownTo} ?`,
    steps: [
      `Regarde le nombre ${top ? 'du bas' : 'du haut'} : ${known} devient ${knownTo}.`,
      `Repère l’opération : ${known} ${op} ${k} = ${knownTo}.`,
      `Fais pareil ${top ? 'en haut' : 'en bas'} : ${other} ${op} ${k} = **${answer}**.`,
    ],
    targetSeconds: down ? 30 : 20,
  };
}

function irregular(rng: Rng, maxD: number): [number, number] {
  const d = rng.int(2, maxD);
  let n = rng.int(1, d * 2);
  while (n % d === 0) n = rng.int(1, d * 2);
  return [n, d];
}

function egales4(rng: Rng): QuestionDraft {
  if (rng.next() < 0.3) {
    const whole = rng.int(2, 9);
    const d = rng.int(2, 9);
    return {
      prompt: `Complète : ${whole} = {…/${d}}`,
      answer: num(whole * d),
      traps: traps(r(whole * d), [
        [whole, `${rawFrac(whole, d)} n’est pas égal à ${whole}.`],
        [whole + d, 'Multiplie, n’ajoute pas.'],
      ]),
      hint: `Combien de parts faut-il pour faire 1 unité, avec ${d} en bas ?`,
      steps: [
        `Écris 1 unité : ${rawFrac(d, d)}.`,
        `Prends ${whole} unités : ${whole} × ${d} parts.`,
        `Écris le nombre du haut : **${whole * d}**.`,
      ],
      targetSeconds: 25,
    };
  }
  const [n, d] = irregular(rng, 9);
  return complete(n, d, rng.int(3, 9), rng.next() < 0.5, true);
}

const SAME_SHARE = [
  ['mange', 'd’une tarte', 'Une tarte identique', 'coupée', 'parts', 'manger'],
  ['lit', 'd’un livre', 'Le même livre', 'découpé', 'chapitres de même longueur', 'lire'],
  ['peint', 'd’un mur', 'Un mur identique', 'partagé', 'bandes égales', 'peindre'],
  ['parcourt', 'd’une piste', 'La même piste', 'découpée', 'tronçons égaux', 'parcourir'],
] as const;

function egales5(rng: Rng): QuestionDraft {
  const [n, d] = randomFrac(rng, [2, 3, 4, 5, 6], 5);
  const top = n < d ? n : d - 1;
  const k = rng.int(2, 5);
  const [verb, of, other, cut, parts, again] = rng.pick(SAME_SHARE);
  const first = rng.pick(NAMES);
  const answer = top * k;
  return {
    prompt: `${first} ${verb} ${rawFrac(top, d)} ${of}. ${other} est ${cut} en ${d * k} ${parts}. Combien faut-il en ${again} pour faire autant ?`,
    answer: num(answer),
    traps: traps(r(answer), [
      [top, 'Les morceaux sont plus petits : il en faut davantage.'],
      [d * k - d + top, 'Multiplie, n’ajoute pas.'],
    ]),
    hint: `Cherche la fraction égale à ${rawFrac(top, d)} avec ${d * k} en bas.`,
    steps: [
      `Écris l’égalité à compléter : ${rawFrac(top, d)} = {…/${d * k}}.`,
      `Repère l’opération en bas : ${d} × ${k} = ${d * k}.`,
      `Fais pareil en haut : ${top} × ${k} = **${answer}**.`,
    ],
    targetSeconds: 50,
  };
}

export const egales = skill(
  'm5-fractions-egales',
  'Fractions égales',
  'Reconnaitre des fractions égales : 2/3 = …/15 ; 4/7 = …/14',
  [
    'Multiplie le haut et le bas d’une **fraction** par le même nombre : elle reste égale.',
    'Exemple : {2/3} = {10/15}, car on a multiplié par 5.',
  ],
  FRACTIONS.rompu,
  (rng, level) => {
    if (level <= 2) return egales12(rng, level as 1 | 2);
    if (level === 3) {
      const [n, d] = irregular(rng, 9);
      return complete(n, d, rng.int(2, 9), rng.next() < 0.5, false);
    }
    if (level === 4) return egales4(rng);
    return egales5(rng);
  },
  { mental: true },
);

/* ——— Comparer ——— */

const toDen = ([n, d]: Frac, den: number) => rawFrac(n * (den / d), den);
const commonDen = (list: readonly Frac[]) => list.reduce((m, [, d]) => lcm(m, d), 1);
const byValue = (a: Frac, b: Frac) => cmp(value(a), value(b));

function comparer1(rng: Rng): QuestionDraft {
  const d = rng.int(3, 12);
  const [x, y] = distinct(rng, 2, () => rng.int(1, d * 2), String) as [number, number];
  const correct = x < y ? '<' : '>';
  return {
    prompt: `Compare : ${rawFrac(x, d)} … ${rawFrac(y, d)}`,
    ...choice(
      rng,
      correct,
      [
        { label: x < y ? '>' : '<', why: 'Avec le même nombre en bas, le plus grand haut gagne.' },
        { label: '=', why: 'Les nombres du haut sont différents : les fractions aussi.' },
      ],
      true,
    ),
    hint: 'Les parts ont la même taille : que reste-t-il à comparer ?',
    steps: [
      `Regarde le bas : ${d} des deux côtés, les parts ont la même taille.`,
      `Compare le nombre de parts : ${x} et ${y}.`,
      `Conclus : **${rawFrac(x, d)} ${correct} ${rawFrac(y, d)}**.`,
    ],
    targetSeconds: 15,
  };
}

function comparer2(rng: Rng): QuestionDraft {
  const n = rng.int(2, 11);
  const dens = distinct(rng, 4, () => rng.int(2, 15), String);
  const biggest = rng.next() < 0.5;
  const best = biggest ? Math.min(...dens) : Math.max(...dens);
  const correct = rawFrac(n, best);
  return {
    prompt: `Choisis la plus ${biggest ? 'grande' : 'petite'} fraction.`,
    answer: { kind: 'choice', options: dens.map((d) => rawFrac(n, d)), correct: dens.indexOf(best) },
    traps: dens.flatMap((d, i) =>
      d === best
        ? []
        : [{ option: i, why: `Plus on coupe en parts, plus chaque part est petite : compare avec ${correct}.` }],
    ),
    hint: 'Les nombres du haut sont égaux : regarde la taille des parts.',
    steps: [
      `Regarde le haut : ${n} parts dans chaque fraction.`,
      'Compare la taille des parts : plus le bas est grand, plus la part est petite.',
      `Choisis **${correct}**.`,
    ],
    targetSeconds: 25,
  };
}

function ordering(rng: Rng, sorted: readonly Frac[], prompt: string): QuestionDraft {
  const den = commonDen(sorted);
  const answer = orderOf(rng, sorted.map(show));
  return {
    prompt: `${prompt} : ${answer.items.join(' ; ')}`,
    answer,
    hint: 'Écris toutes les fractions avec le même nombre en bas.',
    steps: [
      `Choisis ${den} comme nombre du bas pour toutes.`,
      `Transforme : ${sorted.map((f) => (f[1] === den ? `${show(f)} reste` : `${show(f)} = ${toDen(f, den)}`)).join(' ; ')}.`,
      `Range selon le haut : **${sorted.map(show).join(' < ')}**.`,
    ],
    targetSeconds: 60,
  };
}

/** `count` fractions de valeurs différentes, dénominateurs tirés dans `dens` (au moins deux différents). */
function fracs(rng: Rng, count: number, dens: readonly number[], proper = false): Frac[] {
  let list: Frac[] = [];
  while (new Set(list.map(([, d]) => d)).size < 2) {
    list = distinct(
      rng,
      count,
      () => {
        const d = rng.pick(dens);
        return randomFrac(rng, [d], proper ? d - 1 : d * 2);
      },
      (f) => String(value(f).n / value(f).d),
    );
  }
  return list.sort(byValue);
}

function comparer3(rng: Rng): QuestionDraft {
  const d = rng.int(2, 5);
  return ordering(
    rng,
    fracs(rng, 4, [d, d * 2, d * 4]),
    'Range ces fractions dans l’ordre croissant (la plus petite d’abord)',
  );
}

function comparer4(rng: Rng): QuestionDraft {
  const list: Frac[] = [...fracs(rng, 4, [2, 3, 4, 6, 12]), [1, 1] as const].sort(byValue);
  return ordering(rng, list, 'Range ces nombres dans l’ordre croissant, sans oublier de placer 1');
}

const RACES = [
  ['Ces élèves ont le même livre. Voici la part que chacun a lue.', 'de la plus petite part à la plus grande'],
  ['Ces élèves font le même trajet. Voici la part déjà parcourue.', 'de la plus petite part à la plus grande'],
  [
    'Ces élèves ont des gourdes identiques. Voici la part d’eau restante.',
    'de la gourde la moins remplie à la plus remplie',
  ],
  ['Ces élèves peignent des murs identiques. Voici la part peinte.', 'de la plus petite part à la plus grande'],
] as const;

function comparer5(rng: Rng): QuestionDraft {
  const list = fracs(rng, 4, [3, 4, 6, 8, 12, 24], true);
  const names = rng.shuffle(NAMES).slice(0, 4);
  const [story, direction] = rng.pick(RACES);
  const den = commonDen(list);
  const shown = rng.shuffle(list.map((f, i) => [nth(names, i), f] as const));
  return {
    prompt: `${story} Range les prénoms, ${direction}.`,
    figure: {
      kind: 'table',
      header: true,
      rows: [
        ['Élève', ...shown.map(([n]) => n)],
        ['Part', ...shown.map(([, f]) => show(f))],
      ],
    },
    answer: orderOf(rng, names),
    hint: 'Écris toutes les parts avec le même nombre en bas.',
    steps: [
      `Choisis ${den} comme nombre du bas pour toutes les parts.`,
      `Transforme : ${list.map((f, i) => `${nth(names, i)} ${toDen(f, den)}`).join(' ; ')}.`,
      `Range selon le haut : **${names.join(', ')}**.`,
    ],
    targetSeconds: 80,
  };
}

export const comparer = skill(
  'm5-fractions-comparer',
  'Comparer des fractions',
  'Comparer des fractions',
  [
    'Même **dénominateur** : la plus grande fraction a le plus grand haut, comme {5/8} > {3/8}.',
    'Même haut : plus le bas est grand, plus les parts sont petites.',
    'Sinon, mets les fractions au même dénominateur, ou compare-les à 1.',
  ],
  NOMBRES.multiples,
  (rng, level) => {
    if (level === 1) return comparer1(rng);
    if (level === 2) return comparer2(rng);
    if (level === 3) return comparer3(rng);
    if (level === 4) return comparer4(rng);
    return comparer5(rng);
  },
  { mental: true },
);

/* ——— Partie entière ——— */

function split(rng: Rng, maxD: number, maxQ: number) {
  const d = rng.int(3, maxD);
  const q = rng.int(2, maxQ);
  const rest = rng.int(1, d - 1);
  const n = d * q + rest;
  const steps = [
    `Regarde le bas : il faut ${d} parts pour faire 1 unité.`,
    `Cherche dans la table de ${d} : ${d} × ${q} = ${d * q}, juste avant ${n}.`,
    `Enlève ces parts : ${n} − ${d * q} = ${rest}.`,
  ];
  return { d, q, rest, n, steps, hint: `Combien d’unités peux-tu faire avec ${n} parts ?` };
}

function entier1(rng: Rng): QuestionDraft {
  const { d, q, rest, n, steps, hint } = split(rng, 5, 4);
  const correct = `${q} + ${rawFrac(rest, d)}`;
  return {
    prompt: `Choisis l’écriture égale à ${rawFrac(n, d)}.`,
    ...pickChoice(
      rng,
      correct,
      r(n, d),
      [
        [`${q - 1} + ${rawFrac(rest, d)}`, r(n - d, d), 'Il manque une unité.'],
        [`${q + 1} + ${rawFrac(rest, d)}`, r(n + d, d), 'Il y a une unité de trop.'],
        [`${rest} + ${rawFrac(q, d)}`, r(rest * d + q, d), 'Le nombre d’unités et le reste sont échangés.'],
        [`${n} + ${rawFrac(rest, d)}`, r(n * d + rest, d), `${n} compte des parts, pas des unités.`],
      ],
      3,
    ),
    hint,
    steps: [...steps, `Choisis **${correct}**.`],
    targetSeconds: 25,
  };
}

function entier2(rng: Rng): QuestionDraft {
  const { d, q, n, steps, hint } = split(rng, 9, 8);
  const span = (a: number) => `entre ${a} et ${a + 1}`;
  return {
    prompt: `Entre quels nombres entiers se place ${rawFrac(n, d)} ?`,
    ...choice(rng, span(q), [
      { label: span(q - 1), why: `${d} × ${q} = ${d * q} parts tiennent encore dans ${n}.` },
      { label: span(q + 1), why: `${d} × ${q + 1} = ${d * (q + 1)} dépasse ${n}.` },
      { label: span(n), why: `${n} compte des parts, pas des unités.` },
    ]),
    hint,
    steps: [steps[0] ?? '', steps[1] ?? '', `Place la fraction après ${q} et avant ${q + 1} : **${span(q)}**.`],
    targetSeconds: 25,
  };
}

function entier3(rng: Rng): QuestionDraft {
  const { d, q, rest, n, steps, hint } = split(rng, 9, 9);
  return {
    prompt: `Complète : ${rawFrac(n, d)} = … + ${rawFrac(rest, d)}`,
    answer: num(q),
    traps: traps(r(q), [
      [rest, `${rest} est le reste : cherche combien de fois ${d} tient dans ${n}.`],
      [q + 1, `${d} × ${q + 1} = ${d * (q + 1)} dépasse ${n}.`],
      [n - rest, 'C’est le nombre de parts utilisées : divise-le par le nombre du bas.'],
    ]),
    hint,
    steps: [...steps, `Écris la partie entière : **${q}**.`],
    targetSeconds: 20,
  };
}

function entier4(rng: Rng): QuestionDraft {
  const { d, q, rest, n, steps, hint } = split(rng, 12, 11);
  if (rng.next() < 0.4) {
    return {
      prompt: `Complète avec une fraction plus petite que 1 : ${rawFrac(n, d)} = ${q} + …`,
      answer: fraction(r(rest, d)),
      traps: traps(r(rest, d), [
        [r(n - q, d), `${q} unités font ${q * d} parts, pas ${q}.`],
        [r(rest, q), `Les parts gardent leur taille : le bas reste ${d}.`],
      ]),
      hint,
      steps: [...steps, `Écris le reste en fraction : **${rawFrac(rest, d)}**.`],
      targetSeconds: 30,
    };
  }
  return {
    prompt: `Complète : écris ${rawFrac(n, d)} comme un entier plus une fraction plus petite que 1.`,
    answer: {
      kind: 'cloze',
      parts: ['Entier : ', ` ; nombre du haut de la fraction sur ${d} : `, ''],
      blanks: [
        { mode: 'text', accepted: [String(q)] },
        { mode: 'text', accepted: [String(rest)] },
      ],
    },
    hint,
    steps: [...steps, `Écris la réponse : **${q} + ${rawFrac(rest, d)}**.`],
    targetSeconds: 40,
  };
}

const CONTAINERS = [
  ['de jus', 'L', 'bouteilles'],
  ['de farine', 'kg', 'paquets'],
  ['de peinture', 'L', 'pots'],
  ['de terreau', 'kg', 'sacs'],
] as const;

function entier5(rng: Rng): QuestionDraft {
  const d = rng.pick([2, 3, 4, 5, 8]);
  const q = rng.int(2, 9);
  const rest = rng.int(1, d - 1);
  const n = d * q + rest;
  const [what, unit, box] = rng.pick(CONTAINERS);
  const name = rng.pick(NAMES);
  const buy = rng.next() < 0.5;
  const answer = buy ? q + 1 : q;
  return {
    prompt: buy
      ? `${name} a besoin de ${rawFrac(n, d)} ${unit} ${what}. Combien de ${box} de 1 ${unit} faut-il acheter au minimum ?`
      : `${name} a ${rawFrac(n, d)} ${unit} ${what}. Combien de ${box} de 1 ${unit} peut-on remplir entièrement ?`,
    answer: num(answer),
    traps: traps(r(answer), [
      buy
        ? [q, `Avec ${q}, il manque encore ${rawFrac(rest, d)} ${unit}.`]
        : [q + 1, 'Le dernier ne serait pas rempli entièrement.'],
      [n, `${n} compte des parts de ${rawFrac(1, d)}, pas des unités.`],
    ]),
    hint: 'Cherche d’abord la partie entière, puis regarde le reste.',
    steps: [
      `Cherche les unités entières : ${d} × ${q} = ${d * q}, juste avant ${n}.`,
      `Écris : ${rawFrac(n, d)} = ${q} + ${rawFrac(rest, d)}.`,
      buy
        ? `Prends-en un de plus pour le reste : **${answer}**.`
        : `Garde seulement ceux qui sont pleins : **${answer}**.`,
    ],
    targetSeconds: 50,
  };
}

export const entier = skill(
  'm5-fractions-entier',
  'Partie entière d’une fraction',
  'Écrire une fraction sous la forme d’une somme d’un nombre entier et d’une fraction inférieure à 1 : 17/5 = 3 + 2/5',
  [
    'La **partie entière** compte les unités complètes contenues dans la fraction.',
    'Dans {17/5}, 15 parts font 3 unités et il reste 2 parts : {17/5} = 3 + {2/5}.',
  ],
  FRACTIONS.mesure,
  (rng, level) => {
    if (level === 1) return entier1(rng);
    if (level === 2) return entier2(rng);
    if (level === 3) return entier3(rng);
    if (level === 4) return entier4(rng);
    return entier5(rng);
  },
  { mental: true },
);
