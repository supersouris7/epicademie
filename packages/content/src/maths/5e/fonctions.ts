import { choice, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Chapter, Level, QuestionDraft } from '../../types.ts';
import { notion } from './n01.ts';
import { SENS } from './n08.ts';

/* ───────────────────────── Fonctions (lot ma-5e-n08) ───────────────────────── */

/** Deux grandeurs liées : celle qui dépend de l'autre, celle qu'on choisit, et la phrase « en fonction de ». */
const PAIRS = [
  {
    dep: 'le périmètre d’un carré',
    ind: 'la longueur de son côté',
    text: 'le périmètre d’un carré en fonction de son côté',
  },
  {
    dep: 'le prix à payer',
    ind: 'le nombre de places',
    text: 'le prix à payer en fonction du nombre de places',
  },
  {
    dep: 'la distance parcourue à vélo',
    ind: 'la durée du trajet',
    text: 'la distance parcourue à vélo en fonction de la durée du trajet',
  },
  { dep: 'l’aire d’un carré', ind: 'la longueur de son côté', text: 'l’aire d’un carré en fonction de son côté' },
  {
    dep: 'le montant de la facture d’eau',
    ind: 'le volume d’eau consommé',
    text: 'le montant de la facture d’eau en fonction du volume d’eau consommé',
  },
] as const;

/** Prix à payer : un montant fixe, payé une seule fois, et un prix par unité. */
const OFFERS = [
  { place: 'Au bowling', per: 'une partie', fixed: 'la location des chaussures', many: 'parties' },
  { place: 'À la fête foraine', per: 'un tour de manège', fixed: 'le bracelet d’entrée', many: 'tours' },
  { place: 'À l’atelier de poterie', per: 'une séance', fixed: 'le matériel', many: 'séances' },
  { place: 'Au skatepark', per: 'une heure', fixed: 'la location du casque', many: 'heures' },
] as const;

/** Formules à calculer : texte, variable, substitution écrite et erreurs typiques. */
const FORMS = [
  {
    f: (x: number) => 4 * x,
    txt: 'P = 4 × c',
    what: 'Le périmètre P d’un carré en fonction de son côté c',
    v: 'c',
    sub: (x: number) => `4 × ${x}`,
    bad: [[(x: number) => x + 4, 'Le côté est multiplié par 4, il n’est pas augmenté de 4.']],
  },
  {
    f: (x: number) => 3 * x + 2,
    txt: 'P = 3 × n + 2',
    what: 'Le prix P (en €) en fonction du nombre n de tickets',
    v: 'n',
    sub: (x: number) => `3 × ${x} + 2`,
    bad: [
      [(x: number) => 3 * x, 'Le supplément de 2 € est oublié.'],
      [(x: number) => 5 * x, 'La multiplication se fait avant l’addition : 3 × n d’abord, puis + 2.'],
    ],
  },
  {
    f: (x: number) => 60 * x,
    txt: 'd = 60 × t',
    what: 'La distance d (en km) en fonction de la durée t (en h)',
    v: 't',
    sub: (x: number) => `60 × ${x}`,
    bad: [[(x: number) => x + 60, 'La durée est multipliée par 60, elle n’est pas augmentée de 60.']],
  },
  {
    f: (x: number) => x * x,
    txt: 'A = x^2',
    what: 'L’aire A (en cm^2) d’un carré en fonction de son côté x',
    v: 'x',
    sub: (x: number) => `${x} × ${x}`,
    bad: [
      [(x: number) => 2 * x, 'x^2 signifie x × x, pas 2 × x.'],
      [(x: number) => x + 2, 'x^2 signifie x × x, pas x + 2.'],
    ],
  },
  {
    f: (x: number) => 2 * x + 10,
    txt: 'P = 2 × L + 10',
    what: 'Le périmètre P (en cm) d’un rectangle de largeur 5 cm en fonction de sa longueur L',
    v: 'L',
    sub: (x: number) => `2 × ${x} + 10`,
    bad: [
      [(x: number) => 2 * x, 'Le + 10 de la formule est oublié.'],
      [(x: number) => 12 * x, 'La multiplication se fait avant l’addition : 2 × L d’abord, puis + 10.'],
    ],
  },
  {
    f: (x: number) => 2 * x + 12,
    txt: 'h = 2 × j + 12',
    what: 'La hauteur h (en cm) d’une plante en fonction du nombre j de jours',
    v: 'j',
    sub: (x: number) => `2 × ${x} + 12`,
    bad: [
      [(x: number) => 2 * x, 'La hauteur de départ (12 cm) est oubliée.'],
      [(x: number) => 14 * x, 'La multiplication se fait avant l’addition : 2 × j d’abord, puis + 12.'],
    ],
  },
] as const;

