import { choice, num, traps } from '../../build.ts';
import { dec, fmt, r, type Rational } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { big, NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { associer, cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Longueurs, masses, contenances » au CM1, 5 niveaux (lot ma-cm1-n04). Programme du cycle 3 (17 avril 2025) :
 * unités de longueur du millimètre au kilomètre, de masse du milligramme au kilogramme et la tonne, de contenance
 * du millilitre à l'hectolitre ; connaître les relations entre unités ; choisir une unité adaptée.
 * Au cours moyen, les élèves n'utilisent pas de tableau de conversion : ils s'appuient sur les relations connues
 * (« 3,5 mètres est égal à 350 centimètres, car 1 mètre est égal à 100 centimètres »).
 */

/** Unité et exposant de sa valeur en puissance de 10 (mètre = 0, kilomètre = 3, millimètre = −3). */
export interface Unite {
  readonly u: string;
  readonly e: number;
}

export const LONGUEUR: readonly Unite[] = [
  { u: 'mm', e: -3 },
  { u: 'cm', e: -2 },
  { u: 'dm', e: -1 },
  { u: 'm', e: 0 },
  { u: 'km', e: 3 },
];
export const MASSE: readonly Unite[] = [
  { u: 'mg', e: -3 },
  { u: 'g', e: 0 },
  { u: 'kg', e: 3 },
  { u: 't', e: 6 },
];
export const CONTENANCE: readonly Unite[] = [
  { u: 'mL', e: -3 },
  { u: 'cL', e: -2 },
  { u: 'dL', e: -1 },
  { u: 'L', e: 0 },
  { u: 'hL', e: 2 },
];

/** Tire jusqu'à obtenir une valeur (le tirage peut refuser des cas : doublons, bornes). */
function tirer<T>(f: () => T | null): T {
  for (let i = 0; i < 1000; i++) {
    const v = f();
    if (v !== null) return v;
  }
  throw new Error('tirage impossible');
}
const p10 = (k: number) => 10 ** k;

interface Paire {
  readonly de: Unite;
  readonly vers: Unite;
  /** Nombre de zéros de la relation : 1 `de` = 10^k `vers`. */
  readonly k: number;
}
/** Paires d'unités du même tableau, dans le sens `grand → petit` (`bas`) ou `petit → grand` (`haut`). */
export function paires(unites: readonly Unite[], sens: 'bas' | 'haut', ecartMax: number): Paire[] {
  return unites.flatMap((de) =>
    unites.flatMap((vers) => {
      const k = sens === 'bas' ? de.e - vers.e : vers.e - de.e;
      return k >= 1 && k <= ecartMax ? [{ de, vers, k }] : [];
    }),
  );
}

// ——— Convertir : une fabrique de niveaux par grandeur ———

interface Grandeur {
  readonly unites: readonly Unite[];
  /** Relations « 1 unité = … unité » proposées au niveau 1 (de la plus grande à la plus petite). */
  readonly relations: readonly (readonly [string, string])[];
  readonly problemes: readonly ((rng: Rng) => QuestionDraft)[];
}

const expo = (g: Grandeur, u: string) => g.unites.find((x) => x.u === u)?.e ?? 0;

const convNiveau1 =
  (g: Grandeur) =>
  (rng: Rng): QuestionDraft => {
    const [uf, ut] = rng.pick(g.relations);
    const f = p10(expo(g, uf) - expo(g, ut));
    const autres = [10, 100, 1000].filter((v) => v !== f);
    return {
      prompt: `Choisis le nombre qui complète : 1 ${uf} = … ${ut}`,
      ...choice(
        rng,
        big(f),
        autres.map((w) => ({
          label: big(w),
          why: `${big(w)} ${ut} font ${w > f ? 'plus' : 'moins'} que 1 ${uf} : regarde la relation entre ces deux unités.`,
        })),
      ),
      hint: `Imagine 1 ${uf} découpé en petits morceaux de 1 ${ut}.`,
      steps: [
        `Regarde les unités : ${uf} est plus grande que ${ut}.`,
        `Compte combien de ${ut} il faut pour faire 1 ${uf}.`,
        `Rappelle-toi la relation : 1 ${uf} = **${big(f)} ${ut}**.`,
      ],
      targetSeconds: 15,
    };
  };

const convNiveau2 =
  (g: Grandeur) =>
  (rng: Rng): QuestionDraft => {
    const { de, vers, k } = rng.pick(paires(g.unites, 'bas', 3));
    const x = rng.int(2, 9);
    const f = p10(k);
    const res = x * f;
    const candidats: [Rational, string][] = [];
    if (k <= 2)
      candidats.push([r(x, f), `Tu as divisé : ${vers.u} est plus petite que ${de.u}, il faut plus d’unités.`]);
    if (k >= 2) candidats.push([r(x * p10(k - 1)), `Il manque un zéro : 1 ${de.u} = ${big(f)} ${vers.u}.`]);
    if (k >= 3) candidats.push([r(x * p10(k - 2)), `Il manque deux zéros : 1 ${de.u} = ${big(f)} ${vers.u}.`]);
    candidats.push([r(x * p10(k + 1)), `Il y a un zéro de trop : 1 ${de.u} = ${big(f)} ${vers.u}.`]);
    candidats.push([r(x * p10(k + 2)), `Il y a trop de zéros : 1 ${de.u} = ${big(f)} ${vers.u}.`]);
    const faux = candidats.slice(0, 3);
    return {
      prompt: `Choisis le résultat : ${x} ${de.u} = … ${vers.u}`,
      ...choice(
        rng,
        `${big(res)} ${vers.u}`,
        faux.map(([v, why]) => ({ label: `${fmt(v)} ${vers.u}`, why })),
      ),
      hint: `Cherche d’abord combien de ${vers.u} font 1 ${de.u}.`,
      steps: [
        `Regarde les unités : ${vers.u} est plus petite que ${de.u}.`,
        `Cherche la relation : 1 ${de.u} = ${big(f)} ${vers.u}.`,
        `Multiplie ${x} par ${big(f)} : ajoute ${k} zéro${k > 1 ? 's' : ''} à ${x}.`,
        `Écris la réponse : ${x} ${de.u} = **${big(res)} ${vers.u}**.`,
      ],
      targetSeconds: 25,
    };
  };

const convNiveau3 =
  (g: Grandeur) =>
  (rng: Rng): QuestionDraft => {
    const { de, vers, k } = rng.pick(paires(g.unites, 'bas', 3));
    const dixiemes = tirer(() => {
      const v = rng.int(11, 999);
      return v % 10 === 0 ? null : v;
    });
    const x = dec(dixiemes, 1);
    const f = p10(k);
    const res = dixiemes * p10(k - 1);
    const pieges: [Rational, string][] = [
      [dec(dixiemes, 1 + k), `Tu as divisé : ${vers.u} est plus petite que ${de.u}, il faut plus d’unités.`],
      [r(dixiemes * p10(k)), `Il y a un zéro de trop : 1 ${de.u} = ${big(f)} ${vers.u}.`],
    ];
    if (k >= 2) pieges.push([r(dixiemes * p10(k - 2)), `Il manque un zéro : 1 ${de.u} = ${big(f)} ${vers.u}.`]);
    return {
      prompt: `Complète : ${fmt(x)} ${de.u} = … ${vers.u}`,
      answer: num(res, vers.u),
      traps: traps(r(res), pieges),
      hint: `Cherche d’abord combien de ${vers.u} font 1 ${de.u}.`,
      steps: [
        `Regarde les unités : ${vers.u} est plus petite que ${de.u}.`,
        `Cherche la relation : 1 ${de.u} = ${big(f)} ${vers.u}.`,
        `Multiplie ${fmt(x)} par ${big(f)} : décale la virgule de ${k} place${k > 1 ? 's' : ''} vers la droite. Ajoute des zéros si besoin.`,
        `Écris la réponse : ${fmt(x)} ${de.u} = **${big(res)} ${vers.u}**.`,
      ],
      targetSeconds: 30,
    };
  };

const convNiveau4 =
  (g: Grandeur) =>
  (rng: Rng): QuestionDraft => {
    const { de, vers, k } = rng.pick(paires(g.unites, 'haut', 3));
    const m = tirer(() => {
      const v = rng.int(11, 999);
      return v % 10 === 0 ? null : v;
    });
    const x = m * p10(Math.max(0, k - 2));
    const decimales = Math.min(k, 2);
    const res = dec(m, decimales);
    const f = p10(k);
    return {
      prompt: `Complète : ${big(x)} ${de.u} = … ${vers.u}`,
      answer: num(res, vers.u),
      traps: traps(res, [
        [r(x * f), `Tu as multiplié : ${vers.u} est plus grande que ${de.u}, il faut moins d’unités.`],
        [dec(m, decimales + 1), `La virgule est une place trop à gauche : 1 ${vers.u} = ${big(f)} ${de.u}.`],
        [dec(m, decimales - 1), `La virgule est une place trop à droite : 1 ${vers.u} = ${big(f)} ${de.u}.`],
      ]),
      hint: `Cherche d’abord combien de ${de.u} font 1 ${vers.u}.`,
      steps: [
        `Regarde les unités : ${vers.u} est plus grande que ${de.u}.`,
        `Cherche la relation : 1 ${vers.u} = ${big(f)} ${de.u}.`,
        `Divise ${big(x)} par ${big(f)} : décale la virgule de ${k} place${k > 1 ? 's' : ''} vers la gauche. Ajoute des zéros si besoin.`,
        `Écris la réponse : ${big(x)} ${de.u} = **${fmt(res)} ${vers.u}**.`,
      ],
      targetSeconds: 40,
    };
  };

const convNiveau5 =
  (g: Grandeur) =>
  (rng: Rng): QuestionDraft =>
    rng.pick(g.problemes)(rng);

// ——— Problèmes du niveau 5 ———

/** Pièges numériques : ceux qui seraient négatifs n'ont pas de sens et sont écartés. */
const piegesPositifs = (correct: Rational, list: readonly (readonly [Rational | number, string])[]) =>
  traps(
    correct,
    list.filter(([v]) => (typeof v === 'number' ? v : v.n) > 0),
  );

const pbLongueur: Grandeur['problemes'] = [
  (rng) => {
    const a = rng.int(2, 5);
    const b = rng.int(20, 90);
    const c = rng.int(20, 90);
    const res = a * 100 - b - c;
    return {
      prompt: `Un ruban mesure ${a} m. On en coupe ${b} cm pour un cadeau, puis ${c} cm pour un autre. Combien de centimètres reste-t-il ?`,
      answer: num(res, 'cm'),
      traps: piegesPositifs(r(res), [
        [a * 100 + b + c, 'On coupe le ruban : il en reste moins qu’au départ. Soustrais.'],
        [a * 100 - b, `Il y a deux coupes : ${b} cm, puis ${c} cm.`],
        [a * 10 - b - c, `1 m = 100 cm, pas 10 cm : ${a} m = ${a * 100} cm.`],
      ]),
      hint: 'Écris la longueur du ruban en centimètres.',
      steps: [
        `Convertis le ruban : ${a} m = ${a} × 100 = ${a * 100} cm.`,
        `Additionne les coupes : ${b} + ${c} = ${b + c} cm.`,
        `Soustrais : ${a * 100} − ${b + c} = **${res} cm**.`,
      ],
      targetSeconds: 60,
    };
  },
  (rng) => {
    const a = rng.int(2, 9);
    const b = rng.int(1, 18) * 50;
    const res = a * 1000 - b;
    return {
      prompt: `Une randonnée mesure ${a} km. On a déjà marché ${big(b)} m. Combien de mètres reste-t-il à parcourir ?`,
      answer: num(res, 'm'),
      traps: piegesPositifs(r(res), [
        [a * 1000 + b, 'Il reste moins que la randonnée entière : soustrais.'],
        [a * 100 - b, `1 km = 1 000 m, pas 100 m : ${a} km = ${big(a * 1000)} m.`],
      ]),
      hint: 'Écris la longueur de la randonnée en mètres.',
      steps: [
        `Convertis la randonnée : ${a} km = ${a} × 1 000 = ${big(a * 1000)} m.`,
        `Regarde ce qui est déjà fait : ${big(b)} m.`,
        `Soustrais : ${big(a * 1000)} − ${big(b)} = **${big(res)} m**.`,
      ],
      targetSeconds: 60,
    };
  },
  (rng) => {
    const n = rng.pick([2, 4, 5]);
    const a = rng.int(2, 6);
    const res = (a * 100) / n;
    return {
      prompt: `Une corde de ${a} m est coupée en ${n} morceaux de même longueur. Combien de centimètres mesure chaque morceau ?`,
      answer: num(res, 'cm'),
      traps: piegesPositifs(r(res), [
        [r(a, n), `1 m = 100 cm : convertis ${a} m en centimètres avant de partager.`],
        [a * 100 * n, `Partager en ${n}, c’est diviser par ${n}, pas multiplier.`],
      ]),
      hint: 'Écris la longueur de la corde en centimètres.',
      steps: [
        `Convertis la corde : ${a} m = ${a} × 100 = ${a * 100} cm.`,
        `Partage en ${n} morceaux : divise par ${n}.`,
        `Calcule ${a * 100} ÷ ${n} : chaque morceau mesure **${res} cm**.`,
      ],
      targetSeconds: 60,
    };
  },
];

const pbMasse: Grandeur['problemes'] = [
  (rng) => {
    const a = rng.int(2, 5);
    const b = rng.int(3, 18) * 50;
    const res = a * 1000 - b;
    return {
      prompt: `Un sac contient ${a} kg de pommes de terre. On en utilise ${b} g pour une soupe. Combien de grammes reste-t-il ?`,
      answer: num(res, 'g'),
      traps: piegesPositifs(r(res), [
        [a * 1000 + b, 'On utilise des pommes de terre : il en reste moins. Soustrais.'],
        [a * 100 - b, `1 kg = 1 000 g, pas 100 g : ${a} kg = ${big(a * 1000)} g.`],
      ]),
      hint: 'Écris la masse du sac en grammes.',
      steps: [
        `Convertis le sac : ${a} kg = ${a} × 1 000 = ${big(a * 1000)} g.`,
        `Regarde ce qui est utilisé : ${b} g.`,
        `Soustrais : ${big(a * 1000)} − ${b} = **${big(res)} g**.`,
      ],
      targetSeconds: 60,
    };
  },
  (rng) => {
    const nom = rng.pick(NAMES);
    const dixiemes = rng.int(11, 49);
    const b = rng.int(2, 9) * 50;
    const res = dixiemes * 100 + b;
    return {
      prompt: `Dans son cartable, ${nom} met ${fmt(dec(dixiemes, 1))} kg de livres et ${b} g de goûter. Combien de grammes pèsent les livres et le goûter ensemble ?`,
      answer: num(res, 'g'),
      traps: piegesPositifs(r(res), [
        [dixiemes * 10 + b, `1 kg = 1 000 g : convertis ${fmt(dec(dixiemes, 1))} kg en grammes.`],
        [r(dixiemes + b * 10, 10), `Tu as additionné des kilogrammes et des grammes : mets les deux en grammes.`],
      ]),
      hint: 'Mets les deux masses dans la même unité.',
      steps: [
        `Convertis les livres : ${fmt(dec(dixiemes, 1))} kg = ${big(dixiemes * 100)} g.`,
        `Regarde le goûter : ${b} g.`,
        `Additionne : ${big(dixiemes * 100)} + ${b} = **${big(res)} g**.`,
      ],
      targetSeconds: 60,
    };
  },
  (rng) => {
    const n = rng.int(2, 9);
    const p = rng.pick([200, 250, 400, 500, 750]);
    const res = dec((n * p) / 10, 2);
    return {
      prompt: `Un cageot contient ${n} melons de ${p} g chacun. Combien de kilogrammes pèsent les melons ?`,
      answer: num(res, 'kg'),
      traps: piegesPositifs(res, [
        [n * p, `${big(n * p)} est la masse en grammes : convertis en kilogrammes.`],
        [dec(n * p, 2), `1 kg = 1 000 g : divise par 1 000, pas par 100.`],
      ]),
      hint: 'Calcule d’abord la masse de tous les melons, en grammes.',
      steps: [
        `Multiplie : ${n} × ${p} = ${big(n * p)} g.`,
        'Cherche la relation : 1 kg = 1 000 g.',
        `Divise ${big(n * p)} par 1 000 : les melons pèsent **${fmt(res)} kg**.`,
      ],
      targetSeconds: 60,
    };
  },
];

const pbContenance: Grandeur['problemes'] = [
  (rng) => {
    const a = rng.int(2, 5);
    const b = rng.int(2, 9) * 10;
    const res = a * 100 - b;
    return {
      prompt: `Un bidon contient ${a} L d’eau. On en verse ${b} cL pour arroser. Combien de centilitres reste-t-il ?`,
      answer: num(res, 'cL'),
      traps: piegesPositifs(r(res), [
        [a * 100 + b, 'On verse de l’eau : il en reste moins. Soustrais.'],
        [a * 10 - b, `1 L = 100 cL, pas 10 cL : ${a} L = ${a * 100} cL.`],
      ]),
      hint: 'Écris la contenance du bidon en centilitres.',
      steps: [
        `Convertis le bidon : ${a} L = ${a} × 100 = ${a * 100} cL.`,
        `Regarde ce qu’on verse : ${b} cL.`,
        `Soustrais : ${a * 100} − ${b} = **${res} cL**.`,
      ],
      targetSeconds: 60,
    };
  },
  (rng) => {
    const a = rng.int(2, 3);
    const v = rng.pick([20, 25]);
    const n = rng.int(3, 6);
    const res = a * 100 - n * v;
    return {
      prompt: `Une carafe contient ${a} L. On remplit ${n} verres de ${v} cL. Combien de centilitres reste-t-il dans la carafe ?`,
      answer: num(res, 'cL'),
      traps: piegesPositifs(r(res), [
        [a * 100 - v, `Il y a ${n} verres : enlève ${n} fois ${v} cL.`],
        [a * 100 + n * v, 'On remplit des verres : il reste moins dans la carafe. Soustrais.'],
      ]),
      hint: 'Convertis la carafe en centilitres, puis cherche ce que les verres prennent.',
      steps: [
        `Convertis la carafe : ${a} L = ${a * 100} cL.`,
        `Calcule les verres : ${n} × ${v} = ${n * v} cL.`,
        `Soustrais : ${a * 100} − ${n * v} = **${res} cL**.`,
      ],
      targetSeconds: 65,
    };
  },
  (rng) => {
    const n = rng.int(2, 8);
    const p = rng.pick([20, 25, 50, 75]);
    const res = dec(n * p, 2);
    return {
      prompt: `On achète ${n} bouteilles de jus de ${p} cL. Combien de litres de jus cela fait-il en tout ?`,
      answer: num(res, 'L'),
      traps: piegesPositifs(res, [
        [n * p, `${n * p} est la contenance en centilitres : convertis en litres.`],
        [dec(n * p, 1), '1 L = 100 cL : divise par 100, pas par 10.'],
      ]),
      hint: 'Calcule d’abord la contenance de toutes les bouteilles, en centilitres.',
      steps: [
        `Multiplie : ${n} × ${p} = ${n * p} cL.`,
        'Cherche la relation : 1 L = 100 cL.',
        `Divise ${n * p} par 100 : cela fait **${fmt(res)} L**.`,
      ],
      targetSeconds: 60,
    };
  },
];

const GRANDEURS = {
  longueur: {
    unites: LONGUEUR,
    relations: [
      ['km', 'm'],
      ['m', 'dm'],
      ['m', 'cm'],
      ['m', 'mm'],
      ['dm', 'cm'],
      ['cm', 'mm'],
    ],
    problemes: pbLongueur,
  },
  masse: {
    unites: MASSE,
    relations: [
      ['t', 'kg'],
      ['kg', 'g'],
      ['g', 'mg'],
    ],
    problemes: pbMasse,
  },
  contenance: {
    unites: CONTENANCE,
    relations: [
      ['hL', 'L'],
      ['L', 'dL'],
      ['L', 'cL'],
      ['L', 'mL'],
      ['dL', 'cL'],
      ['cL', 'mL'],
    ],
    problemes: pbContenance,
  },
} satisfies Record<string, Grandeur>;

const conversions = (g: Grandeur) =>
  parNiveau([convNiveau1(g), convNiveau2(g), convNiveau3(g), convNiveau4(g), convNiveau5(g)]);

// ——— Choisir l'unité adaptée ———

type Cle = 'longueur' | 'masse' | 'contenance';
interface Objet {
  readonly cle: Cle;
  readonly sujet: string;
  readonly valeur: string;
  readonly u: string;
  /** Unité bien distincte des voisines (réponse extrême) : réservé aux niveaux 1. */
  readonly nette: boolean;
  readonly noms: readonly string[];
}

export const nomsUnite = (symbole: string, ...noms: string[]) => [
  ...new Set([symbole, symbole.toLowerCase(), ...noms]),
];

const OBJETS: readonly Objet[] = [
  {
    cle: 'longueur',
    sujet: 'la longueur d’une fourmi',
    valeur: '5',
    u: 'mm',
    nette: true,
    noms: nomsUnite('mm', 'millimètre', 'millimètres', 'millimetre', 'millimetres'),
  },
  {
    cle: 'longueur',
    sujet: 'l’épaisseur d’une pièce de monnaie',
    valeur: '2',
    u: 'mm',
    nette: true,
    noms: nomsUnite('mm', 'millimètre', 'millimètres', 'millimetre', 'millimetres'),
  },
  {
    cle: 'longueur',
    sujet: 'la largeur d’un cahier',
    valeur: '21',
    u: 'cm',
    nette: false,
    noms: nomsUnite('cm', 'centimètre', 'centimètres', 'centimetre', 'centimetres'),
  },
  {
    cle: 'longueur',
    sujet: 'la longueur d’un crayon',
    valeur: '15',
    u: 'cm',
    nette: false,
    noms: nomsUnite('cm', 'centimètre', 'centimètres', 'centimetre', 'centimetres'),
  },
  {
    cle: 'longueur',
    sujet: 'la taille d’un enfant de 9 ans',
    valeur: '135',
    u: 'cm',
    nette: false,
    noms: nomsUnite('cm', 'centimètre', 'centimètres', 'centimetre', 'centimetres'),
  },
  {
    cle: 'longueur',
    sujet: 'la hauteur d’une porte',
    valeur: '2',
    u: 'm',
    nette: true,
    noms: nomsUnite('m', 'mètre', 'mètres', 'metre', 'metres'),
  },
  {
    cle: 'longueur',
    sujet: 'la longueur d’un terrain de football',
    valeur: '105',
    u: 'm',
    nette: true,
    noms: nomsUnite('m', 'mètre', 'mètres', 'metre', 'metres'),
  },
  {
    cle: 'longueur',
    sujet: 'la hauteur de la tour Eiffel',
    valeur: '330',
    u: 'm',
    nette: true,
    noms: nomsUnite('m', 'mètre', 'mètres', 'metre', 'metres'),
  },
  {
    cle: 'longueur',
    sujet: 'la distance entre Paris et Lyon par la route',
    valeur: '450',
    u: 'km',
    nette: true,
    noms: nomsUnite('km', 'kilomètre', 'kilomètres', 'kilometre', 'kilometres'),
  },
  {
    cle: 'masse',
    sujet: 'la masse d’un grain de riz',
    valeur: '30',
    u: 'mg',
    nette: false,
    noms: nomsUnite('mg', 'milligramme', 'milligrammes'),
  },
  {
    cle: 'masse',
    sujet: 'la masse d’un œuf',
    valeur: '60',
    u: 'g',
    nette: true,
    noms: nomsUnite('g', 'gramme', 'grammes'),
  },
  {
    cle: 'masse',
    sujet: 'la masse d’une pomme',
    valeur: '150',
    u: 'g',
    nette: true,
    noms: nomsUnite('g', 'gramme', 'grammes'),
  },
  {
    cle: 'masse',
    sujet: 'la masse d’un cartable',
    valeur: '5',
    u: 'kg',
    nette: true,
    noms: nomsUnite('kg', 'kilogramme', 'kilogrammes', 'kilo', 'kilos'),
  },
  {
    cle: 'masse',
    sujet: 'la masse d’un enfant de 9 ans',
    valeur: '30',
    u: 'kg',
    nette: true,
    noms: nomsUnite('kg', 'kilogramme', 'kilogrammes', 'kilo', 'kilos'),
  },
  {
    cle: 'masse',
    sujet: 'la masse d’une voiture',
    valeur: '1',
    u: 't',
    nette: true,
    noms: nomsUnite('t', 'tonne', 'tonnes'),
  },
  {
    cle: 'masse',
    sujet: 'la masse d’un éléphant',
    valeur: '5',
    u: 't',
    nette: true,
    noms: nomsUnite('t', 'tonne', 'tonnes'),
  },
  {
    cle: 'contenance',
    sujet: 'la contenance d’une cuillère à café',
    valeur: '5',
    u: 'mL',
    nette: true,
    noms: nomsUnite('mL', 'millilitre', 'millilitres'),
  },
  {
    cle: 'contenance',
    sujet: 'la contenance d’une canette',
    valeur: '33',
    u: 'cL',
    nette: false,
    noms: nomsUnite('cL', 'centilitre', 'centilitres'),
  },
  {
    cle: 'contenance',
    sujet: 'la contenance d’un verre',
    valeur: '25',
    u: 'cL',
    nette: false,
    noms: nomsUnite('cL', 'centilitre', 'centilitres'),
  },
  {
    cle: 'contenance',
    sujet: 'la contenance d’une bouteille d’eau',
    valeur: '1,5',
    u: 'L',
    nette: true,
    noms: nomsUnite('L', 'litre', 'litres'),
  },
  {
    cle: 'contenance',
    sujet: 'la contenance d’un seau',
    valeur: '10',
    u: 'L',
    nette: true,
    noms: nomsUnite('L', 'litre', 'litres'),
  },
  {
    cle: 'contenance',
    sujet: 'la contenance d’une baignoire',
    valeur: '150',
    u: 'L',
    nette: true,
    noms: nomsUnite('L', 'litre', 'litres'),
  },
];

const UNITES: Record<Cle, readonly Unite[]> = { longueur: LONGUEUR, masse: MASSE, contenance: CONTENANCE };
/** Unités proposées au niveau 1 : trois unités bien séparées (aucune n'est voisine immédiate sauf pour la contenance). */
const UNITES_N1: Record<Cle, readonly string[]> = {
  longueur: ['mm', 'm', 'km'],
  masse: ['g', 'kg', 't'],
  contenance: ['mL', 'L', 'hL'],
};
export const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const exposant = (cle: Cle, u: string) => UNITES[cle].find((x) => x.u === u)?.e ?? 0;

const pourquoiFaux = (o: Objet, w: string) =>
  `${o.valeur} ${w}, c’est trop ${exposant(o.cle, w) > exposant(o.cle, o.u) ? 'grand' : 'petit'} pour ${o.sujet}.`;

const unitePhrase = (o: Objet) => `${majuscule(o.sujet)} est d’environ ${o.valeur} …`;

const uniteNiveau1 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS.filter((x) => x.nette && UNITES_N1[x.cle].includes(x.u)));
  return {
    prompt: `Choisis l’unité qui convient : ${unitePhrase(o)}`,
    ...choice(
      rng,
      o.u,
      UNITES_N1[o.cle].filter((w) => w !== o.u).map((w) => ({ label: w, why: pourquoiFaux(o, w) })),
    ),
    hint: `Imagine ${o.sujet} : est-ce tout petit, moyen ou très grand ?`,
    steps: [
      `Imagine ${o.sujet}.`,
      'Essaie chaque unité : le nombre est-il raisonnable ?',
      `Garde l’unité qui va avec ${o.valeur} : **${o.u}**.`,
    ],
    targetSeconds: 15,
  };
};

