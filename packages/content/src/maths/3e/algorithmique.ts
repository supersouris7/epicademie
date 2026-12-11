import { choice, num, traps } from '../../build.ts';
import { fmt, r } from '../../rational.ts';
import type { Block, Sens, SensType } from '../../types.ts';
import type { Rng } from '../../rng.ts';
import { bossOf, NAMES, sgn } from '../kit.ts';
import { N2 } from './complements-outils.ts';
import { S, C } from './commun.ts';

/**
 * Lot ma-3e-n05 : les notions du chapitre m3-algorithmique passent à 5 niveaux (identifiants
 * conservés, version 2). Les phrases de « sens » citent le programme du cycle 4 en vigueur pour le
 * brevet (BOEN n° 31 du 30 juillet 2020, version Éduscol), chapitre « Troisième ».
 */
const C4 = 'cycle4-2020';
const sens = (type: SensType, text: string, citation: string): Sens => ({ type, text, source: C4, citation });

// ——— Algorithmique ———

/** Niveau 1 : « et », valeur au milieu (QCM). */
const condL1 = (rng: Rng, lo: number, hi: number) => {
  const v = lo + rng.int(1, hi - lo - 1);
  const program: Block[] = [
    { op: 'set', variable: 'x', expr: String(v) },
    { op: 'if', cond: `x > ${lo} et x < ${hi}`, then: [{ op: 'say', expr: '1' }], else: [{ op: 'say', expr: '0' }] },
  ];
  return {
    prompt: 'Que dit le lutin à la fin ? Choisis.',
    figure: { kind: 'blocks' as const, program },
    ...choice(rng, '1', [
      { label: '0', why: `« et » : vérifie les deux conditions avec x = ${v}.` },
      { label: String(v), why: 'Le lutin affiche 1 ou 0, pas x.' },
    ]),
    hint: `Vérifie « x > ${lo} » et « x < ${hi} » avec x = ${v}.`,
    steps: [
      `Lis la valeur : x = ${v}.`,
      `Vérifie les deux conditions avec x = ${v} : toutes deux vraies.`,
      'Conclus : le lutin dit **1**.',
    ],
    targetSeconds: 30,
  };
};

/** Niveau 2 : « ou », valeur au milieu (QCM). */
const condL2 = (rng: Rng, lo: number, hi: number) => {
  const v = lo + rng.int(1, hi - lo - 1);
  const program: Block[] = [
    { op: 'set', variable: 'x', expr: String(v) },
    { op: 'if', cond: `x < ${lo} ou x > ${hi}`, then: [{ op: 'say', expr: '1' }], else: [{ op: 'say', expr: '0' }] },
  ];
  return {
    prompt: 'Le lutin exécute ce programme. Que dit-il à la fin ? Choisis.',
    figure: { kind: 'blocks' as const, program },
    ...choice(rng, '0', [
      { label: '1', why: `« ou » : une seule suffit, mais ici aucune n’est vraie (x = ${v}).` },
      { label: String(v), why: 'Le lutin affiche 1 ou 0, pas x.' },
      { label: String(lo + hi), why: 'Vérifie la condition avec x, pas avec d’autres nombres.' },
    ]),
    hint: `Avec x = ${v} : vérifie « x < ${lo} » et « x > ${hi} ».`,
    steps: [
      `Lis : x = ${v}.`,
      `Vérifie les deux conditions avec x = ${v} : toutes deux fausses.`,
      'Conclus : le lutin dit **0**.',
    ],
    targetSeconds: 30,
  };
};

/** Niveau 3 : « et » au bord (saisie). */
const condL3 = (lo: number, hi: number, v: number) => {
  const truth = v > lo && v < hi;
  const program: Block[] = [
    { op: 'set', variable: 'x', expr: String(v) },
    { op: 'if', cond: `x > ${lo} et x < ${hi}`, then: [{ op: 'say', expr: '1' }], else: [{ op: 'say', expr: '0' }] },
  ];
  return {
    prompt: 'Que dit le lutin à la fin ?',
    figure: { kind: 'blocks' as const, program },
    answer: num(truth ? 1 : 0),
    traps: traps(r(truth ? 1 : 0), [
      [truth ? 0 : 1, '« et » : les deux conditions doivent être vraies ; regarde le cas au bord.'],
      [v, 'Le lutin affiche 1 ou 0, pas x.'],
    ]),
    hint: `Vérifie les deux conditions avec x = ${v}, même au bord.`,
    steps: [
      `Lis : x = ${v}.`,
      `Vérifie « x > ${lo} » : ${v > lo ? 'vrai' : 'faux'} ; « x < ${hi} » : ${v < hi ? 'vrai' : 'faux'}.`,
      `Conclus : le lutin dit **${truth ? 1 : 0}**.`,
    ],
    targetSeconds: 35,
  };
};

