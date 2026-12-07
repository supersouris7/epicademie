import { choice, num, traps } from '../../build.ts';
import { dec, fmt, r, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { big, NAMES } from '../kit.ts';
import { tirer } from './algebreCm1.ts';
import type { Contexte } from './contexte.ts';
import { CONTENANCE, LONGUEUR, majuscule, MASSE, nomsUnite, paires, type Unite } from './mesuresCm1.ts';
import { associer, cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Longueurs, masses, contenances » au CM2, 5 niveaux (lot ma-cm2-n04). Programme du cycle 3 (17 avril 2025) :
 * au CM2 les connaissances sur ces grandeurs « se renforcent », surtout par les problèmes et des exercices courts,
 * avec des estimations (distance entre deux villes, volume d'eau d'une piscine). Pas de tableau de conversion :
 * on s'appuie sur les relations connues entre les unités.
 */

const p10 = (k: number) => 10 ** k;
/** Entier non multiple de 10 dans [min, max]. */
const sansZero = (rng: Rng, min: number, max: number) =>
  tirer(() => {
    const v = rng.int(min, max);
    return v % 10 === 0 ? null : v;
  });

// ——— Convertir ———

interface Grandeur {
  readonly unites: readonly Unite[];
  readonly problemes: readonly ((rng: Rng) => QuestionDraft)[];
}

const relation = (de: string, vers: string, k: number) => `1 ${de} = ${big(p10(k))} ${vers}`;

const convNiveau1 =
  (g: Grandeur) =>
  (rng: Rng): QuestionDraft => {
    const { de, vers, k } = rng.pick(paires(g.unites, 'bas', 3));
    const x = rng.int(11, 48);
    const res = x * p10(k);
    return {
      prompt: `Choisis le résultat : ${x} ${de.u} = … ${vers.u}`,
      ...choice(rng, `${big(res)} ${vers.u}`, [
        { label: `${big(res * 10)} ${vers.u}`, why: `Il y a un zéro de trop : ${relation(de.u, vers.u, k)}.` },
        { label: `${fmt(r(res, 10))} ${vers.u}`, why: `Il manque un zéro : ${relation(de.u, vers.u, k)}.` },
      ]),
      hint: `Cherche combien de ${vers.u} font 1 ${de.u}.`,
      steps: [
        `Cherche la relation : ${relation(de.u, vers.u, k)}.`,
        `Multiplie ${x} par ${big(p10(k))}.`,
        `Écris la réponse : **${big(res)} ${vers.u}**.`,
      ],
      targetSeconds: 20,
    };
  };

const convNiveau2 =
  (g: Grandeur) =>
  (rng: Rng): QuestionDraft => {
    const { de, vers, k } = rng.pick(paires(g.unites, 'bas', 3));
    const c = sansZero(rng, 101, 999);
    const x = dec(c, 2);
    const res = dec(c * p10(k), 2);
    const dire = (v: Rational) => `${fmt(v)} ${vers.u}`;
    return {
      prompt: `Choisis le résultat : ${fmt(x)} ${de.u} = … ${vers.u}`,
      ...choice(rng, dire(res), [
        { label: dire(dec(c * p10(k + 1), 2)), why: `La virgule est trop à droite : ${relation(de.u, vers.u, k)}.` },
        { label: dire(dec(c * p10(k - 1), 2)), why: `La virgule est trop à gauche : ${relation(de.u, vers.u, k)}.` },
        { label: dire(dec(c, 2 + k)), why: `Tu as divisé. L’unité ${vers.u} est plus petite : il en faut davantage.` },
      ]),
      hint: `Cherche combien de ${vers.u} font 1 ${de.u}.`,
      steps: [
        `Cherche la relation : ${relation(de.u, vers.u, k)}.`,
        `Multiplie ${fmt(x)} par ${big(p10(k))}.`,
        `Écris la réponse : **${dire(res)}**.`,
      ],
      targetSeconds: 30,
    };
  };

/** Petite unité vers grande unité : le résultat est décimal, jusqu'au millième. */
const convNiveau3 =
  (g: Grandeur) =>
  (rng: Rng): QuestionDraft => {
    const { de, vers, k } = rng.pick(paires(g.unites, 'haut', 3));
    const x = sansZero(rng, 3, 4999);
    const res = dec(x, k);
    return {
      prompt: `Complète : ${big(x)} ${de.u} = … ${vers.u}`,
      answer: num(res, vers.u),
      traps: traps(res, [
        [r(x * p10(k)), `Tu as multiplié. L’unité ${vers.u} est plus grande : il en faut moins.`],
        [dec(x, k + 1), `La virgule est trop à gauche : ${relation(vers.u, de.u, k)}.`],
        [dec(x, k - 1), `La virgule est trop à droite : ${relation(vers.u, de.u, k)}.`],
      ]),
      hint: `Cherche combien de ${de.u} font 1 ${vers.u}.`,
      steps: [
        `Cherche la relation : ${relation(vers.u, de.u, k)}.`,
        `Divise ${big(x)} par ${big(p10(k))}.`,
        `Écris la réponse : **${fmt(res)} ${vers.u}**.`,
      ],
      targetSeconds: 40,
    };
  };

/** Paires d'unités que l'on écrit ensemble dans la vie courante (sans décimètre ni décilitre). */
const courante = ({ de, vers, k }: { de: Unite; vers: Unite; k: number }) =>
  k >= 2 && ![de.u, vers.u].some((u) => u === 'dm' || u === 'dL');

/** Mesure écrite avec deux unités : « 3 km 45 m ». */
const convNiveau4 =
  (g: Grandeur) =>
  (rng: Rng): QuestionDraft => {
    const { de, vers, k } = rng.pick(paires(g.unites, 'bas', 3).filter(courante));
    const a = rng.int(2, 19);
    // Un reste plus petit que 10 (ou 100) : le zéro à intercaler est le piège.
    const b = rng.int(1, 9) * (k === 3 && rng.int(0, 1) === 0 ? 10 : 1);
    const f = p10(k);
    const total = a * f + b;
    const enGrand = rng.int(0, 1) === 0;
    const res = enGrand ? dec(total, k) : r(total);
    const cible = enGrand ? de.u : vers.u;
    const colle = Number(`${a}${b}`);
    return {
      prompt: `Complète : ${a} ${de.u} ${b} ${vers.u} = … ${cible}`,
      answer: num(res, cible),
      traps: traps(res, [
        [enGrand ? dec(colle, String(b).length) : r(colle), `Ne colle pas les nombres : ${relation(de.u, vers.u, k)}.`],
        [r(a + b), `Les unités sont différentes : n’additionne pas ${a} et ${b} directement.`],
      ]),
      hint: `Transforme d’abord ${a} ${de.u} en ${vers.u}.`,
      steps: [
        `Convertis : ${a} ${de.u} = ${big(a * f)} ${vers.u}.`,
        `Ajoute le reste : ${big(a * f)} + ${b} = ${big(total)} ${vers.u}.`,
        enGrand
          ? `Divise par ${big(f)} : on obtient **${fmt(res)} ${cible}**.`
          : `Écris la réponse : **${big(total)} ${cible}**.`,
      ],
      targetSeconds: 55,
    };
  };

const convNiveau5 =
  (g: Grandeur) =>
  (rng: Rng): QuestionDraft =>
    rng.pick(g.problemes)(rng);

// ——— Problèmes du niveau 5 ———

const pbLongueur: Grandeur['problemes'] = [
  (rng) => {
    const tours = rng.int(3, 9);
    const m = rng.pick([250, 350, 400, 450]);
    const res = dec(tours * m, 3);
    return {
      prompt: `${rng.pick(NAMES)} court ${tours} tours de ${m} m. Combien de kilomètres cela fait-il ?`,
      answer: num(res, 'km'),
      traps: traps(res, [
        [r(tours * m), 'Ce nombre est en mètres : convertis en kilomètres.'],
        [dec(tours * m, 2), '1 km = 1 000 m : divise par 1 000.'],
      ]),
      hint: 'Calcule d’abord la distance en mètres.',
      steps: [
        `Multiplie : ${tours} × ${m} = ${big(tours * m)} m.`,
        'Rappelle-toi : 1 km = 1 000 m.',
        `Divise par 1 000 : cela fait **${fmt(res)} km**.`,
      ],
      targetSeconds: 60,
    };
  },
  (rng) => {
    const metres = rng.int(31, 59);
    const n = rng.int(3, 6);
    const cm = rng.int(3, 9) * 5;
    const res = metres * 10 - n * cm;
    return {
      prompt: `Un ruban mesure ${fmt(dec(metres, 1))} m. On coupe ${n} morceaux de ${cm} cm. Combien de centimètres reste-t-il ?`,
      answer: num(res, 'cm'),
      traps: traps(r(res), [
        [metres * 10 - cm, `Il y a ${n} morceaux : enlève ${n} fois ${cm} cm.`],
        [metres * 10 + n * cm, 'On coupe le ruban : il en reste moins. Soustrais.'],
      ]),
      hint: 'Mets le ruban en centimètres.',
      steps: [
        `Convertis le ruban : ${fmt(dec(metres, 1))} m = ${metres * 10} cm.`,
        `Calcule les morceaux : ${n} × ${cm} = ${n * cm} cm.`,
        `Soustrais : ${metres * 10} − ${n * cm} = **${res} cm**.`,
      ],
      targetSeconds: 70,
    };
  },
  (rng) => {
    const km = rng.int(11, 39);
    const m = rng.int(3, 18) * 50;
    const total = km * 100 + m;
    const res = dec(total, 3);
    return {
      prompt: `Une randonnée a deux parties : ${fmt(dec(km, 1))} km, puis ${m} m. Combien de kilomètres en tout ?`,
      answer: num(res, 'km'),
      traps: traps(res, [
        [dec(km + m * 10, 1), 'Mets les deux longueurs dans la même unité avant d’additionner.'],
        [r(total), 'Ce nombre est en mètres : la question demande des kilomètres.'],
      ]),
      hint: 'Mets les deux longueurs en mètres.',
      steps: [
        `Convertis : ${fmt(dec(km, 1))} km = ${big(km * 100)} m.`,
        `Additionne : ${big(km * 100)} + ${m} = ${big(total)} m.`,
        `Reviens en kilomètres : **${fmt(res)} km**.`,
      ],
      targetSeconds: 70,
    };
  },
];

const pbMasse: Grandeur['problemes'] = [
  (rng) => {
    const n = rng.int(3, 12);
    const g = rng.pick([125, 150, 250, 350]);
    const res = dec(n * g, 3);
    return {
      prompt: `Un carton contient ${n} paquets de ${g} g. Combien de kilogrammes pèsent les paquets ?`,
      answer: num(res, 'kg'),
      traps: traps(res, [
        [r(n * g), 'Ce nombre est en grammes : convertis en kilogrammes.'],
        [dec(n * g, 2), '1 kg = 1 000 g : divise par 1 000.'],
      ]),
      hint: 'Calcule d’abord la masse en grammes.',
      steps: [
        `Multiplie : ${n} × ${g} = ${big(n * g)} g.`,
        'Rappelle-toi : 1 kg = 1 000 g.',
        `Divise par 1 000 : cela fait **${fmt(res)} kg**.`,
      ],
      targetSeconds: 60,
    };
  },
  (rng) => {
    const t = rng.int(15, 35);
    const kg = rng.int(2, 9) * 100;
    const res = t * 100 - kg;
    return {
      prompt: `Un camion peut porter ${fmt(dec(t, 1))} t. Il porte déjà ${kg} kg. Combien de kilogrammes peut-il encore prendre ?`,
      answer: num(res, 'kg'),
      traps: traps(r(res), [
        [t * 100 + kg, 'Il reste moins de place que la charge maximale : soustrais.'],
        [t * 100, `Le camion porte déjà ${kg} kg : enlève-les.`],
      ]),
      hint: 'Mets les deux masses en kilogrammes.',
      steps: [
        `Convertis : ${fmt(dec(t, 1))} t = ${big(t * 100)} kg.`,
        `Regarde la charge déjà posée : ${kg} kg.`,
        `Soustrais : ${big(t * 100)} − ${kg} = **${big(res)} kg**.`,
      ],
      targetSeconds: 60,
    };
  },
  (rng) => {
    const kg = rng.int(2, 6);
    const g = rng.pick([20, 25, 50, 100, 125, 200, 250]);
    const res = (kg * 1000) / g;
    return {
      prompt: `On partage ${kg} kg de farine en sachets de ${g} g. Combien de sachets remplit-on ?`,
      answer: num(res),
      traps: traps(r(res), [
        [r(kg * 100, g), '1 kg = 1 000 g, pas 100 g.'],
        [kg * 1000 - g, 'Partager en sachets, c’est diviser, pas soustraire.'],
      ]),
      hint: 'Mets la farine en grammes.',
      steps: [
        `Convertis : ${kg} kg = ${big(kg * 1000)} g.`,
        `Cherche combien de fois ${g} g entrent dedans.`,
        `Divise ${big(kg * 1000)} par ${g} : on remplit **${res}** sachets.`,
      ],
      targetSeconds: 70,
    };
  },
];

const pbContenance: Grandeur['problemes'] = [
  (rng) => {
    const n = rng.int(3, 12);
    const cl = rng.pick([15, 20, 25, 33, 75]);
    const res = dec(n * cl, 2);
    return {
      prompt: `On prépare ${n} verres de ${cl} cL de sirop à l’eau. Combien de litres faut-il ?`,
      answer: num(res, 'L'),
      traps: traps(res, [
        [r(n * cl), 'Ce nombre est en centilitres : convertis en litres.'],
        [dec(n * cl, 1), '1 L = 100 cL : divise par 100.'],
      ]),
      hint: 'Calcule d’abord en centilitres.',
      steps: [
        `Multiplie : ${n} × ${cl} = ${n * cl} cL.`,
        'Rappelle-toi : 1 L = 100 cL.',
        `Divise par 100 : il faut **${fmt(res)} L**.`,
      ],
      targetSeconds: 60,
    };
  },
  (rng) => {
    const l = rng.pick([3, 6, 9, 12, 15]);
    const cl = rng.pick([20, 25, 50, 75].filter((v) => (l * 100) % v === 0));
    const res = (l * 100) / cl;
    return {
      prompt: `Un bidon contient ${l} L de jus. On remplit des bouteilles de ${cl} cL. Combien de bouteilles remplit-on ?`,
      answer: num(res),
      traps: traps(r(res), [
        [r(l * 10, cl), '1 L = 100 cL, pas 10 cL.'],
        [l * 100 - cl, 'Remplir des bouteilles, c’est partager : divise.'],
      ]),
      hint: 'Mets le bidon en centilitres.',
      steps: [
        `Convertis : ${l} L = ${big(l * 100)} cL.`,
        `Cherche combien de fois ${cl} cL entrent dedans.`,
        `Divise ${big(l * 100)} par ${cl} : on remplit **${res}** bouteilles.`,
      ],
      targetSeconds: 70,
    };
  },
  (rng) => {
    const hl = rng.int(11, 49);
    const seaux = rng.int(3, 9);
    const litres = rng.pick([10, 12, 15]);
    const res = hl * 10 - seaux * litres;
    return {
      prompt: `Une réserve contient ${fmt(dec(hl, 1))} hL d’eau de pluie. On prend ${seaux} seaux de ${litres} L. Combien de litres reste-t-il ?`,
      answer: num(res, 'L'),
      traps: traps(r(res), [
        [hl * 10 - litres, `Il y a ${seaux} seaux : enlève ${seaux} fois ${litres} L.`],
        [hl * 10 + seaux * litres, 'On prend de l’eau : il en reste moins.'],
      ]),
      hint: 'Mets la réserve en litres.',
      steps: [
        `Convertis : ${fmt(dec(hl, 1))} hL = ${big(hl * 10)} L.`,
        `Calcule les seaux : ${seaux} × ${litres} = ${seaux * litres} L.`,
        `Soustrais : ${big(hl * 10)} − ${seaux * litres} = **${big(res)} L**.`,
      ],
      targetSeconds: 70,
    };
  },
];

const conversions = (unites: readonly Unite[], problemes: Grandeur['problemes']) => {
  const g: Grandeur = { unites, problemes };
  return parNiveau([convNiveau1(g), convNiveau2(g), convNiveau3(g), convNiveau4(g), convNiveau5(g)]);
};

// ——— Choisir l'unité adaptée ———

type Cle = 'longueur' | 'masse' | 'contenance';
const UNITES: Record<Cle, readonly Unite[]> = { longueur: LONGUEUR, masse: MASSE, contenance: CONTENANCE };
const NOMS: Record<string, readonly string[]> = {
  mm: ['millimètre', 'millimètres', 'millimetre', 'millimetres'],
  cm: ['centimètre', 'centimètres', 'centimetre', 'centimetres'],
  m: ['mètre', 'mètres', 'metre', 'metres'],
  km: ['kilomètre', 'kilomètres', 'kilometre', 'kilometres'],
  mg: ['milligramme', 'milligrammes'],
  g: ['gramme', 'grammes'],
  kg: ['kilogramme', 'kilogrammes', 'kilo', 'kilos'],
  t: ['tonne', 'tonnes'],
  mL: ['millilitre', 'millilitres'],
  cL: ['centilitre', 'centilitres'],
  L: ['litre', 'litres'],
  hL: ['hectolitre', 'hectolitres'],
};

/** Mesures à estimer : [grandeur, sujet, valeur, unité]. */
const OBJETS = (
  [
    ['longueur', 'l’épaisseur d’une carte bancaire', 1, 'mm'],
    ['longueur', 'la longueur d’un grain de riz', 7, 'mm'],
    ['longueur', 'la longueur d’une cuillère à soupe', 20, 'cm'],
    ['longueur', 'la largeur d’une main d’adulte', 8, 'cm'],
    ['longueur', 'la longueur d’une salle de classe', 8, 'm'],
    ['longueur', 'la longueur d’un grand bassin de piscine', 50, 'm'],
    ['longueur', 'la distance entre Paris et Marseille', 770, 'km'],
    ['longueur', 'la distance d’une longue randonnée d’une journée', 20, 'km'],
    ['masse', 'la masse d’un grain de sel', 1, 'mg'],
    ['masse', 'la masse d’une tablette de chocolat', 100, 'g'],
    ['masse', 'la masse d’une lettre dans son enveloppe', 20, 'g'],
    ['masse', 'la masse d’un chat adulte', 4, 'kg'],
    ['masse', 'la masse d’un gros sac de ciment', 25, 'kg'],
    ['masse', 'la masse d’un autobus', 12, 't'],
    ['masse', 'la masse d’une baleine bleue', 100, 't'],
    ['contenance', 'la contenance d’une seringue de sirop', 5, 'mL'],
    ['contenance', 'la contenance d’un tube de dentifrice', 75, 'mL'],
    ['contenance', 'la contenance d’un petit pot de yaourt à boire', 10, 'cL'],
    ['contenance', 'la contenance d’une brique de jus individuelle', 20, 'cL'],
    ['contenance', 'la contenance d’un arrosoir', 10, 'L'],
    ['contenance', 'la contenance d’un réservoir de voiture', 50, 'L'],
    ['contenance', 'la contenance d’une grande piscine hors-sol', 100, 'hL'],
    ['contenance', 'la contenance d’une grande cuve de ferme', 50, 'hL'],
  ] as const
).map(([cle, sujet, valeur, u]) => ({ cle, sujet, valeur, u }));
type Objet = (typeof OBJETS)[number];

const exposant = (cle: Cle, u: string) => UNITES[cle].find((x) => x.u === u)?.e ?? 0;
const trop = (o: Objet, w: string) => (exposant(o.cle, w) > exposant(o.cle, o.u) ? 'grand' : 'petit');
const pourquoi = (o: Objet, w: string) => `${o.valeur} ${w}, c’est beaucoup trop ${trop(o, w)} ici.`;
/** Unités dont l'écart avec la bonne est d'au moins un facteur 100 : aucune confusion possible. */
const eloignees = (o: Objet) => UNITES[o.cle].filter((w) => Math.abs(w.e - exposant(o.cle, o.u)) >= 2);
const phrase = (o: Objet) => `${majuscule(o.sujet)} est d’environ ${o.valeur} …`;
const IMAGINE = 'Imagine la mesure avec un objet que tu connais.';

const uniteNiveau1 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS.filter((x) => eloignees(x).length >= 2));
  return {
    prompt: `Choisis l’unité qui convient : ${phrase(o)}`,
    ...choice(
      rng,
      o.u,
      rng
        .shuffle([...eloignees(o)])
        .slice(0, 2)
        .map((w) => ({ label: w.u, why: pourquoi(o, w.u) })),
    ),
    hint: IMAGINE,
    steps: [
      `Imagine ${o.sujet}.`,
      'Essaie chaque unité avec le nombre.',
      `Garde la seule qui est possible : **${o.u}**.`,
    ],
    targetSeconds: 15,
  };
};

