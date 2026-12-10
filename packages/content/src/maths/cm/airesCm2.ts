import { choice, num, traps } from '../../build.ts';
import { dec, fmt, r, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { Figure, QuestionDraft, Skill } from '../../types.ts';
import { NAMES } from '../kit.ts';
import { figureEnL, rectangleSurQuadrillage } from './airesCm1.ts';
import type { Contexte } from './contexte.ts';
import { cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Périmètres et aires » au CM2, 5 niveaux (lot ma-cm2-n05). Programme du cycle 3 (17 avril 2025) :
 * périmètre d'un polygone et problèmes sur ses côtés (aucune formule à mémoriser) ; aire d'un carré ou d'un
 * rectangle ; centimètre carré, décimètre carré, mètre carré et conversions. Les écritures décimales d'aires
 * (1 cm^2 = 0,01 dm^2) sont mémorisées en 6e : les conversions gardent ici des nombres entiers.
 */

/** Pièges numériques positifs, distincts de la bonne réponse. */
const positifs = (correct: Rational, list: readonly (readonly [Rational | number, string])[]) =>
  traps(
    correct,
    list.filter(([v]) => (typeof v === 'number' ? v : v.n) > 0),
  );

/** QCM de nombres avec unité : les `n` premières erreurs de valeurs différentes. */
const qcm = (rng: Rng, bonne: number, unite: string, list: readonly (readonly [number, string])[], n: number) => {
  const vus = new Set<number>([bonne]);
  const faux = list.filter(([v]) => v > 0 && !vus.has(v) && vus.add(v)).slice(0, n);
  return choice(
    rng,
    `${fmt(r(bonne))} ${unite}`,
    faux.map(([v, why]) => ({ label: `${fmt(r(v))} ${unite}`, why })),
  );
};

const somme = (l: readonly number[]) => l.reduce((a, b) => a + b, 0);

/** Longueurs d'un polygone qui existe : chaque côté est plus court que la somme des autres. */
function cotes(n: number, tire: (i: number) => number): number[] {
  for (;;) {
    const l = Array.from({ length: n }, (_, i) => tire(i));
    if (2 * Math.max(...l) < somme(l)) return l;
  }
}

// ——— Périmètre d'un polygone ———

const SOMMETS: Readonly<Record<number, readonly (readonly [number, number])[]>> = {
  3: [
    [0, 0],
    [6, 0],
    [2, 4],
  ],
  4: [
    [0, 0],
    [6, 0],
    [5, 4],
    [1, 3],
  ],
  5: [
    [0, 0],
    [6, 0],
    [7, 3],
    [3, 5],
    [-1, 3],
  ],
  6: [
    [0, 2],
    [2, 0],
    [5, 0],
    [7, 2],
    [5, 5],
    [2, 5],
  ],
};
const NOMS: Readonly<Record<number, string>> = { 3: 'triangle', 4: 'quadrilatère', 5: 'pentagone', 6: 'hexagone' };

const polygone = (labels: readonly string[]): Figure => ({
  kind: 'polygon',
  vertices: (SOMMETS[labels.length] ?? []).map(([x, y], i) => ({ name: 'ABCDEF'.charAt(i), x, y })),
  sideLabels: [...labels],
});

const perimetreN1 = (rng: Rng): QuestionDraft => {
  const n = rng.pick([4, 5, 6]);
  const l = cotes(n, () => rng.int(3, 12));
  const p = somme(l);
  return {
    prompt: `Choisis le périmètre de ${n === 6 ? 'cet' : 'ce'} ${NOMS[n]}.`,
    figure: polygone(l.map((x) => `${x} cm`)),
    ...qcm(
      rng,
      p,
      'cm',
      [
        [p - (l[0] ?? 0), 'Tu as oublié un côté : il faut les additionner tous.'],
        [p + (l[1] ?? 0), 'Tu as compté un côté deux fois.'],
        [p + 10, 'Vérifie ton addition : la retenue est fausse.'],
      ],
      2,
    ),
    hint: 'Fais le tour de la figure avec ton doigt, côté après côté.',
    steps: [
      `Compte les côtés : il y en a ${n}.`,
      `Additionne toutes les longueurs : ${l.join(' + ')} = ${p}.`,
      `Écris la réponse avec l’unité : **${p} cm**.`,
    ],
    targetSeconds: 25,
  };
};

const REGULIERS = [
  { nom: 'triangle équilatéral', n: 3 },
  { nom: 'carré', n: 4 },
  { nom: 'pentagone à côtés égaux', n: 5 },
  { nom: 'hexagone à côtés égaux', n: 6 },
] as const;

const perimetreN2 = (rng: Rng): QuestionDraft => {
  const f = rng.pick(REGULIERS);
  const c = rng.int(7, 25);
  const p = f.n * c;
  return {
    prompt: `Un ${f.nom} a des côtés de ${c} cm. Choisis son périmètre.`,
    ...qcm(
      rng,
      p,
      'cm',
      [
        [p - c, `Tu as oublié un côté : il y en a ${f.n}.`],
        [p + c, `Tu as compté un côté de trop : il y en a ${f.n}.`],
        [c + f.n, 'Il faut répéter la longueur pour chaque côté, pas ajouter le nombre de côtés.'],
        [c * c, 'Ça multiplie la longueur par elle-même : fais le tour.'],
      ],
      3,
    ),
    hint: 'Combien de côtés a cette figure ? Ils ont tous la même longueur.',
    steps: [
      `Compte les côtés de la figure : ${f.n}.`,
      `Multiplie la longueur d’un côté par ${f.n} : ${f.n} × ${c}.`,
      `Écris la réponse : **${p} cm**.`,
    ],
    targetSeconds: 25,
  };
};

const perimetreN3 = (rng: Rng): QuestionDraft => {
  const n = rng.pick([3, 4, 5]);
  const dixiemes = cotes(n, (i) => rng.int(2, 9) * 10 + (i === 0 ? rng.int(1, 9) : rng.int(0, 9)));
  const longueurs = dixiemes.map((d) => fmt(dec(d, 1)));
  const total = somme(dixiemes);
  return {
    prompt: `Écris le périmètre de ce ${NOMS[n]}, en cm.`,
    figure: polygone(longueurs.map((x) => `${x} cm`)),
    answer: { kind: 'number', value: dec(total, 1), unit: 'cm' },
    traps: positifs(dec(total, 1), [
      [dec(total - (dixiemes[0] ?? 0), 1), 'Tu as oublié un côté.'],
      [dec(total + (dixiemes[1] ?? 0), 1), 'Tu as compté un côté deux fois.'],
    ]),
    hint: 'Aligne les virgules, puis additionne tous les côtés.',
    steps: [
      'Lis la longueur de chaque côté sur la figure.',
      `Additionne-les, virgules alignées : ${longueurs.join(' + ')}.`,
      `Écris la réponse : **${fmt(dec(total, 1))} cm**.`,
    ],
    targetSeconds: 45,
  };
};

const perimetreN4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const [a = 0, b = 0, c = 0, d = 0] = cotes(4, () => rng.int(5, 20));
    const p = a + b + c + d;
    return {
      prompt: `Un quadrilatère a un périmètre de ${p} cm. Trois côtés mesurent ${a} cm, ${b} cm et ${c} cm. Écris la longueur du quatrième.`,
      answer: num(d, 'cm'),
      traps: positifs(r(d), [
        [a + b + c, 'Ça, c’est la somme des côtés connus : retire-la du périmètre.'],
        [p, 'Ça, c’est le tour entier. On cherche un seul côté.'],
      ]),
      hint: 'Que manque-t-il aux trois côtés pour faire le tour ?',
      steps: [
        `Additionne les côtés connus : ${a} + ${b} + ${c} = ${a + b + c}.`,
        `Cherche ce qui manque pour arriver à ${p}.`,
        `Soustrais : ${p} − ${a + b + c} = **${d} cm**.`,
      ],
      targetSeconds: 45,
    };
  }
  const m = rng.int(1, 3);
  const cm = rng.int(3, 18) * 5;
  const p = 2 * (m * 100 + cm);
  return {
    prompt: `Un rectangle mesure ${m} m de long et ${cm} cm de large. Écris son périmètre en cm.`,
    answer: num(p, 'cm'),
    traps: positifs(r(p), [
      [2 * (m + cm), 'Tu as mélangé les unités : change d’abord les mètres en centimètres.'],
      [p / 2, 'Un rectangle a 4 côtés : deux longueurs et deux largeurs.'],
    ]),
    hint: 'Mets les deux longueurs dans la même unité.',
    steps: [
      `Convertis la longueur : ${m} m = ${m * 100} cm.`,
      `Additionne les 4 côtés : ${m * 100} + ${cm} + ${m * 100} + ${cm}.`,
      `Écris la réponse : **${fmt(r(p))} cm**.`,
    ],
    targetSeconds: 50,
  };
};

