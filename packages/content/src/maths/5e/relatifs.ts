import { choice, distinct, num, traps } from '../../build.ts';
import { abs, add, cmp, fmt, fmtSigned, neg, r, sub } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Chapter, Level, QuestionDraft } from '../../types.ts';
import { NAMES, par, sgn } from '../kit.ts';
import { sens } from './audit.ts';
import { skill, relative, counted, isNegative, nth } from './relatifsOutils.ts';
import { addition, soustraction, sommes } from './relatifsCalculs.ts';
import { comparer, droite, vocab } from './relatifsReperes.ts';

/* ——— Problèmes ——— */

/** Somme écrite avec parenthèses autour d'un négatif : 3 − (−4). */
const minus = (a: number, b: number) => `${sgn(a)} − ${par(b)}`;

function problemes12(rng: Rng, level: Level): QuestionDraft {
  const start = -rng.int(2, 12);
  const move = rng.int(3, 15);
  const kinds = level === 1 ? (['monte', 'baisse'] as const) : (['monte', 'baisse', 'ecart'] as const);
  const kind = rng.pick(kinds);
  const high = rng.int(2, 12);
  const [good, wrong] =
    kind === 'monte'
      ? [`${sgn(start)} + ${move}`, [`${sgn(start)} − ${move}`, `${move} − ${par(start)}`, `${sgn(-start)} + ${move}`]]
      : kind === 'baisse'
        ? [
            `${sgn(start)} − ${move}`,
            [`${sgn(start)} + ${move}`, `${move} − ${par(start)}`, `${sgn(-start)} − ${move}`],
          ]
        : [minus(high, start), [`${high} + ${par(start)}`, minus(start, high), `${sgn(start)} + ${high}`]];
  const prompt =
    kind === 'ecart'
      ? `La nuit, il fait ${sgn(start)} °C ; le jour, ${high} °C. Choisis le calcul de l’écart.`
      : `Il fait ${sgn(start)} °C. La température ${kind === 'monte' ? 'monte' : 'baisse'} de ${move} °C. Choisis le calcul.`;
  const why = (label: string) =>
    kind === 'ecart'
      ? 'Un écart se calcule : la plus grande valeur moins la plus petite.'
      : label.startsWith(sgn(start))
        ? 'Vérifie le sens : monter ajoute, baisser soustrait.'
        : 'Pars de la température de départ, avec son signe.';
  return {
    prompt,
    ...choice(
      rng,
      good,
      wrong.slice(0, level === 1 ? 2 : 3).map((label) => ({ label, why: why(label) })),
    ),
    hint: kind === 'ecart' ? 'Cherche la distance entre les deux températures.' : 'Imagine le thermomètre bouger.',
    steps: [
      'Repère les valeurs et le sens du changement.',
      kind === 'ecart'
        ? 'Soustrais la plus petite température à la plus grande.'
        : `Pars de ${sgn(start)}, puis ${kind === 'monte' ? 'ajoute' : 'enlève'} ${move}.`,
      `Choisis le calcul : **${good}**.`,
    ],
    targetSeconds: 25,
  };
}

function problemes3(rng: Rng): QuestionDraft {
  const down = rng.next() < 0.5;
  const context = rng.pick(['temperature', 'plongee', 'etage', 'score'] as const);
  const move = rng.int(3, 15);
  const start = down ? rng.int(-6, 8) : -rng.int(2, 12);
  const end = down ? start - move : start + move;
  const s = sgn(start);
  const stories = {
    temperature: [
      `Il fait ${s} °C. La température ${down ? 'baisse' : 'monte'} de ${move} °C.`,
      'la température finale',
      '°C',
    ],
    plongee: [
      `Un robot est à l’altitude ${s} m. Il ${down ? 'descend' : 'monte'} de ${move} m.`,
      'sa nouvelle altitude',
      'm',
    ],
    etage: [
      `Un ascenseur est à l’étage ${s}. Il ${down ? 'descend' : 'monte'} de ${counted(move, 'étage')}.`,
      'son étage d’arrivée',
      '',
    ],
    score: [
      `Un joueur a ${counted(start, 'point')}. Il ${down ? 'perd' : 'gagne'} ${counted(move, 'point')}.`,
      'son nouveau score',
      'points',
    ],
  } as const;
  const [story, what, unit] = stories[context];
  return {
    prompt: `${story} Calcule ${what}.`,
    answer: num(end, unit || undefined),
    traps: traps(r(end), [
      [down ? start + move : start - move, `Ici la valeur ${down ? 'diminue : soustrais' : 'augmente : ajoute'}.`],
      [-end, 'Vérifie de quel côté de zéro tu arrives.'],
    ]),
    hint: 'Dessine le départ, puis déplace-toi dans le bon sens.',
    steps: [
      `Place le départ : ${s}.`,
      `${down ? 'Enlève' : 'Ajoute'} ${move} : ${s} ${down ? '−' : '+'} ${move}.`,
      `Écris le résultat : **${sgn(end)}**.`,
    ],
    targetSeconds: 35,
  };
}

