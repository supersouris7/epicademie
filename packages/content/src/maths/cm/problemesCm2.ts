import { choice, distinct, num, traps } from '../../build.ts';
import { dec, fmt, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { big, NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Résoudre des problèmes » au CM2, 5 niveaux (lot ma-cm2-n03). Programme du cycle 3 (17 avril 2025) :
 * problèmes additifs en une ou plusieurs étapes, comparaison multiplicative, problèmes mixtes en plusieurs étapes,
 * dénombrement, optimisation. Nombres entiers (≤ 999 999 999), décimaux au millième, fractions.
 */

const voyelle = (m: string) => /^[AEIOUYÉÈÊaeiouyéèêœ]/.test(m);
/** « de images » → « d’images ». */
const de = (m = '') => (voyelle(m) ? `d’${m}` : `de ${m}`);
/** « que Alex » → « qu’Alex ». */
const que = (m = '') => (voyelle(m) ? `qu’${m}` : `que ${m}`);
const noms = (rng: Rng, n: number) => distinct(rng, n, () => rng.pick(NAMES));
const nom2 = (rng: Rng) => {
  const [a = '', b = ''] = noms(rng, 2);
  return [a, b] as const;
};
const nom3 = (rng: Rng) => {
  const [a = '', b = '', c = ''] = noms(rng, 3);
  return [a, b, c] as const;
};
/** Valeur en centièmes → écriture décimale (1250 → « 12,5 »). */
const ec = (c: number) => fmt(dec(c, 2));
/** Prix en euros : « 3,50 », « 12 ». */
const eur = (c: number) => (c % 100 === 0 ? String(c / 100) : (c / 100).toFixed(2).replace('.', ','));
/** Valeur en centièmes, `d` chiffres après la virgule (1 ou 2), dernier chiffre non nul. */
function cent(rng: Rng, min: number, max: number, d: 1 | 2): number {
  for (;;) {
    const v = rng.int(min * 10 ** d, max * 10 ** d);
    if (v % 10 !== 0) return v * 10 ** (2 - d);
  }
}
const mot = (n: number, singulier: string) => `${singulier}${n > 1 ? 's' : ''}`;

// ——— Parties et tout, comparaison ———

const PARTIES = [
  {
    somme: (a: number, b: number) =>
      `Un stade compte ${big(a)} places assises et ${big(b)} places debout. Combien de places y a-t-il en tout ?`,
    partie: (t: number, a: number) =>
      `Un stade compte ${big(t)} places. ${big(a)} sont assises, les autres sont debout. Combien y a-t-il de places debout ?`,
  },
  {
    somme: (a: number, b: number) =>
      `Une ville compte ${big(a)} filles et ${big(b)} garçons à l’école primaire. Combien d’enfants y a-t-il en tout ?`,
    partie: (t: number, a: number) =>
      `Une ville compte ${big(t)} enfants à l’école primaire. ${big(a)} sont des filles. Combien y a-t-il de garçons ?`,
  },
  {
    somme: (a: number, b: number) =>
      `Un site a eu ${big(a)} visites en mai et ${big(b)} visites en juin. Combien de visites a-t-il eues en tout ?`,
    partie: (t: number, a: number) =>
      `Un site a eu ${big(t)} visites en deux mois. Il en a eu ${big(a)} en mai. Combien en a-t-il eu en juin ?`,
  },
  {
    somme: (a: number, b: number) =>
      `Une bibliothèque range ${big(a)} romans et ${big(b)} bandes dessinées. Combien de livres y a-t-il en tout ?`,
    partie: (t: number, a: number) =>
      `Une bibliothèque a ${big(t)} livres. ${big(a)} sont des romans, les autres sont des bandes dessinées. Combien y a-t-il de bandes dessinées ?`,
  },
] as const;

const addiNiveau1 = (rng: Rng): QuestionDraft => {
  // Niveaux 1 et 2 : nombres de trois chiffres (les grands nombres viennent aux niveaux suivants).
  let a = rng.int(120, 480);
  let b = rng.int(120, 480);
  while (Math.abs(a - b) === a || Math.abs(a - b) === b || a === b) {
    a = rng.int(120, 480);
    b = rng.int(120, 480);
  }
  return {
    prompt: rng.pick(PARTIES).somme(a, b),
    ...choice(rng, big(a + b), [
      { label: big(Math.abs(a - b)), why: 'On cherche le tout : additionne les deux parties.' },
      { label: big(a), why: 'Ça, c’est une seule partie. Ajoute aussi l’autre.' },
    ]),
    hint: 'Le tout, c’est toutes les parties ensemble.',
    steps: [
      'Lis la question : on cherche le tout.',
      'Additionne les deux parties : le tout est la somme des parties.',
      `Calcule : ${big(a)} + ${big(b)} = **${big(a + b)}**.`,
    ],
    targetSeconds: 30,
  };
};

const addiNiveau2 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const a = rng.int(120, 480);
    const p = rng.int(120, 480);
    const t = a + p;
    if (new Set([p, t + a, a, t]).size < 4) continue;
    return {
      prompt: rng.pick(PARTIES).partie(t, a),
      ...choice(rng, big(p), [
        { label: big(t + a), why: 'On cherche une partie : enlève l’autre partie du tout.' },
        { label: big(a), why: 'Ça, c’est la partie qu’on connaît déjà.' },
        { label: big(t), why: 'Ça, c’est le tout : on cherche une seule partie.' },
      ]),
      hint: 'Tout − partie connue = partie cherchée.',
      steps: [
        'Dessine un rectangle : le tout, coupé en deux parties.',
        `Écris le tout (${big(t)}) et la partie connue (${big(a)}).`,
        `Soustrais la partie connue du tout : ${big(t)} − ${big(a)}.`,
        `Réponds : il y en a **${big(p)}**.`,
      ],
      targetSeconds: 40,
    };
  }
};