const perimetreN5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const v = rng.int(0, 2);
  if (v === 0) {
    const L = rng.int(12, 30);
    const l = rng.int(6, 11);
    const portail = rng.int(2, 4);
    const rangs = rng.int(2, 3);
    const tour = 2 * (L + l) - portail;
    const res = tour * rangs;
    return {
      prompt: `${nom} clôture un enclos de ${L} m sur ${l} m. Un portail de ${portail} m reste sans fil. Le reste du tour reçoit ${rangs} rangs de fil. Combien de mètres de fil faut-il ?`,
      answer: num(res, 'm'),
      traps: positifs(r(res), [
        [tour, `Tu as compté un seul rang : il y en a ${rangs}.`],
        [2 * (L + l) * rangs, 'Tu as oublié le portail : pas de fil à cet endroit.'],
      ]),
      hint: 'Cherche d’abord la longueur d’un seul rang.',
      steps: [
        `Calcule le tour : ${L} + ${l} + ${L} + ${l} = ${2 * (L + l)} m.`,
        `Enlève le portail : ${2 * (L + l)} − ${portail} = ${tour} m.`,
        `Multiplie par les ${rangs} rangs : **${res} m**.`,
      ],
      targetSeconds: 70,
    };
  }
  if (v === 1) {
    const L = rng.int(7, 14) * 10;
    const l = rng.int(4, 6) * 10;
    const tour = 2 * (L + l);
    const tours = rng.int(3, 8);
    const km = dec(tour * tours, 3);
    return {
      prompt: `${nom} court ${tours} tours d’un terrain rectangulaire de ${L} m sur ${l} m. Écris la distance parcourue en km.`,
      answer: { kind: 'number', value: km, unit: 'km' },
      traps: positifs(km, [
        [r(tour * tours), 'Tu as laissé la distance en mètres : 1 km = 1 000 m.'],
        [dec(tour, 3), `Tu as compté un seul tour : il y en a ${tours}.`],
      ]),
      hint: 'Trouve la longueur d’un tour en mètres, puis change d’unité à la fin.',
      steps: [
        `Calcule un tour : ${L} + ${l} + ${L} + ${l} = ${tour} m.`,
        `Multiplie par ${tours} tours : ${fmt(r(tour * tours))} m.`,
        `Convertis, car 1 000 m = 1 km : **${fmt(km)} km**.`,
      ],
      targetSeconds: 80,
    };
  }
  const c = rng.int(12, 30);
  const n = rng.int(3, 6);
  const rouleau = rng.int(8, 10);
  const utilise = 4 * c * n;
  const reste = rouleau * 100 - utilise;
  return {
    prompt: `${nom} a un ruban de ${rouleau} m. Ce ruban entoure ${n} cadres carrés de ${c} cm de côté. Combien de centimètres de ruban reste-t-il ?`,
    answer: num(reste, 'cm'),
    traps: positifs(r(reste), [
      [utilise, 'Ça, c’est le ruban utilisé. On demande ce qui reste.'],
      [rouleau * 100 - 4 * c, `Tu as entouré un seul cadre : il y en a ${n}.`],
    ]),
    hint: 'Calcule le ruban utilisé, puis compare avec la longueur de départ.',
    steps: [
      `Calcule le ruban utilisé : 4 × ${c} × ${n} = ${utilise} cm.`,
      `Convertis le ruban de départ : ${rouleau} m = ${rouleau * 100} cm.`,
      `Soustrais : ${rouleau * 100} − ${utilise} = **${reste} cm**.`,
    ],
    targetSeconds: 70,
  };
};

