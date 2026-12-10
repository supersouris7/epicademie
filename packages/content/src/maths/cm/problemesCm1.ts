import { choice, distinct, num, traps } from '../../build.ts';
import { dec, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Résoudre des problèmes » au CM1, 5 niveaux (lot ma-cm1-n03). Programme du cycle 3 (17 avril 2025) :
 * problèmes additifs « parties-tout » et « comparaison », comparaison multiplicative, problèmes mixtes en
 * deux ou trois étapes, dénombrement, optimisation. Nombres entiers (≤ 999 999), décimaux au centième.
 */

const voyelle = (m: string) => /^[AEIOUYÉÈÊaeiouyéèêœ]/.test(m);
/** « de images » → « d’images », « de Alex » → « d’Alex ». */
const de = (m = '') => (voyelle(m) ? `d’${m}` : `de ${m}`);
/** « que Alex » → « qu’Alex ». */
const que = (m = '') => (voyelle(m) ? `qu’${m}` : `que ${m}`);
const noms = (rng: Rng, n: number) => distinct(rng, n, () => rng.pick(NAMES));
/** Prix en euros : « 3,50 », « 12 ». */
const eur = (c: number) => (c % 100 === 0 ? String(c / 100) : (c / 100).toFixed(2).replace('.', ','));

// ——— Parties et tout, comparaison ———

const PARTIES = [
  {
    somme: (a: number, b: number) =>
      `Dans un club, il y a ${a} filles et ${b} garçons. Combien d’enfants y a-t-il en tout ?`,
    partie: (t: number, a: number) =>
      `Dans un club, il y a ${t} enfants. ${a} sont des filles. Combien y a-t-il de garçons ?`,
  },
  {
    somme: (a: number, b: number) => `Un fruitier vend ${a} pommes et ${b} poires. Combien de fruits vend-il en tout ?`,
    partie: (t: number, a: number) =>
      `Un fruitier a ${t} fruits. ${a} sont des pommes, les autres sont des poires. Combien y a-t-il de poires ?`,
  },
  {
    somme: (a: number, b: number) =>
      `Une bibliothèque range ${a} romans et ${b} bandes dessinées. Combien de livres y a-t-il en tout ?`,
    partie: (t: number, a: number) =>
      `Une bibliothèque a ${t} livres. ${a} sont des romans, les autres sont des bandes dessinées. Combien y a-t-il de bandes dessinées ?`,
  },
  {
    somme: (a: number, b: number) =>
      `Un parc accueille ${a} chiens et ${b} chats. Combien d’animaux y a-t-il en tout ?`,
    partie: (t: number, a: number) =>
      `Un parc accueille ${t} animaux. ${a} sont des chiens, les autres sont des chats. Combien y a-t-il de chats ?`,
  },
  {
    somme: (a: number, b: number) =>
      `Une fleuriste prépare ${a} roses et ${b} tulipes. Combien de fleurs prépare-t-elle en tout ?`,
    partie: (t: number, a: number) =>
      `Une fleuriste prépare ${t} fleurs. ${a} sont des roses, les autres sont des tulipes. Combien y a-t-il de tulipes ?`,
  },
] as const;

const OBJETS = ['billes', 'autocollants', 'cartes', 'points', 'images', 'timbres'] as const;

const addiNiveau1 = (rng: Rng): QuestionDraft => {
  let a = rng.int(20, 400);
  let b = rng.int(20, 400);
  while (Math.abs(a - b) === a || Math.abs(a - b) === b || a === b) {
    a = rng.int(20, 400);
    b = rng.int(20, 400);
  }
  const t = a + b;
  return {
    prompt: rng.pick(PARTIES).somme(a, b),
    ...choice(rng, String(t), [
      { label: String(Math.abs(a - b)), why: 'On cherche le tout : additionne les deux parties.' },
      { label: String(a), why: `Ça, c’est une seule partie. Ajoute aussi les ${b} autres.` },
    ]),
    hint: 'Le tout, c’est toutes les parties ensemble.',
    steps: [
      'Lis la question : on cherche le tout.',
      'Additionne les deux parties : le tout est la somme des parties.',
      `Calcule : ${a} + ${b} = **${t}**.`,
    ],
    targetSeconds: 25,
  };
};

const addiNiveau2 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const a = rng.int(60, 500);
    const p = rng.int(60, 500);
    const t = a + p;
    if (new Set([p, t + a, a, t]).size < 4) continue;
    return {
      prompt: rng.pick(PARTIES).partie(t, a),
      ...choice(rng, String(p), [
        { label: String(t + a), why: 'On cherche une partie : enlève l’autre partie du tout.' },
        { label: String(a), why: 'Ça, c’est la partie qu’on connaît déjà.' },
        { label: String(t), why: 'Ça, c’est le tout : on cherche une seule partie.' },
      ]),
      hint: 'Tout − partie connue = partie cherchée.',
      steps: [
        'Dessine un rectangle : le tout, coupé en deux parties.',
        `Écris le tout (${t}) et la partie connue (${a}).`,
        `Soustrais la partie connue du tout : ${t} − ${a}.`,
        `Réponds : il y en a **${p}**.`,
      ],
      targetSeconds: 35,
    };
  }
};

