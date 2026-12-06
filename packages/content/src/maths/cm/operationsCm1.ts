import { choice, num, traps } from '../../build.ts';
import { dec, fmt, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { big, NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Les quatre opérations » au CM1, 5 niveaux (lot ma-cm1-n03). Programme du cycle 3 (17 avril 2025) :
 * poser en colonnes additions et soustractions de décimaux (centièmes au plus), multiplications de deux entiers,
 * divisions euclidiennes à diviseur d'un chiffre, estimer un résultat, calculs avec parenthèses.
 */

// ——— Outils : nombres décimaux écrits en centièmes ———

/** Centièmes → écriture décimale (865 → « 8,65 »). */
const ec = (c: number) => fmt(dec(c, 2));
/** Nombre de chiffres utiles après la virgule d'un nombre donné en centièmes. */
const nbDec = (c: number) => (c % 100 === 0 ? 0 : c % 10 === 0 ? 1 : 2);
/** Chiffres tapés sans la virgule (3,4 → 34). */
const frappe = (c: number) => c / 10 ** (2 - nbDec(c));
/** Écriture avec exactement `d` chiffres après la virgule (3,4 → « 3,40 »). */
const pad = (c: number, d: number) => (c / 100).toFixed(d).replace('.', ',');
/** Prix en euros avec deux chiffres après la virgule (1050 → « 10,50 »). */
const eur = (c: number) => (c % 100 === 0 ? String(c / 100) : pad(c, 2));

/** Décimal en centièmes : partie entière dans [min, max], `d` chiffres après la virgule, dernier chiffre non nul. */
function mesure(rng: Rng, min: number, max: number, d: 0 | 1 | 2): number {
  const e = rng.int(min, max) * 100;
  if (d === 0) return e;
  if (d === 1) return e + rng.int(1, 9) * 10;
  for (;;) {
    const f = rng.int(1, 99);
    if (f % 10 !== 0) return e + f;
  }
}

/** Erreur typique : les chiffres sont alignés à droite, sans tenir compte de la virgule. */
const decale = (a: number, b: number, op: '+' | '−') =>
  dec(op === '+' ? frappe(a) + frappe(b) : Math.abs(frappe(a) - frappe(b)), Math.max(nbDec(a), nbDec(b)));
/** Erreur typique de la soustraction : on retranche le petit chiffre du grand dans chaque colonne. */
const sansRetenue = (a: number, b: number) => {
  let v = 0;
  for (let i = 0; i < 6; i++) {
    const w = 10 ** i;
    v += Math.abs((Math.floor(a / w) % 10) - (Math.floor(b / w) % 10)) * w;
  }
  return dec(v, 2);
};

// ——— Additionner et soustraire des décimaux ———

const addNiveau1 = (rng: Rng): QuestionDraft => {
  // Parties entières de longueurs différentes : ni « à gauche » ni « à droite » ne conviennent.
  const court = mesure(rng, 1, 9, rng.pick([1, 2] as const));
  const long = mesure(rng, 10, 99, court % 10 === 0 ? 2 : 1);
  const [x, y] = rng.int(0, 1) === 0 ? [court, long] : [long, court];
  const bon = 'Les virgules';
  return {
    prompt: `Pour poser ${ec(x)} + ${ec(y)}, choisis ce qu’il faut mettre l’un sous l’autre.`,
    ...choice(rng, bon, [
      {
        label: 'Les derniers chiffres, à droite',
        why: `Les derniers chiffres de ${ec(x)} et de ${ec(y)} n’ont pas la même valeur.`,
      },
      {
        label: 'Les premiers chiffres, à gauche',
        why: `Les premiers chiffres de ${ec(x)} et de ${ec(y)} n’ont pas la même valeur.`,
      },
    ]),
    hint: 'Dans une colonne, il faut des chiffres de même valeur.',
    steps: [
      `Regarde ${ec(x)} et ${ec(y)} : leurs chiffres n’ont pas tous la même valeur.`,
      'Additionne toujours des chiffres de même valeur : unités avec unités.',
      'Pose les nombres pour que les virgules soient l’une sous l’autre.',
      `Réponds : **${bon}**.`,
    ],
    targetSeconds: 20,
  };
};

const addNiveau2 = (rng: Rng): QuestionDraft => {
  const a = mesure(rng, 1, 60, 1);
  const b = mesure(rng, 1, 60, 2);
  const s = a + b;
  const ordre = Math.round(s / 100);
  return {
    prompt: `Choisis le résultat de ${ec(a)} + ${ec(b)}.`,
    ...choice(rng, ec(s), [
      { label: fmt(decale(a, b, '+')), why: 'Tu as additionné les chiffres de droite sans aligner les virgules.' },
      { label: fmt(dec(s, 1)), why: `La virgule est mal placée : le résultat est proche de ${ordre}.` },
      { label: String(frappe(a) + frappe(b)), why: `Tu as oublié la virgule : le résultat est proche de ${ordre}.` },
    ]),
    hint: 'Écris le même nombre de chiffres après la virgule dans les deux nombres.',
    steps: [
      `Écris ${pad(a, 2)} et ${pad(b, 2)} avec deux chiffres après la virgule.`,
      'Pose l’addition : virgule sous virgule.',
      'Additionne de droite à gauche, colonne par colonne.',
      `Réponds : ${ec(a)} + ${ec(b)} = **${ec(s)}**.`,
    ],
    targetSeconds: 30,
  };
};

const addNiveau3 = (rng: Rng): QuestionDraft => {
  const da = rng.pick([1, 2] as const);
  const db = rng.pick([0, 1, 2] as const);
  const a = mesure(rng, 1, 99, da);
  const b = mesure(rng, 1, 99, db === da ? (da === 1 ? 2 : 1) : db);
  const s = a + b;
  const d = Math.max(nbDec(a), nbDec(b));
  return {
    prompt: `Calcule ${ec(a)} + ${ec(b)}.`,
    answer: num(dec(s, 2)),
    traps: traps(dec(s, 2), [
      [decale(a, b, '+'), 'Tu as aligné les chiffres de droite : aligne plutôt les virgules.'],
      [frappe(a) + frappe(b), 'Tu as oublié la virgule dans le résultat.'],
    ]),
    hint: 'Pose l’addition en alignant les virgules.',
    steps: [
      `Écris ${pad(a, d)} et ${pad(b, d)} avec ${d} chiffre${d > 1 ? 's' : ''} après la virgule.`,
      'Pose l’addition : virgule sous virgule.',
      'Additionne de droite à gauche. Pense aux retenues.',
      `Réponds : ${ec(a)} + ${ec(b)} = **${ec(s)}**.`,
    ],
    targetSeconds: 40,
  };
};

const addNiveau4 = (rng: Rng): QuestionDraft => {
  const b = mesure(rng, 1, 49, rng.pick([1, 2] as const));
  const entier = rng.int(0, 1) === 0;
  const haut = Math.floor(b / 100) + 1;
  const a = entier ? rng.int(haut, haut + 40) * 100 : mesure(rng, haut, haut + 40, nbDec(b) === 1 ? 2 : 1);
  const s = a - b;
  const d = Math.max(nbDec(a), nbDec(b));
  return {
    prompt: `Calcule ${ec(a)} − ${ec(b)}.`,
    answer: num(dec(s, 2)),
    traps: traps(dec(s, 2), [
      [decale(a, b, '−'), 'Tu as aligné les chiffres de droite : aligne plutôt les virgules.'],
      [sansRetenue(a, b), 'Dans chaque colonne, le plus grand chiffre doit rester en haut : utilise la retenue.'],
    ]),
    hint: 'Complète avec des zéros, puis pose la soustraction.',
    steps: [
      `Complète avec des zéros : ${pad(a, d)} et ${pad(b, d)}.`,
      'Pose la soustraction : virgule sous virgule.',
      'Soustrais de droite à gauche. Utilise les retenues.',
      `Réponds : ${ec(a)} − ${ec(b)} = **${ec(s)}**.`,
    ],
    targetSeconds: 50,
  };
};

const ACHATS = [
  ['un cahier', 'un stylo'],
  ['un jus', 'un gâteau'],
  ['une règle', 'une gomme'],
  ['un livre', 'un marque-page'],
  ['une glace', 'une bouteille d’eau'],
] as const;

const addNiveau5 = (rng: Rng): QuestionDraft => {
  const [x, y] = rng.pick(ACHATS);
  const p = mesure(rng, 1, 8, 2);
  const q = mesure(rng, 1, 8, rng.pick([1, 2] as const));
  const total = p + q;
  const billet = (total < 1000 ? rng.pick([10, 20]) : 20) * 100;
  const rendu = billet - total;
  return {
    prompt: `${rng.pick(NAMES)} achète ${x} à ${eur(p)} € et ${y} à ${eur(q)} €. Avec un billet de ${billet / 100} €, combien lui rend-on ?`,
    answer: num(dec(rendu, 2), '€'),
    traps: traps(dec(rendu, 2), [
      [dec(total, 2), 'Ça, c’est le prix des deux achats. On demande la monnaie rendue.'],
      [dec(billet - p, 2), 'N’oublie pas le deuxième achat.'],
      [decale(billet, total, '−'), 'Aligne les virgules avant de soustraire.'],
    ]),
    hint: 'Additionne les deux prix, puis compare avec le billet.',
    steps: [
      `Additionne les deux prix : ${eur(p)} + ${eur(q)} = ${eur(total)}.`,
      `Soustrais cette somme du billet : ${billet / 100} − ${eur(total)}.`,
      `Réponds : on rend **${eur(rendu)} €**.`,
    ],
    targetSeconds: 70,
  };
};

// ——— Multiplier deux entiers ———

/** Nombre dont le chiffre des unités vaut au moins 3 (la retenue existe). */
const multNiveau1 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const t = rng.int(1, 9);
    const u = rng.int(3, 9);
    const b = rng.int(4, 9);
    const a = 10 * t + u;
    const res = a * b;
    const retenue = Math.floor((u * b) / 10);
    const sans = res - 10 * retenue;
    if (a + b === sans) continue;
    return {
      prompt: `Choisis le résultat de ${a} × ${b}.`,
      ...choice(rng, big(res), [
        { label: big(sans), why: 'Tu as oublié la retenue des unités.' },
        { label: big(a + b), why: 'C’est une multiplication, pas une addition.' },
      ]),
      hint: 'Multiplie d’abord les unités, puis les dizaines.',
      steps: [
        `Multiplie les unités : ${u} × ${b} = ${u * b}.`,
        `Écris ${(u * b) % 10} et garde la retenue ${retenue}.`,
        `Multiplie les dizaines : ${t} × ${b} = ${t * b}, puis ajoute ${retenue}.`,
        `Réponds : ${a} × ${b} = **${big(res)}**.`,
      ],
      targetSeconds: 30,
    };
  }
};