const formule = notion(
  'm5-fonctions-formule',
  'Grandeur en fonction d’une autre',
  'Introduire l’expression : « en fonction de » dans des contextes concrets ou mathématiques. Traduire la relation de dépendance entre deux grandeurs par un tableau de valeurs à partir d’une formule',
  [
    'Une **grandeur** peut dépendre d’une autre : le prix dépend du nombre de places. On dit « le prix en fonction du nombre de places ».',
    'Une **formule** permet de la calculer : avec P = 3 × n + 2 et n = 5, on trouve 3 × 5 + 2 = 17.',
  ],
  [SENS.fonction, SENS.grandeurs],
  (rng, level): QuestionDraft => {
    const x = (min: number, max: number, not?: number) => {
      let v = rng.int(min, max);
      while (v === not) v = rng.int(min, max);
      return v;
    };
    if (level === 1) {
      const p = rng.pick(PAIRS);
      return {
        prompt: `Choisis la grandeur qui dépend de l’autre dans « ${p.text} ».`,
        ...choice(rng, p.dep, [
          { label: p.ind, why: `On choisit librement ${p.ind} ; c’est ${p.dep} qui en découle.` },
          {
            label: 'Aucune des deux',
            why: 'L’expression « en fonction de » dit justement qu’une grandeur dépend de l’autre.',
          },
        ]),
        hint: 'Cherche la grandeur que l’on calcule à partir de l’autre.',
        steps: [
          'Repère les deux grandeurs de la phrase.',
          'Demande-toi laquelle on choisit d’abord, et laquelle on en déduit.',
          `Conclus : celle qu’on en déduit dépend de l’autre, c’est **${p.dep}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const o = rng.pick(OFFERS);
      const a = rng.int(2, 6);
      const b = rng.int(2, 9);
      const n = x(3, 8, a);
      const v = a * n + b;
      return {
        prompt: `${o.place}, ${o.per} coûte ${a} € et ${o.fixed} coûte ${b} €, payé une seule fois. Le prix est P = ${a} × n + ${b}, avec n le nombre de ${o.many}. Choisis P pour n = ${n}.`,
        ...choice(rng, String(v), [
          { label: String(a * n), why: `Les ${b} € payés une seule fois sont oubliés.` },
          { label: String((a + b) * n), why: `Les ${b} € ne sont pas à payer ${n} fois : une seule fois.` },
          {
            label: String(a * (n + b)),
            why: `Seul le prix par unité est multiplié par n : n n’est pas augmenté de ${b}.`,
          },
        ]),
        hint: 'Remplace n par sa valeur, puis calcule la multiplication avant l’addition.',
        steps: [
          `Remplace n par ${n} dans P = ${a} × n + ${b}.`,
          `Calcule d’abord la multiplication : ${a} × ${n} = ${a * n}.`,
          `Ajoute ${b} : ${a * n} + ${b} = **${v}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const f = rng.pick(FORMS);
      // Pour x^2, x = 2 donnerait 2 × x et x + 2 comme réponse juste : on part de 3.
      const v = x(f.v === 'x' ? 3 : 2, 12);
      const out = f.f(v);
      return {
        prompt: `${f.what} se calcule avec ${f.txt}. Calcule la valeur pour ${f.v} = ${v}.`,
        answer: num(out),
        traps: traps(
          r(out),
          f.bad.map(([g, why]) => [g(v), why] as const),
        ),
        hint: `Remplace ${f.v} par ${v} dans la formule, puis calcule en respectant les priorités.`,
        steps: [
          `Remplace ${f.v} par ${v} dans ${f.txt}.`,
          `Écris ${f.txt.split(' = ')[0]} = ${f.sub(v)}.`,
          `Calcule : **${out}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      const o = rng.pick(OFFERS);
      const a = rng.int(2, 6);
      const b = rng.int(2, 9);
      const n = x(5, 12);
      const v = a * n + b;
      return {
        prompt: `${o.place}, ${o.per} coûte ${a} € et ${o.fixed} coûte ${b} €, payé une seule fois. Calcule le prix à payer pour ${n} ${o.many}.`,
        answer: num(v, '€'),
        traps: traps(r(v), [
          [a * n, `Les ${b} € payés une seule fois sont oubliés.`],
          [(a + b) * n, `Les ${b} € ne se paient pas à chaque fois : une seule fois.`],
        ]),
        hint: 'Le prix dépend du nombre : repère ce qui se répète et ce qui ne se paie qu’une fois.',
        steps: [
          `Repère ce qui se répète : ${o.per} à ${a} €.`,
          `Calcule pour ${n} ${o.many} : ${a} × ${n} = ${a * n} €.`,
          `Ajoute une seule fois ${b} € : **${v} €**.`,
        ],
        targetSeconds: 35,
      };
    }
    const o = rng.pick(OFFERS);
    const a = rng.int(2, 4);
    const b = rng.int(4, 12);
    const c = rng.int(a + 1, a + 3);
    const n = x(3, 10);
    const pa = a * n + b;
    const pb = c * n;
    const gap = Math.abs(pa - pb);
    // Deux offres de même prix donneraient un écart nul : on change n pour les départager.
    const m = gap === 0 ? n + 1 : n;
    const ga = a * m + b;
    const gb = c * m;
    const diff = Math.abs(ga - gb);
    return {
      prompt: `${o.place}, deux offres donnent le prix selon le nombre n de ${o.many} : offre A, P = ${a} × n + ${b} ; offre B, P = ${c} × n. Calcule l’écart de prix entre A et B pour n = ${m}.`,
      answer: num(diff, '€'),
      traps: traps(r(diff), [
        [ga, 'C’est le prix de l’offre A ; on demande l’écart entre les deux prix.'],
        [gb, 'C’est le prix de l’offre B ; on demande l’écart entre les deux prix.'],
        [ga + gb, 'Un écart se calcule par une soustraction, pas par une addition.'],
      ]),
      hint: 'Calcule le prix de chaque offre pour la même valeur de n, puis compare.',
      steps: [
        `Calcule l’offre A : ${a} × ${m} + ${b} = ${ga}.`,
        `Calcule l’offre B : ${c} × ${m} = ${gb}.`,
        `Soustrais le plus petit du plus grand : **${diff}**.`,
      ],
      targetSeconds: 50,
    };
  },
);

/* ───────────────────────── Lire un graphique ───────────────────────── */

interface Situation {
  readonly xLabel: string;
  readonly yLabel: string;
  readonly xs: readonly number[];
  readonly xUnit: string;
  readonly yUnit: string;
  readonly start: readonly [number, number];
  readonly steps: readonly number[];
  readonly read: (x: number) => string;
  readonly when: (y: number) => string;
  readonly highest: string;
  readonly lowest: string;
  readonly range: string;
  /** Plafond réaliste des valeurs (le pouls d’un coureur ne dépasse pas 190). */
  readonly max?: number;
}

const SITUATIONS: readonly Situation[] = [
  {
    xLabel: 'Heure (h)',
    yLabel: 'Température (°C)',
    xs: [8, 10, 12, 14, 16, 18],
    xUnit: 'h',
    yUnit: '°C',
    start: [4, 10],
    steps: [-2, 2, 4, 2, -2, 0],
    read: (x) => `Quelle température faisait-il à ${x} h ?`,
    when: (y) => `À quelle heure la température était-elle de ${y} °C ?`,
    highest: 'À quelle heure la température a-t-elle été la plus élevée ?',
    lowest: 'À quelle heure la température a-t-elle été la plus basse ?',
    range: 'Quel est l’écart entre la température la plus haute et la plus basse de la journée ?',
  },
  {
    xLabel: 'Jour',
    yLabel: 'Visiteurs du parc',
    xs: [1, 2, 3, 4, 5, 6],
    xUnit: '',
    yUnit: 'visiteurs',
    start: [40, 100],
    steps: [-20, 10, 30, 20, -10, 20, -30],
    read: (x) => `Combien de visiteurs le parc a-t-il reçus le jour ${x} ?`,
    when: (y) => `Quel jour le parc a-t-il reçu ${y} visiteurs ?`,
    highest: 'Quel jour le parc a-t-il reçu le plus de visiteurs ?',
    lowest: 'Quel jour le parc a-t-il reçu le moins de visiteurs ?',
    range: 'Quel est l’écart entre le jour le plus fréquenté et le jour le moins fréquenté (en visiteurs) ?',
  },
  {
    xLabel: 'Temps (min)',
    yLabel: 'Pouls (battements par minute)',
    xs: [0, 5, 10, 15, 20, 25],
    xUnit: 'min',
    yUnit: 'battements par minute',
    start: [70, 90],
    steps: [-10, 20, 30, 10, -20, -10, 20],
    read: (x) => `Quel était le pouls d’un coureur après ${x} min ?`,
    when: (y) => `Après combien de minutes le pouls du coureur était-il de ${y} battements par minute ?`,
    highest: 'Après combien de minutes le pouls du coureur était-il le plus élevé ?',
    lowest: 'Après combien de minutes le pouls du coureur était-il le plus bas ?',
    range: 'Quel est l’écart entre le pouls le plus élevé et le pouls le plus bas du coureur ?',
    max: 190,
  },
];

interface Series {
  readonly s: Situation;
  readonly points: readonly { x: number; y: number }[];
}

/** Série de six points sans valeur répétée : chaque valeur de y se lit à un seul endroit. */
function series(rng: Rng): Series {
  const s = rng.pick(SITUATIONS);
  for (;;) {
    let y = rng.int(s.start[0], s.start[1]);
    const points = s.xs.map((x, i) => {
      if (i > 0) y += rng.pick(s.steps);
      return { x, y };
    });
    const ys = points.map((p) => p.y);
    if (new Set(ys).size === ys.length && ys.every((v) => v > 0 && v <= (s.max ?? Infinity))) return { s, points };
  }
}

const chartOf = ({ s, points }: Series) => ({
  kind: 'chart' as const,
  xLabel: s.xLabel,
  yLabel: s.yLabel,
  points,
  line: true,
});

const graphique = notion(
  'm5-fonctions-graphique',
  'Lire un graphique',
  'Lire et interpréter un graphique cartésien donné par une courbe ou un nuage de points',
  [
    'Pour lire une **courbe**, pars de l’axe du bas, monte jusqu’à elle, puis lis l’axe vertical.',
    'Pour l’inverse, pars de l’axe vertical, rejoins la courbe, puis descends lire l’axe du bas.',
  ],
  [SENS.graphique, SENS.fonction],
  (rng, level: Level): QuestionDraft => {
    const data = series(rng);
    const { s, points } = data;
    const figure = chartOf(data);
    const p = rng.pick(points);
    const unit = s.xUnit;
    const shown = (x: number) => `${x} ${unit}`.trim();
    const top = points.reduce((m, q) => (q.y > m.y ? q : m));
    const bottom = points.reduce((m, q) => (q.y < m.y ? q : m));
    const others = (keep: (q: { x: number; y: number }) => boolean) => points.filter((q) => keep(q));
    if (level === 1) {
      const wrong = rng.shuffle(others((q) => q.y !== p.y)).slice(0, 2);
      return {
        prompt: `${s.read(p.x)} Choisis la bonne valeur.`,
        figure,
        ...choice(
          rng,
          `${p.y} ${s.yUnit}`,
          wrong.map((q) => ({
            label: `${q.y} ${s.yUnit}`,
            why: `${q.y} est la valeur lue pour ${q.x}, pas pour ${p.x}.`,
          })),
        ),
        hint: `Pars de ${p.x} sur l’axe du bas, monte jusqu’à la courbe, puis lis à gauche.`,
        steps: [
          `Cherche ${p.x} sur l’axe du bas.`,
          'Monte tout droit jusqu’à la courbe.',
          `Va à gauche et lis l’axe vertical : **${p.y} ${s.yUnit}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const wrong = rng.shuffle(others((q) => q.x !== p.x)).slice(0, 3);
      return {
        prompt: `${s.when(p.y)} Choisis la bonne réponse.`,
        figure,
        ...choice(
          rng,
          shown(p.x),
          wrong.map((q) => ({ label: shown(q.x), why: `À ${q.x}, la valeur lue est ${q.y}, pas ${p.y}.` })),
        ),
        hint: 'Cette fois, pars de l’axe vertical, va jusqu’à la courbe, puis descends.',
        steps: [
          `Cherche ${p.y} sur l’axe vertical.`,
          'Suis la ligne tout droit jusqu’à la courbe.',
          `Descends lire l’axe du bas : **${shown(p.x)}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      return {
        prompt: s.read(p.x),
        figure,
        answer: num(p.y, s.yUnit),
        traps: traps(r(p.y), [[p.x, `${p.x} est la valeur de l’axe du bas : on lit l’axe vertical.`]]),
        hint: `Pars de ${p.x} sur l’axe du bas, monte jusqu’à la courbe, puis va à gauche.`,
        steps: [
          `Cherche ${p.x} sur l’axe du bas.`,
          'Monte tout droit jusqu’à la courbe.',
          `Va à gauche et lis l’axe vertical : **${p.y}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 4) {
      const wantMax = rng.int(0, 1) === 0;
      const pt = wantMax ? top : bottom;
      return {
        prompt: wantMax ? s.highest : s.lowest,
        figure,
        answer: num(pt.x, unit),
        traps: traps(r(pt.x), [
          [pt.y, `${pt.y} est la valeur de l’axe vertical ; on demande la valeur de l’axe du bas.`],
          [
            wantMax ? bottom.x : top.x,
            wantMax ? 'Ce point est le plus bas, pas le plus haut.' : 'Ce point est le plus haut, pas le plus bas.',
          ],
        ]),
        hint: `Repère le point le ${wantMax ? 'plus haut' : 'plus bas'} de la courbe, puis lis l’axe du bas.`,
        steps: [
          `Repère sur la courbe le point le ${wantMax ? 'plus haut' : 'plus bas'}.`,
          'Descends tout droit jusqu’à l’axe du bas.',
          `Lis la valeur : **${shown(pt.x)}**.`,
        ],
        targetSeconds: 25,
      };
    }
    const gap = top.y - bottom.y;
    return {
      prompt: s.range,
      figure,
      answer: num(gap, s.yUnit),
      traps: traps(r(gap), [
        [top.y, 'C’est la valeur la plus haute ; il faut aussi lire la plus basse.'],
        [top.y + bottom.y, 'Un écart se calcule par une soustraction, pas par une addition.'],
      ]),
      hint: 'Lis la valeur la plus haute et la valeur la plus basse, puis fais une soustraction.',
      steps: [
        `Lis le point le plus haut : ${top.y}.`,
        `Lis le point le plus bas : ${bottom.y}.`,
        `Soustrais : ${top.y} − ${bottom.y} = **${gap}**.`,
      ],
      targetSeconds: 40,
    };
  },
);

export const fonctions: Chapter = {
  id: 'm5-fonctions',
  subject: 'maths',
  grade: '5e',
  domain: 'fonctions',
  title: 'Fonctions',
  skills: [formule, graphique],
};
