import { choice, nonZero, num, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Sens, SensType } from '../../types.ts';
import { bossOf, MINUS, NAMES, par, sgn } from '../kit.ts';
import { N2 } from './complements-outils.ts';
import { S, C, lin } from './commun.ts';

/**
 * Lot ma-3e-n05 : les notions du chapitre m3-fonctions passent à 5 niveaux (identifiants conservés,
 * version 2). Les phrases de « sens » citent le programme du cycle 4 en vigueur pour le brevet
 * (BOEN n° 31 du 30 juillet 2020, version Éduscol), chapitre « Troisième ».
 */
const C4 = 'cycle4-2020';
const sens = (type: SensType, text: string, citation: string): Sens => ({ type, text, source: C4, citation });

/** Droite y = a·x + b sur un graphique cartésien. */
const line = (a: number, b: number, xLabel = 'x', yLabel = 'f(x)') => ({
  kind: 'chart' as const,
  xLabel,
  yLabel,
  points: [0, 1, 2, 3, 4].map((i) => ({ x: i, y: a * i + b })),
  line: true,
});

// ——— Fonctions ———

const imageAntecedent = N2(
  'm3-image-antecedent',
  'Image et antécédent',
  'Définir et connaitre le vocabulaire : image, antécédents',
  [
    'f(3) = 7 : 7 est l’**image** de 3 et 3 est un **antécédent** de 7.',
    'Image : on remplace x dans la formule. Antécédent : on résout f(x) = y.',
  ],
  sens(
    'usage',
    'Lire une formule ou un graphique, c’est trouver l’image ou l’antécédent : deux questions de brevet fréquentes.',
    'Définir et connaitre le vocabulaire : image, antécédents.',
  ),
  (rng, level) => {
    const a = nonZero(rng, -5, 5);
    const b = rng.int(-9, 9);
    const x = rng.int(-6, 6);
    const y = a * x + b;
    if (level === 1) {
      const a1 = rng.pick([2, 3]);
      const b1 = rng.pick([1, 2]);
      const x1 = rng.pick([2, 3, 4]);
      const y1 = a1 * x1 + b1;
      return {
        prompt: `f(x) = ${lin(a1, b1)} et f(${x1}) = ${y1}. Quelle phrase est juste ? Choisis.`,
        ...choice(rng, `${y1} est l’image de ${x1}`, [
          { label: `${x1} est l’image de ${y1}`, why: 'L’image, c’est le résultat : f(x).' },
          { label: `${y1} est un antécédent de ${x1}`, why: 'L’antécédent, c’est le nombre de départ : x.' },
        ]),
        hint: 'f(départ) = résultat. Quel est le résultat ici ?',
        steps: [
          `Lis le calcul : f(${x1}) = ${y1}.`,
          `Repère le départ (${x1}) et le résultat (${y1}).`,
          `Conclus : **${y1} est l’image de ${x1}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const a2 = rng.pick([2, 3]);
      const x2 = rng.int(-4, -2);
      let b2 = rng.int(-2, 2);
      // Si f(x2) = x2, plusieurs phrases proposées seraient vraies : on écarte ce cas.
      while (a2 * x2 + b2 === x2) b2 = rng.int(-2, 2);
      const y2 = a2 * x2 + b2;
      return {
        prompt: `f(x) = ${lin(a2, b2)} et f(${sgn(x2)}) = ${sgn(y2)}. Quelle phrase est juste ? Choisis.`,
        ...choice(rng, `${sgn(x2)} est un antécédent de ${sgn(y2)}`, [
          {
            label: `${sgn(y2)} est un antécédent de ${sgn(x2)}`,
            why: 'L’antécédent est le nombre de départ, pas le résultat.',
          },
          { label: `f(${sgn(y2)}) = ${sgn(x2)}`, why: 'On applique f au départ, pas au résultat.' },
          { label: `${sgn(x2)} est l’image de ${sgn(y2)}`, why: 'L’image est le résultat f(x).' },
        ]),
        hint: 'Quel nombre est au départ ? Quel nombre est à l’arrivée ?',
        steps: [
          `Lis : f(${sgn(x2)}) = ${sgn(y2)}.`,
          `Repère le départ : ${sgn(x2)}. Repère le résultat : ${sgn(y2)}.`,
          `Conclus : **${sgn(x2)} est un antécédent de ${sgn(y2)}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      return {
        prompt: `f(x) = ${lin(a, b)}. Calcule l’image de ${sgn(x)} par f.`,
        answer: num(y),
        traps: traps(r(y), [
          [a + x + b, `${lin(a, 0)} signifie ${sgn(a)} × x, pas ${sgn(a)} + x.`],
          [a * x - b, 'Attention au signe de b dans la formule.'],
        ]),
        hint: 'Remplace x par le nombre demandé dans la formule.',
        steps: [
          `Remplace x par ${sgn(x)} dans ${lin(a, b)}.`,
          `Calcule : ${sgn(a)} × ${par(x)} ${b < 0 ? MINUS : '+'} ${Math.abs(b)}.`,
          `Conclus : l’image est **${sgn(y)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      return {
        prompt: `f(x) = ${lin(a, b)}. Quel est l’antécédent de ${sgn(y)} par f ?`,
        answer: num(x),
        traps: traps(r(x), [
          [a * y + b, `Ça, c’est l’image de ${sgn(y)}. On cherche x tel que f(x) = ${sgn(y)}.`],
          [r(y + b, a), 'f(x) = ax + b, donc x = (y − b) ÷ a : vérifie le signe de b.'],
        ]),
        hint: `Résous l’équation ${lin(a, b)} = ${sgn(y)}.`,
        steps: [
          `Résous : ${lin(a, b)} = ${sgn(y)}.`,
          `Soustrais ${par(b)} : ${sgn(a)}x = ${sgn(y - b)}.`,
          `Divise par ${par(a)} : x = **${sgn(x)}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const a5 = rng.pick([2, 3, 4, 5]);
    const b5 = rng.pick([10, 15, 20]);
    const x5 = rng.int(3, 9);
    const total = a5 * x5 + b5;
    return {
      prompt: `Le prix d’un club est P(x) = ${a5}x + ${b5} € : ${a5} € par séance et ${b5} € d’adhésion. Avec ${total} €, combien de séances peut-on payer ?`,
      answer: num(x5, 'séances'),
      traps: traps(r(x5), [
        [r(total, a5), `Oubli de l’adhésion : résous ${a5}x + ${b5} = ${total}.`],
        [r(total + b5, a5), 'Le signe de b est inversé : c’est − b, pas + b.'],
      ]),
      hint: `Résous l’équation ${a5}x + ${b5} = ${total}.`,
      steps: [
        `Résous : ${a5}x + ${b5} = ${total}.`,
        `Soustrais ${b5} : ${a5}x = ${total - b5}.`,
        `Divise par ${a5} : x = **${x5}** séances.`,
      ],
      targetSeconds: 55,
    };
  },
);

const lineaire = N2(
  'm3-lineaire',
  'Fonctions linéaires',
  'Définir et utiliser les fonctions linéaires',
  [
    'Une fonction **linéaire** s’écrit f(x) = ax : sa droite passe par l’origine.',
    'Son **coefficient** a se calcule avec un seul point : a = f(x) ÷ x.',
  ],
  sens(
    'usage',
    'Un prix au kilo, un plein d’essence, une vitesse : dès que c’est proportionnel, c’est une fonction linéaire.',
    'Définir et utiliser les fonctions linéaires.',
  ),
  (rng, level) => {
    if (level === 1) {
      const a = rng.pick([2, 3, 4, 6]);
      const x = rng.pick([2, 4, 5, 8]);
      const y = a * x;
      return {
        prompt: `f est une fonction linéaire et f(${x}) = ${y}. Combien vaut le coefficient a ? Choisis.`,
        ...choice(rng, String(a), [
          { label: sgn(y - x), why: 'f(x) = ax : on divise par x, on ne soustrait pas.' },
          { label: sgn(y * x), why: 'a = f(x) ÷ x, pas f(x) × x.' },
        ]),
        hint: 'f(x) = a × x : isole a.',
        steps: [
          `Lis : f(${x}) = ${y}, avec f(x) = ax.`,
          `Divise les deux côtés par ${x} : a = ${y} ÷ ${x}.`,
          `Conclus : a = **${a}**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      const a = rng.pick([2, 3, 4, 5]);
      const x = rng.pick([-2, -3, -4, -6]);
      const y = a * x;
      return {
        prompt: `f est linéaire et f(${sgn(x)}) = ${sgn(y)}. Combien vaut a ? Choisis.`,
        ...choice(rng, String(a), [
          { label: sgn(-a), why: `Deux signes moins donnent plus : a = ${sgn(y)} ÷ ${par(x)}.` },
          { label: sgn(y - x), why: 'On divise f(x) par x, on ne soustrait pas.' },
          { label: sgn(x - y), why: 'f(x) = ax : on divise f(x) par x, avec les signes.' },
        ]),
        hint: 'Divise f(x) par x, signes compris.',
        steps: [
          `Lis : f(${sgn(x)}) = ${sgn(y)}.`,
          `Divise : a = ${sgn(y)} ÷ ${par(x)} = ${a}.`,
          `Conclus : a = **${a}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const a = rng.int(2, 9);
      const x = rng.int(2, 9);
      const y = a * x;
      return {
        prompt: `f est linéaire et f(${x}) = ${y}. Donne le coefficient a de f.`,
        answer: num(a),
        traps: traps(r(a), [
          [y - x, 'f(x) = ax : on divise, on ne soustrait pas.'],
          [r(x, y), 'C’est l’inverse : a = f(x) ÷ x.'],
        ]),
        hint: 'a = f(x) ÷ x.',
        steps: [`Lis f(${x}) = ${y}.`, `Divise par ${x} : a = ${y} ÷ ${x}.`, `Conclus : a = **${a}**.`],
        targetSeconds: 25,
      };
    }
    if (level === 4) {
      const a = rng.pick([-2, -3, -4, -5]);
      const x0 = rng.pick([-2, -4, -5]);
      const y0 = a * x0;
      return {
        prompt: `f est linéaire et f(${x0}) = ${y0}. Calcule f(6).`,
        answer: num(6 * a),
        traps: traps(r(6 * a), [
          [-6 * a, `a = ${y0} ÷ ${par(x0)} est négatif : f(6) aussi.`],
          [y0, `C’est f(${x0}), pas f(6).`],
        ]),
        hint: 'Calcule d’abord a = f(x) ÷ x, puis f(6).',
        steps: [
          `Divise : a = ${y0} ÷ ${par(x0)} = ${a}.`,
          `Multiplie : f(6) = ${a} × 6 = ${6 * a}.`,
          `Conclus : f(6) = **${sgn(6 * a)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    const a5 = rng.pick([5, 6, 8, 10]);
    const h0 = rng.pick([2, 3]);
    const d0 = a5 * h0;
    const h1 = rng.pick([4, 5, 6, 7]);
    return {
      prompt: `À vélo, ${rng.pick(NAMES)} roule à allure constante : ${d0} km en ${h0} h. La distance d(x) parcourue en x heures est linéaire. Quelle distance en ${h1} h ?`,
      answer: num(a5 * h1, 'km'),
      traps: traps(r(a5 * h1), [
        [d0 * h1, `Le coefficient est ${d0} ÷ ${h0} = ${a5} km/h, puis ${a5} × ${h1}.`],
        [d0, `C’est la distance en ${h0} h, pas en ${h1} h.`],
      ]),
      hint: 'Calcule la vitesse en km/h, puis multiplie par le nombre d’heures.',
      steps: [
        `Divise : ${d0} km ÷ ${h0} h = ${a5} km/h.`,
        `Multiplie : ${a5} × ${h1} = ${a5 * h1} km.`,
        `Conclus : **${a5 * h1} km**.`,
      ],
      targetSeconds: 45,
    };
  },
);

const affineGraphique = N2(
  'm3-affine-graphique',
  'Fonction affine : lire a et b',
  'Déterminer graphiquement les coefficients d’une fonction affine',
  [
    'Sur le graphique de f(x) = ax + b, l’**ordonnée à l’origine** donne b.',
    'Le **coefficient directeur** a se lit sur la pente : de combien monte la droite quand x augmente de 1.',
  ],
  sens(
    'usage',
    'Lire a et b sur un graphique de prix, c’est retrouver le forfait et le tarif à l’unité.',
    'Déterminer graphiquement les coefficients d’une fonction affine.',
  ),
  (rng, level) => {
    if (level === 1) {
      const a = rng.int(1, 3);
      const b = rng.int(1, 6);
      return {
        prompt: `Ce graphique représente f(x) = ax + b. Combien vaut b ? Choisis.`,
        figure: line(a, b),
        ...choice(rng, String(b), [
          { label: String(a), why: 'a se lit sur la pente, pas à x = 0.' },
          { label: String(a + b), why: 'a + b, c’est f(1), pas f(0).' },
        ]),
        hint: 'Regarde où la droite coupe l’axe vertical (x = 0).',
        steps: [
          'Repère le point où la droite coupe l’axe vertical.',
          `Lis sa hauteur : f(0) = ${b}.`,
          `Conclus : b = **${b}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const a = rng.int(1, 3);
      let b = rng.int(1, 6);
      while (a === 2 * b) b = rng.int(1, 6);
      return {
        prompt: `Ce graphique représente f(x) = ax + b. Combien vaut a ? Choisis.`,
        figure: line(a, b),
        ...choice(rng, String(a), [
          { label: String(b), why: 'b se lit à x = 0, pas sur la pente.' },
          { label: String(a + b), why: 'a + b, c’est f(1).' },
          { label: sgn(a - b), why: 'Vérifie la pente entre x = 0 et x = 1.' },
        ]),
        hint: 'Quand x passe de 0 à 1, de combien f(x) augmente-t-il ?',
        steps: [
          `Lis f(0) = ${b} et f(1) = ${a + b}.`,
          `Soustrais : a = f(1) − f(0) = ${a + b} − ${b}.`,
          `Conclus : a = **${a}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      const a = rng.int(1, 3);
      const b = rng.int(-3, 6);
      return {
        prompt: `Sur ce graphique de f(x) = ax + b, que vaut b ?`,
        figure: line(a, b),
        answer: num(b),
        traps: traps(r(b), [
          [a, 'a, c’est la pente. b se lit à x = 0.'],
          [a + b, 'a + b, c’est f(1).'],
        ]),
        hint: 'Cherche le point de la droite sur l’axe vertical.',
        steps: [
          'Repère l’axe vertical : x = 0.',
          'Lis la hauteur du point de la droite à cet endroit.',
          `Conclus : b = **${b}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      const a = rng.pick([-3, -2, -1]);
      const b = rng.int(2, 8);
      return {
        prompt: `Sur ce graphique de f(x) = ax + b, que vaut a ?`,
        figure: line(a, b),
        answer: num(a),
        traps: traps(r(a), [
          [Math.abs(a), 'La droite descend : a est négatif.'],
          [b, 'b, c’est l’ordonnée à l’origine.'],
        ]),
        hint: 'Compare f(1) et f(0) sur le graphique.',
        steps: [
          `Lis f(0) = ${b} et f(1) = ${a + b}.`,
          `Soustrais : a = ${a + b} − ${b} = ${a}.`,
          `Conclus : a = **${sgn(a)}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const tarif = rng.pick([2, 3, 4]);
    const base = rng.pick([5, 10, 15]);
    return {
      prompt: `Ce graphique donne le prix P(x) d’un abonnement selon le nombre x de séances. Donne P(6).`,
      figure: line(tarif, base, 'séances', 'prix (€)'),
      answer: num(tarif * 6 + base, '€'),
      traps: traps(r(tarif * 6 + base), [
        [base, 'C’est le prix pour 0 séance (le forfait).'],
        [tarif, 'C’est le prix d’une seule séance.'],
        [tarif * 6, 'Il manque le forfait de base.'],
      ]),
      hint: 'Lis le forfait à x = 0, puis ajoute 6 fois la pente.',
      steps: [
        `Lis le forfait : P(0) = ${base} €.`,
        `Lis la pente : P(1) = ${tarif + base}, donc ${tarif} € par séance.`,
        `Calcule : ${base} + 6 × ${tarif} = ${tarif * 6 + base}.`,
        `Conclus : P(6) = **${tarif * 6 + base} €**.`,
      ],
      targetSeconds: 55,
    };
  },
);

const affineCalcul = N2(
  'm3-affine',
  'Fonctions affines',
  'Définir et utiliser les fonctions affines',
  [
    'Une fonction **affine** s’écrit f(x) = ax + b, avec deux nombres a et b.',
    'Avec deux points : a = (f(x₂) − f(x₁)) ÷ (x₂ − x₁), puis b = f(x₁) − a·x₁.',
  ],
  sens(
    'metier',
    'Taxi, plombier, abonnement : un prix à l’unité plus un forfait, c’est une fonction affine.',
    'Définir et utiliser les fonctions affines.',
  ),
  (rng, level) => {
    const a = nonZero(rng, -5, 5);
    const b = rng.int(-9, 9);
    const x1 = rng.int(-3, 2);
    const x2 = x1 + rng.int(1, 4);
    const y1 = a * x1 + b;
    const y2 = a * x2 + b;
    if (level === 1) {
      const a1 = rng.pick([2, 3, 4]);
      const b1 = rng.pick([1, 2]);
      const u1 = a1 * 1 + b1;
      const u2 = a1 * 3 + b1;
      return {
        prompt: `f est affine : f(1) = ${u1} et f(3) = ${u2}. Combien vaut a ? Choisis.`,
        ...choice(rng, String(a1), [
          { label: String(u2 - u1), why: `C’est l’écart des images : divise par l’écart des x (2).` },
          { label: String(u1), why: 'Vérifie avec les deux points : b ne vaut pas f(1).' },
        ]),
        hint: 'a = (f(3) − f(1)) ÷ (3 − 1).',
        steps: [
          `Calcule l’écart des images : ${u2} − ${u1} = ${u2 - u1}.`,
          `Divise par l’écart des x : ${u2 - u1} ÷ 2.`,
          `Conclus : a = **${a1}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 2) {
      const a2 = rng.pick([2, 3]);
      const b2 = rng.pick([0, 1]);
      const v1 = a2 * -2 + b2;
      const v2 = a2 * 2 + b2;
      return {
        prompt: `f est affine : f(−2) = ${sgn(v1)} et f(2) = ${v2}. Combien vaut a ? Choisis.`,
        ...choice(rng, String(a2), [
          { label: String(v2 - v1), why: 'Divise par l’écart des x : 2 − (−2) = 4.' },
          { label: String((v2 - v1) / 2), why: 'L’écart des x est 4, pas 2.' },
          { label: String(v1 + v2), why: 'Ce n’est pas la somme des images.' },
        ]),
        hint: 'a = (f(2) − f(−2)) ÷ (2 − (−2)).',
        steps: [
          `Calcule l’écart des images : ${v2} − ${sgn(v1)} = ${v2 - v1}.`,
          'Calcule l’écart des x : 2 − (−2) = 4.',
          `Divise : a = ${v2 - v1} ÷ 4 = ${a2}.`,
          `Conclus : a = **${a2}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      return {
        prompt: `f est affine : f(${sgn(x1)}) = ${sgn(y1)} et f(${sgn(x2)}) = ${sgn(y2)}. Donne a.`,
        answer: num(a),
        traps: traps(r(a), [
          [r(x2 - x1, a * (x2 - x1)), 'C’est à l’envers : écart des images ÷ écart des x.'],
          [a * (x2 - x1), `Divise par l’écart des x (${x2 - x1}).`],
        ]),
        hint: 'a = (écart des images) ÷ (écart des x).',
        steps: [
          `Calcule les écarts : images ${sgn(y2)} − ${par(y1)}, x ${sgn(x2)} − ${par(x1)}.`,
          `Divise : a = ${sgn(a * (x2 - x1))} ÷ ${x2 - x1}.`,
          `Conclus : a = **${sgn(a)}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      return {
        prompt: `f est affine : f(${sgn(x1)}) = ${sgn(y1)} et f(${sgn(x2)}) = ${sgn(y2)}. Donne b.`,
        answer: num(b),
        traps: traps(r(b), [
          [a, 'Ça, c’est a. b = f(x₁) − a·x₁.'],
          [y1, 'Il faut soustraire a·x₁ à f(x₁).'],
        ]),
        hint: 'Trouve a d’abord, puis b = f(x₁) − a·x₁.',
        steps: [
          `Calcule a : (${sgn(y2)} − ${par(y1)}) ÷ ${x2 - x1} = ${sgn(a)}.`,
          `Calcule : b = ${sgn(y1)} − ${sgn(a)} × ${par(x1)}.`,
          `Conclus : b = **${sgn(b)}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const a5 = rng.pick([3, 4, 5, 6]);
    const b5 = rng.pick([10, 15, 20]);
    const s1 = rng.pick([3, 4, 5]);
    const ds = rng.pick([2, 3, 4]);
    const s2 = s1 + ds;
    const s3 = s2 + rng.pick([2, 3]);
    const p1 = a5 * s1 + b5;
    const p2 = a5 * s2 + b5;
    return {
      prompt: `Un club facture ${p1} € pour ${s1} séances et ${p2} € pour ${s2} séances. Quel prix pour ${s3} séances ?`,
      answer: num(a5 * s3 + b5, '€'),
      traps: traps(r(a5 * s3 + b5), [
        [a5 * s3, 'Il manque le forfait de base.'],
        [p2, `C’est le prix de ${s2} séances.`],
      ]),
      hint: 'Trouve a avec les deux prix, puis b, puis le prix demandé.',
      steps: [
        `Calcule a : (${p2} − ${p1}) ÷ ${ds} = ${a5}.`,
        `Calcule b : ${p1} − ${a5} × ${s1} = ${b5}.`,
        `Calcule : ${a5} × ${s3} + ${b5} = **${a5 * s3 + b5} €**.`,
      ],
      targetSeconds: 60,
    };
  },
);

const fonctionCarre = N2(
  'm3-fonction-carre',
  'La fonction carré',
  'Représenter la fonction carré',
  ['La fonction **carré** envoie x sur x^2 : f(−3) = f(3) = 9.', 'Un carré est toujours positif ou nul.'],
  sens(
    'usage',
    'L’aire d’un carré, c’est le côté au carré : double le côté et l’aire est quadruplée.',
    'Représenter la fonction carré.',
  ),
  (rng, level) => {
    if (level === 1) {
      const s = rng.int(2, 9);
      return {
        prompt: `f(x) = x^2. Que vaut f(${sgn(-s)}) ? Choisis.`,
        ...choice(rng, String(s * s), [
          { label: sgn(-(s * s)), why: '(−a)² = a² : un carré est toujours positif.' },
          { label: String(2 * s), why: 'x^2 = x × x, pas 2 × x.' },
        ]),
        hint: 'Multiplie le nombre par lui-même.',
        steps: [
          `Remplace x par ${sgn(-s)}.`,
          `Multiplie : ${par(-s)} × ${par(-s)} = ${s * s}.`,
          `Conclus : f(${sgn(-s)}) = **${s * s}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const s = rng.int(4, 12);
      return {
        prompt: `f(x) = x^2. Pour quelles valeurs de x a-t-on f(x) = ${s * s} ? Choisis.`,
        ...choice(rng, `${s} et ${MINUS}${s}`, [
          { label: `${s} seulement`, why: `(${MINUS}${s})² = ${s * s} aussi.` },
          { label: `${MINUS}${s} seulement`, why: `${s}² = ${s * s} aussi.` },
          { label: `${s * s} et ${MINUS}${s * s}`, why: `${s * s} est le résultat, pas une valeur de x.` },
        ]),
        hint: 'Un nombre et son opposé ont le même carré.',
        steps: [
          `Cherche les x tels que x² = ${s * s}.`,
          `Vérifie : ${s}² = ${s * s} et (${MINUS}${s})² = ${s * s}.`,
          `Conclus : x = **${s} et ${MINUS}${s}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const s = rng.int(6, 12);
      return {
        prompt: `f(x) = x^2. Calcule f(${sgn(-s)}).`,
        answer: num(s * s),
        traps: traps(r(s * s), [
          [-(s * s), 'Un carré est toujours positif : (−a)² = a².'],
          [2 * s, 'x^2 = x × x, pas 2 × x.'],
        ]),
        hint: `Le carré de ${sgn(-s)}, c’est ${s} × ${s}.`,
        steps: [`Remplace x par ${sgn(-s)}.`, `Calcule : ${s} × ${s} = ${s * s}.`, `Conclus : **${s * s}**.`],
        targetSeconds: 20,
      };
    }
    if (level === 4) {
      const s = rng.int(10, 15);
      return {
        prompt: `f(x) = x^2. Calcule f(${s}).`,
        answer: num(s * s),
        traps: traps(r(s * s), [
          [2 * s, 'x^2 = x × x, pas 2 × x.'],
          [-(s * s), 'Un carré est positif.'],
        ]),
        hint: 'Connais-tu les carrés jusqu’à 15² ?',
        steps: [`Remplace x par ${s}.`, `Calcule : ${s} × ${s}.`, `Conclus : **${s * s}**.`],
        targetSeconds: 20,
      };
    }
    const n = rng.int(7, 13);
    return {
      prompt: `Le nombre de cases d’un damier carré de n rangées est n^2. Un damier a ${n} rangées : combien de cases ?`,
      answer: num(n * n),
      traps: traps(r(n * n), [
        [2 * n, 'n^2 = n × n, pas 2 × n.'],
        [n, 'n, c’est le nombre de rangées, pas de cases.'],
      ]),
      hint: 'Multiplie le nombre de rangées par lui-même.',
      steps: [
        `Repère le nombre de rangées : ${n}.`,
        `Multiplie : ${n} × ${n} = ${n * n}.`,
        `Conclus : le damier a **${n * n}** cases.`,
      ],
      targetSeconds: 35,
    };
  },
  { mental: true },
);

export const fonctions = C(
  'm3-fonctions',
  'fonctions',
  'Fonctions linéaires et affines',
  [imageAntecedent, lineaire, affineGraphique, affineCalcul, fonctionCarre],
  bossOf(
    [
      S(
        'm3-boss-fonctions-forfaits',
        'Problème : deux abonnements',
        'Résoudre graphiquement des équations et des inéquations linéaires',
        [
          'Abonnement A : f(x) = 3x (linéaire). B : g(x) = 2x + 10 (affine). Même prix quand 3x = 2x + 10, soit x = 10.',
        ],
        (rng) => {
          const pa = rng.int(3, 6);
          const pb = pa - rng.int(1, 2);
          const fee = (pa - pb) * rng.int(4, 12);
          const x = fee / (pa - pb);
          return {
            prompt: `Piscine : tarif A à ${pa} € l’entrée ; tarif B avec carte à ${fee} € puis ${pb} € l’entrée. À partir de combien d’entrées le tarif B devient-il plus avantageux (strictement) ?`,
            answer: num(x + 1),
            traps: traps(r(x + 1), [[x, `Pour ${x} entrées, les deux tarifs sont égaux : il en faut une de plus.`]]),
            hint: `Résous ${pa}x = ${fee} + ${pb}x.`,
            steps: [
              `${pa}x = ${fee} + ${pb}x ⟺ ${pa - pb}x = ${fee} ⟺ x = ${x} (prix égaux).`,
              `B est moins cher à partir de **${x + 1}** entrées.`,
            ],
            targetSeconds: 60,
          };
        },
      ),
      S(
        'm3-boss-fonctions-taxi',
        'Problème : retrouver la formule',
        'Définir et utiliser les fonctions affines',
        ['Prix = a × distance + b : a est le prix par km (pente), b la prise en charge.'],
        (rng) => {
          const a = rng.int(1, 3);
          const b = rng.int(2, 6);
          const d1 = rng.int(2, 5);
          const d2 = d1 + rng.int(3, 8);
          return {
            prompt: `Un taxi facture ${a * d1 + b} € pour ${d1} km et ${a * d2 + b} € pour ${d2} km (fonction affine). Combien coûte la prise en charge (prix pour 0 km) ?`,
            answer: num(b, '€'),
            traps: traps(r(b), [[a, 'Ça, c’est le prix par km (a). La prise en charge est b.']]),
            hint: 'Trouve d’abord le prix par km : écart de prix ÷ écart de distance.',
            steps: [
              `a = (${a * d2 + b} − ${a * d1 + b}) ÷ (${d2} − ${d1}) = ${a} € par km.`,
              `b = ${a * d1 + b} − ${a} × ${d1} = **${b} €**.`,
            ],
            targetSeconds: 60,
          };
        },
      ),
    ],
    [
      S(
        'm3-boss-fonctions-piege',
        'Piège : image ou antécédent ?',
        'Définir et connaitre le vocabulaire : image, antécédents',
        ['f(2) = 5 : 5 est l’**image** de 2, et 2 est **un antécédent** de 5 (pas l’inverse !).'],
        (rng) => {
          const x = rng.int(2, 9);
          const y = rng.int(10, 30);
          return {
            prompt: `f(${x}) = ${y}. Quelle phrase est juste ?`,
            ...choice(rng, `${y} est l’image de ${x}`, [
              { label: `${x} est l’image de ${y}`, why: 'L’image est le résultat, f(x).' },
              { label: `${y} est un antécédent de ${x}`, why: 'L’antécédent est le nombre de départ, x.' },
            ]),
            hint: 'f(nombre de départ) = image.',
            steps: [`f(${x}) = ${y} : on part de ${x} et on obtient ${y}.`, `**${y} est l’image de ${x}**.`],
            targetSeconds: 20,
          };
        },
      ),
    ],
  ),
);
