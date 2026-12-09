import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Block, Chapter, Level, QuestionDraft } from '../../types.ts';
import { notion, SENS as SENS_N01 } from './n01.ts';
import { SENS } from './n08.ts';

/* ───────────────────────── Pensée informatique (lot ma-5e-n08) ───────────────────────── */

/** Commerces du niveau 5 : deux questions posées l'une après l'autre, avec leur prix unitaire. */
const SHOPS = [
  { place: 'À la boulangerie', first: 'croissants', second: 'pains au chocolat' },
  { place: 'À la cantine du club', first: 'crêpes', second: 'gaufres' },
  { place: 'Au stand de la kermesse', first: 'tickets de pêche', second: 'tickets de tir' },
] as const;

const valeur = notion(
  'm5-blocs-valeur',
  'Prévoir le résultat d’un programme',
  'Prévoir la valeur d’une expression informatique avant son exécution. Identifier les entrées et sorties d’un programme',
  [
    'Joue l’ordinateur : lis les blocs un par un, de haut en bas, en notant la valeur de chaque **variable**.',
    '« réponse » est le nombre saisi ; « mettre a à … » remplace la valeur de a, « ajouter 2 à a » l’augmente de 2.',
  ],
  [SENS.prevoir, SENS_N01.algorithme],
  (rng, level: Level): QuestionDraft => {
    const input = rng.int(2, 9);
    const m = rng.int(2, 5);
    const k = rng.int(1, 9);
    const s = rng.int(1, 3);
    const ask: Block = { op: 'ask', text: 'Choisis un nombre', answer: input };
    const first = (verb: string) => `On répond ${input} à la question. ${verb}`;
    const hint = 'Fais comme l’ordinateur : lis les blocs un par un et note la valeur des variables après chacun.';
    const a = input * m;
    if (level === 1) {
      return {
        prompt: first('Choisis le nombre que dit le lutin à la fin.'),
        figure: {
          kind: 'blocks',
          program: [ask, { op: 'set', variable: 'a', expr: `réponse × ${m}` }, { op: 'say', expr: 'a' }],
        },
        ...choice(rng, String(a), [
          { label: String(input + m), why: `« réponse × ${m} » est une multiplication, pas une addition.` },
          { label: String(input), why: `Le bloc multiplie la réponse par ${m} : a ne reste pas égal à ${input}.` },
        ]),
        hint,
        steps: [
          `Lis le premier bloc : la réponse vaut ${input}.`,
          `Calcule « réponse × ${m} » : ${input} × ${m} = ${a}. Donc a = ${a}.`,
          `Conclus : le lutin dit la valeur de a, **${a}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      const v = a + k;
      return {
        prompt: first('Choisis ce que dit le lutin après le dernier bloc.'),
        figure: {
          kind: 'blocks',
          program: [
            ask,
            { op: 'set', variable: 'a', expr: `réponse × ${m}` },
            { op: 'change', variable: 'a', by: String(k) },
            { op: 'say', expr: 'a' },
          ],
        },
        ...choice(rng, String(v), [
          { label: String(a), why: `N’oublie pas le bloc « ajouter ${k} à a ».` },
          { label: String(input + m + k), why: `« réponse × ${m} » est une multiplication.` },
          { label: String(a * k), why: `« ajouter ${k} à a » est une addition, pas une multiplication.` },
        ]),
        hint,
        steps: [
          `Lis le premier bloc : la réponse vaut ${input}, donc a = ${input} × ${m} = ${a}.`,
          `Lis le deuxième : ajoute ${k} à a. Calcule ${a} + ${k} = ${v}.`,
          `Conclus : le lutin dit la valeur de a, **${v}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const b = a + k - s;
      return {
        prompt: first('Écris le nombre que dit le lutin à la fin.'),
        figure: {
          kind: 'blocks',
          program: [
            ask,
            { op: 'set', variable: 'a', expr: `réponse × ${m}` },
            { op: 'change', variable: 'a', by: String(k) },
            { op: 'set', variable: 'b', expr: `a − ${s}` },
            { op: 'say', expr: 'b' },
          ],
        },
        answer: num(b),
        traps: traps(r(b), [
          [a + k, 'Le lutin dit b, pas a : il reste le bloc « mettre b à … ».'],
          [a - s, `N’oublie pas le bloc « ajouter ${k} à a » avant de calculer b.`],
        ]),
        hint,
        steps: [
          `Calcule a : ${input} × ${m} = ${a}, puis ${a} + ${k} = ${a + k}.`,
          `Calcule b : ${a + k} − ${s} = ${b}.`,
          `Conclus : le lutin dit la valeur de b, **${b}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      const b = a - s;
      const total = a + k + b;
      return {
        prompt: first('Écris le nombre dit par le lutin à la fin du programme.'),
        figure: {
          kind: 'blocks',
          program: [
            ask,
            { op: 'set', variable: 'a', expr: `réponse × ${m}` },
            { op: 'set', variable: 'b', expr: `a − ${s}` },
            { op: 'change', variable: 'a', by: String(k) },
            { op: 'say', expr: 'a + b' },
          ],
        },
        answer: num(total),
        traps: traps(r(total), [
          [a + b, `N’oublie pas le bloc « ajouter ${k} à a » : il change a avant le dernier bloc.`],
          [2 * (a + k) - s, `b est calculé avant « ajouter ${k} à a » : il ne change pas ensuite.`],
        ]),
        hint: 'Note a et b dans l’ordre des blocs : b garde sa valeur quand a change ensuite.',
        steps: [
          `Calcule a : ${input} × ${m} = ${a}. Calcule b : ${a} − ${s} = ${b}.`,
          `Ajoute ${k} à a : a = ${a + k}. b ne change pas, il vaut toujours ${b}.`,
          `Calcule a + b : ${a + k} + ${b} = **${total}**.`,
        ],
        targetSeconds: 50,
      };
    }
    const shop = rng.pick(SHOPS);
    const p1 = rng.int(1, 3);
    const p2 = rng.int(p1 + 1, 4);
    const n = rng.int(2, 6);
    let q = rng.int(2, 6);
    while (q === n) q = rng.int(2, 6);
    const total = n * p1 + q * p2;
    return {
      prompt: `${shop.place}, on répond ${n} à la première question, puis ${q} à la seconde. Que dit le lutin à la fin (en €) ?`,
      figure: {
        kind: 'blocks',
        program: [
          { op: 'ask', text: `Combien de ${shop.first} (${p1} € pièce) ?`, answer: n },
          { op: 'set', variable: 'total', expr: `réponse × ${p1}` },
          { op: 'ask', text: `Combien de ${shop.second} (${p2} € pièce) ?`, answer: q },
          { op: 'change', variable: 'total', by: `réponse × ${p2}` },
          { op: 'say', expr: 'total' },
        ],
      },
      answer: num(total, '€'),
      traps: traps(r(total), [
        [n * p1 + n * p2, '« réponse » garde la dernière valeur saisie : au deuxième bloc, c’est la seconde réponse.'],
        [n * p1, 'Le bloc « ajouter … à total » après la seconde question compte aussi.'],
        [q * (p1 + p2), '« réponse » du premier calcul est celle de la première question.'],
      ]),
      hint: 'Note quelle réponse est utilisée à chaque bloc : « réponse » change à chaque question.',
      steps: [
        `Après la première question, réponse = ${n}. Calcule total : ${n} × ${p1} = ${n * p1}.`,
        `Après la seconde, réponse = ${q}. Calcule ${q} × ${p2} = ${q * p2}, puis ajoute à total.`,
        `Calcule ${n * p1} + ${q * p2} : le lutin dit **${total}**.`,
      ],
      targetSeconds: 60,
    };
  },
  { advice: 'brouillon' },
);

/** Variables du niveau 1 à 4 : un mot simple. */
const NAMES = ['x', 'compteur', 'score', 'total'] as const;

/** Situations du niveau 5 : une grandeur qui change deux fois par tour. */
const LOOPS = [
  {
    variable: 'tirelire',
    unit: '€',
    story: (s: number, a: number, b: number) =>
      `Une tirelire contient ${s} €. Chaque semaine, on y met ${a} €, puis on retire ${b} € pour un goûter.`,
  },
  {
    variable: 'score',
    unit: 'points',
    story: (s: number, a: number, b: number) =>
      `Un jeu commence à ${s} points. À chaque manche, on gagne ${a} points, puis on en perd ${b} de pénalité.`,
  },
  {
    variable: 'reservoir',
    unit: 'L',
    story: (s: number, a: number, b: number) =>
      `Un réservoir contient ${s} L. Chaque heure, on verse ${a} L, puis on en retire ${b} L.`,
  },
] as const;

const boucle = notion(
  'm5-blocs-boucle',
  'Boucle « répéter »',
  'Effectuer une boucle inconditionnelle simple permettant de répéter une séquence linéaire d’instructions un nombre précis de fois',
  [
    '« répéter 4 fois » : on exécute toutes les instructions de la **boucle**, 4 fois de suite, comme 4 tours de manège.',
    'Note la variable après chaque tour : avec x = 2 et « ajouter 3 à x », on obtient 5, 8, 11, 14.',
  ],
  [SENS.boucle, SENS_N01.algorithme],
  (rng, level: Level): QuestionDraft => {
    const v = rng.pick(NAMES);
    const k = rng.int(2, 9);
    const hint = `Note ${v} après chaque tour de boucle : que se passe-t-il à chaque tour, et combien de tours ?`;
    /** Valeurs de la variable au départ puis après chaque tour. */
    const run = (start: number, n: number, tour: (x: number) => number) => {
      const values = [start];
      for (let i = 0; i < n; i++) values.push(tour(values[i] ?? start));
      return values;
    };
    if (level <= 2) {
      const start = level === 1 ? 0 : rng.int(1, 10);
      const n = rng.int(2, level === 1 ? 4 : 5);
      const out = start + n * k;
      const wrong =
        level === 1
          ? [
              { label: String(k), why: `Le bloc est répété ${n} fois, pas une seule.` },
              { label: String(n + k), why: `À chaque tour on ajoute ${k} : le nombre de tours ne s’ajoute pas.` },
            ]
          : [
              { label: String(start + k), why: `Le bloc est répété ${n} fois, pas une seule.` },
              { label: String(n * k), why: `${v} commence à ${start}, pas à 0.` },
              { label: String((start + k) * n), why: `On ajoute ${k} à chaque tour : on ne multiplie pas ${v}.` },
            ];
      return {
        prompt: level === 1 ? 'Choisis ce que dit le lutin à la fin.' : 'Après la boucle, choisis ce que dit le lutin.',
        figure: {
          kind: 'blocks',
          program: [
            { op: 'set', variable: v, expr: String(start) },
            { op: 'repeat', times: n, body: [{ op: 'change', variable: v, by: String(k) }] },
            { op: 'say', expr: v },
          ],
        },
        ...choice(rng, String(out), wrong),
        hint,
        steps: [
          `Lis le programme : ${v} commence à ${start} et chaque tour ajoute ${k}.`,
          `Compte les tours : ${run(start, n, (x) => x + k).join(' → ')}.`,
          `Conclus : le lutin dit **${out}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const start = rng.int(0, 10);
      const n = rng.int(3, 6);
      const out = start + n * k;
      return {
        prompt: 'Écris ce que dit le lutin à la fin.',
        figure: {
          kind: 'blocks',
          program: [
            { op: 'set', variable: v, expr: String(start) },
            { op: 'repeat', times: n, body: [{ op: 'change', variable: v, by: String(k) }] },
            { op: 'say', expr: v },
          ],
        },
        answer: num(out),
        traps: traps(r(out), [
          [start + k, `Le bloc est répété ${n} fois, pas une seule.`],
          [n * k, `${v} commence à ${start}, pas à 0.`],
        ]),
        hint,
        steps: [
          `Lis le programme : ${v} commence à ${start}, chaque tour ajoute ${k}, et il y a ${n} tours.`,
          `Compte les tours : ${run(start, n, (x) => x + k).join(' → ')}.`,
          `Conclus : le lutin dit **${out}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      const start = rng.int(1, 3);
      const n = rng.int(2, 4);
      const c = rng.int(1, 3);
      const steps = run(start, n, (x) => x * 2 + c);
      const out = steps[n] ?? 0;
      const swapped = run(start, n, (x) => (x + c) * 2)[n] ?? 0;
      return {
        prompt: 'Écris le nombre dit par le lutin quand le programme se termine.',
        figure: {
          kind: 'blocks',
          program: [
            { op: 'set', variable: v, expr: String(start) },
            {
              op: 'repeat',
              times: n,
              body: [
                { op: 'set', variable: v, expr: `${v} × 2` },
                { op: 'change', variable: v, by: String(c) },
              ],
            },
            { op: 'say', expr: v },
          ],
        },
        answer: num(out),
        traps: traps(r(out), [
          [swapped, `Respecte l’ordre des blocs : ${v} est d’abord doublé, ensuite on ajoute ${c}.`],
          [start * 2 ** n + c, `Les deux blocs de la boucle sont répétés ${n} fois, pas seulement le premier.`],
        ]),
        hint,
        steps: [
          `Lis le programme : ${v} commence à ${start} ; à chaque tour, double ${v}, puis ajoute ${c}.`,
          `Fais un tour à la fois : ${steps.join(' → ')}.`,
          `Conclus : après ${n} tours, le lutin dit **${out}**.`,
        ],
        targetSeconds: 50,
      };
    }
    const sit = rng.pick(LOOPS);
    const b = rng.int(1, 4);
    const a = rng.int(b + 1, b + 6);
    const start = rng.int(5, 30);
    const n = rng.int(3, 8);
    const out = start + n * (a - b);
    return {
      prompt: `${sit.story(start, a, b)} Le programme répète ces deux étapes ${n} fois. Combien (${sit.unit}) le lutin dit-il à la fin ?`,
      figure: {
        kind: 'blocks',
        program: [
          { op: 'set', variable: sit.variable, expr: String(start) },
          {
            op: 'repeat',
            times: n,
            body: [
              { op: 'change', variable: sit.variable, by: String(a) },
              { op: 'change', variable: sit.variable, by: `−${b}` },
            ],
          },
          { op: 'say', expr: sit.variable },
        ],
      },
      answer: num(out, sit.unit),
      traps: traps(r(out), [
        [start + n * a, `Après chaque ajout de ${a}, il y a un retrait de ${b} à compter.`],
        [start + a - b, `Les deux blocs sont répétés ${n} fois, pas une seule.`],
        [n * (a - b), `La valeur de départ (${start}) compte aussi.`],
      ]),
      hint: 'Cherche d’abord ce que change un seul tour, puis multiplie par le nombre de tours.',
      steps: [
        `Calcule ce que change un tour : +${a} puis −${b}, soit ${a - b} par tour.`,
        `Calcule pour ${n} tours : ${n} × ${a - b} = ${n * (a - b)}.`,
        `Ajoute le départ : ${start} + ${n * (a - b)} = **${out}**.`,
      ],
      targetSeconds: 60,
    };
  },
  { advice: 'brouillon' },
);

export const algorithmique: Chapter = {
  id: 'm5-algorithmique',
  subject: 'maths',
  grade: '5e',
  domain: 'informatique',
  title: 'Programmation',
  skills: [valeur, boucle],
};
