import { choice, traps } from '../../build.ts';
import { r } from '../../rational.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft, Skill } from '../../types.ts';
import type { Contexte } from './contexte.ts';
import { at, cinqNiveaux, parNiveau } from './niveaux.ts';

/**
 * « Proportionnalité » au CM1, 5 niveaux (lot ma-cm1-n06). Programme du cycle 3 (17 avril 2025) : identifier
 * une situation de proportionnalité et résoudre un problème de proportionnalité par des raisonnements en langage
 * naturel fondés sur la linéarité pour la multiplication (« 3 fois plus de pains, donc 3 fois plus cher »).
 * Pas de tableau de proportionnalité, ni de coefficient, ni de produit en croix. La linéarité pour l'addition
 * n'est attendue qu'au CM2 : la notion « Proportionnalité en additionnant » n'est donc pas proposée au CM1.
 */

const MAJ = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** Erreurs typiques numériques : entières et strictement positives seulement. */
const bons = (l: readonly (readonly [number, string])[]) => l.filter(([v]) => Number.isInteger(v) && v > 0);

// ——— Est-ce proportionnel ? ———

interface Situation {
  readonly texte: string;
  /** Explication quand l'élève la croit proportionnelle (ou l'inverse). */
  readonly why: string;
}

const PROPORTIONNELLES: readonly Situation[] = [
  {
    texte: 'le prix payé et le nombre de baguettes, au même prix chacune',
    why: 'Deux fois plus de baguettes coûtent deux fois plus cher : c’est proportionnel.',
  },
  {
    texte: 'la distance parcourue et le nombre de tours d’une même piste',
    why: 'Deux fois plus de tours font une distance deux fois plus grande : c’est proportionnel.',
  },
  {
    texte: 'le nombre d’œufs et le nombre de gâteaux, avec la même recette',
    why: 'Deux fois plus de gâteaux demandent deux fois plus d’œufs : c’est proportionnel.',
  },
  {
    texte: 'le prix de pommes au kilo et leur masse',
    why: 'Deux fois plus de pommes coûtent deux fois plus cher : c’est proportionnel.',
  },
  {
    texte: 'l’épaisseur d’une pile de feuilles identiques et leur nombre',
    why: 'Deux fois plus de feuilles font une pile deux fois plus épaisse : c’est proportionnel.',
  },
  {
    texte: 'le nombre de roues et le nombre de vélos',
    why: 'Deux fois plus de vélos ont deux fois plus de roues : c’est proportionnel.',
  },
  {
    texte: 'la longueur d’un ruban et son prix, au même prix du mètre',
    why: 'Deux fois plus de ruban coûte deux fois plus cher : c’est proportionnel.',
  },
];

/** Cas où l'une des grandeurs ne dépend pas de l'autre : la réponse « non » est évidente. */
const NON_FACILES: readonly Situation[] = [
  {
    texte: 'le nombre de joueurs d’une équipe et le nombre de buts qu’elle marque',
    why: 'Avec deux fois plus de joueurs, on ne marque pas forcément deux fois plus de buts.',
  },
  {
    texte: 'le numéro d’un élève sur la liste et sa taille',
    why: 'Le numéro de la liste n’a aucun lien avec la taille : ce n’est pas proportionnel.',
  },
  {
    texte: 'le nombre de frères et sœurs d’un élève et son âge',
    why: 'Avoir deux fois plus de frères et sœurs ne rend pas deux fois plus âgé.',
  },
  {
    texte: 'l’âge d’un chat et sa masse',
    why: 'Un chat de 4 ans ne pèse pas deux fois plus qu’un chat de 2 ans.',
  },
  {
    texte: 'le jour du mois et la température du matin',
    why: 'Le 20 du mois, il ne fait pas deux fois plus chaud que le 10.',
  },
];