/** Contextes à décimaux : unité, phrases « tout », « partie » et verbe des comparaisons. */
const GRANDEURS = [
  {
    unit: '€',
    tout: (x: string, a: string, b: string) =>
      `${x} a ${a} € dans sa tirelire et ${b} € dans son porte-monnaie. Combien d’euros a-t-il en tout ?`,
    partie: (x: string, t: string, a: string) =>
      `${x} a ${t} € en tout. Dans sa tirelire, il y a ${a} €, le reste est dans son porte-monnaie. Combien d’euros y a-t-il dans le porte-monnaie ?`,
    verbe: 'a',
    question: (y: string) => `Combien d’euros a ${y} ?`,
  },
  {
    unit: 'kg',
    tout: (x: string, a: string, b: string) =>
      `${x} porte un sac de ${a} kg et un carton de ${b} kg. Quelle masse porte-t-il en tout ?`,
    partie: (x: string, t: string, a: string) =>
      `${x} porte ${t} kg en tout. Son sac pèse ${a} kg, le reste est dans un carton. Combien pèse le carton ?`,
    verbe: 'porte',
    question: (y: string) => `Combien de kilogrammes porte ${y} ?`,
  },
  {
    unit: 'km',
    tout: (x: string, a: string, b: string) =>
      `${x} parcourt ${a} km le matin et ${b} km l’après-midi. Quelle distance parcourt-il en tout ?`,
    partie: (x: string, t: string, a: string) =>
      `${x} a parcouru ${t} km en tout. Le matin, il a fait ${a} km. Combien de kilomètres a-t-il faits l’après-midi ?`,
    verbe: 'a parcouru',
    question: (y: string) => `Combien de kilomètres a parcouru ${y} ?`,
  },
] as const;

/** Phrase de comparaison : « X a 12 € . Y en a 3 € de plus que X ». */
const addiNiveau3 = (rng: Rng): QuestionDraft => {
  const g = rng.pick(GRANDEURS);
  const [x, y] = nom2(rng);
  const forme = rng.int(0, 2);
  const a = cent(rng, 12, 400, rng.pick([1, 2] as const));
  const b = cent(rng, 12, 400, rng.pick([1, 2] as const));
  if (forme === 0) {
    return {
      prompt: g.tout(x, ec(a), ec(b)),
      answer: num(dec(a + b, 2), g.unit),
      traps: traps(dec(a + b, 2), [
        [dec(Math.abs(a - b), 2), 'On cherche le tout : additionne les deux parties.'],
        [dec(a, 2), 'Ça, c’est une seule partie. Ajoute aussi l’autre.'],
      ]),
      hint: 'Le tout, c’est toutes les parties ensemble.',
      steps: [
        'Lis la question : on cherche le tout.',
        'Pose l’addition : virgule sous virgule.',
        `Calcule : ${ec(a)} + ${ec(b)} = **${ec(a + b)}**.`,
      ],
      targetSeconds: 45,
    };
  }
  if (forme === 1) {
    const t = a + b;
    return {
      prompt: g.partie(x, ec(t), ec(a)),
      answer: num(dec(b, 2), g.unit),
      traps: traps(dec(b, 2), [
        [dec(t + a, 2), 'On cherche une partie : enlève l’autre partie du tout.'],
        [dec(t, 2), 'Ça, c’est le tout : on cherche une seule partie.'],
      ]),
      hint: 'Tout − partie connue = partie cherchée.',
      steps: [
        'Lis la question : on cherche une partie.',
        `Soustrais la partie connue du tout : ${ec(t)} − ${ec(a)}.`,
        `Calcule en alignant les virgules : **${ec(b)}**.`,
      ],
      targetSeconds: 50,
    };
  }
  const plus = rng.int(0, 1) === 0;
  const d = Math.min(a, b);
  const n = Math.max(a, b);
  const res = plus ? n + d : n - d;
  return {
    prompt: `${x} ${g.verbe} ${ec(n)} ${g.unit}. ${y} ${g.verbe} ${ec(d)} ${g.unit} de ${plus ? 'plus' : 'moins'} ${que(x)}. ${g.question(y)}`,
    answer: num(dec(res, 2), g.unit),
    traps: traps(dec(res, 2), [
      [
        plus ? n - d : n + d,
        `${y} en a ${plus ? 'plus' : 'moins'} ${que(x)} : ${plus ? 'ajoute' : 'enlève'} ${ec(d)}.`,
      ],
      [dec(d, 2), `Ça, c’est la différence entre ${x} et ${y}. On demande le nombre ${de(y)}.`],
    ]),
    hint: `Qui en a le plus : ${x} ou ${y} ?`,
    steps: [
      `Lis la phrase : ${y} en a ${ec(d)} de ${plus ? 'plus' : 'moins'} ${que(x)}.`,
      `Remarque : ${y} en a ${plus ? 'plus' : 'moins'} ${que(x)}.`,
      `${plus ? 'Ajoute' : 'Enlève'} ${ec(d)} : ${ec(n)} ${plus ? '+' : '−'} ${ec(d)} = **${ec(res)}**.`,
    ],
    targetSeconds: 55,
  };
};

const addiNiveau4 = (rng: Rng): QuestionDraft => {
  const g = rng.pick(GRANDEURS);
  const [x, y] = nom2(rng);
  const plus = rng.int(0, 1) === 0;
  const n = cent(rng, 40, 400, rng.pick([1, 2] as const));
  const d = cent(rng, 2, 35, rng.pick([1, 2] as const));
  // « C'est d de plus que y » : y en a moins que x. « C'est d de moins que y » : y en a plus.
  const res = plus ? n - d : n + d;
  return {
    prompt: `${x} ${g.verbe} ${ec(n)} ${g.unit}. C’est ${ec(d)} ${g.unit} de ${plus ? 'plus' : 'moins'} ${que(y)}. ${g.question(y)}`,
    answer: num(dec(res, 2), g.unit),
    traps: traps(dec(res, 2), [
      [plus ? n + d : n - d, `${x} en a ${plus ? 'plus' : 'moins'} ${que(y)} : ${y} en a ${plus ? 'moins' : 'plus'}.`],
      [dec(d, 2), `Ça, c’est la différence entre ${x} et ${y}. On demande le nombre ${de(y)}.`],
    ]),
    hint: `Qui en a le plus : ${x} ou ${y} ? Ne te fie pas seulement au mot « ${plus ? 'plus' : 'moins'} ».`,
    steps: [
      `Lis la phrase : ${x} en a ${ec(d)} de ${plus ? 'plus' : 'moins'} ${que(y)}.`,
      `Déduis : ${y} en a ${plus ? 'moins' : 'plus'} ${que(x)}.`,
      `${plus ? 'Enlève' : 'Ajoute'} ${ec(d)} : ${ec(n)} ${plus ? '−' : '+'} ${ec(d)} = **${ec(res)}**.`,
    ],
    targetSeconds: 60,
  };
};

