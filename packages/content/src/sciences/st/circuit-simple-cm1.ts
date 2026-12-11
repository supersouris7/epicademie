import { choice } from '../../build.ts';
import type { Rng } from '../../rng.ts';
import type { QuestionDraft } from '../../types.ts';
import { association, maj, saisie } from './outils.ts';
import { notionObjetsCm1 } from './objets-cm1-kit.ts';
import { retenir } from './terre-6e-kit.ts';
import { document, type Faux } from './vivant-kit.ts';

// ——— Circuit électrique simple à une boucle : pile, interrupteur, lampe, circuit ouvert ou fermé (CM1) ———

const REGLE = 'Le courant passe dans une boucle fermée ; une coupure quelque part arrête tout.';

const niveau1 = (rng: Rng): QuestionDraft => {
  const ferme = rng.int(0, 1) === 0;
  const bon = maj(ferme ? 'la lampe brille' : 'la lampe reste éteinte');
  const { answer, traps } = choice(rng, bon, [
    { label: maj(ferme ? 'la lampe reste éteinte' : 'la lampe brille'), why: REGLE },
    { label: 'la pile se remplit', why: 'La pile fournit du courant : elle ne se remplit pas.' },
  ]);
  return {
    prompt: `Une pile, des fils et une lampe sont reliés en boucle. L’interrupteur est ${ferme ? 'fermé' : 'ouvert'}. Que fait la lampe ?`,
    answer,
    traps,
    hint: 'Le chemin est-il interrompu quelque part ?',
    steps: [
      'Suis la boucle depuis la pile, élément par élément.',
      `Regarde l’interrupteur : ${ferme ? 'fermé, le chemin est complet' : 'ouvert, le chemin est coupé'}.`,
      `Conclus : **${bon}**.`,
    ],
    targetSeconds: 25,
  };
};

const ELEMENTS: readonly { readonly nom: string; readonly role: string }[] = [
  { nom: 'La pile', role: 'fournit le courant électrique' },
  { nom: 'L’interrupteur', role: 'ouvre ou ferme le circuit' },
  { nom: 'La lampe', role: 'éclaire quand le courant passe' },
  { nom: 'Les fils', role: 'relient les éléments entre eux' },
];

const niveau2 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 1) === 0) {
    const paires = rng
      .shuffle(ELEMENTS)
      .slice(0, 3)
      .map((e) => [e.nom, e.role] as const);
    return {
      prompt: `Associe chaque élément à son rôle : ${paires
        .map((p) => p[0].toLowerCase())
        .sort()
        .join(', ')}.`,
      answer: association(rng, paires),
      hint: 'Demande-toi quel élément fournit, lequel commande et lequel reçoit.',
      steps: [
        'Lis chaque élément, puis cherche ce qu’il fait.',
        'Repère d’abord celui qui fournit le courant.',
        `Associe : **${paires.map(([a, b]) => `${a} → ${b}`).join(' ; ')}**.`,
      ],
      targetSeconds: 40,
    };
  }
  const e = rng.pick(ELEMENTS);
  const faux = rng.shuffle(ELEMENTS.filter((x) => x.nom !== e.nom)).slice(0, 3);
  const { answer, traps } = choice(
    rng,
    e.nom,
    faux.map((f) => ({ label: f.nom, why: `${f.nom} : ${f.role}.` })),
  );
  return {
    prompt: `Quel élément du montage ${e.role} ?`,
    answer,
    traps,
    hint: 'Associe d’abord à chaque proposition ce qu’elle fait.',
    steps: [
      'Repère l’action demandée dans la question.',
      `Compare les propositions. ${e.nom} ${e.role}.`,
      `Choisis **${e.nom}**.`,
    ],
    targetSeconds: 30,
  };
};

const COUPURES: readonly { readonly texte: string; readonly ferme: boolean }[] = [
  { texte: 'L’interrupteur est en position d’arrêt.', ferme: false },
  { texte: 'Un fil est débranché d’une borne de la pile.', ferme: false },
  { texte: 'La lampe est dévissée : elle ne touche plus ses contacts.', ferme: false },
  { texte: 'Tous les éléments sont reliés et l’interrupteur est en position de marche.', ferme: true },
  { texte: 'Le fil coupé a été remplacé par un fil entier.', ferme: true },
  { texte: 'L’interrupteur est en position de marche et aucun fil n’est débranché.', ferme: true },
];