/** Cas pièges : les deux grandeurs augmentent ensemble, mais doubler l'une ne double pas l'autre. */
const NON_PIEGES: readonly Situation[] = [
  {
    texte: 'le prix d’un trajet en taxi (4 € de prise en charge, puis 2 € par km) et la distance',
    why: 'Sans rouler, on paie déjà 4 € : doubler la distance ne double pas le prix.',
  },
  {
    texte: 'le prix d’un abonnement (10 € d’inscription, puis 5 € par mois) et le nombre de mois',
    why: 'L’inscription est payée une seule fois : doubler les mois ne double pas le prix.',
  },
  {
    texte: 'l’âge d’un enfant et sa taille',
    why: 'Les deux augmentent, mais à 10 ans, on ne mesure pas deux fois plus qu’à 5 ans.',
  },
  {
    texte: 'l’âge d’un arbre et sa hauteur',
    why: 'Les deux augmentent, mais un arbre de 20 ans n’est pas deux fois plus haut qu’un arbre de 10 ans.',
  },
  {
    texte: 'le prix d’une entrée au parc (3 € de réservation, puis 6 € par personne) et le nombre de personnes',
    why: 'La réservation est payée une seule fois : doubler les personnes ne double pas le prix.',
  },
];

export const identifierN1 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(PROPORTIONNELLES);
  const faux = rng.shuffle(NON_FACILES).slice(0, 2);
  return {
    prompt: 'Choisis la situation où les deux grandeurs sont proportionnelles.',
    ...choice(
      rng,
      MAJ(bon.texte),
      faux.map((f) => ({ label: MAJ(f.texte), why: f.why })),
    ),
    hint: 'Si on double la première grandeur, la seconde double aussi.',
    steps: [
      'Imagine que la première grandeur double.',
      'Regarde si la seconde double aussi, à chaque fois.',
      `Choisis la situation : **${MAJ(bon.texte)}**.`,
    ],
    targetSeconds: 25,
  };
};

export const identifierN2 = (rng: Rng): QuestionDraft => {
  const bon = rng.pick(PROPORTIONNELLES);
  const pieges = rng.shuffle(NON_PIEGES);
  const piege = at(pieges, 0);
  const autres = rng
    .shuffle(NON_FACILES.filter((f) => f.texte !== piege.texte))
    .slice(0, 1)
    .concat(pieges.filter((p) => p.texte !== piege.texte).slice(0, 1));
  const faux = [piege, ...autres].filter((f, i, l) => l.findIndex((x) => x.texte === f.texte) === i).slice(0, 3);
  return {
    prompt: 'Plusieurs grandeurs augmentent ensemble. Choisis la seule situation proportionnelle.',
    ...choice(
      rng,
      MAJ(bon.texte),
      faux.map((f) => ({ label: MAJ(f.texte), why: f.why })),
    ),
    hint: 'Teste : si on double la première, la seconde double-t-elle ?',
    steps: [
      'Imagine que la première grandeur double.',
      'Vérifie chaque situation : la seconde double-t-elle aussi ?',
      `Choisis la situation : **${MAJ(bon.texte)}**.`,
    ],
    targetSeconds: 35,
  };
};

/** Trois situations numérotées (document), numéros des situations proportionnelles. */
function situations(rng: Rng, nb: number, prop: number, pieges: boolean) {
  const bonnes = rng.shuffle(PROPORTIONNELLES).slice(0, prop);
  const mauvaises = rng.shuffle(pieges ? [...NON_FACILES, ...NON_PIEGES] : NON_FACILES);
  const uniques = mauvaises.filter((m, i, l) => l.findIndex((x) => x.texte === m.texte) === i).slice(0, nb - prop);
  const toutes = rng.shuffle([
    ...bonnes.map((s) => ({ ...s, oui: true })),
    ...uniques.map((s) => ({ ...s, oui: false })),
  ]);
  return toutes;
}

