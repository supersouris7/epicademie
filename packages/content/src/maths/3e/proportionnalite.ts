import { choice, num, traps } from '../../build.ts';
import { fmt, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Sens, SensType } from '../../types.ts';
import { bossOf, sgn } from '../kit.ts';
import { N2 } from './complements-outils.ts';
import { S, C } from './commun.ts';

/**
 * Lot ma-3e-n05 : les notions du chapitre m3-proportionnalite passent à 5 niveaux (identifiants
 * conservés, version 2). Les phrases de « sens » citent le programme du cycle 4 en vigueur pour le
 * brevet (BOEN n° 31 du 30 juillet 2020, version Éduscol), chapitre « Troisième ».
 */
const C4 = 'cycle4-2020';
const sens = (type: SensType, text: string, citation: string): Sens => ({ type, text, source: C4, citation });

/** Prix affiché avec au plus deux décimales. */
const eur = (v: number) => fmt(r(Math.round(v * 100), 100));

// ——— Proportionnalité et pourcentages ———

/** Niveau 1 : hausse simple (QCM). */
const evolL1 = (rng: Rng) => {
  const v0 = rng.pick([20, 40, 50, 80]);
  let t = rng.pick([10, 20, 25, 50]);
  if (v0 === 80 && t === 25) t = 20;
  const v1 = (v0 * (100 + t)) / 100;
  const ecart = r(Math.round((v1 - v0) * 100), 100);
  const tArrivee = Math.round(((v1 - v0) / v1) * 100);
  return {
    prompt: `Un prix passe de ${v0} € à ${eur(v1)} €. De quel pourcentage a-t-il augmenté ? Choisis.`,
    ...choice(rng, `${t} %`, [
      { label: `${fmt(ecart)} %`, why: `${fmt(ecart)}, c’est l’écart en euros : divise par ${v0} puis × 100.` },
      { label: `${tArrivee} %`, why: 'Le pourcentage se calcule sur le prix de départ, pas d’arrivée.' },
    ]),
    hint: '(prix d’arrivée − prix de départ) ÷ prix de départ × 100.',
    steps: [
      `Calcule l’écart : ${eur(v1)} − ${v0} = ${fmt(ecart)} €.`,
      `Divise par le départ : ${fmt(ecart)} ÷ ${v0} = ${fmt(r(t, 100))}.`,
      `Multiplie par 100. Conclus : **+${t} %**.`,
    ],
    targetSeconds: 40,
  };
};

/** Niveau 2 : baisse (QCM). */
const evolL2 = (rng: Rng) => {
  const v0 = rng.pick([40, 60, 80, 100]);
  const t = rng.pick([-50, -25, -20]);
  const v1 = (v0 * (100 + t)) / 100;
  const ecart = v1 - v0;
  const tArrivee = Math.round(((v1 - v0) / v1) * 100);
  return {
    prompt: `Un prix passe de ${v0} € à ${eur(v1)} €. De quel pourcentage a-t-il évolué ? Choisis.`,
    ...choice(rng, `${sgn(t)} %`, [
      { label: `${sgn(-t)} %`, why: 'Hausse ou baisse ? Le prix diminue.' },
      { label: `${sgn(ecart)} %`, why: `${sgn(ecart)}, c’est l’écart en euros, pas un pourcentage.` },
      { label: `${sgn(tArrivee)} %`, why: `On divise par le prix de départ (${v0} €), pas d’arrivée.` },
    ]),
    hint: 'Le prix de départ sert de référence : divise l’écart par ce prix.',
    steps: [
      `Calcule l’écart : ${eur(v1)} − ${v0} = ${sgn(ecart)} €.`,
      `Divise par ${v0} : ${sgn(ecart)} ÷ ${v0} = ${fmt(r(t, 100))}.`,
      `Multiplie par 100. Conclus : **${sgn(t)} %**.`,
    ],
    targetSeconds: 40,
  };
};