/** Quatre mesures complètes, qui ne diffèrent que par l'unité. */
const uniteNiveau2 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  const autres = UNITES[o.cle].filter((w) => w.u !== o.u && eloignees(o).includes(w));
  const complement = UNITES[o.cle].filter((w) => w.u !== o.u && !autres.includes(w));
  const faux = [...rng.shuffle([...autres]), ...rng.shuffle([...complement])].slice(0, 3);
  return {
    prompt: `Choisis la mesure la plus réaliste pour ${o.sujet}.`,
    ...choice(
      rng,
      `${o.valeur} ${o.u}`,
      faux.map((w) => ({ label: `${o.valeur} ${w.u}`, why: pourquoi(o, w.u) })),
    ),
    hint: IMAGINE,
    steps: [
      `Imagine ${o.sujet}.`,
      'Compare chaque proposition avec un objet connu.',
      `Garde la mesure réaliste : **${o.valeur} ${o.u}**.`,
    ],
    targetSeconds: 20,
  };
};

const uniteNiveau3 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  return {
    prompt: `Écris l’unité qui convient : ${phrase(o)}`,
    answer: { kind: 'text', accepted: nomsUnite(o.u, ...(NOMS[o.u] ?? [])) },
    hint: IMAGINE,
    steps: [`Imagine ${o.sujet}.`, 'Essaie des unités avec le nombre.', `Écris l’unité possible : **${o.u}**.`],
    targetSeconds: 25,
  };
};