// ——— Aire en carreaux ———

const aireN1 = (rng: Rng): QuestionDraft => {
  const L = rng.int(4, 8);
  const l = rng.int(2, 5);
  const a = L * l;
  return {
    prompt: 'Chaque carreau mesure 1 cm de côté. Choisis l’aire de ce rectangle.',
    figure: rectangleSurQuadrillage(L, l),
    ...qcm(
      rng,
      a,
      'cm^2',
      [
        [2 * (L + l), 'Ça, c’est le tour du rectangle : compte les carreaux à l’intérieur.'],
        [L + l, 'Tu as additionné : multiplie les carreaux d’une rangée par le nombre de rangées.'],
        [a + L, 'Tu as compté une rangée de trop.'],
      ],
      2,
    ),
    hint: 'Combien de carreaux dans une rangée ? Combien de rangées ?',
    steps: [
      `Compte les carreaux d’une rangée : il y en a ${L}.`,
      `Compte les rangées : il y en a ${l}.`,
      `Multiplie ${L} × ${l} : tu obtiens **${a} cm^2**.`,
    ],
    targetSeconds: 25,
  };
};

const aireN2 = (rng: Rng): QuestionDraft => {
  const L = rng.int(5, 8);
  const l = rng.int(4, 6);
  const a = rng.int(1, L - 2);
  const b = rng.int(1, l - 2);
  const res = L * l - a * b;
  return {
    prompt: 'Chaque carreau mesure 1 cm de côté. Choisis l’aire de cette figure.',
    figure: figureEnL(L, l, a, b),
    ...qcm(
      rng,
      res,
      'cm^2',
      [
        [L * l, 'Tu as compté aussi le coin vide.'],
        [2 * (L + l), 'Ça, c’est le tour : compte les carreaux à l’intérieur.'],
        [L * l + a * b, 'Le coin vide s’enlève, il ne s’ajoute pas.'],
        [res + 1, 'Recompte : il y a un carreau de trop.'],
        [res - 1, 'Recompte : il manque un carreau.'],
      ],
      3,
    ),
    hint: 'Imagine le grand rectangle complet, puis regarde ce qui manque.',
    steps: [
      `Calcule le grand rectangle : ${L} × ${l} = ${L * l} carreaux.`,
      `Calcule le coin vide : ${a} × ${b} = ${a * b} carreaux.`,
      `Soustrais : tu obtiens **${res} cm^2**.`,
    ],
    targetSeconds: 40,
  };
};