const addiNiveau3 = (rng: Rng): QuestionDraft => {
  const [x, y] = noms(rng, 2);
  const obj = rng.pick(OBJETS);
  const plus = rng.int(0, 1) === 0;
  const n = rng.int(80, 600);
  const d = rng.int(15, 75);
  const res = plus ? n + d : n - d;
  return {
    prompt: `${x} a ${n} ${obj}. ${y} en a ${d} de ${plus ? 'plus' : 'moins'} ${que(x)}. Combien ${de(obj)} a ${y} ?`,
    answer: num(res),
    traps: traps(r(res), [
      [plus ? n - d : n + d, `${y} en a ${plus ? 'plus' : 'moins'} ${que(x)} : ${plus ? 'ajoute' : 'enlève'} ${d}.`],
      [d, `Ça, c’est la différence entre ${x} et ${y}. On demande combien ${y} en a.`],
    ]),
    hint: `Qui en a le plus : ${x} ou ${y} ?`,
    steps: [
      `Lis la phrase : ${y} en a ${d} de ${plus ? 'plus' : 'moins'} ${que(x)}.`,
      `Remarque : ${y} a ${plus ? 'plus' : 'moins'} ${de(obj)} ${que(x)}.`,
      `${plus ? 'Ajoute' : 'Enlève'} ${d} : ${n} ${plus ? '+' : '−'} ${d} = **${res}**.`,
    ],
    targetSeconds: 40,
  };
};

const addiNiveau4 = (rng: Rng): QuestionDraft => {
  const [x, y] = noms(rng, 2);
  const obj = rng.pick(OBJETS);
  const plus = rng.int(0, 1) === 0;
  const n = rng.int(80, 600);
  const d = rng.int(15, 75);
  // « C'est d de plus que y » : y en a moins que x. « C'est d de moins que y » : y en a plus.
  const res = plus ? n - d : n + d;
  return {
    prompt: `${x} a ${n} ${obj}. C’est ${d} de ${plus ? 'plus' : 'moins'} ${que(y)}. Combien ${de(obj)} a ${y} ?`,
    answer: num(res),
    traps: traps(r(res), [
      [plus ? n + d : n - d, `${x} en a ${plus ? 'plus' : 'moins'} ${que(y)} : ${y} en a ${plus ? 'moins' : 'plus'}.`],
      [d, `Ça, c’est la différence entre ${x} et ${y}. On demande combien ${y} en a.`],
    ]),
    hint: `Qui en a le plus : ${x} ou ${y} ? Ne te fie pas seulement au mot « ${plus ? 'plus' : 'moins'} ».`,
    steps: [
      `Lis la phrase : ${x} en a ${d} de ${plus ? 'plus' : 'moins'} ${que(y)}.`,
      `Déduis : ${y} en a ${d} de ${plus ? 'moins' : 'plus'} ${que(x)}.`,
      `${plus ? 'Enlève' : 'Ajoute'} ${d} : ${n} ${plus ? '−' : '+'} ${d} = **${res}**.`,
    ],
    targetSeconds: 50,
  };
};

const addiNiveau5 = (rng: Rng): QuestionDraft => {
  const [x, y, z] = noms(rng, 3);
  const obj = rng.pick(OBJETS);
  const n = rng.int(200, 400);
  const d1 = rng.int(20, 90);
  const d2 = rng.int(20, 90);
  const xPlus = rng.int(0, 1) === 0; // « x en a d1 de plus que y »
  const zPlus = rng.int(0, 1) === 0; // « y en a d2 de plus que z »
  const yv = xPlus ? n - d1 : n + d1;
  const zv = zPlus ? yv - d2 : yv + d2;
  const autres = [n - d1 + d2, n - d1 - d2, n + d1 + d2, n + d1 - d2].filter((v) => v !== zv);
  return {
    prompt: `${x} a ${n} ${obj}. C’est ${d1} de ${xPlus ? 'plus' : 'moins'} ${que(y)}. ${y} en a ${d2} de ${zPlus ? 'plus' : 'moins'} ${que(z)}. Combien ${de(obj)} a ${z} ?`,
    answer: num(zv),
    traps: traps(r(zv), [
      [autres[0] ?? 0, `Relis chaque phrase : qui en a le plus, ${x} ou ${y} ? Et ${y} ou ${z} ?`],
      [autres[1] ?? 0, `Relis chaque phrase : qui en a le plus, ${x} ou ${y} ? Et ${y} ou ${z} ?`],
    ]),
    hint: `Cherche d’abord combien ${y} en a.`,
    steps: [
      `Lis la 1re phrase : ${y} en a ${d1} de ${xPlus ? 'moins' : 'plus'} ${que(x)}.`,
      `Calcule ${y} : ${n} ${xPlus ? '−' : '+'} ${d1} = ${yv}.`,
      `Lis la 2e phrase : ${z} en a ${d2} de ${zPlus ? 'moins' : 'plus'} ${que(y)}.`,
      `Calcule ${z} : ${yv} ${zPlus ? '−' : '+'} ${d2} = **${zv}**.`,
    ],
    targetSeconds: 80,
  };
};

// ——— Fois plus, fois moins ———

const OBJ_MULT = ['images', 'autocollants', 'cartes', 'billes', 'perles', 'timbres'] as const;

/** Nombre de départ multiple de k, pour que « fois moins » tombe juste. */
const multiple = (rng: Rng, k: number, min: number, max: number) => k * rng.int(min, max);

const multNiveau1 = (rng: Rng): QuestionDraft => {
  const [x, y] = noms(rng, 2);
  const obj = rng.pick(OBJ_MULT);
  const k = rng.int(2, 6);
  const a = multiple(rng, k, 3, 15);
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
    targetSeconds: 25,
  };
};

