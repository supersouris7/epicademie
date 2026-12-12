import { choice, fraction, num, traps } from '../../build.ts';
import { fmt, frac, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure, QuestionDraft } from '../../types.ts';
import { NAMES } from '../kit.ts';
import { N, sens } from './complements-outils.ts';

/** Audit 4e : tableur et statistiques, fréquences, ratios, pourcentages, graphiques et programmes. */

const COLUMNS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

/** Une ligne de tableur : en-têtes de colonnes puis valeurs de la ligne `line`. */
const sheet = (values: readonly (number | string)[], line: number): Figure => ({
  kind: 'table',
  rows: [
    ['', ...COLUMNS.slice(0, values.length)],
    [String(line), ...values.map(String)],
  ],
  header: true,
});

/** `n` entiers dont la somme est multiple de `n`. */
function wholeMean(rng: Rng, n: number): number[] {
  const mean = rng.int(8, 14);
  for (;;) {
    const head = Array.from({ length: n - 1 }, () => mean + rng.int(-6, 6));
    const last = n * mean - head.reduce((s, v) => s + v, 0);
    if (last >= 0 && last <= 20) return [...head, last];
  }
}

const sum = (v: readonly number[]) => v.reduce((s, x) => s + x, 0);
const nth = (v: readonly number[], i: number) => v[i] ?? 0;
const median = (v: readonly number[]) => {
  const s = [...v].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? r(nth(s, m)) : r(nth(s, m - 1) + nth(s, m), 2);
};

// ——— Tableur et indicateurs ———