const OBJETS = [
  { o: 'Un timbre', u: 'cm', min: 2, max: 5 },
  { o: 'Une carte', u: 'cm', min: 6, max: 12 },
  { o: 'Une affiche', u: 'dm', min: 3, max: 9 },
  { o: 'Un plateau', u: 'dm', min: 2, max: 8 },
  { o: 'Une chambre', u: 'm', min: 3, max: 6 },
  { o: 'Un potager', u: 'm', min: 4, max: 12 },
] as const;

const aireN3 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  const carre = rng.int(0, 2) === 0;
  const L = rng.int(o.min + 1, o.max);
  const l = carre ? L : rng.int(o.min, L - 1);
  const a = L * l;
  return {
    prompt: carre
      ? `${o.o} de forme carrée mesure ${L} ${o.u} de côté. Écris son aire en ${o.u}^2.`
      : `${o.o} de forme rectangulaire mesure ${L} ${o.u} sur ${l} ${o.u}. Écris son aire en ${o.u}^2.`,
    answer: num(a, `${o.u}^2`),
    traps: positifs(r(a), [
      [2 * (L + l), 'Ça, c’est le périmètre. L’aire compte les carrés à l’intérieur.'],
      [L + l, 'Il faut multiplier les deux côtés, pas les additionner.'],
    ]),
    hint: `Imagine des carrés de 1 ${o.u} de côté rangés à l’intérieur.`,
    steps: [
      `Imagine une rangée de ${L} carrés de 1 ${o.u} de côté.`,
      `Compte les rangées : il y en a ${l}.`,
      `Multiplie : ${L} × ${l} = **${a} ${o.u}^2**.`,
    ],
    targetSeconds: 30,
  };
};