export const identifierN3 = (rng: Rng): QuestionDraft => {
  const toutes = situations(rng, 3, 2, false);
  const num = (i: number) => i + 1;
  const non = toutes.findIndex((s) => !s.oui);
  const paires = [
    [0, 1],
    [0, 2],
    [1, 2],
  ] as const;
  const label = ([a, b]: readonly [number, number]) => `Les situations ${num(a)} et ${num(b)}`;
  const bonne = at(
    paires.filter(([a, b]) => a !== non && b !== non),
    0,
  );
  return {
    prompt: 'Choisis les deux situations où les grandeurs sont proportionnelles.',
    figure: { kind: 'document', lines: toutes.map((s) => MAJ(s.texte)) },
    ...choice(
      rng,
      label(bonne),
      paires
        .filter((p) => p !== bonne)
        .map((p) => ({
          label: label(p),
          why: `La situation ${num(non)} n’est pas proportionnelle : ${at(toutes, non).why.charAt(0).toLowerCase()}${at(toutes, non).why.slice(1)}`,
        }))
        .concat([
          {
            label: 'Les trois situations',
            why: `La situation ${num(non)} n’est pas proportionnelle : ${at(toutes, non).why.charAt(0).toLowerCase()}${at(toutes, non).why.slice(1)}`,
          },
        ]),
    ),
    hint: 'Pour chaque situation, imagine que la première grandeur double.',
    steps: [
      'Lis les trois situations, une par une.',
      'Vérifie chacune : si la première double, la seconde double-t-elle ?',
      `Choisis les deux qui marchent : **${label(bonne)}**.`,
    ],
    targetSeconds: 45,
  };
};

export const identifierN4 = (rng: Rng): QuestionDraft => {
  const prop = rng.int(1, 3);
  const toutes = situations(rng, 4, prop, true);
  return {
    prompt: 'Compte les situations où les grandeurs sont proportionnelles.',
    figure: { kind: 'document', lines: toutes.map((s) => MAJ(s.texte)) },
    answer: { kind: 'number', value: r(prop) },
    traps: traps(r(prop), [
      [4 - prop, 'Tu as compté les situations qui ne sont pas proportionnelles. On cherche les autres.'],
      [prop + 1, 'Une situation de trop : vérifie celles où les deux grandeurs augmentent sans doubler ensemble.'],
      [Math.max(prop - 1, 0), 'Il t’en manque une : vérifie celles où doubler l’une double l’autre.'],
      [4, 'Dans certaines situations, doubler la première ne double pas la seconde.'],
    ]),
    hint: 'Pour chaque situation, teste : si la première double, la seconde aussi ?',
    steps: [
      'Lis les quatre situations, l’une après l’autre.',
      'Vérifie chacune : la seconde double-t-elle quand la première double ?',
      `Compte celles qui marchent : **${prop}**.`,
    ],
    targetSeconds: 55,
  };
};

interface Lieu {
  readonly objet: string;
  readonly premier: string;
  readonly unite: string;
}
const LIEUX: readonly Lieu[] = [
  { objet: 'places de cinéma', premier: 'la première place', unite: 'la place' },
  { objet: 'entrées à la patinoire', premier: 'la première entrée', unite: 'l’entrée' },
  { objet: 'séances de piscine', premier: 'la première séance', unite: 'la séance' },
  { objet: 'tours de manège', premier: 'le premier tour', unite: 'le tour' },
];

const identifierN5 = (rng: Rng): QuestionDraft => {
  const l = rng.pick(LIEUX);
  const p = rng.int(3, 8);
  const f = rng.int(2, 4);
  const q = p + rng.int(2, 3);
  const tarifs = rng.shuffle([
    {
      texte: `${p} € ${l.unite}`,
      bon: true,
      why: '',
    },
    {
      texte: `${f} € de réservation, puis ${p} € ${l.unite}`,
      bon: false,
      why: `La réservation de ${f} € est payée une seule fois : avec deux fois plus de ${l.objet}, on ne paie pas deux fois plus.`,
    },
    {
      texte: `${l.premier} coûte ${q} €, puis ${p} € ${l.unite}`,
      bon: false,
      why: 'Le premier coûte plus cher que les suivants : avec deux fois plus, on ne paie pas deux fois plus.',
    },
  ]);
  const nom = (i: number) => `Tarif ${['A', 'B', 'C'][i] ?? ''}`;
  const texte = (t: { texte: string }, i: number) => `${nom(i)} : ${t.texte}`;
  const iBon = tarifs.findIndex((t) => t.bon);
  return {
    prompt: `Trois tarifs sont proposés pour des ${l.objet}. Choisis celui où le prix est proportionnel au nombre de ${l.objet}.`,
    ...choice(
      rng,
      texte(at(tarifs, iBon), iBon),
      tarifs.flatMap((t, i) => (t.bon ? [] : [{ label: texte(t, i), why: t.why }])),
    ),
    hint: 'Imagine que tu achètes deux fois plus : paies-tu exactement deux fois plus ?',
    steps: [
      'Imagine que tu achètes deux fois plus.',
      'Regarde chaque tarif : le prix double-t-il exactement ?',
      `Choisis le tarif : **${texte(at(tarifs, iBon), iBon)}**.`,
    ],
    targetSeconds: 50,
  };
};