/** Niveau 4 : « ≥ et ≤ », bords acceptés (saisie). */
const condL4 = (lo: number, hi: number, v: number) => {
  const truth = v >= lo && v <= hi;
  const program: Block[] = [
    { op: 'set', variable: 'x', expr: String(v) },
    {
      op: 'if',
      cond: `x ≥ ${lo} et x ≤ ${hi}`,
      then: [{ op: 'say', expr: '1' }],
      else: [{ op: 'say', expr: '0' }],
    },
  ];
  return {
    prompt: 'Exécute ce programme : que dit le lutin à la fin ?',
    figure: { kind: 'blocks' as const, program },
    answer: num(truth ? 1 : 0),
    traps: traps(r(truth ? 1 : 0), [
      [truth ? 0 : 1, '« et » avec ≥ et ≤ : les valeurs au bord sont acceptées ici.'],
      [v, 'Le lutin affiche 1 ou 0, pas x.'],
    ]),
    hint: 'Avec ≥ et ≤, les valeurs au bord comptent.',
    steps: [
      `Lis : x = ${v}.`,
      `Vérifie « x ≥ ${lo} » : ${v >= lo ? 'vrai' : 'faux'} ; « x ≤ ${hi} » : ${v <= hi ? 'vrai' : 'faux'}.`,
      `Conclus : le lutin dit **${truth ? 1 : 0}**.`,
    ],
    targetSeconds: 35,
  };
};

/** Niveau 5 : deux variables en contexte de jeu (saisie). */
const condL5 = (rng: Rng) => {
  const score = rng.int(80, 150);
  const bouclier = rng.int(30, 70);
  const ok = score > 100 && bouclier > 50;
  const program: Block[] = [
    { op: 'set', variable: 'score', expr: String(score) },
    { op: 'set', variable: 'bouclier', expr: String(bouclier) },
    {
      op: 'if',
      cond: 'score > 100 et bouclier > 50',
      then: [{ op: 'say', expr: '1' }],
      else: [{ op: 'say', expr: '0' }],
    },
  ];
  return {
    prompt: `Dans un jeu, on gagne si le score dépasse 100 et si le bouclier dépasse 50. score = ${score}, bouclier = ${bouclier}. Le lutin affiche 1 ou 0 : que dit-il ?`,
    figure: { kind: 'blocks' as const, program },
    answer: num(ok ? 1 : 0),
    traps: traps(r(ok ? 1 : 0), [
      [ok ? 0 : 1, '« et » : il faut les deux conditions vraies.'],
      [score, 'Le lutin affiche 1 ou 0, pas le score.'],
    ]),
    hint: 'Vérifie « score > 100 » puis « bouclier > 50 ».',
    steps: [
      `Lis : score = ${score}, bouclier = ${bouclier}.`,
      `Vérifie « score > 100 » : ${score > 100 ? 'vrai' : 'faux'} ; « bouclier > 50 » : ${bouclier > 50 ? 'vrai' : 'faux'}.`,
      `Conclus : le lutin dit **${ok ? 1 : 0}**.`,
    ],
    targetSeconds: 45,
  };
};

const conditionsComposees = N2(
  'm3-conditions-composees',
  'Conditions composées (et, ou)',
  'Utiliser des conditions composées',
  [
    'Une **condition** composée « et » : les deux conditions doivent être vraies.',
    'Avec « ou » : une seule condition vraie suffit.',
  ],
  sens(
    'usage',
    '« Taille ≥ 1,30 m et âge ≥ 10 ans » : les règles des manèges et des jeux combinent les conditions.',
    'Utiliser des conditions composées.',
  ),
  (rng, level) => {
    const lo = rng.int(5, 12);
    const hi = lo + rng.int(3, 6);
    if (level === 1) return condL1(rng, lo, hi);
    if (level === 2) return condL2(rng, lo, hi);
    if (level === 3 || level === 4) {
      const v = rng.pick([lo, hi, lo - 1, hi + 1, lo + rng.int(1, hi - lo - 1)]);
      return level === 3 ? condL3(lo, hi, v) : condL4(lo, hi, v);
    }
    return condL5(rng);
  },
);