const uniteNiveau2 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  return {
    prompt: `Choisis l’unité qui convient : ${unitePhrase(o)}`,
    ...choice(
      rng,
      o.u,
      UNITES[o.cle]
        .filter((w) => w.u !== o.u && w.u !== 'dm' && w.u !== 'dL')
        .map((w) => ({ label: w.u, why: pourquoiFaux(o, w.u) })),
    ),
    hint: `Imagine ${o.sujet} : est-ce tout petit, moyen ou très grand ?`,
    steps: [
      `Imagine ${o.sujet}.`,
      'Essaie chaque unité : le nombre est-il raisonnable ?',
      `Garde l’unité qui va avec ${o.valeur} : **${o.u}**.`,
    ],
    targetSeconds: 20,
  };
};

const uniteNiveau3 = (rng: Rng): QuestionDraft => {
  const o = rng.pick(OBJETS);
  return {
    prompt: `Écris l’unité qui convient : ${unitePhrase(o)}`,
    answer: { kind: 'text', accepted: o.noms },
    hint: `Imagine ${o.sujet} : est-ce tout petit, moyen ou très grand ?`,
    steps: [
      `Imagine ${o.sujet}.`,
      'Essaie des unités : le nombre est-il raisonnable ?',
      `Écris l’unité qui va avec ${o.valeur} : **${o.u}**.`,
    ],
    targetSeconds: 25,
  };
};

