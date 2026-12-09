import { num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure, QuestionDraft } from '../../types.ts';
import { notion } from './n01.ts';
import { blank, cloze, pick, SENS_N04 } from './litteralOutils.ts';

/* ——— Suites de motifs ——— */

type Cell = [number, number];
const row = (y: number, length: number, from = 0): Cell[] => Array.from({ length }, (_, i) => [from + i, y] as Cell);
const column = (x: number, length: number, from = 0): Cell[] => Array.from({ length }, (_, i) => [x, from + i] as Cell);

/** Motif évolutif : `growth × n + base` carreaux à l'étape n. */
interface Motif {
  readonly cells: (n: number) => Cell[];
  readonly growth: number;
  readonly base: number;
}

const MOTIFS: readonly Motif[] = [
  // L
  { cells: (n) => [...row(0, n + 1), ...column(0, n, 1)], growth: 2, base: 1 },
  // croix
  {
    cells: (n) => [...row(n, 2 * n + 1), ...column(n, n), ...column(n, n, n + 1)],
    growth: 4,
    base: 1,
  },
  // deux lignes
  { cells: (n) => [...row(0, n + 1), ...row(1, n + 1)], growth: 2, base: 2 },
  // trois lignes
  { cells: (n) => [...row(0, n), ...row(1, n), ...row(2, n)], growth: 3, base: 0 },
  // T
  { cells: (n) => [...row(n, 2 * n + 1), ...column(n, n)], growth: 3, base: 1 },
  // deux lignes décalées
  { cells: (n) => [...row(0, n + 2), ...row(1, n + 1)], growth: 2, base: 3 },
  // trois branches partant d'un bloc de deux carreaux
  { cells: (n) => [...row(0, n + 2), ...column(0, n, 1), ...column(n + 1, n, 1)], growth: 3, base: 2 },
];

const figure = (m: Motif): Figure => ({ kind: 'pattern', steps: [1, 2, 3].map((n) => m.cells(n)) });
const count = (m: Motif, n: number) => m.growth * n + m.base;
const observed = (m: Motif) => `${count(m, 1)}, puis ${count(m, 2)}, puis ${count(m, 3)}`;
const rule = (m: Motif, n: number | string) => `${m.growth} × ${n}${m.base ? ` + ${m.base}` : ''}`;

function stepQuestion(m: Motif, step: number) {
  const v = count(m, step);
  return {
    figure: figure(m),
    hint: 'Compte les carreaux des trois étapes : combien en ajoute-t-on à chaque fois ?',
    steps: [
      `Compte les carreaux : ${observed(m)}.`,
      `Repère l’ajout : ${m.growth} carreaux de plus à chaque étape.`,
      `Ajoute ${step - 1} fois ${m.growth} à l’étape 1 : ${count(m, 1)} + ${step - 1} × ${m.growth} = **${v}**.`,
    ],
  };
}

function motifNext(rng: Rng, level: 1 | 2): QuestionDraft {
  const m = rng.pick(MOTIFS);
  const step = level === 1 ? 4 : rng.int(6, 8);
  const v = count(m, step);
  return {
    prompt: `Observe les étapes 1, 2 et 3. Choisis le nombre de carreaux à l’étape ${step}.`,
    ...pick(
      rng,
      String(v),
      [
        { label: String(v - m.growth), why: `C’est l’étape ${step - 1} : avance encore d’une étape.` },
        { label: String(count(m, 3) + 1), why: `On ajoute ${m.growth} carreaux à chaque étape, pas 1.` },
        { label: String(v + m.growth), why: `C’est l’étape ${step + 1} : tu es allé une étape trop loin.` },
        { label: String(v + 1), why: 'Recompte les ajouts depuis l’étape 3.' },
      ],
      level === 1 ? 3 : 4,
    ),
    ...stepQuestion(m, step),
    targetSeconds: 30,
  };
}

