import { choice, distinct, num, traps, trueFalse } from '../../build.ts';
import { add, dec, div, fmt, mul, r, sub, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Chapter, QuestionDraft } from '../../types.ts';
import { sens } from './audit.ts';
import { capital, notion, numberChoice } from './n07Outils.ts';

/* ───────────────────────── Proportionnalité ───────────────────────── */

const at = <T>(list: readonly T[], i: number): T => {
  const item = list[i];
  if (item === undefined) throw new RangeError(`Élément ${i} absent`);
  return item;
};

/* ——— Reconnaître la proportionnalité ——— */

const PROPORTIONAL = [
  'le prix de pains au chocolat selon leur nombre, chaque pain coûtant le même prix',
  'la quantité de farine d’une recette selon le nombre de personnes',
  'la distance parcourue par un cycliste roulant à vitesse constante, selon la durée du trajet',
  'le prix de pommes selon leur masse, avec un prix au kilogramme fixe',
  'la longueur réelle d’une rue selon sa longueur sur un plan à l’échelle',
] as const;

const NOT_PROPORTIONAL = [
  { t: 'la taille d’un enfant selon son âge', why: 'À 10 ans, un enfant n’est pas deux fois plus grand qu’à 5 ans.' },
  {
    t: 'le prix d’une course de taxi : 3 € de prise en charge, puis 2 € par kilomètre',
    why: 'Les 3 € sont payés même pour 0 km.',
  },
  {
    t: 'la note d’un élève selon son nombre d’heures de révision',
    why: 'Deux fois plus d’heures ne donne pas une note deux fois plus grande.',
  },
  {
    t: 'le prix d’un abonnement : 10 € d’inscription, puis 5 € par séance',
    why: 'Les 10 € d’inscription sont payés même sans séance.',
  },
  {
    t: 'l’âge d’un frère selon l’âge de sa sœur, qui a 3 ans de plus',
    why: 'Quand l’une a deux fois plus d’âge, l’autre n’a pas deux fois plus.',
  },
  { t: 'la masse d’un enfant selon son âge', why: 'Un enfant de 12 ans ne pèse pas deux fois plus qu’à 6 ans.' },
] as const;

const PRICES = [
  { who: 'Un club de judo', unit: 'séances', obj: 'le prix' },
  { who: 'Un loueur de vélos', unit: 'heures', obj: 'le prix de la location' },
  { who: 'Une piscine', unit: 'entrées', obj: 'le prix' },
] as const;

const tableOf = (head: string, xs: readonly number[], ys: readonly Rational[]) => ({
  kind: 'table' as const,
  header: true,
  rows: [
    [head, ...xs.map(String)],
    ['Prix (€)', ...ys.map((y) => fmt(y))],
  ],
});

/** Quotient prix ÷ quantité, écrit exactement quand c'est un décimal, arrondi sinon. */
const unitText = (y: Rational, x: number) => {
  const q = div(y, r(x));
  return 10 ** 6 % q.d === 0 ? `= ${fmt(q)}` : `≈ ${(q.n / q.d).toFixed(2).replace('.', ',')}`;
};

function situation(rng: Rng): QuestionDraft {
  const right = rng.pick(PROPORTIONAL);
  const wrong = rng.shuffle(NOT_PROPORTIONAL).slice(0, 2);
  return {
    prompt: 'Choisis la situation de proportionnalité.',
    ...choice(
      rng,
      capital(right),
      wrong.map((w) => ({ label: capital(w.t), why: w.why })),
    ),
    hint: 'Si une quantité double, l’autre double aussi : teste avec des nombres simples.',
    steps: [
      'Teste chaque situation : imagine qu’une quantité devient deux fois plus grande.',
      'Regarde si l’autre quantité devient aussi deux fois plus grande.',
      `Choisis la situation proportionnelle : **${right}**.`,
    ],
    targetSeconds: 25,
  };
}