const addiNiveau5 = (rng: Rng): QuestionDraft => {
  const g = rng.pick(GRANDEURS);
  const [x, y, z] = nom3(rng);
  const n = cent(rng, 100, 400, rng.pick([1, 2] as const));
  const d1 = cent(rng, 5, 60, rng.pick([1, 2] as const));
  const d2 = cent(rng, 5, 60, rng.pick([1, 2] as const));
  const xPlus = rng.int(0, 1) === 0; // « x en a d1 de plus que y »
  const zPlus = rng.int(0, 1) === 0; // « y en a d2 de plus que z »
  const yv = xPlus ? n - d1 : n + d1;
  const zv = zPlus ? yv - d2 : yv + d2;
  const autres = [n - d1 + d2, n - d1 - d2, n + d1 + d2, n + d1 - d2].filter((v) => v !== zv);
  return {
    prompt: `${x} ${g.verbe} ${ec(n)} ${g.unit}. C’est ${ec(d1)} ${g.unit} de ${xPlus ? 'plus' : 'moins'} ${que(y)}. ${y} ${g.verbe} ${ec(d2)} ${g.unit} de ${zPlus ? 'plus' : 'moins'} ${que(z)}. ${g.question(z)}`,
    answer: num(dec(zv, 2), g.unit),
    traps: traps(dec(zv, 2), [
      [autres[0] ?? 0, `Relis chaque phrase : qui en a le plus, ${x} ou ${y} ? Et ${y} ou ${z} ?`],
      [autres[1] ?? 0, `Relis chaque phrase : qui en a le plus, ${x} ou ${y} ? Et ${y} ou ${z} ?`],
    ]),
    hint: `Cherche d’abord combien en a ${y}.`,
    steps: [
      `Lis la 1re phrase : ${y} en a ${xPlus ? 'moins' : 'plus'} ${que(x)}.`,
      `Calcule pour ${y} : ${ec(n)} ${xPlus ? '−' : '+'} ${ec(d1)} = ${ec(yv)}.`,
      `Lis la 2e phrase : ${z} en a ${zPlus ? 'moins' : 'plus'} ${que(y)}.`,
      `Calcule pour ${z} : ${ec(yv)} ${zPlus ? '−' : '+'} ${ec(d2)} = **${ec(zv)}**.`,
    ],
    targetSeconds: 90,
  };
};

// ——— Fois plus, fois moins ———

const OBJ_MULT = ['images', 'autocollants', 'cartes', 'billes', 'perles', 'timbres'] as const;
/** Nombre de départ multiple de k, pour que « fois moins » tombe juste. */
const multiple = (rng: Rng, k: number, min: number, max: number) => k * rng.int(min, max);

/** Dixièmes : un nombre de 11 à 60 dont le chiffre des dixièmes n'est pas nul. */
const chiffresDixiemes = (rng: Rng) => {
  for (;;) {
    const v = rng.int(11, 60);
    if (v % 10 !== 0) return v;
  }
};

const multNiveau1 = (rng: Rng): QuestionDraft => {
  const [x, y] = nom2(rng);
  const obj = rng.pick(OBJ_MULT);
  const k = rng.int(3, 9);
  const a = multiple(rng, k, 6, 30);
  return {
    prompt: `${x} a ${a} ${obj}. ${y} en a ${k} fois plus. Combien ${de(obj)} a ${y} ?`,
    ...choice(rng, String(a * k), [
      { label: String(a + k), why: `« ${k} fois plus » : on multiplie par ${k}, on n’ajoute pas ${k}.` },
      { label: String(a / k), why: '« Fois plus » : le nombre grandit, on ne divise pas.' },
    ]),
    hint: '« Fois plus » : le nombre devient plus grand.',
    steps: [
      `Repère « ${k} fois plus » : ${y} en a ${k} fois ce ${que(x)} a.`,
      `Multiplie ${a} par ${k}.`,
      `Calcule : ${a} × ${k} = **${a * k}**.`,
    ],
    targetSeconds: 30,
  };
};

const multNiveau2 = (rng: Rng): QuestionDraft => {
  const [x, y] = nom2(rng);
  const obj = rng.pick(OBJ_MULT);
  const plus = rng.int(0, 1) === 0;
  const k = rng.int(3, 9);
  const a = multiple(rng, k, 6, 30);
  const res = plus ? a * k : a / k;
  return {
    prompt: `${x} a ${a} ${obj}. ${y} en a ${k} fois ${plus ? 'plus' : 'moins'}. Combien ${de(obj)} a ${y} ?`,
    ...choice(rng, String(res), [
      {
        label: String(plus ? a / k : a * k),
        why: `« ${k} fois ${plus ? 'plus' : 'moins'} » : on ${plus ? 'multiplie' : 'divise'} par ${k}.`,
      },
      {
        label: String(plus ? a + k : a - k),
        why: `On ${plus ? 'multiplie' : 'divise'} par ${k} : on ${plus ? 'n’additionne' : 'ne soustrait'} pas.`,
      },
      { label: String(a), why: `Ça, c’est le nombre ${de(x)}. ${y} n’en a pas autant.` },
    ]),
    hint: `${k} fois ${plus ? 'plus' : 'moins'} : multiplie ou divise ?`,
    steps: [
      `Repère « ${k} fois ${plus ? 'plus' : 'moins'} » : ${y} en a ${plus ? 'plus' : 'moins'} ${que(x)}.`,
      `${plus ? 'Multiplie' : 'Divise'} ${a} par ${k}.`,
      `Calcule : ${a} ${plus ? '×' : '÷'} ${k} = **${res}**.`,
    ],
    targetSeconds: 35,
  };
};

