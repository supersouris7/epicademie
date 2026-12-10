import { choice, num, traps } from '../../build.ts';
import { dec, fmt, r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { big, NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Les quatre opérations » au CM2, 5 niveaux (lot ma-cm2-n03). Programme du cycle 3 (17 avril 2025) :
 * additions et soustractions posées (décimaux jusqu'au millième), multiplication d'un décimal par un entier,
 * divisions décimales (dividende entier ou décimal, diviseur à un chiffre), estimer, une ou deux paires de parenthèses.
 */

// ——— Outils : décimaux écrits en millièmes ———

/** Millièmes → écriture décimale (8650 → « 8,65 »). */
const ec = (t: number) => fmt(dec(t, 3));
/** Nombre de chiffres utiles après la virgule d'un nombre donné en millièmes. */
const nbDec = (t: number) => (t % 1000 === 0 ? 0 : t % 100 === 0 ? 1 : t % 10 === 0 ? 2 : 3);
/** Chiffres tapés sans la virgule (3,4 → 34). */
const frappe = (t: number) => t / 10 ** (3 - nbDec(t));
/** Écriture avec exactement `d` chiffres après la virgule (3,4 → « 3,40 »). */
const pad = (t: number, d: number) => (t / 1000).toFixed(d).replace('.', ',');
/** Prix en euros avec deux chiffres après la virgule. */
const eur = (t: number) => (t % 1000 === 0 ? String(t / 1000) : pad(t, 2));

/** Décimal en millièmes : partie entière dans [min, max], `d` chiffres après la virgule, dernier chiffre non nul. */
function mesure(rng: Rng, min: number, max: number, d: 0 | 1 | 2 | 3): number {
  const e = rng.int(min, max) * 1000;
  if (d === 0) return e;
  for (;;) {
    const f = rng.int(1, 10 ** d - 1);
    if (f % 10 !== 0) return e + f * 10 ** (3 - d);
  }
}

/** Chiffres d'un décimal sans sa virgule : `d` chiffres après la virgule, dernier chiffre non nul. */
function chiffres(rng: Rng, min: number, max: number, d: number): number {
  for (;;) {
    const v = rng.int(min * 10 ** d, max * 10 ** d);
    if (d === 0 || v % 10 !== 0) return v;
  }
}

/** Erreur typique : les chiffres sont alignés à droite, sans tenir compte de la virgule. */
const decale = (a: number, b: number, op: '+' | '−') =>
  dec(op === '+' ? frappe(a) + frappe(b) : Math.abs(frappe(a) - frappe(b)), Math.max(nbDec(a), nbDec(b)));
/** Erreur typique de la soustraction : dans chaque colonne, on retranche le petit chiffre du grand. */
const sansRetenue = (a: number, b: number) => {
  let v = 0;
  for (let i = 0; i < 8; i++) {
    const w = 10 ** i;
    v += Math.abs((Math.floor(a / w) % 10) - (Math.floor(b / w) % 10)) * w;
  }
  return dec(v, 3);
};
const mot = (n: number, singulier: string) => `${singulier}${n > 1 ? 's' : ''}`;

// ——— Additionner et soustraire des décimaux ———

const addNiveau1 = (rng: Rng): QuestionDraft => {
  const a = mesure(rng, 1, 99, 1);
  const b = mesure(rng, 1, 99, 2);
  const entier = Math.floor(a / 1000);
  const dixieme = (a % 1000) / 100;
  const bon = pad(a, 2);
  const devant = `${entier},0${dixieme}`;
  const dix = `${entier}0,${dixieme}`;
  return {
    prompt: `Pour poser ${ec(a)} + ${ec(b)} en colonnes, choisis le nombre qui remplace ${ec(a)} sans changer sa valeur.`,
    ...choice(rng, bon, [
      {
        label: devant,
        why: `Le 0 se met à la fin, pas devant le chiffre des dixièmes : ${ec(a)} ne vaut pas ${devant}.`,
      },
      { label: dix, why: `${dix} est 10 fois plus grand que ${ec(a)} : le 0 ajouté a changé la valeur.` },
    ]),
    hint: 'Ajoute un zéro tout à droite, après le dernier chiffre.',
    steps: [
      `Regarde ${ec(a)} : il a un seul chiffre après la virgule.`,
      `Regarde ${ec(b)} : il en a deux.`,
      'Ajoute un 0 à la fin du premier nombre : sa valeur ne change pas.',
      `Réponds : **${bon}**.`,
    ],
    targetSeconds: 20,
  };
};

const addNiveau2 = (rng: Rng): QuestionDraft => {
  const [da, db] = rng.pick([
    [1, 2],
    [2, 1],
  ] as const);
  const a = mesure(rng, 1, 60, da);
  const b = mesure(rng, 1, 60, db);
  const s = a + b;
  const chiffresSomme = s / 10;
  const ordre = Math.round(s / 1000);
  return {
    prompt: `Choisis le résultat de ${ec(a)} + ${ec(b)}.`,
    ...choice(rng, ec(s), [
      { label: fmt(decale(a, b, '+')), why: 'Tu as additionné les chiffres de droite sans aligner les virgules.' },
      { label: fmt(dec(chiffresSomme, 3)), why: `La virgule est mal placée : le résultat est proche de ${ordre}.` },
      { label: String(chiffresSomme), why: `Tu as oublié la virgule : le résultat est proche de ${ordre}.` },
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

/** Deux nombres de longueurs décimales différentes. */
const deuxMesures = (rng: Rng, min: number, max: number, ds: readonly (1 | 2 | 3)[]) => {
  const da = rng.pick(ds);
  const db = rng.pick(ds.filter((d) => d !== da));
  return [mesure(rng, min, max, da), mesure(rng, min, max, db)] as const;
};

const addNiveau3 = (rng: Rng): QuestionDraft => {
  const [a, b] = deuxMesures(rng, 1, 99, [1, 2, 3]);
  const s = a + b;
  const d = Math.max(nbDec(a), nbDec(b));
  return {
    prompt: `Calcule ${ec(a)} + ${ec(b)}.`,
    answer: num(dec(s, 3)),
    traps: traps(dec(s, 3), [
      [decale(a, b, '+'), 'Tu as aligné les chiffres de droite : aligne plutôt les virgules.'],
      [frappe(a) + frappe(b), 'Tu as oublié la virgule dans le résultat.'],
    ]),
    hint: 'Pose l’addition en alignant les virgules.',
    steps: [
      `Écris ${pad(a, d)} et ${pad(b, d)} avec ${d} ${mot(d, 'chiffre')} après la virgule.`,
      'Pose l’addition : virgule sous virgule.',
      'Additionne de droite à gauche. Pense aux retenues.',
      `Réponds : ${ec(a)} + ${ec(b)} = **${ec(s)}**.`,
    ],
    targetSeconds: 40,
  };
};

const addNiveau4 = (rng: Rng): QuestionDraft => {
  const [x, y] = deuxMesures(rng, 1, 49, [1, 2, 3]);
  const b = rng.pick([x, y]);
  const haut = Math.floor(b / 1000) + 1;
  const a =
    rng.int(0, 2) === 0 ? rng.int(haut, haut + 40) * 1000 : mesure(rng, haut, haut + 40, nbDec(b) === 3 ? 2 : 3);
  const s = a - b;
  const d = Math.max(nbDec(a), nbDec(b));
  return {
    prompt: `Calcule ${ec(a)} − ${ec(b)}.`,
    answer: num(dec(s, 3)),
    traps: traps(dec(s, 3), [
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
    targetSeconds: 55,
  };
};

const CHARGES = [
  {
    unit: 'kg',
    max: [20, 25, 30],
    f: (a: number, b: number, m: number) =>
      `Une valise contient un pull de ${ec(a)} kg et des chaussures de ${ec(b)} kg. Elle peut peser ${m} kg au plus. Combien de kilogrammes peut-on encore ajouter ?`,
  },
  {
    unit: 'L',
    max: [10, 15, 20],
    f: (a: number, b: number, m: number) =>
      `Un seau contient ${ec(a)} L d’eau. On verse encore ${ec(b)} L. Le seau contient ${m} L au plus. Combien de litres peut-on encore verser ?`,
  },
  {
    unit: 'm',
    max: [20, 25, 30],
    f: (a: number, b: number, m: number) =>
      `Une corde de ${m} m est coupée. Le premier morceau mesure ${ec(a)} m, le deuxième ${ec(b)} m. Combien mesure le morceau qui reste ?`,
  },
] as const;

const addNiveau5 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 3) === 0) {
    const nom = rng.pick(NAMES);
    const a = mesure(rng, 5, 30, rng.pick([1, 2] as const));
    const b = mesure(rng, 5, 30, rng.pick([1, 2] as const));
    const prix = rng.pick([80, 90, 100, 120]) * 1000;
    const manque = prix - a - b;
    return {
      prompt: `${nom} a ${eur(a)} € et reçoit ${eur(b)} € d’argent de poche. Il veut un jeu à ${prix / 1000} €. Combien lui manque-t-il ?`,
      answer: num(dec(manque, 3), '€'),
      traps: traps(dec(manque, 3), [
        [dec(a + b, 3), 'Ça, c’est l’argent qu’il a. On demande ce qui lui manque.'],
        [dec(prix - a, 3), 'N’oublie pas l’argent de poche reçu : ajoute-le.'],
        [decale(prix, a + b, '−'), 'Aligne les virgules avant de soustraire.'],
      ]),
      hint: 'Additionne ce qu’il a, puis compare avec le prix.',
      steps: [
        `Additionne son argent : ${eur(a)} + ${eur(b)} = ${eur(a + b)}.`,
        `Soustrais cette somme du prix : ${prix / 1000} − ${eur(a + b)}.`,
        `Réponds : il manque **${eur(manque)} €**.`,
      ],
      targetSeconds: 70,
    };
  }
  const c = rng.pick(CHARGES);
  const m = rng.pick(c.max);
  const a = mesure(rng, 2, Math.floor(m / 3), rng.pick([1, 2] as const));
  const b = mesure(rng, 1, Math.floor(m / 3), rng.pick([1, 2, 3] as const));
  const reste = m * 1000 - a - b;
  return {
    prompt: c.f(a, b, m),
    answer: num(dec(reste, 3), c.unit),
    traps: traps(dec(reste, 3), [
      [dec(a + b, 3), 'Ça, c’est ce qui est déjà pris. On demande ce qui reste.'],
      [dec(m * 1000 - a, 3), 'N’oublie pas le deuxième nombre : enlève-le aussi.'],
      [decale(m * 1000, a + b, '−'), 'Aligne les virgules avant de soustraire.'],
    ]),
    hint: 'Additionne les deux nombres, puis soustrais la somme du total.',
    steps: [
      `Additionne les deux nombres : ${ec(a)} + ${ec(b)} = ${ec(a + b)}.`,
      `Soustrais cette somme de ${m} : ${m} − ${ec(a + b)}.`,
      `Réponds : il reste **${ec(reste)} ${c.unit}**.`,
    ],
    targetSeconds: 75,
  };
};

// ——— Multiplier un décimal par un entier ———

const dec1 = (digits: number) => fmt(dec(digits, 1));
const dec2 = (digits: number) => fmt(dec(digits, 2));

const multNiveau1 = (rng: Rng): QuestionDraft => {
  const a = chiffres(rng, 1, 9, 1);
  const n = rng.int(3, 9);
  const p = a * n;
  const ordre = Math.round(a / 10) * n;
  return {
    prompt: `On a calculé ${a} × ${n} = ${p}. Choisis le résultat de ${dec1(a)} × ${n}.`,
    ...choice(rng, dec1(p), [
      {
        label: dec2(p),
        why: `${dec1(a)} est proche de ${Math.round(a / 10)} : le résultat est proche de ${ordre}, pas de ${dec2(p)}.`,
      },
      { label: String(p), why: `Il manque la virgule : ${dec1(a)} a un chiffre après la virgule, le résultat aussi.` },
    ]),
    hint: `${dec1(a)} a un chiffre après la virgule : le résultat en aura un aussi.`,
    steps: [
      `Regarde ${dec1(a)} : il a un chiffre après la virgule.`,
      `Garde le calcul sans virgule : ${a} × ${n} = ${p}.`,
      'Remets la virgule : un chiffre après la virgule dans le résultat.',
      `Réponds : ${dec1(a)} × ${n} = **${dec1(p)}**.`,
    ],
    targetSeconds: 25,
  };
};

const multNiveau2 = (rng: Rng): QuestionDraft => {
  const a = chiffres(rng, 1, 9, 2);
  const n = rng.int(3, 9);
  const p = a * n;
  const entier = Math.floor(a / 100);
  const partie = entier * n * 100 + (a % 100);
  const ordre = Math.round(a / 100) * n;
  return {
    prompt: `Choisis le résultat de ${dec2(a)} × ${n}.`,
    ...choice(rng, dec2(p), [
      { label: dec1(p), why: `${dec2(a)} est proche de ${Math.round(a / 100)} : le résultat est proche de ${ordre}.` },
      { label: fmt(dec(p, 3)), why: 'Le résultat a deux chiffres après la virgule, comme le nombre de départ.' },
      { label: dec2(partie), why: `Tu as multiplié seulement la partie entière : ${dec2(a)} se multiplie en entier.` },
    ]),
    hint: 'Multiplie sans la virgule, puis remets-la.',
    steps: [
      `Oublie la virgule : lis ${a} comme un entier.`,
      `Multiplie : ${a} × ${n} = ${p}.`,
      'Remets la virgule : deux chiffres après la virgule.',
      `Réponds : ${dec2(a)} × ${n} = **${dec2(p)}**.`,
    ],
    targetSeconds: 35,
  };
};

const multNiveau3 = (rng: Rng): QuestionDraft => {
  const d = rng.pick([1, 2] as const);
  const a = chiffres(rng, 1, 99, d);
  const n = rng.int(2, 9);
  const p = a * n;
  const ecrit = (x: number) => fmt(dec(x, d));
  return {
    prompt: `Calcule ${ecrit(a)} × ${n}.`,
    answer: num(dec(p, d)),
    traps: traps(dec(p, d), [
      [dec(p, d + 1), 'La virgule est mal placée : compte les chiffres après la virgule du nombre de départ.'],
      [
        dec(p, Math.max(d - 1, 0)),
        'La virgule est mal placée : compte les chiffres après la virgule du nombre de départ.',
      ],
      [
        dec(Math.floor(a / 10 ** d) * n * 10 ** d + (a % 10 ** d), d),
        'Il faut multiplier toute la partie décimale, pas seulement la partie entière.',
      ],
    ]),
    hint: 'Calcule sans la virgule, puis remets-la.',
    steps: [
      `Oublie la virgule : lis ${a} comme un entier.`,
      `Multiplie : ${a} × ${n} = ${p}.`,
      `Remets la virgule : ${d} ${mot(d, 'chiffre')} après la virgule.`,
      `Réponds : ${ecrit(a)} × ${n} = **${ecrit(p)}**.`,
    ],
    targetSeconds: 45,
  };
};

const multNiveau4 = (rng: Rng): QuestionDraft => {
  const d = rng.pick([1, 2] as const);
  const a = chiffres(rng, 1, 40, d);
  const t = rng.int(1, 3);
  const u = rng.int(2, 9);
  const n = 10 * t + u;
  const p = a * n;
  const ecrit = (x: number) => fmt(dec(x, d));
  return {
    prompt: `Calcule ${ecrit(a)} × ${n}.`,
    answer: num(dec(p, d)),
    traps: traps(dec(p, d), [
      [dec(a * (t + u), d), 'Tu as oublié de décaler la ligne des dizaines d’un rang.'],
      [dec(a * u, d), 'Il manque la ligne des dizaines.'],
      [dec(p, d + 1), 'La virgule est mal placée : compte les chiffres après la virgule du nombre de départ.'],
    ]),
    hint: 'Multiplie par les unités, puis par les dizaines, puis additionne.',
    steps: [
      `Calcule sans la virgule : ${a} × ${u} = ${a * u}.`,
      `Calcule la ligne des dizaines : ${a} × ${10 * t} = ${a * 10 * t}.`,
      `Additionne : ${a * u} + ${a * 10 * t} = ${p}. Remets la virgule : ${d} ${mot(d, 'chiffre')} après.`,
      `Réponds : ${ecrit(a)} × ${n} = **${ecrit(p)}**.`,
    ],
    targetSeconds: 70,
  };
};

const CONTEXTES_MULT = [
  {
    unit: '€',
    f: (a: string, n: number, nom: string) => `${nom} achète ${n} m de ruban à ${a} € le mètre. Combien paie-t-il ?`,
    d: 2,
  },
  {
    unit: '€',
    f: (a: string, n: number, nom: string) =>
      `${nom} achète ${n} kg de pommes. Un kilogramme coûte ${a} €. Combien paie-t-il ?`,
    d: 2,
  },
  {
    unit: 'L',
    f: (a: string, n: number) => `Une bouteille contient ${a} L. Combien de litres y a-t-il dans ${n} bouteilles ?`,
    d: 2,
  },
  {
    unit: 'm',
    f: (a: string, n: number) => `Une planche mesure ${a} m. On aligne ${n} planches. Quelle est la longueur totale ?`,
    d: 2,
  },
] as const;

const multNiveau5 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CONTEXTES_MULT);
  const a = chiffres(rng, 1, 12, c.d);
  let n = rng.int(12, 35);
  while (n % 10 === 0) n = rng.int(12, 35);
  const p = a * n;
  const t = Math.floor(n / 10);
  const u = n % 10;
  return {
    prompt: c.f(dec2(a), n, rng.pick(NAMES)),
    answer: num(dec(p, c.d), c.unit),
    traps: traps(dec(p, c.d), [
      [dec(a + n * 100, c.d), 'Il y a plusieurs groupes de même taille : c’est une multiplication.'],
      [dec(a * (t + u), c.d), 'Tu as oublié de décaler la ligne des dizaines d’un rang.'],
      [dec(p, c.d + 1), 'La virgule est mal placée : compte les chiffres après la virgule du nombre de départ.'],
    ]),
    hint: 'Combien de groupes ? Combien dans chaque groupe ?',
    steps: [
      `Cherche l’opération : ${n} groupes de ${dec2(a)}, donc ${dec2(a)} × ${n}.`,
      `Calcule sans la virgule : ${a} × ${u} = ${a * u}, puis ${a} × ${10 * t} = ${a * 10 * t}.`,
      `Additionne : ${a * u} + ${a * 10 * t} = ${p}. Remets la virgule.`,
      `Réponds : le total est **${dec2(p)} ${c.unit}**.`,
    ],
    targetSeconds: 85,
  };
};

// ——— Division décimale ———

const divNiveau1 = (rng: Rng): QuestionDraft => {
  const q = chiffres(rng, 1, 9, 1);
  const d = rng.int(2, 9);
  const n = q * d;
  return {
    prompt: `Choisis le résultat de ${dec1(n)} ÷ ${d}.`,
    ...choice(rng, dec1(q), [
      { label: String(q), why: `${q} × ${d} = ${q * d}, pas ${dec1(n)} : le résultat est 10 fois trop grand.` },
      {
        label: dec2(q),
        why: `${dec2(q)} × ${d} = ${dec2(q * d)}, pas ${dec1(n)} : le résultat est 10 fois trop petit.`,
      },
    ]),
    hint: `Quel nombre multiplié par ${d} donne ${dec1(n)} ?`,
    steps: [
      `Essaie chaque proposition : multiplie-la par ${d}.`,
      `Vérifie : ${dec1(q)} × ${d} = ${dec1(n)}.`,
      'Remarque : les autres propositions ne donnent pas ce résultat.',
      `Réponds : **${dec1(q)}**.`,
    ],
    targetSeconds: 25,
  };
};

const divNiveau2 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const d = rng.int(3, 9);
    const q = chiffres(rng, 1, 9, 2);
    const n = q * d;
    const entier = Math.floor(n / 100);
    const faux = Math.floor(entier / d) * 100 + (n % 100);
    if (faux === q) continue;
    return {
      prompt: `Choisis le résultat de ${dec2(n)} ÷ ${d}.`,
      ...choice(rng, dec2(q), [
        { label: dec1(q), why: `${dec1(q)} × ${d} = ${dec1(q * d)}, pas ${dec2(n)} : la virgule est mal placée.` },
        {
          label: fmt(dec(q, 3)),
          why: `${fmt(dec(q, 3))} × ${d} = ${fmt(dec(q * d, 3))} : le résultat est trop petit.`,
        },
        { label: dec2(faux), why: `Il faut diviser tout le nombre par ${d}, pas seulement sa partie entière.` },
      ]),
      hint: `Estime d’abord : ${Math.round(n / 100)} ÷ ${d} est proche de combien ?`,
      steps: [
        `Pense à l’ordre de grandeur : ${Math.round(n / 100)} ÷ ${d} est proche de ${Math.round(n / 100 / d)}.`,
        'Cherche la proposition proche de cette estimation.',
        `Vérifie : ${dec2(q)} × ${d} = ${dec2(n)}.`,
        `Réponds : **${dec2(q)}**.`,
      ],
      targetSeconds: 40,
    };
  }
};

const divNiveau3 = (rng: Rng): QuestionDraft => {
  const d = rng.int(2, 9);
  const dq = rng.pick([1, 2] as const);
  const q = chiffres(rng, 1, 12, dq);
  const n = q * d;
  const nEc = fmt(dec(n, dq));
  const entier = Math.floor(n / 10 ** dq);
  return {
    prompt: `Calcule ${nEc} ÷ ${d}.`,
    answer: num(dec(q, dq)),
    traps: traps(dec(q, dq), [
      [q, 'Tu as oublié la virgule dans le quotient.'],
      [dec(q, dq + 1), 'La virgule est mal placée dans le quotient.'],
      [
        dec(Math.floor(entier / d) * 10 ** dq + (n % 10 ** dq), dq),
        `Il faut diviser tout le nombre par ${d}, pas seulement sa partie entière.`,
      ],
    ]),
    hint: `Quel nombre multiplié par ${d} donne ${nEc} ?`,
    steps: [
      `Divise la partie entière : ${entier} ÷ ${d} = ${Math.floor(entier / d)}, reste ${entier % d}.`,
      'Écris la virgule au quotient, puis abaisse le chiffre suivant.',
      `Continue la division jusqu’au dernier chiffre de ${nEc}.`,
      `Réponds : ${nEc} ÷ ${d} = **${fmt(dec(q, dq))}**.`,
    ],
    targetSeconds: 55,
  };
};

const divNiveau4 = (rng: Rng): QuestionDraft => {
  for (;;) {
    const d = rng.pick([2, 4, 5]);
    const n = rng.int(11, 199);
    if (n % d === 0) continue;
    const q = r(n, d);
    const ent = Math.floor(n / d);
    const reste = n % d;
    return {
      prompt: `Calcule ${n} ÷ ${d}. Le quotient s’écrit avec une virgule.`,
      answer: num(q),
      traps: traps(q, [
        [ent, `Il reste ${reste} : continue la division après la virgule.`],
        [dec(ent * 10 + reste, 1), 'Le reste n’est pas un chiffre après la virgule : continue la division.'],
        [r(n * 10, d), 'La virgule est mal placée dans le quotient.'],
      ]),
      hint: `Divise ${n} par ${d}, puis continue avec le reste.`,
      steps: [
        `Divise les unités : ${n} ÷ ${d} = ${ent}, reste ${reste}.`,
        'Écris une virgule au quotient et ajoute un 0 au reste.',
        'Continue la division jusqu’à ce que le reste soit 0.',
        `Réponds : ${n} ÷ ${d} = **${fmt(q)}**.`,
      ],
      targetSeconds: 65,
    };
  }
};

const PARTAGES = [
  {
    unit: 'm',
    f: (n: string, d: number) =>
      `Une ficelle de ${n} m est coupée en ${d} morceaux de même longueur. Quelle est la longueur d’un morceau ?`,
  },
  {
    unit: 'L',
    f: (n: string, d: number) =>
      `On verse ${n} L de jus dans ${d} bouteilles identiques. Combien de litres met-on dans chaque bouteille ?`,
  },
  {
    unit: 'kg',
    f: (n: string, d: number) =>
      `Un sac de ${n} kg de farine est réparti dans ${d} paquets identiques. Combien pèse un paquet ?`,
  },
  {
    unit: '€',
    f: (n: string, d: number) => `${d} amis se partagent ${n} € à parts égales. Combien d’euros reçoit chacun ?`,
  },
] as const;

const divNiveau5 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(PARTAGES);
  const d = rng.int(3, 9);
  const q = chiffres(rng, 1, 15, 2);
  const n = q * d;
  const nEc = dec2(n);
  return {
    prompt: c.f(nEc, d),
    answer: num(dec(q, 2), c.unit),
    traps: traps(dec(q, 2), [
      [dec(n * d, 2), 'On partage en parts égales : c’est une division.'],
      [q, 'Il manque la virgule : ce résultat est trop grand.'],
      [dec(q, 3), 'La virgule est mal placée : ce résultat est trop petit.'],
    ]),
    hint: 'Partager en parts égales : c’est une division.',
    steps: [
      `Cherche l’opération : on partage ${nEc} en ${d} parts égales.`,
      `Divise la partie entière, puis continue après la virgule : ${nEc} ÷ ${d}.`,
      `Vérifie : ${dec2(q)} × ${d} = ${nEc}.`,
      `Réponds : chaque part vaut **${dec2(q)} ${c.unit}**.`,
    ],
    targetSeconds: 80,
  };
};

// ——— Estimer un résultat ———

/** Nombre décimal (en dixièmes) proche de l'entier `e` : écart de 1 à 4 dixièmes, jamais de moitié. */
const prochePar = (rng: Rng, e: number) => e * 10 + rng.pick([-1, 1]) * rng.int(1, 4);

const estNiveau1 = (rng: Rng): QuestionDraft => {
  const ra = rng.int(2, 9);
  const rb = rng.int(2, 9);
  const a = prochePar(rng, ra);
  const b = prochePar(rng, rb);
  const est = ra + rb;
  return {
    prompt: `Choisis l’ordre de grandeur de ${dec1(a)} + ${dec1(b)} : arrondis chaque nombre à l’unité.`,
    ...choice(rng, String(est), [
      { label: String(est * 10), why: `Il y a un 0 de trop : ${ra} + ${rb} = ${est}.` },
      { label: dec1(est), why: `La virgule est de trop : ${ra} + ${rb} = ${est}.` },
    ]),
    hint: 'Remplace chaque nombre par l’entier le plus proche.',
    steps: [
      `Arrondis ${dec1(a)} à l’unité la plus proche : ${ra}.`,
      `Arrondis ${dec1(b)} de même : ${rb}.`,
      `Additionne les nombres arrondis : ${ra} + ${rb} = ${est}.`,
      `Choisis **${est}** : c’est l’ordre de grandeur.`,
    ],
    targetSeconds: 25,
  };
};

const estNiveau2 = (rng: Rng): QuestionDraft => {
  const plus = rng.int(0, 1) === 0;
  const rb = rng.int(2, 9);
  const ra = rb + rng.int(2, 9);
  const a = prochePar(rng, ra);
  const b = prochePar(rng, rb);
  const est = plus ? ra + rb : ra - rb;
  const op = plus ? '+' : '−';
  return {
    prompt: `Choisis l’ordre de grandeur de ${dec1(a)} ${op} ${dec1(b)} : arrondis chaque nombre à l’unité.`,
    ...choice(rng, String(est), [
      {
        label: String(plus ? ra - rb : ra + rb),
        why: plus ? 'Tu as soustrait : c’est une addition.' : 'Tu as additionné : c’est une soustraction.',
      },
      { label: String(est + 1), why: `Vérifie tes arrondis : ${dec1(a)} est près de ${ra}, ${dec1(b)} près de ${rb}.` },
      { label: String(est - 1), why: `Vérifie tes arrondis : ${dec1(a)} est près de ${ra}, ${dec1(b)} près de ${rb}.` },
    ]),
    hint: 'Remplace chaque nombre par l’entier le plus proche.',
    steps: [
      `Arrondis ${dec1(a)} à l’unité la plus proche : ${ra}.`,
      `Arrondis ${dec1(b)} de même : ${rb}.`,
      `${plus ? 'Additionne' : 'Soustrais'} les nombres arrondis : ${ra} ${op} ${rb} = ${est}.`,
      `Choisis **${est}** : c’est l’ordre de grandeur.`,
    ],
    targetSeconds: 30,
  };
};

const estNiveau3 = (rng: Rng): QuestionDraft => {
  const ra = rng.int(2, 9);
  const p = rng.int(2, 9);
  const a = prochePar(rng, ra);
  const b = 10 * p + rng.pick([-3, -2, -1, 1, 2, 3]);
  const est = ra * 10 * p;
  return {
    prompt: `Estime ${dec1(a)} × ${b} : arrondis ${dec1(a)} à l’unité et ${b} à la dizaine, puis calcule.`,
    answer: num(est),
    traps: traps(r(est), [
      [est * 10, `Compte les zéros : ${ra} × ${10 * p} = ${est}.`],
      [est / 10, `Compte les zéros : ${ra} × ${10 * p} = ${est}.`],
      [ra + 10 * p, 'C’est une multiplication, pas une addition.'],
      [dec(a * b, 1), 'Ça, c’est le résultat exact. On demande l’estimation avec les nombres arrondis.'],
    ]),
    hint: 'Calcule d’abord avec les nombres arrondis, puis ajoute le zéro.',
    steps: [
      `Arrondis ${dec1(a)} à l’unité la plus proche : ${ra}.`,
      `Arrondis ${b} à la dizaine la plus proche : ${10 * p}.`,
      `Multiplie les nombres arrondis : ${ra} × ${10 * p} = ${est}.`,
      `Réponds : ${dec1(a)} × ${b} est proche de **${est}**.`,
    ],
    targetSeconds: 40,
  };
};

const estNiveau4 = (rng: Rng): QuestionDraft => {
  const k = rng.int(2, 9);
  const j = rng.int(2, 9);
  const n = 100 * k * j + rng.pick([-1, 1]) * rng.int(3, 40);
  const d = 10 * k + rng.pick([-2, -1, 1, 2]);
  const est = 10 * j;
  return {
    prompt: `Estime ${big(n)} ÷ ${d} : arrondis ${big(n)} à la centaine et ${d} à la dizaine, puis divise.`,
    answer: num(est),
    traps: traps(r(est), [
      [est * 10, `Compte les zéros : ${big(100 * k * j)} ÷ ${10 * k} = ${est}.`],
      [est / 10, `Compte les zéros : ${big(100 * k * j)} ÷ ${10 * k} = ${est}.`],
      [100 * k * j - 10 * k, 'On partage en groupes : c’est une division.'],
    ]),
    hint: 'Arrondis les deux nombres, puis divise.',
    steps: [
      `Arrondis ${big(n)} à la centaine la plus proche : ${big(100 * k * j)}.`,
      `Arrondis ${d} à la dizaine la plus proche : ${10 * k}.`,
      `Divise les nombres arrondis : ${big(100 * k * j)} ÷ ${10 * k} = ${est}.`,
      `Réponds : ${big(n)} ÷ ${d} est proche de **${est}**.`,
    ],
    targetSeconds: 50,
  };
};

const ACHATS = [
  {
    f: (n: number, p: string, nom: string) =>
      `${nom} achète ${n} cahiers à ${p} € l’un. Arrondis le prix à l’euro : estime le prix total en euros.`,
    objet: 'cahiers',
  },
  {
    f: (n: number, p: string, nom: string) =>
      `${nom} prend ${n} billets de cinéma à ${p} € l’un. Arrondis le prix à l’euro : estime le prix total en euros.`,
    objet: 'billets',
  },
  {
    f: (n: number, p: string, nom: string) =>
      `${nom} commande ${n} jeux à ${p} € l’un. Arrondis le prix à l’euro : estime le prix total en euros.`,
    objet: 'jeux',
  },
] as const;

const estNiveau5 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(ACHATS);
  const n = rng.int(4, 12);
  const rp = rng.int(3, 19);
  const cents = rng.pick([-15, -10, -5, 5, 10, 15]);
  const p = rp * 100 + cents;
  const est = n * rp;
  const nom = rng.pick(NAMES);
  return {
    prompt: c.f(n, dec2(p), nom),
    answer: num(est, '€'),
    traps: traps(r(est), [
      [dec(n * p, 2), 'Ça, c’est le prix exact. On demande une estimation avec le prix arrondi.'],
      [n + rp, `Il y a ${n} ${c.objet} : multiplie leur nombre par le prix.`],
      [est * 10, `Compte les zéros : ${n} × ${rp} = ${est}.`],
    ]),
    hint: 'Arrondis le prix à l’euro, puis multiplie.',
    steps: [
      `Arrondis ${dec2(p)} € à l’euro le plus proche : ${rp} €.`,
      `Multiplie par le nombre d’articles : ${n} × ${rp} = ${est}.`,
      `Remarque : ${est} € est un ordre de grandeur, pas le prix exact.`,
      `Réponds : environ **${est} €**.`,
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
  const d = rng.int(10, 30);
  const expr = rng.int(0, 1) === 0 ? `${d} + ${a} × (${b} + ${c})` : `${d} + (${b} + ${c}) × ${a}`;
  const bon = `${b} + ${c}`;
  const pourquoi = 'Ce qui est entre parenthèses se calcule en premier.';
  return {
    prompt: `Dans ${expr}, choisis le calcul à faire en premier.`,
    ...choice(rng, bon, [
      { label: `${a} × ${b}`, why: pourquoi },
      { label: `${d} + ${a}`, why: pourquoi },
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
    const a = rng.int(2, 12);
    const b = rng.int(2, 12);
    const c = rng.int(2, 9);
    const moins = rng.int(0, 1) === 0;
    const bn = moins ? a - b : a + b;
    if (moins && a <= b) continue;
    const bon = bn * c;
    const sans = moins ? a - b * c : a + b * c;
    const somme = moins ? a - b - c : a + b + c;
    const mauvais = moins ? (a + b) * c : a * b * c;
    if (sans < 0 || new Set([bon, sans, somme, mauvais]).size < 4) continue;
    const expr = `(${a} ${moins ? '−' : '+'} ${b}) × ${c}`;
    return {
      prompt: `Choisis le résultat de ${expr}.`,
      ...choice(rng, String(bon), [
        { label: String(sans), why: 'Sans les parenthèses, tu as multiplié avant le reste : elles changent l’ordre.' },
        { label: String(somme), why: `Entre la parenthèse et ${c}, il y a un signe × : multiplie.` },
        {
          label: String(mauvais),
          why: `Dans la parenthèse, il y a un ${moins ? '−' : '+'} : ${moins ? 'soustrais' : 'additionne'} ${a} et ${b}.`,
        },
      ]),
      hint: 'Calcule d’abord ce qui est entre parenthèses.',
      steps: [
        `Calcule d’abord la parenthèse : ${a} ${moins ? '−' : '+'} ${b} = ${bn}.`,
        `Remplace la parenthèse par ${bn}.`,
        `Multiplie : ${bn} × ${c} = **${bon}**.`,
      ],
      targetSeconds: 30,
    };
  }
};

const paren3 = (rng: Rng): QuestionDraft => {
  const a = rng.int(2, 15);
  const b = rng.int(2, 15);
  const c = rng.int(2, 12);
  const d = rng.int(1, 9);
  const res = (a + b) * (c + d);
  return {
    prompt: `Calcule (${a} + ${b}) × (${c} + ${d}).`,
    answer: num(res),
    traps: traps(r(res), [
      [a + b * c + d, 'Calcule d’abord chaque parenthèse, puis multiplie.'],
      [(a + b) * c + d, 'La deuxième parenthèse passe aussi en premier : additionne ' + `${c} et ${d}.`],
      [a + b + c + d, 'Entre les deux parenthèses, il y a un signe × : multiplie.'],
    ]),
    hint: 'Calcule chaque parenthèse, puis multiplie.',
    steps: [
      `Calcule la première parenthèse : ${a} + ${b} = ${a + b}.`,
      `Calcule la deuxième parenthèse : ${c} + ${d} = ${c + d}.`,
      `Multiplie : ${a + b} × ${c + d} = **${res}**.`,
    ],
    targetSeconds: 35,
  };
};

const paren4 = (rng: Rng): QuestionDraft => {
  const a = rng.int(2, 9);
  const b = rng.int(2, 9);
  const c = rng.int(2, 9);
  const dedans = b + c;
  const haut = a * dedans + rng.int(5, 40);
  const res = haut - a * dedans;
  return {
    prompt: `Calcule ${haut} − (${b} + ${c}) × ${a}.`,
    answer: num(res),
    traps: traps(r(res), [
      [(haut - dedans) * a, 'La multiplication passe avant la soustraction : multiplie d’abord.'],
      [haut - b + c * a, 'Les parenthèses passent en premier : additionne d’abord.'],
      [haut - dedans - a, `Entre la parenthèse et ${a}, il y a un signe × : multiplie.`],
    ]),
    hint: 'Calcule la parenthèse, puis la multiplication, puis soustrais.',
    steps: [
      `Calcule d’abord la parenthèse : ${b} + ${c} = ${dedans}.`,
      `Multiplie : ${dedans} × ${a} = ${dedans * a}.`,
      `Soustrais : ${haut} − ${dedans * a} = **${res}**.`,
    ],
    targetSeconds: 50,
  };
};

const REPAS = [
  ['un sandwich', 'une boisson'],
  ['un burger', 'un jus'],
  ['une crêpe', 'un chocolat chaud'],
] as const;

const paren5 = (rng: Rng): QuestionDraft => {
  const [x, y] = rng.pick(REPAS);
  const n = rng.int(3, 8);
  const s = rng.int(2, 6) * 10 + rng.pick([0, 5]);
  const b = rng.int(1, 2) * 10 + rng.pick([0, 5]);
  const total = n * (s + b);
  const billet = total <= 300 ? 50 : 100;
  const res = billet * 10 - total;
  const t = (v: number) => fmt(dec(v, 1));
  return {
    prompt: `${n} amis achètent chacun ${x} à ${t(s)} € et ${y} à ${t(b)} €. Ils paient avec un billet de ${billet} €. Combien leur rend-on ?`,
    answer: num(dec(res, 1), '€'),
    traps: traps(dec(res, 1), [
      [dec(total, 1), 'Ça, c’est le prix payé. On demande la monnaie rendue.'],
      [dec(billet * 10 - n * s - b, 1), `Chacun des ${n} amis prend aussi une boisson : multiplie le prix du repas.`],
    ]),
    hint: 'Pense au prix d’un seul repas, puis à tous les amis.',
    steps: [
      `Calcule le prix d’un repas : ${t(s)} + ${t(b)} = ${t(s + b)} €.`,
      `Multiplie par ${n} amis : ${n} × ${t(s + b)} = ${t(total)} €.`,
      `Soustrais du billet : ${billet} − ${t(total)} = **${t(res)} €**.`,
    ],
    targetSeconds: 80,
  };
};

/** Les cinq notions du chapitre « Les quatre opérations », avec les identifiants d'origine. */
export function operationsCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  const programme =
    'Des additions, des soustractions, des multiplications et des divisions euclidiennes posées sont régulièrement utilisées dès le début de l’année, quand les nombres en jeu le justifient';
  const skills = [
    N(
      id('addition-posee'),
      'Additionner et soustraire des décimaux',
      programme,
      [
        'On pose l’opération en alignant les virgules : unités sous unités, dixièmes sous dixièmes.',
        'Ajoute des 0 pour que les deux nombres aient autant de chiffres après la virgule : 3,4 devient 3,40.',
      ],
      parNiveau([addNiveau1, addNiveau2, addNiveau3, addNiveau4, addNiveau5]),
      { mental: true },
    ),
    N(
      id('multiplication-posee'),
      'Multiplier un décimal par un entier',
      'Poser et effectuer la multiplication d’un nombre décimal par un nombre entier',
      [
        'On multiplie comme des entiers, sans la virgule : 3,6 × 4 devient 36 × 4 = 144.',
        'Puis on remet la virgule : autant de chiffres après la virgule que dans le décimal de départ. Ici, 14,4.',
      ],
      parNiveau([multNiveau1, multNiveau2, multNiveau3, multNiveau4, multNiveau5]),
      { mental: true },
    ),
    N(
      id('division'),
      'Division décimale',
      'Poser et effectuer des divisions décimales avec un dividende entier et un diviseur à un chiffre » ; « Poser et effectuer des divisions décimales avec un dividende décimal et un diviseur à un chiffre',
      [
        '7,5 ÷ 3 = 2,5, car 3 × 2,5 = 7,5. Le **quotient** a lui aussi une virgule.',
        'Pour 9 ÷ 4, on écrit 2 reste 1, puis une virgule et on continue : 2,25.',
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
        'Arrondis chaque nombre : 4,9 devient 5, 21 devient 20. Puis 5 × 20 = 100.',
      ],
      parNiveau([estNiveau1, estNiveau2, estNiveau3, estNiveau4, estNiveau5]),
      { mental: true },
    ),
    N(
      id('parentheses'),
      'Calculs avec parenthèses',
      'Savoir réaliser un calcul contenant une ou deux paires de parenthèses',
      [
        'On calcule d’abord ce qui est entre parenthèses : (8 + 2) × 5 = 10 × 5 = 50.',
        'Avec deux paires, on les calcule l’une après l’autre : (3 + 2) × (4 + 1) = 5 × 5 = 25.',
      ],
      parNiveau([paren1, paren2, paren3, paren4, paren5]),
      { mental: true },
    ),
  ];
  // « Estimer » avait déjà une version 2 : ses énoncés changent encore, donc version 3.
  return skills.map((s) => ({ ...s, version: s.id.endsWith('-estimer') ? 3 : 2 }));
}