const uniteNiveau4 = (rng: Rng): QuestionDraft => {
  const choisis: Objet[] = [];
  for (const o of rng.shuffle([...OBJETS])) {
    if (choisis.length < 5 && !choisis.some((c) => c.u === o.u)) choisis.push(o);
  }
  return {
    prompt: `Associe chaque mesure à son unité : ${choisis.map((o) => o.sujet).join(' ; ')}.`,
    answer: associer(
      rng,
      choisis.map((o) => [`${majuscule(o.sujet)} : environ ${o.valeur} …`, o.u] as const),
    ),
    hint: 'Commence par la mesure la plus facile à imaginer.',
    steps: [
      'Lis la première mesure et imagine-la.',
      'Choisis l’unité qui donne un nombre raisonnable.',
      `Relie chaque mesure à son unité : **${choisis.map((o) => `${o.valeur} ${o.u}`).join(' ; ')}**.`,
    ],
    targetSeconds: 60,
  };
};

const uniteNiveau5 = (rng: Rng): QuestionDraft => {
  return tirer(() => {
    const phrases = rng.shuffle([...OBJETS]).slice(0, 4);
    const [faux, ...justes] = phrases;
    if (!faux) return null;
    const ecarts = UNITES[faux.cle].filter((w) => Math.abs(w.e - exposant(faux.cle, faux.u)) >= 3);
    if (ecarts.length === 0 || justes.some((j) => j.cle === faux.cle && j.u === faux.u)) return null;
    const mauvaise = rng.pick(ecarts);
    const phrase = (o: Objet, u: string) => `${majuscule(o.sujet)} est d’environ ${o.valeur} ${u}.`;
    const bonne = phrase(faux, mauvaise.u);
    const toutes = [bonne, ...justes.map((j) => phrase(j, j.u))];
    if (new Set(toutes).size !== 4) return null;
    return {
      prompt: `${rng.pick(NAMES)} écrit quatre phrases pour son exposé. Choisis celle dont l’unité est fausse.`,
      ...choice(
        rng,
        bonne,
        justes.map((j) => ({ label: phrase(j, j.u), why: `${j.valeur} ${j.u} est bien possible pour ${j.sujet}.` })),
      ),
      hint: 'Imagine chaque mesure : laquelle est impossible ?',
      steps: [
        'Lis chaque phrase et imagine la mesure.',
        'Essaie chaque unité : le nombre est-il raisonnable ?',
        `Garde la phrase impossible : **${bonne}**`,
      ],
      targetSeconds: 50,
    };
  });
};