const multNiveau2 = (rng: Rng): QuestionDraft => {
  const a = rng.int(12, 99);
  const t = rng.int(1, 9);
  // Évite 19 : a × (1 + 9) et a × 10 donneraient la même proposition.
  const u = t === 1 ? rng.int(2, 8) : rng.int(2, 9);
  const b = 10 * t + u;
  const res = a * b;
  return {
    prompt: `Choisis le résultat de ${a} × ${b}.`,
    ...choice(rng, big(res), [
      {
        label: big(a * (t + u)),
        why: `Pour les dizaines, multiplie par ${t * 10} : n’oublie pas le décalage d’un rang.`,
      },
      { label: big(a * u), why: `Il manque la ligne des dizaines : ${a} × ${t * 10}.` },
      { label: big(a * t * 10), why: `Il manque la ligne des unités : ${a} × ${u}.` },
    ]),
    hint: 'Pose deux lignes : une pour les unités, une pour les dizaines.',
    steps: [
      `Multiplie ${a} par les unités : ${a} × ${u} = ${a * u}.`,
      `Multiplie ${a} par les dizaines : ${a} × ${t * 10} = ${a * t * 10}.`,
      `Additionne les deux lignes : ${a * u} + ${a * t * 10}.`,
      `Réponds : ${a} × ${b} = **${big(res)}**.`,
    ],
    targetSeconds: 50,
  };
};

