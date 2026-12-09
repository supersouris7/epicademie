import { choice, num, traps } from '../../build.ts';
import { fmt, mul, r, sub } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Advice, Figure, Level, QuestionDraft, Rich, Sens, Skill } from '../../types.ts';
import { bossOf } from '../kit.ts';
import { N, sens } from './complements-outils.ts';
import { S, C, tenth } from './commun.ts';

const TRIPLES = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
  [9, 12, 15],
  [7, 24, 25],
  [20, 21, 29],
  [12, 16, 20],
] as const;

/** Triangle rectangle en A (sommets A, B, C), côtés de l'angle droit AB et AC. */
const rightTriangle = (ab: string | null, ac: string | null, bc: string | null): Figure => ({
  kind: 'polygon',
  vertices: [
    { name: 'A', x: 0, y: 0 },
    { name: 'B', x: 6, y: 0 },
    { name: 'C', x: 0, y: 4 },
  ],
  sideLabels: [ab, bc, ac],
  rightAngles: [0],
});

/** Triangle ABC avec I milieu de [AB] et J milieu de [AC] (segment [IJ] tracé). */
const milieuxFigure = (bcLabel: string | null, ijLabel: string | null): Figure => ({
  kind: 'polygon',
  vertices: [
    { name: 'A', x: 2, y: 5 },
    { name: 'B', x: 0, y: 0 },
    { name: 'C', x: 7, y: 0 },
  ],
  sideLabels: [null, bcLabel, null],
  extra: [{ from: { x: 1, y: 2.5 }, to: { x: 4.5, y: 2.5 }, label: ijLabel ?? undefined }],
});

/**
 * Notion reprise au lot ma-4e-n04 : identifiant conservé, 5 niveaux, version relevée (les énoncés
 * changent), un « sens » et la source du programme de 4e.
 */
const notion = (
  id: string,
  title: string,
  objective: string,
  memo: readonly Rich[],
  why: readonly Sens[],
  generate: (rng: Rng, level: Level) => QuestionDraft,
  advice?: Advice,
): Skill => ({ ...N(id, title, objective, memo, why, generate), version: 2, ...(advice ? { advice } : {}) });

// ——— Triangles : Pythagore, droite des milieux (lot ma-4e-n04) ———

