import { choice, nonZero, num, traps } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { r } from '../../rational.ts';
import { bossOf, MINUS, par, sgn } from '../kit.ts';
import { N2, sens } from './complements-outils.ts';
import { S, C, lin } from './commun.ts';

/** Trinôme ax² + bx + c. */
const tri = (a: number, b: number, c: number) => {
  const parts: string[] = [];
  parts.push(a === 1 ? 'x^2' : a === -1 ? `${MINUS}x^2` : `${sgn(a)}x^2`);
  if (b) parts.push(`${b < 0 ? MINUS : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x`);
  if (c) parts.push(`${c < 0 ? MINUS : '+'} ${Math.abs(c)}`);
  return parts.join(' ');
};

/** (x − v) ou (x + |v|) selon le signe de v. */
const f = (v: number) => `(x ${v < 0 ? '+' : MINUS} ${Math.abs(v)})`;

// ——— Calcul littéral ———

const doubleDistributivite = N2(
  'm3-double-distributivite',
  'Double distributivité',
  'Utiliser la double distributivité pour développer et factoriser des expressions dont le facteur est apparent',
  [
    '(a + b)(c + d) = ac + ad + bc + bd : chaque **terme** de la 1re parenthèse multiplie chaque terme de la 2e.',
    '(x + 2)(x + 3) = x^2 + 3x + 2x + 6 = x^2 + 5x + 6.',
  ],
  sens(
    'usage',
    'Développer un double produit sert à calculer des aires de rectangles et de cadres.',
    'Utiliser la double distributivité pour développer et factoriser des expressions dont le facteur est apparent.',
  ),
  (rng, level) => {
    if (level === 1 || level === 2) {
      const a = level === 1 ? rng.int(1, 6) : nonZero(rng, -7, 7);
      const b = level === 1 ? rng.int(1, 6) : nonZero(rng, -7, 7);
      const good = tri(1, a + b, a * b);
      return {
        prompt: `Développe et réduis (x ${a < 0 ? MINUS : '+'} ${Math.abs(a)})(x ${b < 0 ? MINUS : '+'} ${Math.abs(b)}). Choisis le résultat.`,
        ...choice(rng, good, [
          { label: tri(1, 0, a * b), why: 'Il manque les termes « croisés » : x × b et a × x.' },
          { label: tri(1, a * b, a + b), why: 'Les nombres se multiplient (a × b) et les x s’additionnent.' },
          { label: tri(2, a + b, a * b), why: 'x × x = x^2, pas 2x^2.' },
        ]),
        hint: 'Chaque terme de la 1re parenthèse multiplie chaque terme de la 2e : 4 produits.',
        steps: [
          `Multiplie chaque terme de la 1re parenthèse par chaque terme de la 2e.`,
          `Calcule : x × x + x × ${par(b)} + ${par(a)} × x + ${par(a)} × ${par(b)}.`,
          `Regroupe et conclus : = **${good}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 3) {
      const a = nonZero(rng, -9, 9);
      const b = nonZero(rng, -9, 9);
      return {
        prompt: `Dans le développement de (x ${a < 0 ? MINUS : '+'} ${Math.abs(a)})(x ${b < 0 ? MINUS : '+'} ${Math.abs(b)}), donne le coefficient de x.`,
        answer: num(a + b),
        traps: traps(r(a + b), [
          [r(a * b), 'C’est le terme constant : les x s’additionnent, les constantes se multiplient.'],
          [r(a - b), 'Additionne a et b : x × b et a × x donnent (a + b)x.'],
        ]),
        hint: 'Développe, puis regarde le terme en x.',
        steps: [
          `Calcule : x × x + x × ${par(b)} + ${par(a)} × x + ${par(a)} × ${par(b)}.`,
          `Additionne les termes en x : ${sgn(b)}x + ${sgn(a)}x.`,
          `Conclus : le coefficient de x est **${sgn(a + b)}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      const a = rng.pick([2, 3]);
      const c = rng.pick([2, 3]);
      const b = nonZero(rng, -9, 9);
      const d = nonZero(rng, -9, 9);
      const good = tri(a * c, a * d + b * c, b * d);
      return {
        prompt: `Développe et réduis (${a}x ${b < 0 ? MINUS : '+'} ${Math.abs(b)})(${c}x ${d < 0 ? MINUS : '+'} ${Math.abs(d)}). Choisis le résultat.`,
        ...choice(rng, good, [
          { label: tri(a * c, 0, b * d), why: 'Il manque les termes croisés : a x × d et b × c x.' },
          { label: tri(a + c, a * d + b * c, b * d), why: `Le coefficient de x^2 est a × c = ${a * c}, pas a + c.` },
          { label: tri(a * c, -(a * d + b * c), b * d), why: 'Vérifie le signe des termes croisés en développant.' },
        ]),
        hint: '4 produits : multiplie chaque terme de la 1re parenthèse par chaque terme de la 2e.',
        steps: [
          `Multiplie : ${a}x × ${c}x + ${a}x × ${par(d)} + ${par(b)} × ${c}x + ${par(b)} × ${par(d)}.`,
          `Regroupe : x^2 : ${a * c} ; x : ${sgn(a * d + b * c)} ; constant : ${sgn(b * d)}.`,
          `Conclus : = **${good}**.`,
        ],
        targetSeconds: 50,
      };
    }
    const b = rng.int(1, 6);
    const d = rng.int(1, 6);
    const x = rng.int(4, 15);
    return {
      prompt: `Un rectangle a pour longueur x + ${b} cm et pour largeur x + ${d} cm. Pour x = ${x}, quelle est son aire ?`,
      answer: num((x + b) * (x + d), 'cm^2'),
      traps: traps(r((x + b) * (x + d)), [
        [2 * x + b + d, 'L’aire, c’est longueur × largeur, pas la somme des côtés.'],
        [x * x, 'Développe (x + ${b})(x + ${d}) : ce n’est pas x^2 seul.'],
      ]),
      hint: `Aire = (x + ${b})(x + ${d}), puis remplace x par ${x}.`,
      steps: [
        `Calcule l’aire : (x + ${b})(x + ${d}) = x^2 + ${b + d}x + ${b * d}.`,
        `Remplace x par ${x} : ${x}^2 + ${b + d} × ${x} + ${b * d}.`,
        `Calcule et conclus : l’aire vaut **${(x + b) * (x + d)} cm^2**.`,
      ],
      targetSeconds: 60,
    };
  },
);

const identites = N2(
  'm3-identites',
  'Identités remarquables',
  'Manipuler les trois identités remarquables pour développer et factoriser',
  [
    'Les trois **identités remarquables** :',
    '(a + b)^2 = a^2 + 2ab + b^2 ; (a − b)^2 = a^2 − 2ab + b^2 ; (a − b)(a + b) = a^2 − b^2.',
  ],
  [
    sens(
      'usage',
      'Les identités remarquables servent à calculer vite, sans calculatrice, au brevet.',
      'Manipuler les trois identités remarquables pour développer et factoriser.',
    ),
    sens(
      'histoire',
      'L’identité de Sophie Germain porte le nom d’une mathématicienne française.',
      'Étude de l’identité de Sophie Germain.',
    ),
  ],
  (rng, level) => {
    if (level === 1 || level === 2) {
      const b = rng.int(1, 9);
      const plus = level === 1;
      const good = tri(1, plus ? 2 * b : -2 * b, b * b);
      return {
        prompt: `Développe (x ${plus ? '+' : MINUS} ${b})^2. Choisis le résultat.`,
        ...choice(rng, good, [
          { label: tri(1, 0, b * b), why: 'Il manque le double produit 2 × x × ' + String(b) + '.' },
          { label: tri(1, plus ? b : -b, b * b), why: `Le double produit vaut 2 × x × ${b} = ${2 * b}x.` },
          {
            label: tri(1, plus ? 2 * b : -2 * b, plus ? 2 * b : -(b * b)),
            why: `${b}^2 = ${b * b}${plus ? '' : ', positif'}.`,
          },
        ]),
        hint: plus ? '(a + b)^2 = a^2 + 2ab + b^2.' : '(a − b)^2 = a^2 − 2ab + b^2.',
        steps: [
          `Applique l’identité avec a = x et b = ${b}.`,
          `Calcule : a^2 = x^2, 2ab = ${sgn(plus ? 2 * b : -2 * b)}x, b^2 = ${b * b}.`,
          `Conclus : = **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const b = rng.int(1, 9);
      const good = `(x ${MINUS} ${b})(x + ${b})`;
      return {
        prompt: `Factorise x^2 ${MINUS} ${b * b}. Choisis le résultat.`,
        ...choice(rng, good, [
          { label: `(x ${MINUS} ${b})^2`, why: `(x − ${b})^2 = x^2 − ${2 * b}x + ${b * b}.` },
          { label: `(x ${MINUS} ${b * b})(x + ${b * b})`, why: `${b * b} = ${b}^2 : on utilise ${b}.` },
          { label: `(x + ${b})^2`, why: `(x + ${b})^2 = x^2 + ${2 * b}x + ${b * b}, pas x^2 − ${b * b}.` },
        ]),
        hint: `a^2 − b^2 = (a − b)(a + b), avec ${b * b} = ${b}^2.`,
        steps: [
          `Repère a^2 − b^2 : ici a = x et b = ${b}.`,
          `Applique a^2 − b^2 = (a − b)(a + b).`,
          `Conclus : = **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 4) {
      const a = rng.pick([2, 3]);
      const b = rng.int(1, 9);
      return {
        prompt: `Dans le développement de (${a}x ${MINUS} ${b})^2, donne le coefficient de x.`,
        answer: num(-2 * a * b),
        traps: traps(r(-2 * a * b), [
          [2 * a * b, `Le − devant ${b} donne −2ab : le coefficient est négatif.`],
          [b * b, 'b^2 est le terme constant, pas le terme en x.'],
        ]),
        hint: '(a − b)^2 = a^2 − 2ab + b^2 : calcule 2ab.',
        steps: [
          `Applique (a − b)^2 = a^2 − 2ab + b^2 avec a = ${a}x et b = ${b}.`,
          `Calcule le double produit : 2 × ${a}x × ${b} = ${2 * a * b}x, avec le signe −.`,
          `Conclus : le coefficient de x est **${MINUS}${2 * a * b}**.`,
        ],
        targetSeconds: 35,
      };
    }
    const k = rng.int(2, 9);
    const res = 10000 - k * k;
    return {
      prompt: `Sans calculatrice, calcule ${100 - k} × ${100 + k}.`,
      answer: num(res),
      traps: traps(r(res), [
        [10000, `(a − b)(a + b) = a^2 − b^2 : il faut enlever ${k}^2 = ${k * k}.`],
        [10000 + k * k, 'Le produit (a − b)(a + b) vaut a^2 − b^2, pas a^2 + b^2.'],
      ]),
      hint: `Reconnais a^2 − b^2 avec a = 100 et b = ${k}.`,
      steps: [
        `Repère (a − b)(a + b) avec a = 100 et b = ${k}.`,
        `Applique a^2 − b^2 : 100^2 − ${k}^2 = 10 000 − ${k * k}.`,
        `Conclus : le résultat est **${res}**.`,
      ],
      targetSeconds: 45,
    };
  },
);

/** Niveau 4 : trois facteurs, plus grande solution. */
const produitNulN4 = (rng: Rng): QuestionDraft => {
  const a = nonZero(rng, -9, 9);
  let b = nonZero(rng, -9, 9);
  let c = nonZero(rng, -9, 9);
  if (b === a) b = -a || 1;
  if (c === a || c === b) c = a + b || 1;
  const maxi = Math.max(a, b, c);
  return {
    prompt: `Résous ${f(a)}${f(b)}${f(c)} = 0. Donne la plus grande solution.`,
    answer: num(maxi),
    traps: traps(r(maxi), [
      [Math.min(a, b, c), 'Relis la question : c’est la plus grande solution.'],
      [a * b * c, 'Trois facteurs à annuler séparément, pas à multiplier.'],
    ]),
    hint: 'Annule chaque parenthèse, puis choisis la plus grande valeur.',
    steps: [
      `Résous chaque parenthèse : x = ${sgn(a)}, x = ${sgn(b)}, x = ${sgn(c)}.`,
      `Compare les trois valeurs.`,
      `Conclus : la plus grande solution est **${sgn(maxi)}**.`,
    ],
    targetSeconds: 40,
  };
};

/** Niveau 5 : trinôme x² − (p + q)x + pq = 0, deux solutions. */
const produitNulN5 = (rng: Rng): QuestionDraft => {
  const p = rng.int(2, 6);
  let q = rng.int(2, 6);
  if (q === p) q = p + 1;
  return {
    prompt: `Quelles sont les solutions de ${tri(1, -(p + q), p * q)} = 0 ?`,
    ...choice(rng, `${p} et ${q}`, [
      {
        label: `${MINUS}${p} et ${MINUS}${q}`,
        why: 'Vérifie en remplaçant : les deux membres doivent être égaux à 0.',
      },
      {
        label: `${p + q} et ${p * q}`,
        why: `La somme et le produit des solutions apparaissent dans le trinôme : factorise en (x − ${p})(x − ${q}).`,
      },
      { label: `${p} seulement`, why: `Vérifie en remplaçant x = ${q} dans l’équation : les deux membres valent 0.` },
    ]),
    hint: 'Cherche deux nombres dont le produit vaut ' + String(p * q) + ' et la somme ' + String(p + q) + '.',
    steps: [
      `Cherche deux nombres dont le produit vaut ${p * q} et la somme ${p + q}.`,
      `Vérifie : ${p} × ${q} = ${p * q} et ${p} + ${q} = ${p + q} : factorise en ${f(p)}${f(q)}.`,
      `Conclus : les solutions sont **${p} et ${q}**.`,
    ],
    targetSeconds: 50,
  };
};

const produitNul = N2(
  'm3-produit-nul',
  'Équation produit nul',
  'Résoudre une équation produit nul',
  [
    'Un **produit nul** : (x − 3)(x + 5) = 0 ⟺ x = 3 ou x = −5.',
    'Un produit est nul si et seulement si l’un de ses **facteurs** est nul.',
  ],
  sens(
    'usage',
    'Une équation produit nul se résout en annulant chaque facteur, un par un.',
    'Résoudre une équation produit nul.',
  ),
  (rng, level) => {
    if (level === 1) {
      const a = rng.int(2, 9);
      let b = rng.int(2, 9);
      if (b === a) b = a + 1;
      return {
        prompt: `Résous ${f(a)}${f(b)} = 0. Choisis les solutions.`,
        ...choice(rng, `${a} et ${b}`, [
          { label: `${MINUS}${a} et ${MINUS}${b}`, why: `x − ${a} = 0 donne x = ${a} : attention au signe.` },
          { label: sgn(a * b), why: 'Un produit nul : on annule **chaque** facteur séparément.' },
        ]),
        hint: 'Annule chaque parenthèse une par une.',
        steps: [
          `Résous la 1re parenthèse : x − ${a} = 0, donc x = ${a}.`,
          `Résous la 2e parenthèse : x − ${b} = 0, donc x = ${b}.`,
          `Conclus : les solutions sont **${a} et ${b}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const a = nonZero(rng, -9, 9);
      let b = nonZero(rng, -9, 9);
      if (b === a) b = -a || 1;
      const sols = [a, b].sort((p, q) => p - q);
      const good = `${sgn(sols[0] ?? 0)} et ${sgn(sols[1] ?? 0)}`;
      return {
        prompt: `Résous ${f(a)}${f(b)} = 0. Choisis les solutions.`,
        ...choice(rng, good, [
          {
            label: `${sgn(-(sols[0] ?? 0))} et ${sgn(-(sols[1] ?? 0))}`,
            why: `x − ${Math.abs(a)} = 0 donne x = ${Math.abs(a)} : attention au signe.`,
          },
          { label: sgn(a * b), why: 'Un produit nul : on annule **chaque** facteur séparément.' },
          { label: `${sgn(sols[0] ?? 0)} seulement`, why: 'Les deux parenthèses peuvent s’annuler.' },
        ]),
        hint: 'Un produit est nul quand l’un des facteurs est nul : annule chaque parenthèse.',
        steps: [
          `Résous la 1re parenthèse : x = ${sgn(a)}.`,
          `Résous la 2e parenthèse : x = ${sgn(b)}.`,
          `Conclus : les solutions sont **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const a = nonZero(rng, -9, 9);
      let b = nonZero(rng, -9, 9);
      if (b === a) b = -a || 1;
      const mini = Math.min(a, b);
      return {
        prompt: `Résous ${f(a)}${f(b)} = 0. Donne la plus petite solution.`,
        answer: num(mini),
        traps: traps(r(mini), [
          [Math.max(a, b), 'Relis la question : c’est la plus petite solution.'],
          [a * b, 'On annule chaque facteur séparément, on ne multiplie pas.'],
        ]),
        hint: 'Annule chaque parenthèse, puis choisis la plus petite valeur.',
        steps: [
          `Résous la 1re parenthèse : x = ${sgn(a)}.`,
          `Résous la 2e parenthèse : x = ${sgn(b)}.`,
          `Compare et conclus : la plus petite solution est **${sgn(mini)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) return produitNulN4(rng);
    return produitNulN5(rng);
  },
);

const inequation = N2(
  'm3-inequation',
  'Inéquation ax ≥ b',
  'Résoudre analytiquement et graphiquement une inéquation du premier degré du type ax ⩾ b',
  ['On résout comme une **équation**, mais diviser par un nombre **négatif** change le sens : −2x ≥ 6 ⟺ x ≤ −3.'],
  sens(
    'usage',
    'Savoir combien d’exercices il faut réussir pour avoir assez de points, c’est une inéquation.',
    'Résoudre analytiquement et graphiquement une inéquation du premier degré du type a𝑥 ⩾ b.',
  ),
  (rng, level) => {
    if (level === 1 || level === 2) {
      const a = rng.int(2, 9);
      const s = level === 1 ? rng.int(2, 9) : nonZero(rng, -9, 9);
      const b = a * s;
      const good = `x ≥ ${sgn(s)}`;
      return {
        prompt: `Résous ${a}x ≥ ${sgn(b)}. Choisis la solution.`,
        ...choice(rng, good, [
          {
            label: `x ≤ ${sgn(s)}`,
            why: 'On divise par un nombre positif : le sens ne change pas.',
          },
          { label: `x ≥ ${sgn(b)}`, why: `On divise les deux membres par ${a}, on ne garde pas ${sgn(b)}.` },
          ...(level === 2
            ? [
                {
                  label: `x ≥ ${sgn(-s)}`,
                  why: `Divise ${sgn(b)} par ${a} : le signe de la solution est celui de ${sgn(s)}.`,
                },
              ]
            : []),
        ]),
        hint: `Divise les deux membres par ${a}.`,
        steps: [
          `Divise les deux membres par ${a} (positif, le sens ne change pas).`,
          `Calcule : ${sgn(b)} ÷ ${a} = ${sgn(s)}.`,
          `Conclus : **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const a = rng.int(2, 9);
      const s = nonZero(rng, -9, 9);
      const b = a * s;
      return {
        prompt: `Résous ${a}x ≥ ${sgn(b)}. Quelle est la plus petite valeur entière de x qui convient ?`,
        answer: num(s),
        traps: traps(r(s), [
          [s - 1, `${a} × (${s - 1}) = ${a * (s - 1)}, c’est plus petit que ${sgn(b)}.`],
          [b, `Il reste à diviser ${sgn(b)} par ${a}.`],
        ]),
        hint: 'Divise, puis prends la plus petite valeur entière au-dessus.',
        steps: [
          `Divise les deux membres par ${a} : x ≥ ${sgn(s)}.`,
          `Vérifie : ${a} × ${sgn(s)} = ${sgn(b)}, et ${a} × ${sgn(s - 1)} est trop petit.`,
          `Conclus : la plus petite valeur entière est **${sgn(s)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      const a = -rng.int(2, 6);
      const s = nonZero(rng, -9, 9);
      const b = a * s;
      const good = `x ≤ ${sgn(s)}`;
      return {
        prompt: `Résous ${sgn(a)}x ≥ ${sgn(b)}. Choisis la solution.`,
        ...choice(rng, good, [
          {
            label: `x ≥ ${sgn(s)}`,
            why: 'On divise par un nombre **négatif** : le sens change.',
          },
          { label: `x ≤ ${sgn(b)}`, why: `Divise ${sgn(b)} par ${sgn(a)} : le résultat est ${sgn(s)}.` },
          { label: `x ≤ ${sgn(-s)}`, why: `Divise ${sgn(b)} par ${sgn(a)} (négatif) : le sens s’inverse.` },
        ]),
        hint: `Divise les deux membres par ${sgn(a)} : attention, il est négatif.`,
        steps: [
          `Divise les deux membres par ${sgn(a)}, négatif : le sens s’inverse.`,
          `Calcule : ${sgn(b)} ÷ ${sgn(a)} = ${sgn(s)}.`,
          `Conclus : **${good}**.`,
        ],
        targetSeconds: 35,
      };
    }
    const a = rng.int(5, 9);
    let b = rng.int(40, 80);
    if (b % a === 0) b += 1;
    const min = Math.ceil(b / a);
    return {
      prompt: `Au brevet, il faut au moins ${b} points. Chaque exercice réussi rapporte ${a} points. Combien d’exercices faut-il réussir au minimum ?`,
      answer: num(min),
      traps: traps(r(min), [
        [Math.floor(b / a), `${a} × ${Math.floor(b / a)} = ${a * Math.floor(b / a)}, c’est moins que ${b} points.`],
        [b, `Ce sont les points à atteindre, pas le nombre d’exercices : divise ${b} par ${a}.`],
      ]),
      hint: `Pose l’inéquation ${a}x ≥ ${b}, puis isole x.`,
      steps: [
        `Pose l’inéquation : ${a}x ≥ ${b}.`,
        `Divise par ${a} : x ≥ ${b} ÷ ${a} ≈ ${Math.round((b / a) * 100) / 100}.`,
        `Prends l’entier au-dessus et conclus : **${min}** exercices.`,
      ],
      targetSeconds: 50,
    };
  },
);

const opposeExpression = N2(
  'm3-oppose-expression',
  'Supprimer des parenthèses précédées de −',
  'Prendre l’opposé d’une expression : savoir que – (5 – 4x) = –5 + 4x (automatisme)',
  [
    'Le signe − devant une parenthèse donne l’**opposé** : il change le signe de chaque **terme**.',
    '−(5 − 4x) = −5 + 4x.',
  ],
  sens(
    'usage',
    'Enlever une parenthèse précédée de − sert à résoudre des équations du brevet.',
    'Prendre l’opposé d’une expression : savoir que – (5 – 4𝑥) = –5 + 4𝑥.',
  ),
  (rng, level) => {
    if (level === 1 || level === 2) {
      const a = level === 1 ? rng.int(1, 9) : nonZero(rng, -9, 9);
      const b = level === 1 ? rng.int(1, 9) : nonZero(rng, -9, 9);
      const inside = lin(a, b);
      const good = lin(-a, -b);
      return {
        prompt: `Supprime les parenthèses : ${MINUS}(${inside}). Choisis le résultat.`,
        ...choice(rng, good, [
          { label: lin(-a, b), why: 'Le − change **tous** les signes.' },
          { label: lin(a, -b), why: 'Le − change **tous** les signes, y compris le premier.' },
          ...(level === 2
            ? [{ label: inside, why: 'Le − devant la parenthèse change quelque chose : tous les signes.' }]
            : []),
        ]),
        hint: 'Change le signe de chaque terme de la parenthèse.',
        steps: [
          `Repère le signe − devant la parenthèse.`,
          `Multiplie chaque terme par −1 : ${lin(-a, 0)} et ${sgn(-b)}.`,
          `Conclus : ${MINUS}(${inside}) = **${good}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 3) {
      const a = nonZero(rng, -9, 9);
      const b = nonZero(rng, -9, 9);
      const inside = lin(a, b);
      return {
        prompt: `Supprime les parenthèses : ${MINUS}(${inside}). Donne le coefficient de x.`,
        answer: num(-b),
        traps: traps(r(-b), [
          [b, 'Le − change le signe de chaque terme, y compris celui de x.'],
          [-a, 'Regarde le terme en x : c’est ' + sgn(b) + 'x dans la parenthèse.'],
        ]),
        hint: 'Change le signe de chaque terme, puis repère le terme en x.',
        steps: [
          `Multiplie chaque terme par −1 : ${MINUS}(${inside}) = ${lin(-a, -b)}.`,
          `Repère le terme en x : ${sgn(-b)}x.`,
          `Conclus : le coefficient de x est **${sgn(-b)}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      const a = rng.int(1, 3);
      const b = nonZero(rng, -9, 9);
      const c = nonZero(rng, -9, 9);
      const inside = tri(a, b, c);
      const good = tri(-a, -b, -c);
      return {
        prompt: `Supprime les parenthèses : ${MINUS}(${inside}). Choisis le résultat.`,
        ...choice(rng, good, [
          { label: tri(-a, b, c), why: 'Le − change **tous** les signes, pas seulement le premier.' },
          { label: tri(a, -b, c), why: 'Le − change aussi le signe du premier terme.' },
          { label: tri(-a, -b, c), why: 'Le − change aussi le signe du dernier terme.' },
        ]),
        hint: 'Change le signe des trois termes.',
        steps: [
          `Repère les trois termes : ${sgn(a)}x^2, ${sgn(b)}x, ${sgn(c)}.`,
          `Multiplie chaque terme par −1.`,
          `Conclus : ${MINUS}(${inside}) = **${good}**.`,
        ],
        targetSeconds: 30,
      };
    }
    const a = rng.int(2, 5);
    const b = rng.int(2, 9);
    const x = rng.int(2, 9);
    const c = rng.int(10, 30);
    const d = c - a * x + b;
    const signeOublie = (c - b - d) / a;
    return {
      prompt: `Résous : ${c} ${MINUS} (${a}x ${MINUS} ${b}) = ${sgn(d)}.`,
      answer: num(x),
      traps: traps(r(x), [
        ...(Number.isInteger(signeOublie)
          ? [
              [
                r(signeOublie),
                `Le − devant la parenthèse change aussi le signe de ${MINUS}${b} : ${c} − ${a}x + ${b} = ${sgn(d)}.`,
              ] as const,
            ]
          : []),
        [-x, 'Vérifie le signe en remplaçant x dans l’énoncé.'],
      ]),
      hint: `Supprime d’abord les parenthèses précédées de −, puis isole x.`,
      steps: [
        `Enlève les parenthèses : ${c} − ${a}x + ${b} = ${sgn(d)}.`,
        `Passe les autres termes à droite : ${a}x = ${c} + ${b} − ${sgn(d)} = ${a * x}.`,
        `Divise par ${a} et conclus : x = **${x}**.`,
      ],
      targetSeconds: 50,
    };
  },
);

export const litteral = C(
  'm3-litteral',
  'nombres',
  'Calcul littéral et équations',
  [doubleDistributivite, identites, produitNul, inequation, opposeExpression],
  bossOf(
    [
      S(
        'm3-boss-litteral-cadre',
        'Problème : le cadre photo',
        'Utiliser la double distributivité pour développer et factoriser des expressions dont le facteur est apparent',
        ['Un carré de côté x + 2 a pour aire (x + 2)^2 = x^2 + 4x + 4.'],
        (rng) => {
          const b = rng.int(1, 5);
          const x = rng.int(5, 20);
          return {
            prompt: `Une photo carrée de côté x cm est entourée d’un cadre de ${b} cm de large de chaque côté. Pour x = ${x}, quelle est l’aire du cadre seul (sans la photo), en cm^2 ?`,
            answer: num((x + 2 * b) ** 2 - x * x, 'cm^2'),
            traps: traps(r((x + 2 * b) ** 2 - x * x), [
              [(x + 2 * b) ** 2, 'Il faut enlever l’aire de la photo.'],
              [(x + b) ** 2 - x * x, `Le cadre ajoute ${b} cm **de chaque côté** : le grand côté vaut x + ${2 * b}.`],
            ]),
            hint: `Grand carré de côté x + ${2 * b}, moins la photo de côté x.`,
            steps: [
              `Grand carré : (${x} + ${2 * b})^2 = ${(x + 2 * b) ** 2}. Photo : ${x}^2 = ${x * x}.`,
              `Cadre : ${(x + 2 * b) ** 2} − ${x * x} = **${(x + 2 * b) ** 2 - x * x} cm^2**.`,
            ],
            targetSeconds: 60,
          };
        },
      ),
      S(
        'm3-boss-litteral-astuce',
        'Problème : le calcul astucieux',
        'Manipuler les trois identités remarquables pour développer et factoriser',
        ['101^2 = (100 + 1)^2 = 10 000 + 200 + 1 = 10 201. Et 99 × 101 = (100 − 1)(100 + 1) = 10 000 − 1.'],
        (rng) => {
          const k = rng.int(1, 4);
          const res = 10000 - k * k;
          return {
            prompt: `Sans calculatrice : ${100 - k} × ${100 + k} = ?`,
            answer: num(res),
            traps: traps(r(res), [[10000, `(a − b)(a + b) = a^2 − b^2 : il faut enlever ${k}^2.`]]),
            hint: `Pense à (100 − ${k})(100 + ${k}).`,
            steps: [`(100 − ${k})(100 + ${k}) = 100^2 − ${k}^2.`, `= 10 000 − ${k * k} = **${res}**.`],
            targetSeconds: 45,
          };
        },
        { mental: true },
      ),
    ],
    [
      S(
        'm3-boss-litteral-piege',
        'Piège : (x + 3)^2',
        'Manipuler les trois identités remarquables pour développer et factoriser',
        ['(x + 3)^2 n’est **pas** x^2 + 9 : il manque le double produit 6x.'],
        (rng) => {
          const b = rng.int(2, 9);
          return {
            prompt: `(x + ${b})^2 = x^2 + ${b * b} ?`,
            ...choice(rng, `Non : x^2 + ${2 * b}x + ${b * b}`, [
              { label: 'Oui', why: `Teste x = 1 : (1 + ${b})^2 = ${(1 + b) ** 2}, mais 1 + ${b * b} = ${1 + b * b}.` },
            ]),
            hint: 'Teste avec x = 1.',
            steps: [
              `Pour x = 1 : (1 + ${b})^2 = ${(1 + b) ** 2} ≠ ${1 + b * b}.`,
              `**Non : x^2 + ${2 * b}x + ${b * b}**.`,
            ],
            targetSeconds: 25,
          };
        },
      ),
    ],
  ),
);