const multNiveau3 = (rng: Rng): QuestionDraft => {
  const [x, y] = nom2(rng);
  const obj = rng.pick(OBJ_MULT);
  const plus = rng.int(0, 1) === 0;
  const k = rng.int(3, 9);
  const a = multiple(rng, k, 12, 99);
  const res = plus ? a * k : a / k;
  return {
    prompt: `${x} a ${a} ${obj}. ${y} en a ${k} fois ${plus ? 'plus' : 'moins'}. Combien ${de(obj)} a ${y} ?`,
    answer: num(res),
    traps: traps(r(res), [
      [
        plus ? a / k : a * k,
        `« ${k} fois ${plus ? 'plus' : 'moins'} » : on ${plus ? 'multiplie' : 'divise'} par ${k}.`,
      ],
      [
        plus ? a + k : a - k,
        `On ${plus ? 'multiplie' : 'divise'} par ${k} : on ${plus ? 'n’additionne' : 'ne soustrait'} pas.`,
      ],
    ]),
    hint: `${k} fois ${plus ? 'plus' : 'moins'} : multiplie ou divise ?`,
    steps: [
      `Repère « ${k} fois ${plus ? 'plus' : 'moins'} » : ${y} en a ${plus ? 'plus' : 'moins'} ${que(x)}.`,
      `${plus ? 'Multiplie' : 'Divise'} ${a} par ${k}.`,
      `Calcule : ${a} ${plus ? '×' : '÷'} ${k} = **${res}**.`,
    ],
    targetSeconds: 40,
  };
};

const multNiveau4 = (rng: Rng): QuestionDraft => {
  const [x, y] = nom2(rng);
  const obj = rng.pick(OBJ_MULT);
  const plus = rng.int(0, 1) === 0;
  const k = rng.int(3, 9);
  const m = rng.int(12, 99);
  // « C'est k fois plus que y » : y en a k fois moins que x. « C'est k fois moins que y » : y en a k fois plus.
  const n = k * m;
  const res = plus ? m : n * k;
  return {
    prompt: `${x} a ${n} ${obj}. C’est ${k} fois ${plus ? 'plus' : 'moins'} ${que(y)}. Combien ${de(obj)} a ${y} ?`,
    answer: num(res),
    traps: traps(r(res), [
      [plus ? n * k : m, `${x} en a ${plus ? 'plus' : 'moins'} ${que(y)} : ${y} en a ${plus ? 'moins' : 'plus'}.`],
      [
        plus ? n - k : n + k,
        `Avec « ${k} fois », on multiplie ou on divise : on n’${plus ? 'enlève' : 'ajoute'} pas ${k}.`,
      ],
    ]),
    hint: `Qui en a le plus : ${x} ou ${y} ? Pense à l’opération inverse.`,
    steps: [
      `Lis la phrase : ${x} en a ${k} fois ${plus ? 'plus' : 'moins'} ${que(y)}.`,
      `Déduis : ${y} en a ${k} fois ${plus ? 'moins' : 'plus'} ${que(x)}.`,
      `${plus ? 'Divise' : 'Multiplie'} ${n} par ${k} : ${n} ${plus ? '÷' : '×'} ${k} = **${res}**.`,
    ],
    targetSeconds: 55,
  };
};

const MESURES_MULT = [
  {
    unit: 'km',
    verbe: 'a parcouru',
    question: (y: string) => `Combien de kilomètres ont-ils parcouru ensemble, ${y} compris ?`,
  },
  {
    unit: '€',
    verbe: 'a économisé',
    question: (y: string) => `Combien d’euros ont-ils économisé ensemble, ${y} compris ?`,
  },
  {
    unit: 'kg',
    verbe: 'a ramassé',
    question: (y: string) => `Combien de kilogrammes de pommes ont-ils ramassé ensemble, ${y} compris ?`,
  },
] as const;

const multNiveau5 = (rng: Rng): QuestionDraft => {
  const [x, y] = nom2(rng);
  const g = rng.pick(MESURES_MULT);
  const plus = rng.int(0, 1) === 0;
  const k = rng.int(3, 9);
  // En dixièmes : le nombre de départ est un multiple de k pour que « fois moins » tombe juste.
  const m = chiffresDixiemes(rng);
  const base = plus ? m : k * m;
  const autre = plus ? base * k : m;
  const total = base + autre;
  const t = (v: number) => fmt(dec(v, 1));
  return {
    prompt: `${x} ${g.verbe} ${t(base)} ${g.unit}. ${y} en ${g.verbe} ${k} fois ${plus ? 'plus' : 'moins'}. ${g.question(y)}`,
    answer: num(dec(total, 1), g.unit),
    traps: traps(dec(total, 1), [
      [dec(autre, 1), `Ça, c’est le nombre ${de(y)}. Ajoute aussi celui de ${x}.`],
      [
        plus ? r(base * (k + 1), 10 * k) : dec(base * (k + 1), 1),
        `« ${k} fois ${plus ? 'plus' : 'moins'} » : on ${plus ? 'multiplie' : 'divise'} par ${k}.`,
      ],
      [dec(base + k * 10, 1), `On ${plus ? 'multiplie' : 'divise'} par ${k} pour trouver ${y}, puis on additionne.`],
    ]),
    hint: `Cherche d’abord ce ${que(y)} possède.`,
    steps: [
      `Cherche ce ${que(y)} possède : ${k} fois ${plus ? 'plus' : 'moins'} que ${t(base)}.`,
      `${plus ? 'Multiplie' : 'Divise'} : ${t(base)} ${plus ? '×' : '÷'} ${k} = ${t(autre)}.`,
      `Additionne les deux nombres : ${t(base)} + ${t(autre)}.`,
      `Réponds : ils ont **${t(total)} ${g.unit}**.`,
    ],
    targetSeconds: 85,
  };
};

// ——— Problèmes en plusieurs étapes ———

const etapesNiveau1 = (rng: Rng): QuestionDraft => {
  const n = rng.int(3, 9);
  const p = rng.int(2, 6) * 100 + rng.pick([20, 50, 80]);
  const billet = rng.pick([20, 30, 50]);
  const bon = `${n} × ${ec(p)}`;
  return {
    prompt: `${rng.pick(NAMES)} achète ${n} cahiers à ${eur(p)} € l’un et paie avec un billet de ${billet} €. Pour savoir combien on lui rend, choisis le calcul à faire en premier.`,
    ...choice(rng, bon, [
      {
        label: `${billet} − ${ec(p)}`,
        why: 'On ne connaît pas encore le prix de tous les cahiers : calcule-le d’abord.',
      },
      { label: `${n} + ${ec(p)}`, why: `Il y a ${n} cahiers à ${eur(p)} € : c’est une multiplication.` },
    ]),
    hint: 'Avant de rendre la monnaie, il faut savoir combien coûtent tous les cahiers.',
    steps: [
      'Lis la question : on cherche la monnaie rendue.',
      'Pour la trouver, calcule d’abord le prix de tous les cahiers.',
      `Réponds : **${bon}**.`,
    ],
    targetSeconds: 30,
  };
};