const multSteps = (a: number, b: number, extra = ''): string[] => {
  const t = Math.floor(b / 10);
  const u = b % 10;
  return [
    `Pose la multiplication : ${a} au-dessus de ${b}.${extra}`,
    `Multiplie ${a} par les unités : ${a} × ${u} = ${big(a * u)}.`,
    `Multiplie ${a} par les dizaines : ${a} × ${t * 10} = ${big(a * t * 10)}.`,
    `Additionne : ${big(a * u)} + ${big(a * t * 10)} = **${big(a * b)}**.`,
  ];
};

const multNiveau3 = (rng: Rng): QuestionDraft => {
  const a = 100 * rng.int(1, 9) + 10 * rng.int(1, 9) + rng.int(1, 9);
  const t = rng.int(1, 9);
  const u = rng.int(2, 9);
  const b = 10 * t + u;
  const res = a * b;
  return {
    prompt: `Calcule ${a} × ${b}.`,
    answer: num(res),
    traps: traps(r(res), [
      [a * (t + u), 'Tu as oublié de décaler la ligne des dizaines d’un rang.'],
      [a * u, 'Il manque la ligne des dizaines.'],
      [a + b, 'C’est une multiplication, pas une addition.'],
    ]),
    hint: 'Multiplie par les unités, puis par les dizaines, puis additionne.',
    steps: multSteps(a, b),
    targetSeconds: 70,
  };
};

const multNiveau4 = (rng: Rng): QuestionDraft => {
  const h = rng.int(1, 9);
  const z = rng.int(1, 9);
  const a = 100 * h + z;
  const t = rng.int(1, 9);
  const u = rng.int(2, 9);
  const b = 10 * t + u;
  const res = a * b;
  return {
    prompt: `Calcule ${a} × ${b}.`,
    answer: num(res),
    traps: traps(r(res), [
      [a * (t + u), 'Tu as oublié de décaler la ligne des dizaines d’un rang.'],
      [(10 * h + z) * b, `Le 0 de ${a} compte : c’est 0 dizaine, pas ${a} sans le 0.`],
      [a * u, 'Il manque la ligne des dizaines.'],
    ]),
    hint: 'Garde bien le 0 du milieu, comme n’importe quel chiffre.',
    steps: multSteps(a, b, ' Garde le 0 de ce nombre.'),
    targetSeconds: 80,
  };
};

const CONTEXTES_MULT = [
  {
    min: 120,
    max: 480,
    bmin: 12,
    bmax: 40,
    f: (a: number, b: number) => `Un stade a ${b} tribunes de ${a} places. Combien de places y a-t-il en tout ?`,
  },
  {
    min: 100,
    max: 500,
    bmin: 12,
    bmax: 48,
    f: (a: number, b: number) => `Une école commande ${b} paquets de ${a} feuilles. Combien de feuilles reçoit-elle ?`,
  },
  {
    min: 110,
    max: 320,
    bmin: 12,
    bmax: 30,
    f: (a: number, b: number) => `Un parking a ${b} étages de ${a} places. Combien de places a-t-il en tout ?`,
  },
  {
    min: 120,
    max: 480,
    bmin: 12,
    bmax: 40,
    f: (a: number, b: number) =>
      `Un livre de ${a} pages est imprimé en ${b} exemplaires. Combien de pages cela fait-il en tout ?`,
  },
] as const;