const multNiveau2 = (rng: Rng): QuestionDraft => {
  const [x, y] = noms(rng, 2);
  const obj = rng.pick(OBJ_MULT);
  const plus = rng.int(0, 1) === 0;
  const k = rng.int(2, 6);
  const a = multiple(rng, k, 3, 15);
  const res = plus ? a * k : a / k;
  const contraire = plus ? a / k : a * k;
  return {
    prompt: `${x} a ${a} ${obj}. ${y} en a ${k} fois ${plus ? 'plus' : 'moins'}. Combien ${de(obj)} a ${y} ?`,
    ...choice(rng, String(res), [
      {
        label: String(contraire),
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
    targetSeconds: 30,
  };
};

const multNiveau3 = (rng: Rng): QuestionDraft => {
  const [x, y] = noms(rng, 2);
  const obj = rng.pick(OBJ_MULT);
  const plus = rng.int(0, 1) === 0;
  const k = rng.int(2, 9);
  const a = multiple(rng, k, 4, 25);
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
    targetSeconds: 35,
  };
};

const multNiveau4 = (rng: Rng): QuestionDraft => {
  const [x, y] = noms(rng, 2);
  const obj = rng.pick(OBJ_MULT);
  const plus = rng.int(0, 1) === 0;
  const k = rng.int(2, 9);
  const m = rng.int(4, 25);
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
    targetSeconds: 50,
  };
};

const multNiveau5 = (rng: Rng): QuestionDraft => {
  const [x, y] = noms(rng, 2);
  const obj = rng.pick(OBJ_MULT);
  const plus = rng.int(0, 1) === 0;
  const k = rng.int(2, 6);
  const a = multiple(rng, k, 3, 15);
  const autre = plus ? a * k : a / k;
  const total = a + autre;
  return {
    prompt: `${x} a ${a} ${obj}. ${y} en a ${k} fois ${plus ? 'plus' : 'moins'}. Combien ${de(obj)} ont-ils ensemble ?`,
    answer: num(total),
    traps: traps(r(total), [
      [autre, `Ça, c’est le nombre ${de(y)}. Ajoute aussi celui de ${x}.`],
      [a + k, `On ${plus ? 'multiplie' : 'divise'} par ${k} pour trouver ${y}, puis on additionne.`],
      [
        plus ? a / k + a : a * k + a,
        `« ${k} fois ${plus ? 'plus' : 'moins'} » : on ${plus ? 'multiplie' : 'divise'} par ${k}.`,
      ],
    ]),
    hint: `Cherche d’abord ce ${que(y)} possède.`,
    steps: [
      `Cherche ce ${que(y)} possède : ${k} fois ${plus ? 'plus' : 'moins'} que ${a}.`,
      `${plus ? 'Multiplie' : 'Divise'} : ${a} ${plus ? '×' : '÷'} ${k} = ${autre}.`,
      `Additionne les deux quantités : ${a} + ${autre}.`,
      `Réponds : ils ont **${total}** ${obj}.`,
    ],
    targetSeconds: 70,
  };
};

// ——— Problèmes en plusieurs étapes ———

const etapesNiveau1 = (rng: Rng): QuestionDraft => {
  const packs = rng.int(3, 9);
  const per = rng.int(6, 12);
  const mange = rng.int(2, per - 1);
  const bon = `${packs} × ${per}`;
  return {
    prompt: `On achète ${packs} paquets de ${per} gâteaux. On en mange ${mange}. Pour savoir combien il en reste, choisis le calcul à faire en premier.`,
    ...choice(rng, bon, [
      { label: `${per} − ${mange}`, why: 'On ne connaît pas encore le nombre total de gâteaux : calcule-le d’abord.' },
      { label: `${packs} + ${per}`, why: `Il y a ${packs} paquets de ${per} : c’est une multiplication.` },
    ]),
    hint: 'Avant d’enlever les gâteaux mangés, il faut savoir combien il y en avait.',
    steps: [
      'Lis la question : on cherche ce qui reste.',
      'Pour enlever les gâteaux mangés, trouve d’abord le total.',
      `Réponds : **${bon}**.`,
    ],
    targetSeconds: 25,
  };
};

const etapesNiveau2 = (rng: Rng): QuestionDraft => {
  const packs = rng.int(3, 9);
  const per = rng.int(6, 12);
  const mange = rng.int(2, per - 1);
  const total = packs * per;
  const reste = total - mange;
  return {
    prompt: `On achète ${packs} paquets de ${per} gâteaux. On en mange ${mange}. Combien en reste-t-il ?`,
    ...choice(rng, String(reste), [
      { label: String(total), why: `N’oublie pas les ${mange} gâteaux mangés : enlève-les.` },
      { label: String(total + mange), why: 'Les gâteaux mangés ne sont plus là : enlève-les, ne les ajoute pas.' },
      { label: String(packs + per - mange), why: `Il y a ${packs} paquets de ${per} : c’est une multiplication.` },
    ]),
    hint: 'Étape 1 : combien de gâteaux en tout ? Étape 2 : enlève ceux mangés.',
    steps: [
      `Trouve le total : ${packs} × ${per} = ${total}.`,
      `Enlève les gâteaux mangés : ${total} − ${mange}.`,
      `Réponds : il en reste **${reste}**.`,
    ],
    targetSeconds: 40,
  };
};

const etapesNiveau3 = (rng: Rng): QuestionDraft => {
  const modele = rng.int(0, 2);
  if (modele === 0) {
    const p = rng.int(2, 6);
    const n = rng.int(3, 8);
    const total = p * n;
    const billet = (Math.floor(total / 10) + 1) * 10;
    const rendu = billet - total;
    return {
      prompt: `Un cahier coûte ${p} €. ${rng.pick(NAMES)} en achète ${n} et paie avec un billet de ${billet} €. Combien lui rend-on ?`,
      answer: num(rendu, '€'),
      traps: traps(r(rendu), [
        [total, 'Ça, c’est le prix des cahiers. On demande la monnaie rendue.'],
        [billet - p, `Il y a ${n} cahiers à payer, pas un seul.`],
      ]),
      hint: 'Étape 1 : le prix de tous les cahiers. Étape 2 : la monnaie.',
      steps: [
        `Trouve le prix des cahiers : ${n} × ${p} = ${total} €.`,
        `Soustrais du billet : ${billet} − ${total}.`,
        `Réponds : on rend **${rendu} €**.`,
      ],
      targetSeconds: 45,
    };
  }
  if (modele === 1) {
    const rows = rng.int(6, 12);
    const seats = rng.int(8, 20);
    const vides = rng.int(5, rows * seats - 10);
    const total = rows * seats;
    return {
      prompt: `Une salle a ${rows} rangées de ${seats} chaises. ${vides} chaises sont vides. Combien de chaises sont occupées ?`,
      answer: num(total - vides),
      traps: traps(r(total - vides), [
        [total, `N’oublie pas les ${vides} chaises vides : enlève-les.`],
        ...(rows + seats > vides
          ? [[rows + seats - vides, `Il y a ${rows} rangées de ${seats} chaises : c’est une multiplication.`] as const]
          : []),
      ]),
      hint: 'Étape 1 : combien de chaises en tout ? Étape 2 : enlève les vides.',
      steps: [
        `Trouve le total : ${rows} × ${seats} = ${total}.`,
        `Enlève les chaises vides : ${total} − ${vides}.`,
        `Réponds : **${total - vides}** chaises sont occupées.`,
      ],
      targetSeconds: 45,
    };
  }
  const caisses = rng.int(4, 9);
  const pommes = rng.int(12, 30);
  const ajoute = rng.int(10, 60);
  const total = caisses * pommes + ajoute;
  return {
    prompt: `Un marchand a ${caisses} caisses de ${pommes} pommes. Il en reçoit encore ${ajoute}. Combien de pommes a-t-il maintenant ?`,
    answer: num(total),
    traps: traps(r(total), [
      [caisses * pommes, `N’oublie pas les ${ajoute} pommes reçues : ajoute-les.`],
      [caisses + pommes + ajoute, `Il y a ${caisses} caisses de ${pommes} pommes : c’est une multiplication.`],
    ]),
    hint: 'Étape 1 : les pommes des caisses. Étape 2 : celles reçues en plus.',
    steps: [
      `Trouve les pommes des caisses : ${caisses} × ${pommes} = ${caisses * pommes}.`,
      `Ajoute les pommes reçues : ${caisses * pommes} + ${ajoute}.`,
      `Réponds : il a **${total}** pommes.`,
    ],
    targetSeconds: 45,
  };
};

const etapesNiveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const c = rng.pick([2, 3, 4, 5, 6, 8, 10]);
    const rangs = rng.int(4, 9);
    const par = rng.int(10, 40);
    const base = rangs * par;
    const nouveaux = c * rng.int(2, 9) - (base % c);
    const ajout = nouveaux <= 0 ? nouveaux + c : nouveaux;
    const total = base + ajout;
    const res = total / c;
    return {
      prompt: `Une bibliothèque a ${rangs} étagères de ${par} livres. ${ajout} livres arrivent. On les range tous dans des caisses de ${c} livres. Combien de caisses faut-il ?`,
      answer: num(res),
      traps: traps(r(res), [
        [total, `Ça, c’est le nombre de livres. Il faut les ranger par caisses de ${c}.`],
        ...(base % c === 0 ? [[base / c, `N’oublie pas les ${ajout} livres qui arrivent.`] as const] : []),
      ]),
      hint: 'Étape 1 : tous les livres. Étape 2 : mets-les en caisses.',
      steps: [
        `Trouve les livres des étagères : ${rangs} × ${par} = ${base}.`,
        `Ajoute les livres qui arrivent : ${base} + ${ajout} = ${total}.`,
        `Partage en caisses de ${c} : ${total} ÷ ${c}.`,
        `Réponds : il faut **${res}** caisses.`,
      ],
      targetSeconds: 70,
    };
  }
  for (;;) {
    const sem = rng.int(6, 12);
    const gain = rng.int(3, 9);
    const argent = gain * sem;
    const depense = rng.int(8, 30);
    const solde = argent - depense;
    const parts = [2, 3, 4, 5, 6].filter((k) => solde > 0 && solde % k === 0 && solde / k >= 3);
    if (parts.length === 0) continue;
    const k = rng.pick(parts);
    const res = solde / k;
    return {
      prompt: `${rng.pick(NAMES)} économise ${gain} € par semaine pendant ${sem} semaines. Un jeu à ${depense} € est acheté avec cet argent. Le reste est partagé en ${k} tirelires égales. Combien d’euros y a-t-il dans chaque tirelire ?`,
      answer: num(res, '€'),
      traps: traps(r(res), [
        ...(argent % k === 0
          ? [[argent / k, `N’oublie pas le jeu à ${depense} € : enlève-le avant de partager.`] as const]
          : []),
        [solde, `Ça, c’est ce qui reste avant le partage en ${k} tirelires.`],
      ]),
      hint: 'Étape 1 : tout l’argent. Étape 2 : le jeu. Étape 3 : le partage.',
      steps: [
        `Trouve l’argent économisé : ${sem} × ${gain} = ${argent} €.`,
        `Enlève le jeu : ${argent} − ${depense} = ${solde} €.`,
        `Partage en ${k} : ${solde} ÷ ${k}.`,
        `Réponds : **${res} €** par tirelire.`,
      ],
      targetSeconds: 70,
    };
  }
};