function tableau(rng: Rng, level: 2 | 3, isProp: boolean): QuestionDraft {
  const k = level === 2 ? rng.int(2, 9) : dec(rng.int(12, 45), 1);
  const kr = typeof k === 'number' ? r(k) : k;
  const xs = distinct(rng, level === 2 ? 3 : 4, () => rng.int(1, 10)).toSorted((a, b) => a - b);
  const ys: Rational[] = xs.map((x) => mul(r(x), kr));
  if (!isProp) {
    if (level === 2) {
      const c = rng.int(2, 6);
      xs.forEach((x, i) => (ys[i] = add(r(x), r(c))));
    } else {
      const i = rng.int(1, xs.length - 1);
      ys[i] = add(at(ys, i), r(rng.pick([1, 2, -1])));
    }
  }
  const ratios = xs.map((x, i) => unitText(at(ys, i), x));
  return {
    prompt:
      level === 2
        ? 'Ce tableau est-il un tableau de proportionnalité ?'
        : 'Dans ce tableau, le prix est-il proportionnel à la quantité ?',
    figure: tableOf('Quantité', xs, ys),
    ...trueFalse(
      isProp,
      isProp
        ? 'On passe toujours de la ligne du haut à celle du bas en multipliant par le même nombre.'
        : level === 2
          ? 'Le prix augmente de la même quantité à chaque fois, mais ce n’est pas une multiplication.'
          : 'Les quotients prix ÷ quantité ne sont pas tous égaux.',
    ),
    hint: 'Divise chaque prix par sa quantité : trouves-tu toujours le même nombre ?',
    steps: [
      'Calcule prix ÷ quantité dans chaque colonne.',
      `Trouve : ${xs.map((x, i) => `${fmt(at(ys, i))} ÷ ${x} ${at(ratios, i)}`).join(' ; ')}.`,
      isProp
        ? 'Conclus : le résultat est toujours le même, c’est **proportionnel**.'
        : 'Conclus : le résultat change d’une colonne à l’autre, ce n’est **pas proportionnel**.',
    ],
    targetSeconds: 40,
  };
}

function graphique(rng: Rng, isProp: boolean): QuestionDraft {
  const kind = isProp ? 'prop' : rng.pick(['decale', 'nuage'] as const);
  const k = rng.int(2, 6);
  const xs = distinct(rng, 3, () => rng.int(1, 8)).toSorted((a, b) => a - b);
  const shift = kind === 'decale' ? rng.int(2, 4) : 0;
  const ys = xs.map((x, i) => k * x + shift + (kind === 'nuage' ? at([0, 3, -2], i) : 0));
  return {
    prompt: 'Ce graphique représente-t-il une situation de proportionnalité ?',
    figure: {
      kind: 'chart',
      xLabel: 'Quantité',
      yLabel: 'Prix (€)',
      points: [{ x: 0, y: shift }, ...xs.map((x, i) => ({ x, y: at(ys, i) }))],
      line: kind !== 'nuage',
    },
    ...trueFalse(
      isProp,
      kind === 'decale'
        ? 'Les points sont alignés, mais la droite ne passe pas par 0 : 0 objet ne coûte pas 0 €.'
        : kind === 'nuage'
          ? 'Les points ne sont pas alignés : ce n’est pas une droite.'
          : 'Les points sont alignés avec l’origine : c’est proportionnel.',
    ),
    hint: 'Deux conditions : les points sont-ils alignés, et la droite passe-t-elle par 0 ?',
    steps: [
      'Regarde si les points sont alignés sur une droite.',
      'Regarde si cette droite passe par le point 0, en bas à gauche.',
      isProp
        ? 'Conclus : les deux conditions sont vraies, c’est **proportionnel**.'
        : 'Conclus : une condition manque, ce n’est **pas proportionnel**.',
    ],
    targetSeconds: 35,
  };
}

function tarifs(rng: Rng, isProp: boolean): QuestionDraft {
  const ctx = rng.pick(PRICES);
  const xs = [2, 4, 6].map((x) => x + rng.int(0, 1));
  const unit = dec(rng.int(8, 30) * 5, 1);
  const fee = rng.int(2, 5) * 5;
  const ys = xs.map((x) => (isProp ? mul(r(x), unit) : add(mul(r(x), unit), r(fee))));
  const head = `Nombre de ${ctx.unit}`;
  const right = isProp ? 'Oui, car prix ÷ quantité donne toujours le même nombre' : 'Non, car prix ÷ quantité change';
  const reasons = isProp
    ? [
        ['Non, car prix ÷ quantité change', 'Calcule les quotients : ils sont tous égaux.'],
        [
          'Non, car le prix augmente quand la quantité augmente',
          'Le prix qui augmente ne suffit pas à conclure : calcule les quotients.',
        ],
      ]
    : [
        ['Oui, car prix ÷ quantité donne toujours le même nombre', 'Calcule les quotients : ils sont différents.'],
        [
          'Oui, car le prix augmente quand la quantité augmente',
          'Un prix qui augmente ne suffit pas : calcule les quotients.',
        ],
      ];
  return {
    prompt: `${ctx.who} propose ces tarifs. ${capital(ctx.obj)} est-il proportionnel au nombre de ${ctx.unit} ? Choisis la bonne conclusion.`,
    figure: {
      kind: 'table',
      header: true,
      rows: [
        [head, ...xs.map(String)],
        ['Prix (€)', ...ys.map((y) => fmt(y))],
      ],
    },
    ...choice(
      rng,
      right,
      reasons.map(([label, why]) => ({ label: String(label), why: String(why) })),
    ),
    hint: 'Calcule le prix pour une seule unité dans chaque colonne, puis compare.',
    steps: [
      'Divise chaque prix par sa quantité.',
      `Trouve : ${xs.map((x, i) => `${fmt(at(ys, i))} ÷ ${x} ${unitText(at(ys, i), x)}`).join(' ; ')}.`,
      isProp
        ? 'Conclus : les résultats sont égaux, c’est **proportionnel**.'
        : 'Conclus : les résultats sont différents, ce n’est **pas proportionnel**.',
    ],
    targetSeconds: 60,
  };
}