// ——— Fois plus, fois moins ———

interface Contexte1 {
  /** Nom pluriel de ce qu'on compte (« cahiers »). */
  readonly nom: string;
  /** Nombre d'objets pour un groupe. */
  readonly groupe: number;
  /** Valeurs par groupe. */
  readonly valeurs: readonly number[];
  readonly enonce: (n: number, v: number) => string;
  readonly question: (n: number) => string;
  readonly unite: string;
  readonly affiche: (v: number) => string;
  readonly plus: string;
  readonly moins: string;
}
const CONTEXTES: readonly Contexte1[] = [
  {
    nom: 'cahiers',
    groupe: 1,
    valeurs: [2, 3, 4, 5, 6, 7, 8, 9],
    enonce: (n, v) => `${n} cahiers coûtent ${v} €.`,
    question: (n) => `Combien coûtent ${n} cahiers ?`,
    unite: '€',
    affiche: (v) => `${v} €`,
    plus: 'plus cher',
    moins: 'moins cher',
  },
  {
    nom: 'pains aux raisins',
    groupe: 1,
    valeurs: [1, 2, 3, 4, 5, 6],
    enonce: (n, v) => `${n} pains aux raisins coûtent ${v} €.`,
    question: (n) => `Combien coûtent ${n} pains aux raisins ?`,
    unite: '€',
    affiche: (v) => `${v} €`,
    plus: 'plus cher',
    moins: 'moins cher',
  },
  {
    nom: 'tickets de bus',
    groupe: 1,
    valeurs: [2, 3, 4, 5],
    enonce: (n, v) => `${n} tickets de bus coûtent ${v} €.`,
    question: (n) => `Combien coûtent ${n} tickets de bus ?`,
    unite: '€',
    affiche: (v) => `${v} €`,
    plus: 'plus cher',
    moins: 'moins cher',
  },
  {
    nom: 'crêpes',
    groupe: 4,
    valeurs: [1, 2, 3],
    enonce: (n, v) => `Pour ${n} crêpes, il faut ${v} œufs.`,
    question: (n) => `Combien d’œufs faut-il pour ${n} crêpes ?`,
    unite: '',
    affiche: (v) => `${v} œufs`,
    plus: 'plus d’œufs',
    moins: 'moins d’œufs',
  },
  {
    nom: 'feuilles',
    groupe: 10,
    valeurs: [1, 2, 3, 4],
    enonce: (n, v) => `${n} feuilles empilées font ${v} mm d’épaisseur.`,
    question: (n) => `Quelle est l’épaisseur de ${n} feuilles empilées ?`,
    unite: 'mm',
    affiche: (v) => `${v} mm`,
    plus: 'plus épais',
    moins: 'moins épais',
  },
  {
    nom: 'longueurs de piscine',
    groupe: 1,
    valeurs: [20, 25, 50],
    enonce: (n, v) => `${n} longueurs de piscine font ${v} m.`,
    question: (n) => `Quelle distance font ${n} longueurs de piscine ?`,
    unite: 'm',
    affiche: (v) => `${v} m`,
    plus: 'plus loin',
    moins: 'moins loin',
  },
];