const FRUITS = ['pommes', 'poires', 'oranges', 'bananes'] as const;

const etapesNiveau5 = (rng: Rng): QuestionDraft => {
  const [f1, f2] = distinct(rng, 2, () => rng.pick(FRUITS));
  const a = rng.int(2, 6);
  const b = rng.int(2, 6);
  const p = rng.pick([150, 200, 250, 300, 350, 400, 450]);
  const q = rng.pick([150, 200, 250, 300, 350, 400, 450]);
  const total = a * p + b * q;
  return {
    prompt: `Au marché, ${a} kg ${de(f1)} à ${eur(p)} € le kg et ${b} kg ${de(f2)} à ${eur(q)} € le kg. Combien paie-t-on en tout ?`,
    answer: num(dec(total, 2), '€'),
    traps: traps(dec(total, 2), [
      [dec(a * p, 2), `N’oublie pas les ${f2}.`],
      [dec((a + b) * p, 2), `Les ${f2} n’ont pas le même prix que les ${f1}.`],
      [dec(p + q, 2), `Il y a ${a} kg et ${b} kg : multiplie chaque prix par sa masse.`],
    ]),
    hint: 'Calcule d’abord le prix de chaque fruit, puis additionne.',
    steps: [
      `Calcule le prix des ${f1} : ${a} × ${eur(p)} = ${eur(a * p)} €.`,
      `Calcule le prix des ${f2} : ${b} × ${eur(q)} = ${eur(b * q)} €.`,
      `Additionne : ${eur(a * p)} + ${eur(b * q)}.`,
      `Réponds : on paie **${eur(total)} €**.`,
    ],
    targetSeconds: 90,
  };
};