const etapesNiveau2 = (rng: Rng): QuestionDraft => {
  const rangs = rng.int(8, 25);
  const places = rng.int(12, 40);
  const total = rangs * places;
  const libres = rng.int(10, total - 20);
  const occupees = total - libres;
  return {
    prompt: `Une salle a ${rangs} rangées de ${places} sièges. ${libres} sièges sont libres. Combien de sièges sont occupés ?`,
    ...choice(rng, big(occupees), [
      { label: big(total), why: `N’oublie pas les ${libres} sièges libres : enlève-les.` },
      { label: big(total + libres), why: 'Les sièges libres ne sont pas occupés : enlève-les, ne les ajoute pas.' },
      {
        label: big(Math.abs(rangs + places - libres)),
        why: `Il y a ${rangs} rangées de ${places} sièges : c’est une multiplication.`,
      },
    ]),
    hint: 'Étape 1 : combien de sièges en tout ? Étape 2 : enlève les sièges libres.',
    steps: [
      `Trouve le total : ${rangs} × ${places} = ${big(total)}.`,
      `Enlève les sièges libres : ${big(total)} − ${libres}.`,
      `Réponds : **${big(occupees)}** sièges sont occupés.`,
    ],
    targetSeconds: 45,
  };
};

const etapesNiveau3 = (rng: Rng): QuestionDraft => {
  const n = rng.int(3, 9);
  const p = cent(rng, 2, 9, 2);
  const total = n * p;
  const billet = (Math.floor(total / 1000) + 1) * 10;
  const rendu = billet * 100 - total;
  return {
    prompt: `Un cahier coûte ${eur(p)} €. ${rng.pick(NAMES)} en achète ${n} et paie avec un billet de ${billet} €. Combien lui rend-on ?`,
    answer: num(dec(rendu, 2), '€'),
    traps: traps(dec(rendu, 2), [
      [dec(total, 2), 'Ça, c’est le prix des cahiers. On demande la monnaie rendue.'],
      [dec(billet * 100 - p, 2), `Il y a ${n} cahiers à payer, pas un seul.`],
      [dec(billet * 100 + total, 2), 'La monnaie rendue est ce qui reste du billet : soustrais.'],
    ]),
    hint: 'Étape 1 : le prix de tous les cahiers. Étape 2 : la monnaie.',
    steps: [
      `Trouve le prix des cahiers : ${n} × ${eur(p)} = ${eur(total)} €.`,
      `Soustrais du billet : ${billet} − ${eur(total)}.`,
      `Réponds : on rend **${eur(rendu)} €**.`,
    ],
    targetSeconds: 60,
  };
};

const etapesNiveau4 = (rng: Rng): QuestionDraft => {
  const c = rng.pick([5, 6, 8, 10, 12]);
  const rangs = rng.int(8, 20);
  const par = rng.int(12, 40);
  const base = rangs * par;
  const manque = c - (base % c);
  const ajout = (manque === c ? 0 : manque) + c * rng.int(1, 6);
  const total = base + ajout;
  const res = total / c;
  return {
    prompt: `Une boulangerie fait ${rangs} fournées de ${par} pains. Elle en reçoit ${ajout} de plus. Elle range tous les pains par sacs de ${c}. Combien de sacs faut-il ?`,
    answer: num(res),
    traps: traps(r(res), [
      [total, `Ça, c’est le nombre de pains. Il faut les ranger par sacs de ${c}.`],
      [Math.floor(base / c), `N’oublie pas les ${ajout} pains reçus en plus.`],
      [Math.floor(base / c) + ajout, `Les pains reçus se rangent aussi par sacs de ${c} : divise le total.`],
    ]),
    hint: 'Étape 1 : tous les pains. Étape 2 : mets-les en sacs.',
    steps: [
      `Trouve les pains cuits : ${rangs} × ${par} = ${base}.`,
      `Ajoute les pains reçus : ${base} + ${ajout} = ${total}.`,
      `Partage en sacs de ${c} : ${total} ÷ ${c}.`,
      `Réponds : il faut **${res}** sacs.`,
    ],
    targetSeconds: 80,
  };
};

const etapesNiveau5 = (rng: Rng): QuestionDraft => {
  const n = rng.pick([20, 25]);
  const bus = rng.int(120, 400);
  const entree = rng.int(4, 12);
  const total = bus + n * entree;
  const par = r(total, n);
  return {
    prompt: `${n} élèves vont au musée. Le car coûte ${bus} € en tout et l’entrée ${entree} € par élève. Le total est partagé à parts égales. Combien paie chaque élève ?`,
    answer: num(par, '€'),
    traps: traps(par, [
      [r(bus, n), `Ça, c’est la part du car. N’oublie pas l’entrée de ${entree} €.`],
      [bus + n * entree, 'Ça, c’est le prix total de la sortie. Il faut le partager entre les élèves.'],
      [entree + bus, 'Le car se partage entre tous les élèves : divise son prix.'],
    ]),
    hint: 'Étape 1 : le prix total. Étape 2 : le partage entre les élèves.',
    steps: [
      `Calcule les entrées : ${n} × ${entree} = ${n * entree} €.`,
      `Ajoute le car : ${n * entree} + ${bus} = ${total} €.`,
      `Partage entre ${n} élèves : ${total} ÷ ${n}.`,
      `Réponds : chaque élève paie **${fmt(par)} €**.`,
    ],
    targetSeconds: 95,
  };
};

// ——— Dénombrement ———