const aireN4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 2) === 0) {
    const c = rng.int(3, 10);
    return {
      prompt: `Un carré a une aire de ${c * c} cm^2. Écris la longueur de son côté.`,
      answer: num(c, 'cm'),
      traps: positifs(r(c), [
        [2 * c, 'Tu as pris deux côtés : on en demande un seul.'],
        [c * 4, 'Ça, c’est le périmètre. On demande un seul côté.'],
      ]),
      hint: 'Quel nombre multiplié par lui-même donne cette aire ?',
      steps: [
        'Retiens ceci : aire d’un carré = côté × côté.',
        `Cherche dans tes tables : ${c} × ${c} = ${c * c}.`,
        `Écris le côté : **${c} cm**.`,
      ],
      targetSeconds: 45,
    };
  }
  const L = rng.int(5, 12);
  const l = rng.int(3, L - 1);
  const a = L * l;
  return {
    prompt: `Un rectangle a une aire de ${a} cm^2 et une longueur de ${L} cm. Écris sa largeur.`,
    answer: num(l, 'cm'),
    traps: positifs(r(l), [
      [a - L, 'On ne soustrait pas : cherche combien de rangées il y a.'],
      [a - 2 * L, 'Ici, on parle de l’aire, pas du tour.'],
    ]),
    hint: 'Chaque rangée contient autant de carrés que la longueur.',
    steps: [
      `Imagine des rangées de ${L} carrés de 1 cm de côté.`,
      `Cherche combien de rangées donnent ${a} carrés.`,
      `Divise : ${a} ÷ ${L} = **${l} cm**.`,
    ],
    targetSeconds: 45,
  };
};