function motifFar(rng: Rng): QuestionDraft {
  const m = rng.pick(MOTIFS);
  const step = rng.int(10, 30);
  const v = count(m, step);
  return {
    prompt: `Observe les étapes 1, 2 et 3. Calcule le nombre de carreaux à l’étape ${step}.`,
    answer: num(v),
    traps: traps(r(v), [
      [count(m, 1) * step, `Ne multiplie pas l’étape 1 par ${step} : on ajoute ${m.growth} à chaque étape.`],
      [count(m, 3) + (step - 3), `On ajoute ${m.growth} carreaux à chaque étape, pas 1.`],
      [m.growth * step, 'N’oublie pas les carreaux présents au départ.'],
    ]),
    ...stepQuestion(m, step),
    targetSeconds: 50,
  };
}

function motifRule(rng: Rng): QuestionDraft {
  const m = rng.pick(MOTIFS);
  return {
    prompt:
      'Observe le motif. Complète la formule du nombre de carreaux à l’étape n (écris 0 s’il n’y a rien à ajouter).',
    figure: figure(m),
    answer: cloze(['Carreaux = ', ' × n + ', ''], [blank(m.growth), blank(m.base)]),
    hint: 'Le premier nombre est l’ajout à chaque étape. Vérifie ensuite avec n = 1.',
    steps: [
      `Compte les carreaux : ${observed(m)}.`,
      `Note l’ajout devant n : ${m.growth} carreaux par étape.`,
      `Vérifie avec n = 1 : il faut ajouter ${count(m, 1)} − ${m.growth} = ${m.base}.`,
      `Écris la formule : **${m.growth} × n + ${m.base}**.`,
    ],
    targetSeconds: 60,
  };
}

const DECORS = [
  { what: 'Une frise de mosaïque', unit: 'carreaux' },
  { what: 'Un décor de fête', unit: 'cartons' },
  { what: 'Un pavage de cour', unit: 'dalles' },
] as const;

function motifReverse(rng: Rng): QuestionDraft {
  const m = rng.pick(MOTIFS);
  const d = rng.pick(DECORS);
  const step = rng.int(9, 30);
  const total = count(m, step);
  return {
    prompt: `${d.what} grandit comme ce motif. On utilise exactement ${total} ${d.unit}. Écris le numéro de l’étape construite.`,
    figure: figure(m),
    answer: num(step),
    traps: traps(r(step), [
      [total, `${total} est un nombre de ${d.unit}, pas un numéro d’étape.`],
      [r(total, m.growth), `Enlève d’abord les ${d.unit} du départ, puis divise.`],
      [total - m.base, 'Il reste à partager par l’ajout de chaque étape.'],
    ]),
    hint: 'Cherche la formule du motif, puis remonte le calcul à l’envers.',
    steps: [
      `Trouve la formule : à l’étape n, il y a ${rule(m, 'n')} ${d.unit}.`,
      m.base
        ? `Enlève le départ : ${total} − ${m.base} = ${total - m.base}.`
        : `Observe qu’il n’y a rien à enlever : il reste ${total}.`,
      `Divise par ${m.growth} : c’est l’étape numéro **${step}**.`,
    ],
    targetSeconds: 90,
  };
}

export const motifs = notion(
  'm5-motifs',
  'Suites de motifs',
  'Identifier des régularités et poursuivre une suite de motifs évolutive. Trouver le nombre d’éléments pour une étape donnée',
  [
    'Un **motif** évolutif grandit toujours de la même façon : compte ce qu’on ajoute à chaque étape.',
    'Avec 3, 5, 7 carreaux, l’étape 10 en a 3 + 9 × 2 = 21.',
  ],
  [SENS_N04.generaliser],
  (rng, level) => {
    if (level <= 2) return motifNext(rng, level as 1 | 2);
    if (level === 3) return motifFar(rng);
    return level === 4 ? motifRule(rng) : motifReverse(rng);
  },
);