function problemes4(rng: Rng): QuestionDraft {
  if (rng.next() < 0.5) {
    const low = relative(rng, 1, 20);
    let other = relative(rng, 1, 20);
    while (cmp(low, other) === 0) other = relative(rng, 1, 20);
    const [bottom, top] = cmp(low, other) < 0 ? [low, other] : [other, low];
    const gap = sub(top, bottom);
    return {
      prompt: `Deux relevés : ${fmt(bottom)} °C et ${fmt(top)} °C. Calcule l’écart de température (en °C).`,
      answer: num(gap, '°C'),
      traps: traps(gap, [
        [add(top, bottom), 'Un écart se calcule avec une soustraction.'],
        [neg(gap), 'Un écart est une distance : soustrais le plus petit au plus grand.'],
      ]),
      hint: 'Quelle est la distance entre les deux relevés sur le thermomètre ?',
      steps: [
        `Repère le plus grand relevé : ${fmt(top)}.`,
        `Soustrais le plus petit : ${fmtSigned(top)} − ${fmtSigned(bottom)}.`,
        `Calcule l’écart : **${fmt(gap)}** °C.`,
      ],
      targetSeconds: 45,
    };
  }
  const change = relative(rng, 1, 12);
  const end = relative(rng, 1, 10);
  const start = sub(end, change);
  const up = !isNegative(change);
  return {
    prompt: `Après une ${up ? 'hausse' : 'baisse'} de ${fmt(abs(change))} °C, il fait ${fmt(end)} °C. Calcule la température de départ (en °C).`,
    answer: num(start, '°C'),
    traps: traps(start, [
      [add(end, change), 'Pour revenir au départ, fais le changement inverse.'],
      [neg(start), 'Vérifie : pars de ta réponse et refais le changement.'],
    ]),
    hint: 'Remonte le temps : annule le changement.',
    steps: [
      `Écris le changement : ${fmtSigned(change)}.`,
      `Soustrais ce changement : ${fmtSigned(end)} − ${fmtSigned(change)}.`,
      `Calcule le départ : **${fmt(start)}** °C.`,
    ],
    targetSeconds: 50,
  };
}

function problemes5(rng: Rng): QuestionDraft {
  if (rng.next() < 0.5) {
    const days = ['lundi', 'mardi', 'mercredi', 'jeudi'];
    const temps = distinct(
      rng,
      4,
      () => relative(rng, 1, 12),
      (v) => fmt(v),
    );
    const sorted = temps.toSorted(cmp);
    const [bottom, top] = [nth(sorted, 0), nth(sorted, 3)];
    const gap = sub(top, bottom);
    return {
      prompt:
        'Le tableau donne les températures de quatre matins. Calcule l’écart entre la plus haute et la plus basse (en °C).',
      figure: {
        kind: 'table',
        header: true,
        rows: [
          ['Jour', ...days],
          ['°C', ...temps.map(fmt)],
        ],
      },
      answer: num(gap, '°C'),
      traps: traps(gap, [
        [add(top, bottom), 'Un écart se calcule avec une soustraction.'],
        [abs(sub(nth(temps, 3), nth(temps, 0))), 'Cherche les températures extrêmes, pas la première et la dernière.'],
      ]),
      hint: 'Trouve d’abord les deux températures à comparer.',
      steps: [
        `Repère la plus haute : ${fmt(top)}. Repère la plus basse : ${fmt(bottom)}.`,
        `Écris la soustraction : ${fmtSigned(top)} − ${fmtSigned(bottom)}.`,
        `Calcule l’écart : **${fmt(gap)}** °C.`,
      ],
      targetSeconds: 60,
    };
  }
  const name = rng.pick(NAMES);
  const start = -rng.int(5, 40);
  const gain = rng.int(10, 60);
  const spent = rng.int(5, 30);
  const end = start + gain - spent;
  const goal = rng.int(Math.max(end + 1, 1), Math.max(end + 40, 41));
  const missing = goal - end;
  return {
    prompt: `Dans un jeu, ${name} a ${sgn(start)} points, gagne ${gain} points, puis perd ${spent} points. Calcule les points qui manquent pour atteindre ${goal}.`,
    answer: num(missing),
    traps: traps(r(missing), [
      [goal - (start + gain), 'N’oublie pas les points perdus.'],
      [end, 'C’est le score actuel : calcule ensuite ce qui manque.'],
    ]),
    hint: 'Trouve d’abord le score après les deux changements.',
    steps: [
      `Calcule le score : ${sgn(start)} + ${gain} − ${spent} = ${sgn(end)}.`,
      `Compare-le à l’objectif : ${goal}.`,
      `Soustrais : ${goal} − ${par(end)} = **${missing}**.`,
    ],
    targetSeconds: 70,
  };
}

const problemes = skill(
  'm5-relatifs-problemes',
  'Problèmes avec des relatifs',
  'Résoudre des problèmes mobilisant addition et soustraction de nombres décimaux relatifs',
  [
    'Dessine une droite verticale avec le zéro, comme un thermomètre.',
    'Quand la valeur monte, ajoute ; quand elle descend, soustrais.',
    'Un **écart** se calcule en soustrayant la plus petite valeur à la plus grande.',
  ],
  sens(
    'usage',
    'Température, temps, altitude : les relatifs servent à parler de grandeurs qui passent sous zéro.',
    'des grandeurs observables qui peuvent prendre des valeurs inférieures à zéro (température, temps, altitude, etc.)',
  ),
  (rng, level) => {
    if (level <= 2) return problemes12(rng, level);
    if (level === 3) return problemes3(rng);
    if (level === 4) return problemes4(rng);
    return problemes5(rng);
  },
);

export const relatifs: Chapter = {
  id: 'm5-relatifs',
  subject: 'maths',
  grade: '5e',
  domain: 'nombres',
  title: 'Nombres relatifs',
  skills: [vocab, droite, comparer, addition, soustraction, sommes, problemes],
};
