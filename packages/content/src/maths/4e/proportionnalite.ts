import { choice, distinct, num, traps } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { Level, QuestionDraft } from '../../types.ts';
import { add, div, fmt, mul, r, sub } from '../../rational.ts';
import { bossOf, NAMES } from '../kit.ts';
import { S, C } from './commun.ts';
import { notion, SENS } from './n06.ts';

// ——— Proportionnalité ———

const quatriemeProportionnelle = notion(
  'm4-quatrieme-proportionnelle',
  'Quatrième proportionnelle',
  'Déterminer une quatrième proportionnelle',
  [
    'Quand le prix est **proportionnel** à la masse, le prix manquant s’appelle la **quatrième proportionnelle**.',
    '3 kg coûtent 7,50 € : 5 kg coûtent 7,50 × 5 ÷ 3 = 12,50 € (produit en croix ou retour à l’unité).',
  ],
  [SENS.quatriemeProportionnelle],
  (rng, level) => {
    if (level === 4) {
      // Changement d’unité : prix au kilo, achat en grammes.
      const u = r(rng.int(2, 60), 10);
      const g = rng.pick([100, 150, 200, 250, 300, 500, 750]);
      const yb = mul(u, r(g, 1000));
      return {
        prompt: `Des fraises coûtent ${fmt(u)} € le kilo. Combien coûtent ${g} g ?`,
        answer: num(yb, '€'),
        traps: traps(yb, [
          [mul(u, r(g)), 'Convertis d’abord les grammes en kilos (÷ 1 000).'],
          [mul(u, r(1000, g)), '1 000 g = 1 kg : divise, ne multiplie pas.'],
        ]),
        hint: 'Convertis d’abord les grammes en kilos.',
        steps: [
          `Convertis : ${g} g = ${fmt(r(g, 1000))} kg.`,
          `Multiplie par le prix au kilo : ${fmt(r(g, 1000))} × ${fmt(u)}.`,
          `Conclus : ${g} g coûtent **${fmt(yb)} €**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 5) {
      // Produit en croix avec une quantité décimale.
      const u = r(rng.int(5, 90), 10);
      const a = rng.int(2, 9);
      const ya = mul(u, r(a));
      const b = r(rng.int(15, 80), 10);
      const yb = mul(u, b);
      const what = rng.pick([
        ['des pommes', 'kg'],
        ['de l’essence', 'L'],
        ['du tissu', 'm'],
      ] as const);
      return {
        prompt: `Le prix ${what[0]} est proportionnel à la quantité. ${a} ${what[1]} coûtent ${fmt(ya)} €. Combien coûtent ${fmt(b)} ${what[1]} ?`,
        answer: num(yb, '€'),
        traps: traps(yb, [
          [div(mul(ya, r(a)), b), 'Attention à l’ordre : prix connu × nouvelle quantité ÷ ancienne quantité.'],
          [mul(ya, r(a)), 'Le prix connu ne se multiplie pas par lui-même.'],
        ]),
        hint: `Calcule d’abord le prix d’une unité : ${fmt(ya)} ÷ ${a}.`,
        steps: [
          `Calcule le prix d’une unité : ${fmt(ya)} ÷ ${a} = ${fmt(u)} €.`,
          `Multiplie par la nouvelle quantité : ${fmt(b)} × ${fmt(u)}.`,
          `Conclus : **${fmt(yb)} €**.`,
        ],
        targetSeconds: 50,
      };
    }
    const a = rng.int(2, 9);
    let b = rng.int(2, level === 1 ? 10 : 15);
    if (b === a) b++;
    // Niveau 1 : prix du kilo entier et petit ; niveaux 2-3 : décimales, prix plus grands.
    const u = level === 1 ? r(rng.int(2, 12)) : r(rng.int(5, level === 2 ? 30 : 40), rng.pick([1, 2, 4, 5, 10]));
    const ya = mul(u, r(a));
    const yb = mul(u, r(b));
    return {
      prompt: `Le prix est proportionnel à la masse. ${a} kg coûtent ${fmt(ya)} €. Combien coûtent ${b} kg ?`,
      answer: num(yb, '€'),
      traps: traps(yb, [
        [mul(ya, r(a, b)), 'Attention à l’ordre : prix × nouvelle masse ÷ ancienne masse.'],
        [r(a, b), 'On cherche un prix, pas le rapport des deux masses.'],
      ]),
      hint: `Calcule d’abord le prix d’un seul kilo : ${fmt(ya)} ÷ ${a}.`,
      steps: [
        `Calcule le prix d’un kg : ${fmt(ya)} ÷ ${a} = ${fmt(u)} €.`,
        `Multiplie par ${b} : ${b} × ${fmt(u)}.`,
        `Conclus : **${fmt(yb)} €**.`,
      ],
      targetSeconds: 40,
    };
  },
  { advice: 'calculatrice' },
);

const coefficientMultiplicateur = notion(
  'm4-coefficient-multiplicateur',
  'Augmentation, diminution en pourcentage',
  'Rendre compte d’une augmentation ou une diminution exprimée en pourcentages au moyen d’un coefficient multiplicateur',
  [
    'Augmenter de t % : multiplier par 1 + t/100 (le **coefficient multiplicateur**). Diminuer de t % : multiplier par 1 − t/100.',
    '+20 % → × 1,2 ; −20 % → × 0,8. Le coefficient part toujours de 100 %.',
  ],
  [SENS.coefficient],
  (rng, level) => {
    const up = rng.int(0, 1) === 1;
    if (level === 1) return coefN1(rng, up);
    if (level === 4) return coefN4(rng, up);
    if (level === 5) return coefN5(rng);
    return coefN23(rng, level, up);
  },
  { advice: 'calculatrice' },
);

/** Niveau 1 : le coefficient d’une variation de t %. */
function coefN1(rng: Rng, up: boolean): QuestionDraft {
  {
    const t = rng.pick([5, 10, 15, 20, 25, 30, 40, 50]);
    const k = r(100 + (up ? t : -t), 100);
    return {
      prompt: `${up ? 'Augmenter' : 'Diminuer'} de ${t} %, c’est multiplier par quel nombre ?`,
      answer: num(k),
      traps: traps(k, [
        [r(t, 100), `Il faut garder le prix de départ (100 %) ${up ? 'et ajouter' : 'et enlever'} ${t} %.`],
        [
          r(100 + (up ? -t : t), 100),
          up
            ? 'Une augmentation : le coefficient est plus grand que 1.'
            : 'Une diminution : le coefficient est plus petit que 1.',
        ],
      ]),
      hint: `100 % ${up ? '+' : '−'} ${t} % = ${100 + (up ? t : -t)} %.`,
      steps: [
        `Écris le pourcentage total : 100 % ${up ? '+' : '−'} ${t} % = ${100 + (up ? t : -t)} %.`,
        `Divise par 100 pour passer du pourcentage au nombre.`,
        `Conclus : le coefficient est **${fmt(k)}**.`,
      ],
      targetSeconds: 25,
    };
  }
}

/** Niveau 4 : retrouver le pourcentage de variation entre deux prix entiers. */
function coefN4(rng: Rng, up: boolean): QuestionDraft {
  {
    const t = rng.pick([5, 10, 20, 25, 50]);
    const p1 = rng.pick([80, 100, 120, 160, 200, 240, 250, 400].filter((p) => (p * t) % 100 === 0));
    const p2 = up ? p1 + (p1 * t) / 100 : p1 - (p1 * t) / 100;
    const rate = div(r(Math.abs(p2 - p1)), r(p1));
    return {
      prompt: `Un article passe de ${p1} € à ${p2} €. De quel pourcentage a-t-il ${up ? 'augmenté' : 'baissé'} ?`,
      answer: num(r(t), '%'),
      traps: traps(r(t), [
        [
          r(Math.abs(p2 - p1) * 100, p2),
          `Le pourcentage se rapporte au prix de départ (${p1} €), pas au nouveau prix.`,
        ],
        [r(100 - t), `Vérifie : ${up ? 'une augmentation' : 'une baisse'} de ${t} % sur ${p1} € donne bien ${p2} €.`],
      ]),
      hint: `Cherche la différence, puis divise par le prix de départ ${p1} €.`,
      steps: [
        `Calcule la différence : ${Math.abs(p2 - p1)} €.`,
        `Divise par le prix de départ : ${Math.abs(p2 - p1)} ÷ ${p1} = ${fmt(rate)}.`,
        `Convertis en pourcentage : **${t} %**.`,
      ],
      targetSeconds: 50,
    };
  }
}

/** Niveau 5 : retrouver le prix de départ connaissant le prix soldé et le pourcentage. */
function coefN5(rng: Rng): QuestionDraft {
  {
    const t = rng.pick([10, 20, 25, 50]);
    const p = rng.int(3, 40) * 10;
    const f = mul(r(p), r(100 - t, 100));
    return {
      prompt: `Après une baisse de ${t} %, un article coûte ${fmt(f)} €. Quel était son prix avant la baisse ?`,
      answer: num(r(p), '€'),
      traps: traps(r(p), [
        [mul(f, r(100 + t, 100)), 'Le pourcentage porte sur le prix de départ, pas sur le prix soldé.'],
        [add(f, r(t)), `On n’ajoute pas ${t} € au prix soldé : on retrouve les 100 % du prix de départ.`],
      ]),
      hint: `Écris une égalité : prix de départ × ${fmt(r(100 - t, 100))} = prix soldé.`,
      steps: [
        `Écris : prix de départ × ${fmt(r(100 - t, 100))} = ${fmt(f)} €.`,
        `Divise les deux côtés par ${fmt(r(100 - t, 100))}.`,
        `Conclus : le prix de départ était **${p} €**.`,
      ],
      targetSeconds: 60,
    };
  }
}

/** Niveaux 2-3 : appliquer le coefficient à un prix (entier puis décimal). */
function coefN23(rng: Rng, level: Level, up: boolean): QuestionDraft {
  const t = level === 2 ? rng.pick([5, 10, 15, 20, 25, 30, 40, 50]) : rng.int(2, 60);
  const k = r(100 + (up ? t : -t), 100);
  const price = level === 2 ? r(rng.int(2, 40) * 10) : r(rng.int(20, 400));
  const res = mul(price, k);
  return {
    prompt: `Un article à ${fmt(price)} € ${up ? 'augmente' : 'baisse'} de ${t} %. Quel est son nouveau prix ?`,
    answer: num(res, '€'),
    traps: traps(res, [
      [mul(price, r(100 + (up ? -t : t), 100)), up ? 'C’est une augmentation.' : 'C’est une baisse.'],
      [add(price, r(up ? t : -t)), `On ${up ? 'n’ajoute' : 'n’enlève'} pas ${t} €, mais ${t} %.`],
    ]),
    hint: `Multiplie ${fmt(price)} par ${fmt(k)}.`,
    steps: [
      `Écris le coefficient : 100 % ${up ? '+' : '−'} ${t} % → **${fmt(k)}**.`,
      `Multiplie le prix par le coefficient : ${fmt(price)} × ${fmt(k)}.`,
      `Conclus : le nouveau prix est **${fmt(res)} €**.`,
    ],
    targetSeconds: 40,
  };
}

const partage = notion(
  'm4-partage-proportionnel',
  'Partage proportionnel, ratio',
  'Résoudre des problèmes de partage proportionnel',
  [
    'Partager dans le **ratio** 1 : 2, c’est faire 3 parts égales : l’un reçoit 1 part, l’autre 2.',
    'Partager 60 € dans le ratio 1 : 2 → 3 parts de 20 € ; l’un reçoit 20 €, l’autre 40 €.',
  ],
  [SENS.partage],
  (rng, level) => {
    const [a, b] = distinct(rng, 2, () => rng.pick(NAMES));
    if (level === 5) {
      // Partage au prorata d’heures de travail.
      const S = rng.pick([10, 20, 25, 50]);
      const h1 = rng.int(1, S - 1);
      const h2 = S - h1;
      const part = rng.int(3, 12);
      const total = S * part;
      const share = h2 * part;
      return {
        prompt: `${a} a travaillé ${h1} h et ${b} a travaillé ${h2} h. Une prime de ${total} € est partagée au prorata de ces heures. Combien reçoit ${b} ?`,
        answer: num(r(share), '€'),
        traps: traps(r(share), [
          [r(h1 * part), `Ça, c’est la part de ${a}.`],
          [div(r(total), r(2)), 'Le partage n’est pas équitable : il suit les heures travaillées.'],
        ]),
        hint: `Le ratio des heures est ${h1} : ${h2}, soit ${S} parts au total.`,
        steps: [
          `Additionne les heures : ${h1} + ${h2} = ${S} parts.`,
          `Calcule une part : ${total} ÷ ${S} = ${part} €.`,
          `Multiplie par les ${h2} heure${h2 > 1 ? 's' : ''} de ${b} : ${h2} × ${part} = **${share} €**.`,
        ],
        targetSeconds: 50,
      };
    }
    if (level === 3) {
      // Trois parts.
      const p = rng.int(1, 4);
      const q = rng.int(p + 1, 5);
      let s = rng.int(1, 4);
      if (s === p || s === q) s = s === p ? p + 5 : s + 5;
      const part = rng.int(2, 12);
      const total = (p + q + s) * part;
      const c = rng.pick(NAMES.filter((n) => n !== a && n !== b));
      const share = q * part;
      return {
        prompt: `${a}, ${b} et ${c} se partagent ${total} € dans le ratio ${p} : ${q} : ${s}. Combien reçoit ${b} ?`,
        answer: num(r(share), '€'),
        traps: traps(r(share), [
          [r(p * part), `Ça, c’est la part de ${a}.`],
          [r(s * part), `Ça, c’est la part de ${c}.`],
          [div(r(total), r(3)), 'Le partage suit le ratio, pas trois parts égales.'],
        ]),
        hint: `Le ratio ${p} : ${q} : ${s} fait ${p + q + s} parts égales.`,
        steps: [
          `Additionne : ${p} + ${q} + ${s} = ${p + q + s} parts.`,
          `Calcule une part : ${total} ÷ ${p + q + s} = ${part} €.`,
          `Multiplie par ${q} : ${q} × ${part} = **${share} €**.`,
        ],
        targetSeconds: 50,
      };
    }
    if (level === 4) {
      // La différence entre les deux parts.
      const p = rng.int(1, 4);
      const q = rng.int(p + 1, 6);
      const part = rng.int(3, 20);
      const total = (p + q) * part;
      return {
        prompt: `${a} et ${b} se partagent ${total} € dans le ratio ${p} : ${q}. De combien la part de ${b} dépasse-t-elle celle de ${a} ?`,
        answer: num(r((q - p) * part), '€'),
        traps: traps(r((q - p) * part), [
          [r(q * part), `Ça, c’est toute la part de ${b}, pas la différence.`],
          [r(p * part), `Ça, c’est la part de ${a}.`],
        ]),
        hint: 'Calcule d’abord les deux parts, puis leur différence.',
        steps: [
          `Calcule une part : ${total} ÷ ${p + q} = ${part} €.`,
          `Calcule les deux parts : ${p} × ${part} = ${p * part} € et ${q} × ${part} = ${q * part} €.`,
          `Fais la différence : ${q * part} − ${p * part} = **${(q - p) * part} €**.`,
        ],
        targetSeconds: 50,
      };
    }
    const p = level === 1 ? 1 : rng.int(1, 4);
    const q = level === 1 ? rng.int(2, 4) : rng.int(p + 1, 6);
    const part = rng.int(3, level === 1 ? 10 : 20);
    const total = (p + q) * part;
    return {
      prompt: `${a} et ${b} se partagent ${total} € dans le ratio ${p} : ${q}. Combien reçoit ${b} ?`,
      answer: num(r(q * part), '€'),
      traps: traps(r(q * part), [
        [r(p * part), `Ça, c’est la part de ${a}.`],
        [div(r(total), r(2)), 'Le partage n’est pas équitable : il suit le ratio.'],
      ]),
      hint: `Le ratio ${p} : ${q} fait ${p + q} parts égales.`,
      steps: [
        `Additionne : ${p} + ${q} = ${p + q} parts.`,
        `Calcule une part : ${total} ÷ ${p + q} = ${part} €.`,
        `Multiplie par ${q} : ${q} × ${part} = **${q * part} €**.`,
      ],
      targetSeconds: 40,
    };
  },
);

const grandeursQuotients = notion(
  'm4-grandeurs-quotients',
  'Vitesse moyenne',
  'Utiliser des grandeurs quotients, avec ou sans unités',
  [
    'La **vitesse moyenne** = distance ÷ durée. 150 km en 2 h → 75 km/h.',
    'Distance = vitesse × durée ; durée = distance ÷ vitesse.',
  ],
  [SENS.vitesse],
  (rng, level) => {
    const v = rng.int(4, 13) * 10;
    if (level === 3) {
      // Distance parcourue à vitesse constante.
      const h = rng.pick([r(1, 2), r(1), r(3, 2), r(2), r(5, 2), r(3)]);
      const d = mul(r(v), h);
      return {
        prompt: `Une voiture roule à ${v} km/h pendant ${fmt(h)} h. Quelle distance parcourt-elle ?`,
        answer: num(d, 'km'),
        traps: traps(d, [
          [r(v), 'La distance se calcule avec la durée : multiplie, ne divise pas.'],
          [add(r(v), h), 'Additionner vitesse et durée n’a pas de sens ici : multiplie-les.'],
        ]),
        hint: 'Distance = vitesse × durée.',
        steps: [
          `Écris la formule : distance = ${v} × ${fmt(h)}.`,
          `Multiplie : ${v} × ${fmt(h)} = ${fmt(d)}.`,
          `Conclus : la voiture parcourt **${fmt(d)} km**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      // Durée du trajet en heures (peut être une demi-heure).
      const h = r(rng.int(1, 9), 2);
      const d = mul(r(v), h);
      return {
        prompt: `Une voiture parcourt ${fmt(d)} km à ${v} km/h. Combien de temps dure le trajet, en heures ?`,
        answer: num(h, 'h'),
        traps: traps(h, [
          [div(r(v), d), 'Durée = distance ÷ vitesse, pas l’inverse.'],
          [sub(d, r(v)), 'Soustraire vitesse et distance n’a pas de sens : divise.'],
        ]),
        hint: 'Durée = distance ÷ vitesse.',
        steps: [
          `Écris la formule : durée = ${fmt(d)} ÷ ${v}.`,
          `Divise : ${fmt(d)} ÷ ${v} = ${fmt(h)}.`,
          `Conclus : le trajet dure **${fmt(h)} h**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 5) {
      // Autres unités : mètres par minute.
      const t = rng.pick([2, 4, 5, 8, 10]);
      const v = rng.int(5, 30);
      const d = v * t;
      return {
        prompt: `${rng.pick(NAMES)} court ${d} m en ${t} min. Quelle est sa vitesse moyenne, en m/min ?`,
        answer: num(r(v), 'm/min'),
        traps: traps(r(v), [
          [add(r(d), r(t)), 'Vitesse = distance ÷ durée : divise, n’additionne pas.'],
          [div(r(t), r(d)), 'L’unité est m/min : la distance est au numérateur.'],
        ]),
        hint: 'Vitesse = distance ÷ durée, avec les unités de l’énoncé.',
        steps: [
          `Écris la formule : vitesse = ${d} ÷ ${t}.`,
          `Divise : ${d} ÷ ${t} = ${v}.`,
          `Conclus : **${v} m/min**.`,
        ],
        targetSeconds: 35,
      };
    }
    const h = level === 1 ? rng.int(2, 5) : rng.pick([r(1, 2), r(3, 2), r(5, 2), r(1, 4), r(3, 4)]);
    const hR = typeof h === 'number' ? r(h) : h;
    const d = mul(r(v), hR);
    const durText = typeof h === 'number' ? `${h} h` : `${fmt(hR)} h`;
    return {
      prompt: `Une voiture parcourt ${fmt(d)} km en ${durText}. Quelle est sa vitesse moyenne, en km/h ?`,
      answer: num(r(v), 'km/h'),
      traps: traps(r(v), [
        [mul(d, hR), 'Vitesse = distance **÷** durée.'],
        [add(r(v), hR), 'Ne mélange pas vitesse et durée : divise.'],
      ]),
      hint: 'Vitesse = distance ÷ durée (en heures).',
      steps: [
        `Écris la formule : vitesse = ${fmt(d)} ÷ ${fmt(hR)}.`,
        `Divise : ${fmt(d)} ÷ ${fmt(hR)} = ${v}.`,
        `Conclus : **${v} km/h**.`,
      ],
      targetSeconds: 30,
    };
  },
  { advice: 'calculatrice' },
);

export const proportionnalite = C(
  'm4-proportionnalite',
  'fonctions',
  'Proportionnalité et pourcentages',
  [quatriemeProportionnelle, coefficientMultiplicateur, partage, grandeursQuotients],
  bossOf(
    [
      S(
        'm4-boss-propor-trajet',
        'Problème : le trajet en vélo',
        'Utiliser des grandeurs quotients, avec ou sans unités',
        ['Durée = distance ÷ vitesse. 30 km à 20 km/h → 1,5 h = 1 h 30.'],
        (rng) => {
          const v = rng.pick([12, 15, 20]);
          const minutes = rng.pick([15, 30, 45, 90]);
          const d = (v * minutes) / 60;
          return {
            prompt: `${rng.pick(NAMES)} roule à ${v} km/h pour aller au collège, à ${fmt(r(Math.round(d * 100), 100))} km. Combien de minutes dure le trajet ?`,
            answer: num(minutes, 'min'),
            traps: traps(r(minutes), [
              [r(Math.round((d / v) * 100), 100), 'Ça, c’est en heures : convertis en minutes (× 60).'],
            ]),
            hint: 'Durée en heures = distance ÷ vitesse, puis × 60.',
            steps: [
              `${fmt(r(Math.round(d * 100), 100))} ÷ ${v} = ${fmt(r(minutes, 60))} h.`,
              `${fmt(r(minutes, 60))} × 60 = **${minutes} min**.`,
            ],
            targetSeconds: 60,
          };
        },
      ),
      S(
        'm4-boss-propor-hausse-baisse',
        'Problème : hausse puis baisse',
        'Rendre compte d’une augmentation ou une diminution exprimée en pourcentages au moyen d’un coefficient multiplicateur',
        ['+ 10 % puis − 10 % : × 1,1 × 0,9 = × 0,99. On ne revient pas au prix de départ !'],
        (rng) => {
          const t = rng.pick([10, 20, 50]);
          const p = rng.int(2, 10) * 100;
          const res = mul(mul(r(p), r(100 + t, 100)), r(100 - t, 100));
          return {
            prompt: `Un vélo à ${p} € augmente de ${t} %, puis le nouveau prix baisse de ${t} %. Quel est le prix final ?`,
            answer: num(res, '€'),
            traps: traps(res, [[r(p), 'La baisse porte sur le **nouveau** prix, plus grand.']]),
            hint: `Multiplie par ${fmt(r(100 + t, 100))}, puis par ${fmt(r(100 - t, 100))}.`,
            steps: [
              `${p} × ${fmt(r(100 + t, 100))} = ${fmt(mul(r(p), r(100 + t, 100)))} €.`,
              `× ${fmt(r(100 - t, 100))} = **${fmt(res)} €**.`,
            ],
            targetSeconds: 60,
          };
        },
        { advice: 'calculatrice' },
      ),
    ],
    [
      S(
        'm4-boss-propor-piege',
        'Piège : la moyenne des vitesses',
        'Utiliser des grandeurs quotients, avec ou sans unités',
        ['Vitesse moyenne = distance totale ÷ durée totale, pas la moyenne des vitesses.'],
        (rng) => {
          const d = 60;
          const v1 = 30;
          const v2 = rng.pick([60, 20]);
          const t = d / v1 + d / v2;
          const vm = r(2 * d * 10, Math.round(t * 10));
          return {
            prompt: `Un cycliste fait ${d} km à ${v1} km/h, puis revient (${d} km) à ${v2} km/h. Sa vitesse moyenne sur l’aller-retour est-elle ${(v1 + v2) / 2} km/h ?`,
            ...choice(rng, `Non : ${fmt(vm)} km/h`, [
              { label: `Oui : ${(v1 + v2) / 2} km/h`, why: 'Il passe plus de temps à la vitesse la plus lente.' },
            ]),
            hint: 'Calcule la durée totale et la distance totale.',
            steps: [
              `Durées : ${d / v1} h + ${fmt(r(d, v2))} h = ${fmt(r(Math.round(t * 10), 10))} h pour ${2 * d} km.`,
              `Vitesse moyenne : ${2 * d} ÷ ${fmt(r(Math.round(t * 10), 10))} = **${fmt(vm)} km/h**, donc non.`,
            ],
            targetSeconds: 60,
          };
        },
      ),
    ],
  ),
);