function reconnaitreDraft(rng: Rng, level: 1 | 2 | 3 | 4 | 5): QuestionDraft {
  if (level === 1) return situation(rng);
  const isProp = rng.next() < 0.5;
  if (level === 4) return graphique(rng, isProp);
  if (level === 5) return tarifs(rng, isProp);
  return tableau(rng, level, isProp);
}

const reconnaitre = notion(
  'm5-propor-reconnaitre',
  'Reconnaître la proportionnalité',
  'Reconnaitre une situation de proportionnalité à partir d’un tableau ou d’un graphique. Reconnaitre graphiquement qu’un nuage de points est ou n’est pas associé à une situation de proportionnalité',
  [
    'Deux grandeurs sont **proportionnelles** quand on passe de l’une à l’autre en multipliant par le même nombre.',
    'Dans un tableau, divise chaque valeur du bas par celle du haut : le résultat doit toujours être le même.',
    'Sur un graphique, les points sont alignés sur une droite qui passe par 0.',
  ],
  sens(
    'usage',
    'On repère la proportionnalité dans les prix, les recettes, les distances et les échelles.',
    'Identifier des situations de proportionnalité dans des contextes concrets (prix, recettes, distances, échelles).',
  ),
  reconnaitreDraft,
);

/* ——— Calculer avec la proportionnalité ——— */

const INGREDIENTS = [
  { unit: 'g de farine', short: 'g' },
  { unit: 'g de sucre', short: 'g' },
  { unit: 'mL de lait', short: 'mL' },
  { unit: 'g de beurre', short: 'g' },
  { unit: 'mL d’eau', short: 'mL' },
] as const;
const GOODS = ['tomates', 'pommes', 'carottes', 'poires', 'raisins'] as const;
/** Objets du quotidien, avec la fourchette de leur prix unitaire (en quarts d'euro). */
const OBJECTS = [
  { name: 'stylos', lo: 3, hi: 12 },
  { name: 'cahiers', lo: 4, hi: 16 },
  { name: 'tickets de bus', lo: 5, hi: 10 },
  { name: 'pains aux raisins', lo: 4, hi: 8 },
] as const;