const reponse = (c: Contexte1, v: number) =>
  c.unite ? ({ kind: 'number', value: r(v), unit: c.unite } as const) : ({ kind: 'number', value: r(v) } as const);

const foisN1 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CONTEXTES);
  const a = rng.int(2, 5) * c.groupe;
  const k = rng.int(3, 6);
  const b = a * k;
  const ecart = b - a;
  const labels = [`${k} fois plus que`, `${k} fois moins que`, `${ecart} fois plus que`];
  const bon = at(labels, 0);
  return {
    prompt: `Choisis la bonne phrase : ${b} ${c.nom}, c’est … ${a} ${c.nom}.`,
    ...choice(rng, bon, [
      { label: at(labels, 1), why: `${b} est plus grand que ${a} : il y en a plus, pas moins.` },
      {
        label: at(labels, 2),
        why: `Tu as soustrait ${a} à ${b}. Pour « fois plus », cherche par quoi multiplier ${a} pour arriver à ${b}.`,
      },
    ]),
    hint: `Par quel nombre multiplies-tu ${a} pour arriver à ${b} ?`,
    steps: [
      `Repère les deux quantités : ${a} et ${b}.`,
      `Cherche par quel nombre multiplier ${a} pour obtenir ${b}.`,
      `Choisis la phrase : **${bon}**.`,
    ],
    targetSeconds: 25,
  };
};

export const foisN2 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CONTEXTES);
  const a = rng.int(2, 5) * c.groupe;
  const k = rng.int(2, 6);
  const b = a * k;
  const u = rng.pick(c.valeurs);
  const va = (a / c.groupe) * u;
  const vb = va * k;
  const faux = [
    [va + (b - a), `Tu as ajouté la différence. Il y a ${k} fois plus de ${c.nom} : multiplie par ${k}.`],
    [
      va * (k - 1),
      'Tu as oublié de compter la première quantité : multiplie la valeur de départ par ' + String(k) + '.',
    ],
    [va * b, `Tu as multiplié par ${b}, le nombre total. Multiplie par ${k}, le nombre de fois plus.`],
    [va, `C’est la valeur pour ${a} ${c.nom}. Avec ${k} fois plus, la valeur change aussi.`],
  ] as const;
  const vus = new Set<number>([vb]);
  const utiles = faux.filter(([v]) => v > 0 && !vus.has(v) && vus.add(v)).slice(0, 3);
  return {
    prompt: `${c.enonce(a, va)} ${c.question(b)}`,
    ...choice(
      rng,
      c.affiche(vb),
      utiles.map(([v, why]) => ({ label: c.affiche(v), why })),
    ),
    hint: `${b} ${c.nom}, c’est combien de fois plus que ${a} ${c.nom} ?`,
    steps: [
      `Cherche par quoi multiplier ${a} pour obtenir ${b} : ${k}.`,
      `Retiens : ${k} fois plus de ${c.nom}, donc ${k} fois ${c.plus}.`,
      `Multiplie : ${va} × ${k} = **${c.affiche(vb)}**.`,
    ],
    targetSeconds: 35,
  };
};

export const foisN3 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CONTEXTES);
  const a = rng.int(2, 6) * c.groupe;
  const k = rng.int(2, 6);
  const b = a * k;
  const u = rng.pick(c.valeurs);
  const va = (a / c.groupe) * u;
  const vb = va * k;
  return {
    prompt: `${c.enonce(a, va)} ${c.question(b)}`,
    answer: reponse(c, vb),
    traps: traps(
      r(vb),
      bons([
        [va + (b - a), `Tu as ajouté la différence. Il y a ${k} fois plus de ${c.nom} : multiplie par ${k}.`],
        [va * b, `Tu as multiplié par ${b}, le nombre total. Multiplie par ${k}, le nombre de fois plus.`],
        [va, `C’est la valeur pour ${a} ${c.nom}. Avec ${k} fois plus, la valeur change aussi.`],
      ]),
    ),
    hint: `${b} ${c.nom}, c’est combien de fois plus que ${a} ${c.nom} ?`,
    steps: [
      `Cherche par quoi multiplier ${a} pour obtenir ${b} : ${k}.`,
      `Retiens : ${k} fois plus de ${c.nom}, donc ${k} fois ${c.plus}.`,
      `Multiplie : ${va} × ${k} = **${c.affiche(vb)}**.`,
    ],
    targetSeconds: 40,
  };
};