const aireN5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const v = rng.int(0, 2);
  if (v === 0) {
    const L = rng.int(6, 12);
    const l = rng.int(3, 5);
    const a = rng.int(1, 2);
    const b = rng.int(1, 2);
    const res = L * l - a * b;
    return {
      prompt: `${nom} peint un mur de ${L} m sur ${l} m. La fenêtre de ${a} m sur ${b} m n’est pas peinte. Écris l’aire à peindre en m^2.`,
      answer: num(res, 'm^2'),
      traps: positifs(r(res), [
        [L * l, 'Tu as oublié la fenêtre : on ne la peint pas.'],
        [L * l + a * b, 'La fenêtre s’enlève, elle ne s’ajoute pas.'],
      ]),
      hint: 'Calcule l’aire du mur. Puis pense à la place de la fenêtre.',
      steps: [
        `Calcule l’aire du mur : ${L} × ${l} = ${L * l} m^2.`,
        `Calcule l’aire de la fenêtre : ${a} × ${b} = ${a * b} m^2.`,
        `Soustrais : ${L * l} − ${a * b} = **${res} m^2**.`,
      ],
      targetSeconds: 70,
    };
  }
  if (v === 1) {
    const c = rng.int(3, 6);
    const L = rng.int(7, 12);
    const l = rng.int(2, 5);
    const res = c * c + L * l;
    return {
      prompt: `${nom} sème du gazon sur un carré de ${c} m de côté. ${nom} en sème aussi sur un rectangle de ${L} m sur ${l} m. Écris l’aire totale en m^2.`,
      answer: num(res, 'm^2'),
      traps: positifs(r(res), [
        [4 * c + 2 * (L + l), 'Tu as calculé des tours : le gazon couvre la surface.'],
        [L * l, 'Tu as oublié le carré.'],
        [c * c, 'Tu as oublié le rectangle.'],
      ]),
      hint: 'Trouve chaque aire séparément, puis rassemble-les.',
      steps: [
        `Calcule l’aire du carré : ${c} × ${c} = ${c * c} m^2.`,
        `Calcule l’aire du rectangle : ${L} × ${l} = ${L * l} m^2.`,
        `Additionne : ${c * c} + ${L * l} = **${res} m^2**.`,
      ],
      targetSeconds: 70,
    };
  }
  const L = rng.int(4, 8);
  const l = rng.int(3, 6);
  const paquet = rng.pick([2, 3, 4]);
  const a = L * l;
  const res = Math.ceil(a / paquet);
  return {
    prompt: `${nom} carrelle un sol de ${L} m sur ${l} m. Un paquet couvre ${paquet} m^2. Combien de paquets faut-il acheter ?`,
    answer: num(res),
    traps: positifs(r(res), [
      [a, 'Ça, c’est l’aire du sol. Un paquet couvre plusieurs mètres carrés.'],
      [Math.floor(a / paquet), 'Il manquerait du carrelage : prends un paquet de plus.'],
      [a * paquet, 'Il faut partager l’aire en paquets, pas multiplier.'],
    ]),
    hint: 'Calcule l’aire du sol, puis cherche combien de paquets la couvrent.',
    steps: [
      `Calcule l’aire du sol : ${L} × ${l} = ${a} m^2.`,
      `Cherche combien de fois ${paquet} m^2 il faut pour couvrir ${a} m^2.`,
      `Prends assez de paquets pour tout couvrir : **${res}**.`,
    ],
    targetSeconds: 80,
  };
};

// ——— Convertir des aires ———

const PAIRES = [
  ['m', 'dm'],
  ['dm', 'cm'],
] as const;
const n = (x: number) => fmt(r(x));
const pourquoiCent = (g: string, p: string) => `1 ${g}^2 est l’aire d’un carré de 10 ${p} de côté : 100 ${p}^2.`;

const conversionN1 = (rng: Rng): QuestionDraft => {
  const [g, p] = rng.pick(PAIRES);
  const k = rng.int(2, 9);
  return {
    prompt: `Choisis l’aire égale à ${k} ${g}^2.`,
    ...qcm(
      rng,
      k * 100,
      `${p}^2`,
      [
        [k * 10, 'Pour les aires, on ne multiplie pas par 10 : un carré a deux côtés.'],
        [k * 1000, 'C’est trop : 10 rangées de 10 carrés font 100.'],
      ],
      2,
    ),
    hint: `Imagine un carré de 1 ${g} de côté rempli de petits carrés.`,
    steps: [
      `Dessine un carré de 1 ${g} de côté : 10 ${p} sur 10 ${p}.`,
      `Compte les petits carrés : 10 × 10 = 100 ${p}^2.`,
      `Multiplie par ${k} : tu obtiens **${k * 100} ${p}^2**.`,
    ],
    targetSeconds: 20,
  };
};

const conversionN2 = (rng: Rng): QuestionDraft => {
  const [g, p] = rng.pick(PAIRES);
  const k = rng.int(2, 30);
  return {
    prompt: `Choisis l’aire égale à ${n(k * 100)} ${p}^2.`,
    ...qcm(
      rng,
      k,
      `${g}^2`,
      [
        [k * 10, `Il faut des paquets de 100 ${p}^2, pas de 10.`],
        [k * 100, 'Tu as gardé le même nombre en changeant d’unité.'],
        [k * 10_000, 'Vers une unité plus grande, le nombre devient plus petit.'],
      ],
      3,
    ),
    hint: `Combien de ${p}^2 faut-il pour faire 1 ${g}^2 ?`,
    steps: [
      pourquoiCent(g, p).replace(/^1/, 'Retiens ceci : 1'),
      `Fais des paquets de 100 dans ${n(k * 100)}.`,
      `Compte les paquets : **${k} ${g}^2**.`,
    ],
    targetSeconds: 30,
  };
};