const tableur = N(
  'm4-tableur-statistiques',
  'Statistiques avec un tableur',
  'Utiliser le tableur pour calculer une moyenne, une médiane et l’étendue d’une série statistique',
  [
    'Dans un tableur, =MOYENNE(A1:E1) et =MEDIANE(A1:E1) lisent les cases de A1 à E1.',
    'L’étendue s’obtient avec =MAX(A1:E1)−MIN(A1:E1).',
  ],
  [
    sens(
      'histoire',
      'Willem Kersseboom a écrit au XVIIIe siècle des Essais d’arithmétique politique.',
      'Le premier traité des Essais d’arithmétique politique de Willem Kersseboom (XVIIIe s.)',
    ),
  ],
  (rng, level): QuestionDraft => {
    const line = rng.int(1, 9);
    if (level === 1 || level === 2) {
      const last = COLUMNS[rng.int(3, 7)] ?? 'E';
      const range = `A${line}:${last}${line}`;
      const f = (name: string) => `=${name}(${range})`;
      if (level === 1) {
        const ask = rng.pick([
          { what: 'la moyenne', good: 'MOYENNE', wrong: ['MEDIANE', 'SOMME'] },
          { what: 'la médiane', good: 'MEDIANE', wrong: ['MOYENNE', 'MAX'] },
          { what: 'la plus grande valeur', good: 'MAX', wrong: ['MIN', 'SOMME'] },
          { what: 'la plus petite valeur', good: 'MIN', wrong: ['MAX', 'MEDIANE'] },
          { what: 'la somme', good: 'SOMME', wrong: ['MOYENNE', 'MAX'] },
        ]);
        return {
          prompt: `Choisis la formule qui calcule ${ask.what} des cases ${range}.`,
          ...choice(
            rng,
            f(ask.good),
            ask.wrong.map((w) => ({ label: f(w), why: `${w} calcule autre chose que ${ask.what}.` })),
          ),
          hint: 'Le nom de la fonction dit ce qu’elle calcule.',
          steps: [
            'Lis le nom de chaque fonction.',
            `Cherche celle qui parle de ${ask.what}.`,
            `Choisis **${f(ask.good)}**.`,
          ],
          targetSeconds: 20,
        };
      }
      const good = `=MAX(${range})−MIN(${range})`;
      return {
        prompt: `Choisis la formule qui calcule l’étendue de la série placée en ${range}.`,
        ...choice(rng, good, [
          { label: `=MIN(${range})−MAX(${range})`, why: 'L’ordre est inversé : le résultat serait négatif.' },
          { label: f('MAX'), why: 'La plus grande valeur seule ne mesure pas l’écart.' },
          {
            label: `=MOYENNE(${range})−MIN(${range})`,
            why: 'L’étendue utilise la plus grande valeur, pas la moyenne.',
          },
        ]),
        hint: 'L’étendue est un écart entre les deux valeurs extrêmes.',
        steps: [
          'Rappelle-toi : étendue = maximum − minimum.',
          'Écris le maximum avant le minimum.',
          `Choisis **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const v = wholeMean(rng, 5);
      const mean = sum(v) / v.length;
      return {
        prompt: `La case F${line} contient =MOYENNE(A${line}:E${line}). Écris le nombre affiché.`,
        figure: sheet(v, line),
        answer: num(mean),
        traps: traps(r(mean), [
          [sum(v), 'C’est la somme : il faut encore diviser par le nombre de cases.'],
          [median(v), 'C’est la médiane, pas la moyenne.'],
          [nth(v, 2), 'La case du milieu n’est pas la moyenne.'],
        ]),
        hint: 'La moyenne est la somme divisée par le nombre de valeurs.',
        steps: [
          `Additionne les cases : ${v.join(' + ')} = ${sum(v)}.`,
          `Divise par ${v.length} cases.`,
          `Écris le résultat : **${mean}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 4) {
      const v = Array.from({ length: 6 }, () => rng.int(2, 30));
      const good = median(v);
      const sorted = [...v].sort((a, b) => a - b);
      return {
        prompt: `La case G${line} contient =MEDIANE(A${line}:F${line}). Écris le nombre affiché.`,
        figure: sheet(v, line),
        answer: num(good),
        traps: traps(good, [
          [r(nth(v, 2) + nth(v, 3), 2), 'Il faut ranger les valeurs avant de chercher le milieu.'],
          [r(sum(v), 6), 'C’est la moyenne : la formule demande la médiane.'],
          [nth(sorted, 2), 'Avec 6 valeurs, prends le milieu des 3e et 4e.'],
        ]),
        hint: 'Range les valeurs. Il y en a un nombre pair.',
        steps: [
          `Range les valeurs : ${sorted.join(' ; ')}.`,
          `Prends les deux du milieu : ${sorted[2]} et ${sorted[3]}.`,
          `Calcule leur demi-somme : **${fmt(good)}**.`,
        ],
        targetSeconds: 60,
      };
    }
    const all = wholeMean(rng, 5);
    const mean = sum(all) / 5;
    const known = all.slice(0, 4);
    const missing = nth(all, 4);
    const name = rng.pick(NAMES);
    const what = rng.pick(['ses notes', 'ses points au basket', 'ses minutes de lecture', 'ses longueurs de piscine']);
    return {
      prompt: `${name} suit ${what}. Écris la valeur à saisir en E${line} pour que =MOYENNE(A${line}:E${line}) affiche ${mean}.`,
      figure: sheet([...known, '?'], line),
      answer: num(missing),
      traps: traps(r(missing), [
        [mean, 'Les autres valeurs ne sont pas toutes égales à la moyenne.'],
        [5 * mean, 'C’est le total à atteindre : retire les valeurs déjà saisies.'],
        [4 * mean - sum(known), 'Il y a cinq cases dans la moyenne.'],
      ]),
      hint: 'Trouve d’abord le total que doivent atteindre les cinq cases.',
      steps: [
        `Calcule le total voulu : 5 × ${mean} = ${5 * mean}.`,
        `Additionne les cases remplies : ${sum(known)}.`,
        `Soustrais pour trouver la case : **${missing}**.`,
      ],
      targetSeconds: 75,
    };
  },
);

// ——— Fréquences et fluctuation ———

const frequences = N(
  'm4-frequences-fluctuation',
  'Fréquences observées et fluctuation',
  'Observer la fluctuation des fréquences pour un nombre de répétitions fixé de l’expérience aléatoire. Comparer des graphiques de distributions (fréquentielle et probabiliste)',
  [
    'La **fréquence** d’une issue est son nombre d’apparitions divisé par le nombre d’essais.',
    'Elle varie d’une série à l’autre, mais la **probabilité** du modèle ne change pas.',
  ],
  [
    sens(
      'usage',
      'Des fréquences observées, comme les naissances, aident à construire un modèle.',
      'un modèle probabiliste peut être construit à partir de fréquences observées (par exemple : sexe d’un enfant à la naissance)',
    ),
  ],
  (rng, level): QuestionDraft => {
    if (level === 1) {
      const total = rng.pick([20, 30, 40, 50]);
      const k = rng.int(7, total / 2 - 1);
      const face = rng.pick(['pile', 'face']);
      return {
        prompt: `On lance une pièce ${total} fois et on obtient ${k} fois « ${face} ». Choisis la fréquence de « ${face} ».`,
        ...choice(rng, `{${k}/${total}}`, [
          { label: `{${k}/${total - k}}`, why: 'On divise par le nombre total de lancers.' },
          { label: `{${total - k}/${total}}`, why: 'C’est la fréquence de l’autre face.' },
        ]),
        hint: 'Divise le nombre d’apparitions par le nombre d’essais.',
        steps: [
          `Compte les apparitions : ${k}.`,
          `Compte les essais : ${total}.`,
          `Divise le premier par le second : **{${k}/${total}}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const total = rng.pick([20, 30, 40]);
      const a = total / 2 - rng.int(1, 5);
      const b = total / 2 + rng.int(1, 5);
      const good = 'C’est possible : les fréquences fluctuent d’une série à l’autre.';
      return {
        prompt: `Deux séries de ${total} lancers d’une pièce équilibrée donnent ${a} piles, puis ${b} piles. Choisis la bonne explication.`,
        ...choice(rng, good, [
          { label: 'La pièce est forcément truquée.', why: 'Un écart sur peu d’essais est ordinaire.' },
          {
            label: 'La probabilité de pile a changé entre les séries.',
            why: 'La pièce est la même : le modèle ne change pas.',
          },
          {
            label: `On devait obtenir exactement ${total / 2} piles à chaque série.`,
            why: 'La probabilité ne fixe pas le résultat d’une série.',
          },
        ]),
        hint: 'Distingue le résultat observé et le modèle de la pièce.',
        steps: [
          'Retiens que la pièce équilibrée a 1 chance sur 2.',
          `Compare les deux séries : ${a} et ${b} piles.`,
          `Conclus : **${good}**`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const counts = Array.from({ length: 6 }, () => rng.int(3, 12));
      const total = sum(counts);
      const face = rng.int(1, 6);
      const good = r(nth(counts, face - 1), total);
      return {
        prompt: `Voici les résultats d’un dé. Écris la fréquence du ${face}, sous forme de fraction.`,
        figure: {
          kind: 'bars',
          title: `${total} lancers d’un dé`,
          bars: counts.map((value, i) => ({ label: String(i + 1), value })),
        },
        answer: fraction(good),
        traps: traps(good, [
          [r(1, 6), 'C’est la probabilité du modèle, pas la fréquence observée.'],
          [r(nth(counts, face - 1), 6), 'Divise par le nombre de lancers, pas par le nombre de faces.'],
        ]),
        hint: 'Lis la barre du chiffre demandé, puis divise par le total.',
        steps: [
          `Lis la barre du ${face} : ${counts[face - 1]} fois.`,
          `Repère le total des lancers : ${total}.`,
          `Écris la fraction : **${frac(good)}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 4) {
      const total = rng.pick([20, 25, 50, 200]);
      const wheel = rng.pick([
        { p: 50, what: 'une pièce équilibrée', issue: '« pile »' },
        { p: 25, what: 'une roue à 4 secteurs égaux', issue: 'le rouge (un secteur)' },
        { p: 20, what: 'une roue à 5 secteurs égaux', issue: 'le vert (un secteur)' },
        { p: 10, what: 'un dé équilibré à 10 faces', issue: 'le 7' },
      ]);
      const expected = (wheel.p * total) / 100;
      const delta = rng.int(1, 3) * rng.pick([-1, 1]);
      const k = Math.max(1, Math.round(expected) + delta);
      const f = r(100 * k, total);
      const gap = r(Math.abs(100 * k - wheel.p * total), total);
      return {
        prompt: `Avec ${wheel.what}, ${wheel.issue} sort ${k} fois sur ${total}. Écris-les en pourcentage, puis calcule l’écart entre la fréquence et la probabilité.`,
        answer: num(gap),
        traps: traps(gap, [
          [f, 'C’est la fréquence en pourcentage : compare-la à la probabilité.'],
          [Math.abs(k - Math.round(expected)), 'Compare des pourcentages, pas des nombres de sorties.'],
          [wheel.p, 'C’est la probabilité : calcule ensuite l’écart.'],
        ]),
        hint: 'Écris la fréquence et la probabilité toutes les deux en pourcentage.',
        steps: [
          `Calcule la fréquence : ${k} ÷ ${total} = ${fmt(f)} %.`,
          `Écris la probabilité : ${wheel.p} %.`,
          `Soustrais le plus petit du plus grand : **${fmt(gap)}**.`,
        ],
        targetSeconds: 75,
      };
    }
    const n1 = rng.pick([20, 40]);
    const n2 = 100 - n1;
    const total = 100;
    const k1 = rng.int(Math.round(n1 * 0.2), Math.round(n1 * 0.7));
    const k2 = rng.int(Math.round(n2 * 0.3), Math.round(n2 * 0.6));
    const k = k1 + k2;
    const names = rng.shuffle(NAMES).slice(0, 2);
    const event = rng.pick([
      'une punaise tombe pointe en l’air',
      'un gobelet lancé tombe debout',
      'un osselet tombe sur le dos',
    ]);
    const averaged = r(Math.round((k1 / n1 + k2 / n2) * 5000), 100);
    return {
      prompt: `On répète un lancer et on compte les fois où ${event}. ${names[0]} : ${k1} fois sur ${n1} essais. ${names[1]} : ${k2} fois sur ${n2}. Écris la fréquence sur l’ensemble des essais, en pourcentage.`,
      answer: num(k, '%'),
      traps: traps(r(k), [
        [averaged, 'Les séries n’ont pas la même taille : ne fais pas la moyenne des fréquences.'],
        [r(100 * k1, n1), 'Tu n’as utilisé qu’une des deux séries.'],
      ]),
      hint: 'Rassemble tous les essais avant de calculer la fréquence.',
      steps: [
        `Additionne les réussites : ${k1} + ${k2} = ${k}.`,
        `Additionne les essais : ${n1} + ${n2} = ${total}.`,
        `Divise puis convertis : **${k} %**.`,
      ],
      targetSeconds: 90,
    };
  },
);

// ——— Rapports et ratios ———

const MIXES = [
  { a: 'sirop', b: 'eau', aOf: 'de sirop', bOf: 'd’eau', thing: 'une boisson' },
  {
    a: 'peinture bleue',
    b: 'peinture blanche',
    aOf: 'de peinture bleue',
    bOf: 'de peinture blanche',
    thing: 'une peinture',
  },
  { a: 'farine', b: 'sucre', aOf: 'de farine', bOf: 'de sucre', thing: 'une pâte' },
  { a: 'huile', b: 'vinaigre', aOf: 'd’huile', bOf: 'de vinaigre', thing: 'une sauce' },
  { a: 'ciment', b: 'sable', aOf: 'de ciment', bOf: 'de sable', thing: 'un mortier' },
  { a: 'jus d’orange', b: 'jus de pomme', aOf: 'de jus d’orange', bOf: 'de jus de pomme', thing: 'un cocktail' },
] as const;

function coprimes(rng: Rng): readonly [number, number] {
  return rng.pick([
    [1, 3],
    [1, 4],
    [2, 3],
    [2, 5],
    [3, 4],
    [3, 5],
    [3, 7],
    [4, 5],
    [5, 6],
  ] as const);
}

const ratio = N(
  'm4-ratio',
  'Comparer avec un ratio',
  'Comparer deux nombres ou deux grandeurs à l’aide de leur rapport ou ratio. Exprimer la proportionnalité entre deux suites de nombres par des égalités de rapports ou sous forme de ratio',
  [
    'Un **ratio** 2 : 3 veut dire 2 parts d’un côté pour 3 parts de l’autre.',
    'On garde le même ratio en multipliant les deux nombres, par exemple 2 : 3 = 8 : 12.',
  ],
  [
    sens(
      'usage',
      'Échelles, unités, pourcentages et ratios sont des situations de proportionnalité courantes.',
      'changement d’échelle, changement d’unité, pourcentages, rapports et ratios',
    ),
  ],
  (rng, level): QuestionDraft => {
    const mix = rng.pick(MIXES);
    const [p, q] = coprimes(rng);
    if (level === 1) {
      return {
        prompt: `Pour ${mix.thing}, voici les doses (${mix.a} : ${p} ; ${mix.b} : ${q}). Choisis le ratio ${mix.a} : ${mix.b}.`,
        ...choice(rng, `${p} : ${q}`, [
          { label: `${q} : ${p}`, why: 'L’ordre du ratio suit l’ordre des mots.' },
          { label: `${p} : ${p + q}`, why: 'Ce ratio compare une partie au total.' },
        ]),
        hint: 'Respecte l’ordre dans lequel les deux produits sont nommés.',
        steps: [
          `Repère la quantité ${mix.aOf} : ${p}.`,
          `Repère la quantité ${mix.bOf} : ${q}.`,
          `Écris-les dans cet ordre : **${p} : ${q}**.`,
        ],
        targetSeconds: 15,
      };
    }
    const k = rng.int(2, 6);
    if (level === 2) {
      return {
        prompt: `Choisis le ratio égal à ${p * k} : ${q * k}.`,
        ...choice(rng, `${p} : ${q}`, [
          { label: `${q} : ${p}`, why: 'L’ordre des deux nombres a changé.' },
          { label: `${p} : ${q + 1}`, why: 'Les deux nombres se divisent par le même nombre.' },
          { label: `${p + 1} : ${q + 1}`, why: 'Ajouter le même nombre change le ratio.' },
        ]),
        hint: 'Divise les deux nombres par un même nombre.',
        steps: [
          `Cherche un diviseur commun : ${k}.`,
          `Divise les deux nombres par ${k}.`,
          `Écris le ratio **${p} : ${q}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const second = rng.int(0, 1) === 1;
      const given = (second ? p : q) * k;
      const good = (second ? q : p) * k;
      const gName = second ? mix.aOf : mix.bOf;
      const aName = second ? mix.bOf : mix.aOf;
      return {
        prompt: `Le ratio ${mix.a} : ${mix.b} est ${p} : ${q}. On utilise ${given} doses ${gName}. Écris le nombre de doses ${aName}.`,
        answer: num(good),
        traps: traps(r(good), [
          [given + (second ? q - p : p - q), 'On multiplie les deux nombres, on n’ajoute pas un écart.'],
          [second ? q : p, 'Multiplie aussi par le même nombre.'],
          [r(given * (second ? p : q), second ? q : p), 'Tu as inversé le ratio.'],
        ]),
        hint: 'Cherche par combien le ratio a été multiplié.',
        steps: [
          `Cherche le multiplicateur : ${given} ÷ ${second ? p : q} = ${k}.`,
          `Multiplie l’autre nombre : ${second ? q : p} × ${k}.`,
          `Écris la quantité : **${good}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      // Entre 2 et 6, toujours différent de k : jamais deux mélanges identiques.
      const k2 = 2 + ((k - 2 + rng.int(1, 4)) % 5);
      const same = rng.int(0, 3) === 0;
      const extra = same ? 0 : rng.pick([-1, 1]);
      const a1 = p * k;
      const b1 = q * k;
      const a2 = p * k2 + extra;
      const b2 = q * k2;
      const good = same ? 'Autant dans les deux' : a2 * b1 > a1 * b2 ? 'Le mélange 2' : 'Le mélange 1';
      return {
        prompt: `Le mélange 1 contient ${a1} L ${mix.aOf} pour ${b1} L ${mix.bOf}. Le mélange 2 contient ${a2} L ${mix.aOf} pour ${b2} L ${mix.bOf}. Quel mélange est le plus riche en ${mix.a} ?`,
        ...choice(
          rng,
          good,
          ['Le mélange 1', 'Le mélange 2', 'Autant dans les deux']
            .filter((x) => x !== good)
            .map((label) => ({ label, why: 'Compare les rapports, pas les quantités seules.' })),
        ),
        hint: `Calcule pour chaque mélange la quantité ${mix.aOf} par litre ${mix.bOf}.`,
        steps: [
          `Écris les rapports : {${a1}/${b1}} et {${a2}/${b2}}.`,
          `Compare les produits en croix : ${a1 * b2} (mélange 1) et ${a2 * b1} (mélange 2).`,
          `Conclus : **${good}**.`,
        ],
        targetSeconds: 75,
      };
    }
    const s = rng.int(2, 8);
    const t = rng.int(1, 4);
    const given = q * s * 10;
    const [dish, i1, i2, i3] = rng.pick([
      ['une peinture', 'la peinture bleue', 'la peinture blanche', 'la peinture jaune'],
      ['un sachet de perles', 'les perles rouges', 'les perles bleues', 'les perles blanches'],
      ['un terreau', 'la terre', 'le sable', 'le compost'],
    ] as const);
    const total = (p + q + t) * s * 10;
    return {
      prompt: `On prépare ${dish} : le ratio est ${p} : ${q} : ${t} pour ${i1}, ${i2} et ${i3}. On met ${given} g pour ${i2}. Calcule la masse totale du mélange, en grammes.`,
      answer: num(total, 'g'),
      traps: traps(r(total), [
        [(p + q) * s * 10, 'Il manque le troisième ingrédient.'],
        [given * (p + q + t), `${given} g correspond à ${q} parts, pas à une seule.`],
        [(p + t) * s * 10, `Ajoute aussi les ${given} g déjà connus.`],
      ]),
      hint: 'Trouve la masse d’une part, puis compte toutes les parts.',
      steps: [
        `Calcule une part : ${given} ÷ ${q} = ${s * 10} g.`,
        `Compte les parts : ${p} + ${q} + ${t} = ${p + q + t}.`,
        `Multiplie : **${total} g**.`,
      ],
      targetSeconds: 90,
    };
  },
);

// ——— Calculer avec des pourcentages ———

const pourcentages = N(
  'm4-calculer-pourcentages',
  'Calculer avec des pourcentages',
  'Calculer avec des pourcentages',
  ['Prendre t % d’une quantité, c’est la multiplier par {t/100}.', 'Pour 30 % de 80, calcule 80 × 30 ÷ 100 = 24.'],
  [
    sens(
      'usage',
      'Les pourcentages font partie des situations de proportionnalité courantes.',
      'situations de proportionnalité courantes : changement d’échelle, changement d’unité, pourcentages, rapports et ratios',
    ),
  ],
  (rng, level): QuestionDraft => {
    if (level <= 2) {
      const t = level === 1 ? rng.pick([50, 25, 10]) : rng.pick([15, 30, 40, 60, 75]);
      const n = rng.int(6, 25) * 20;
      const good = r(t * n, 100);
      const wrong =
        level === 1
          ? [
              { label: fmt(r(n - t)), why: 'Un pourcentage ne se soustrait pas à la quantité.' },
              { label: fmt(r(n, t === 10 ? 100 : 10)), why: 'Ce n’est pas la bonne part de la quantité.' },
            ]
          : [
              { label: fmt(r(n - t)), why: 'Un pourcentage ne se soustrait pas à la quantité.' },
              { label: fmt(r(n * (100 - t), 100)), why: 'C’est la partie restante.' },
              { label: fmt(r(n * t, 10)), why: 'Divise par 100, pas par 10.' },
            ];
      return {
        prompt:
          level === 1
            ? `Choisis la valeur de ${t} % de ${n}.`
            : `Un lot compte ${n} billets, ${t} % sont vendus. Choisis le nombre vendu.`,
        ...choice(rng, fmt(good), wrong),
        hint: level === 1 ? 'Pense à la moitié, au quart ou au dixième.' : 'Cherche d’abord 1 %, puis multiplie.',
        steps: [
          `Écris ${t} % comme la fraction {${t}/100}.`,
          `Multiplie : ${n} × ${t} ÷ 100.`,
          `Trouve **${fmt(good)}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      const t = rng.int(2, 19) * 5 + rng.pick([0, 2]);
      const n = rng.int(11, 30) * 10;
      const good = r(t * n, 100);
      return {
        prompt: `Calcule ${t} % de ${n}.`,
        answer: num(good),
        traps: traps(good, [
          [t * n, 'N’oublie pas de diviser par 100.'],
          [r(t * n, 10), 'Divise par 100, pas par 10.'],
          [n - t, 'Un pourcentage ne se soustrait pas.'],
        ]),
        hint: 'Multiplie la quantité par le pourcentage, puis divise par 100.',
        steps: [`Multiplie : ${n} × ${t} = ${n * t}.`, 'Divise ce produit par 100.', `Écris **${fmt(good)}**.`],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      const total = rng.pick([20, 25, 40, 50, 80, 200]);
      const t = rng.pick(
        [5, 10, 15, 20, 30, 40, 60, 70, 80].filter((x) => (x * total) % 100 === 0 && x * total >= 200),
      );
      const part = (t * total) / 100;
      const ctx = rng.pick([
        ['élèves', 'viennent à vélo'],
        ['arbres', 'sont des fruitiers'],
        ['livres', 'sont des romans'],
        ['photos', 'sont floues'],
      ]);
      return {
        prompt: `Sur ${total} ${ctx[0]}, ${part} ${ctx[1]}. Écris le pourcentage que cela représente.`,
        answer: num(t, '%'),
        traps: traps(r(t), [
          [part, 'Ramène la part à 100.'],
          [r(100 * part, total - part), 'Compare la part au total, pas au reste.'],
          [100 - t, 'C’est le pourcentage du reste.'],
        ]),
        hint: 'Écris la proportion, puis ramène-la à un dénominateur 100.',
        steps: [
          `Écris la proportion : {${part}/${total}}.`,
          `Calcule ${part} ÷ ${total} × 100.`,
          `Note le pourcentage : **${t} %**.`,
        ],
        targetSeconds: 50,
      };
    }
    const n = rng.int(2, 8) * 100;
    const t = rng.pick([20, 40, 50, 60]);
    const u = rng.pick([10, 25, 30, 50].filter((x) => x !== t));
    const first = (n * t) / 100;
    const good = r(first * u, 100);
    const ctx = rng.pick([
      ['Un collège compte', 'élèves', 'sont demi-pensionnaires', 'des demi-pensionnaires font du sport'],
      ['Un festival accueille', 'personnes', 'viennent en train', 'de ces voyageurs ont un tarif réduit'],
      ['Une médiathèque possède', 'documents', 'sont des livres', 'des livres sont des bandes dessinées'],
    ]);
    return {
      prompt: `${ctx[0]} ${n} ${ctx[1]}. ${t} % ${ctx[2]}, et ${u} % ${ctx[3]}. Calcule ce dernier effectif.`,
      answer: num(good),
      traps: traps(good, [
        [r(n * u, 100), `Les ${u} % portent sur le sous-groupe, pas sur le total.`],
        [r(n * (t + u), 100), 'Les deux pourcentages ne s’additionnent pas.'],
        [first, 'Il reste à appliquer le second pourcentage.'],
      ]),
      hint: 'Calcule d’abord le premier groupe, puis prends une part de ce groupe.',
      steps: [
        `Calcule ${t} % de ${n} : ${first}.`,
        `Calcule ${u} % de ${first}.`,
        `Donne le résultat : **${fmt(good)}**.`,
      ],
      targetSeconds: 75,
    };
  },
);

export const COMPLEMENTS_DONNEES = {
  statistiques: [tableur],
  probabilites: [frequences],
  proportionnalite: [ratio, pourcentages],
} as const;