export const foisN4 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CONTEXTES);
  const a = rng.int(2, 6) * c.groupe;
  const k = rng.int(2, 5);
  const b = a * k;
  const u = rng.pick(c.valeurs);
  const va = (a / c.groupe) * u;
  const vb = va * k;
  return {
    prompt: `${c.enonce(b, vb)} ${c.question(a)}`,
    answer: reponse(c, va),
    traps: traps(
      r(va),
      bons([
        [vb * k, `Il y a ${k} fois moins de ${c.nom} : ce n’est pas ${k} fois plus.`],
        [vb - (b - a), 'Tu as soustrait la différence. Il y a ' + `${k} fois moins : divise par ${k}.`],
        [vb, `C’est la valeur pour ${b} ${c.nom}. Avec ${k} fois moins, la valeur change aussi.`],
      ]),
    ),
    hint: `${a} ${c.nom}, c’est combien de fois moins que ${b} ${c.nom} ?`,
    steps: [
      `Cherche par quoi diviser ${b} pour obtenir ${a} : ${k}.`,
      `Retiens : ${k} fois moins de ${c.nom}, donc ${k} fois ${c.moins}.`,
      `Divise : ${vb} ÷ ${k} = **${c.affiche(va)}**.`,
    ],
    targetSeconds: 45,
  };
};

export const foisN5 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(CONTEXTES);
  const [d, m] = rng.pick([
    [2, 3],
    [3, 2],
    [3, 4],
    [4, 3],
    [2, 5],
    [5, 2],
    [4, 5],
    [5, 4],
    [3, 5],
    [5, 3],
  ] as const);
  const s = rng.int(1, 3);
  const u = rng.pick(c.valeurs);
  const n0 = d * s * c.groupe;
  const n1 = m * s * c.groupe;
  const petit = s * c.groupe;
  const vPetit = s * u;
  const v0 = d * vPetit;
  const v1 = m * vPetit;
  return {
    prompt: `${c.enonce(n0, v0)} ${c.question(n1)}`,
    answer: reponse(c, v1),
    traps: traps(
      r(v1),
      bons([
        [v0 * m, `Tu as multiplié sans diviser d’abord. ${n1} n’est pas ${m} fois plus que ${n0}.`],
        [vPetit, `Tu t’es arrêté à la première étape : ${petit} ${c.nom}. Il reste à multiplier par ${m}.`],
        [
          v0 + (n1 - n0),
          `Tu as ${n1 > n0 ? 'ajouté' : 'soustrait'} la différence. Passe par un petit groupe : divise, puis multiplie.`,
        ],
      ]),
    ),
    hint: `Cherche un petit groupe : ${petit} ${c.nom}. Divise d’abord, multiplie ensuite.`,
    steps: [
      `Cherche un petit groupe : ${n0} ÷ ${d} = ${petit} ${c.nom}, donc ${v0} ÷ ${d} = ${vPetit}.`,
      `Cherche par quoi multiplier ${petit} pour obtenir ${n1} : ${m}.`,
      `Multiplie : ${vPetit} × ${m} = **${c.affiche(v1)}**.`,
    ],
    targetSeconds: 60,
  };
};

/**
 * Les deux notions du chapitre « Proportionnalité » du CM1, avec les identifiants d'origine. La troisième
 * (`mcm1-propor-additivite`) est retirée : la linéarité pour l'addition est au programme du CM2 seulement.
 */
export function proportionnaliteCm1({ S, id }: Contexte): readonly Skill[] {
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
      parNiveau([foisN1, foisN2, foisN3, foisN4, foisN5]),
    ),
  ];
}