const uniteNiveau4 = (rng: Rng): QuestionDraft => {
  const choisis: Objet[] = [];
  for (const o of rng.shuffle([...OBJETS])) {
    if (choisis.length < 5 && !choisis.some((c) => c.u === o.u)) choisis.push(o);
  }
  return {
    prompt: `Associe chaque mesure à son unité : ${choisis.map((o) => o.sujet.replace(/^.*? (d’une?|entre) /, '')).join(' ; ')}.`,
    answer: associer(
      rng,
      choisis.map((o) => [`${majuscule(o.sujet)} : environ ${o.valeur} …`, o.u] as const),
    ),
    hint: 'Commence par la mesure la plus facile à imaginer.',
    steps: [
      'Lis une mesure et imagine-la.',
      'Choisis l’unité qui donne un nombre possible.',
      `Relie ainsi : **${choisis.map((o) => `${o.valeur} ${o.u}`).join(' ; ')}**.`,
    ],
    targetSeconds: 60,
  };
};

/** Même mesure écrite dans une unité plus petite : il faut convertir avant de juger. */
const converties = OBJETS.flatMap((o) =>
  UNITES[o.cle].flatMap((w) => {
    const k = exposant(o.cle, o.u) - w.e;
    const valeur = o.valeur * p10(Math.max(k, 0));
    return k >= 1 && k <= 3 && valeur <= 100_000 ? [{ o, valeur, u: w.u }] : [];
  }),
);

