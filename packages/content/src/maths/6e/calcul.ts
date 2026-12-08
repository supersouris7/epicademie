import { choice, num, traps } from '../../build.ts';
import { add, dec, fmt, mul, r, sub, toNumber } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import { big, bossOf, NAMES } from '../kit.ts';
import { S, C, cinqNiveaux, euros, exactDecimal, qcm } from './commun.ts';

/** Calculer avec les décimaux (lot ma-6e-n01) : 5 niveaux par notion. */

/** Entier entre `min` et `max` dont le dernier chiffre n’est pas 0. */
function nonRond(rng: Rng, min: number, max: number): number {
  const n = rng.int(min, max);
  return n % 10 === 0 ? n + 1 : n;
}

// ——— Additionner et soustraire ———

const addDecimaux = S(
  'm6-add-decimaux',
  'Additionner et soustraire des décimaux',
  'Additionner et soustraire des nombres décimaux',
  [
    'Aligne les virgules : unités sous unités, dixièmes sous dixièmes.',
    'Complète avec des zéros : 12,5 − 3,27 devient 12,50 − 3,27.',
  ],
  (rng, level) => {
    if (level === 1) {
      const [ia, ib, da, db] = [rng.int(1, 9), rng.int(1, 9), rng.int(5, 9), rng.int(5, 9)];
      const a = dec(ia * 10 + da, 1);
      const b = dec(ib * 10 + db, 1);
      const good = add(a, b);
      return {
        prompt: `Choisis le résultat de ${fmt(a)} + ${fmt(b)}.`,
        ...qcm(rng, 3, fmt(good), [
          [`${ia + ib},${da + db}`, `${da + db} dixièmes font 1 unité et ${da + db - 10} dixièmes.`],
          [fmt(sub(good, r(1))), 'N’oublie pas la retenue des dixièmes vers les unités.'],
        ]),
        hint: 'Additionne d’abord les dixièmes. Dix dixièmes font une unité.',
        steps: [
          `Additionne les dixièmes : ${da} + ${db} = ${da + db}.`,
          `Écris ${da + db - 10} dixièmes et retiens 1 unité.`,
          `Additionne les unités avec la retenue : **${fmt(good)}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (level === 2) {
      const a = nonRond(rng, 11, 199);
      const b = nonRond(rng, 101, 999);
      const good = add(dec(a, 1), dec(b, 2));
      return {
        prompt: `Choisis le résultat de ${fmt(dec(a, 1))} + ${fmt(dec(b, 2))}.`,
        ...qcm(rng, 4, fmt(good), [
          [fmt(dec(a + b, 2)), 'Aligne les virgules, pas le dernier chiffre.'],
          [fmt(add(good, r(1))), 'Vérifie les retenues.'],
          [fmt(add(good, r(-1))), 'N’oublie pas une retenue.'],
          [fmt(dec(a + b, 1)), 'Le 2e nombre a des centièmes : place-le correctement.'],
        ]),
        hint: 'Ajoute un zéro pour avoir deux chiffres après chaque virgule.',
        steps: [
          `Écris ${fmt(dec(a, 1))} avec un zéro de plus à la fin.`,
          'Aligne les virgules, puis additionne rang par rang.',
          `Lis le résultat : **${fmt(good)}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 3) {
      const a = exactDecimal(rng, 20, 99, rng.int(1, 2));
      const b = exactDecimal(rng, 1, 19, 2);
      const minus = rng.int(0, 1) === 1;
      const good = minus ? sub(a, b) : add(a, b);
      const sign = minus ? '−' : '+';
      return {
        prompt: `Calcule ${fmt(a)} ${sign} ${fmt(b)}.`,
        answer: num(good),
        traps: traps(good, [
          [minus ? add(a, b) : sub(a, b), 'Regarde bien le signe de l’opération.'],
          [add(good, r(1)), 'Vérifie les retenues, rang par rang.'],
        ]),
        hint: 'Pose l’opération en alignant les virgules.',
        steps: [
          `Dans ${fmt(a)} ${sign} ${fmt(b)}, aligne les virgules et complète avec des zéros.`,
          `${minus ? 'Soustrais' : 'Additionne'} rang par rang, en commençant à droite.`,
          `Écris le résultat : ${fmt(a)} ${sign} ${fmt(b)} = **${fmt(good)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    if (level === 4) {
      const total = rng.pick([10, 20, 50, 100]);
      const part = dec(nonRond(rng, 101, total * 100 - 101), 2);
      const good = sub(r(total), part);
      const hole = rng.int(0, 1) === 1;
      return {
        prompt: hole ? `Complète : ${fmt(part)} + … = ${total}` : `Calcule ${total} − ${fmt(part)}.`,
        answer: num(good),
        traps: traps(good, [
          [add(r(total), part), 'Le résultat doit être plus petit que le nombre de départ.'],
          [add(good, r(1)), 'N’oublie pas les retenues : vérifie avec une addition.'],
        ]),
        hint: `Écris ${total} avec deux zéros après la virgule.`,
        steps: [
          hole
            ? `Cherche ce qui manque : calcule ${total} − ${fmt(part)}.`
            : `Écris ${total} sous la forme ${total},00.`,
          `Soustrais ${fmt(part)} rang par rang, en commençant à droite.`,
          `Vérifie par une addition, puis écris **${fmt(good)}**.`,
        ],
        targetSeconds: 40,
      };
    }
    const ctx = rng.pick([
      {
        unit: '€',
        total: 20,
        text: (t: string, a: string, b: string) => `Lina a ${t} €. Elle achète un livre à ${a} € et un stylo à ${b} €.`,
        ask: 'Combien lui reste-t-il, en € ?',
      },
      {
        unit: 'm',
        total: 10,
        text: (t: string, a: string, b: string) => `Un ruban mesure ${t} m. On coupe ${a} m, puis ${b} m.`,
        ask: 'Quelle longueur reste-t-il, en m ?',
      },
      {
        unit: 'km',
        total: 15,
        text: (t: string, a: string, b: string) => `Une randonnée fait ${t} km. Noah marche ${a} km, puis ${b} km.`,
        ask: 'Quelle distance lui reste-t-il, en km ?',
      },
      {
        unit: 'L',
        total: 12,
        text: (t: string, a: string, b: string) => `Un bidon contient ${t} L d’eau. On en utilise ${a} L, puis ${b} L.`,
        ask: 'Combien d’eau reste-t-il, en L ?',
      },
    ]);
    const a = dec(nonRond(rng, 21, 69) * 10 + rng.pick([0, 5]), 2);
    const b = dec(nonRond(rng, 11, 29), 1);
    const good = sub(sub(r(ctx.total), a), b);
    const show = ctx.unit === '€' ? euros : fmt;
    return {
      prompt: `${ctx.text(String(ctx.total), show(a), show(b))} ${ctx.ask}`,
      answer: num(good, ctx.unit),
      traps: traps(good, [
        [add(a, b), 'Tu as trouvé ce qui est utilisé. On demande ce qui reste.'],
        [sub(r(ctx.total), a), 'Il faut enlever les deux quantités.'],
      ]),
      hint: 'Trouve d’abord tout ce qu’on enlève.',
      steps: [
        `Additionne ce qu’on enlève : ${show(a)} + ${show(b)} = ${show(add(a, b))}.`,
        `Soustrais ce total de ${ctx.total}.`,
        `Écris ce qui reste : **${show(good)} ${ctx.unit}**.`,
      ],
      targetSeconds: 60,
    };
  },
  { mental: true },
);

// ——— Multiplier et diviser par 10, 100, 1 000 ou par 0,1… ———

const rangs = (k: number) => `${String(k).length - 1} rang${k > 10 ? 's' : ''}`;

const fois10 = S(
  'm6-fois-10',
  'Multiplier et diviser par 10, 100, 1 000 ou par 0,1…',
  'Multiplier un nombre entier ou un nombre décimal par 0,1, par 0,01, et par 0,001',
  ['Avec × 10, chaque chiffre monte d’un rang ; avec ÷ 10, il descend.', 'Multiplier par 0,1, c’est diviser par 10.'],
  (rng, level) => {
    const x = dec(nonRond(rng, 12, 9999), rng.int(1, 2));
    const k = rng.pick([10, 100, 1000]);
    if (level <= 3) {
      const times = level === 1 || (level === 3 && rng.int(0, 1) === 1);
      const sign = times ? '×' : '÷';
      const good = times ? mul(x, r(k)) : mul(x, r(1, k));
      const inverse = times ? mul(x, r(1, k)) : mul(x, r(k));
      const sens = times ? 'Avec ×, le nombre devient plus grand.' : 'Avec ÷, le nombre devient plus petit.';
      const common = {
        hint: `Compte les zéros de ${big(k)} : c’est le nombre de rangs.`,
        steps: [
          `Compte les zéros de ${big(k)} : les chiffres changent de ${rangs(k)}.`,
          `Fais glisser les chiffres vers la ${times ? 'gauche' : 'droite'} : le nombre ${times ? 'grandit' : 'diminue'}.`,
          `Écris le résultat : **${fmt(good)}**.`,
        ],
        targetSeconds: 15,
      };
      if (level < 3) {
        return {
          prompt: `Choisis le résultat de ${fmt(x)} ${sign} ${big(k)}.`,
          ...qcm(rng, level === 1 ? 3 : 4, fmt(good), [
            [fmt(inverse), sens],
            [fmt(mul(good, r(1, 10))), `Il faut changer de ${rangs(k)} exactement.`],
            [fmt(mul(good, r(10))), `Il faut changer de ${rangs(k)} exactement.`],
          ]),
          ...common,
        };
      }
      return {
        prompt: `Calcule ${fmt(x)} ${sign} ${big(k)}.`,
        answer: num(good),
        traps: traps(good, [
          [inverse, sens],
          [mul(good, r(1, 10)), `Il faut changer de ${rangs(k)} exactement.`],
        ]),
        ...common,
      };
    }
    if (level === 4) {
      const f = r(1, k);
      const good = mul(x, f);
      return {
        prompt: `Calcule ${fmt(x)} × ${fmt(f)}.`,
        answer: num(good),
        traps: traps(good, [
          [mul(x, r(k)), `Multiplier par ${fmt(f)}, c’est diviser par ${big(k)}.`],
          [mul(good, r(10)), `Les chiffres doivent changer de ${rangs(k)}.`],
        ]),
        hint: `Pense à la fraction décimale qui vaut ${fmt(f)}.`,
        steps: [
          `Remplace « × ${fmt(f)} » par « ÷ ${big(k)} ».`,
          `Fais descendre les chiffres de ${rangs(k)}.`,
          `Écris le résultat : **${fmt(good)}**.`,
        ],
        targetSeconds: 20,
      };
    }
    if (rng.int(0, 2) === 0) {
      const f = r(1, k);
      const res = mul(x, f);
      return {
        prompt: `Complète avec 0,1 ; 0,01 ou 0,001 : ${fmt(x)} × … = ${fmt(res)}`,
        answer: num(f),
        traps: traps(f, [
          [k, 'Le résultat est plus petit : le facteur doit être inférieur à 1.'],
          [mul(f, r(10)), 'Compte de combien de rangs les chiffres ont changé.'],
        ]),
        hint: 'Regarde de combien de rangs chaque chiffre est descendu.',
        steps: [
          `Compare ${fmt(x)} et ${fmt(res)} : le nombre a diminué.`,
          `Compte les rangs : les chiffres sont descendus de ${rangs(k)}.`,
          `Choisis le facteur qui fait cela : **${fmt(f)}**.`,
        ],
        targetSeconds: 35,
      };
    }
    const n = rng.pick([100, 1000]);
    const ctx = rng.pick([
      {
        lot: 'feuilles identiques empilées mesurent',
        one: 'une feuille',
        unit: 'mm',
        min: 8,
        max: 15,
        places: 2,
        verb: 'Quelle est l’épaisseur d’',
      },
      {
        lot: 'trombones identiques pèsent',
        one: 'un trombone',
        unit: 'g',
        verb: 'Quelle est la masse d’',
        min: 3,
        max: 9,
        places: 1,
      },
      {
        lot: 'gouttes identiques font',
        one: 'une goutte',
        unit: 'mL',
        verb: 'Quel est le volume d’',
        min: 4,
        max: 9,
        places: 2,
      },
      {
        lot: 'perles identiques alignées mesurent',
        one: 'une perle',
        unit: 'cm',
        verb: 'Quelle est la longueur d’',
        min: 3,
        max: 15,
        places: 1,
      },
    ]);
    const one = dec(nonRond(rng, ctx.min, ctx.max), ctx.places);
    const total = mul(one, r(n));
    return {
      prompt: `${big(n)} ${ctx.lot} ${fmt(total)} ${ctx.unit}. ${ctx.verb}${ctx.one}, en ${ctx.unit} ?`,
      answer: num(one, ctx.unit),
      traps: traps(one, [
        [mul(total, r(n)), 'Un seul objet est plus petit que le lot : il faut diviser.'],
        [mul(one, r(10)), `Divise bien par ${big(n)}.`],
      ]),
      hint: 'Un seul objet, c’est le lot partagé en parts égales.',
      steps: [
        `Partage le total en ${big(n)} parts égales.`,
        `Calcule ${fmt(total)} ÷ ${big(n)} en descendant de ${rangs(n)}.`,
        `Écris la valeur pour un objet : **${fmt(one)} ${ctx.unit}**.`,
      ],
      targetSeconds: 45,
    };
  },
  { mental: true },
);

// ——— Multiplier deux décimaux ———

/** Paires dont le produit vaut 1 ou 10 : on les calcule en premier. */
const PAIRES = [
  [r(5, 2), r(4)],
  [r(1, 2), r(2)],
  [r(1, 4), r(4)],
  [r(5, 4), r(8)],
  [r(1, 5), r(5)],
  [r(5, 2), r(2, 5)],
] as const;

const produitDecimaux = S(
  'm6-produit-decimaux',
  'Multiplier deux décimaux',
  'Calculer le produit de deux nombres décimaux',
  [
    'Calcule avec des entiers, puis replace la virgule.',
    '25 × 13 = 325, et 2,5 × 1,3 est cent fois plus petit : 3,25.',
  ],
  (rng, level) => {
    if (level <= 2) {
      const p = nonRond(rng, 12, 38);
      let q = nonRond(rng, 12, 28);
      // Un produit terminé par 0 ferait mentir la règle « compte les chiffres après les virgules ».
      while ((p * q) % 10 === 0) q += 1;
      const [da, db] =
        level === 1
          ? [1, 1]
          : rng.pick([
              [2, 1],
              [1, 2],
              [2, 2],
            ] as const);
      const a = dec(p, da);
      const b = dec(q, db);
      const good = mul(a, b);
      const why = `Compte les chiffres après les virgules : il en faut ${da + db}.`;
      return {
        prompt: `On sait que ${p} × ${q} = ${big(p * q)}. Choisis le résultat de ${fmt(a)} × ${fmt(b)}.`,
        ...qcm(rng, level === 1 ? 3 : 4, fmt(good), [
          [fmt(mul(good, r(10))), why],
          [fmt(mul(good, r(1, 10))), why],
          [fmt(mul(good, r(100))), why],
        ]),
        hint: `Regarde par combien on a divisé ${p} et ${q}.`,
        steps: [
          `Observe : ${fmt(a)} = ${p} ÷ ${10 ** da} et ${fmt(b)} = ${q} ÷ ${10 ** db}.`,
          `Divise ${big(p * q)} par ${big(10 ** (da + db))}.`,
          `Écris le résultat : **${fmt(good)}**.`,
        ],
        targetSeconds: 30,
      };
    }
    if (level === 5) {
      const [u, v] = rng.pick(PAIRES);
      const c = exactDecimal(rng, 2, 29, 1);
      const first = mul(u, v);
      const good = mul(first, c);
      return {
        prompt: `Calcule astucieusement ${fmt(u)} × ${fmt(c)} × ${fmt(v)}.`,
        answer: num(good),
        traps: traps(good, [
          [mul(good, r(10)), 'Vérifie la virgule avec un ordre de grandeur.'],
          [mul(good, r(1, 10)), 'Vérifie la virgule avec un ordre de grandeur.'],
        ]),
        hint: 'Tu peux changer l’ordre des facteurs : cherche les deux qui vont bien ensemble.',
        steps: [
          `Regroupe d’abord ${fmt(u)} et ${fmt(v)} : leur produit vaut ${fmt(first)}.`,
          `Multiplie ensuite ${fmt(c)} par ${fmt(first)}.`,
          `Écris le résultat : **${fmt(good)}**.`,
        ],
        targetSeconds: 45,
      };
    }
    const small = level === 4;
    const p = small ? rng.int(2, 9) : nonRond(rng, 11, 99);
    const q = small ? rng.int(2, 9) : nonRond(rng, 11, 99);
    const [da, db] = small
      ? rng.pick([
          [1, 2],
          [2, 1],
          [1, 1],
        ] as const)
      : ([1, 1] as const);
    const a = dec(p, da);
    const b = dec(q, db);
    const good = mul(a, b);
    const places = da + db;
    return {
      prompt: `Calcule ${fmt(a)} × ${fmt(b)}.`,
      answer: num(good),
      traps: traps(good, [
        [mul(good, r(10)), `Il faut diviser ${big(p * q)} par ${big(10 ** places)}.`],
        [add(a, b), 'C’est une multiplication, pas une addition.'],
      ]),
      hint: 'Calcule sans les virgules, puis regarde par combien tu as multiplié chaque nombre.',
      steps: [
        `Calcule avec des entiers : ${p} × ${q} = ${big(p * q)}.`,
        `Divise par ${big(10 ** places)}, car ${fmt(a)} = ${p} ÷ ${10 ** da} et ${fmt(b)} = ${q} ÷ ${10 ** db}.`,
        `Écris le résultat, avec des zéros si besoin : **${fmt(good)}**.`,
      ],
      targetSeconds: 45,
    };
  },
  { mental: true },
);

// ——— Ordre de grandeur ———

const ordreGrandeur = S(
  'm6-ordre-grandeur',
  'Ordre de grandeur',
  'Contrôler les résultats à l’aide d’ordres de grandeur',
  [
    'Un **ordre de grandeur** se calcule avec des nombres arrondis, faciles.',
    'Ainsi 48,7 × 3,1 est proche de 50 × 3 = 150.',
  ],
  (rng, level) => {
    if (level === 5) {
      const unit = rng.int(2, 9);
      const price = sub(r(unit), dec(rng.pick([5, 10]), 2));
      const count = rng.int(4, 9);
      const exact = mul(price, r(count));
      const est = unit * count;
      const right = rng.int(0, 1) === 1;
      const claim = right ? exact : mul(exact, r(10));
      const what = rng.pick(['jeux de cartes', 'boîtes de feutres', 'livres de poche', 'paquets de graines']);
      const who = rng.pick(NAMES);
      const option = (ok: boolean, value: number) =>
        `${ok ? 'Plausible' : 'Erreur'} : on attend environ ${big(value)} €`;
      const good = option(right, est);
      return {
        prompt: `${who} calcule le prix de ${count} ${what} à ${euros(price)} € et trouve ${euros(claim)} €. Choisis le bon contrôle.`,
        ...qcm(rng, 4, good, [
          [option(!right, est), `Compare ${euros(claim)} € avec ${est} € : sont-ils proches ?`],
          [option(true, est * 10), `${count} fois environ ${unit} € ne font pas ${est * 10} €.`],
          [option(false, est * 10), `${count} fois environ ${unit} € ne font pas ${est * 10} €.`],
        ]),
        hint: 'Arrondis le prix à l’euro, puis multiplie.',
        steps: [
          `Arrondis le prix : ${euros(price)} € est proche de ${unit} €.`,
          `Calcule l’ordre de grandeur : ${count} × ${unit} = ${est}.`,
          `Compare avec ${euros(claim)} €, puis choisis : **${good}**.`,
        ],
        targetSeconds: 45,
      };
    }
    if (level === 1) {
      const a = exactDecimal(rng, 11, 89, 1);
      const b = exactDecimal(rng, 11, 89, 1);
      const ra = Math.round(toNumber(a) / 10) * 10;
      const rb = Math.round(toNumber(b) / 10) * 10;
      const est = ra + rb;
      return {
        prompt: `Choisis un ordre de grandeur de ${fmt(a)} + ${fmt(b)}.`,
        ...qcm(rng, 3, big(est), [
          [big(est * 10), 'Ce nombre est dix fois trop grand.'],
          [fmt(r(est, 10)), 'Ce nombre est dix fois trop petit.'],
        ]),
        hint: 'Arrondis chaque nombre à la dizaine.',
        steps: [
          `Arrondis à la dizaine : ${fmt(a)} donne ${ra}.`,
          `Arrondis aussi ${fmt(b)} : il donne ${rb}.`,
          `Additionne : ${ra} + ${rb} = **${est}**.`,
        ],
        targetSeconds: 20,
      };
    }
    // Chiffre des unités différent de 5 pour le facteur arrondi à l’unité : aucun doute sur l’arrondi.
    const a = exactDecimal(rng, 11, 99, 1);
    const b = dec(rng.int(2, 8) * 10 + rng.pick([1, 2, 3, 7, 8, 9]), 1);
    const ra = Math.round(toNumber(a) / 10) * 10;
    const rb = Math.round(toNumber(b));
    const est = ra * rb;
    const steps = [
      `Arrondis ${fmt(a)} à la dizaine : ${ra}.`,
      `Arrondis ${fmt(b)} à l’unité : ${rb}.`,
      `Multiplie : ${ra} × ${rb} = **${big(est)}**.`,
    ];
    if (level === 2) {
      return {
        prompt: `Choisis un ordre de grandeur de ${fmt(a)} × ${fmt(b)}.`,
        ...qcm(rng, 4, big(est), [
          [big(est * 10), 'Ce nombre est dix fois trop grand.'],
          [big(est / 10), 'Ce nombre est dix fois trop petit.'],
          [big(ra + rb), 'C’est une multiplication, pas une addition.'],
          [big(est * 100), 'Ce nombre est beaucoup trop grand.'],
        ]),
        hint: 'Remplace chaque nombre par un nombre rond proche.',
        steps,
        targetSeconds: 25,
      };
    }
    if (level === 3) {
      return {
        prompt: `Arrondis ${fmt(a)} à la dizaine et ${fmt(b)} à l’unité. Écris le produit de ces arrondis.`,
        answer: num(est),
        traps: traps(r(est), [
          [mul(a, b), 'C’est le calcul exact. On demande le produit des arrondis.'],
          [ra + rb, 'Il faut multiplier les arrondis, pas les additionner.'],
        ]),
        hint: 'Arrondis d’abord, calcule ensuite.',
        steps,
        targetSeconds: 30,
      };
    }
    let i = Math.round(toNumber(a) * 10);
    const j = Math.round(toNumber(b) * 10);
    while ((i * j) % 10 === 0) i += 1;
    const x = dec(i, 1);
    const good = mul(x, b);
    const close = Math.round(toNumber(x) / 10) * 10 * rb;
    return {
      prompt: `Les chiffres du résultat de ${fmt(x)} × ${fmt(b)} sont ${i * j}. Écris ce résultat avec la virgule bien placée.`,
      answer: num(good),
      traps: traps(good, [
        [mul(good, r(10)), 'Compare avec un ordre de grandeur : ton nombre est trop grand.'],
        [mul(good, r(1, 10)), 'Compare avec un ordre de grandeur : ton nombre est trop petit.'],
      ]),
      hint: 'Calcule un ordre de grandeur pour savoir où mettre la virgule.',
      steps: [
        `Arrondis les deux nombres, puis multiplie : tu trouves environ ${big(close)}.`,
        `Place la virgule dans ${i * j} pour obtenir un nombre proche de ${big(close)}.`,
        `Écris le résultat : **${fmt(good)}**.`,
      ],
      targetSeconds: 40,
    };
  },
  { mental: true },
);

// ——— Problèmes : multiplier des décimaux ———

const AU_PRIX = [
  { item: 'Les pommes coûtent', per: 'le kilo', unit: 'kg', min: 15, max: 39 },
  { item: 'Le tissu coûte', per: 'le mètre', unit: 'm', min: 45, max: 95 },
  { item: 'Le jus de pomme coûte', per: 'le litre', unit: 'L', min: 15, max: 35 },
  { item: 'Les cerises coûtent', per: 'le kilo', unit: 'kg', min: 45, max: 89 },
] as const;

const problemesMultiplication = S(
  'm6-problemes-multiplication',
  'Problèmes : multiplier des décimaux',
  'Résoudre des problèmes mettant en jeu des multiplications entre des nombres décimaux',
  [
    'Prix à payer = prix d’un kilo × nombre de kilos, même pour 2,5 kg.',
    'Aire d’un rectangle = longueur × largeur, aussi avec des décimaux.',
  ],
  (rng, level) => {
    const shop = rng.pick(AU_PRIX);
    // Prix au dixième d’euro et quantité au dixième : le total tombe au centime.
    const price = dec(nonRond(rng, shop.min, shop.max), 1);
    const qty = dec(level === 4 ? rng.int(2, 9) : nonRond(rng, 11, 45), 1);
    const total = mul(price, qty);
    const story = `${shop.item} ${euros(price)} € ${shop.per}.`;
    if (level === 1) {
      const area = rng.int(0, 1) === 1;
      const long = exactDecimal(rng, 3, 9, 1);
      const wide = exactDecimal(rng, 1, 2, 1);
      const [x, y] = area ? [fmt(long), fmt(wide)] : [euros(price), fmt(qty)];
      const good = `${x} × ${y}`;
      return {
        prompt: area
          ? `Un tapis rectangulaire mesure ${x} m sur ${y} m. Choisis le calcul de son aire.`
          : `${story} Choisis le calcul du prix de ${y} ${shop.unit}.`,
        ...qcm(rng, 3, good, [
          [
            `${x} + ${y}`,
            area ? 'On multiplie la longueur par la largeur.' : 'Ajouter des euros et une quantité n’a pas de sens.',
          ],
          [`${x} ÷ ${y}`, 'Une division sert à partager, pas à répéter un prix ou une longueur.'],
        ]),
        hint: area
          ? 'Pense à la formule de l’aire d’un rectangle.'
          : 'Demande-toi comment tu ferais avec une quantité entière.',
        steps: [
          area
            ? 'Rappelle-toi : aire = longueur × largeur.'
            : 'Imagine d’abord une quantité entière : on multiplie le prix.',
          'Garde la même opération avec des nombres décimaux.',
          `Choisis le calcul **${good}**.`,
        ],
        targetSeconds: 25,
      };
    }
    const common = {
      hint: 'Prix à payer = prix d’une unité × quantité.',
      steps: [
        'Repère le prix d’une unité et la quantité achetée.',
        `Multiplie : ${euros(price)} × ${fmt(qty)}.`,
        `Écris le prix : **${euros(total)} €**.`,
      ],
      targetSeconds: level === 2 ? 35 : 50,
    };
    if (level === 2) {
      return {
        prompt: `${story} Choisis le prix de ${fmt(qty)} ${shop.unit}.`,
        ...qcm(rng, 4, `${euros(total)} €`, [
          [`${euros(add(price, qty))} €`, 'On multiplie le prix par la quantité, on n’ajoute pas.'],
          [`${euros(mul(total, r(10)))} €`, 'Vérifie la virgule avec un ordre de grandeur.'],
          [`${euros(add(total, price))} €`, 'Tu as compté une unité de trop.'],
          [`${euros(sub(total, r(1, 2)))} €`, 'Refais le calcul rang par rang.'],
        ]),
        ...common,
      };
    }
    if (level <= 4) {
      return {
        prompt: `${story} Calcule le prix de ${fmt(qty)} ${shop.unit}, en euros.`,
        answer: num(total, '€'),
        traps: traps(total, [
          [add(price, qty), 'On multiplie le prix par la quantité, on n’ajoute pas.'],
          [mul(total, r(10)), 'Vérifie la virgule avec un ordre de grandeur.'],
        ]),
        ...common,
        ...(level === 4
          ? {
              steps: [
                `Remarque : tu prends moins de 1 ${shop.unit}, donc tu paies moins de ${euros(price)} €.`,
                `Multiplie quand même : ${euros(price)} × ${fmt(qty)}.`,
                `Écris le prix : **${euros(total)} €**.`,
              ],
            }
          : {}),
      };
    }
    const ctx = rng.pick([
      { what: 'La terrasse', cover: 'des dalles' },
      { what: 'Le mur', cover: 'de la peinture décorative' },
      { what: 'La chambre', cover: 'du parquet' },
      { what: 'Le potager', cover: 'une bâche' },
    ]);
    const long = exactDecimal(rng, 3, 8, 1);
    const wide = dec(rng.pick([15, 25, 35]), 1);
    const perM2 = r(rng.pick([4, 6, 8, 12, 20]));
    const area = mul(long, wide);
    const cost = mul(area, perM2);
    return {
      prompt: `${ctx.what} est un rectangle de ${fmt(long)} m sur ${fmt(wide)} m. On pose ${ctx.cover} à ${fmt(perM2)} € le m^2. Calcule le prix total, en euros.`,
      answer: num(cost, '€'),
      traps: traps(cost, [
        [area, 'Tu as trouvé l’aire. Il reste à calculer le prix.'],
        [mul(mul(add(long, wide), r(2)), perM2), 'Tu as utilisé le périmètre : il faut l’aire.'],
      ]),
      hint: 'Calcule d’abord l’aire du rectangle.',
      steps: [
        `Calcule l’aire : ${fmt(long)} × ${fmt(wide)} = ${fmt(area)} m^2.`,
        `Multiplie l’aire par le prix d’un m^2 : ${fmt(area)} × ${fmt(perM2)}.`,
        `Écris le prix total : **${euros(cost)} €**.`,
      ],
      targetSeconds: 70,
    };
  },
);

export const calcul = C(
  'm6-calcul',
  'nombres',
  'Calculer avec les décimaux',
  [addDecimaux, fois10, produitDecimaux, ordreGrandeur, problemesMultiplication].map(cinqNiveaux),
  bossOf(
    [
      S(
        'm6-boss-calcul-courses',
        'Problème : les courses',
        'Résoudre des problèmes mettant en jeu des multiplications entre des nombres décimaux',
        ['Calcule le prix de chaque article (prix × quantité), puis additionne, puis compare au budget.'],
        (rng) => {
          const who = rng.pick(NAMES);
          const p1 = exactDecimal(rng, 1, 5, 2);
          const q1 = rng.int(2, 4);
          const p2 = exactDecimal(rng, 2, 9, 1);
          const total = add(mul(p1, r(q1)), p2);
          const budget = r(Math.ceil(toNumber(total) / 5) * 5 + 5);
          const rest = sub(budget, total);
          return {
            prompt: `${who} a ${fmt(budget)} €. Il achète ${q1} cahiers à ${fmt(p1)} € et un stylo à ${fmt(p2)} €. Combien lui reste-t-il ?`,
            answer: num(rest, '€'),
            traps: traps(rest, [
              [sub(budget, add(p1, p2)), `Il y a ${q1} cahiers : multiplie d’abord ${fmt(p1)} par ${q1}.`],
              [total, 'Ça, c’est ce qu’il dépense. On demande ce qui **reste**.'],
            ]),
            hint: `Calcule d’abord le prix des ${q1} cahiers, puis la dépense totale.`,
            steps: [
              `Cahiers : ${q1} × ${fmt(p1)} = ${fmt(mul(p1, r(q1)))} €. Avec le stylo : ${fmt(total)} €.`,
              `Il reste ${fmt(budget)} − ${fmt(total)} = **${fmt(rest)} €**.`,
            ],
            targetSeconds: 60,
          };
        },
      ),
      S(
        'm6-boss-calcul-carrelage',
        'Problème : le carrelage',
        'Résoudre des problèmes mettant en jeu des multiplications entre des nombres décimaux',
        ['Aire d’un rectangle = longueur × largeur, puis prix total = aire × prix au m^2.'],
        (rng) => {
          const L = r(rng.int(3, 6));
          const l = exactDecimal(rng, 2, 4, 1);
          const price = r(rng.int(12, 30));
          const area = mul(L, l);
          const total = mul(area, price);
          return {
            prompt: `Une pièce rectangulaire mesure ${fmt(L)} m sur ${fmt(l)} m. Le carrelage coûte ${fmt(price)} € le m^2. Combien coûte le carrelage de la pièce ?`,
            answer: num(total, '€'),
            traps: traps(total, [
              [mul(price, mul(add(L, l), r(2))), 'Tu as utilisé le périmètre : le carrelage couvre une **aire**.'],
            ]),
            hint: 'Calcule d’abord l’aire de la pièce.',
            steps: [
              `Aire : ${fmt(L)} × ${fmt(l)} = ${fmt(area)} m^2.`,
              `Prix : ${fmt(area)} × ${fmt(price)} = **${fmt(total)} €**.`,
            ],
            targetSeconds: 60,
          };
        },
      ),
    ],
    [
      S(
        'm6-boss-calcul-piege',
        'Piège : multiplier rend-il toujours plus grand ?',
        'Comprendre le sens de la multiplication de deux nombres décimaux',
        ['Multiplier par un nombre plus petit que 1 rend **plus petit** : 8 × 0,5 = 4.'],
        (rng) => {
          const x = r(rng.int(12, 80));
          const f = dec(rng.int(1, 9), 1);
          const res = mul(x, f);
          return {
            prompt: `${fmt(x)} × ${fmt(f)} est-il plus grand ou plus petit que ${fmt(x)} ?`,
            ...choice(
              rng,
              'Plus petit',
              [
                {
                  label: 'Plus grand',
                  why: `Multiplier par ${fmt(f)}, qui est plus petit que 1, rend le nombre plus petit.`,
                },
              ],
              true,
            ),
            hint: `${fmt(f)} est-il plus grand ou plus petit que 1 ?`,
            steps: [
              `${fmt(f)} < 1 : on prend moins d’une fois ${fmt(x)}.`,
              `${fmt(x)} × ${fmt(f)} = ${fmt(res)} : c’est **plus petit**.`,
            ],
            targetSeconds: 15,
          };
        },
      ),
    ],
  ),
);