function calculDraft(rng: Rng, level: 1 | 2 | 3 | 4 | 5): QuestionDraft {
  if (level === 1) {
    const q = rng.int(2, 8) * 20;
    const double = rng.pick([true, false]);
    const target = double ? 8 : 2;
    const v = double ? q * 2 : q / 2;
    const ing = rng.pick(INGREDIENTS);
    return {
      prompt: `Une recette pour 4 personnes demande ${q} ${ing.unit}. Choisis la quantité pour ${target} personnes.`,
      ...numberChoice(
        rng,
        v,
        [
          [q + (target - 4), 'On n’ajoute pas : la quantité est proportionnelle au nombre de personnes.'],
          [
            double ? q / 2 : q * 2,
            double
              ? '8 personnes, c’est plus de monde : il faut plus.'
              : '2 personnes, c’est moins de monde : il faut moins.',
          ],
          [q * target, 'Ce serait la quantité pour une personne multipliée par le nombre de personnes, sans diviser.'],
        ],
        3,
      ),
      hint: double
        ? 'Combien de fois 4 personnes y a-t-il dans 8 personnes ?'
        : 'Combien de fois 2 personnes y a-t-il dans 4 personnes ?',
      steps: [
        double
          ? 'Compare : 8 personnes, c’est 2 fois plus de monde que 4.'
          : 'Compare : 2 personnes, c’est 2 fois moins de monde que 4.',
        double ? `Multiplie la quantité par 2 : ${q} × 2.` : `Divise la quantité par 2 : ${q} ÷ 2.`,
        `Conclus : il en faut **${v}** ${ing.short}.`,
      ],
      targetSeconds: 25,
    };
  }
  if (level === 2) {
    const target = rng.pick([6, 10, 3]);
    const q = rng.int(2, 9) * 20;
    const v = mul(r(q), r(target, 4));
    const ing = rng.pick(INGREDIENTS);
    return {
      prompt: `Une recette pour 4 personnes demande ${q} ${ing.unit}. Combien en faut-il pour ${target} personnes ?`,
      answer: num(v),
      traps: traps(v, [
        [q + (target - 4), 'Ce n’est pas une addition : la quantité est proportionnelle au nombre de personnes.'],
      ]),
      hint: 'Combien faut-il pour 1 personne ? Puis multiplie par le nombre de personnes.',
      steps: [
        `Cherche la quantité pour 1 personne : ${q} ÷ 4 = ${fmt(r(q, 4))}.`,
        `Multiplie par ${target} personnes : ${fmt(r(q, 4))} × ${target} = ${fmt(v)}.`,
        `Conclus : il en faut **${fmt(v)}** ${ing.short}.`,
      ],
      targetSeconds: 40,
    };
  }
  if (level === 3) {
    const unit = dec(rng.int(15, 60) * 5, 2);
    const qty = dec(rng.int(11, 59), 1);
    const price = mul(unit, qty);
    const good = rng.pick(GOODS);
    return {
      prompt: `Les ${good} coûtent ${fmt(unit)} € le kilogramme. Combien coûtent ${fmt(qty)} kg de ${good} (en €) ?`,
      answer: num(price, '€'),
      traps: traps(price, [
        [add(unit, qty), 'On multiplie le prix d’un kilogramme par la masse.'],
        [div(unit, qty), 'On multiplie le prix d’un kilogramme par la masse, on ne divise pas.'],
      ]),
      hint: `1 kg coûte ${fmt(unit)} €. Pour ${fmt(qty)} kg, on paie ${fmt(qty)} fois ce prix.`,
      steps: [
        `Repère le prix d’un kilogramme : ${fmt(unit)} €.`,
        `Multiplie par la masse : ${fmt(unit)} × ${fmt(qty)}.`,
        `Calcule : **${fmt(price)}** €.`,
      ],
      targetSeconds: 40,
    };
  }
  const n = rng.pick([3, 4, 5, 6, 8]);
  const o = rng.pick(OBJECTS);
  const obj = o.name;
  const u = dec(rng.int(o.lo, o.hi) * 25, 2);
  if (level === 4) {
    let m = rng.int(2, 15);
    while (m % n === 0 || n % m === 0) m = rng.int(2, 15);
    const total = mul(u, r(n));
    const answer = mul(u, r(m));
    return {
      prompt: `${n} ${obj} coûtent ${fmt(total)} €. Combien coûtent ${m} ${obj} (en €) ?`,
      answer: num(answer, '€'),
      traps: traps(answer, [
        [add(total, r(m - n)), 'Ce n’est pas une addition : le prix est proportionnel au nombre.'],
        [mul(total, r(m)), `${fmt(mul(total, r(m)))} serait le prix de ${m} lots de ${n}.`],
        [u, 'C’est le prix d’un seul ; il reste à multiplier.'],
      ]),
      hint: 'Cherche le prix d’un seul objet, puis multiplie.',
      steps: [
        `Cherche le prix d’un seul : ${fmt(total)} ÷ ${n} = ${fmt(u)} €.`,
        `Multiplie par ${m} : ${fmt(u)} × ${m}.`,
        `Calcule : **${fmt(answer)}** €.`,
      ],
      targetSeconds: 55,
    };
  }
  let m = rng.int(6, 20);
  while (m === n) m = rng.int(6, 20);
  const total = mul(u, r(n));
  const money = mul(u, r(m));
  return {
    prompt: `Avec ${fmt(total)} €, on achète ${n} ${obj}. Combien de ${obj} peut-on acheter avec ${fmt(money)} € ?`,
    answer: num(m),
    traps: traps(r(m), [
      [u, 'C’est le prix d’un seul objet ; on cherche le nombre d’objets.'],
      [add(r(n), sub(money, total)), 'Ce n’est pas une addition : un euro de plus n’achète pas un objet de plus.'],
      [div(money, total), `C’est le rapport des prix ; il faut encore le multiplier par ${n}.`],
    ]),
    hint: 'Cherche d’abord le prix d’un seul objet, puis le nombre de fois qu’il tient dans la somme.',
    steps: [
      `Cherche le prix d’un seul : ${fmt(total)} ÷ ${n} = ${fmt(u)} €.`,
      `Cherche combien de fois ${fmt(u)} € tient dans ${fmt(money)} € : ${fmt(money)} ÷ ${fmt(u)}.`,
      `Conclus : on peut acheter **${m}** ${obj}.`,
    ],
    targetSeconds: 70,
  };
}