const niveau3 = (rng: Rng): QuestionDraft => {
  const c = rng.pick(COUPURES);
  const bon = c.ferme ? 'fermé' : 'ouvert';
  const { answer, traps } = saisie(c.ferme ? ['fermé', 'ferme', 'circuit fermé'] : ['ouvert', 'circuit ouvert'], [
    [c.ferme ? 'ouvert' : 'fermé', REGLE],
  ]);
  return {
    prompt: `Dans un circuit à une boucle : « ${c.texte} » Le circuit est-il ouvert ou fermé ?`,
    answer,
    traps,
    hint: 'Suis la boucle du doigt : peux-tu revenir au départ sans coupure ?',
    steps: [
      'Suis la boucle du doigt, depuis la pile.',
      c.ferme ? 'Vérifie que tu reviens à la pile sans coupure.' : 'Repère la coupure : elle arrête le courant.',
      `Conclus : le circuit est **${bon}**.`,
    ],
    targetSeconds: 30,
  };
};

const MOTS: readonly { readonly q: string; readonly accepte: readonly string[]; readonly faux: readonly Faux[] }[] = [
  {
    q: 'Écris le nom de l’élément qui fournit le courant dans ce montage.',
    accepte: ['pile', 'la pile', 'une pile', 'générateur', 'le générateur', 'un générateur'],
    faux: [
      ['lampe', 'La lampe est un récepteur : elle reçoit le courant et éclaire.'],
      ['interrupteur', 'L’interrupteur ouvre ou ferme le circuit : il ne fournit pas le courant.'],
    ],
  },
  {
    q: 'Écris le nom de l’élément qui produit la lumière dans ce montage.',
    accepte: ['lampe', 'la lampe', 'une lampe', 'ampoule', 'l’ampoule', 'une ampoule'],
    faux: [
      ['pile', 'La pile fournit le courant : elle ne produit pas de lumière.'],
      ['fil', 'Le fil relie les éléments : il ne produit rien.'],
    ],
  },
  {
    q: 'Écris le nom de l’élément qui ouvre ou ferme le circuit.',
    accepte: ['interrupteur', 'l’interrupteur', 'un interrupteur'],
    faux: [
      ['pile', 'La pile fournit le courant : elle ne commande pas le circuit.'],
      ['lampe', 'La lampe éclaire : elle ne commande pas le circuit.'],
    ],
  },
  {
    q: 'Écris le nom de l’élément qui relie la pile à la lampe.',
    accepte: ['fil', 'les fils', 'un fil', 'le fil', 'câble', 'le câble'],
    faux: [
      ['interrupteur', 'L’interrupteur commande le passage du courant, il ne relie pas.'],
      ['pile', 'La pile fournit le courant, elle ne relie pas les éléments.'],
    ],
  },
  {
    q: 'Dans ce montage, quel élément reçoit le courant pour éclairer ? Écris son nom.',
    accepte: ['lampe', 'la lampe', 'une lampe', 'ampoule', 'l’ampoule', 'récepteur', 'le récepteur'],
    faux: [
      ['pile', 'La pile est le générateur : elle fournit le courant.'],
      ['fil', 'Le fil transporte le courant, il ne l’utilise pas.'],
    ],
  },
];

const niveau4 = (rng: Rng): QuestionDraft => {
  if (rng.int(0, 2) === 2) {
    const paires = rng
      .shuffle(ELEMENTS)
      .slice(0, 4)
      .map((e) => [e.nom, e.role] as const);
    return {
      prompt: `Associe les quatre éléments à leur rôle : ${paires
        .map((p) => p[0].toLowerCase())
        .sort()
        .join(', ')}.`,
      answer: association(rng, paires),
      hint: 'Place d’abord l’élément qui fournit le courant.',
      steps: [
        'Lis chaque élément, puis cherche ce qu’il fait.',
        'Repère d’abord celui qui fournit le courant.',
        `Associe : **${paires.map(([a, b]) => `${a} → ${b}`).join(' ; ')}**.`,
      ],
      targetSeconds: 50,
    };
  }
  const m = rng.pick(MOTS);
  const { answer, traps } = saisie(m.accepte, m.faux);
  return {
    prompt: m.q,
    answer,
    traps,
    hint: 'Pense au rôle décrit : fournir, recevoir ou commander.',
    steps: [
      'Repère le rôle décrit dans la question.',
      'Cherche l’élément qui fait ce rôle.',
      `Écris **${m.accepte[0]}**.`,
    ],
    targetSeconds: 35,
  };
};