const multNiveau5 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CONTEXTES_MULT);
  const a = rng.int(c.min, c.max);
  let b = rng.int(c.bmin, c.bmax);
  while (b % 10 === 0) b = rng.int(c.bmin, c.bmax);
  const t2 = Math.floor(b / 10);
  const u2 = b % 10;
  const res = a * b;
  return {
    prompt: c.f(a, b),
    answer: num(res),
    traps: traps(r(res), [
      [a + b, 'Il y a plusieurs groupes de même taille : c’est une multiplication.'],
      [a * (t2 + u2), 'Tu as oublié de décaler la ligne des dizaines d’un rang.'],
    ]),
    hint: 'Combien de groupes ? Combien dans chaque groupe ?',
    steps: [
      `Cherche l’opération : ${b} groupes de ${a}, donc ${b} × ${a}.`,
      `Calcule : ${a} × ${u2} = ${big(a * u2)}, puis ${a} × ${t2 * 10} = ${big(a * t2 * 10)}.`,
      `Additionne les deux résultats : ${big(a * u2)} + ${big(a * t2 * 10)}.`,
      `Réponds : le total est **${big(res)}**.`,
    ],
    targetSeconds: 80,
  };
};

// ——— Division euclidienne ———

const divNiveau1 = (rng: Rng): QuestionDraft => {
  const d = rng.int(2, 9);
  const q = rng.int(d + 1, 15);
  const rest = rng.int(1, d - 1);
  const n = d * q + rest;
  return {
    prompt: `${n} = ${d} × ${q} + ${rest}. Choisis le reste de la division de ${n} par ${d}.`,
    ...choice(rng, String(rest), [
      { label: String(q), why: `${q} est le quotient : le nombre de paquets de ${d}.` },
      { label: String(d), why: `${d} est le diviseur : la taille d’un paquet.` },
    ]),
    hint: 'Cherche le nombre qui reste après les paquets pleins.',
    steps: [
      `Lis l’égalité : ${n} = ${d} × ${q} + ${rest}.`,
      `Repère le nombre ajouté à la fin : ce qui reste après ${d} × ${q}.`,
      `Réponds : le reste est **${rest}**.`,
    ],
    targetSeconds: 20,
  };
};

const divNiveau2 = (rng: Rng): QuestionDraft => {
  const d = rng.int(3, 9);
  const q = rng.int(d + 1, 30);
  const rest = rng.int(1, d - 1);
  const n = d * q + rest;
  const bon = `${n} = ${d} × ${q} + ${rest}`;
  return {
    prompt: `Choisis la bonne écriture de la division de ${n} par ${d}.`,
    ...choice(rng, bon, [
      {
        label: `${n} = ${d} × ${q + 1} + ${rest}`,
        why: `${d} × ${q + 1} + ${rest} = ${d * (q + 1) + rest}, ce n’est pas ${n}.`,
      },
      { label: `${n} = ${d} × ${q}`, why: `${d} × ${q} = ${d * q}, pas ${n} : il reste ${rest}.` },
      {
        label: `${n} = ${d} × ${rest} + ${q}`,
        why: `Le quotient ${q} est le nombre de paquets : multiplie-le par ${d}.`,
      },
    ]),
    hint: 'Les paquets pleins, puis ce qui reste.',
    steps: [
      `Cherche le plus grand multiple de ${d} qui ne dépasse pas ${n}.`,
      `Compare : ${d} × ${q} = ${d * q}. Mais ${d} × ${q + 1} = ${d * (q + 1)} dépasse ${n}.`,
      `Calcule le reste : ${n} − ${d * q} = ${rest}.`,
      `Réponds : **${bon}**.`,
    ],
    targetSeconds: 40,
  };
};

const divNiveau3 = (rng: Rng): QuestionDraft => {
  const d = rng.int(2, 9);
  const q = rng.int(12, 99);
  const rest = rng.int(1, d - 1);
  const n = d * q + rest;
  return {
    prompt: `Pose la division de ${n} par ${d}. Quel est le quotient ?`,
    answer: num(q),
    traps: traps(r(q), [
      [q + 1, `${d} × ${q + 1} = ${d * (q + 1)}, c’est plus que ${n}.`],
      [rest, 'Ça, c’est le reste.'],
      [q - 1, `Il resterait ${rest + d}, plus grand que ${d} : on peut encore faire un paquet.`],
    ]),
    hint: `Cherche le plus grand multiple de ${d} qui ne dépasse pas ${n}.`,
    steps: [
      `Cherche le plus grand multiple de ${d} qui ne dépasse pas ${n}.`,
      `Trouve-le dans la table de ${d} : ${d} × ${q} = ${d * q}.`,
      `Calcule le reste : ${n} − ${d * q} = ${rest}.`,
      `Réponds : ${n} = ${d} × ${q} + ${rest}, le quotient est **${q}**.`,
    ],
    targetSeconds: 50,
  };
};