const COMBI = [
  { a: 'pantalons', ua: 'un pantalon', b: 't-shirts', ub: 'un t-shirt', quoi: 'tenues différentes' },
  { a: 'entrées', ua: 'une entrée', b: 'plats', ub: 'un plat', quoi: 'menus différents' },
  { a: 'parfums', ua: 'un parfum', b: 'cornets', ub: 'un cornet', quoi: 'glaces différentes' },
  { a: 'pains', ua: 'un pain', b: 'garnitures', ub: 'une garniture', quoi: 'sandwichs différents' },
] as const;

const denNiveau1 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(COMBI);
  const a = rng.int(2, 5);
  let b = rng.int(3, 6);
  while (b === a) b = rng.int(3, 6);
  return {
    prompt: `Un magasin propose ${a} ${c.a} et ${b} ${c.b}. Combien de ${c.quoi} peut-on composer avec ${c.ua} et ${c.ub} ?`,
    ...choice(rng, String(a * b), [
      {
        label: String(a + b),
        why: `Chaque choix de ${c.a.replace(/s$/, '')} va avec chaque choix de ${c.b.replace(/s$/, '')} : on multiplie.`,
      },
      { label: String(a), why: `Ça, c’est le nombre de ${c.a}. Pour chacun, il y a ${b} choix de ${c.b}.` },
    ]),
    hint: `Pour ${c.ua}, combien de choix de ${c.b} ?`,
    steps: [
      `Repère les choix : ${a} ${c.a} et ${b} ${c.b}.`,
      `Pour chaque choix de ${c.a.replace(/s$/, '')}, compte les ${b} choix de ${c.b}.`,
      `Multiplie : ${a} × ${b} = **${a * b}**.`,
    ],
    targetSeconds: 30,
  };
};

const denNiveau2 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(COMBI);
  const a = rng.int(3, 7);
  let b = rng.int(3, 8);
  while (b === a) b = rng.int(3, 8);
  return {
    prompt: `Un magasin propose ${a} ${c.a} et ${b} ${c.b}. Combien de ${c.quoi} peut-on composer avec ${c.ua} et ${c.ub} ?`,
    ...choice(rng, String(a * b), [
      { label: String(a + b), why: 'Chaque choix du premier groupe va avec chaque choix du second : on multiplie.' },
      {
        label: String(a * (b - 1)),
        why: `Il faut compter les ${b} ${c.b} pour chacun des ${a} ${c.a}, sans en oublier.`,
      },
      { label: String((a - 1) * b), why: `Il faut compter les ${a} ${c.a}, sans en oublier.` },
    ]),
    hint: 'Dessine un arbre : une branche par choix du premier groupe.',
    steps: [
      `Dessine ${a} branches, une par choix de ${c.a.replace(/s$/, '')}.`,
      `Au bout de chaque branche, trace ${b} branches pour les ${c.b}.`,
      `Compte les petites branches : ${a} × ${b} = **${a * b}**.`,
    ],
    targetSeconds: 40,
  };
};

const denNiveau3 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(COMBI);
  const a = rng.int(4, 9);
  let b = rng.int(4, 9);
  while (b === a) b = rng.int(4, 9);
  return {
    prompt: `Un magasin propose ${a} ${c.a} et ${b} ${c.b}. Combien de ${c.quoi} peut-on composer avec ${c.ua} et ${c.ub} ?`,
    answer: num(a * b),
    traps: traps(r(a * b), [
      [a + b, 'Chaque choix du premier groupe va avec chaque choix du second : on multiplie.'],
      [a * (b - 1), `Il faut compter les ${b} ${c.b} pour chacun des ${a} ${c.a}, sans en oublier.`],
    ]),
    hint: 'Pour chaque choix du premier groupe, combien de choix du second ?',
    steps: [
      `Repère les choix : ${a} ${c.a} et ${b} ${c.b}.`,
      `Pour chaque choix de ${c.a.replace(/s$/, '')}, compte les ${b} choix de ${c.b}.`,
      `Multiplie : ${a} × ${b} = **${a * b}**.`,
    ],
    targetSeconds: 35,
  };
};

const TROIS = [
  {
    lieu: 'Un restaurant',
    quoi: 'repas différents',
    parts: ['entrées', 'plats', 'desserts'],
    det: ['une entrée', 'un plat', 'un dessert'],
  },
  {
    lieu: 'Un magasin',
    quoi: 'tenues différentes',
    parts: ['pantalons', 'hauts', 'paires de chaussures'],
    det: ['un pantalon', 'un haut', 'une paire de chaussures'],
  },
  {
    lieu: 'Une pizzeria',
    quoi: 'pizzas différentes',
    parts: ['pâtes', 'sauces', 'fromages'],
    det: ['une pâte', 'une sauce', 'un fromage'],
  },
] as const;

const denNiveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.pick(TROIS);
  const [a, b, c] = [rng.int(2, 5), rng.int(2, 6), rng.int(2, 5)];
  return {
    prompt: `${t.lieu} propose ${a} ${t.parts[0]}, ${b} ${t.parts[1]} et ${c} ${t.parts[2]}. Combien de ${t.quoi} peut-on composer avec ${t.det[0]}, ${t.det[1]} et ${t.det[2]} ?`,
    answer: num(a * b * c),
    traps: traps(r(a * b * c), [
      [a * b + c, `Il y a trois choix à faire : multiplie aussi par ${c}.`],
      [a + b + c, 'Chaque choix va avec tous les autres : on multiplie.'],
      [a * b, `N’oublie pas le troisième choix : multiplie par ${c}.`],
    ]),
    hint: 'Compte les possibilités pour les deux premiers choix, puis pour le troisième.',
    steps: [
      `Compte les choix pour les deux premiers : ${a} × ${b} = ${a * b}.`,
      `Ajoute le troisième choix : chacun va avec ${c} possibilités.`,
      `Multiplie : ${a * b} × ${c} = **${a * b * c}**.`,
    ],
    targetSeconds: 55,
  };
};