const pythagoreHypotenuse = notion(
  'm4-pythagore-hypotenuse',
  'Pythagore : calculer l’hypoténuse',
  'Connaitre le théorème de Pythagore, sa réciproque, sa contraposée',
  [
    'Dans un triangle rectangle, le carré de l’**hypoténuse** égale la somme des deux autres carrés.',
    'Exemple : 3^2 + 4^2 = 5^2, donc l’hypoténuse mesure 5.',
  ],
  [
    sens(
      'usage',
      'Avec Pythagore, tu calcules une diagonale ou une distance sans la mesurer au mètre.',
      'Connaitre le théorème de Pythagore, sa réciproque, sa contraposée',
    ),
  ],
  (rng, level) => {
    if (level === 1 || level === 2) {
      const [a, b, c] = rng.pick(TRIPLES);
      const k = level === 1 ? 1 : rng.int(1, 2);
      const ab = a * k;
      const ac = b * k;
      const bc = c * k;
      const wrong = [
        { label: `${ab + ac} cm`, why: 'On additionne les **carrés**, puis on prend la racine carrée.' },
        { label: `${Math.abs(ab - ac)} cm`, why: 'On travaille avec les carrés des longueurs.' },
      ];
      if (level === 2) wrong.push({ label: `${2 * bc} cm`, why: 'La racine carrée de BC^2 donne BC, pas son double.' });
      return {
        prompt: `ABC est rectangle en A, AB = ${ab} cm et AC = ${ac} cm. Choisis la longueur de BC.`,
        figure: rightTriangle(`${ab} cm`, `${ac} cm`, '?'),
        ...choice(rng, `${bc} cm`, wrong),
        hint: 'BC est l’hypoténuse : calcule BC^2 = AB^2 + AC^2.',
        steps: [
          'Observe le schéma : l’angle droit est en A.',
          `Calcule BC^2 = ${ab}^2 + ${ac}^2 = ${bc * bc}.`,
          `Cherche la racine carrée : BC = **${bc} cm**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const [a, b, c] = rng.pick(TRIPLES);
      const k = rng.int(1, 3);
      const ab = a * k;
      const ac = b * k;
      const bc = c * k;
      return {
        prompt: `ABC est rectangle en A, AB = ${ab} cm et AC = ${ac} cm. Calcule BC.`,
        figure: rightTriangle(`${ab} cm`, `${ac} cm`, '?'),
        answer: num(bc, 'cm'),
        traps: traps(r(bc), [
          [ab + ac, 'On additionne les **carrés**, puis la racine carrée.'],
          [Math.abs(ab - ac), 'On travaille avec les carrés des longueurs.'],
        ]),
        hint: 'Calcule d’abord BC^2 = AB^2 + AC^2.',
        steps: [
          'Repère l’angle droit en A : BC est l’hypoténuse.',
          `Calcule BC^2 = ${ab}^2 + ${ac}^2 = ${bc * bc}.`,
          `Prends la racine carrée : BC = **${bc} cm**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      let a = rng.int(2, 12);
      let b = rng.int(2, 12);
      while (Number.isInteger(Math.sqrt(a * a + b * b))) {
        a = rng.int(2, 12);
        b = rng.int(2, 12);
      }
      const t = tenth(Math.sqrt(a * a + b * b));
      return {
        prompt: `ABC est rectangle en A, AB = ${a} cm et AC = ${b} cm. Calcule BC, arrondi au dixième.`,
        figure: rightTriangle(`${a} cm`, `${b} cm`, '?'),
        answer: { ...num(t, 'cm'), round: 1 },
        traps: traps(t, [
          [r(a + b), 'On additionne les **carrés**, puis la racine carrée.'],
          [r(a * a + b * b), 'C’est BC^2 : il reste à prendre la racine carrée.'],
        ]),
        hint: 'Calcule BC^2, prends la racine, puis arrondis au dixième.',
        steps: [
          `Calcule BC^2 = ${a}^2 + ${b}^2 = ${a * a + b * b}.`,
          `Prends la racine carrée de ${a * a + b * b}.`,
          `Arrondis au dixième : BC = **${fmt(t)} cm**.`,
        ],
        targetSeconds: 50,
      };
    }
    const [a, b, c] = rng.pick(TRIPLES);
    const k = rng.int(1, 3);
    const ab = a * k;
    const ac = b * k;
    const bc = c * k;
    const ctx = rng.pick([
      {
        p: `Un écran rectangulaire mesure ${ab} cm sur ${ac} cm`,
        ask: 'Calcule la longueur de sa diagonale.',
        u: 'cm',
      },
      {
        p: `Une sangle est tendue du sol au haut d’un mur : elle monte de ${ac} m et son pied est à ${ab} m du mur`,
        ask: 'Calcule la longueur de la sangle.',
        u: 'm',
      },
      {
        p: `Sur un plan, un chemin part de A : ${ab} m vers l’est, puis ${ac} m vers le nord, jusqu’à B`,
        ask: 'Calcule la distance AB à vol d’oiseau.',
        u: 'm',
      },
    ]);
    return {
      prompt: `${ctx.p}. ${ctx.ask}`,
      figure: rightTriangle(`${ab} ${ctx.u}`, `${ac} ${ctx.u}`, '?'),
      answer: num(bc, ctx.u),
      traps: traps(r(bc), [
        [ab + ac, 'On additionne les **carrés**, puis la racine carrée.'],
        [Math.abs(ab - ac), 'On travaille avec les carrés des longueurs.'],
      ]),
      hint: 'Cherche le triangle rectangle dans la situation.',
      steps: [
        'Dessine le triangle rectangle formé par la situation.',
        `Calcule d^2 = ${ab}^2 + ${ac}^2 = ${bc * bc}.`,
        `Prends la racine carrée : d = **${bc} ${ctx.u}**.`,
      ],
      targetSeconds: 60,
    };
  },
  'calculatrice',
);

const pythagoreCote = notion(
  'm4-pythagore-cote',
  'Pythagore : calculer un côté de l’angle droit',
  'Connaitre le théorème de Pythagore, sa réciproque, sa contraposée',
  [
    'Si l’**hypoténuse** mesure 13 cm et un côté 5 cm, l’autre côté mesure 12 cm.',
    'On a soustrait les carrés : 13^2 − 5^2 = 12^2.',
  ],
  [
    sens(
      'usage',
      'Pythagore retrouve un côté inconnu, comme la hauteur atteinte par une échelle.',
      'Connaitre le théorème de Pythagore, sa réciproque, sa contraposée',
    ),
  ],
  (rng, level) => {
    if (level === 1 || level === 2) {
      const [a, b, c] = rng.pick(TRIPLES);
      const askAB = level === 1 ? true : rng.int(0, 1) === 1;
      const given = askAB ? b : a;
      const asked = askAB ? a : b;
      const known = askAB ? 'AC' : 'AB';
      const unknown = askAB ? 'AB' : 'AC';
      const wrong = [
        { label: `${c - given} cm`, why: 'On soustrait les **carrés**, pas les longueurs.' },
        { label: `${c + given} cm`, why: 'On soustrait : hypoténuse^2 − autre carré^2.' },
      ];
      if (level === 2)
        wrong.push({
          label: `${fmt(tenth(Math.sqrt(given * given + c * c)))} cm`,
          why: 'Ici on soustrait les carrés, on n’additionne pas.',
        });
      return {
        prompt: `ABC est rectangle en A. BC = ${c} cm et ${known} = ${given} cm. Choisis la longueur de ${unknown}.`,
        figure: rightTriangle(askAB ? '?' : `${given} cm`, askAB ? `${given} cm` : '?', `${c} cm`),
        ...choice(rng, `${asked} cm`, wrong),
        hint: `On soustrait les carrés : ${unknown}^2 = BC^2 − ${known}^2.`,
        steps: [
          'Repère l’hypoténuse : c’est BC.',
          `Calcule ${unknown}^2 = ${c}^2 − ${given}^2 = ${asked * asked}.`,
          `Prends la racine carrée : ${unknown} = **${asked} cm**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const [a, b, c] = rng.pick(TRIPLES);
      const k = rng.int(1, 2);
      const bc = c * k;
      const ac = b * k;
      const ab = a * k;
      return {
        prompt: `ABC est rectangle en A. BC = ${bc} cm (l’hypoténuse) et AC = ${ac} cm. Calcule AB.`,
        figure: rightTriangle('?', `${ac} cm`, `${bc} cm`),
        answer: num(ab, 'cm'),
        traps: traps(r(ab), [
          [tenth(Math.sqrt(ac * ac + bc * bc)), 'On soustrait les carrés : AB^2 = BC^2 − AC^2.'],
          [bc - ac, 'On travaille avec les carrés des longueurs.'],
          [bc + ac, 'On soustrait, on n’additionne pas.'],
        ]),
        hint: 'Soustrais les carrés : AB^2 = BC^2 − AC^2.',
        steps: [
          `Repère l’hypoténuse : BC = ${bc} cm.`,
          `Calcule AB^2 = ${bc}^2 − ${ac}^2 = ${ab * ab}.`,
          `Prends la racine carrée : AB = **${ab} cm**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      const [a, b, c] = rng.pick(TRIPLES);
      const k = r(1, 2);
      const bc = mul(r(c), k);
      const ac = mul(r(b), k);
      const ab = mul(r(a), k);
      return {
        prompt: `ABC est rectangle en A : BC = ${fmt(bc)} cm et AC = ${fmt(ac)} cm. Donne AB.`,
        figure: rightTriangle('?', `${fmt(ac)} cm`, `${fmt(bc)} cm`),
        answer: num(ab, 'cm'),
        traps: traps(ab, [
          [sub(bc, ac), 'On soustrait les **carrés**, pas les longueurs.'],
          [tenth(Math.sqrt(toN(ac) ** 2 + toN(bc) ** 2)), 'On soustrait : BC^2 − AC^2.'],
        ]),
        hint: 'Soustrais les carrés avant la racine carrée.',
        steps: [
          `Repère l’hypoténuse : BC = ${fmt(bc)} cm.`,
          `Calcule AB^2 = ${fmt(bc)}^2 − ${fmt(ac)}^2 = ${fmt(mul(ab, ab))}.`,
          `Prends la racine carrée : AB = **${fmt(ab)} cm**.`,
        ],
        targetSeconds: 45,
      };
    }
    const [a, b, c] = rng.pick(TRIPLES);
    const k = rng.pick([r(1), r(1, 2)]);
    const len = mul(r(c), k);
    const foot = mul(r(a), k);
    const hgt = mul(r(b), k);
    const ctx = rng.pick([
      `Une échelle de ${fmt(len)} m est posée contre un mur vertical. Son pied est à ${fmt(foot)} m du mur.`,
      `Un toboggan a une rampe de ${fmt(len)} m. Son arrivée est à ${fmt(foot)} m du départ au sol.`,
    ]);
    return {
      prompt: `${ctx} Calcule la hauteur atteinte.`,
      answer: num(hgt, 'm'),
      traps: traps(hgt, [
        [sub(len, foot), 'On soustrait les **carrés** : h^2 = rampe^2 − pied^2.'],
        [tenth(Math.sqrt(toN(len) ** 2 + toN(foot) ** 2)), 'La rampe est l’hypoténuse : on soustrait.'],
      ]),
      hint: 'Le sol, la hauteur et la rampe forment un triangle rectangle.',
      steps: [
        'Repère le triangle rectangle : le sol, la hauteur, la rampe.',
        `Calcule h^2 = ${fmt(len)}^2 − ${fmt(foot)}^2 = ${fmt(mul(hgt, hgt))}.`,
        `Prends la racine carrée : h = **${fmt(hgt)} m**.`,
      ],
      targetSeconds: 60,
    };
  },
  'calculatrice',
);

const reciproque = notion(
  'm4-pythagore-reciproque',
  'Le triangle est-il rectangle ?',
  'Connaitre le théorème de Pythagore, sa réciproque, sa contraposée',
  [
    'On compare le carré du plus grand côté à la somme des deux autres **carrés**.',
    'Égalité : le triangle est rectangle (**réciproque**). Sinon, il ne l’est pas (**contraposée**).',
  ],
  [
    sens(
      'usage',
      'La réciproque vérifie qu’un angle est droit, par exemple le coin d’une table.',
      'Mener un travail de logique sur la réciproque et la contraposée',
    ),
  ],
  (rng, level) => {
    if (level === 1 || level === 2) {
      const [a, b, c] = rng.pick(TRIPLES);
      const right = level === 1;
      const sides = right ? [a, b, c] : rng.shuffle([a, b, c + 1]);
      const good = right ? 'Oui' : 'Non';
      const big = right ? c : c + 1;
      const wrong = right
        ? [
            { label: 'Non', why: `Compare : ${c}^2 = ${c * c} et ${a}^2 + ${b}^2 = ${a * a + b * b}.` },
            { label: 'On ne peut pas savoir', why: 'Avec les trois côtés, on peut toujours tester.' },
          ]
        : [
            {
              label: 'Oui',
              why: `${big}^2 = ${big * big} et ${a}^2 + ${b}^2 = ${a * a + b * b} : pas d’égalité.`,
            },
            { label: 'On ne peut pas savoir', why: 'Avec les trois côtés, on peut toujours tester.' },
          ];
      return {
        prompt: `Un triangle a pour côtés ${sides[0]} cm, ${sides[1]} cm et ${sides[2]} cm. Est-il rectangle ?`,
        ...choice(rng, good, wrong),
        hint: 'Compare le carré du plus grand côté aux deux autres carrés.',
        steps: [
          `Repère le plus grand côté : ${Math.max(...sides)} cm.`,
          'Calcule son carré et la somme des deux autres carrés.',
          `Compare les deux nombres : **${good.toLowerCase()}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const [a, b, c] = rng.pick(TRIPLES);
      const sides = rng.shuffle([a, b, c]);
      const good = `${c}^2 = ${a}^2 + ${b}^2`;
      return {
        prompt: `Un triangle a des côtés ${sides[0]} cm, ${sides[1]} cm et ${sides[2]} cm. Quelle égalité faut-il tester ?`,
        ...choice(rng, good, [
          { label: `${a}^2 = ${b}^2 + ${c}^2`, why: 'Le carré isolé est celui du **plus grand** côté.' },
          { label: `${b}^2 = ${a}^2 + ${c}^2`, why: `${c} est le plus grand côté.` },
        ]),
        hint: 'Le carré isolé est toujours celui du plus grand côté.',
        steps: [
          `Repère le plus grand côté : ${c} cm.`,
          'Mets son carré seul à gauche de l’égalité.',
          `Écris le test : **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      const [a, b, c] = rng.pick(TRIPLES);
      const k = rng.int(1, 4);
      const right = rng.int(0, 1) === 1;
      const big = right ? c * k : c * k + 1;
      const sides = rng.shuffle([a * k, b * k, big]);
      const good = right
        ? 'Il est rectangle, d’après la réciproque.'
        : 'Il n’est pas rectangle, d’après la contraposée.';
      return {
        prompt: `Un triangle ABC a pour côtés ${sides[0]} cm, ${sides[1]} cm et ${sides[2]} cm. Choisis la bonne conclusion.`,
        ...choice(rng, good, [
          {
            label: right
              ? 'Il n’est pas rectangle, d’après la contraposée.'
              : 'Il est rectangle, d’après la réciproque.',
            why: `Compare ${big}^2 = ${big * big} et la somme des deux autres carrés.`,
          },
          { label: 'On ne peut pas conclure avec trois côtés.', why: 'Trois côtés suffisent toujours à tester.' },
        ]),
        hint: 'Compare le carré du plus grand côté à la somme des deux autres.',
        steps: [
          `Repère le plus grand côté : ${big} cm.`,
          `Calcule ${big}^2 = ${big * big} et la somme des deux autres carrés.`,
          `Conclus : **${good}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const [a, b, c] = rng.pick(TRIPLES);
    const k = rng.int(1, 3);
    const right = rng.int(0, 1) === 1;
    // Inégalité triangulaire stricte : a·k + b·k > big, donc l'ajout est borné par k·(a+b−c) − 1.
    const big = right ? c * k : c * k + rng.int(1, k * (a + b - c) - 1);
    const sides = rng.shuffle([a * k, b * k, big]);
    const s = `${sides[0]} cm, ${sides[1]} cm et ${sides[2]} cm`;
    const ctx = rng.pick([
      (t: string) => `Un menuisier mesure un panneau triangulaire : ${t}. A-t-il un angle droit ?`,
      (t: string) => `Une voile triangulaire a pour côtés ${t}. Est-elle rectangle ?`,
      (t: string) => `Un terrain a la forme d’un triangle de côtés ${t}. A-t-il un angle droit ?`,
    ]);
    return {
      prompt: ctx(s),
      ...choice(rng, right ? 'Oui' : 'Non', [
        {
          label: right ? 'Non' : 'Oui',
          why: `Compare ${big}^2 = ${big * big} et la somme des deux autres carrés : ${a * k * (a * k) + b * k * (b * k)}.`,
        },
        { label: 'On ne peut pas savoir', why: 'Avec les trois côtés, on peut toujours tester.' },
      ]),
      hint: 'Teste l’égalité de Pythagore avec les trois côtés.',
      steps: [
        `Repère le plus grand côté : ${big} cm.`,
        `Calcule ${big}^2 = ${big * big} et la somme des deux autres carrés.`,
        `Conclus : **${right ? 'oui' : 'non'}**.`,
      ],
      targetSeconds: 50,
    };
  },
  'calculatrice',
);

const droiteMilieux = notion(
  'm4-droite-milieux',
  'Droite des milieux',
  'Connaitre les trois théorèmes relatifs à la droite des milieux dans un triangle',
  [
    'Le segment qui joint les deux **milieux** mesure la moitié du troisième côté.',
    'Il est **parallèle** à ce troisième côté.',
  ],
  [
    sens(
      'usage',
      'La droite des milieux calcule une longueur à partir de sa moitié, sur un plan ou un toit.',
      'Connaitre les trois théorèmes relatifs à la droite des milieux dans un triangle',
    ),
  ],
  (rng, level) => {
    if (level === 1) {
      const bc = 2 * rng.int(3, 15);
      return {
        prompt: `Dans ABC, I est le milieu de [AB] et J celui de [AC]. BC = ${bc} cm. Choisis IJ.`,
        figure: milieuxFigure(`${bc} cm`, 'IJ'),
        ...choice(rng, `${bc / 2} cm`, [
          { label: `${bc} cm`, why: 'IJ mesure **la moitié** de BC, pas BC.' },
          { label: `${2 * bc} cm`, why: 'IJ mesure la moitié, pas le double.' },
        ]),
        hint: 'Le segment des milieux mesure la moitié du 3e côté.',
        steps: [
          'Repère les deux milieux I et J sur le schéma.',
          'Retiens : IJ = BC ÷ 2.',
          `Calcule : IJ = **${bc / 2} cm**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      const bc = 2 * rng.int(3, 15);
      return {
        prompt: 'Dans ABC, I est le milieu de [AB] et J celui de [AC]. Que peut-on dire de (IJ) ?',
        figure: milieuxFigure(`${bc} cm`, 'IJ'),
        ...choice(rng, '(IJ) est parallèle à (BC) et IJ = BC/2', [
          { label: '(IJ) est perpendiculaire à (BC)', why: 'Le segment des milieux est parallèle au 3e côté.' },
          { label: 'IJ = BC', why: 'IJ mesure la **moitié** de BC.' },
          { label: 'IJ = 2 × BC', why: 'IJ mesure la moitié, pas le double.' },
        ]),
        hint: 'Retiens le théorème de la droite des milieux.',
        steps: [
          'Observe les milieux I et J.',
          'Retiens : parallèle au 3e côté, et moitié de sa longueur.',
          'Conclus : **(IJ) est parallèle à (BC) et IJ = BC/2**.',
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const bc = 2 * rng.int(3, 15);
      return {
        prompt: `Dans ABC, I est le milieu de [AB], J celui de [AC], et BC = ${bc} cm. Calcule IJ.`,
        figure: milieuxFigure(`${bc} cm`, '?'),
        answer: num(bc / 2, 'cm'),
        traps: traps(r(bc / 2), [
          [bc, 'IJ = BC ÷ 2 : la moitié, pas BC.'],
          [2 * bc, 'IJ = BC ÷ 2, pas le double.'],
        ]),
        hint: 'Le segment qui joint les milieux vaut la moitié du 3e côté.',
        steps: ['Repère les milieux I et J.', 'Retiens : IJ = BC ÷ 2.', `Calcule : IJ = ${bc} ÷ 2 = **${bc / 2} cm**.`],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      const whole = rng.int(0, 1) === 1;
      const m = 2 * rng.int(3, 15) + 1;
      const half = r(m, 2);
      if (whole) {
        return {
          prompt: `Dans ABC, I est le milieu de [AB], J celui de [AC], et BC = ${m} cm. Calcule IJ.`,
          figure: milieuxFigure(`${m} cm`, '?'),
          answer: num(half, 'cm'),
          traps: traps(half, [
            [m, 'IJ = BC ÷ 2, pas BC.'],
            [2 * m, 'IJ = BC ÷ 2, pas le double.'],
          ]),
          hint: 'Le segment des milieux vaut la moitié du 3e côté.',
          steps: [
            'Repère les milieux I et J.',
            `Calcule IJ = ${m} ÷ 2.`,
            `Écris le résultat : IJ = **${fmt(half)} cm**.`,
          ],
          targetSeconds: 35,
        };
      }
      return {
        prompt: `Dans ABC, I est le milieu de [AB], J celui de [AC], et IJ = ${fmt(half)} cm. Calcule BC.`,
        figure: milieuxFigure('?', `${fmt(half)} cm`),
        answer: num(m, 'cm'),
        traps: traps(r(m), [
          [half, 'BC = 2 × IJ, pas IJ.'],
          [sub(half, r(1)), 'BC = 2 × IJ, pas IJ − 1.'],
        ]),
        hint: 'Le 3e côté est le double du segment des milieux.',
        steps: [
          'Repère les milieux I et J.',
          `Calcule BC = 2 × ${fmt(half)}.`,
          `Écris le résultat : BC = **${m} cm**.`,
        ],
        targetSeconds: 35,
      };
    }
    const bc = 2 * rng.int(4, 20);
    const askHalf = rng.int(0, 1) === 1;
    const ctx = rng.pick([
      'Dans le triangle ABC du toit d’une maison, I est le milieu de [AB] et J celui de [AC]',
      'Sur la maquette d’un pont, dans le triangle ABC, I est le milieu de [AB] et J celui de [AC]',
      'Dans la voile triangulaire ABC, I est le milieu de [AB] et J celui de [AC]',
    ]);
    const v = askHalf ? bc / 2 : bc;
    return {
      prompt: `${ctx}. ${askHalf ? `BC = ${bc} cm. Calcule IJ.` : `IJ = ${bc / 2} cm. Calcule BC.`}`,
      figure: milieuxFigure(askHalf ? `${bc} cm` : '?', askHalf ? '?' : `${bc / 2} cm`),
      answer: num(v, 'cm'),
      traps: traps(r(v), [
        [askHalf ? bc : bc / 2, askHalf ? 'IJ = BC ÷ 2 : la moitié.' : 'BC = 2 × IJ : le double.'],
        [2 * v, askHalf ? 'Pas le double : la moitié.' : 'Pas la moitié : le double.'],
      ]),
      hint: 'Applique le théorème de la droite des milieux.',
      steps: [
        'Repère les milieux I et J dans le contexte.',
        askHalf ? `Calcule IJ = ${bc} ÷ 2.` : `Calcule BC = 2 × ${bc / 2}.`,
        `Écris le résultat : **${v} cm**.`,
      ],
      targetSeconds: 45,
    };
  },
);

const cercleCirconscrit = notion(
  'm4-cercle-circonscrit',
  'Triangle rectangle et cercle circonscrit',
  'Déterminer le centre du cercle circonscrit d’un triangle rectangle',
  [
    'Dans un triangle rectangle, l’**hypoténuse** est un **diamètre** du **cercle circonscrit**.',
    'Le centre du cercle est le **milieu** de l’hypoténuse.',
  ],
  [
    sens(
      'usage',
      'Le cercle circonscrit d’un triangle rectangle aide à tracer un angle droit sans équerre.',
      'Construire des rectangles sans équerre',
    ),
  ],
  (rng, level) => {
    if (level === 1) {
      const [, , c] = rng.pick(TRIPLES);
      return {
        prompt: `ABC est rectangle en A et BC = ${c} cm. Choisis le rayon de son cercle circonscrit.`,
        ...choice(rng, `${fmt(r(c, 2))} cm`, [
          { label: `${c} cm`, why: 'BC est le **diamètre** : le rayon est la moitié.' },
          { label: `${2 * c} cm`, why: 'Le rayon est la moitié du diamètre, pas le double.' },
        ]),
        hint: 'L’hypoténuse est un diamètre du cercle circonscrit.',
        steps: [
          `Repère l’hypoténuse : BC = ${c} cm.`,
          'Retiens : BC est un diamètre du cercle circonscrit.',
          `Calcule le rayon : **${fmt(r(c, 2))} cm**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      const [, , c] = rng.pick(TRIPLES);
      return {
        prompt: `ABC est rectangle en A et BC = ${c} cm. Où est le centre de son cercle circonscrit ?`,
        ...choice(rng, 'Le milieu de [BC]', [
          { label: 'Le sommet A', why: 'A est sur le cercle, pas au centre.' },
          { label: 'Le milieu de [AB]', why: 'Le centre est le milieu de l’hypoténuse [BC].' },
        ]),
        hint: 'Le centre est le milieu de l’hypoténuse.',
        steps: [
          'Repère l’angle droit : il est en A.',
          'Retiens : le centre est le milieu de l’hypoténuse.',
          'Conclus : c’est **le milieu de [BC]**.',
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const [, , c] = rng.pick(TRIPLES);
      return {
        prompt: `ABC est rectangle en A et BC = ${c} cm. Calcule le rayon de son cercle circonscrit.`,
        answer: num(r(c, 2), 'cm'),
        traps: traps(r(c, 2), [
          [c, 'BC est le diamètre : le rayon est la moitié.'],
          [2 * c, 'Le rayon est la moitié du diamètre.'],
        ]),
        hint: 'Le rayon est la moitié du diamètre.',
        steps: [
          `Repère l’hypoténuse BC = ${c} cm.`,
          'Retiens : BC est un diamètre du cercle.',
          `Calcule : rayon = ${c} ÷ 2 = **${fmt(r(c, 2))} cm**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      const d = 2 * rng.int(3, 10) + 1;
      if (rng.int(0, 1) === 1) {
        return {
          prompt: `Le cercle circonscrit d’un triangle rectangle a pour diamètre ${d} cm. Calcule son rayon.`,
          answer: num(r(d, 2), 'cm'),
          traps: traps(r(d, 2), [
            [d, 'Le rayon est la moitié du diamètre.'],
            [2 * d, 'Pas le double : la moitié.'],
          ]),
          hint: 'Le rayon est la moitié du diamètre.',
          steps: [
            `Repère le diamètre : ${d} cm.`,
            'Calcule la moitié du diamètre.',
            `Écris : rayon = **${fmt(r(d, 2))} cm**.`,
          ],
          targetSeconds: 30,
        };
      }
      return {
        prompt: `Le cercle circonscrit d’un triangle rectangle a pour rayon ${fmt(r(d, 2))} cm. Calcule son diamètre.`,
        answer: num(d, 'cm'),
        traps: traps(r(d), [
          [r(d, 2), 'Le diamètre est le double du rayon.'],
          [r(d, 4), 'Pas la moitié : le double.'],
        ]),
        hint: 'Le diamètre est le double du rayon.',
        steps: [
          `Repère le rayon : ${fmt(r(d, 2))} cm.`,
          'Calcule le double du rayon.',
          `Écris : diamètre = **${d} cm**.`,
        ],
        targetSeconds: 30,
      };
    }
    const d = 2 * rng.int(4, 12);
    return {
      prompt: `A, B et C sont trois points d’un cercle et [BC] est un diamètre de ${d} cm. Calcule la mesure de l’angle BAC.`,
      answer: num(90, '°'),
      traps: traps(r(90), [
        [180, 'Un diamètre partage le cercle en deux demi-cercles.'],
        [45, 'L’angle inscrit dans un demi-cercle est droit.'],
      ]),
      hint: 'Un angle inscrit dans un demi-cercle est toujours droit.',
      steps: [
        'Repère le diamètre [BC] du cercle.',
        'Retiens : un angle inscrit dans un demi-cercle est droit.',
        'Conclus : l’angle BAC mesure **90°**.',
      ],
      targetSeconds: 40,
    };
  },
);

export const triangles = C(
  'm4-triangles',
  'geometrie',
  'Pythagore et droite des milieux',
  [pythagoreHypotenuse, pythagoreCote, reciproque, droiteMilieux, cercleCirconscrit],
  bossOf(
    [
      S(
        'm4-boss-triangles-echelle',
        'Problème : l’échelle',
        'Connaitre le théorème de Pythagore, sa réciproque, sa contraposée',
        ['Le mur, le sol et l’échelle forment un triangle rectangle : l’échelle est l’hypoténuse.'],
        (rng) => {
          const [a, b, c] = rng.pick([
            [3, 4, 5],
            [6, 8, 10],
            [5, 12, 13],
            [9, 12, 15],
          ] as const);
          const k = rng.pick([r(1, 2), r(1)]);
          const foot = mul(r(a), k);
          const len = mul(r(c), k);
          const hgt = mul(r(b), k);
          return {
            prompt: `Une échelle de ${fmt(len)} m est posée contre un mur vertical. Son pied est à ${fmt(foot)} m du mur. À quelle hauteur touche-t-elle le mur ?`,
            answer: num(hgt, 'm'),
            traps: traps(hgt, [
              [
                r(Math.round(Math.sqrt(toN(len) ** 2 + toN(foot) ** 2) * 10), 10),
                'L’échelle est l’hypoténuse : on **soustrait** les carrés.',
              ],
            ]),
            hint: 'hauteur^2 = échelle^2 − distance au mur^2.',
            steps: [
              `h^2 = ${fmt(len)}^2 − ${fmt(foot)}^2 = ${fmt(mul(len, len))} − ${fmt(mul(foot, foot))} = ${fmt(mul(hgt, hgt))}.`,
              `h = √${fmt(mul(hgt, hgt))} = **${fmt(hgt)} m**.`,
            ],
            targetSeconds: 60,
          };
        },
        { advice: 'calculatrice' },
      ),
      S(
        'm4-boss-triangles-ecran',
        'Problème : la diagonale de l’écran',
        'Connaitre le théorème de Pythagore, sa réciproque, sa contraposée',
        ['La diagonale d’un rectangle est l’hypoténuse du triangle rectangle formé avec deux côtés.'],
        (rng) => {
          const [a, b, c] = rng.pick(TRIPLES);
          const k = rng.int(2, 4);
          return {
            prompt: `Un écran rectangulaire mesure ${a * k} cm sur ${b * k} cm. Quelle est la longueur de sa diagonale ?`,
            answer: num(c * k, 'cm'),
            traps: traps(r(c * k), [[(a + b) * k, 'On additionne les carrés, puis racine carrée.']]),
            hint: 'diagonale^2 = longueur^2 + largeur^2.',
            steps: [`d^2 = ${(a * k) ** 2} + ${(b * k) ** 2} = ${(c * k) ** 2}.`, `d = **${c * k} cm**.`],
            targetSeconds: 50,
          };
        },
        { advice: 'calculatrice' },
      ),
    ],
    [
      S(
        'm4-boss-triangles-piege',
        'Piège : quel est le plus grand côté ?',
        'Mener un travail de logique sur la réciproque et la contraposée',
        ['Pour tester si un triangle est rectangle, le carré à isoler est celui du **plus grand** côté.'],
        (rng) => {
          const [a, b, c] = rng.pick(TRIPLES);
          return {
            prompt: `Un triangle a des côtés ${b} cm, ${c} cm et ${a} cm. Quelle égalité faut-il tester ?`,
            ...choice(rng, `${c}^2 = ${a}^2 + ${b}^2`, [
              { label: `${a}^2 = ${b}^2 + ${c}^2`, why: 'L’hypoténuse est le **plus grand** côté.' },
              { label: `${b}^2 = ${a}^2 + ${c}^2`, why: `${c} est le plus grand côté.` },
            ]),
            hint: 'L’hypoténuse éventuelle est le plus grand côté.',
            steps: [`Le plus grand côté est ${c} cm.`, `On teste **${c}^2 = ${a}^2 + ${b}^2**.`],
            targetSeconds: 25,
          };
        },
      ),
    ],
  ),
);

/** Valeur numérique d'un rationnel. */
function toN(x: { n: number; d: number }) {
  return x.n / x.d;
}