const divNiveau4 = (rng: Rng): QuestionDraft => {
  const d = rng.int(2, 9);
  const q = 100 * rng.int(1, 9) + rng.int(1, 9);
  const rest = rng.int(1, d - 1);
  const n = d * q + rest;
  return {
    prompt: `Pose la division de ${n} par ${d}. Quel est le reste ?`,
    answer: num(rest),
    traps: traps(r(rest), [
      [q, 'Ça, c’est le quotient.'],
      [rest + d, `Le reste doit être plus petit que ${d} : on peut encore faire un paquet.`],
      [d - rest, `Compte à partir du multiple de ${d} juste en dessous de ${n}, pas au-dessus.`],
    ]),
    hint: `Cherche le plus grand multiple de ${d} sous ${n}, puis fais la différence.`,
    steps: [
      `Cherche le plus grand multiple de ${d} qui ne dépasse pas ${n}.`,
      `Remarque : ${d} × ${q} = ${d * q}. Le quotient a un 0 au milieu.`,
      `Calcule ce qui reste : ${n} − ${d * q} = ${rest}.`,
      `Réponds : le reste est **${rest}**, plus petit que ${d}.`,
    ],
    targetSeconds: 60,
  };
};

const divNiveau5 = (rng: Rng): QuestionDraft => {
  const d = rng.int(3, 9);
  const q = rng.int(20, 110);
  const rest = rng.int(1, d - 1);
  const n = d * q + rest;
  const ask = rng.pick(['quotient', 'reste'] as const);
  const sc = rng.int(0, 1) === 0;
  const prompt = sc
    ? ask === 'quotient'
      ? `${rng.pick(NAMES)} partage ${n} billes entre ${d} amis, à parts égales. Combien de billes reçoit chaque ami ?`
      : `${rng.pick(NAMES)} partage ${n} billes entre ${d} amis, à parts égales. Combien de billes restent ?`
    : ask === 'quotient'
      ? `On range ${n} livres sur des étagères de ${d} livres. Combien d’étagères sont pleines ?`
      : `On range ${n} livres sur des étagères de ${d} livres. Combien de livres restent sans étagère pleine ?`;
  const reponse = ask === 'quotient' ? q : rest;
  return {
    prompt,
    answer: num(reponse),
    traps: traps(
      r(reponse),
      ask === 'quotient'
        ? [
            [q + 1, `${d} × ${q + 1} = ${d * (q + 1)}, c’est plus que ${n}.`],
            [rest, 'Ça, c’est ce qui reste, pas le nombre de parts.'],
          ]
        : [
            [q, 'Ça, c’est le quotient. On demande ce qui reste.'],
            [rest + d, `Avec ${rest + d}, on pourrait encore faire un paquet de ${d} : le reste est plus petit.`],
          ],
    ),
    hint: 'Partager en parts égales : c’est une division.',
    steps: [
      `Cherche l’opération : on partage ${n} en groupes de ${d}.`,
      `Trouve le plus grand multiple de ${d} sous ${n} : ${d} × ${q} = ${d * q}.`,
      `Calcule le reste : ${n} − ${d * q} = ${rest}.`,
      ask === 'quotient' ? `Réponds : il y en a **${q}**.` : `Réponds : il en reste **${rest}**.`,
    ],
    targetSeconds: 70,
  };
};

// ——— Estimer un résultat ———

/** Nombre proche d'un multiple de `pas`, à moins de la moitié de `pas`. */
const proche = (rng: Rng, centre: number, ecart: number) => centre + rng.pick([-1, 1]) * rng.int(1, ecart);

const estNiveau1 = (rng: Rng): QuestionDraft => {
  const ra = rng.int(2, 9) * 100;
  const rb = rng.int(2, 9) * 100;
  const a = proche(rng, ra, 40);
  const b = proche(rng, rb, 40);
  const est = ra + rb;
  return {
    prompt: `Choisis l’ordre de grandeur de ${a} + ${b} : arrondis chaque nombre à la centaine.`,
    ...choice(rng, big(est), [
      { label: big(est * 10), why: `Il y a un 0 de trop : ${ra} + ${rb} = ${est}.` },
      { label: big(est / 10), why: `Il manque un 0 : ${ra} + ${rb} = ${est}.` },
    ]),
    hint: 'Remplace chaque nombre par la centaine la plus proche.',
    steps: [
      `Arrondis ${a} à la centaine la plus proche : ${ra}.`,
      `Arrondis ${b} de même : ${rb}.`,
      `Additionne les deux nombres arrondis : ${ra} + ${rb} = ${est}.`,
      `Choisis **${big(est)}** : c’est l’ordre de grandeur.`,
    ],
    targetSeconds: 25,
  };
};