const denNiveau5 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const n = rng.int(4, 7);
    return {
      prompt: `Un code se compose de deux lettres **différentes**, choisies parmi ${n} lettres. AB et BA sont deux codes différents. Combien de codes existe-t-il ?`,
      answer: num(n * (n - 1)),
      traps: traps(r(n * (n - 1)), [
        [n * n, 'Les deux lettres doivent être différentes : la 2e lettre a un choix de moins.'],
        [(n * (n - 1)) / 2, 'AB et BA sont deux codes différents : l’ordre compte.'],
      ]),
      hint: 'Combien de choix pour la 1re lettre ? Et pour la 2e ?',
      steps: [
        `Compte les choix pour la 1re lettre : ${n}.`,
        `Compte les choix pour la 2e lettre : ${n - 1}, car elle est différente.`,
        `Multiplie : ${n} × ${n - 1} = **${n * (n - 1)}**.`,
      ],
      targetSeconds: 70,
    };
  }
  const n = rng.int(6, 12);
  return {
    prompt: `${n} enfants se saluent. Chacun serre la main de chacun des autres, une seule fois. Combien de poignées de main y a-t-il en tout ?`,
    answer: num((n * (n - 1)) / 2),
    traps: traps(r((n * (n - 1)) / 2), [
      [n * (n - 1), 'Une poignée de main compte pour deux enfants : elle est comptée deux fois.'],
      [n * n, 'Personne ne se serre la main à soi-même, et chaque poignée est comptée deux fois.'],
    ]),
    hint: 'Une poignée de main concerne deux enfants à la fois.',
    steps: [
      `Compte les poignées de chaque enfant : ${n - 1}.`,
      `Multiplie par le nombre d’enfants : ${n} × ${n - 1} = ${n * (n - 1)}.`,
      `Divise par 2, car chaque poignée est comptée deux fois : **${(n * (n - 1)) / 2}**.`,
    ],
    targetSeconds: 80,
  };
};

// ——— Optimisation ———

const RANGEMENTS = [
  { quoi: 'livres', cont: 'cartons', un: 'carton', u: 'un', seul: 'Un seul', pl: 'pleins', de: 'de ' },
  { quoi: 'élèves', cont: 'minibus', un: 'minibus', u: 'un', seul: 'Un seul', pl: 'pleins', de: 'd’' },
  { quoi: 'œufs', cont: 'boîtes', un: 'boîte', u: 'une', seul: 'Une seule', pl: 'pleines', de: 'd’' },
  { quoi: 'photos', cont: 'pages', un: 'page', u: 'une', seul: 'Une seule', pl: 'pleines', de: 'de ' },
] as const;

const optNiveau1 = (rng: Rng): QuestionDraft => {
  const g = rng.pick(RANGEMENTS);
  const cap = rng.int(4, 9);
  const reste = rng.int(1, cap - 1);
  const pleins = rng.int(3, 9);
  const n = pleins * cap + reste;
  return {
    prompt: `On range ${n} ${g.quoi} dans des ${g.cont} de ${cap} ${g.quoi} au plus. Combien faut-il de ${g.cont} au minimum ?`,
    ...choice(rng, String(pleins + 1), [
      { label: String(pleins), why: `Il reste ${reste} ${g.quoi} : il faut ${g.u} ${g.un} de plus.` },
      { label: String(pleins + 2), why: `${g.seul} ${g.un} de plus suffit pour les ${reste} ${g.quoi} qui restent.` },
    ]),
    hint: `Combien de ${g.cont} ${g.pl} ? Reste-t-il des ${g.quoi} ?`,
    steps: [
      `Cherche combien de fois ${cap} entre dans ${n} : ${pleins} fois.`,
      `Calcule ce qui reste : ${n} − ${cap * pleins} = ${reste}.`,
      `Ajoute ${g.u} ${g.un} pour le reste : ${pleins} + 1 = **${pleins + 1}**.`,
    ],
    targetSeconds: 35,
  };
};

const optNiveau2 = (rng: Rng): QuestionDraft => {
  const g = rng.pick(RANGEMENTS);
  const cap = rng.int(6, 12);
  const reste = rng.int(1, cap - 1);
  const pleins = rng.int(4, 15);
  const n = pleins * cap + reste;
  return {
    prompt: `On range ${n} ${g.quoi} dans des ${g.cont} de ${cap} ${g.quoi} au plus. Combien faut-il de ${g.cont} au minimum ?`,
    ...choice(rng, String(pleins + 1), [
      { label: String(pleins), why: `Il reste ${reste} ${g.quoi} : il faut ${g.u} ${g.un} de plus.` },
      { label: String(pleins + 2), why: `${g.seul} ${g.un} de plus suffit pour les ${reste} ${g.quoi} qui restent.` },
      { label: String(n - cap), why: `Ça, c’est un nombre ${g.de}${g.quoi}. On cherche un nombre de ${g.cont}.` },
    ]),
    hint: `Combien de ${g.cont} ${g.pl} ? Reste-t-il des ${g.quoi} ?`,
    steps: [
      `Cherche combien de fois ${cap} entre dans ${n} : ${pleins} fois.`,
      `Calcule ce qui reste : ${n} − ${cap * pleins} = ${reste}.`,
      `Ajoute ${g.u} ${g.un} pour le reste : ${pleins} + 1 = **${pleins + 1}**.`,
    ],
    targetSeconds: 45,
  };
};

const optNiveau3 = (rng: Rng): QuestionDraft => {
  const g = rng.pick(RANGEMENTS);
  const cap = rng.int(6, 15);
  const reste = rng.int(1, cap - 1);
  const pleins = rng.int(5, 25);
  const n = pleins * cap + reste;
  return {
    prompt: `On range ${n} ${g.quoi} dans des ${g.cont} de ${cap} ${g.quoi} au plus. Combien faut-il de ${g.cont} au minimum ?`,
    answer: num(pleins + 1),
    traps: traps(r(pleins + 1), [
      [pleins, `Il reste ${reste} ${g.quoi} : il faut ${g.u} ${g.un} de plus.`],
      [reste, 'Ça, c’est le reste de la division. On demande le nombre de ' + g.cont + '.'],
    ]),
    hint: `Divise ${n} par ${cap}. Que fais-tu du reste ?`,
    steps: [
      `Divise : ${n} = ${cap} × ${pleins} + ${reste}.`,
      `Compte les ${g.cont} ${g.pl} : ${pleins}.`,
      `Ajoute ${g.u} ${g.un} pour le reste : **${pleins + 1}**.`,
    ],
    targetSeconds: 50,
  };
};