const conversionN3 = (rng: Rng): QuestionDraft => {
  const [g, p] = rng.pick(PAIRES);
  const k = rng.int(3, 90);
  const descend = rng.int(0, 1) === 0;
  const res = descend ? k * 100 : k;
  const [de, vers] = descend ? [g, p] : [p, g];
  const depart = descend ? k : k * 100;
  return {
    prompt: `Complète : ${n(depart)} ${de}^2 = … ${vers}^2`,
    answer: num(res, `${vers}^2`),
    traps: positifs(r(res), [
      [k * 10, 'Pour les aires, on passe par 100 et non par 10.'],
      [descend ? k : k * 10_000, 'Regarde le sens : petite unité, grand nombre.'],
    ]),
    hint: `Rappelle-toi combien de ${p}^2 contient 1 ${g}^2.`,
    steps: [
      pourquoiCent(g, p).replace(/^1/, 'Retiens ceci : 1'),
      descend ? `Multiplie : ${k} × 100.` : `Fais des paquets de 100 : ${n(depart)} ÷ 100.`,
      `Écris la réponse : **${n(res)} ${vers}^2**.`,
    ],
    targetSeconds: 30,
  };
};

const conversionN4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 2) === 0) {
    const k = rng.int(1, 9);
    const res = k * 10_000;
    return {
      prompt: `Complète : ${k} m^2 = … cm^2`,
      answer: num(res, 'cm^2'),
      traps: positifs(r(res), [
        [k * 100, 'Ça, c’est le nombre de dm^2 : convertis encore en cm^2.'],
        [k * 1000, 'Compte 100 puis encore 100, pas 1 000.'],
      ]),
      hint: 'Passe d’abord par les dm^2.',
      steps: [
        `Convertis en dm^2 : ${k} m^2 = ${k * 100} dm^2.`,
        `Convertis encore : multiplie ${k * 100} par 100.`,
        `Écris la réponse : **${n(res)} cm^2**.`,
      ],
      targetSeconds: 45,
    };
  }
  const [g, p] = rng.pick(PAIRES);
  const a = rng.int(2, 9);
  const b = rng.int(1, 99);
  const res = a * 100 + b;
  return {
    prompt: `Complète : ${a} ${g}^2 ${b} ${p}^2 = … ${p}^2`,
    answer: num(res, `${p}^2`),
    traps: positifs(r(res), [
      [a * 10 + b, 'Chaque grande unité d’aire vaut 100 petites, pas 10.'],
      [a + b, 'Convertis avant d’additionner : les unités sont différentes.'],
      [Number(`${a}${b}`), 'Ne colle pas les chiffres : convertis, puis additionne.'],
    ]),
    hint: 'Convertis la grande unité, puis ajoute le reste.',
    steps: [
      `Convertis : ${a} ${g}^2 = ${a * 100} ${p}^2.`,
      `Ajoute les ${b} ${p}^2 restants.`,
      `Écris la réponse : **${res} ${p}^2**.`,
    ],
    targetSeconds: 45,
  };
};

