import { choice, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import { NAMES } from '../kit.ts';
import type { Contexte } from './contexte.ts';
import { at, cinqNiveaux, parNiveau } from './niveaux.ts';
import {
  foisN2,
  foisN3,
  foisN4,
  foisN5,
  identifierN1,
  identifierN2,
  identifierN3,
  identifierN4,
} from './proportionnaliteCm1.ts';

/**
 * « Proportionnalité » au CM2, 5 niveaux (lot ma-cm2-n06). Programme du cycle 3 (17 avril 2025) : identifier une
 * situation de proportionnalité ; résoudre des problèmes, aussi en plusieurs étapes, par des raisonnements en
 * langage naturel (linéarité pour la multiplication et pour l'addition). Ni tableau de proportionnalité, ni
 * coefficient, ni produit en croix. Les grandeurs sont toujours présentes.
 */

// ——— Niveau 5 d'« Est-ce proportionnel ? » : vérifier avec des mesures ———

const MARCHANDS = ['pommes', 'fraises', 'noix', 'cerises', 'carottes', 'abricots'];

const identifierN5 = (rng: Rng): QuestionDraft => {
  const quoi = rng.pick(MARCHANDS);
  const a = rng.int(2, 3);
  const k = rng.int(2, 4);
  const u = rng.int(2, 6);
  const p = a * u;
  const ajout = p + (a * k - a);
  // Prix proche du bon, au-dessus ou au-dessous, jamais égal à celui de l'autre mauvais stand.
  const ecart = rng.int(1, 2);
  const proche = p * k - ecart === ajout || rng.int(0, 1) === 0 ? p * k + ecart : p * k - ecart;
  const offres = rng.shuffle([
    { prix: p * k, bon: true, why: '' },
    {
      prix: ajout,
      bon: false,
      why: `La masse est multipliée par ${k}, mais pas le prix : on a seulement ajouté.`,
    },
    {
      prix: proche,
      bon: false,
      why: `La masse est multipliée par ${k}, le prix devrait l’être aussi.`,
    },
  ]);
  const texte = (o: { prix: number }, i: number) =>
    `Stand ${['A', 'B', 'C'][i] ?? ''} : ${a} kg pour ${p} €, ${a * k} kg pour ${o.prix} €`;
  const iBon = offres.findIndex((o) => o.bon);
  const bonne = texte(at(offres, iBon), iBon);
  return {
    prompt: `Trois stands vendent des ${quoi}. Choisis celui où le prix est proportionnel à la masse.`,
    ...choice(
      rng,
      bonne,
      offres.flatMap((o, i) => (o.bon ? [] : [{ label: texte(o, i), why: o.why }])),
    ),
    hint: `${a * k} kg, c’est combien de fois ${a} kg ?`,
    steps: [
      `Compare les masses : ${a * k} kg, c’est ${k} fois ${a} kg.`,
      `Multiplie le prix par ${k} : ${k} × ${p} = ${p * k} €.`,
      `Choisis le stand : **${bonne}**.`,
    ],
    targetSeconds: 60,
  };
};

// ——— Niveau 5 de « Fois plus, fois moins » : deux étapes avec la monnaie ———

const ACHATS = ['cahiers', 'stylos', 'billes', 'croissants', 'tickets de manège', 'cartes postales'];

const foisEtapes = (rng: Rng): QuestionDraft => {
  const nom = rng.pick(NAMES);
  const quoi = rng.pick(ACHATS);
  const a = rng.int(2, 5);
  const k = rng.int(2, 5);
  const p = rng.int(2, 9);
  const prix = p * k;
  const billet = Math.ceil((prix + 1) / 10) * 10;
  const reste = billet - prix;
  return {
    prompt: `${a} ${quoi} coûtent ${p} €. ${nom} en achète ${a * k} et paie avec ${billet} €. Combien d’euros lui rend-on ?`,
    answer: { kind: 'number', value: r(reste), unit: '€' },
    traps: traps(r(reste), [
      [prix, 'C’est le prix des achats. On cherche la monnaie rendue.'],
      [billet - p, `${p} € paie seulement ${a} ${quoi}. Il en faut ${a * k}.`],
      [billet + prix, 'La monnaie rendue est plus petite que le billet : soustrais.'],
    ]),
    hint: 'Trouve d’abord le prix de tous les achats.',
    steps: [
      `Compare : ${a * k} ${quoi}, c’est ${k} fois ${a}.`,
      `Multiplie le prix : ${k} × ${p} = ${prix} €.`,
      `Soustrais au billet : ${billet} − ${prix} = **${reste} €**.`,
    ],
    targetSeconds: 75,
  };
};

// ——— Proportionnalité en additionnant ———

interface Grandeurs {
  /** « 3 kg de cerises coûtent 6 € » */
  readonly phrase: (n: number, v: number) => string;
  readonly question: (n: number) => string;
  readonly quantite: (n: number) => string;
  readonly unite: string;
  /** Valeur pour une unité de quantité. */
  readonly taux: readonly number[];
}
const GRANDEURS: readonly Grandeurs[] = [
  {
    phrase: (n, v) => `${n} kg de cerises coûtent ${v} €.`,
    question: (n) => `Combien coûtent ${n} kg de cerises ?`,
    quantite: (n) => `${n} kg`,
    unite: '€',
    taux: [3, 4, 5, 6, 7],
  },
  {
    phrase: (n, v) => `${n} m de ruban coûtent ${v} €.`,
    question: (n) => `Combien coûtent ${n} m de ruban ?`,
    quantite: (n) => `${n} m`,
    unite: '€',
    taux: [2, 3, 4],
  },
  {
    phrase: (n, v) => `${n} paquets identiques pèsent ${v} g.`,
    question: (n) => `Quelle est la masse de ${n} paquets ?`,
    quantite: (n) => `${n} paquets`,
    unite: 'g',
    taux: [20, 50, 100, 150],
  },
  {
    phrase: (n, v) => `${n} longueurs de piscine font ${v} m.`,
    question: (n) => `Quelle distance font ${n} longueurs de piscine ?`,
    quantite: (n) => `${n} longueurs`,
    unite: 'm',
    taux: [20, 25, 50],
  },
];

/** Contexte tiré, deux quantités différentes et la valeur d'une quantité quelconque. */
function mesures(rng: Rng) {
  const g = rng.pick(GRANDEURS);
  const u = rng.pick(g.taux);
  const a = rng.int(2, 6);
  let b = rng.int(2, 5);
  if (a === b) b += 1;
  const v = (n: number) => n * u;
  return { g, a, b, v };
}

const additionner = (rng: Rng) => {
  const { g, a, b, v } = mesures(rng);
  const n = a + b;
  return {
    g,
    a,
    b,
    v,
    n,
    prompt: `${g.phrase(a, v(a))} ${g.phrase(b, v(b))} ${g.question(n)}`,
    hint: `Comment obtenir ${g.quantite(n)} avec les deux quantités connues ?`,
    steps: [
      `Remarque : ${g.quantite(n)} = ${g.quantite(a)} + ${g.quantite(b)}.`,
      `Additionne les valeurs : ${v(a)} + ${v(b)}.`,
      `Trouve le total : **${v(n)} ${g.unite}**.`,
    ],
  };
};

const addN1 = (rng: Rng): QuestionDraft => {
  const { g, a, v, n, b, prompt, hint, steps } = additionner(rng);
  const faux = [
    [v(a) + b, 'Tu as ajouté une quantité à une valeur. Ajoute les deux valeurs.'],
    [v(n) + v(1), 'C’est trop : ajoute seulement les deux valeurs connues.'],
    [Math.abs(v(a) - v(b)), `On cherche ${g.quantite(a)} et ${g.quantite(b)} réunis : additionne.`],
  ] as const;
  const vus = new Set<number>([v(n)]);
  return {
    prompt: `${prompt} Choisis la réponse.`,
    ...choice(
      rng,
      `${v(n)} ${g.unite}`,
      faux
        .filter(([x]) => !vus.has(x) && vus.add(x))
        .slice(0, 2)
        .map(([x, why]) => ({ label: `${x} ${g.unite}`, why })),
    ),
    hint,
    steps,
    targetSeconds: 35,
  };
};

const addN2 = (rng: Rng): QuestionDraft => {
  const { g, a, b, v, n, prompt, hint, steps } = additionner(rng);
  return {
    prompt,
    answer: { kind: 'number', value: r(v(n)), unit: g.unite },
    traps: traps(r(v(n)), [
      [v(a) + b, 'Tu as ajouté une quantité à une valeur. Ajoute les deux valeurs.'],
      [Math.abs(v(a) - v(b)), 'Les deux quantités se réunissent : additionne.'],
      [v(a), `C’est seulement pour ${g.quantite(a)}.`],
    ]),
    hint,
    steps,
    targetSeconds: 40,
  };
};

const addN3 = (rng: Rng): QuestionDraft => {
  const { g, a, b, v } = mesures(rng);
  const t = a + b;
  return {
    prompt: `${g.phrase(t, v(t))} ${g.phrase(a, v(a))} ${g.question(b)}`,
    answer: { kind: 'number', value: r(v(b)), unit: g.unite },
    traps: traps(r(v(b)), [
      [v(t) + v(a), `${g.quantite(b)}, c’est moins que ${g.quantite(t)} : soustrais.`],
      [v(t) - a, 'Tu as retiré une quantité d’une valeur. Retire une valeur.'],
      [v(a), `C’est la valeur pour ${g.quantite(a)}.`],
    ]),
    hint: `Que reste-t-il si tu enlèves ${g.quantite(a)} de ${g.quantite(t)} ?`,
    steps: [
      `Remarque : ${g.quantite(b)} = ${g.quantite(t)} − ${g.quantite(a)}.`,
      `Soustrais les valeurs : ${v(t)} − ${v(a)}.`,
      `Trouve le résultat : **${v(b)} ${g.unite}**.`,
    ],
    targetSeconds: 50,
  };
};

const addN4 = (rng: Rng): QuestionDraft => {
  const { g, a, b, v } = mesures(rng);
  const n = 2 * a + b;
  return {
    prompt: `${g.phrase(a, v(a))} ${g.phrase(b, v(b))} ${g.question(n)}`,
    answer: { kind: 'number', value: r(v(n)), unit: g.unite },
    traps: traps(r(v(n)), [
      [v(a) + v(b), `Cela donne ${g.quantite(a + b)} seulement. Compte ${g.quantite(a)} deux fois.`],
      [2 * v(a), `Tu as oublié les ${g.quantite(b)}.`],
      [2 * (v(a) + v(b)), `Seule la quantité ${g.quantite(a)} compte deux fois.`],
    ]),
    hint: 'Prends une des deux quantités deux fois, puis ajoute l’autre.',
    steps: [
      `Remarque : ${g.quantite(n)} = 2 × ${g.quantite(a)} + ${g.quantite(b)}.`,
      `Multiplie la première valeur : 2 × ${v(a)} = ${2 * v(a)}.`,
      `Ajoute la seconde : ${2 * v(a)} + ${v(b)} = **${v(n)} ${g.unite}**.`,
    ],
    targetSeconds: 70,
  };
};

const RECETTES = [
  { phrase: (n: number, v: number) => `Pour ${n} crêpes, il faut ${v} g de farine.`, quoi: 'crêpes', de: 'farine' },
  { phrase: (n: number, v: number) => `Pour ${n} gaufres, il faut ${v} g de sucre.`, quoi: 'gaufres', de: 'sucre' },
  { phrase: (n: number, v: number) => `Pour ${n} biscuits, il faut ${v} g de beurre.`, quoi: 'biscuits', de: 'beurre' },
  {
    phrase: (n: number, v: number) => `Pour ${n} muffins, il faut ${v} g de chocolat.`,
    quoi: 'muffins',
    de: 'chocolat',
  },
] as const;

const addN5 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(RECETTES);
  const base = rng.pick([8, 10, 12]);
  const v = 20 * rng.int(4, 15);
  const k = rng.int(2, 3);
  const n = k * base + base / 2;
  const total = k * v + v / 2;
  return {
    prompt: `${c.phrase(base, v)} Combien de grammes de ${c.de} faut-il pour ${n} ${c.quoi} ?`,
    answer: { kind: 'number', value: r(total), unit: 'g' },
    traps: traps(r(total), [
      [k * v, `Il manque la moitié : ${base / 2} ${c.quoi} en plus.`],
      [v + (n - base), `Ajouter des ${c.quoi} n’ajoute pas autant de grammes.`],
      [(k + 1) * v, `Il reste ${base / 2} ${c.quoi}, pas ${base} : prends la moitié.`],
    ]),
    hint: `Fabrique ${n} avec des groupes de ${base} et une moitié.`,
    steps: [
      `Remarque : ${n} = ${k} × ${base} + ${base / 2}.`,
      `Calcule pour ${k} × ${base} : ${k} × ${v} = ${k * v} g.`,
      `Calcule la moitié : ${v} ÷ 2 = ${v / 2} g.`,
      `Additionne : ${k * v} + ${v / 2} = **${total} g**.`,
    ],
    targetSeconds: 90,
  };
};