const TRANSPORTS = [
  { quoi: 'minibus', un: 'minibus', cap: [8, 9, 12, 15], prix: [60, 75, 90, 120] },
  { quoi: 'bateaux', un: 'bateau', cap: [6, 8, 10, 12], prix: [40, 55, 70, 80] },
] as const;

const optNiveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.pick(TRANSPORTS);
  const i = rng.int(0, 3);
  const cap = t.cap[i] ?? 8;
  const prix = t.prix[i] ?? 60;
  const reste = rng.int(1, cap - 1);
  const pleins = rng.int(3, 9);
  const n = pleins * cap + reste;
  const nb = pleins + 1;
  return {
    prompt: `${n} personnes partent en sortie. Un ${t.un} transporte ${cap} personnes au plus et coûte ${prix} €. Quel est le prix minimum à payer ?`,
    answer: num(nb * prix, '€'),
    traps: traps(r(nb * prix), [
      [pleins * prix, `Il reste ${reste} personnes : il faut un ${t.un} de plus.`],
      [nb, 'Ça, c’est le nombre de véhicules. On demande leur prix.'],
      [n * prix, `Un ${t.un} transporte ${cap} personnes, pas une seule.`],
    ]),
    hint: 'Étape 1 : le nombre de véhicules. Étape 2 : leur prix.',
    steps: [
      `Divise : ${n} = ${cap} × ${pleins} + ${reste}.`,
      `Ajoute un véhicule pour le reste : ${pleins} + 1 = ${nb}.`,
      `Multiplie par le prix : ${nb} × ${prix} = **${nb * prix} €**.`,
    ],
    targetSeconds: 70,
  };
};

const LOTS = [
  { quoi: 'cahiers', un: 'cahier', k: [4, 5, 6, 10], p: [150, 180, 220] },
  { quoi: 'stylos', un: 'stylo', k: [4, 5, 6, 10], p: [120, 150, 180] },
  { quoi: 'tickets de manège', un: 'ticket', k: [5, 6, 10], p: [200, 250, 300] },
] as const;

const optNiveau5 = (rng: Rng): QuestionDraft => {
  const l = rng.pick(LOTS);
  const k = rng.pick(l.k);
  const p = rng.pick(l.p);
  const q = Math.round((k * p * 0.7) / 10) * 10;
  const m = rng.int(1, 3);
  const s = rng.int(1, k - 1);
  const n = m * k + s;
  const direct = m * q + s * p;
  const lots = (m + 1) * q;
  const mini = Math.min(direct, lots);
  return {
    prompt: `Un ${l.un} coûte ${eur(p)} €. Un lot de ${k} ${l.quoi} coûte ${eur(q)} €. Quel est le prix minimum pour acheter ${n} ${l.quoi} ?`,
    answer: num(dec(mini, 2), '€'),
    traps: traps(dec(mini, 2), [
      [dec(n * p, 2), `Un lot de ${k} coûte moins cher que ${k} à l’unité : utilise les lots.`],
      [dec(direct, 2), `Regarde aussi un lot de plus : il peut coûter moins cher que les ${s} restants à l’unité.`],
      [dec(lots, 2), `Regarde aussi les ${s} restants à l’unité : ils peuvent coûter moins cher qu’un lot de plus.`],
    ]),
    hint: 'Compare deux achats : des lots et des unités, ou un lot de plus.',
    steps: [
      `Pour ${n} ${l.quoi}, calcule le premier achat : ${m} ${mot(m, 'lot')} de ${k} (${eur(q)} €) et ${s} à l’unité (${eur(p)} €) = ${eur(direct)} €.`,
      `Calcule le second : ${m + 1} lots de ${k} × ${eur(q)} € = ${eur(lots)} €.`,
      `Compare les deux prix et garde le plus petit : **${eur(mini)} €**.`,
    ],
    targetSeconds: 100,
  };
};

/** Les cinq notions du chapitre « Résoudre des problèmes », avec les identifiants d'origine. */
export function problemesCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('problemes-additifs'),
      'Problèmes : parties et tout, comparaison',
      'Résoudre des problèmes additifs en une ou plusieurs étapes',
      [
        'Le tout est la somme des parties. Une partie, c’est le tout moins l’autre.',
        'Attention : « de plus que » n’est pas toujours une addition.',
      ],
      parNiveau([addiNiveau1, addiNiveau2, addiNiveau3, addiNiveau4, addiNiveau5]),
    ),
    N(
      id('problemes-multiplicatifs'),
      'Problèmes : fois plus, fois moins',
      'Résoudre des problèmes de comparaison multiplicative',
      [
        '« 3 fois plus » : on multiplie par 3. « 3 fois moins » : on divise par 3.',
        'Demande-toi toujours qui en a le plus avant de choisir.',
      ],
      parNiveau([multNiveau1, multNiveau2, multNiveau3, multNiveau4, multNiveau5]),
    ),
    N(
      id('problemes-etapes'),
      'Problèmes en plusieurs étapes',
      'Résoudre des problèmes mixtes en plusieurs étapes',
      [
        'Lis bien la question, puis cherche les étapes : ce qu’il faut calculer d’abord pour pouvoir répondre.',
        'Écris le résultat de chaque étape avant de passer à la suivante.',
      ],
      parNiveau([etapesNiveau1, etapesNiveau2, etapesNiveau3, etapesNiveau4, etapesNiveau5]),
    ),
    N(
      id('denombrement'),
      'Problèmes de dénombrement',
      'Résoudre des problèmes de dénombrement',
      [
        '3 pantalons et 4 t-shirts : on multiplie, 3 × 4 = 12 tenues.',
        'Avec un 3e choix, on multiplie encore : 3 × 4 × 2 = 24. Dessine un arbre pour ne rien oublier.',
      ],
      parNiveau([denNiveau1, denNiveau2, denNiveau3, denNiveau4, denNiveau5]),
    ),
    N(
      id('optimisation'),
      'Problèmes d’optimisation',
      'Résoudre des problèmes d’optimisation',
      [
        '« Le moins possible de boîtes » : on remplit les boîtes au maximum, et une de plus s’il en reste.',
        'Pour le prix le plus bas, calcule plusieurs achats possibles, puis compare.',
      ],
      parNiveau([optNiveau1, optNiveau2, optNiveau3, optNiveau4, optNiveau5]),
    ),
  ];
}