/** Montages inventés décrits ligne par ligne, avec le résultat d’un essai à prévoir. */
export const MONTAGES: readonly (readonly string[])[] = [
  [
    'Montage : une pile, des fils, un interrupteur et une lampe, reliés en une seule boucle.',
    'Essai 1 : interrupteur fermé, la lampe brille.',
    'Essai 2 : on ouvre l’interrupteur.',
  ],
  [
    'Montage : une pile, des fils, un interrupteur et une lampe, reliés en une seule boucle.',
    'Essai 1 : interrupteur fermé, la lampe brille.',
    'Essai 2 : on débranche un seul fil, sans rien rebrancher.',
  ],
  [
    'Montage : une pile, des fils, un interrupteur fermé et une lampe, reliés en une seule boucle.',
    'Essai 1 : la lampe brille.',
    'Essai 2 : on remplace la lampe par une lampe neuve, même boucle.',
  ],
];

const niveau5 = (rng: Rng): QuestionDraft => {
  const lignes = rng.pick(MONTAGES);
  const essai2 = lignes[2] ?? '';
  const coupure = essai2.includes('ouvre') || essai2.includes('débranche');
  const bon = coupure ? 'La lampe s’éteint' : 'La lampe brille encore';
  const { answer, traps } = choice(rng, bon, [
    { label: coupure ? 'La lampe brille encore' : 'La lampe s’éteint', why: REGLE },
    {
      label: 'Seule la pile change',
      why: 'La pile continue de fournir le courant ; c’est la boucle qui est coupée ou non.',
    },
    { label: 'La lampe brille deux fois plus fort', why: REGLE },
  ]);
  return retenir({
    prompt: 'Lis le document. Que se passe-t-il à l’essai 2 ?',
    figure: document('Montage d’un élève (données de l’exercice)', [...lignes]),
    answer,
    traps,
    hint: 'Combien de chemins le courant peut-il suivre dans cette boucle ?',
    steps: [
      'Relis l’essai 2 du document.',
      coupure ? 'Vérifie si la boucle est encore complète.' : 'Vérifie si la boucle est toujours complète et fermée.',
      `Conclus : **${bon}**.`,
    ],
    targetSeconds: 55,
  });
};

export const circuitSimpleCm1 = notionObjetsCm1({
  id: 'tcm1-circuit-simple',
  title: 'Le circuit électrique simple',
  memo: [
    'Un **circuit électrique** simple est une **boucle** : pile, fils, **lampe** et **interrupteur**.',
    'Le courant passe quand le circuit est **fermé** ; il ne passe pas quand il est **ouvert**.',
    'La **pile** fournit le courant ; la lampe est un **récepteur** : elle éclaire.',
  ],
  sens: [
    {
      type: 'usage',
      text: 'L’interrupteur de ta chambre coupe le courant de la lampe.',
      source: 'cnrtl-interrupteur',
      citation: 'Dispositif servant à couper ou à rétablir le passage du courant électrique dans un circuit.',
    },
    {
      type: 'usage',
      text: 'Monter une pile, une lampe et un interrupteur, c’est faire circuler un courant.',
      source: 'cycle3-2020',
      citation:
        'Réaliser un circuit électrique à une boucle associant un générateur (pile), un interrupteur, un ou deux récepteurs (lampes à incandescence) pour mettre en évidence la circulation du courant électrique.',
    },
  ],
  faits: [
    'realiser-boucle',
    'securite-elec',
    'mettre-en-oeuvre',
    'pile-def',
    'lampe-def',
    'recepteur-def',
    'interrupteur-def',
  ],
  niveaux: [niveau1, niveau2, niveau3, niveau4, niveau5],
});