const estNiveau2 = (rng: Rng): QuestionDraft => {
  const plus = rng.int(0, 1) === 0;
  const rb = rng.int(2, 6) * 100;
  const ra = rb + rng.int(2, 4) * 100;
  const a = proche(rng, ra, 20);
  const b = proche(rng, rb, 20);
  const est = plus ? ra + rb : ra - rb;
  const op = plus ? '+' : '−';
  return {
    prompt: `Choisis l’ordre de grandeur de ${a} ${op} ${b} : arrondis chaque nombre à la centaine.`,
    ...choice(rng, big(est), [
      {
        label: big(plus ? ra - rb : ra + rb),
        why: plus ? 'Tu as soustrait : c’est une addition.' : 'Tu as additionné : c’est une soustraction.',
      },
      { label: big(est + 100), why: `Vérifie tes arrondis : ${a} est près de ${ra}, ${b} près de ${rb}.` },
      { label: big(est - 100), why: `Vérifie tes arrondis : ${a} est près de ${ra}, ${b} près de ${rb}.` },
    ]),
    hint: 'Remplace chaque nombre par la centaine la plus proche.',
    steps: [
      `Arrondis ${a} à la centaine la plus proche : ${ra}.`,
      `Arrondis ${b} de même : ${rb}.`,
      `${plus ? 'Additionne' : 'Soustrais'} les nombres arrondis : ${ra} ${op} ${rb} = ${est}.`,
      `Choisis **${big(est)}** : c’est l’ordre de grandeur.`,
    ],
    targetSeconds: 30,
  };
};

const estNiveau3 = (rng: Rng): QuestionDraft => {
  const p = rng.int(2, 9);
  const q = rng.int(2, 9);
  const a = 10 * p + rng.pick([-2, -1, 1, 2]);
  const b = 10 * q + rng.pick([-2, -1, 1, 2]);
  const est = 100 * p * q;
  return {
    prompt: `Estime ${a} × ${b} : arrondis chaque nombre à la dizaine la plus proche, puis calcule.`,
    answer: num(est),
    traps: traps(r(est), [
      [est * 10, `Compte les zéros : ${10 * p} × ${10 * q} = ${est}.`],
      [10 * (p + q), 'C’est une multiplication, pas une addition.'],
      [a * b, 'Ça, c’est le résultat exact. On demande l’estimation avec les nombres arrondis.'],
    ]),
    hint: 'Calcule d’abord avec les dizaines, puis ajoute les zéros.',
    steps: [
      `Arrondis ${a} à la dizaine la plus proche : ${10 * p}.`,
      `Arrondis ${b} à la dizaine la plus proche : ${10 * q}.`,
      `Multiplie les dizaines : ${p} × ${q} = ${p * q}, puis ajoute deux zéros.`,
      `Réponds : ${a} × ${b} est proche de **${big(est)}**.`,
    ],
    targetSeconds: 40,
  };
};

const estNiveau4 = (rng: Rng): QuestionDraft => {
  const p = rng.int(2, 9);
  const q = rng.int(2, 9);
  const a = 100 * p + rng.pick([-1, 1]) * rng.int(3, 40);
  const b = 10 * q + rng.pick([-2, -1, 1, 2]);
  const est = 1000 * p * q;
  return {
    prompt: `Estime ${a} × ${b} : arrondis ${a} à la centaine et ${b} à la dizaine, puis calcule.`,
    answer: num(est),
    traps: traps(r(est), [
      [Math.round(a / 10) * 10 * (10 * q), `Arrondis ${a} à la centaine, pas à la dizaine : ${100 * p}.`],
      [est * 10, `Compte les zéros : ${100 * p} × ${10 * q} = ${big(est)}.`],
      [est / 10, `Compte les zéros : ${100 * p} × ${10 * q} = ${big(est)}.`],
    ]),
    hint: 'Calcule avec les chiffres non nuls, puis ajoute tous les zéros.',
    steps: [
      `Arrondis ${a} à la centaine la plus proche : ${100 * p}.`,
      `Arrondis ${b} à la dizaine la plus proche : ${10 * q}.`,
      `Multiplie ${p} × ${q} = ${p * q}, puis ajoute trois zéros.`,
      `Réponds : ${a} × ${b} est proche de **${big(est)}**.`,
    ],
    targetSeconds: 50,
  };
};

const CONTENANTS = [
  ['cartons', 'livres'],
  ['paquets', 'feuilles'],
  ['boîtes', 'crayons'],
  ['sacs', 'billes'],
] as const;

const estNiveau5 = (rng: Rng): QuestionDraft => {
  const [cont, objets] = rng.pick(CONTENANTS);
  const rd = rng.pick([10, 20, 50]);
  const m = rng.int(3, 9);
  const ra = 100 * m;
  const k = ra / rd;
  const n = ra + rng.pick([-1, 1]) * rng.int(2, 40);
  const d = rd + rng.pick([-1, 1]) * rng.int(1, 4);
  return {
    prompt: `On range ${n} ${objets} dans des ${cont} de ${d} ${objets}. Arrondis ${n} à la centaine et ${d} à la dizaine, puis divise : environ combien de ${cont} faut-il ?`,
    answer: num(k),
    traps: traps(r(k), [
      [k * 10, `Compte les zéros : ${ra} ÷ ${rd} = ${k}.`],
      [ra + rd, 'On partage en groupes : c’est une division.'],
      [Math.round(k / 10), `Compte les zéros : ${ra} ÷ ${rd} = ${k}.`],
    ]),
    hint: 'Arrondis les deux nombres, puis partage.',
    steps: [
      `Arrondis ${n} à la centaine la plus proche : ${ra}.`,
      `Arrondis ${d} à la dizaine la plus proche : ${rd}.`,
      `Divise les nombres arrondis : ${ra} ÷ ${rd} = ${k}.`,
      `Réponds : il faut environ **${k}** ${cont}.`,
    ],
    targetSeconds: 60,
  };
};