// ——— Dénombrement ———

const COMBI = [
  {
    a: 'pantalons',
    b: 't-shirts',
    ens: 'tenues',
    qte: 'de tenues',
    tous: 'tous les t-shirts',
    diff: 'différentes',
    un: 'un pantalon et un t-shirt',
    prend: 'Prends un pantalon : il va avec chaque t-shirt.',
  },
  {
    a: 'entrées',
    b: 'plats',
    ens: 'menus',
    qte: 'de menus',
    tous: 'tous les plats',
    diff: 'différents',
    un: 'une entrée et un plat',
    prend: 'Prends une entrée : elle va avec chaque plat.',
  },
  {
    a: 'cônes',
    b: 'parfums',
    ens: 'glaces',
    qte: 'de glaces',
    tous: 'tous les parfums',
    diff: 'différentes',
    un: 'un cône et un parfum',
    prend: 'Prends un cône : il va avec chaque parfum.',
  },
  {
    a: 'bonnets',
    b: 'écharpes',
    ens: 'ensembles',
    qte: 'd’ensembles',
    tous: 'toutes les écharpes',
    diff: 'différents',
    un: 'un bonnet et une écharpe',
    prend: 'Prends un bonnet : il va avec chaque écharpe.',
  },
  {
    a: 'maillots',
    b: 'shorts',
    ens: 'équipements',
    qte: 'd’équipements',
    tous: 'tous les shorts',
    diff: 'différents',
    un: 'un maillot et un short',
    prend: 'Prends un maillot : il va avec chaque short.',
  },
] as const;

const denNiveau1 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(COMBI);
  const [na, nb] = rng.pick([
    [2, 3],
    [3, 2],
    [3, 3],
  ] as const);
  return {
    prompt: `Un magasin a ${na} ${c.a} et ${nb} ${c.b}. Combien ${c.qte} ${c.diff} peut-on composer avec ${c.un} ?`,
    ...choice(rng, String(na * nb), [
      { label: String(na + nb), why: `Chaque choix de départ va avec ${c.tous} : on multiplie.` },
      { label: String(na), why: `Ça, c’est le nombre ${de(c.a)}. Chacun va avec plusieurs ${c.b}.` },
    ]),
    hint: 'Pour un seul choix du premier objet, combien de choix pour le second ?',
    steps: [
      c.prend,
      `Compte : ${nb} possibilités pour chaque choix de départ.`,
      `Multiplie : ${na} × ${nb} = **${na * nb}**.`,
    ],
    targetSeconds: 25,
  };
};

const denNiveau2 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const c = rng.pick(COMBI);
    const na = rng.int(3, 6);
    const nb = rng.int(3, 6);
    const valeurs = [na * nb, na + nb, na * (nb - 1), (na + 1) * nb];
    if (new Set(valeurs).size < 4) continue;
    return {
      prompt: `Un magasin a ${na} ${c.a} et ${nb} ${c.b}. Combien ${c.qte} ${c.diff} peut-on composer avec ${c.un} ?`,
      ...choice(rng, String(na * nb), [
        { label: String(na + nb), why: `Chaque choix de départ va avec ${c.tous} : on multiplie.` },
        { label: String(na * (nb - 1)), why: `Chaque choix de départ va avec ${nb} ${c.b}, pas ${nb - 1}.` },
        { label: String((na + 1) * nb), why: `Il y a ${na} ${c.a}, pas ${na + 1}.` },
      ]),
      hint: 'Pour un seul choix du premier objet, combien de choix pour le second ?',
      steps: [
        c.prend,
        `Compte : ${nb} possibilités pour chaque choix de départ.`,
        `Il y a ${na} choix de départ : multiplie.`,
        `Réponds : ${na} × ${nb} = **${na * nb}**.`,
      ],
      targetSeconds: 35,
    };
  }
};