/** Niveaux 3-4 : taux avec le signe (saisie). */
const evolL34 = (rng: Rng, level: 3 | 4) => {
  // Niveau 3 : valeurs de départ simples ; 250 € et les décimales viennent au niveau 4.
  const v0 = rng.pick(level === 3 ? [20, 40, 50, 80, 200, 250] : [45, 60, 120, 250]);
  const t = rng.pick([-50, -25, -20, -10, 10, 20, 25, 50, 75]);
  const v1 = (v0 * (100 + t)) / 100;
  const ecart = r(Math.round((v1 - v0) * 100), 100);
  return {
    prompt:
      level === 3
        ? `Un prix passe de ${v0} € à ${eur(v1)} €. De quel pourcentage a-t-il évolué ? (négatif si baisse)`
        : `Un article coûtait ${v0} € et vaut ${eur(v1)} € aujourd’hui. De quel pourcentage son prix a-t-il évolué ? (négatif si baisse)`,
    answer: num(t, '%'),
    traps: traps(r(t), [
      [ecart, `${fmt(ecart)} €, c’est l’évolution en euros : divise par ${v0} puis × 100.`],
      [-t, 'Attention au sens : hausse ou baisse ?'],
    ]),
    hint: 'Écart ÷ prix de départ × 100, avec le signe.',
    steps: [
      `Calcule l’écart : ${eur(v1)} − ${v0} = ${fmt(ecart)} €.`,
      `Divise par le prix de départ : ${fmt(ecart)} ÷ ${v0} = ${fmt(r(t, 100))}.`,
      `Multiplie par 100. Conclus : **${sgn(t)} %**.`,
    ],
    targetSeconds: 45,
  };
};

/** Niveau 5 : deux évolutions composées (saisie). */
const evolL5 = (rng: Rng) => {
  const v0 = rng.pick([50, 80, 200, 250]);
  const t1 = rng.pick([10, 20]);
  const t2 = rng.pick([10, 20, -20]);
  const k = ((100 + t1) * (100 + t2)) / 10000;
  const tot = Math.round((k - 1) * 100);
  const v1 = v0 * k;
  return {
    prompt: `Le prix d’un article (${v0} €) évolue de ${sgn(t1)} %, puis de ${sgn(t2)} %. Quel est le pourcentage total d’évolution ?`,
    answer: num(tot, '%'),
    traps: traps(r(tot), [
      [t1 + t2, 'La deuxième évolution porte sur un prix déjà modifié.'],
      [r(Math.round((v1 - v0) * 100), 100), 'Un pourcentage ne se lit pas en euros.'],
    ]),
    hint: 'Multiplie les deux coefficients multiplicateurs.',
    steps: [
      `Calcule : ${fmt(r(100 + t1, 100))} × ${fmt(r(100 + t2, 100))} = ${fmt(r(Math.round(k * 100), 100))}.`,
      `Calcule le prix final : ${v0} € × ${fmt(r(Math.round(k * 100), 100))} = ${eur(v1)} €.`,
      `Conclus : l’évolution totale est **${sgn(tot)} %**.`,
    ],
    targetSeconds: 60,
  };
};

const evolution = N2(
  'm3-evolution',
  'Traduire une évolution en pourcentage',
  'Traduire une augmentation ou une diminution en pourcentages',
  [
    'Le **taux d’évolution** = (finale − initiale) ÷ initiale × 100. De 80 à 100 : +25 %.',
    'Une baisse donne un taux négatif.',
  ],
  sens(
    'usage',
    '−20 % sur un jean, +15 % sur ton épargne : le pourcentage dit de combien le prix bouge.',
    'Traduire une augmentation ou une diminution en pourcentages.',
  ),
  (rng, level) => {
    if (level === 1) return evolL1(rng);
    if (level === 2) return evolL2(rng);
    if (level === 3 || level === 4) return evolL34(rng, level);
    return evolL5(rng);
  },
  { advice: 'calculatrice' },
);