// ——— Calculs avec parenthèses ———

const paren1 = (rng: Rng): QuestionDraft => {
  const [b, c] = (() => {
    for (;;) {
      const x = rng.int(2, 9);
      const y = rng.int(2, 9);
      if (x !== y) return [x, y] as const;
    }
  })();
  const a = rng.int(2, 9);
  const expr = rng.int(0, 1) === 0 ? `(${b} + ${c}) × ${a}` : `${a} × (${b} + ${c})`;
  const bon = `${b} + ${c}`;
  const pourquoi = `Les parenthèses passent d’abord : ${b} + ${c} se calcule en premier.`;
  return {
    prompt: `Dans ${expr}, choisis le calcul à faire en premier.`,
    ...choice(rng, bon, [
      { label: `${a} × ${b}`, why: pourquoi },
      { label: `${a} × ${c}`, why: pourquoi },
    ]),
    hint: 'Regarde bien où sont les parenthèses.',
    steps: [
      `Repère les parenthèses dans ${expr}.`,
      'Calcule d’abord ce qui est entre parenthèses, avant le reste.',
      `Réponds : **${bon}**.`,
    ],
    targetSeconds: 20,
  };
};

const paren2 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const a = rng.int(2, 9);
    const b = rng.int(2, 9);
    const c = rng.int(2, 9);
    const gauche = rng.int(0, 1) === 0;
    const bon = (b + c) * a;
    const sans = gauche ? b + c * a : a * b + c;
    const somme = b + c + a;
    const mauvais = b * c * a;
    if (new Set([bon, sans, somme, mauvais]).size < 4) continue;
    const expr = gauche ? `(${b} + ${c}) × ${a}` : `${a} × (${b} + ${c})`;
    return {
      prompt: `Choisis le résultat de ${expr}.`,
      ...choice(rng, String(bon), [
        {
          label: String(sans),
          why: 'Sans les parenthèses, tu as multiplié avant d’additionner : elles changent l’ordre.',
        },
        { label: String(somme), why: `Entre la parenthèse et ${a}, il y a un signe × : multiplie.` },
        { label: String(mauvais), why: `Dans la parenthèse, il y a un + : additionne ${b} et ${c}.` },
      ]),
      hint: 'Calcule d’abord ce qui est entre parenthèses.',
      steps: [
        `Calcule d’abord la parenthèse : ${b} + ${c} = ${b + c}.`,
        `Remplace la parenthèse par ${b + c}.`,
        `Multiplie : ${b + c} × ${a} = **${bon}**.`,
      ],
      targetSeconds: 25,
    };
  }
};

const paren3 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const a = rng.int(2, 20);
    const b = rng.int(2, 20);
    const c = rng.int(2, 9);
    const res = (a + b) * c;
    return {
      prompt: `Calcule (${a} + ${b}) × ${c}.`,
      answer: num(res),
      traps: traps(r(res), [
        [a + b * c, 'Les parenthèses passent en premier : additionne avant de multiplier.'],
        [a + b + c, `Entre la parenthèse et ${c}, il y a un signe × : multiplie.`],
      ]),
      hint: 'Commence par la parenthèse.',
      steps: [
        `Calcule d’abord la parenthèse : ${a} + ${b} = ${a + b}.`,
        `Remplace-la : ${a + b} × ${c}.`,
        `Multiplie : ${a + b} × ${c} = **${res}**.`,
      ],
      targetSeconds: 30,
    };
  }
  const a = rng.int(2, 9);
  const b = rng.int(10, 30);
  const c = rng.int(2, b - 2);
  const res = a * (b - c);
  return {
    prompt: `Calcule ${a} × (${b} − ${c}).`,
    answer: num(res),
    traps: traps(r(res), [
      [a * b - c, 'Les parenthèses passent en premier : soustrais avant de multiplier.'],
      [a * (b + c), `Dans la parenthèse, il y a un signe − : soustrais ${c}.`],
    ]),
    hint: 'Commence par la parenthèse.',
    steps: [
      `Calcule d’abord la parenthèse : ${b} − ${c} = ${b - c}.`,
      `Remplace-la : ${a} × ${b - c}.`,
      `Multiplie : ${a} × ${b - c} = **${res}**.`,
    ],
    targetSeconds: 30,
  };
};