const denNiveau3 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(COMBI);
  const na = rng.int(4, 9);
  const nb = rng.int(4, 9);
  return {
    prompt: `Un magasin a ${na} ${c.a} et ${nb} ${c.b}. Combien ${c.qte} ${c.diff} peut-on composer avec ${c.un} ?`,
    answer: num(na * nb),
    traps: traps(r(na * nb), [
      [na + nb, `Chaque choix de départ va avec ${c.tous} : on multiplie.`],
      [na * (nb - 1), `Il y a ${nb} ${c.b} pour chaque choix de départ.`],
    ]),
    hint: 'Pour un seul choix du premier objet, combien de choix pour le second ?',
    steps: [
      c.prend,
      `Compte : ${nb} possibilités pour chaque choix de départ.`,
      `Multiplie : ${na} × ${nb} = **${na * nb}**.`,
    ],
    targetSeconds: 35,
  };
};

const TROIS = [
  {
    a: 'pantalons',
    b: 't-shirts',
    c: 'casquette',
    cs: 'casquettes',
    ens: 'tenues',
    qte: 'de tenues',
    diff: 'différentes',
    un: 'un pantalon, un t-shirt et une casquette',
  },
  {
    a: 'entrées',
    b: 'plats',
    c: 'dessert',
    cs: 'desserts',
    ens: 'menus',
    qte: 'de menus',
    diff: 'différents',
    un: 'une entrée, un plat et un dessert',
  },
  {
    a: 'cônes',
    b: 'parfums',
    c: 'sauce',
    cs: 'sauces',
    ens: 'glaces',
    qte: 'de glaces',
    diff: 'différentes',
    un: 'un cône, un parfum et une sauce',
  },
] as const;

const denNiveau4 = (rng: Rng): QuestionDraft => {
  const t = rng.pick(TROIS);
  const na = rng.int(2, 5);
  const nb = rng.int(2, 5);
  const nc = rng.int(2, 5);
  const res = na * nb * nc;
  return {
    prompt: `Un magasin a ${na} ${t.a}, ${nb} ${t.b} et ${nc} ${t.cs}. Combien ${t.qte} ${t.diff} peut-on composer avec ${t.un} ?`,
    answer: num(res),
    traps: traps(r(res), [
      [na + nb + nc, 'Chaque choix va avec tous les autres : on multiplie.'],
      [na * nb, `N’oublie pas les ${nc} ${t.cs} : chaque possibilité va avec chacune.`],
    ]),
    hint: 'Compte d’abord avec deux objets, puis ajoute le troisième.',
    steps: [
      `Compte d’abord les ${t.a} avec les ${t.b} : ${na} × ${nb} = ${na * nb}.`,
      `Chaque possibilité va avec chaque ${t.c} : multiplie par ${nc}.`,
      `Calcule : ${na * nb} × ${nc} = **${res}**.`,
    ],
    targetSeconds: 50,
  };
};

const DUELS = [
  {
    q: (n: number) =>
      `${n} équipes jouent un tournoi. Chaque équipe joue une fois contre chacune des autres. Combien de matchs sont joués ?`,
    chaque: (n: number) => `Compte : chaque équipe joue contre les ${n - 1} autres.`,
    fois2: 'Un match oppose deux équipes : il est compté deux fois.',
  },
  {
    q: (n: number) =>
      `${n} amis se retrouvent. Chacun serre la main de chacun des autres, une seule fois. Combien de poignées de main y a-t-il ?`,
    chaque: (n: number) => `Compte : chaque ami serre la main des ${n - 1} autres.`,
    fois2: 'Une poignée de main relie deux amis : elle est comptée deux fois.',
  },
  {
    q: (n: number) =>
      `${n} joueurs de ping-pong se rencontrent. Chaque joueur affronte chacun des autres une seule fois. Combien de parties y a-t-il ?`,
    chaque: (n: number) => `Compte : chaque joueur affronte les ${n - 1} autres.`,
    fois2: 'Une partie oppose deux joueurs : elle est comptée deux fois.',
  },
] as const;

const denNiveau5 = (rng: Rng): QuestionDraft => {
  const d = rng.pick(DUELS);
  const n = rng.int(4, 8);
  const res = (n * (n - 1)) / 2;
  return {
    prompt: d.q(n),
    answer: num(res),
    traps: traps(r(res), [
      [n * (n - 1), 'Chaque rencontre est comptée deux fois : divise par 2.'],
      [n * n, 'Personne ne se rencontre lui-même, et chaque rencontre compte une seule fois.'],
      [n + (n - 1), 'Il faut compter toutes les rencontres : multiplie.'],
    ]),
    hint: 'Compte les rencontres d’un seul, puis pense à celles comptées en double.',
    steps: [
      d.chaque(n),
      `Multiplie : ${n} × ${n - 1} = ${n * (n - 1)}.`,
      `${d.fois2} Divise par 2.`,
      `Réponds : **${res}**.`,
    ],
    targetSeconds: 70,
  };
};

// ——— Optimisation ———

/** « 1 œuf », « 3 œufs ». */
const mot = (n: number, singulier: string): string => `${singulier}${n > 1 ? 's' : ''}`;