/** Niveau 1 : ratio 1 : 2 : 3, petites valeurs (QCM). */
const partL1 = (rng: Rng) => {
  const u = rng.pick([5, 10, 20]);
  const total = 6 * u;
  const k = rng.int(0, 2);
  const item = rng.pick([
    { q: 'de farine', u: 'g' },
    { q: 'de sucre', u: 'g' },
    { q: 'd’une cagnotte', u: '€' },
  ]);
  const parts = [1, 2, 3];
  const p = parts[k] ?? 0;
  return {
    prompt: `On partage ${total} ${item.u} ${item.q} selon le ratio 1 : 2 : 3. Combien vaut la part n°${k + 1} ? Choisis.`,
    ...choice(rng, `${p * u} ${item.u}`, [
      {
        label: `${(parts[(k + 1) % 3] ?? 0) * u} ${item.u}`,
        why: `Le ratio fait 6 parts : une part vaut ${total} ÷ 6 = ${u} ${item.u}.`,
      },
      { label: `${(parts[(k + 2) % 3] ?? 0) * u} ${item.u}`, why: 'Compte d’abord les parts : 1 + 2 + 3 = 6.' },
    ]),
    hint: 'Le ratio 1 : 2 : 3 fait 6 parts égales.',
    steps: [
      'Compte les parts : 1 + 2 + 3 = 6.',
      `Divise : ${total} ÷ 6 = ${u} ${item.u} par part.`,
      `Multiplie : part n°${k + 1} = ${p} × ${u}.`,
      `Conclus : **${p * u} ${item.u}**.`,
    ],
    targetSeconds: 35,
  };
};

/** Niveau 2 : ratio 2 : 3 : 5 (QCM). */
const partL2 = (rng: Rng) => {
  const u = rng.pick([5, 9, 10]);
  const total = 10 * u;
  const k = rng.int(0, 2);
  const parts = [2, 3, 5];
  const p = parts[k] ?? 0;
  const egal = Number.isInteger(total / 3) ? total / 3 : total / 2;
  return {
    prompt: `On partage ${total} g de farine selon le ratio 2 : 3 : 5. Combien vaut la part n°${k + 1} ? Choisis.`,
    ...choice(rng, `${p * u} g`, [
      { label: `${(parts[(k + 1) % 3] ?? 0) * u} g`, why: 'Les parts suivent le ratio, pas un partage égal.' },
      { label: `${(parts[(k + 2) % 3] ?? 0) * u} g`, why: 'Compte les parts : 2 + 3 + 5 = 10.' },
      { label: `${egal} g`, why: 'Un partage égal donnerait des parts identiques : ce n’est pas le ratio.' },
    ]),
    hint: '2 + 3 + 5 = 10 parts. Une part vaut total ÷ 10.',
    steps: [
      'Compte : 2 + 3 + 5 = 10 parts.',
      `Divise : ${total} ÷ 10 = ${u} g par part.`,
      `Multiplie : ${p} × ${u} = ${p * u}.`,
      `Conclus : **${p * u} g**.`,
    ],
    targetSeconds: 40,
  };
};

/** Niveau 3 : trois parts en grammes (saisie). */
const partL3 = (rng: Rng) => {
  const parts = [rng.int(1, 4), rng.int(1, 4), rng.int(1, 5)];
  const total = parts.reduce((x, y) => x + y, 0);
  const unitPart = rng.int(5, 40);
  const k = rng.int(0, 2);
  const p = (parts[k] ?? 0) * unitPart;
  return {
    prompt: `On partage ${total * unitPart} g de farine en trois parts selon le ratio ${parts.join(' : ')}. Combien pèse la part n°${k + 1} ?`,
    answer: num(p, 'g'),
    traps: traps(r(p), [
      [r(total * unitPart, 3), 'Les parts ne sont pas égales : elles suivent le ratio.'],
      [unitPart, 'Ce n’est qu’une seule part du ratio.'],
    ]),
    hint: `Le ratio fait ${total} parts égales en tout.`,
    steps: [
      `Compte les parts : ${parts.join(' + ')} = ${total}.`,
      `Divise : ${total * unitPart} ÷ ${total} = ${unitPart} g par part.`,
      `Multiplie : ${parts[k] ?? 0} × ${unitPart} = **${p} g**.`,
    ],
    targetSeconds: 40,
  };
};