const paren4 = (rng: Rng): QuestionDraft => {
  const moins = rng.int(0, 1) === 0;
  const haut = rng.int(40, 99);
  const b = rng.int(12, 19);
  const c = rng.int(2, 9);
  const dedans = moins ? b - c : b + c;
  const res = haut - dedans;
  return {
    prompt: `Calcule ${haut} − (${b} ${moins ? '−' : '+'} ${c}).`,
    answer: num(res),
    traps: traps(r(res), [
      [
        moins ? haut - b - c : haut - b + c,
        `La parenthèse passe d’abord : calcule ${b} ${moins ? '−' : '+'} ${c}, puis enlève le résultat.`,
      ],
      [dedans, `Ça, c’est le contenu de la parenthèse. Il reste à l’enlever de ${haut}.`],
    ]),
    hint: 'Calcule d’abord la parenthèse, puis enlève le résultat.',
    steps: [
      `Calcule d’abord la parenthèse : ${b} ${moins ? '−' : '+'} ${c} = ${dedans}.`,
      `Remplace-la : ${haut} − ${dedans}.`,
      `Soustrais : ${haut} − ${dedans} = **${res}**.`,
    ],
    targetSeconds: 40,
  };
};

const REPAS = [
  ['un sandwich', 'une boisson'],
  ['un burger', 'un jus'],
  ['une crêpe', 'un chocolat chaud'],
] as const;

const paren5 = (rng: Rng): QuestionDraft => {
  const [x, y] = rng.pick(REPAS);
  const n = rng.int(2, 6);
  const s = rng.int(3, 7);
  const b = rng.int(1, 3);
  const total = n * (s + b);
  const billet = total <= 30 ? 50 : 100;
  const res = billet - total;
  return {
    prompt: `${n} amis achètent chacun ${x} à ${s} € et ${y} à ${b} €. Ils paient avec un billet de ${billet} €. Combien leur rend-on ?`,
    answer: num(res, '€'),
    traps: traps(r(res), [
      [total, 'Ça, c’est le prix payé. On demande la monnaie rendue.'],
      [billet - n * s - b, `Chacun des ${n} amis prend aussi une boisson : multiplie le prix du repas.`],
    ]),
    hint: 'Pense au prix d’un seul repas, puis à tous les amis.',
    steps: [
      `Calcule le prix d’un repas : ${s} + ${b} = ${s + b} €.`,
      `Multiplie par ${n} amis : ${n} × ${s + b} = ${total} €.`,
      `Soustrais du billet : ${billet} − ${total} = **${res} €**.`,
    ],
    targetSeconds: 70,
  };
};

/** Les cinq notions du chapitre « Les quatre opérations », avec les identifiants d'origine. */
export function operationsCm1({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  const skills = [
    N(
      id('addition-posee'),
      'Additionner et soustraire des décimaux',
      'Poser en colonnes et effectuer des additions et des soustractions de nombres décimaux',
      [
        'On pose l’opération en alignant les virgules : unités sous unités, dixièmes sous dixièmes.',
        'Ajoute des 0 pour que les deux nombres aient autant de chiffres après la virgule : 3,4 devient 3,40.',
      ],
      parNiveau([addNiveau1, addNiveau2, addNiveau3, addNiveau4, addNiveau5]),
      { mental: true },
    ),
    N(
      id('multiplication-posee'),
      'Multiplier deux entiers',
      'Poser et effectuer des multiplications de deux nombres entiers',
      [
        'Multiplie par les unités, puis par les dizaines (avec un 0 à droite). Additionne les deux lignes.',
        '23 × 14 : 23 × 4 = 92 et 23 × 10 = 230, donc 322.',
      ],
      parNiveau([multNiveau1, multNiveau2, multNiveau3, multNiveau4, multNiveau5]),
      { mental: true },
    ),
    N(
      id('division'),
      'Division euclidienne',
      'Poser et effectuer des divisions euclidiennes avec un diviseur à un chiffre',
      [
        '87 ÷ 4 : 4 × 21 = 84, il reste 3. On écrit 87 = 4 × 21 + 3.',
        'Le **quotient** est 21, le **reste** est 3, plus petit que le **diviseur**.',
      ],
      parNiveau([divNiveau1, divNiveau2, divNiveau3, divNiveau4, divNiveau5]),
      { mental: true },
    ),
    N(
      id('estimer'),
      'Estimer un résultat',
      'Estimer le résultat d’une opération',
      [
        'L’**ordre de grandeur** est un résultat approché, trouvé de tête.',
        'Arrondis chaque nombre : 49 devient 50, 21 devient 20. Puis 50 × 20 = 1 000.',
      ],
      parNiveau([estNiveau1, estNiveau2, estNiveau3, estNiveau4, estNiveau5]),
      { mental: true },
    ),
    N(
      id('parentheses'),
      'Calculs avec parenthèses',
      'Savoir effectuer un calcul contenant des parenthèses',
      [
        'On calcule d’abord ce qui est entre parenthèses : (8 + 2) × 5 = 10 × 5 = 50.',
        'Sans parenthèses, 8 + 2 × 5 = 18 : la multiplication passe avant l’addition.',
      ],
      parNiveau([paren1, paren2, paren3, paren4, paren5]),
      { mental: true },
    ),
  ];
  // « Estimer » avait déjà une version 2 : ses énoncés changent encore, donc version 3.
  return skills.map((s) => ({ ...s, version: s.id.endsWith('-estimer') ? 3 : 2 }));
}