const boucleConditionnelle = N2(
  'm3-boucle-conditionnelle',
  'Boucle « répéter jusqu’à »',
  'Utiliser une boucle conditionnelle',
  [
    '« Répéter jusqu’à **condition** » : on refait le bloc tant que la condition est fausse.',
    'On s’arrête dès que la condition devient vraie.',
  ],
  sens(
    'usage',
    '« Répéter jusqu’à avoir assez d’argent » : la boucle s’arrête toute seule dès que la condition est atteinte.',
    'Utiliser une boucle conditionnelle.',
  ),
  (rng, level) => {
    if (level === 1) {
      const limit = rng.pick([15, 20, 25]);
      const step = rng.pick([4, 5, 6]);
      let v = 0;
      while (!(v > limit)) v += step;
      const program: Block[] = [
        { op: 'set', variable: 'n', expr: '0' },
        { op: 'until', cond: `n > ${limit}`, body: [{ op: 'change', variable: 'n', by: String(step) }] },
        { op: 'say', expr: 'n' },
      ];
      return {
        prompt: 'Que dit le lutin à la fin ? Choisis.',
        figure: { kind: 'blocks', program },
        ...choice(rng, String(v), [
          { label: String(limit), why: `À ${limit}, la condition « n > ${limit} » est encore fausse.` },
          { label: String(v - step), why: `Avec ${v - step}, la boucle continue encore.` },
        ]),
        hint: `Ajoute ${step} jusqu’à dépasser ${limit}.`,
        steps: [
          'Pars de n = 0.',
          `Ajoute ${step} à chaque tour jusqu’à n > ${limit}.`,
          `Conclus : le lutin dit **${v}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const start = rng.int(1, 4);
      const step = rng.int(3, 7);
      const limit = rng.int(20, 40);
      let v = start;
      while (!(v > limit)) v += step;
      const program: Block[] = [
        { op: 'set', variable: 'n', expr: String(start) },
        { op: 'until', cond: `n > ${limit}`, body: [{ op: 'change', variable: 'n', by: String(step) }] },
        { op: 'say', expr: 'n' },
      ];
      return {
        prompt: 'Le lutin exécute ce programme bloc par bloc. Que dit-il à la fin ? Choisis.',
        figure: { kind: 'blocks', program },
        ...choice(rng, String(v), [
          { label: String(v - step), why: 'La boucle continue tant que la condition est fausse.' },
          { label: String(limit), why: `La condition est « n > ${limit} », pas « n = ${limit} ».` },
          { label: String(v + step), why: 'La boucle s’arrête au premier n qui convient.' },
        ]),
        hint: `Quel est le premier n, en partant de ${start} et en ajoutant ${step}, strictement supérieur à ${limit} ?`,
        steps: [
          `Pars de n = ${start}, ajoute ${step} à chaque tour.`,
          `Cherche le premier n tel que n > ${limit}.`,
          `Conclus : le lutin dit **${v}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      const step = rng.int(3, 9);
      const limit = rng.int(20, 60);
      const start = rng.int(0, 5);
      let v = start;
      let turns = 0;
      while (!(v > limit)) {
        v += step;
        turns++;
      }
      const program: Block[] = [
        { op: 'set', variable: 'n', expr: String(start) },
        { op: 'until', cond: `n > ${limit}`, body: [{ op: 'change', variable: 'n', by: String(step) }] },
        { op: 'say', expr: 'n' },
      ];
      return {
        prompt: 'Que dit le lutin à la fin ?',
        figure: { kind: 'blocks', program },
        answer: num(v),
        traps: traps(r(v), [
          [v - step, `Avec ${v - step}, « n > ${limit} » est encore faux : la boucle continue.`],
          [limit, 'À la limite, la condition est encore fausse : un tour de plus.'],
        ]),
        hint: `Ajoute ${step} jusqu’à dépasser ${limit}.`,
        steps: [
          `Pars de n = ${start}.`,
          `Ajoute ${step} à chaque tour : ${Array.from({ length: Math.min(turns, 6) }, (_, i) => start + step * (i + 1)).join(', ')}${turns > 6 ? '…' : ''}.`,
          `Conclus : le premier n > ${limit} est **${v}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      const step = rng.int(3, 9);
      const limit = rng.int(20, 60);
      const start = rng.int(0, 5);
      let v = start;
      while (!(v >= limit)) v += step;
      const program: Block[] = [
        { op: 'set', variable: 'n', expr: String(start) },
        { op: 'until', cond: `n ≥ ${limit}`, body: [{ op: 'change', variable: 'n', by: String(step) }] },
        { op: 'say', expr: 'n' },
      ];
      return {
        prompt: 'Exécute la boucle « répéter jusqu’à » : que dit le lutin ?',
        figure: { kind: 'blocks', program },
        answer: num(v),
        traps: traps(r(v), [
          [v - step, `Avec ${v - step}, « n ≥ ${limit} » est encore faux.`],
          [v + step, 'La boucle s’arrête dès que la condition est vraie.'],
        ]),
        hint: `Ici, atteindre ${limit} suffit : teste « n ≥ ${limit} ».`,
        steps: [
          `Pars de n = ${start}, ajoute ${step} à chaque tour.`,
          `Cherche le premier n tel que n ≥ ${limit}.`,
          `Conclus : le lutin dit **${v}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const per = rng.pick([5, 7, 8, 10]);
    const goal = rng.int(60, 200);
    const weeks = Math.ceil(goal / per);
    const program: Block[] = [
      { op: 'set', variable: 'épargne', expr: '0' },
      { op: 'set', variable: 'semaines', expr: '0' },
      {
        op: 'until',
        cond: `épargne ≥ ${goal}`,
        body: [
          { op: 'change', variable: 'épargne', by: String(per) },
          { op: 'change', variable: 'semaines', by: '1' },
        ],
      },
      { op: 'say', expr: 'semaines' },
    ];
    return {
      prompt: `${rng.pick(NAMES)} met ${per} € de côté chaque semaine, jusqu’à avoir au moins ${goal} €. Combien de semaines faut-il ?`,
      figure: { kind: 'blocks', program },
      answer: num(weeks),
      traps: traps(r(weeks), [
        [Math.floor(goal / per), 'Il faut atteindre l’objectif : une semaine de plus si besoin.'],
        [Math.round(goal / per), `Vérifie : après ces semaines, a-t-on au moins ${goal} € ?`],
      ]),
      hint: `Combien de fois ${per} € faut-il pour atteindre ${goal} € ?`,
      steps: [
        `Divise : ${goal} ÷ ${per} = ${fmt(r(Math.round((goal / per) * 100), 100))}.`,
        `Arrondis au-dessus : il faut ${weeks} semaines.`,
        `Conclus : **${weeks}** semaines.`,
      ],
      targetSeconds: 50,
    };
  },
);

const structurer = N2(
  'm3-structurer',
  'Programme complet avec variables',
  'Structurer des programmes',
  ['Dans un programme, suis chaque **variable** ligne par ligne.', 'Note ses valeurs à chaque tour de boucle.'],
  sens(
    'metier',
    'Un programme bien structuré se lit comme un relevé de compte : chaque variable, ligne par ligne.',
    'Structurer des programmes.',
  ),
  (rng, level) => {
    if (level === 1) {
      const a0 = rng.pick([1, 2]);
      const times = rng.pick([3, 4, 5, 6]);
      const program: Block[] = [
        { op: 'set', variable: 'a', expr: String(a0) },
        { op: 'set', variable: 'b', expr: '0' },
        {
          op: 'repeat',
          times,
          body: [
            { op: 'change', variable: 'b', by: 'a' },
            { op: 'set', variable: 'a', expr: 'a × 2' },
          ],
        },
        { op: 'say', expr: 'b' },
      ];
      let a = a0;
      let b = 0;
      for (let i = 0; i < times; i++) {
        b += a;
        a *= 2;
      }
      return {
        prompt: 'Que dit le lutin à la fin ? Choisis.',
        figure: { kind: 'blocks', program },
        ...choice(rng, String(b), [
          { label: String(a), why: 'Le lutin dit b, pas a.' },
          { label: String(times), why: 'b accumule a à chaque tour.' },
        ]),
        hint: 'Fais un tableau : a et b à chaque tour.',
        steps: [
          `Note au départ : a = ${a0}, b = 0.`,
          'Ajoute a à b à chaque tour, puis double a.',
          `Conclus : le lutin dit **${b}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const a0 = rng.pick([2, 3]);
      const dv = rng.pick([2, 3]);
      const times = rng.pick([3, 4, 5]);
      const program: Block[] = [
        { op: 'set', variable: 'a', expr: String(a0) },
        { op: 'set', variable: 'b', expr: '0' },
        {
          op: 'repeat',
          times,
          body: [
            { op: 'change', variable: 'b', by: 'a' },
            { op: 'change', variable: 'a', by: String(dv) },
          ],
        },
        { op: 'say', expr: 'b' },
      ];
      let a = a0;
      let b = 0;
      for (let i = 0; i < times; i++) {
        b += a;
        a += dv;
      }
      return {
        prompt: 'Le lutin exécute ce programme. Que dit-il à la fin ? Choisis.',
        figure: { kind: 'blocks', program },
        ...choice(rng, String(b), [
          { label: String(a), why: 'Le lutin dit b, pas a.' },
          { label: String(times), why: 'b accumule a à chaque tour.' },
          { label: sgn(a - dv), why: 'C’est le dernier a ajouté à b.' },
        ]),
        hint: 'Fais un tableau de a et b tour par tour.',
        steps: [
          `Note au départ : a = ${a0}, b = 0.`,
          `Ajoute a à b à chaque tour, puis augmente a de ${dv}.`,
          `Conclus : b = **${b}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      const a0 = rng.pick([1, 2]);
      const times = rng.int(3, 6);
      const program: Block[] = [
        { op: 'set', variable: 'a', expr: String(a0) },
        { op: 'set', variable: 'b', expr: '0' },
        {
          op: 'repeat',
          times,
          body: [
            { op: 'change', variable: 'b', by: 'a' },
            { op: 'set', variable: 'a', expr: 'a × 2' },
          ],
        },
        { op: 'say', expr: 'b' },
      ];
      let a = a0;
      let b = 0;
      for (let i = 0; i < times; i++) {
        b += a;
        a *= 2;
      }
      return {
        prompt: 'Que dit le lutin à la fin ?',
        figure: { kind: 'blocks', program },
        answer: num(b),
        traps: traps(r(b), [
          [a, 'Le lutin dit b, pas a.'],
          [times, 'b reçoit a à chaque tour, et a double.'],
        ]),
        hint: 'Fais un tableau : a et b à chaque tour.',
        steps: [
          `Note au départ : a = ${a0}, b = 0.`,
          `Ajoute a à b à chaque tour, puis double a : b = ${Array.from({ length: times }, (_, i) => a0 * 2 ** i).join(' + ')}.`,
          `Conclus : b = **${b}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 4) {
      const n0 = rng.pick([2, 3]);
      const times = rng.int(3, 6);
      const program: Block[] = [
        { op: 'set', variable: 'n', expr: String(n0) },
        { op: 'set', variable: 's', expr: '0' },
        {
          op: 'repeat',
          times,
          body: [
            { op: 'change', variable: 's', by: 'n' },
            { op: 'change', variable: 'n', by: '1' },
          ],
        },
        { op: 'say', expr: 's' },
      ];
      let n = n0;
      let s = 0;
      for (let i = 0; i < times; i++) {
        s += n;
        n += 1;
      }
      return {
        prompt: 'Exécute ce programme : que dit le lutin à la fin ?',
        figure: { kind: 'blocks', program },
        answer: num(s),
        traps: traps(r(s), [
          [n, 'Le lutin dit s, pas n.'],
          [times, 's accumule n à chaque tour.'],
        ]),
        hint: 'Tableau des valeurs de n et s à chaque tour.',
        steps: [
          `Note au départ : n = ${n0}, s = 0.`,
          'Ajoute n à s à chaque tour, puis augmente n de 1.',
          `Conclus : s = **${s}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const v0 = rng.pick([2, 3, 4]);
    const dv = rng.pick([1, 2, 3]);
    const times = rng.pick([4, 5, 6]);
    const program: Block[] = [
      { op: 'set', variable: 'v', expr: String(v0) },
      { op: 'set', variable: 'p', expr: '0' },
      {
        op: 'repeat',
        times,
        body: [
          { op: 'change', variable: 'p', by: 'v' },
          { op: 'change', variable: 'v', by: String(dv) },
        ],
      },
      { op: 'say', expr: 'p' },
    ];
    let v = v0;
    let p = 0;
    for (let i = 0; i < times; i++) {
      p += v;
      v += dv;
    }
    return {
      prompt: `Un robot avance en ligne droite : sa position p part de 0 et sa vitesse v de ${v0} m. À chaque seconde, il avance de v mètres, puis v augmente de ${dv}. Où est le robot après ${times} secondes ?`,
      figure: { kind: 'blocks', program },
      answer: num(p, 'm'),
      traps: traps(r(p), [
        [v, 'Le lutin affiche la position p, pas la vitesse v.'],
        [times, 'p accumule les déplacements, seconde par seconde.'],
      ]),
      hint: 'Fais le tableau de v et p à chaque seconde.',
      steps: [
        `Note au départ : v = ${v0}, p = 0.`,
        `Ajoute v à p à chaque seconde, puis augmente v de ${dv}.`,
        `Conclus : p = **${p}** m.`,
      ],
      targetSeconds: 55,
    };
  },
);

export const algorithmique = C(
  'm3-algorithmique',
  'informatique',
  'Algorithmique',
  [conditionsComposees, boucleConditionnelle, structurer],
  bossOf(
    [
      S(
        'm3-boss-algo-epargne',
        'Problème : l’épargne',
        'Utiliser une boucle conditionnelle',
        ['« répéter jusqu’à épargne ≥ objectif » : on compte les tours de boucle.'],
        (rng) => {
          const per = rng.int(5, 15);
          const goal = rng.int(60, 200);
          const months = Math.ceil(goal / per);
          return {
            prompt: `${rng.pick(NAMES)} met ${per} € de côté chaque mois, en partant de 0, jusqu’à avoir au moins ${goal} €. Combien de mois faut-il ?`,
            figure: {
              kind: 'blocks',
              program: [
                { op: 'set', variable: 'épargne', expr: '0' },
                { op: 'set', variable: 'mois', expr: '0' },
                {
                  op: 'until',
                  cond: `épargne ≥ ${goal}`,
                  body: [
                    { op: 'change', variable: 'épargne', by: String(per) },
                    { op: 'change', variable: 'mois', by: '1' },
                  ],
                },
                { op: 'say', expr: 'mois' },
              ],
            },
            answer: num(months),
            traps: traps(r(months), [
              [Math.floor(goal / per), 'Il faut **atteindre** l’objectif : un mois de plus si besoin.'],
            ]),
            hint: `Combien de fois ${per} pour atteindre ${goal} ?`,
            steps: [
              `${goal} ÷ ${per} ≈ ${fmt(r(Math.round((goal / per) * 100), 100))}.`,
              `Il faut **${months}** mois.`,
            ],
            targetSeconds: 45,
          };
        },
      ),
      S(
        'm3-boss-algo-acces',
        'Problème : le manège',
        'Utiliser des conditions composées',
        ['Accès au manège : taille ≥ 1,30 m **et** âge ≥ 10 ans. Il faut les deux.'],
        (rng) => {
          const t = r(rng.int(120, 145), 100);
          const age = rng.int(7, 14);
          const ok = t.n / t.d >= 1.3 && age >= 10;
          return {
            prompt: `Règle : on monte si taille ≥ 1,30 m et âge ≥ 10 ans. Noah mesure ${fmt(t)} m et a ${age} ans. Peut-il monter ?`,
            ...choice(
              rng,
              ok ? 'Oui' : 'Non',
              [{ label: ok ? 'Non' : 'Oui', why: '« et » : les deux conditions doivent être vraies.' }],
              true,
            ),
            hint: 'Teste les deux conditions.',
            steps: [
              `Taille ≥ 1,30 : ${t.n / t.d >= 1.3 ? 'vrai' : 'faux'}. Âge ≥ 10 : ${age >= 10 ? 'vrai' : 'faux'}.`,
              `**${ok ? 'Oui' : 'Non'}**.`,
            ],
            targetSeconds: 30,
          };
        },
      ),
    ],
    [
      S(
        'm3-boss-algo-piege',
        'Piège : la boucle infinie',
        'Utiliser une boucle conditionnelle',
        ['Si la condition d’arrêt ne devient jamais vraie, la boucle ne s’arrête jamais.'],
        (rng) => {
          const s = rng.int(2, 5);
          return {
            prompt: `n part de 0. « répéter jusqu’à n = 7 : ajouter ${s * 2} à n ». La boucle s’arrête-t-elle ?`,
            ...choice(rng, 'Non, jamais', [
              { label: 'Oui, quand n dépasse 7', why: 'La condition est « n = 7 », pas « n > 7 ».' },
              { label: 'Oui, au bout de 7 tours', why: `n vaut toujours un multiple de ${s * 2}, jamais 7.` },
            ]),
            hint: `Quelles valeurs prend n ? 0, ${s * 2}, ${s * 4}…`,
            steps: [
              `n prend les valeurs 0, ${s * 2}, ${s * 4}… (que des nombres pairs).`,
              'n ne vaut jamais 7 : **non, jamais** (boucle infinie).',
            ],
            targetSeconds: 30,
          };
        },
      ),
    ],
  ),
);