const quatrieme = notion(
  'm5-propor-calcul',
  'Calculer avec la proportionnalité',
  'Dans des situations simples, mobiliser une procédure adaptée (propriété de linéarité pour la multiplication ou l’addition, retour à l’unité) pour résoudre un problème lié à la proportionnalité',
  [
    'Pour passer par 1 : 3 kg coûtent 7,50 €, donc 1 kg coûte 7,50 ÷ 3 = 2,50 €.',
    'Pour doubler ou couper : une recette pour 4 avec 200 g demande 100 g pour 2 personnes.',
    'Pour 6 personnes, additionne les quantités pour 4 et pour 2 : 200 + 100 = 300 g.',
  ],
  sens(
    'usage',
    'Avec la proportionnalité, tu adaptes une recette pour 4 personnes à 2 ou 8 personnes.',
    'à partir d’une recette pour 4 personnes, on sait donner (ou verbaliser la procédure) les quantités lorsque l’on passe à 2, 8',
  ),
  calculDraft,
  'calculatrice',
);

/* ——— Pourcentages ——— */

/** Articles, avec une fourchette de prix réaliste (multiples de 20 €). */
const ITEMS = [
  { name: 'un jeu vidéo', lo: 40, hi: 80 },
  { name: 'une paire de baskets', lo: 60, hi: 120 },
  { name: 'un sac à dos', lo: 40, hi: 80 },
  { name: 'un casque audio', lo: 40, hi: 120 },
  { name: 'une trottinette', lo: 60, hi: 120 },
  { name: 'un vélo', lo: 200, hi: 400 },
] as const;

const part = (t: number, x: number): { text: string; list: readonly string[] } => {
  const ten = fmt(r(x, 10));
  switch (t) {
    case 20:
      return { text: '20 %, c’est 2 fois 10 %', list: [`10 % de ${x} = ${x} ÷ 10 = ${ten}.`, `20 % = 2 × ${ten}`] };
    case 30:
      return { text: '30 %, c’est 3 fois 10 %', list: [`10 % de ${x} = ${x} ÷ 10 = ${ten}.`, `30 % = 3 × ${ten}`] };
    case 15:
      return {
        text: '15 %, c’est 10 % plus 5 %',
        list: [`10 % de ${x} = ${ten}, et 5 % = ${ten} ÷ 2 = ${fmt(r(x, 20))}.`, `15 % = ${ten} + ${fmt(r(x, 20))}`],
      };
    case 5:
      return { text: '5 %, c’est la moitié de 10 %', list: [`10 % de ${x} = ${x} ÷ 10 = ${ten}.`, `5 % = ${ten} ÷ 2`] };
    case 75:
      return {
        text: '75 %, c’est 50 % plus 25 %',
        list: [
          `50 % de ${x} = ${fmt(r(x, 2))}, et 25 % = ${fmt(r(x, 4))}.`,
          `75 % = ${fmt(r(x, 2))} + ${fmt(r(x, 4))}`,
        ],
      };
    default:
      return { text: '', list: [] };
  }
};