/** Niveau 4 : trois parts en euros, grandes valeurs (saisie). */
const partL4 = (rng: Rng) => {
  const parts = [rng.int(1, 6), rng.int(1, 6), rng.int(1, 6)];
  const total = parts.reduce((x, y) => x + y, 0);
  const u = rng.pick([10, 20, 30, 40, 50, 60]);
  const k = rng.int(0, 2);
  const p = (parts[k] ?? 0) * u;
  return {
    prompt: `On partage ${total * u} € selon le ratio ${parts.join(' : ')}. Quelle somme reçoit la part n°${k + 1} ?`,
    answer: num(p, '€'),
    traps: traps(r(p), [
      [r(total * u, 3), 'Partage égal ? Non : le ratio donne des parts inégales.'],
      [r(total * u, 2), 'Il y a trois parts, pas deux.'],
    ]),
    hint: 'Somme du ratio = parts totales ; une part = total ÷ somme.',
    steps: [
      `Compte les parts : ${parts.join(' + ')} = ${total}.`,
      `Divise : ${total * u} ÷ ${total} = ${u} € par part.`,
      `Multiplie : ${parts[k] ?? 0} × ${u} = **${p} €**.`,
    ],
    targetSeconds: 50,
  };
};

/** Niveau 5 : cagnotte entre trois associations (saisie). */
const partL5 = (rng: Rng) => {
  const u = rng.pick([10, 15, 20, 25, 30, 35, 40]);
  const total = 10 * u;
  return {
    prompt: `Une cagnotte de ${total} € est partagée entre trois associations selon le ratio 2 : 3 : 5. Combien reçoit l’association la mieux lotie ?`,
    answer: num(5 * u, '€'),
    traps: traps(r(5 * u), [
      [3 * u, 'C’est la part du milieu.'],
      [r(total, 3), 'Partage égal ? Non, le ratio 2 : 3 : 5.'],
    ]),
    hint: 'La plus grosse part, c’est 5 parts sur 10.',
    steps: [
      'Compte : 2 + 3 + 5 = 10 parts.',
      `Divise : ${total} ÷ 10 = ${u} € par part.`,
      `Multiplie : 5 × ${u} = **${5 * u} €**.`,
    ],
    targetSeconds: 50,
  };
};

const partageRatio = N2(
  'm3-partage-ratio',
  'Partager selon un ratio',
  'Partager une masse en trois parts selon un certain ratio (automatisme)',
  ['Un **ratio** 2 : 3 : 5 partage en 2 + 3 + 5 = 10 parts égales.', 'La valeur d’une part = total ÷ somme du ratio.'],
  sens(
    'usage',
    'Un gâteau, une cagnotte, une recette : partager en parts inégales, c’est donner un ratio.',
    'Partager une masse en trois parts selon un certain ratio.',
  ),
  (rng, level) => {
    if (level === 1) return partL1(rng);
    if (level === 2) return partL2(rng);
    if (level === 3) return partL3(rng);
    if (level === 4) return partL4(rng);
    return partL5(rng);
  },
);

