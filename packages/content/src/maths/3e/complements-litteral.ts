import { choice, num, traps } from '../../build.ts';
import { frac, gcd, r } from '../../rational.ts';
import { sgn } from '../kit.ts';
import { N, sens } from './complements-outils.ts';

/**
 * Notions ajoutées par l’audit de la 3e (ma-3e-audit), domaine « calcul littéral » :
 * objectifs du programme du cycle 4 en vigueur absents des chapitres existants, en 5 niveaux.
 */

/* ——— Simplifier un rapport ——— */

const simplifierRapport = N(
  'm3-simplifier-rapport',
  'Simplifier un rapport',
  'Simplifier des expressions produits ou des rapports comportant des facteurs communs',
  [
    'Dans un rapport, divise le haut et le bas par le même **facteur commun**.',
    'Le résultat est une **fraction irréductible**.',
  ],
  sens(
    'usage',
    'Tu réduis une recette, un plan ou un mélange à ses justes proportions.',
    'Simplifier des expressions produits ou des rapports comportant des facteurs communs',
  ),
  (rng, level) => {
    if (level === 1) {
      const [a, b] = rng.pick([
        [12, 18],
        [15, 25],
        [14, 21],
        [24, 36],
        [18, 30],
      ] as const);
      const g = gcd(a, b);
      return {
        prompt: `Simplifie le rapport {${a}/${b}}. Choisis la forme irréductible.`,
        ...choice(rng, `{${a / g}/${b / g}}`, [
          { label: `{${b / g}/${a / g}}`, why: 'Le rapport est à l’envers : le haut reste en haut.' },
          { label: `{${a}/${b / g}}`, why: 'Seul le bas a été simplifié : divise en haut aussi.' },
        ]),
        hint: 'Divise le haut et le bas par leur plus grand diviseur commun.',
        steps: [
          `Décompose ${a} et ${b} en facteurs premiers.`,
          `Enlève les facteurs communs : ${g}.`,
          `Conclus : le rapport simplifié est **{${a / g}/${b / g}}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const [m, n] = rng.pick([
        [6, 9],
        [10, 4],
        [12, 8],
        [9, 6],
        [14, 21],
      ] as const);
      const g = gcd(m, n);
      return {
        prompt: `Simplifie {${m}x}/{${n}x} (x non nul). Choisis le résultat.`,
        ...choice(rng, `{${m / g}/${n / g}}`, [
          { label: `{${n / g}/${m / g}}`, why: `Le rapport est à l’envers : {${m}/${n}} ne vaut pas {${n}/${m}}.` },
          { label: `{${m / g}x/${n / g}}`, why: 'Le x s’en va : il est en facteur en haut et en bas.' },
        ]),
        hint: 'Le x est en haut et en bas : il se simplifie.',
        steps: [
          `Repère le facteur commun : x.`,
          `Divise le haut et le bas par x, puis par ${g}.`,
          `Conclus : le résultat est **{${m / g}/${n / g}}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 3) {
      const [m, n] = rng.pick([
        [10, 4],
        [15, 6],
        [12, 8],
        [21, 14],
        [9, 6],
        [14, 4],
        [25, 10],
        [18, 12],
      ] as const);
      const g = gcd(m, n);
      const k = r(m / g, n / g);
      return {
        prompt: `Le rapport {${m}x}/{${n}} s’écrit k × x. Donne k (nombre ou fraction).`,
        answer: num(k),
        traps: traps(k, [
          [r(n / g, m / g), 'C’est le rapport à l’envers.'],
          [r(1), 'Le rapport ne vaut pas 1 : divise haut et bas par leur facteur commun.'],
        ]),
        hint: 'Divise le haut et le bas par leur facteur commun.',
        steps: [
          `Calcule le facteur commun de ${m} et ${n} : ${g}.`,
          `Divise : ${m} ÷ ${g} = ${m / g} et ${n} ÷ ${g} = ${n / g}.`,
          `Conclus : k = **${frac(k)}**`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 4) {
      const [m, n, e] = rng.pick([
        [8, 12, 4],
        [9, 6, 5],
        [12, 18, 3],
        [4, 6, 6],
        [10, 15, 7],
        [6, 9, 8],
        [14, 21, 5],
        [16, 24, 9],
      ] as const);
      const reste = e - 1;
      return {
        prompt: `Simplifie {${m} × x^${e}}/{${n} × x} : le résultat s’écrit k × x^n. Donne n.`,
        answer: num(reste),
        traps: traps(r(reste), [
          [r(e), 'C’est l’exposant du haut : diviser par x enlève 1 à l’exposant.'],
          [r(e + 1), 'x^e ÷ x = x^(e−1), pas x^(e+1).'],
        ]),
        hint: 'x^e ÷ x : que devient l’exposant ?',
        steps: [
          `Simplifie les nombres : {${m}/${n}} = {${m / gcd(m, n)}/${n / gcd(m, n)}}.`,
          `Divise les puissances : x^${e} ÷ x = x^${reste}.`,
          `Conclus : n = **${reste}**.`,
        ],
        targetSeconds: 50,
      };
    }
    const [p, q] = rng.pick([
      [5, 2],
      [3, 2],
    ] as const);
    const blanche = p === 5 ? rng.pick([10, 15, 20, 25]) : rng.pick([15, 30, 45]);
    const bleue = (blanche * q) / p;
    return {
      prompt: `Un mélange de peinture contient de la blanche et de la bleue dans le rapport {${p}/${q}} (${p} litres de blanche pour ${q} de bleue). Il y a ${blanche} L de blanche. Combien de litres de bleue faut-il ?`,
      answer: num(bleue, 'L'),
      traps: traps(r(bleue), [
        [r(blanche), 'C’est la quantité de blanche, pas celle de bleue.'],
        [r(blanche / p), `C’est le nombre de « paquets » de ${p} L : multiplie par ${q} L de bleue.`],
      ]),
      hint: 'Combien de fois y a-t-il le rapport demandé dans la quantité donnée ?',
      steps: [
        `Calcule le nombre de paquets : ${blanche} ÷ ${p} = ${blanche / p}.`,
        `Multiplie par ${q} : ${blanche / p} × ${q} = ${bleue}.`,
        `Conclus : il faut **${bleue} L** de peinture bleue.`,
      ],
      targetSeconds: 60,
    };
  },
);

/* ——— Résoudre une équation (analyse-synthèse) ——— */

const analyseSynthese = N(
  'm3-analyse-synthese',
  'Résoudre une équation (analyse-synthèse)',
  'Pratiquer un raisonnement par analyse-synthèse dans le cadre d’une résolution d’une équation',
  [
    'L’**inconnue** x, c’est le nombre que tu cherches.',
    'Suppose qu’elle convient : transforme l’égalité pour trouver sa valeur.',
    'Vérifie ensuite en remplaçant x dans l’énoncé de départ.',
  ],
  sens(
    'usage',
    'Cette méthode sert pour les équations du brevet, même quand elles ont l’air compliquées.',
    'Pratiquer un raisonnement par analyse-synthèse dans le cadre d’une résolution d’une équation',
  ),
  (rng, level) => {
    if (level === 1) {
      const a = rng.int(2, 5);
      const x = rng.int(2, 9);
      const b = rng.int(1, 9);
      const c = a * x + b;
      return {
        prompt: `On cherche x tel que ${a}x + ${b} = ${c}. Quelle valeur de x convient ?`,
        ...choice(rng, String(x), [
          { label: String(c - b), why: `C’est ${c} − ${b} : il reste à diviser par ${a}.` },
          { label: String(c + b), why: 'Le b change de côté avec le signe opposé.' },
        ]),
        hint: 'Isole le terme en x, puis divise.',
        steps: [
          `Soustrais ${b} des deux côtés : ${a}x = ${c - b}.`,
          `Divise par ${a} : x = ${c - b} ÷ ${a} = ${x}.`,
          `Vérifie : ${a} × ${x} + ${b} = ${c}. Conclus : x = **${x}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 2) {
      const a = rng.int(2, 4);
      const x = rng.int(3, 8);
      const b = rng.int(2, 9);
      const c = a * x - b;
      return {
        prompt: `Résous : ${a}x − ${b} = ${c}. Choisis la solution.`,
        ...choice(rng, String(x), [
          { label: String(c + b), why: `C’est ${c} + ${b} = ${a * x} : il reste à diviser par ${a}.` },
          { label: sgn(c - b), why: 'Le −b devient +b de l’autre côté.' },
          { label: String(a + b), why: 'Vérifie en remplaçant dans l’équation de départ.' },
          { label: String(a * c), why: 'Vérifie en remplaçant : les deux membres doivent être égaux.' },
        ]),
        hint: 'Le terme en −b passe à droite en +b.',
        steps: [
          `Ajoute ${b} des deux côtés : ${a}x = ${c + b}.`,
          `Divise par ${a} : x = ${c + b} ÷ ${a} = ${x}.`,
          `Conclus : la solution est **${x}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 3) {
      const a = rng.int(2, 6);
      const x = rng.int(2, 12);
      const b = rng.int(1, 15);
      const c = a * x + b;
      return {
        prompt: `Résous : ${a}x + ${b} = ${c}.`,
        answer: num(x),
        traps: traps(r(x), [
          [r(c - b), `Il reste à diviser par ${a} : ${a}x = ${c - b}.`],
          [r(c + b), 'Le b passe à droite avec le signe −.'],
        ]),
        hint: 'Isole d’abord le terme en x.',
        steps: [
          `Soustrais ${b} : ${a}x = ${c} − ${b} = ${c - b}.`,
          `Divise par ${a} : x = ${c - b} ÷ ${a}.`,
          `Vérifie dans l’énoncé : **x = ${x}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 4) {
      const a = rng.int(2, 5);
      const d = rng.int(1, 6);
      const x = rng.int(3, 10);
      const c = a * (x - d);
      return {
        prompt: `Résous : ${a}(x − ${d}) = ${c}.`,
        answer: num(x),
        traps: traps(r(x), [
          [r(c / a - d), 'Le −d passe à droite en +d, pas en −d.'],
          [r(c / a), 'Il manque le d : x = c ÷ a + d.'],
        ]),
        hint: 'Divise d’abord les deux côtés par a.',
        steps: [
          `Divise par ${a} : x − ${d} = ${c} ÷ ${a} = ${c / a}.`,
          `Ajoute ${d} : x = ${c / a} + ${d}.`,
          `Vérifie : ${a} × (${x} − ${d}) = ${c}. Conclus : **x = ${x}**.`,
        ],
        targetSeconds: 50,
      };
    }
    let a = 2;
    let c = 4;
    let b = 1;
    let d = 1;
    let x = 0;
    for (let guard = 0; guard < 100; guard++) {
      [a, c] = rng.pick([
        [2, 4],
        [3, 5],
        [2, 5],
        [4, 6],
        [3, 6],
      ] as const);
      b = rng.int(1, 6);
      d = rng.int(1, 6);
      x = (c * d + a * b) / (c - a);
      if (Number.isInteger(x) && x > 0) break;
    }
    return {
      prompt: `Résous : ${a}(x + ${b}) = ${c}(x − ${d}).`,
      answer: num(x),
      traps: traps(r(x), [
        [r(-x), 'Vérifie le signe en remplaçant x dans l’énoncé.'],
        [r(Math.abs(a * b - c * d)), 'Vérifie en remplaçant : les deux membres doivent être égaux.'],
      ]),
      hint: 'Développe les deux côtés, puis isole x.',
      steps: [
        `Écris sans parenthèses : ${a}x + ${a * b} = ${c}x − ${c * d}.`,
        `Sépare x : ${c - a}x = ${a * b + c * d}.`,
        `Divise par ${c - a} : x = ${a * b + c * d} ÷ ${c - a}. Conclus : **x = ${x}**.`,
      ],
      targetSeconds: 65,
    };
  },
);

export const COMPLEMENTS_LITTERAL = { litteral: [simplifierRapport, analyseSynthese] };