function pourcentagesDraft(rng: Rng, level: 1 | 2 | 3 | 4 | 5): QuestionDraft {
  if (level === 1) {
    const t = rng.pick([50, 25, 10]);
    const x = rng.int(2, 20) * 20;
    const v = (x * t) / 100;
    return {
      prompt: `Choisis la valeur de ${t} % de ${x}.`,
      ...numberChoice(
        rng,
        v,
        [
          [r(x, t), `${t} % de ${x} se calcule avec ${x} × ${t} ÷ 100, pas ${x} ÷ ${t}.`],
          [x - t, 'Un pourcentage n’est pas une soustraction.'],
          [x * t, 'Il faut encore diviser par 100.'],
        ],
        3,
      ),
      hint: t === 50 ? '50 %, c’est la moitié.' : t === 25 ? '25 %, c’est le quart.' : '10 %, c’est un dixième.',
      steps: [
        `Traduis le pourcentage : ${t} %, c’est ${t === 50 ? 'la moitié' : t === 25 ? 'le quart' : 'un dixième'}.`,
        `Divise ${x} par ${100 / t}.`,
        `Conclus : le résultat est **${v}**.`,
      ],
      targetSeconds: 20,
    };
  }
  if (level === 2) {
    const t = rng.pick([1, 10, 25, 50]);
    const x = rng.int(2, 40) * 4;
    const v = mul(r(x), r(t, 100));
    return {
      prompt: `Calcule ${t} % de ${x}.`,
      answer: num(v),
      traps: traps(v, [
        [r(x, t), `${t} % de ${x} = ${x} × ${t} ÷ 100, pas ${x} ÷ ${t}.`],
        [Math.abs(x - t), 'Un pourcentage n’est pas une soustraction.'],
        [x, 'Un pourcentage de x est plus petit que x.'],
      ]),
      hint:
        t === 50
          ? '50 %, c’est la moitié.'
          : t === 25
            ? '25 %, c’est le quart.'
            : t === 10
              ? '10 %, c’est un dixième.'
              : '1 %, c’est un centième.',
      steps: [
        `Traduis le pourcentage : ${t} %, c’est ${t === 50 ? 'la moitié' : t === 25 ? 'le quart' : t === 10 ? 'un dixième' : 'un centième'}.`,
        `Divise ${x} par ${100 / t}.`,
        `Conclus : le résultat est **${fmt(v)}**.`,
      ],
      targetSeconds: 25,
    };
  }
  if (level === 3) {
    const total = rng.pick([20, 25, 40, 50]);
    const votes = rng.int(1, total - 1);
    const pct = mul(r(votes, total), r(100));
    return {
      prompt: `Lors d’une élection de délégués, un candidat obtient ${votes} voix sur ${total}. Calcule son pourcentage de voix.`,
      answer: num(pct, '%'),
      traps: traps(pct, [
        [r(votes, total), 'C’est la proportion en décimal : en pourcentage, multiplie par 100.'],
        [votes, 'C’est le nombre de voix, pas le pourcentage.'],
      ]),
      hint: `Divise ${votes} par ${total}, puis multiplie par 100.`,
      steps: [
        `Repère la part : ${votes} voix, sur un total de ${total}.`,
        `Divise : ${votes} ÷ ${total} = ${fmt(r(votes, total))}.`,
        `Multiplie par 100 : **${fmt(pct)} %**.`,
      ],
      targetSeconds: 40,
    };
  }
  const item = rng.pick(ITEMS);
  const x = rng.int(item.lo / 20, item.hi / 20) * 20;
  if (level === 4) {
    const t = rng.pick([20, 30, 15, 5, 75]);
    const v = mul(r(x), r(t, 100));
    const p = part(t, x);
    return {
      prompt: `${capital(item.name)} coûte ${x} €. Une réduction de ${t} % est proposée. Calcule le montant de la réduction (en €).`,
      answer: num(v, '€'),
      traps: traps(v, [
        [r(Math.abs(x - t)), 'Un pourcentage n’est pas une somme en euros : calcule une part du prix.'],
        [sub(r(x), v), 'C’est le prix après réduction ; on demande le montant de la réduction.'],
        [r(x, t), `${t} % de ${x} = ${x} × ${t} ÷ 100, pas ${x} ÷ ${t}.`],
      ]),
      hint: 'Cherche d’abord 10 % du prix, puis combine.',
      steps: [`Décompose : ${p.text}.`, `Calcule : ${at(p.list, 0)}`, `Termine : ${p.list[1]} = **${fmt(v)}** €.`],
      targetSeconds: 45,
    };
  }
  const t = rng.pick([10, 20, 25, 30, 50]);
  const reduction = mul(r(x), r(t, 100));
  const final = sub(r(x), reduction);
  return {
    prompt: `${capital(item.name)} coûte ${x} € avant les soldes. Il est vendu avec ${t} % de réduction. Calcule le prix à payer (en €).`,
    answer: num(final, '€'),
    traps: traps(final, [
      [reduction, 'C’est le montant de la réduction ; il reste à le retirer du prix.'],
      [r(Math.abs(x - t)), 'Un pourcentage n’est pas une somme en euros : calcule une part du prix.'],
      [add(r(x), reduction), 'Une réduction fait baisser le prix : retire-la, ne l’ajoute pas.'],
    ]),
    hint: 'Calcule la réduction en euros, puis retire-la du prix de départ.',
    steps: [
      `Calcule la réduction : ${t} % de ${x} = ${fmt(reduction)} €.`,
      `Soustrais la réduction du prix de départ : ${x} − ${fmt(reduction)}.`,
      `Conclus : le prix à payer est **${fmt(final)}** €.`,
    ],
    targetSeconds: 60,
  };
}