const RANGEMENTS = [
  { objets: 'livres', objet: 'livre', cont: 'cartons', un: 'un carton', pleins: 'pleins', seul: 'Un seul carton' },
  { objets: 'billes', objet: 'bille', cont: 'sachets', un: 'un sachet', pleins: 'pleins', seul: 'Un seul sachet' },
  { objets: 'œufs', objet: 'œuf', cont: 'boîtes', un: 'une boîte', pleins: 'pleines', seul: 'Une seule boîte' },
  { objets: 'photos', objet: 'photo', cont: 'albums', un: 'un album', pleins: 'pleins', seul: 'Un seul album' },
] as const;

/** Nombre n = cap × q + reste, avec 0 < reste < cap. */
const rangement = (rng: Rng, capMin: number, capMax: number, qMin: number, qMax: number) => {
  const cap = rng.int(capMin, capMax);
  const q = rng.int(qMin, qMax);
  const reste = rng.int(1, cap - 1);
  return { cap, q, reste, n: cap * q + reste };
};

const optNiveau1 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(RANGEMENTS);
  const { cap, q, reste, n } = rangement(rng, 4, 8, 2, 6);
  return {
    prompt: `On range ${n} ${c.objets} dans des ${c.cont} de ${cap} ${c.objets} au maximum. Combien ${de(c.cont)} faut-il au minimum ?`,
    ...choice(rng, String(q + 1), [
      { label: String(q), why: `Il reste ${reste} ${mot(reste, c.objet)} : il faut ${c.un} de plus.` },
      { label: String(q + 2), why: `${c.seul} de plus suffit : il ne reste que ${reste} ${mot(reste, c.objet)}.` },
    ]),
    hint: `Remplis chaque ${c.cont.slice(0, -1)} au maximum, puis regarde s’il reste quelque chose.`,
    steps: [
      `Divise ${n} par ${cap} : ${n} = ${cap} × ${q} + ${reste}.`,
      `Remarque : ${q} ${c.cont} ${c.pleins}, et il reste ${reste} ${mot(reste, c.objet)}.`,
      `Réponds : il faut **${q + 1}** ${c.cont}.`,
    ],
    targetSeconds: 30,
  };
};

const optNiveau2 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const c = rng.pick(RANGEMENTS);
    const { cap, q, reste, n } = rangement(rng, 5, 9, 3, 9);
    if (new Set([q + 1, q, q + 2, reste]).size < 4) continue;
    return {
      prompt: `On range ${n} ${c.objets} dans des ${c.cont} de ${cap} ${c.objets} au maximum. Combien ${de(c.cont)} faut-il au minimum ?`,
      ...choice(rng, String(q + 1), [
        { label: String(q), why: `Il reste ${reste} ${mot(reste, c.objet)} : il faut ${c.un} de plus.` },
        { label: String(q + 2), why: `${c.seul} de plus suffit : il ne reste que ${reste} ${mot(reste, c.objet)}.` },
        { label: String(reste), why: `Ça, c’est le nombre ${de(c.objets)} qui restent. On cherche des ${c.cont}.` },
      ]),
      hint: `Remplis chaque ${c.cont.slice(0, -1)} au maximum, puis regarde s’il reste quelque chose.`,
      steps: [
        `Divise ${n} par ${cap} : ${n} = ${cap} × ${q} + ${reste}.`,
        `Remarque : ${q} ${c.cont} ${c.pleins}, et il reste ${reste} ${mot(reste, c.objet)}.`,
        `Ajoute ${c.un} pour le reste : ${reste} ${mot(reste, c.objet)}.`,
        `Réponds : il faut **${q + 1}** ${c.cont}.`,
      ],
      targetSeconds: 40,
    };
  }
};

const optNiveau3 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(RANGEMENTS);
  const { cap, q, reste, n } = rangement(rng, 6, 12, 4, 10);
  return {
    prompt: `On range ${n} ${c.objets} dans des ${c.cont} de ${cap} ${c.objets} au maximum. Combien ${de(c.cont)} faut-il au minimum ?`,
    answer: num(q + 1),
    traps: traps(r(q + 1), [
      [q, `Il reste ${reste} ${mot(reste, c.objet)} : il faut ${c.un} de plus.`],
      [q + 2, `${c.seul} de plus suffit : il ne reste que ${reste} ${mot(reste, c.objet)}.`],
    ]),
    hint: `Combien ${de(c.cont)} ${c.pleins} ? Reste-t-il quelque chose ?`,
    steps: [
      `Divise ${n} par ${cap} : ${n} = ${cap} × ${q} + ${reste}.`,
      `Remarque : ${q} ${c.cont} ${c.pleins}, et il reste ${reste} ${mot(reste, c.objet)}.`,
      `Ajoute ${c.un} pour le reste : ${reste} ${mot(reste, c.objet)}.`,
      `Réponds : il faut **${q + 1}** ${c.cont}.`,
    ],
    targetSeconds: 45,
  };
};

const TRANSPORTS = [
  { a: 'élèves', b: 'adultes', cont: 'minibus', un: 'un minibus', chaque: 'Chaque minibus' },
  { a: 'filles', b: 'garçons', cont: 'bateaux', un: 'un bateau', chaque: 'Chaque bateau' },
  { a: 'enfants', b: 'parents', cont: 'voitures', un: 'une voiture', chaque: 'Chaque voiture' },
] as const;