const lineaireProportionnalite = N2(
  'm3-lineaire-proportionnalite',
  'Proportionnalité et fonction linéaire',
  'Relier fonctions linéaires et proportionnalité',
  [
    'Toute situation de **proportionnalité** se traduit par une fonction **linéaire** f(x) = kx.',
    'Sa droite passe par l’origine : f(0) = 0.',
  ],
  sens(
    'usage',
    'Dès que tout est proportionnel (prix au kilo, distance à vélo), la fonction est linéaire.',
    'Relier fonctions linéaires et proportionnalité.',
  ),
  (rng, level) => {
    if (level === 1) {
      const price = r(rng.int(12, 40), 10);
      return {
        prompt: `L’essence coûte ${fmt(price)} € le litre. Quelle fonction donne le prix f(x) pour x litres ? Choisis.`,
        ...choice(rng, `f(x) = ${fmt(price)}x`, [
          { label: `f(x) = x + ${fmt(price)}`, why: 'Le prix est proportionnel aux litres : on multiplie.' },
          {
            label: `f(x) = x ÷ ${fmt(price)}`,
            why: `Chaque litre coûte ${fmt(price)} € : on multiplie, on ne divise pas.`,
          },
        ]),
        hint: 'Prix total = prix d’un litre × nombre de litres.',
        steps: [
          `Repère le prix d’un litre : ${fmt(price)} €.`,
          `Multiplie par x : f(x) = ${fmt(price)} × x.`,
          `Conclus : **f(x) = ${fmt(price)}x**.`,
        ],
        targetSeconds: 25,
      };
    }
    if (level === 2) {
      const abo = rng.pick([5, 10, 15, 20]);
      const p = r(rng.int(5, 50), 100);
      return {
        prompt: `Un forfait téléphone : ${abo} € d’abonnement plus ${fmt(p)} € par minute. Quelle fonction donne le prix f(x) pour x minutes ? Choisis.`,
        ...choice(rng, `f(x) = ${fmt(p)}x + ${abo}`, [
          {
            label: `f(x) = ${fmt(p)}x`,
            why: `Il manque l’abonnement de ${abo} € : la fonction est affine, pas linéaire.`,
          },
          { label: `f(x) = ${abo}x`, why: `${abo} €, c’est le forfait fixe, pas le prix d’une minute.` },
          { label: `f(x) = x + ${fmt(p)}`, why: `Le prix d’une minute est ${fmt(p)} €, pas 1 €.` },
        ]),
        hint: 'Prix = prix par minute × minutes + abonnement.',
        steps: [
          `Repère le prix par minute : ${fmt(p)} €.`,
          `Repère l’abonnement : ${abo} €.`,
          `Additionne : f(x) = ${fmt(p)}x + ${abo}.`,
          `Conclus : **f(x) = ${fmt(p)}x + ${abo}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 3) {
      const a = rng.pick([2, 3, 4, 5, 6, 7]);
      return {
        prompt: `Ce tableau de valeurs est celui d’une fonction linéaire f. Donne f(8).`,
        figure: {
          kind: 'table',
          header: true,
          rows: [
            ['x', '0', '1', '2', '3'],
            ['f(x)', '0', String(a), String(2 * a), String(3 * a)],
          ],
        },
        answer: num(8 * a),
        traps: traps(r(8 * a), [
          [a, `a = ${a}, c’est f(1).`],
          [8, '8, c’est la valeur de x demandée.'],
        ]),
        hint: 'Trouve le coefficient dans le tableau, puis multiplie par 8.',
        steps: [
          `Lis la ligne f(x) : 0, ${a}, ${2 * a}, ${3 * a}.`,
          `Divise : f(1) ÷ 1 = ${a}, le coefficient est ${a}.`,
          `Multiplie : ${a} × 8 = **${8 * a}**.`,
        ],
        targetSeconds: 40,
      };
    }
    if (level === 4) {
      const k = rng.int(2, 7);
      return {
        prompt: `Le graphique de f est une droite passant par l’origine et par (3 ; ${3 * k}). f est linéaire. Donne f(7).`,
        figure: {
          kind: 'chart',
          xLabel: 'x',
          yLabel: 'f(x)',
          points: [0, 1, 2, 3, 4].map((i) => ({ x: i, y: k * i })),
          line: true,
        },
        answer: num(7 * k),
        traps: traps(r(7 * k), [
          [3 * k, 'C’est f(3), lu sur le graphique.'],
          [k, 'k, c’est f(1), la pente.'],
        ]),
        hint: `La pente se lit sur le point (3 ; ${3 * k}).`,
        steps: [
          `Divise : ${3 * k} ÷ 3 = ${k}, le coefficient est ${k}.`,
          `Multiplie : ${k} × 7 = ${7 * k}.`,
          `Conclus : f(7) = **${7 * k}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const echelle = rng.pick([
      { cm: 5, km: 3 },
      { cm: 4, km: 2 },
      { cm: 10, km: 6 },
      { cm: 10, km: 4 },
    ]);
    const x2 = rng.pick([12, 15, 20]);
    const d = (echelle.km / echelle.cm) * x2;
    const dr = r(Math.round(d * 10), 10);
    return {
      prompt: `Sur une carte, ${echelle.cm} cm représentent ${echelle.km} km (proportionnalité). La distance réelle d(x) pour x cm est linéaire. Donne d(${x2}) en km.`,
      answer: num(dr, 'km'),
      traps: traps(dr, [
        [
          echelle.cm * echelle.km,
          `${echelle.cm} cm = ${echelle.km} km : 1 cm vaut ${fmt(r(echelle.km, echelle.cm))} km, on divise.`,
        ],
        [x2, `${x2}, c’est la mesure sur la carte, en cm.`],
      ]),
      hint: 'Calcule la distance réelle de 1 cm, puis multiplie par le nombre de cm.',
      steps: [
        `Divise : ${echelle.km} km ÷ ${echelle.cm} cm = ${fmt(r(echelle.km, echelle.cm))} km par cm.`,
        `Multiplie : ${fmt(r(echelle.km, echelle.cm))} × ${x2} = ${fmt(dr)} km.`,
        `Conclus : d(${x2}) = **${fmt(dr)} km**.`,
      ],
      targetSeconds: 50,
    };
  },
);

export const proportionnalite = C(
  'm3-proportionnalite',
  'fonctions',
  'Pourcentages et ratios',
  [evolution, partageRatio, lineaireProportionnalite],
  bossOf(
    [
      S(
        'm3-boss-propor-population',
        'Problème : la population',
        'Traduire une augmentation ou une diminution en pourcentages',
        ['+10 % deux années de suite : × 1,1 × 1,1 = × 1,21, soit +21 % (pas +20 %).'],
        (rng) => {
          const t = rng.pick([10, 20]);
          const k = (100 + t) / 100;
          const tot = Math.round((k * k - 1) * 100);
          return {
            prompt: `Une ville gagne ${t} % d’habitants par an, deux années de suite. De quel pourcentage a-t-elle augmenté en deux ans ?`,
            answer: num(tot, '%'),
            traps: traps(r(tot), [
              [
                2 * t,
                `La 2e hausse s’applique à une population déjà augmentée : × ${fmt(r(100 + t, 100))} × ${fmt(r(100 + t, 100))}.`,
              ],
            ]),
            hint: `Multiplie par ${fmt(r(100 + t, 100))} deux fois.`,
            steps: [
              `${fmt(r(100 + t, 100))} × ${fmt(r(100 + t, 100))} = ${fmt(r(Math.round(k * k * 100), 100))}.`,
              `Hausse de **${tot} %**.`,
            ],
            targetSeconds: 50,
          };
        },
        { advice: 'calculatrice' },
      ),
      S(
        'm3-boss-propor-heritage',
        'Problème : le partage selon l’âge',
        'Partager une somme entre deux personnes âgées de 20 et 30 ans proportionnellement à leur âge (automatisme)',
        ['Partager proportionnellement à 20 et 30 ans : ratio 20 : 30 = 2 : 3, donc 5 parts.'],
        (rng) => {
          const a = rng.int(8, 14);
          const b = rng.int(a + 1, 18);
          const unitPart = rng.int(2, 10) * 5;
          const total = (a + b) * unitPart;
          return {
            prompt: `Deux frères de ${a} et ${b} ans se partagent ${total} € proportionnellement à leur âge. Combien reçoit l’aîné ?`,
            answer: num(b * unitPart, '€'),
            traps: traps(r(b * unitPart), [
              [r(total, 2), 'Le partage suit les âges, il n’est pas équitable.'],
              [a * unitPart, 'Ça, c’est la part du plus jeune.'],
            ]),
            hint: `${a} + ${b} = ${a + b} parts.`,
            steps: [
              `Une part : ${total} ÷ ${a + b} = ${unitPart} €.`,
              `L’aîné : ${b} × ${unitPart} = **${b * unitPart} €**.`,
            ],
            targetSeconds: 50,
          };
        },
      ),
    ],
    [
      S(
        'm3-boss-propor-piege',
        'Piège : −50 % puis +50 %',
        'Traduire une augmentation ou une diminution en pourcentages',
        ['−50 % puis +50 % : × 0,5 × 1,5 = × 0,75. On a perdu 25 % !'],
        (rng) => {
          const p = rng.int(2, 10) * 40;
          return {
            prompt: `Une action vaut ${p} €. Elle perd 50 %, puis regagne 50 %. Combien vaut-elle ?`,
            answer: num((p * 3) / 4, '€'),
            traps: traps(r((p * 3) / 4), [[p, 'Les 50 % de hausse portent sur la valeur déjà divisée par deux.']]),
            hint: 'Calcule étape par étape.',
            steps: [`−50 % : ${p / 2} €. +50 % de ${p / 2} : + ${p / 4} €.`, `Valeur finale : **${(p * 3) / 4} €**.`],
            targetSeconds: 35,
          };
        },
      ),
    ],
  ),
);