const uniteNiveau5 = (rng: Rng): QuestionDraft =>
  tirer(() => {
    const quatre = rng.shuffle([...converties]).slice(0, 4);
    if (new Set(quatre.map((q) => q.o.sujet)).size !== 4) return null;
    const [faux, ...justes] = quatre;
    if (!faux) return null;
    const dire = (q: (typeof converties)[number], valeur: number) =>
      `${majuscule(q.o.sujet)} : environ ${big(valeur)} ${q.u}.`;
    // Cent fois trop petit ou trop grand : le nombre le plus long n'est pas toujours la phrase fausse.
    const reduit = faux.valeur % 100 === 0 && rng.int(0, 1) === 0;
    const affichee = reduit ? faux.valeur / 100 : faux.valeur * 100;
    const bonne = dire(faux, affichee);
    return {
      prompt: `${rng.pick(NAMES)} a converti des mesures. Choisis la phrase impossible.`,
      ...choice(
        rng,
        bonne,
        justes.map((j) => ({
          label: dire(j, j.valeur),
          why: `Possible : ${big(j.valeur)} ${j.u}, c’est ${j.o.valeur} ${j.o.u}.`,
        })),
      ),
      hint: 'Reviens à une unité plus grande avant de juger.',
      steps: [
        'Convertis chaque mesure dans une unité plus grande.',
        `Repère : ${big(affichee)} ${faux.u}, c’est ${fmt(reduit ? dec(faux.o.valeur, 2) : r(faux.o.valeur * 100))} ${faux.o.u}.`,
        `Garde la phrase impossible : **${bonne}**`,
      ],
      targetSeconds: 60,
    };
  });

