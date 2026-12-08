import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { Block, QuestionDraft } from '../../types.ts';
import { NAMES } from '../kit.ts';
import { N, sens } from './complements-outils.ts';

/** Audit 4e : représenter une dépendance par un graphique, écrire un programme simple. */

// ——— Représenter une grandeur en fonction d’une autre ———

const formula = (a: number, b: number) => `y = ${a === 1 ? '' : a}x${b ? ` + ${b}` : ''}`;
const at = (x: number, y: number) => `(${x} ; ${y})`;
const plusB = (b: number) => (b ? ` + ${b}` : '');

const grid = {
  kind: 'grid' as const,
  xMin: 0,
  xMax: 10,
  yMin: 0,
  yMax: 10,
  axes: true,
  points: [],
  pick: true,
};

/** Coefficient, constante et abscisse tels que le point tienne dans le quadrillage 10 × 10. */
function onGrid(rng: Rng): readonly [number, number, number] {
  for (;;) {
    const a = rng.int(1, 3);
    const b = rng.int(0, 4);
    const x = rng.int(1, 6);
    const y = a * x + b;
    if (y <= 10 && y !== x) return [a, b, x];
  }
}

const graphique = N(
  'm4-representer-graphique',
  'Représenter une grandeur par un graphique',
  'Représenter l’expression d’une grandeur en fonction d’une autre par un graphique',
  [
    'Chaque valeur de x donne un point : x se lit en largeur, y en hauteur.',
    'Pour y = 2x + 1 et x = 3, on place le point (3 ; 7).',
  ],
  [
    sens(
      'usage',
      'Formule, graphique ou tableau montrent comment une grandeur dépend d’une autre.',
      'une formule, un graphique ou un tableau de valeurs pour traduire la dépendance d’une grandeur en fonction d’une autre',
    ),
  ],
  (rng, level): QuestionDraft => {
    const [a, b, x] = onGrid(rng);
    const y = a * x + b;
    if (level === 1) {
      return {
        prompt: `Dans un tableau, x = ${x} correspond à y = ${y}. Choisis le point à placer.`,
        ...choice(rng, at(x, y), [
          { label: at(y, x), why: 'La première coordonnée est x, la seconde y.' },
          { label: at(x, x), why: 'La hauteur est la valeur de y.' },
        ]),
        hint: 'Un point se note (largeur ; hauteur).',
        steps: [`Prends d’abord x = ${x}.`, `Prends ensuite y = ${y}.`, `Écris le point : **${at(x, y)}**.`],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      return {
        prompt: `On représente ${formula(a, b)}. Choisis le point du graphique d’abscisse ${x}.`,
        ...choice(rng, at(x, y), [
          { label: at(y, x), why: 'Les coordonnées sont inversées.' },
          { label: at(x, y + 1), why: 'Refais le calcul de la hauteur.' },
          { label: at(x + 1, y), why: `L’abscisse demandée est ${x}.` },
        ]),
        hint: 'Remplace x dans la formule pour trouver la hauteur.',
        steps: [
          `Remplace x par ${x} dans la formule.`,
          `Calcule y = ${a} × ${x}${plusB(b)} = ${y}.`,
          `Écris le point : **${at(x, y)}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3 || level === 4) {
      const swapped = { point: { x: y, y: x }, why: 'x se lit en largeur et y en hauteur.' };
      const common = {
        figure: grid,
        answer: { kind: 'point' as const, x, y },
        traps: y <= 10 ? [swapped] : [],
        targetSeconds: level === 3 ? 40 : 60,
      };
      if (level === 3) {
        return {
          ...common,
          prompt: `Place sur le quadrillage le point de ${formula(a, b)} d’abscisse ${x}.`,
          hint: 'Calcule d’abord la hauteur du point.',
          steps: [
            `Calcule y = ${a} × ${x}${plusB(b)} = ${y}.`,
            `Avance de ${x} vers la droite.`,
            `Monte de ${y} : place **${at(x, y)}**.`,
          ],
        };
      }
      return {
        ...common,
        prompt: `Place sur le quadrillage le point de ${formula(a, b)} dont l’ordonnée (la hauteur) vaut ${y}.`,
        hint: 'Cette fois, cherche x : résous une équation.',
        steps: [
          `Écris l’équation ${a} × x${plusB(b)} = ${y}.`,
          b ? `Calcule x = (${y} − ${b}) ÷ ${a} = ${x}.` : `Calcule x = ${y} ÷ ${a} = ${x}.`,
          `Place le point **${at(x, y)}**.`,
        ],
      };
    }
    const price = rng.int(2, 6);
    let fixed = rng.int(1, 12);
    if (fixed === price) fixed += 5;
    const what = rng.pick([
      ['d’une location de vélo', 'heures'],
      ['d’un abonnement d’escalade', 'séances'],
      ['d’une inscription au judo', 'stages'],
      ['d’un atelier de poterie', 'objets'],
    ]);
    const good = formula(price, fixed);
    return {
      prompt: `Ce graphique donne le prix y (en €) ${what[0]} selon le nombre x de ${what[1]}. Choisis la formule.`,
      figure: {
        kind: 'chart',
        xLabel: what[1] ?? '',
        yLabel: 'prix (€)',
        points: [0, 1, 2, 3, 4].map((i) => ({ x: i, y: price * i + fixed })),
        line: true,
      },
      ...choice(
        rng,
        good,
        [
          { label: formula(price + fixed, 0), why: 'Regarde le prix pour x = 0 : il n’est pas nul.' },
          { label: formula(fixed, price), why: 'Vérifie avec x = 0, puis avec x = 1.' },
          { label: formula(price, 0), why: 'Il manque le prix de départ.' },
        ].filter((o) => o.label !== good),
      ),
      hint: 'Lis le prix pour x = 0, puis de combien il augmente à chaque pas.',
      steps: [
        `Lis le prix de départ : ${fixed} € quand x = 0.`,
        `Compare x = 0 et x = 1 : le prix monte de ${price} €.`,
        `Écris la formule : **${good}**.`,
      ],
      targetSeconds: 75,
    };
  },
);

// ——— Écrire un programme simple ———

const GOALS = [
  { what: 'le double', good: 'réponse × 2', wrong: ['réponse + 2', 'réponse × réponse'] },
  { what: 'le triple', good: 'réponse × 3', wrong: ['réponse + 3', 'réponse × réponse × réponse'] },
  { what: 'le carré', good: 'réponse × réponse', wrong: ['réponse × 2', 'réponse + réponse'] },
  { what: 'le nombre suivant', good: 'réponse + 1', wrong: ['réponse × 1', 'réponse − 1'] },
  { what: 'le nombre précédent', good: 'réponse − 1', wrong: ['réponse + 1', '1 − réponse'] },
  { what: 'la moitié', good: 'réponse ÷ 2', wrong: ['réponse − 2', '2 ÷ réponse'] },
  { what: 'le nombre augmenté de 10', good: 'réponse + 10', wrong: ['réponse × 10', 'réponse − 10'] },
] as const;

const CONDITIONS = [
  { text: 'l’âge est strictement inférieur à', say: 'tarif réduit', op: '<' },
  { text: 'la note est strictement supérieure à', say: 'bravo', op: '>' },
  { text: 'le nombre est égal à', say: 'gagné', op: '=' },
] as const;

const ecrireProgramme = N(
  'm4-ecrire-programme',
  'Écrire un programme pour un objectif',
  'Représenter des conditions simples. Écrire un programme simple donné pour réaliser un objectif ou résoudre un problème',
  [
    'Un programme est une suite d’**instructions** exécutées dans l’ordre.',
    'Décide ce qu’il reçoit, ce qu’il calcule, puis ce qu’il dit.',
  ],
  [
    sens(
      'usage',
      'La pensée informatique aide à comprendre la place des algorithmes aujourd’hui.',
      'comprendre les enjeux contemporains liés à la place des algorithmes, à la programmation',
    ),
  ],
  (rng, level): QuestionDraft => {
    if (level === 1) {
      const g = rng.pick(GOALS);
      const name = rng.pick(NAMES);
      return {
        prompt: `Le lutin demande un nombre à ${name}. Il doit dire ${g.what}. Choisis l’expression à placer dans « dire ».`,
        ...choice(
          rng,
          g.good,
          g.wrong.map((label) => ({ label, why: 'Essaie avec le nombre 5 : le résultat ne convient pas.' })),
        ),
        hint: 'Essaie chaque expression avec le nombre 5.',
        steps: [
          'Choisis un nombre d’essai, par exemple 5.',
          'Trouve de tête le résultat attendu avec ce nombre.',
          `Garde l’expression **${g.good}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const c = rng.pick(CONDITIONS);
      const v = rng.int(5, 18);
      const good = `réponse ${c.op} ${v}`;
      return {
        prompt: `Le lutin doit dire « ${c.say} » seulement quand ${c.text} ${v}. Choisis la condition du bloc « si ».`,
        ...choice(
          rng,
          good,
          ['<', '>', '=']
            .filter((op) => op !== c.op)
            .map((op) => ({ label: `réponse ${op} ${v}`, why: `Teste la valeur ${v - 1}, puis ${v + 1}.` }))
            .concat(
              c.op === '='
                ? { label: `réponse ≠ ${v}`, why: 'Le signe ≠ veut dire « différent de ».' }
                : { label: `${v} ${c.op} réponse`, why: 'L’ordre des deux côtés change le sens.' },
            ),
        ),
        hint: 'Lis le signe comme une phrase, de gauche à droite.',
        steps: [
          'Repère le mot : inférieur, supérieur ou égal.',
          'Place la réponse à gauche du signe.',
          `Écris la condition **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    const k = rng.int(2, 9);
    const add = rng.int(2, 15);
    if (level === 3) {
      const ordered = ['demander un nombre', `mettre x à réponse × ${k}`, `ajouter ${add} à x`, 'dire x'];
      const shuffled = rng.shuffle(ordered);
      const items = shuffled.every((s, i) => s === ordered[i]) ? [...shuffled].reverse() : shuffled;
      return {
        prompt: `Range les blocs pour dire : « le nombre demandé multiplié par ${k}, puis augmenté de ${add} ».`,
        answer: { kind: 'order', items, correct: ordered.map((s) => items.indexOf(s)) },
        hint: 'Il faut recevoir le nombre avant de calculer avec.',
        steps: [
          'Place en premier le bloc qui demande le nombre.',
          `Calcule avec ${k}, puis ajoute ${add}.`,
          'Termine par le bloc **dire x**.',
        ],
        targetSeconds: 45,
      };
    }
    if (level === 4) {
      const limit = rng.int(10, 18);
      const price = rng.int(8, 15);
      const off = rng.int(2, 5);
      const conditions = rng.shuffle([`âge < ${limit}`, `âge > ${limit}`, `âge = ${limit}`]);
      const says = rng.shuffle([`${price - off}`, `${price}`, `${price + off}`]);
      const program: Block[] = [
        { op: 'ask', text: 'Quel âge ?', answer: limit },
        { op: 'set', variable: 'âge', expr: 'réponse' },
      ];
      return {
        prompt: `L’entrée coûte ${price} €, et ${off} € de moins avant ${limit} ans (non compris). Complète la suite du programme.`,
        figure: { kind: 'blocks', program },
        answer: {
          kind: 'cloze',
          parts: ['si ', ' alors dire ', `, sinon dire ${price}`],
          blanks: [
            { mode: 'list', options: conditions, correct: conditions.indexOf(`âge < ${limit}`) },
            { mode: 'list', options: says, correct: says.indexOf(`${price - off}`) },
          ],
        },
        hint: 'Écris d’abord la condition du tarif réduit, puis son prix.',
        steps: [
          `Écris la condition : âge < ${limit}.`,
          `Calcule le prix réduit : ${price} − ${off} = ${price - off}.`,
          `Complète : **si âge < ${limit} alors dire ${price - off}**.`,
        ],
        targetSeconds: 60,
      };
    }
    const start = rng.int(2, 9) * 5;
    const step = rng.int(2, 9);
    const times = rng.int(4, 15);
    const target = start + step * times;
    const [thing, unit] = rng.pick([
      ['Une tirelire', '€'],
      ['Une cagnotte de classe', '€'],
      ['Un compte de jeu', 'points'],
      ['Une collection', 'cartes'],
    ] as const);
    const accepted = (v: number) => ({ mode: 'text' as const, accepted: [String(v)] });
    return {
      prompt: `${thing} contient ${start} ${unit} au départ et gagne ${step} ${unit} chaque semaine. Complète le programme pour que le total atteigne ${target}.`,
      answer: {
        kind: 'cloze',
        parts: ['mettre total à ', ' ; répéter ', ' fois : ajouter ', ' à total'],
        blanks: [accepted(start), accepted(times), accepted(step)],
      },
      hint: 'Le nombre de répétitions est le gain total divisé par le gain d’une semaine.',
      steps: [
        `Mets au départ la valeur ${start}.`,
        `Calcule les répétitions : (${target} − ${start}) ÷ ${step} = ${times}.`,
        `Ajoute ${step} à chaque tour : **${start}, ${times}, ${step}**.`,
      ],
      targetSeconds: 90,
    };
  },
);

export const COMPLEMENTS_FONCTIONS = {
  fonctions: [graphique],
  algorithmique: [ecrireProgramme],
} as const;