const pourcentages = notion(
  'm5-pourcentages',
  'Pourcentages',
  'Utiliser des proportions, des pourcentages. Calculer, appliquer des proportions, des pourcentages. Prendre 1 %, 10 % ou 50 % d’un nombre, en lien avec la proportionnalité',
  [
    'Un **pourcentage** est une proportion sur 100 : 50 % est la moitié, 25 % le quart, 10 % un dixième.',
    'Pour 20 % de 80 : 10 % de 80 font 8, donc 20 % font 2 × 8 = 16.',
    'Pour trouver un pourcentage : divise la part par le total, puis multiplie par 100.',
  ],
  sens(
    'usage',
    'Les pourcentages servent à comparer les voix des candidats à une élection.',
    'Calculer le pourcentage de voix de chaque candidat.',
  ),
  pourcentagesDraft,
  'calculatrice',
);

/* ——— Prix unitaire, vitesse, échelle ——— */

const SCALES = [25000, 50000, 100000, 200000] as const;

function coefficientDraft(rng: Rng, level: 1 | 2 | 3 | 4 | 5): QuestionDraft {
  if (level === 1) {
    const speed = rng.pick([true, false]);
    if (speed) {
      const d = rng.int(2, 9) * 30;
      const h = rng.pick([2, 3, 4, 5, 6]);
      return {
        prompt: `Un car parcourt ${d} km en ${h} h. Choisis le calcul qui donne sa vitesse moyenne.`,
        ...choice(rng, `${d} ÷ ${h}`, [
          { label: `${d} × ${h}`, why: 'Une vitesse est une distance par heure : on divise.' },
          { label: `${h} ÷ ${d}`, why: 'Tu as inversé : on divise la distance par la durée.' },
        ]),
        hint: 'La vitesse en km/h est le nombre de kilomètres parcourus en 1 heure.',
        steps: [
          'Rappelle-toi : km/h veut dire « kilomètres en 1 heure ».',
          `Partage la distance en ${h} heures égales : on divise.`,
          `Conclus : le calcul est **${d} ÷ ${h}**.`,
        ],
        targetSeconds: 20,
      };
    }
    const n = rng.int(2, 8);
    const p = rng.int(1, 2) * n;
    const obj = rng.pick(OBJECTS).name;
    return {
      prompt: `${n} ${obj} coûtent ${p} €. Choisis le calcul qui donne le prix d’un seul.`,
      ...choice(rng, `${p} ÷ ${n}`, [
        { label: `${p} × ${n}`, why: 'Pour un seul objet, on partage : on divise.' },
        { label: `${n} ÷ ${p}`, why: 'Tu as inversé : on divise le prix par le nombre d’objets.' },
      ]),
      hint: 'Pour un seul objet, partage le prix total entre tous les objets.',
      steps: [
        'Repère le prix total et le nombre d’objets.',
        'Partage le prix total entre les objets : on divise.',
        `Conclus : le calcul est **${p} ÷ ${n}**.`,
      ],
      targetSeconds: 20,
    };
  }
  if (level === 2) {
    const o = rng.pick(OBJECTS);
    const unit = dec(rng.int(o.lo, o.hi) * 25, 2);
    const n = rng.int(2, 8);
    const total = mul(unit, r(n));
    const good = o.name;
    return {
      prompt: `${n} ${good} coûtent ${fmt(total)} €. Calcule le prix unitaire, c’est-à-dire le prix d’un seul (en €).`,
      answer: num(unit, '€'),
      traps: traps(unit, [
        [mul(total, r(n)), 'On cherche le prix d’un seul : on divise, on ne multiplie pas.'],
        [div(r(n), total), 'Tu as inversé : on divise le prix par le nombre.'],
      ]),
      hint: `Partage ${fmt(total)} € entre les ${n} objets.`,
      steps: [
        `Repère le prix total : ${fmt(total)} €, et le nombre d’objets : ${n}.`,
        `Partage le prix entre les objets : ${fmt(total)} ÷ ${n}.`,
        `Conclus : le prix unitaire est **${fmt(unit)}** €.`,
      ],
      targetSeconds: 30,
    };
  }
  if (level === 3) {
    const v = rng.int(4, 18) * 5;
    const h = rng.pick([r(2), r(3), r(4), dec(15, 1), dec(5, 1)]);
    const d = mul(r(v), h);
    return {
      prompt: `Un car parcourt ${fmt(d)} km en ${fmt(h)} h. Calcule sa vitesse moyenne (en km/h).`,
      answer: num(v, 'km/h'),
      traps: traps(r(v), [
        [mul(d, h), 'Une vitesse se calcule avec une division : distance ÷ durée.'],
        [div(h, d), 'Tu as inversé : on divise la distance par la durée.'],
      ]),
      hint: `km/h veut dire « kilomètres en 1 heure » : partage ${fmt(d)} km sur ${fmt(h)} h.`,
      steps: [
        'Rappelle-toi : la vitesse est la distance parcourue en 1 heure.',
        `Divise la distance par la durée : ${fmt(d)} ÷ ${fmt(h)}.`,
        `Conclus : la vitesse moyenne est **${v}** km/h.`,
      ],
      targetSeconds: 40,
    };
  }
  if (level === 4) {
    const scale = rng.pick(SCALES);
    const cm = rng.int(2, 24);
    const km = mul(r(cm), r(scale, 100000));
    return {
      prompt: `Sur une carte à l’échelle 1/${fmt(scale)}, deux villages sont à ${cm} cm. Calcule la distance réelle (en km).`,
      answer: num(km, 'km'),
      traps: traps(km, [
        [cm * scale, `${fmt(cm * scale)} est en **cm** : convertis en km (÷ 100 000).`],
        [mul(r(cm), r(scale, 1000)), 'Conversion : 1 km = 100 000 cm.'],
      ]),
      hint: `1 cm sur la carte vaut ${fmt(scale)} cm en vrai. Calcule en cm, puis convertis en km.`,
      steps: [
        `Traduis l’échelle : 1 cm sur la carte vaut ${fmt(scale)} cm en vrai.`,
        `Multiplie : ${cm} × ${fmt(scale)} = ${fmt(cm * scale)} cm en vrai.`,
        `Convertis (1 km = 100 000 cm) : ${fmt(cm * scale)} ÷ 100 000 = **${fmt(km)}** km.`,
      ],
      targetSeconds: 55,
    };
  }
  let scale = 50000;
  let cm = 12;
  let speed = 12;
  let minutes = 30;
  for (let guard = 0; guard < 500; guard++) {
    const s = rng.pick(SCALES);
    const c = rng.int(4, 24);
    const v = rng.pick([5, 6, 10, 12, 15, 20, 30]);
    const m = (60 * ((c * s) / 100000)) / v;
    // Durée en heures décimale (minutes multiple de 3) : l'explication reste en décimaux exacts.
    if (Number.isInteger(m) && m % 3 === 0 && m >= 6 && m <= 120) {
      [scale, cm, speed, minutes] = [s, c, v, m];
      break;
    }
  }
  const km = mul(r(cm), r(scale, 100000));
  return {
    prompt: `Sur une carte à l’échelle 1/${fmt(scale)}, un trajet mesure ${cm} cm. Lina le fait à vélo à ${speed} km/h. Combien de minutes met-elle ?`,
    answer: num(minutes, 'min'),
    traps: traps(r(minutes), [
      [div(km, r(speed)), 'C’est la durée en heures ; convertis-la en minutes (× 60).'],
      [km, 'C’est la distance réelle en km ; on cherche la durée.'],
      [cm * scale, `${fmt(cm * scale)} est la distance réelle en cm ; convertis en km, puis cherche la durée.`],
    ]),
    hint: 'Trouve d’abord la distance réelle en km, puis la durée en heures.',
    steps: [
      `Calcule la distance réelle : ${cm} × ${fmt(scale)} cm = ${fmt(km)} km.`,
      `Divise par la vitesse : ${fmt(km)} ÷ ${speed} = ${fmt(div(km, r(speed)))} h.`,
      `Convertis en minutes : ${fmt(div(km, r(speed)))} × 60 = **${minutes}** min.`,
    ],
    targetSeconds: 80,
  };
}

const coefficient = notion(
  'm5-coefficient',
  'Prix unitaire, vitesse, échelle',
  'Utiliser un coefficient de proportionnalité dans des contextes concrets (prix unitaire, vitesse moyenne, échelle, etc.)',
  [
    'Le **prix unitaire** est le prix d’un seul objet : divise le prix total par le nombre d’objets.',
    'La **vitesse moyenne** est la distance parcourue en 1 heure : 150 km en 2 h donnent 75 km/h.',
    'À l’**échelle** 1/100 000, 1 cm sur la carte représente 100 000 cm en vrai, soit 1 km.',
  ],
  sens(
    'usage',
    'Prix unitaire, vitesse moyenne, échelle : trois usages d’un même coefficient.',
    'Utiliser un coefficient de proportionnalité dans des contextes concrets (prix unitaire, vitesse moyenne, échelle, etc.).',
  ),
  coefficientDraft,
  'calculatrice',
);

export const proportionnalite: Chapter = {
  id: 'm5-proportionnalite',
  subject: 'maths',
  grade: '5e',
  domain: 'fonctions',
  title: 'Proportionnalité',
  skills: [reconnaitre, quatrieme, pourcentages, coefficient],
};