/** Les quatre notions du chapitre « Longueurs, masses, contenances », avec les identifiants d'origine. */
export function mesuresCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('conversions-longueur'),
      'Convertir des longueurs',
      'Connaître les relations entre les unités de longueur',
      [
        'Retiens : 1 km = 1 000 m ; 1 m = 10 dm = 100 cm = 1 000 mm.',
        'Vers une unité plus petite, multiplie ; vers une plus grande, divise.',
        'Exemple : 3,5 m = 350 cm, car 1 m = 100 cm.',
      ],
      conversions(LONGUEUR, pbLongueur),
    ),
    N(
      id('conversions-masse'),
      'Convertir des masses',
      'Connaître les relations entre les unités de masse',
      [
        'Retiens : 1 t = 1 000 kg ; 1 kg = 1 000 g ; 1 g = 1 000 mg.',
        'Vers une unité plus petite, multiplie ; vers une plus grande, divise.',
        'Exemple : 45 g = 0,045 kg, car 1 kg = 1 000 g.',
      ],
      conversions(MASSE, pbMasse),
    ),
    N(
      id('conversions-contenance'),
      'Convertir des contenances',
      'Connaître les relations entre les unités de contenance',
      [
        'Retiens : 1 hL = 100 L ; 1 L = 10 dL = 100 cL = 1 000 mL.',
        'Vers une unité plus petite, multiplie ; vers une plus grande, divise.',
        'Exemple : 75 cL = 0,75 L, car 1 L = 100 cL.',
      ],
      conversions(CONTENANCE, pbContenance),
    ),
    N(
      id('unite-adaptee'),
      'Choisir l’unité adaptée',
      'Choisir une unité adaptée pour exprimer une longueur, une masse ou une contenance',
      [
        'Imagine l’objet, puis cherche l’unité qui donne un nombre possible.',
        'Repères : une porte mesure environ 2 m, une grande bouteille contient 1,5 L.',
        'Pour comparer, convertis dans la même unité.',
      ],
      parNiveau([uniteNiveau1, uniteNiveau2, uniteNiveau3, uniteNiveau4, uniteNiveau5]),
    ),
  ];
}