/** Les trois notions du chapitre « Proportionnalité » du CM2, avec les identifiants d'origine. */
export function proportionnaliteCm2({ S, id }: Contexte): readonly Skill[] {
  const N = cinqNiveaux(S);
  return [
    N(
      id('propor-identifier'),
      'Est-ce proportionnel ?',
      'Identifier une situation de proportionnalité',
      [
        'Deux grandeurs sont **proportionnelles** si doubler l’une double l’autre.',
        'Exemple : 2 pains coûtent 3 €, 4 pains coûtent 6 €.',
        'Attention : « les deux augmentent » ne suffit pas.',
      ],
      parNiveau([identifierN1, identifierN2, identifierN3, identifierN4, identifierN5]),
    ),
    N(
      id('propor-fois-plus'),
      'Fois plus, fois moins',
      'Savoir résoudre un problème de proportionnalité',
      [
        '« 3 fois plus de pains », c’est « 3 fois plus cher ».',
        '« 4 fois moins de pains », c’est « 4 fois moins cher ».',
        'Pas besoin du prix d’un seul pain : compare les quantités.',
      ],
      parNiveau([foisN2, foisN3, foisN4, foisN5, foisEtapes]),
    ),
    N(
      id('propor-additivite'),
      'Proportionnalité en additionnant',
      'Savoir résoudre un problème de proportionnalité',
      [
        'Quand c’est proportionnel, tu peux additionner les quantités et leurs valeurs.',
        'Exemple : 3 kg pour 6 € et 2 kg pour 4 €.',
        'Alors 5 kg coûtent 6 + 4 = 10 €.',
      ],
      parNiveau([addN1, addN2, addN3, addN4, addN5]),
    ),
  ];
}