/** Les quatre notions du chapitre « Longueurs, masses, contenances », avec les identifiants d'origine. */
export function mesuresCm1({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('conversions-longueur'),
      'Convertir des longueurs',
      'Connaître les relations entre les unités de longueur',
      [
        'Retiens : 1 km = 1 000 m ; 1 m = 10 dm = 100 cm = 1 000 mm.',
        'Vers une unité plus petite, on multiplie ; vers une plus grande, on divise.',
        'Exemple : 2,4 dm = 24 cm, car 1 dm = 10 cm.',
      ],
      conversions(GRANDEURS.longueur),
    ),
    N(
      id('conversions-masse'),
      'Convertir des masses',
      'Connaître les relations entre les unités de masse',
      [
        'Retiens : 1 t = 1 000 kg ; 1 kg = 1 000 g ; 1 g = 1 000 mg.',
        'Vers une unité plus petite, on multiplie ; vers une plus grande, on divise.',
        'Exemple : 2,4 kg = 2 400 g, car 1 kg = 1 000 g.',
      ],
      conversions(GRANDEURS.masse),
    ),
    N(
      id('conversions-contenance'),
      'Convertir des contenances',
      'Connaître les relations entre les unités de contenance',
      [
        'Retiens : 1 hL = 100 L ; 1 L = 10 dL = 100 cL = 1 000 mL.',
        'Vers une unité plus petite, on multiplie ; vers une plus grande, on divise.',
        'Exemple : 2,4 L = 240 cL, car 1 L = 100 cL.',
      ],
      conversions(GRANDEURS.contenance),
    ),
    N(
      id('unite-adaptee'),
      'Choisir l’unité adaptée',
      'Choisir une unité adaptée pour exprimer une longueur, une masse ou une contenance',
      [
        'Imagine l’objet, puis choisis l’unité qui donne un nombre raisonnable.',
        'Un stylo mesure environ 14 cm, un chien moyen pèse environ 20 kg.',
        'Une tasse contient environ 20 cL.',
      ],
      parNiveau([uniteNiveau1, uniteNiveau2, uniteNiveau3, uniteNiveau4, uniteNiveau5]),
    ),
  ];
}