const conversionN5 = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const v = rng.int(0, 2);
  if (v === 0) {
    const m = rng.int(2, 5);
    const pris = rng.int(11, 95);
    const res = m * 100 - pris;
    return {
      prompt: `${nom} a ${m} m^2 de tissu. Un morceau de ${pris} dm^2 est découpé. Combien de dm^2 reste-t-il ?`,
      answer: num(res, 'dm^2'),
      traps: positifs(r(res), [
        [m * 10 - pris, '1 m^2 vaut 100 dm^2, pas 10.'],
        [m * 100 + pris, 'On découpe : il reste moins de tissu qu’au départ.'],
      ]),
      hint: 'Mets les deux aires dans la même unité.',
      steps: [
        `Convertis le tissu : ${m} m^2 = ${m * 100} dm^2.`,
        `Enlève le morceau : ${m * 100} − ${pris}.`,
        `Écris la réponse : **${res} dm^2**.`,
      ],
      targetSeconds: 60,
    };
  }
  if (v === 1) {
    const d = rng.int(3, 12);
    const c = rng.pick([4, 10, 20, 25, 50]);
    const res = (d * 100) / c;
    return {
      prompt: `${nom} découpe une feuille de ${d} dm^2 en étiquettes de ${c} cm^2, sans perte. Combien d’étiquettes cela fait-il ?`,
      answer: num(res),
      traps: positifs(r(res), [
        ...(Number.isInteger((d * 10) / c) ? [[(d * 10) / c, '1 dm^2 vaut 100 cm^2, pas 10.'] as const] : []),
        [d * 100, 'Ça, c’est l’aire en cm^2. Il faut la partager en étiquettes.'],
      ]),
      hint: 'Exprime la feuille avec la même unité que les étiquettes.',
      steps: [
        `Convertis la feuille : ${d} dm^2 = ${n(d * 100)} cm^2.`,
        `Partage en morceaux de ${c} cm^2.`,
        `Divise : ${n(d * 100)} ÷ ${c} = **${n(res)}**.`,
      ],
      targetSeconds: 80,
    };
  }
  const m = rng.int(1, 4);
  const d = rng.int(2, 9) * 10;
  const e = rng.int(11, 89);
  const res = m * 100 + d + e;
  return {
    prompt: `${nom} peint une porte de ${m} m^2 ${d} dm^2, puis un volet de ${e} dm^2. Écris l’aire peinte en dm^2.`,
    answer: num(res, 'dm^2'),
    traps: positifs(r(res), [
      [m * 100 + d, 'Tu as oublié le volet.'],
      [m + d + e, 'Convertis les m^2 avant d’additionner.'],
    ]),
    hint: 'Mets tout en dm^2 avant de rassembler.',
    steps: [
      `Convertis la porte : ${m} m^2 ${d} dm^2 = ${m * 100 + d} dm^2.`,
      `Ajoute le volet : ${m * 100 + d} + ${e}.`,
      `Écris la réponse : **${res} dm^2**.`,
    ],
    targetSeconds: 60,
  };
};

/** Les trois notions du chapitre « Périmètres et aires » du CM2, avec les identifiants d'origine. */
export function airesCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('perimetre'),
      'Périmètre d’un polygone',
      'Résoudre des problèmes mettant en jeu les longueurs des côtés d’un polygone et son périmètre',
      [
        'Le **périmètre**, c’est la longueur du tour d’une figure.',
        'Additionne tous les côtés, dans la même unité.',
        'Exemple : un hexagone avec 6 côtés de 2 cm : 6 × 2 = 12 cm.',
      ],
      parNiveau([perimetreN1, perimetreN2, perimetreN3, perimetreN4, perimetreN5]),
    ),
    N(
      id('aire-carreaux'),
      'Aire en carreaux',
      'Déterminer l’aire d’un carré ou d’un rectangle',
      [
        'L’**aire** mesure la surface : on compte les carrés à l’intérieur.',
        'Un carré de 1 cm de côté a une aire de 1 cm^2.',
        'Exemple : un rectangle de 5 cm sur 3 cm contient 5 × 3 = 15 cm^2.',
      ],
      parNiveau([aireN1, aireN2, aireN3, aireN4, aireN5]),
    ),
    N(
      id('conversions-aire'),
      'Convertir des aires',
      'Convertir des aires entre différentes unités',
      [
        '1 m^2 est l’aire d’un carré de 10 dm sur 10 dm : 100 dm^2.',
        'De même, 1 dm^2 = 100 cm^2.',
        'Exemple : 3 m^2 = 300 dm^2.',
      ],
      parNiveau([conversionN1, conversionN2, conversionN3, conversionN4, conversionN5]),
      { tools: ['conversion-aire'] },
    ),
  ];
}