const optNiveau4 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(TRANSPORTS);
  const cap = rng.int(6, 9);
  const q = rng.int(2, 5);
  const reste = rng.int(1, cap - 1);
  const total = cap * q + reste;
  const b = rng.int(2, Math.min(8, total - 6));
  const a = total - b;
  return {
    prompt: `${a} ${c.a} et ${b} ${c.b} partent en sortie. ${c.chaque} transporte ${cap} personnes au maximum. Combien ${de(c.cont)} faut-il au minimum ?`,
    answer: num(q + 1),
    traps: traps(r(q + 1), [
      [Math.ceil(a / cap), `N’oublie pas les ${b} ${c.b} : ils prennent aussi place.`],
      [q, `Il reste ${reste} ${mot(reste, 'personne')} : il faut ${c.un} de plus.`],
    ]),
    hint: 'Compte d’abord toutes les personnes ensemble.',
    steps: [
      `Additionne les personnes : ${a} + ${b} = ${total}.`,
      `Divise par ${cap} : ${total} = ${cap} × ${q} + ${reste}.`,
      `Ajoute ${c.un} pour le reste : ${reste} ${mot(reste, 'personne')}.`,
      `Réponds : il faut **${q + 1}** ${c.cont}.`,
    ],
    targetSeconds: 60,
  };
};

const BUDGETS = [
  {
    lieu: 'une journée au parc',
    fixe: 'Le trajet en bus coûte',
    nom: 'le trajet en bus',
    var: 'chaque tour de manège',
    vars: 'tours de manège',
  },
  {
    lieu: 'une sortie à la fête foraine',
    fixe: 'L’entrée coûte',
    nom: 'l’entrée',
    var: 'chaque jeton',
    vars: 'jetons',
  },
  {
    lieu: 'une après-midi au bowling',
    fixe: 'La location des chaussures coûte',
    nom: 'la location des chaussures',
    var: 'chaque partie',
    vars: 'parties',
  },
] as const;

const optNiveau5 = (rng: Rng): QuestionDraft => {
  const b = rng.pick(BUDGETS);
  const p = rng.int(2, 5);
  const q = rng.int(3, 9);
  const reste = rng.int(1, p - 1);
  const fixe = rng.int(2, 6);
  const budget = fixe + p * q + reste;
  return {
    prompt: `${rng.pick(NAMES)} a ${budget} € pour ${b.lieu}. ${b.fixe} ${fixe} € et ${b.var} coûte ${p} €. Combien de ${b.vars} peut-on payer au maximum ?`,
    answer: num(q),
    traps: traps(r(q), [
      [Math.floor(budget / p), `N’oublie pas de payer d’abord ${b.nom} : ${fixe} €.`],
      [q + 1, `Il reste ${reste} € : ce n’est pas assez pour un de plus à ${p} €.`],
    ]),
    hint: 'Retire d’abord ce qu’il faut payer une seule fois.',
    steps: [
      `Soustrais ce qui est payé une fois : ${budget} − ${fixe} = ${budget - fixe} €.`,
      `Divise par ${p} : ${budget - fixe} = ${p} × ${q} + ${reste}.`,
      `Remarque : il reste ${reste} €, pas assez pour un de plus.`,
      `Réponds : au maximum **${q}**.`,
    ],
    targetSeconds: 70,
  };
};

/** Les cinq notions du chapitre « Résoudre des problèmes », avec les identifiants d'origine. */
export function problemesCm1({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  const skills = [
    N(
      id('problemes-additifs'),
      'Problèmes : parties et tout, comparaison',
      'Résoudre des problèmes additifs en une étape des types « parties-tout » et « comparaison »',
      [
        'Le tout est la **somme** des parties. Une partie, c’est le tout moins l’autre partie.',
        'Attention : « de plus » ne veut pas toujours dire addition !',
      ],
      parNiveau([addiNiveau1, addiNiveau2, addiNiveau3, addiNiveau4, addiNiveau5]),
    ),
    N(
      id('problemes-multiplicatifs'),
      'Problèmes : fois plus, fois moins',
      'Résoudre des problèmes de comparaison multiplicative',
      ['« 3 fois plus » : on multiplie par 3. « 3 fois moins » : on divise par 3.'],
      parNiveau([multNiveau1, multNiveau2, multNiveau3, multNiveau4, multNiveau5]),
    ),
    N(
      id('problemes-etapes'),
      'Problèmes en plusieurs étapes',
      'Résoudre des problèmes mixtes en deux ou trois étapes',
      ['Lis bien la question, puis cherche les étapes : ce qu’il faut calculer d’abord pour pouvoir répondre.'],
      parNiveau([etapesNiveau1, etapesNiveau2, etapesNiveau3, etapesNiveau4, etapesNiveau5]),
    ),
    N(
      id('denombrement'),
      'Problèmes de dénombrement',
      'Résoudre des problèmes de dénombrement',
      ['3 pantalons et 4 t-shirts : pour chaque pantalon, 4 t-shirts possibles. Donc 3 × 4 = 12 tenues.'],
      parNiveau([denNiveau1, denNiveau2, denNiveau3, denNiveau4, denNiveau5]),
    ),
    N(
      id('optimisation'),
      'Problèmes d’optimisation',
      'Résoudre des problèmes d’optimisation',
      [
        '« Le moins possible de boîtes » : remplis chaque boîte au maximum. S’il reste des objets, ajoute une boîte.',
        '« Au maximum » : on ignore le **reste**, trop petit pour un de plus.',
      ],
      parNiveau([optNiveau1, optNiveau2, optNiveau3, optNiveau4, optNiveau5]),
    ),
  ];
  return skills.map((s) => ({ ...s, version: 2 }));
}
